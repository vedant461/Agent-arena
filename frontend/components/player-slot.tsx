"use client"

import { useState, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"
import { User, Zap, Shield, Target, Crown } from "lucide-react"

interface PlayerSlotProps {
  position: "left" | "right"
  player?: {
    name: React.ReactNode
    rank: string
    level: number
    avatar?: string
    isReady: boolean
    modelNameStr?: string
  }
  isEmpty?: boolean
  onToggleReady?: () => void
  logs?: string[]
  matchStatus?: "IDLE" | "BATTLE" | "COMPLETED"
}

const MODEL_INFO: Record<string, string> = {
  'llama3.2:1b': 'Ultra-lightweight reasoning model optimized for edge devices and rapid prototyping.',
  'qwen2.5:0.5b': 'Hyper-efficient transformer with high attention density. Ideal for low-latency tasks.',
  'phi4': 'Microsoft-engineered powerhouse focusing on high-logic density and cross-platform reliability.',
  'default': 'Awaiting model parameters for behavioral profiling...'
}

function getDescription(modelName?: string) {
  if (!modelName) return MODEL_INFO['default']
  const key = modelName.trim().toLowerCase()
  return MODEL_INFO[key] || MODEL_INFO['default']
}

export function PlayerSlot({ position, player, isEmpty = false, onToggleReady, logs, matchStatus = "IDLE" }: PlayerSlotProps) {
  const [isHovered, setIsHovered] = useState(false)
  const logsEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [logs])

  const accentColor = position === "left" ? "neon-cyan" : "neon-orange"
  const glowColor = position === "left" ? "glow-cyan" : "glow-orange"

  if (isEmpty) {
    return (
      <div
        className={cn(
          "relative flex flex-col items-center justify-center",
          "w-full max-w-xl min-h-[640px] md:min-h-[720px]",
          "border-2 border-dashed border-muted-foreground/30",
          "bg-card/30 backdrop-blur-sm",
          "rounded-lg transition-all duration-500",
          "hover:border-muted-foreground/50 hover:bg-card/40"
        )}
      >
        <div className="relative">
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-2 border-dashed border-muted-foreground/40 flex items-center justify-center">
            <User className="w-12 h-12 md:w-16 md:h-16 text-muted-foreground/40" />
          </div>
        </div>
        <p className="mt-6 font-mono text-sm md:text-base text-muted-foreground tracking-widest uppercase">
          Waiting for player...
        </p>
        <div className="mt-4 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-pulse" />
          <span className="font-mono text-xs text-muted-foreground/60">SEARCHING</span>
        </div>
      </div>
    )
  }

  if (!player) return null

  return (
    <div
      className={cn(
        "relative flex flex-col items-center pt-8 pb-6",
        "w-full max-w-xl min-h-[640px] md:min-h-[720px]",
        "border border-border bg-card/50 backdrop-blur-sm",
        "rounded-lg overflow-hidden transition-all duration-300",
        isHovered && "scale-[1.02]"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        boxShadow: player.isReady 
          ? `0 0 40px var(--${glowColor}), inset 0 0 20px var(--${glowColor})`
          : undefined
      }}
    >
      {/* Top accent line */}
      <div className={cn(
        "absolute top-0 left-0 right-0 h-1",
        position === "left" ? "bg-neon-cyan" : "bg-neon-orange"
      )} />

      {/* Corner accents */}
      <div className={cn(
        "absolute top-0 left-0 w-8 h-8",
        "border-l-2 border-t-2",
        position === "left" ? "border-neon-cyan" : "border-neon-orange"
      )} />
      <div className={cn(
        "absolute top-0 right-0 w-8 h-8",
        "border-r-2 border-t-2",
        position === "left" ? "border-neon-cyan" : "border-neon-orange"
      )} />
      <div className={cn(
        "absolute bottom-0 left-0 w-8 h-8",
        "border-l-2 border-b-2",
        position === "left" ? "border-neon-cyan" : "border-neon-orange"
      )} />
      <div className={cn(
        "absolute bottom-0 right-0 w-8 h-8",
        "border-r-2 border-b-2",
        position === "left" ? "border-neon-cyan" : "border-neon-orange"
      )} />

      {/* Player rank badge */}
      <div className={cn(
        "absolute top-4 left-4 flex items-center gap-2",
        "px-3 py-1 rounded-full border",
        position === "left" 
          ? "border-neon-cyan/50 bg-neon-cyan/10" 
          : "border-neon-orange/50 bg-neon-orange/10"
      )}>
        <Crown className={cn(
          "w-3 h-3",
          position === "left" ? "text-neon-cyan" : "text-neon-orange"
        )} />
        <span className={cn(
          "font-mono text-xs uppercase tracking-wider",
          position === "left" ? "text-neon-cyan" : "text-neon-orange"
        )}>
          {player.rank}
        </span>
      </div>

      {/* Level badge */}
      <div className="absolute top-4 right-4 flex items-center gap-1 px-2 py-1 rounded bg-secondary/80">
        <span className="font-mono text-xs text-muted-foreground">LVL</span>
        <span className="font-sans text-sm font-bold text-foreground">{player.level}</span>
      </div>

      {/* HUD section — Jarvis rotating circles */}
      <div className="mt-8 md:mt-12 relative flex items-center justify-center">
        <div className={cn(
          "w-32 h-32 md:w-44 md:h-44 rounded-full relative flex items-center justify-center",
          "transition-all duration-300",
          player.isReady && (position === "left" 
            ? "drop-shadow-[0_0_20px_var(--glow-cyan)]" 
            : "drop-shadow-[0_0_20px_var(--glow-orange)]"
          )
        )}>
          {/* Outer Ring */}
          <div className={cn(
            "absolute inset-0 rounded-full border-[3px] border-dashed opacity-80 animate-[spin_8s_linear_infinite]",
            position === "left" ? "border-cyan-400" : "border-orange-400"
          )} />
          {/* Middle Ring */}
          <div className={cn(
            "absolute inset-3 rounded-full border-[3px] border-dotted opacity-60 animate-[spin_6s_linear_infinite] -scale-x-100",
            position === "left" ? "border-cyan-400" : "border-orange-400"
          )} />
          {/* Inner Core */}
          <div className={cn(
            "absolute inset-8 rounded-full border-2 opacity-50 animate-pulse",
            position === "left" ? "border-cyan-400 bg-cyan-400/20" : "border-orange-400 bg-orange-400/20"
          )} />
        </div>
        
        {/* Status indicator */}
        <div 
          onClick={onToggleReady}
          className={cn(
            "absolute -bottom-2 left-1/2 -translate-x-1/2 cursor-pointer hover:scale-105",
          "px-3 py-1 rounded-full border",
          "font-mono text-xs uppercase tracking-wider",
          "transition-all duration-300",
          player.isReady
            ? position === "left"
              ? "border-neon-cyan bg-neon-cyan/20 text-neon-cyan"
              : "border-neon-orange bg-neon-orange/20 text-neon-orange"
            : "border-muted-foreground/50 bg-muted/50 text-muted-foreground"
        )}>
          {player.isReady ? "READY" : "NOT READY"}
        </div>
      </div>

      {/* Player name / Dropdown injection */}
      <div className={cn(
        "mt-8 flex items-center justify-center",
        position === "left" ? "text-neon-cyan" : "text-neon-orange"
      )}>
        {player.name}
      </div>

      {/* Live Task/Log Terminal */}
      <div className="mt-6 w-[90%] bg-black/60 border border-white/10 rounded-lg h-48 overflow-y-auto p-4 font-mono text-xs flex flex-col gap-1 text-left scrollbar-thin scrollbar-thumb-white/10">
        <div className="text-muted-foreground mb-2 pb-2 border-b border-white/10 flex justify-between shrink-0">
          <span>SYSTEM_LOGS</span>
          <span>PORT_{position === 'left' ? '8080' : '8081'}</span>
        </div>
        
        {logs ? (
          logs.map((log, idx) => (
            <div key={idx} className={cn("mb-1", position === "left" ? "text-cyan-400/80" : "text-orange-400/80")}>
              {">"} {log}
            </div>
          ))
        ) : (
          <>
            <div className={cn("mb-1", position === "left" ? "text-cyan-400/80" : "text-orange-400/80")}>{">"} Initializing OCTAGON protocol...</div>
            <div className={cn("mb-1", position === "left" ? "text-cyan-400/80" : "text-orange-400/80")}>{">"} Connecting to neural interface...</div>
            <div className={cn("mb-1", position === "left" ? "text-cyan-400/80" : "text-orange-400/80")}>{">"} Awaiting task parameters...</div>
          </>
        )}
        <div className="text-muted-foreground/50 animate-pulse mt-1 shrink-0">_</div>
        <div ref={logsEndRef} />
      </div>

      {/* Model Intelligence Profile */}
      <div className="mt-6 px-6 w-full font-mono">
        <div className="border-t border-white/10 pt-4 flex flex-col items-center text-center">
          <span className="text-[10px] text-muted-foreground uppercase tracking-widest mb-2 pb-1 border-b border-white/5 w-1/2">
            Model Intelligence Profile
          </span>
          <p className="text-xs text-white/60 leading-relaxed min-h-[40px] flex items-center justify-center">
            {getDescription(player.modelNameStr)}
          </p>
        </div>
      </div>

      {/* Ready button */}
      <button
        onClick={onToggleReady}
        className={cn(
          "mt-auto mb-6 mx-6 w-[calc(100%-48px)]",
          "py-3 rounded border-2",
          "font-mono text-sm uppercase tracking-widest",
          "transition-all duration-300",
          player.isReady
            ? position === "left"
              ? "border-neon-cyan bg-neon-cyan/20 text-neon-cyan hover:bg-neon-cyan/30"
              : "border-neon-orange bg-neon-orange/20 text-neon-orange hover:bg-neon-orange/30"
            : "border-muted-foreground/50 bg-transparent text-muted-foreground hover:border-foreground/50 hover:text-foreground"
        )}
      >
        {player.isReady ? "Cancel Ready" : "Ready Up"}
      </button>
    </div>
  )
}
