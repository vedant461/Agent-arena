import logging
import os
import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv
import socketio
import asyncio

# ── Socket.io Server ──
sio = socketio.AsyncServer(
    async_mode="asgi",
    cors_allowed_origins="*",
    logger=False,
    engineio_logger=False
)

# ══════════════════════════════════════════════════════════════
# THE SINGLE SOURCE OF TRUTH
# Every handler mutates this, then broadcasts it via sync_state.
# The frontend mirrors this object exactly into React state.
# ══════════════════════════════════════════════════════════════
match_state = {
    "status": "IDLE",                # IDLE | BATTLE | COMPLETED
    "task": "",                       # Synced challenge text
    "left":  {"sid": None, "modelName": "", "ready": False},
    "right": {"sid": None, "modelName": "", "ready": False},
}

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("arena")
load_dotenv()

app = FastAPI(title="Agent Arena", version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Helper: broadcast to EVERYONE ──
async def broadcast():
    """Push the entire match_state to every connected client."""
    await sio.emit("sync_state", match_state)


# ══════════════════════════════════════════════════════════════
# SOCKET EVENT HANDLERS
# ══════════════════════════════════════════════════════════════

@sio.event
async def connect(sid, environ):
    logger.info(f"🟢 CONNECTED: {sid}")
    # Tell this client its role + the current state
    role = "spectator"
    if match_state["left"]["sid"] == sid:
        role = "p1"
    elif match_state["right"]["sid"] == sid:
        role = "p2"
    await sio.emit("assign_role", {"role": role}, to=sid)
    await sio.emit("sync_state", match_state, to=sid)


@sio.event
async def disconnect(sid):
    if match_state["left"]["sid"] == sid:
        match_state["left"] = {"sid": None, "modelName": "", "ready": False}
        logger.info(f"🔴 Player 1 disconnected: {sid}")
    elif match_state["right"]["sid"] == sid:
        match_state["right"] = {"sid": None, "modelName": "", "ready": False}
        logger.info(f"🔴 Player 2 disconnected: {sid}")
    else:
        logger.info(f"🔴 Spectator disconnected: {sid}")
    await broadcast()


@sio.on("reclaim_session")
async def handle_reclaim(sid, data=None):
    role = "spectator"
    if match_state["left"]["sid"] == sid:
        role = "p1"
    elif match_state["right"]["sid"] == sid:
        role = "p2"
    await sio.emit("assign_role", {"role": role}, to=sid)
    await sio.emit("sync_state", match_state, to=sid)


# ── CLAIM SLOT ──
@sio.on("claim_slot")
async def handle_claim_slot(sid, data):
    side = data.get("side")  # "left" or "right"
    if side not in ("left", "right"):
        return

    # Only allow if slot is empty
    if match_state[side]["sid"] is not None:
        logger.warning(f"⚠️ Slot '{side}' already occupied")
        return

    match_state[side]["sid"] = sid
    match_state[side]["ready"] = False
    match_state[side]["modelName"] = ""

    role = "p1" if side == "left" else "p2"
    logger.info(f"👑 {sid} claimed {side} → {role}")

    await sio.emit("assign_role", {"role": role}, to=sid)
    await broadcast()


# ── UPDATE MODEL NAME ──
@sio.on("update_model")
async def handle_update_model(sid, data):
    side = data.get("side")
    model = data.get("modelName", "")
    if side in ("left", "right"):
        match_state[side]["modelName"] = model
        logger.info(f"📝 {side} model → '{model}'")
        await broadcast()


# ── TOGGLE READY ──
@sio.on("toggle_ready")
async def handle_toggle_ready(sid, data):
    side = data.get("side")
    if side in ("left", "right"):
        match_state[side]["ready"] = not match_state[side]["ready"]
        logger.info(f"🔄 {side} ready → {match_state[side]['ready']}")
        await broadcast()


# ── UPDATE TASK ──
@sio.on("update_task")
async def handle_update_task(sid, data):
    task_text = data if isinstance(data, str) else data.get("task", "") if isinstance(data, dict) else str(data)
    match_state["task"] = task_text
    logger.info(f"📝 Task updated: '{task_text[:40]}...'")
    await broadcast()


# ── TRIGGER BATTLE ──
@sio.on("trigger_battle")
async def handle_trigger_battle(sid, data=None):
    logger.info(f"⚔️  BATTLE triggered by {sid}. Broadcasting 'battle_started'.")
    match_state["status"] = "BATTLE"
    await sio.emit("battle_started")
    await broadcast()


# ── RESET ARENA ──
@sio.on("reset_arena")
async def handle_reset_arena(sid, data=None):
    logger.info(f"☢️  RESET triggered by {sid}")
    match_state["status"] = "IDLE"
    match_state["task"] = ""
    match_state["left"]  = {"sid": None, "modelName": "", "ready": False}
    match_state["right"] = {"sid": None, "modelName": "", "ready": False}
    await broadcast()


# ══════════════════════════════════════════════════════════════
# REST ENDPOINTS (health check only)
# ══════════════════════════════════════════════════════════════

@app.get("/api/ping")
async def ping():
    return {"status": "online", "mode": "theater"}


# ── ASGI Wrapper ──
sio_app = socketio.ASGIApp(
    socketio_server=sio,
    other_asgi_app=app,
)
