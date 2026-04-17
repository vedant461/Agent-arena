"use client"

import { useState, useEffect, useRef } from "react"
import { io, Socket } from "socket.io-client"
import { PlayerSlot } from "@/components/player-slot"
import { VsDivider } from "@/components/vs-divider"
import { StartMatchButton } from "@/components/start-match-button"
import { cn } from "@/lib/utils"
import { AnalyticsOverlay } from "@/components/analytics-overlay"

import { BackgroundSpline } from "@/components/background-spline"

// ── Hardcoded simulation log lines (20 entries × 3s = 60s) ──
const THEATER_LOGS = [
  "Initializing Virtual Environment...",
  "Injecting Neural Matrix parameters...",
  "Compiling isolated Docker Sandbox...",
  "Loading standard React Architecture...",
  "Applying specific Tailwind Directives...",
  "Scaffolding dark-mode UI components...",
  "Mapping routing protocols natively...",
  "Translating backend queries to GraphQL...",
  "Executing zero-trust security checks...",
  "Bypassing conventional memory locks...",
  "Iterating component design dynamically...",
  "Constructing scalable grid templates...",
  "Evaluating accessibility contrasts...",
  "Injecting automated tests over modules...",
  "Analyzing raw latency throughput...",
  "Optimizing WebGL shader buffers...",
  "Deploying compiled static assets...",
  "Flushing memory stack registers...",
  "Calculating deterministic performance score...",
  "[SYS] Simulation Execution Complete.",
]

