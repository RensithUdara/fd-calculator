"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Calculator, PiggyBank, TrendingUp, BarChart3, Sparkles, Star, Zap, Target } from "lucide-react"

interface FloatingElement {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  rotation: number
  rotationSpeed: number
  scale: number
  opacity: number
  icon: React.ReactNode
  color: string
  life: number
  maxLife: number
}

interface FloatingElementsProps {
  count?: number
  interactive?: boolean
}

export default function FloatingElements({ count = 15, interactive = true }: FloatingElementsProps) {
  const [elements, setElements] = useState<FloatingElement[]>([])
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })

  const icons = [
    { icon: <Calculator className="w-full h-full" />, color: "text-blue-400" },
    { icon: <PiggyBank className="w-full h-full" />, color: "text-emerald-400" },
    { icon: <TrendingUp className="w-full h-full" />, color: "text-green-400" },
    { icon: <BarChart3 className="w-full h-full" />, color: "text-purple-400" },
    { icon: <Sparkles className="w-full h-full" />, color: "text-yellow-400" },
    { icon: <Star className="w-full h-full" />, color: "text-pink-400" },
    { icon: <Zap className="w-full h-full" />, color: "text-orange-400" },
    { icon: <Target className="w-full h-full" />, color: "text-indigo-400" },
  ]

  const createFloatingElement = (id: number): FloatingElement => {
    const iconData = icons[Math.floor(Math.random() * icons.length)]

    return {
      id,
      x: Math.random() * dimensions.width,
      y: Math.random() * dimensions.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 2,
      scale: 0.3 + Math.random() * 0.4,
      opacity: 0.1 + Math.random() * 0.2,
      icon: iconData.icon,
      color: iconData.color,
      life: 0,
      maxLife: 5000 + Math.random() * 5000, // 5-10 seconds
    }
  }

  useEffect(() => {
    const updateDimensions = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }

    updateDimensions()
    window.addEventListener("resize", updateDimensions)

    return () => window.removeEventListener("resize", updateDimensions)
  }, [])

  useEffect(() => {
    if (dimensions.width === 0 || dimensions.height === 0) return

    setElements(Array.from({ length: count }, (_, i) => createFloatingElement(i)))
  }, [count, dimensions])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }

    if (interactive) {
      window.addEventListener("mousemove", handleMouseMove)
      return () => window.removeEventListener("mousemove", handleMouseMove)
    }
  }, [interactive])

  useEffect(() => {
    const animationInterval = setInterval(() => {
      setElements((prevElements) =>
        prevElements.map((element) => {
          const newElement = { ...element }

          // Update life
          newElement.life += 50

          // Respawn if too old
          if (newElement.life > newElement.maxLife) {
            return createFloatingElement(element.id)
          }

          // Mouse interaction
          if (interactive) {
            const dx = mousePosition.x - newElement.x
            const dy = mousePosition.y - newElement.y
            const distance = Math.sqrt(dx * dx + dy * dy)
            const mouseRadius = 150

            if (distance < mouseRadius) {
              const force = ((mouseRadius - distance) / mouseRadius) * 0.02
              const angle = Math.atan2(dy, dx)

              // Repel from mouse
              newElement.vx -= Math.cos(angle) * force
              newElement.vy -= Math.sin(angle) * force

              // Increase scale and opacity when near mouse
              const proximity = 1 - distance / mouseRadius
              newElement.scale = Math.min(1, 0.3 + proximity * 0.5)
              newElement.opacity = Math.min(0.6, 0.1 + proximity * 0.4)
              newElement.rotationSpeed = (Math.random() - 0.5) * 5
            } else {
              // Return to normal
              newElement.scale = Math.max(0.3, newElement.scale - 0.01)
              newElement.opacity = Math.max(0.1, newElement.opacity - 0.005)
              newElement.rotationSpeed = (Math.random() - 0.5) * 2
            }
          }

          // Apply velocity damping
          newElement.vx *= 0.98
          newElement.vy *= 0.98

          // Add random movement
          newElement.vx += (Math.random() - 0.5) * 0.01
          newElement.vy += (Math.random() - 0.5) * 0.01

          // Update position
          newElement.x += newElement.vx
          newElement.y += newElement.vy

          // Update rotation
          newElement.rotation += newElement.rotationSpeed

          // Boundary wrapping
          if (newElement.x < -50) newElement.x = dimensions.width + 50
          if (newElement.x > dimensions.width + 50) newElement.x = -50
          if (newElement.y < -50) newElement.y = dimensions.height + 50
          if (newElement.y > dimensions.height + 50) newElement.y = -50

          // Fade in/out based on life
          const lifeRatio = newElement.life / newElement.maxLife
          if (lifeRatio < 0.1) {
            newElement.opacity *= lifeRatio / 0.1
          } else if (lifeRatio > 0.9) {
            newElement.opacity *= (1 - lifeRatio) / 0.1
          }

          return newElement
        }),
      )
    }, 50) // 20fps for floating elements

    return () => clearInterval(animationInterval)
  }, [interactive, mousePosition, dimensions])

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {elements.map((element) => (
        <div
          key={element.id}
          className={`absolute w-8 h-8 ${element.color} transition-all duration-300`}
          style={{
            left: `${element.x}px`,
            top: `${element.y}px`,
            transform: `rotate(${element.rotation}deg) scale(${element.scale})`,
            opacity: element.opacity,
          }}
        >
          {element.icon}
        </div>
      ))}
    </div>
  )
}
