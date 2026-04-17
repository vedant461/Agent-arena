"use client"

import { useState } from "react"
import dynamic from "next/dynamic"

const Spline = dynamic(() => import("@splinetool/react-spline"), { ssr: false })

export function BackgroundSpline() {
  const [loaded, setLoaded] = useState(false)

  return (
    <>
      {/* 3D Scene — sits behind everything */}
      <div
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%) scale(1.2)", // Incorporating standard scale alongside translate to ensure coverage without collapse
          width: "100vw",
          height: "100vh",
          minWidth: "100vw",
          minHeight: "100vh",
          zIndex: -10,
          pointerEvents: "none",
          overflow: "hidden",
          opacity: loaded ? 1 : 0,
          transition: "opacity 1s ease-in",
          backgroundColor: "#000",
        }}
      >
        <Spline
          scene="/waveform.splinecode"
          onLoad={() => setLoaded(true)}
          renderMode="manual"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            pointerEvents: "none",
          }}
        />
      </div>
    </>
  )
}