export default function MatchmakingLobby() {
  // ── Hydration guard ──
  const [hasMounted, setHasMounted] = useState(false)

  // ── Socket state ──
  const socketRef = useRef<Socket | null>(null)
  const [connected, setConnected] = useState(false)

  // ── Role & match state (mirrors backend match_state exactly) ──
  const [myRole, setMyRole] = useState<"p1" | "p2" | "spectator">("spectator")
  const [matchState, setMatchState] = useState({
    status: "IDLE" as "IDLE" | "BATTLE" | "COMPLETED",
    task: "",
    left:  { sid: null as string | null, modelName: "", ready: false },
    right: { sid: null as string | null, modelName: "", ready: false },
  })

  // ── Local text inputs (so server broadcasts don't lag your typing) ──
  const [leftInput, setLeftInput] = useState("")
  const [rightInput, setRightInput] = useState("")
  const [taskInput, setTaskInput] = useState("")
  const taskInputRef = useRef(taskInput)

  // ── Simulation state (client-side 60s choreography) ──
  const [p1Logs, setP1Logs] = useState<string[]>([])
  const [p2Logs, setP2Logs] = useState<string[]>([])
  const [verdict, setVerdict] = useState<any>(null)
  const simIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const [showAnalytics, setShowAnalytics] = useState(false)

  // ── 1. Hydration gate ──
  useEffect(() => { setHasMounted(true) }, [])

  // ── 2. Socket initialization (runs once after mount) ──
  useEffect(() => {
    if (!hasMounted) return

    const backendUrl =
      process.env.NEXT_PUBLIC_BACKEND_URL ||
      (window.location.hostname === "localhost"
        ? "http://127.0.0.1:8000"
        : `http://${window.location.hostname}:8000`)

    const s = io(backendUrl, {
      path: "/socket.io/",
      transports: ["polling", "websocket"],
      upgrade: true,
      withCredentials: false,
    })
    socketRef.current = s

    s.on("connect", () => {
      console.log("✅ Socket connected:", s.id)
      setConnected(true)
      s.emit("reclaim_session")
    })

    s.on("disconnect", () => {
      console.log("❌ Socket disconnected")
      setConnected(false)
    })

    // Server tells us our role
    s.on("assign_role", (data: { role: "p1" | "p2" | "spectator" }) => {
      console.log("👑 Role assigned:", data.role)
      setMyRole(data.role)
    })

    // Server broadcasts entire state — we mirror it
    s.on("sync_state", (newState: any) => {
      console.log("🔄 sync_state received:", newState)
      setMatchState(newState)
    })

    // Server says "go" — start client-side 60s simulation
    s.on("battle_started", () => {
      console.log("⚔️  battle_started received!")
      startSimulation()
    })

    // Task update from another client
    s.on("task_update", (newTask: string) => {
      setTaskInput(newTask)
    })

    return () => {
      s.disconnect()
    }
  }, [hasMounted])

  // ── 3. Sync remote model names into local inputs (for non-owners) ──
  useEffect(() => {
    if (myRole !== "p1") setLeftInput(matchState.left.modelName || "")
  }, [matchState.left.modelName, myRole])

  useEffect(() => {
    if (myRole !== "p2") setRightInput(matchState.right.modelName || "")
  }, [matchState.right.modelName, myRole])

  // Sync task from server (for non-typers)
  useEffect(() => {
    // If this client isn't the one actively typing, accept server's task
    if (matchState.task !== undefined && matchState.task !== taskInputRef.current) {
      setTaskInput(matchState.task)
    }
  }, [matchState.task])

  // Keep ref in sync for the simulation to read
  useEffect(() => { taskInputRef.current = taskInput }, [taskInput])

  // ═══════════════════════════════════════════════════
  // BUTTON HANDLERS — each one emits to socket
  // ═══════════════════════════════════════════════════

  const handleClaimSlot = (side: "left" | "right") => {
    socketRef.current?.emit("claim_slot", { side })
  }

  const handleUpdateModel = (side: "left" | "right", modelName: string) => {
    if (side === "left") setLeftInput(modelName)
    else setRightInput(modelName)
    socketRef.current?.emit("update_model", { side, modelName })
  }

  const handleToggleReady = (side: "left" | "right") => {
    socketRef.current?.emit("toggle_ready", { side })
  }

  const handleStartMatch = () => {
    socketRef.current?.emit("trigger_battle")
  }

  const handleTaskChange = (value: string) => {
    setTaskInput(value)
    taskInputRef.current = value
    socketRef.current?.emit("update_task", value)
  }

  const handleReset = () => {
    socketRef.current?.emit("reset_arena")
    setMyRole("spectator")
    setP1Logs([])
    setP2Logs([])
    setVerdict(null)
    setShowAnalytics(false)
    setLeftInput("")
    setRightInput("")
    setTaskInput("")
  }

  // ═══════════════════════════════════════════════════
  // CLIENT-SIDE 60-SECOND SIMULATION
  // ═══════════════════════════════════════════════════

  const startSimulation = () => {
    // Reset logs
    setVerdict(null)

    // Inject the task as the very first log line
    const currentTask = taskInputRef.current || "No task specified"
    setP1Logs([`[SYS] Task Received: ${currentTask}`])
    setP2Logs([`[SYS] Task Received: ${currentTask}`])

    let tick = 0
    const totalTicks = 30 // 30 × 2s = 60s

    simIntervalRef.current = setInterval(() => {
      if (tick >= totalTicks) {
        clearInterval(simIntervalRef.current!)
        simIntervalRef.current = null

        // Generate winner
        const leftScore = 40 + Math.random() * 10
        const rightScore = 40 + Math.random() * 10
        setVerdict({
          winner: leftScore > rightScore ? "left" : "right",
          reason:
            "⚖️ SIMULATED JUDGMENT:\n\nExecution heuristics evaluated speed, precision, and code quality. Winner determined by aggregate performance index.",
          tps_left: leftScore,
          tps_right: rightScore,
        })
        setMatchState((prev) => ({ ...prev, status: "COMPLETED" }))
        return
      }

      const logLine = THEATER_LOGS[tick % THEATER_LOGS.length]
      setP1Logs((prev) => [...prev, `[SYS] ${logLine}`])
      setP2Logs((prev) => [...prev, `[SYS] ${logLine}`])
      tick++
    }, 2000)
  }

  // ═══════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════

  if (!hasMounted) return null

  const isBattle = matchState.status === "BATTLE"
  const isComplete = matchState.status === "COMPLETED"
  const bothReady = matchState.left.ready && matchState.right.ready

  return (
    <div className="min-h-screen bg-transparent overflow-x-hidden text-foreground flex flex-col p-8 relative">
      {/* ── 3D BACKGROUND ── */}
      <BackgroundSpline />

      {/* ── HEADER ── */}
      <header className="flex flex-col items-center mb-12">
        <h1 className="text-5xl font-black tracking-tighter uppercase italic">
          Agent<span className="text-neon-cyan">Arena</span>
        </h1>

        {/* Connection status */}
        <div className="mt-4 flex flex-col items-center gap-3">
          <div
            className={cn(
              "px-6 py-1 border font-mono text-[10px] tracking-[0.3em] uppercase rounded-sm transition-colors",
              !connected
                ? "border-red-500 text-red-500 bg-red-500/5"
                : "border-neon-cyan/50 text-neon-cyan bg-neon-cyan/5"
            )}
          >
            {!connected
              ? "OFFLINE_LINK_LOST"
              : `SECURE_LINK_ACTIVE // ROLE_${myRole.toUpperCase()}`}
          </div>

          {/* Claim buttons — visible for spectators */}
          {myRole === "spectator" && (
            <div className="flex gap-6 mt-2">
              <button
                onClick={() => handleClaimSlot("left")}
                className="px-8 py-2 bg-neon-cyan/10 border border-neon-cyan text-neon-cyan font-bold text-xs hover:bg-neon-cyan hover:text-black transition-all active:scale-95"
              >
                CLAIM PLAYER 1
              </button>
              <button
                onClick={() => handleClaimSlot("right")}
                className="px-8 py-2 bg-neon-orange/10 border border-neon-orange text-neon-orange font-bold text-xs hover:bg-neon-orange hover:text-black transition-all active:scale-95"
              >
                CLAIM PLAYER 2
              </button>
            </div>
          )}

          {/* Reset button — always available */}
          <button
            onClick={handleReset}
            className="mt-3 text-[9px] font-mono text-white/20 hover:text-red-500 transition-colors uppercase tracking-widest"
          >
            RESET_ARENA
          </button>
        </div>
      </header>

      {/* ── CHALLENGE BAR (synced across laptops) ── */}
      <div className="w-full max-w-3xl mx-auto mb-10 relative">
        <div className="absolute -top-3 left-4 bg-black px-2 font-mono text-[9px] text-neon-cyan/50 uppercase tracking-[0.3em] z-10">
          Arena_Challenge // Mission_Parameters
        </div>
        <textarea
          value={taskInput}
          onChange={(e) => handleTaskChange(e.target.value)}
          disabled={matchState.status !== "IDLE"}
          placeholder="ENTER ARENA CHALLENGE..."
          className={cn(
            "w-full h-24 bg-black/60 border rounded-lg p-5 pt-4 font-mono text-sm leading-relaxed resize-none outline-none transition-all",
            matchState.status === "IDLE"
              ? "border-neon-cyan/40 text-neon-cyan/90 focus:border-neon-cyan focus:shadow-[0_0_20px_rgba(0,255,255,0.1)] placeholder:text-neon-cyan/25"
              : "border-white/10 text-white/50 cursor-not-allowed placeholder:text-white/15"
          )}
        />
      </div>

      {/* ── PLAYER CARDS ── */}
      <div className="w-full max-w-7xl mx-auto flex flex-col xl:flex-row items-stretch justify-center gap-6">
        <PlayerSlot
          position="left"
          player={{
            name: (
              <input
                type="text"
                value={leftInput}
                onChange={(e) => handleUpdateModel("left", e.target.value)}
                disabled={myRole !== "p1"}
                placeholder="TYPE MODEL NAME"
                className="bg-transparent border-b-2 border-neon-cyan font-black text-lg md:text-xl uppercase outline-none text-neon-cyan disabled:opacity-50 text-center w-full"
              />
            ),
            rank: "LEGEND_IV",
            level: 88,
            isReady: matchState.left.ready,
            modelNameStr: leftInput,
          }}
          onToggleReady={() => myRole === "p1" && handleToggleReady("left")}
          logs={p1Logs}
          matchStatus={matchState.status}
        />

        <VsDivider bothReady={bothReady} matchStatus={matchState.status} />

        <PlayerSlot
          position="right"
          player={{
            name: (
              <input
                type="text"
                value={rightInput}
                onChange={(e) => handleUpdateModel("right", e.target.value)}
                disabled={myRole !== "p2"}
                placeholder="TYPE MODEL NAME"
                className="bg-transparent border-b-2 border-neon-orange font-black text-lg md:text-xl uppercase outline-none text-neon-orange disabled:opacity-50 text-center w-full"
              />
            ),
            rank: "CHALLENGER_I",
            level: 12,
            isReady: matchState.right.ready,
            modelNameStr: rightInput,
          }}
          onToggleReady={() => myRole === "p2" && handleToggleReady("right")}
          logs={p2Logs}
          matchStatus={matchState.status}
        />
      </div>

      {/* ── START BUTTON + SIMULATION UI ── */}
      <div className="mt-12 flex flex-col items-center">
        <StartMatchButton
          bothReady={bothReady}
          isStarting={isBattle}
          onStart={handleStartMatch}
        />

        {/* Progress bar during battle */}
        {isBattle && !verdict && (
          <div className="mt-8 w-full max-w-2xl px-4 animate-in fade-in duration-500">
            <style
              dangerouslySetInnerHTML={{
                __html: `@keyframes sim-progress { 0% { width: 0%; } 100% { width: 100%; } }`,
              }}
            />
            <div className="flex justify-between font-mono text-[9px] text-neon-cyan mb-2 uppercase tracking-widest">
              <span>Neural Engine Active...</span>
              <span className="animate-pulse">EXECUTING_60S</span>
            </div>
            <div className="h-2 bg-black border border-white/20 w-full overflow-hidden rounded-full relative">
              <div
                className="absolute top-0 left-0 h-full bg-neon-cyan shadow-[0_0_15px_rgba(0,255,255,0.8)]"
                style={{ animation: "sim-progress 60s linear forwards" }}
              />
            </div>
          </div>
        )}

        {/* Winner card — clickable to open analytics */}
        {verdict && isComplete && (
          <div
            onClick={() => setShowAnalytics(true)}
            className="mt-8 w-full max-w-4xl p-8 bg-black/90 border-t-4 border-yellow-500 flex flex-col items-center rounded-t-xl overflow-hidden shadow-[0_-10px_40px_rgba(234,179,8,0.15)] relative cursor-pointer group hover:border-yellow-400 transition-all">
            <div className="absolute inset-0 bg-gradient-to-b from-yellow-500/10 to-transparent blur-3xl pointer-events-none" />
            <h3 className="font-mono text-yellow-500 text-sm uppercase mb-2 tracking-[0.4em] relative">
              WINNER ANNOUNCED
            </h3>
            <div className="text-5xl font-black italic tracking-tighter uppercase text-white my-6 relative">
              <span className="text-yellow-400">
                {verdict.winner === "left" ? "PLAYER 1 WINS" : "PLAYER 2 WINS"}
              </span>
            </div>
            <div className="flex gap-16 font-mono text-lg mb-8 relative">
              <div className="flex flex-col items-center">
                <span className="text-yellow-400 font-bold text-3xl">
                  {(verdict.tps_left || 0).toFixed(1)}
                </span>
                <span className="text-yellow-500/50 text-[10px] tracking-widest uppercase mt-1">
                  Score
                </span>
              </div>
              <div className="flex flex-col items-center flex-shrink-0 mx-8">
                <span className="text-white/30 text-2xl animate-pulse">VS</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-yellow-400 font-bold text-3xl">
                  {(verdict.tps_right || 0).toFixed(1)}
                </span>
                <span className="text-yellow-500/50 text-[10px] tracking-widest uppercase mt-1">
                  Score
                </span>
              </div>
            </div>
            <div className="font-mono text-xs leading-relaxed text-white/90 whitespace-pre-wrap max-w-3xl text-center bg-white/5 p-6 border border-yellow-500/20 rounded-md relative shadow-inner">
              {verdict.reason}
            </div>
            <div className="mt-4 font-mono text-[9px] text-yellow-500/40 uppercase tracking-widest group-hover:text-yellow-400/70 transition-colors">
              CLICK FOR FULL ANALYTICS REPORT →
            </div>
          </div>
        )}
      </div>

      {/* ── ANALYTICS OVERLAY ── */}
      {showAnalytics && verdict && (
        <AnalyticsOverlay
          verdict={verdict}
          leftModel={leftInput || "Agent_Left"}
          rightModel={rightInput || "Agent_Right"}
          onClose={() => setShowAnalytics(false)}
        />
      )}
    </div>
  )
}
