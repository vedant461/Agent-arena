"use client"

import { cn } from "@/lib/utils"
import { Gamepad2, Settings, LogOut } from "lucide-react"

export function LobbyHeader() {
  return (
    <header className="relative w-full border-b border-border bg-card/30 backdrop-blur-sm">
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-neon-cyan via-transparent to-neon-orange" />
      
      <div className="flex items-center justify-between px-4 md:px-8 py-4">
        {/* Logo section */}
        <div className="flex items-center gap-3">
          <div className={cn(
            "p-2 rounded-lg",
            "border border-neon-cyan/50",
            "bg-neon-cyan/10"
          )}>
            <Gamepad2 className="w-6 h-6 text-neon-cyan" />
          </div>
          <div className="flex flex-col">
            <h1 className="font-sans text-lg md:text-xl font-bold tracking-wider text-foreground">
              NEXUS <span className="text-neon-cyan">ARENA</span>
            </h1>
            <span className="font-mono text-[10px] text-muted-foreground tracking-widest uppercase">
              Competitive Matchmaking
            </span>
          </div>
        </div>

        {/* Nav actions */}
        <div className="flex items-center gap-2 md:gap-4">
          <button className={cn(
            "p-2 rounded-lg border border-border",
            "bg-secondary/50 hover:bg-secondary",
            "transition-all duration-200",
            "text-muted-foreground hover:text-foreground"
          )}>
            <Settings className="w-5 h-5" />
          </button>
          <button className={cn(
            "flex items-center gap-2 px-3 py-2",
            "rounded-lg border border-border",
            "bg-secondary/50 hover:bg-destructive/20 hover:border-destructive/50",
            "transition-all duration-200",
            "text-muted-foreground hover:text-destructive"
          )}>
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline font-mono text-xs uppercase tracking-wider">Exit</span>
          </button>
        </div>
      </div>
    </header>
  )
}
