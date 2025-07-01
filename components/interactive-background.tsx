"use client"

import type React from "react"

import { useEffect, useRef, useState } from "react"

interface BackgroundProps {
  children: React.ReactNode
}

export default function InteractiveBackground({ children }: BackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [isHovering, setIsHovering] = useState(false)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect()
        setMousePosition({
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100,
        })
      }
    }

    const handleMouseEnter = () => setIsHovering(true)
    const handleMouseLeave = () => setIsHovering(false)

    const container = containerRef.current
    if (container) {
      container.addEventListener("mousemove", handleMouseMove)
      container.addEventListener("mouseenter", handleMouseEnter)
      container.addEventListener("mouseleave", handleMouseLeave)

      return () => {
        container.removeEventListener("mousemove", handleMouseMove)
        container.removeEventListener("mouseenter", handleMouseEnter)
        container.removeEventListener("mouseleave", handleMouseLeave)
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen overflow-hidden"
      style={{
        background: `
          radial-gradient(
            circle at ${mousePosition.x}% ${mousePosition.y}%, 
            rgba(59, 130, 246, ${isHovering ? "0.15" : "0.08"}) 0%, 
            rgba(16, 185, 129, ${isHovering ? "0.1" : "0.05"}) 25%, 
            rgba(139, 92, 246, ${isHovering ? "0.08" : "0.03"}) 50%, 
            transparent 70%
          ),
          linear-gradient(135deg, 
            rgba(248, 250, 252, 0.9) 0%, 
            rgba(241, 245, 249, 0.95) 50%, 
            rgba(226, 232, 240, 0.9) 100%
          )
        `,
        transition: "background 0.3s ease-out",
      }}
    >
      {/* Animated mesh gradient overlay */}
      <div
        className="absolute inset-0 opacity-30 transition-opacity duration-500"
        style={{
          background: `
            conic-gradient(
              from ${mousePosition.x * 3.6}deg at ${mousePosition.x}% ${mousePosition.y}%, 
              rgba(59, 130, 246, 0.1), 
              rgba(16, 185, 129, 0.1), 
              rgba(139, 92, 246, 0.1), 
              rgba(245, 158, 11, 0.1), 
              rgba(59, 130, 246, 0.1)
            )
          `,
        }}
      />

      {/* Interactive light spots */}
      <div
        className="absolute w-96 h-96 rounded-full blur-3xl transition-all duration-700 ease-out"
        style={{
          left: `${mousePosition.x}%`,
          top: `${mousePosition.y}%`,
          transform: "translate(-50%, -50%)",
          background: `radial-gradient(circle, 
            rgba(59, 130, 246, ${isHovering ? "0.2" : "0.1"}) 0%, 
            rgba(16, 185, 129, ${isHovering ? "0.15" : "0.08"}) 50%, 
            transparent 70%
          )`,
        }}
      />

      {/* Secondary light spot with delay */}
      <div
        className="absolute w-64 h-64 rounded-full blur-2xl transition-all duration-1000 ease-out"
        style={{
          left: `${100 - mousePosition.x}%`,
          top: `${100 - mousePosition.y}%`,
          transform: "translate(-50%, -50%)",
          background: `radial-gradient(circle, 
            rgba(139, 92, 246, ${isHovering ? "0.15" : "0.08"}) 0%, 
            rgba(245, 158, 11, ${isHovering ? "0.1" : "0.05"}) 50%, 
            transparent 70%
          )`,
        }}
      />

      {children}
    </div>
  )
}
