"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

interface VsDividerProps {
  bothReady?: boolean
  matchStatus?: "IDLE" | "BATTLE" | "COMPLETED"
}

export function VsDivider({ bothReady = false, matchStatus = "IDLE" }: VsDividerProps) {
  const [pulse, setPulse] = useState(false)

  useEffect(() => {
    if (bothReady) {
      const interval = setInterval(() => {
        setPulse(p => !p)
      }, 800)
      return () => clearInterval(interval)
    }
  }, [bothReady])

  // Color based on match state
  const accentTop = matchStatus === "BATTLE"
    ? "from-transparent via-neon-cyan to-neon-cyan/80"
    : matchStatus === "COMPLETED"
      ? "from-transparent via-yellow-500 to-yellow-500/80"
      : "from-transparent via-border to-neon-cyan/50"

  const accentBottom = matchStatus === "BATTLE"
    ? "from-transparent via-neon-orange to-neon-orange/80"
    : matchStatus === "COMPLETED"
      ? "from-transparent via-yellow-500 to-yellow-500/80"
      : "from-transparent via-border to-neon-orange/50"

  return (
    <div className="relative flex flex-col items-center justify-center px-4 md:px-8">
      {/* Vertical line top */}
      <div className={cn("w-px h-16 md:h-24 bg-gradient-to-b", accentTop)} />

      {/* VS container */}
      <div className={cn(
        "relative my-4",
        "transition-all duration-500",
        bothReady && pulse && matchStatus === "IDLE" && "scale-110"
      )}>
        {/* Outer glow ring */}
        <div className={cn(
          "absolute inset-0 rounded-full blur-xl transition-all duration-500",
          matchStatus === "BATTLE"
            ? "bg-gradient-to-r from-neon-cyan via-white to-neon-orange opacity-70"
            : matchStatus === "COMPLETED"
              ? "bg-yellow-500/50 opacity-80"
              : bothReady
                ? "bg-gradient-to-r from-neon-cyan via-foreground to-neon-orange opacity-60"
                : "bg-border/30"
        )} />

        {/* Main VS badge */}
        <div className={cn(
          "relative w-20 h-20 md:w-24 md:h-24",
          "rounded-full",
          "border-2 border-border",
          "bg-card/80 backdrop-blur-sm",
          "flex items-center justify-center",
          "transition-all duration-500",
          matchStatus === "BATTLE" && "border-white shadow-[0_0_40px_rgba(255,255,255,0.4)]",
          matchStatus === "COMPLETED" && "border-yellow-500 shadow-[0_0_40px_rgba(234,179,8,0.4)]",
          matchStatus === "IDLE" && bothReady && "border-foreground shadow-[0_0_30px_rgba(255,255,255,0.3)]"
        )}>
          {/* Inner ring */}
          <div className={cn(
            "absolute inset-2 rounded-full border",
            "transition-all duration-300",
            matchStatus === "BATTLE" ? "border-white/60 animate-[spin_2s_linear_infinite]"
              : matchStatus === "COMPLETED" ? "border-yellow-500/50"
              : bothReady ? "border-foreground/50" : "border-border"
          )} />

          {/* VS text */}
          <span className={cn(
            "font-sans text-2xl md:text-3xl font-black tracking-tight",
            "transition-all duration-300",
            matchStatus === "BATTLE" ? "text-white animate-pulse"
              : matchStatus === "COMPLETED" ? "text-yellow-400"
              : bothReady ? "text-foreground" : "text-muted-foreground"
          )}>
            VS
          </span>
        </div>

        {/* Corner decorations */}
        <div className={cn("absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 transition-colors duration-500",
          matchStatus === "COMPLETED" ? "border-yellow-500" : "border-neon-cyan")} />
        <div className={cn("absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 transition-colors duration-500",
          matchStatus === "COMPLETED" ? "border-yellow-500" : "border-neon-orange")} />
        <div className={cn("absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 transition-colors duration-500",
          matchStatus === "COMPLETED" ? "border-yellow-500" : "border-neon-cyan")} />
        <div className={cn("absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 transition-colors duration-500",
          matchStatus === "COMPLETED" ? "border-yellow-500" : "border-neon-orange")} />

        {/* Status label */}
        <div className={cn(
          "absolute -bottom-6 left-1/2 -translate-x-1/2",
          "font-mono text-[8px] uppercase tracking-[0.3em] whitespace-nowrap",
          "transition-colors duration-500",
          matchStatus === "BATTLE" ? "text-neon-cyan animate-pulse"
            : matchStatus === "COMPLETED" ? "text-yellow-500"
            : "text-white/30"
        )}>
          {matchStatus === "BATTLE" ? "EXECUTING"
            : matchStatus === "COMPLETED" ? "RESOLVED"
            : bothReady ? "ARMED" : "STANDBY"}
        </div>
      </div>

      {/* Vertical line bottom */}
      <div className={cn("w-px h-16 md:h-24 bg-gradient-to-t", accentBottom)} />
    </div>
  )
}
