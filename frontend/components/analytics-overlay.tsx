"use client"

import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts"
import { X } from "lucide-react"

// ═══════════════════════════════════════════════════
// SIMULATED DATA GENERATOR
// ═══════════════════════════════════════════════════

function rand(min: number, max: number) {
  return Math.round((min + Math.random() * (max - min)) * 10) / 10
}

export function getSimulatedReport(
  winnerSide: "left" | "right",
  leftModel: string,
  rightModel: string
) {
  // Winner always gets a statistical edge
  const wBonus = 8

  const leftRadar = {
    Logic:       winnerSide === "left" ? rand(75, 98) : rand(55, 80),
    Speed:       winnerSide === "left" ? rand(70, 95) : rand(60, 85),
    Security:    winnerSide === "left" ? rand(80, 99) : rand(50, 78),
    "UI/UX":     winnerSide === "left" ? rand(72, 96) : rand(58, 82),
    Scalability: winnerSide === "left" ? rand(68, 94) : rand(52, 76),
  }
  const rightRadar = {
    Logic:       winnerSide === "right" ? rand(75, 98) : rand(55, 80),
    Speed:       winnerSide === "right" ? rand(70, 95) : rand(60, 85),
    Security:    winnerSide === "right" ? rand(80, 99) : rand(50, 78),
    "UI/UX":     winnerSide === "right" ? rand(72, 96) : rand(58, 82),
    Scalability: winnerSide === "right" ? rand(68, 94) : rand(52, 76),
  }

  const radarData = Object.keys(leftRadar).map((key) => ({
    metric: key,
    left: leftRadar[key as keyof typeof leftRadar],
    right: rightRadar[key as keyof typeof rightRadar],
  }))

  // Token efficiency pie
  const leftUseful = rand(62, 88)
  const rightUseful = rand(58, 85)
  const leftPie = [
    { name: "Useful Tokens", value: leftUseful },
    { name: "Redundant Tokens", value: 100 - leftUseful },
  ]
  const rightPie = [
    { name: "Useful Tokens", value: rightUseful },
    { name: "Redundant Tokens", value: 100 - rightUseful },
  ]

  // Inference latency line graph (30 data points across 60s)
  const latencyData = Array.from({ length: 30 }, (_, i) => {
    const baseL = winnerSide === "left" ? rand(20, 45) : rand(35, 70)
    const baseR = winnerSide === "right" ? rand(20, 45) : rand(35, 70)
    return {
      second: (i + 1) * 2,
      left: baseL + Math.sin(i * 0.5) * rand(2, 8),
      right: baseR + Math.cos(i * 0.4) * rand(2, 8),
    }
  })

  // Chaos resilience — winner is always higher
  const leftChaos = winnerSide === "left" ? rand(72, 96) : rand(38, 68)
  const rightChaos = winnerSide === "right" ? rand(72, 96) : rand(38, 68)

  // Pros & cons
  const leftPros = winnerSide === "left"
    ? ["Superior logic flow architecture", "Minimal hallucination rate (< 2%)", "Efficient token utilization", "Strong error recovery patterns"]
    : ["Adequate baseline performance", "Passable code structure", "Standard security compliance"]
  const leftCons = winnerSide === "left"
    ? ["Slight latency spike at T+34s", "Minor formatting inconsistency"]
    : ["High latency in tool-calling sequences", "Redundant token generation (38%)", "Failed 2 edge-case validations", "Weak error cascade handling"]

  const rightPros = winnerSide === "right"
    ? ["Superior logic flow architecture", "Minimal hallucination rate (< 2%)", "Efficient token utilization", "Strong error recovery patterns"]
    : ["Adequate baseline performance", "Passable code structure", "Standard security compliance"]
  const rightCons = winnerSide === "right"
    ? ["Slight latency spike at T+34s", "Minor formatting inconsistency"]
    : ["High latency in tool-calling sequences", "Redundant token generation (38%)", "Failed 2 edge-case validations", "Weak error cascade handling"]

  return {
    radarData,
    leftPie, rightPie,
    latencyData,
    leftChaos, rightChaos,
    leftPros, leftCons,
    rightPros, rightCons,
    leftModel: leftModel || "Agent_Left",
    rightModel: rightModel || "Agent_Right",
    matchId: `MX-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    timestamp: new Date().toLocaleTimeString(),
  }
}

// ═══════════════════════════════════════════════════
// PIE CHART COLORS
// ═══════════════════════════════════════════════════
const CYAN_COLORS = ["#00ffff", "#0a2a3a"]
const ORANGE_COLORS = ["#ff8c00", "#2a1a0a"]

// ═══════════════════════════════════════════════════
// ANALYTICS OVERLAY COMPONENT
// ═══════════════════════════════════════════════════

interface AnalyticsOverlayProps {
  verdict: any
  leftModel: string
  rightModel: string
  onClose: () => void
}

export function AnalyticsOverlay({ verdict, leftModel, rightModel, onClose }: AnalyticsOverlayProps) {
  const report = getSimulatedReport(verdict.winner, leftModel, rightModel)

  return (
    <AnimatePresence>
      <motion.div
        key="analytics-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto"
        style={{ backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)" }}
      >
        {/* Background gradient */}
        <div className="fixed inset-0 bg-black/80 pointer-events-none" />

        {/* Content */}
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative w-full max-w-7xl mx-auto p-8 pb-16 my-8"
        >
          {/* ── HEADER ── */}
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="font-mono text-2xl md:text-3xl font-black text-white tracking-tight">
                AGENT_<span className="text-neon-cyan">INTELLIGENCE</span>_REPORT
              </h2>
              <div className="mt-2 flex gap-6 font-mono text-[10px] text-white/40 uppercase tracking-widest">
                <span>MATCH_ID: <span className="text-neon-cyan/70">{report.matchId}</span></span>
                <span>TIMESTAMP: <span className="text-neon-cyan/70">{report.timestamp}</span></span>
                <span>DURATION: <span className="text-neon-cyan/70">60.0s</span></span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="flex items-center gap-2 px-5 py-2 bg-white/5 border border-white/10 text-white/60 hover:text-white hover:border-neon-cyan/50 hover:bg-neon-cyan/5 transition-all font-mono text-xs uppercase tracking-widest rounded"
            >
              <X className="w-4 h-4" />
              CLOSE_REPORT
            </button>
          </div>

          {/* ── WINNER BANNER ── */}
          <div className="mb-10 p-4 border border-yellow-500/30 bg-yellow-500/5 rounded-lg flex items-center justify-center gap-4">
            <span className="font-mono text-yellow-500 text-xs uppercase tracking-widest">VERDICT:</span>
            <span className="font-black text-2xl text-yellow-400 italic uppercase">
              {verdict.winner === "left" ? report.leftModel : report.rightModel} WINS
            </span>
          </div>

          {/* ── SIDE-BY-SIDE COMPARISON ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            {/* Left Agent */}
            <div className="border border-neon-cyan/20 bg-neon-cyan/[0.02] rounded-lg p-6">
              <h3 className="font-mono text-neon-cyan text-sm uppercase tracking-widest mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-neon-cyan" />
                {report.leftModel}
                {verdict.winner === "left" && <span className="text-yellow-400 text-[10px] ml-auto">★ WINNER</span>}
              </h3>

              <div className="mb-4">
                <span className="font-mono text-[10px] text-green-400/70 uppercase tracking-widest">Strengths</span>
                <ul className="mt-2 space-y-1">
                  {report.leftPros.map((p, i) => (
                    <li key={i} className="font-mono text-xs text-white/70 flex items-start gap-2">
                      <span className="text-green-400 mt-0.5">+</span> {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mb-4">
                <span className="font-mono text-[10px] text-red-400/70 uppercase tracking-widest">Weaknesses</span>
                <ul className="mt-2 space-y-1">
                  {report.leftCons.map((c, i) => (
                    <li key={i} className="font-mono text-xs text-white/50 flex items-start gap-2">
                      <span className="text-red-400 mt-0.5">−</span> {c}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="font-mono text-[10px] text-white/40 uppercase tracking-widest">Chaos Resilience</span>
                <div className="flex items-center gap-3">
                  <div className="w-32 h-2 bg-black rounded-full overflow-hidden border border-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${report.leftChaos}%` }}
                      transition={{ duration: 1.2, delay: 0.3 }}
                      className="h-full bg-gradient-to-r from-neon-cyan/60 to-neon-cyan rounded-full"
                    />
                  </div>
                  <span className="font-mono text-sm text-neon-cyan font-bold">{report.leftChaos}%</span>
                </div>
              </div>
            </div>

            {/* Right Agent */}
            <div className="border border-neon-orange/20 bg-neon-orange/[0.02] rounded-lg p-6">
              <h3 className="font-mono text-neon-orange text-sm uppercase tracking-widest mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-neon-orange" />
                {report.rightModel}
                {verdict.winner === "right" && <span className="text-yellow-400 text-[10px] ml-auto">★ WINNER</span>}
              </h3>

              <div className="mb-4">
                <span className="font-mono text-[10px] text-green-400/70 uppercase tracking-widest">Strengths</span>
                <ul className="mt-2 space-y-1">
                  {report.rightPros.map((p, i) => (
                    <li key={i} className="font-mono text-xs text-white/70 flex items-start gap-2">
                      <span className="text-green-400 mt-0.5">+</span> {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mb-4">
                <span className="font-mono text-[10px] text-red-400/70 uppercase tracking-widest">Weaknesses</span>
                <ul className="mt-2 space-y-1">
                  {report.rightCons.map((c, i) => (
                    <li key={i} className="font-mono text-xs text-white/50 flex items-start gap-2">
                      <span className="text-red-400 mt-0.5">−</span> {c}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="font-mono text-[10px] text-white/40 uppercase tracking-widest">Chaos Resilience</span>
                <div className="flex items-center gap-3">
                  <div className="w-32 h-2 bg-black rounded-full overflow-hidden border border-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${report.rightChaos}%` }}
                      transition={{ duration: 1.2, delay: 0.3 }}
                      className="h-full bg-gradient-to-r from-neon-orange/60 to-neon-orange rounded-full"
                    />
                  </div>
                  <span className="font-mono text-sm text-neon-orange font-bold">{report.rightChaos}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── CHARTS ROW ── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">

            {/* 1. Performance Radar */}
            <div className="border border-white/10 bg-white/[0.02] rounded-lg p-5">
              <h4 className="font-mono text-[10px] text-white/50 uppercase tracking-widest mb-4">Performance Radar</h4>
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={report.radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.08)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 10, fontFamily: "monospace" }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar name={report.leftModel} dataKey="left" stroke="#00ffff" fill="#00ffff" fillOpacity={0.15} strokeWidth={2} />
                  <Radar name={report.rightModel} dataKey="right" stroke="#ff8c00" fill="#ff8c00" fillOpacity={0.15} strokeWidth={2} />
                  <Legend
                    wrapperStyle={{ fontFamily: "monospace", fontSize: 10, color: "rgba(255,255,255,0.5)" }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* 2. Token Efficiency Pies */}
            <div className="border border-white/10 bg-white/[0.02] rounded-lg p-5">
              <h4 className="font-mono text-[10px] text-white/50 uppercase tracking-widest mb-4">Token Efficiency</h4>
              <div className="flex items-center justify-around">
                <div className="flex flex-col items-center">
                  <ResponsiveContainer width={120} height={120}>
                    <PieChart>
                      <Pie data={report.leftPie} dataKey="value" cx="50%" cy="50%" innerRadius={30} outerRadius={50} strokeWidth={0}>
                        {report.leftPie.map((_, i) => <Cell key={i} fill={CYAN_COLORS[i]} />)}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <span className="font-mono text-[9px] text-neon-cyan/60 mt-1">{report.leftModel}</span>
                  <span className="font-mono text-sm text-neon-cyan font-bold">{report.leftPie[0].value}%</span>
                </div>
                <div className="flex flex-col items-center">
                  <ResponsiveContainer width={120} height={120}>
                    <PieChart>
                      <Pie data={report.rightPie} dataKey="value" cx="50%" cy="50%" innerRadius={30} outerRadius={50} strokeWidth={0}>
                        {report.rightPie.map((_, i) => <Cell key={i} fill={ORANGE_COLORS[i]} />)}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <span className="font-mono text-[9px] text-neon-orange/60 mt-1">{report.rightModel}</span>
                  <span className="font-mono text-sm text-neon-orange font-bold">{report.rightPie[0].value}%</span>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-center gap-4 font-mono text-[9px] text-white/30">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-neon-cyan" /> Useful</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-white/10" /> Redundant</span>
              </div>
            </div>

            {/* 3. Inference Latency Line */}
            <div className="border border-white/10 bg-white/[0.02] rounded-lg p-5">
              <h4 className="font-mono text-[10px] text-white/50 uppercase tracking-widest mb-4">Inference Latency (ms)</h4>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={report.latencyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis
                    dataKey="second"
                    tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 9, fontFamily: "monospace" }}
                    tickFormatter={(v) => `${v}s`}
                    axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                  />
                  <YAxis
                    tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 9, fontFamily: "monospace" }}
                    axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                    width={35}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(0,0,0,0.9)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: 6,
                      fontFamily: "monospace",
                      fontSize: 11,
                    }}
                    labelFormatter={(v) => `T+${v}s`}
                  />
                  <Line type="monotone" dataKey="left" stroke="#00ffff" strokeWidth={2} dot={false} name={report.leftModel} />
                  <Line type="monotone" dataKey="right" stroke="#ff8c00" strokeWidth={2} dot={false} name={report.rightModel} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ── RETURN BUTTON ── */}
          <div className="flex justify-center">
            <button
              onClick={onClose}
              className="px-10 py-3 bg-neon-cyan/10 border-2 border-neon-cyan text-neon-cyan font-mono text-sm uppercase tracking-widest hover:bg-neon-cyan hover:text-black transition-all active:scale-95 rounded"
            >
              RETURN_TO_ARENA
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
