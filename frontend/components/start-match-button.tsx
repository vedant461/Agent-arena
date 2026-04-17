"use client"

import { cn } from "@/lib/utils"
import { Swords, Loader2 } from "lucide-react"

interface StartMatchButtonProps {
  bothReady: boolean
  isStarting: boolean
  onStart: () => void
}

export function StartMatchButton({ bothReady, isStarting, onStart }: StartMatchButtonProps) {
  return (
    <button
      onClick={onStart}
      disabled={!bothReady || isStarting}
      className={cn(
        "relative group",
        "px-8 md:px-12 py-4 md:py-5",
        "rounded-lg border-2",
        "font-sans text-base md:text-lg font-bold uppercase tracking-widest",
        "transition-all duration-300",
        "overflow-hidden",
        bothReady
          ? "border-neon-cyan bg-neon-cyan/10 text-neon-cyan hover:bg-neon-cyan/20 cursor-pointer"
          : "border-muted-foreground/30 bg-muted/10 text-muted-foreground cursor-not-allowed"
      )}
      style={{
        boxShadow: bothReady ? "0 0 30px var(--glow-cyan)" : undefined
      }}
    >
      {/* Animated background */}
      {bothReady && (
        <div className="absolute inset-0 bg-gradient-to-r from-neon-cyan/0 via-neon-cyan/20 to-neon-cyan/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
      )}
      
      {/* Button content */}
      <span className="relative flex items-center gap-3">
        {isStarting ? (
          <>
            <Loader2 className="w-5 h-5 md:w-6 md:h-6 animate-spin" />
            <span>Starting Match...</span>
          </>
        ) : (
          <>
            <Swords className="w-5 h-5 md:w-6 md:h-6" />
            <span>Start Match</span>
          </>
        )}
      </span>

      {/* Corner accents */}
      {bothReady && (
        <>
          <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-neon-cyan" />
          <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-neon-cyan" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-neon-cyan" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-neon-cyan" />
        </>
      )}
    </button>
  )
}
