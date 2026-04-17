"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { Clock, Wifi, Users } from "lucide-react"

interface MatchTimerProps {
  isSearching?: boolean
  matchFound?: boolean
  onlineCount?: number
}

export function MatchTimer({ isSearching = false, matchFound = false, onlineCount = 12847 }: MatchTimerProps) {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (isSearching && !matchFound) {
      const interval = setInterval(() => {
        setSeconds(s => s + 1)
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [isSearching, matchFound])

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Status header */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Wifi className="w-4 h-4 text-green-400" />
          <span className="font-mono text-xs text-green-400">CONNECTED</span>
        </div>
        <div className="w-px h-4 bg-border" />
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-neon-cyan" />
          <span className="font-mono text-xs text-muted-foreground">
            <span className="text-neon-cyan">{onlineCount.toLocaleString()}</span> ONLINE
          </span>
        </div>
      </div>

      {/* Timer display */}
      {isSearching && (
        <div className={cn(
          "flex items-center gap-3 px-6 py-3",
          "border border-border rounded-lg",
          "bg-card/50 backdrop-blur-sm"
        )}>
          <Clock className={cn(
            "w-5 h-5",
            matchFound ? "text-green-400" : "text-neon-cyan animate-pulse"
          )} />
          <div className="flex flex-col items-start">
            <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">
              {matchFound ? "MATCH FOUND" : "SEARCHING"}
            </span>
            <span className={cn(
              "font-mono text-2xl font-bold tracking-wider",
              matchFound ? "text-green-400" : "text-foreground"
            )}>
              {formatTime(seconds)}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
