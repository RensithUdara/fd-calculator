"use client"

import { useEffect, useRef, useState, useCallback } from "react"

interface Particle {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  size: number
  opacity: number
  color: string
  type: "circle" | "square" | "triangle" | "star" | "diamond"
  rotation: number
  rotationSpeed: number
  pulsePhase: number
  originalSize: number
  life: number
  maxLife: number
  mass: number
  trail: { x: number; y: number; opacity: number }[]
  gravitationalField: number
  isOrbiting: boolean
  orbitRadius: number
  orbitAngle: number
  orbitSpeed: number
}

interface MousePosition {
  x: number
  y: number
  isPressed: boolean
  gravitationalMass: number
}

interface GravitationalField {
  x: number
  y: number
  strength: number
  radius: number
  type: "attraction" | "repulsion" | "orbital"
}

interface ParticleSystemProps {
  particleCount?: number
  interactive?: boolean
  colors?: string[]
  minSize?: number
  maxSize?: number
  speed?: number
  mouseRadius?: number
  mouseForce?: number
  gravitationalConstant?: number
  enableGravity?: boolean
  mouseGravityMode?: "attraction" | "repulsion" | "orbital" | "dynamic"
}

export default function ParticleSystem({
  particleCount = 50,
  interactive = true,
  colors = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#ef4444", "#06b6d4"],
  minSize = 2,
  maxSize = 8,
  speed = 0.5,
  mouseRadius = 150,
  mouseForce = 0.1,
  gravitationalConstant = 0.5,
  enableGravity = true,
  mouseGravityMode = "dynamic",
}: ParticleSystemProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>()
  const particlesRef = useRef<Particle[]>([])
  const mouseRef = useRef<MousePosition>({ x: 0, y: 0, isPressed: false, gravitationalMass: 100 })
  const gravitationalFieldsRef = useRef<GravitationalField[]>([])
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })
  const [showGravityField, setShowGravityField] = useState(true)

  // Particle types and their drawing functions
  const drawParticle = useCallback((ctx: CanvasRenderingContext2D, particle: Particle) => {
    // Draw trail
    if (particle.trail.length > 1) {
      ctx.save()
      ctx.strokeStyle = particle.color
      ctx.lineWidth = 1
      ctx.globalCompositeOperation = "lighter"

      for (let i = 1; i < particle.trail.length; i++) {
        const current = particle.trail[i]
        const previous = particle.trail[i - 1]

        ctx.globalAlpha = current.opacity * 0.5
        ctx.beginPath()
        ctx.moveTo(previous.x, previous.y)
        ctx.lineTo(current.x, current.y)
        ctx.stroke()
      }
      ctx.restore()
    }

    // Draw gravitational field around massive particles
    if (particle.mass > 5) {
      ctx.save()
      const fieldRadius = particle.mass * 3
      const gradient = ctx.createRadialGradient(particle.x, particle.y, 0, particle.x, particle.y, fieldRadius)
      gradient.addColorStop(0, `${particle.color}20`)
      gradient.addColorStop(1, `${particle.color}00`)

      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(particle.x, particle.y, fieldRadius, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    // Draw main particle
    ctx.save()
    ctx.globalAlpha = particle.opacity
    ctx.fillStyle = particle.color
    ctx.strokeStyle = particle.color
    ctx.lineWidth = particle.mass > 5 ? 2 : 1

    ctx.translate(particle.x, particle.y)
    ctx.rotate(particle.rotation)

    const size = particle.size

    // Add glow effect for massive particles
    if (particle.mass > 5) {
      ctx.shadowColor = particle.color
      ctx.shadowBlur = size
    }

    switch (particle.type) {
      case "circle":
        ctx.beginPath()
        ctx.arc(0, 0, size, 0, Math.PI * 2)
        ctx.fill()
        if (particle.mass > 5) {
          ctx.stroke()
        }
        break

      case "square":
        ctx.fillRect(-size, -size, size * 2, size * 2)
        if (particle.mass > 5) {
          ctx.strokeRect(-size, -size, size * 2, size * 2)
        }
        break

      case "triangle":
        ctx.beginPath()
        ctx.moveTo(0, -size)
        ctx.lineTo(-size, size)
        ctx.lineTo(size, size)
        ctx.closePath()
        ctx.fill()
        if (particle.mass > 5) {
          ctx.stroke()
        }
        break

      case "star":
        ctx.beginPath()
        for (let i = 0; i < 5; i++) {
          const angle = (i * Math.PI * 2) / 5 - Math.PI / 2
          const x = Math.cos(angle) * size
          const y = Math.sin(angle) * size
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)

          const innerAngle = ((i + 0.5) * Math.PI * 2) / 5 - Math.PI / 2
          const innerX = Math.cos(innerAngle) * (size * 0.4)
          const innerY = Math.sin(innerAngle) * (size * 0.4)
          ctx.lineTo(innerX, innerY)
        }
        ctx.closePath()
        ctx.fill()
        if (particle.mass > 5) {
          ctx.stroke()
        }
        break

      case "diamond":
        ctx.beginPath()
        ctx.moveTo(0, -size)
        ctx.lineTo(size, 0)
        ctx.lineTo(0, size)
        ctx.lineTo(-size, 0)
        ctx.closePath()
        ctx.fill()
        if (particle.mass > 5) {
          ctx.stroke()
        }
        break
    }

    ctx.restore()
  }, [])

  // Create a new particle
  const createParticle = useCallback(
    (id: number, width: number, height: number): Particle => {
      const types: Particle["type"][] = ["circle", "square", "triangle", "star", "diamond"]
      const size = minSize + Math.random() * (maxSize - minSize)
      const mass = size * (0.5 + Math.random() * 1.5) // Mass roughly proportional to size

      return {
        id,
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * speed,
        vy: (Math.random() - 0.5) * speed,
        size,
        opacity: 0.3 + Math.random() * 0.4,
        color: colors[Math.floor(Math.random() * colors.length)],
        type: types[Math.floor(Math.random() * types.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.02,
        pulsePhase: Math.random() * Math.PI * 2,
        originalSize: size,
        life: 0,
        maxLife: 300 + Math.random() * 200,
        mass,
        trail: [],
        gravitationalField: mass * 0.1,
        isOrbiting: false,
        orbitRadius: 0,
        orbitAngle: 0,
        orbitSpeed: 0,
      }
    },
    [colors, minSize, maxSize, speed],
  )

  // Initialize particles
  const initParticles = useCallback(
    (width: number, height: number) => {
      particlesRef.current = Array.from({ length: particleCount }, (_, i) => createParticle(i, width, height))
    },
    [particleCount, createParticle],
  )

  // Update particle physics
  const updateParticle = useCallback(
    (particle: Particle, width: number, height: number, deltaTime: number) => {
      // Age the particle
      particle.life += deltaTime

      // Respawn particle if it's too old
      if (particle.life > particle.maxLife) {
        const newParticle = createParticle(particle.id, width, height)
        Object.assign(particle, newParticle)
        return
      }

      // Update trail
      particle.trail.push({ x: particle.x, y: particle.y, opacity: particle.opacity })
      if (particle.trail.length > 10) {
        particle.trail.shift()
      }

      // Update trail opacity
      particle.trail.forEach((point, index) => {
        point.opacity *= 0.95
      })

      // Mouse interaction
      if (interactive) {
        const dx = mouseRef.current.x - particle.x
        const dy = mouseRef.current.y - particle.y
        const distance = Math.sqrt(dx * dx + dy * dy)

        if (distance < mouseRadius) {
          const force = ((mouseRadius - distance) / mouseRadius) * mouseForce
          const angle = Math.atan2(dy, dx)

          // Repel particles from mouse
          particle.vx -= Math.cos(angle) * force
          particle.vy -= Math.sin(angle) * force

          // Add some attraction for variety
          if (distance > mouseRadius * 0.3) {
            particle.vx += Math.cos(angle) * force * 0.3
            particle.vy += Math.sin(angle) * force * 0.3
          }

          // Increase size and opacity when near mouse
          const proximity = 1 - distance / mouseRadius
          particle.size = particle.originalSize * (1 + proximity * 0.5)
          particle.opacity = Math.min(0.8, particle.opacity + proximity * 0.3)
          particle.rotationSpeed += proximity * 0.05

          // Increase mass temporarily for stronger gravitational effects
          particle.mass = particle.originalSize * (1 + proximity * 2)
        } else {
          // Return to original size and opacity
          particle.size = particle.originalSize
          particle.opacity = Math.max(0.3, particle.opacity - 0.01)
          particle.mass = particle.originalSize
        }
      }

      // Apply velocity damping
      particle.vx *= 0.995
      particle.vy *= 0.995

      // Limit maximum velocity to prevent runaway particles
      const maxVelocity = 5
      const currentVelocity = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy)
      if (currentVelocity > maxVelocity) {
        particle.vx = (particle.vx / currentVelocity) * maxVelocity
        particle.vy = (particle.vy / currentVelocity) * maxVelocity
      }

      // Update position
      particle.x += particle.vx
      particle.y += particle.vy

      // Update rotation
      particle.rotation += particle.rotationSpeed

      // Pulse effect
      particle.pulsePhase += 0.05
      const pulse = Math.sin(particle.pulsePhase) * 0.1 + 1
      particle.size = particle.originalSize * pulse

      // Boundary collision with bounce
      if (particle.x < 0 || particle.x > width) {
        particle.vx *= -0.8
        particle.x = Math.max(0, Math.min(width, particle.x))
      }
      if (particle.y < 0 || particle.y > height) {
        particle.vy *= -0.8
        particle.y = Math.max(0, Math.min(height, particle.y))
      }

      // Fade in/out based on life
      const lifeRatio = particle.life / particle.maxLife
      if (lifeRatio < 0.1) {
        particle.opacity = (lifeRatio / 0.1) * 0.7
      } else if (lifeRatio > 0.9) {
        particle.opacity = ((1 - lifeRatio) / 0.1) * 0.7
      }
    },
    [interactive, mouseRadius, mouseForce, createParticle],
  )

  // Animation loop
  const animate = useCallback(
    (currentTime: number) => {
      const canvas = canvasRef.current
      if (!canvas) return

      const ctx = canvas.getContext("2d")
      if (!ctx) return

      // Clear canvas with fade effect
      ctx.fillStyle = "rgba(248, 250, 252, 0.05)"
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Update and draw particles
      particlesRef.current.forEach((particle) => {
        updateParticle(particle, canvas.width, canvas.height, 16.67) // ~60fps
        drawParticle(ctx, particle)
      })

      // Draw connections between nearby particles
      if (interactive) {
        ctx.strokeStyle = "rgba(59, 130, 246, 0.2)"
        ctx.lineWidth = 1

        for (let i = 0; i < particlesRef.current.length; i++) {
          for (let j = i + 1; j < particlesRef.current.length; j++) {
            const p1 = particlesRef.current[i]
            const p2 = particlesRef.current[j]
            const dx = p1.x - p2.x
            const dy = p1.y - p2.y
            const distance = Math.sqrt(dx * dx + dy * dy)

            if (distance < 100) {
              const opacity = ((100 - distance) / 100) * 0.3
              ctx.globalAlpha = opacity
              ctx.beginPath()
              ctx.moveTo(p1.x, p1.y)
              ctx.lineTo(p2.x, p2.y)
              ctx.stroke()
              ctx.globalAlpha = 1
            }
          }
        }
      }

      animationRef.current = requestAnimationFrame(animate)
    },
    [updateParticle, drawParticle, interactive],
  )

  // Handle mouse movement
  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    mouseRef.current.x = event.clientX - rect.left
    mouseRef.current.y = event.clientY - rect.top
  }, [])

  // Handle mouse press for dynamic gravity mode
  const handleMouseDown = useCallback(() => {
    mouseRef.current.isPressed = true
    mouseRef.current.gravitationalMass = 200 // Increase mass when pressed
  }, [])

  const handleMouseUp = useCallback(() => {
    mouseRef.current.isPressed = false
    mouseRef.current.gravitationalMass = 100 // Return to normal mass
  }, [])

  // Handle touch movement
  const handleTouchMove = useCallback((event: TouchEvent) => {
    if (!canvasRef.current || event.touches.length === 0) return

    event.preventDefault()
    const rect = canvasRef.current.getBoundingClientRect()
    const touch = event.touches[0]
    mouseRef.current.x = touch.clientX - rect.left
    mouseRef.current.y = touch.clientY - rect.top
  }, [])

  const handleTouchStart = useCallback(() => {
    mouseRef.current.isPressed = true
    mouseRef.current.gravitationalMass = 200
  }, [])

  const handleTouchEnd = useCallback(() => {
    mouseRef.current.isPressed = false
    mouseRef.current.gravitationalMass = 100
  }, [])

  // Handle resize
  const handleResize = useCallback(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()

    canvas.width = rect.width * window.devicePixelRatio
    canvas.height = rect.height * window.devicePixelRatio

    const ctx = canvas.getContext("2d")
    if (ctx) {
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
    }

    setDimensions({ width: rect.width, height: rect.height })
    initParticles(rect.width, rect.height)
  }, [initParticles])

  // Setup and cleanup
  useEffect(() => {
    handleResize()

    window.addEventListener("resize", handleResize)
    if (interactive) {
      window.addEventListener("mousemove", handleMouseMove)
      window.addEventListener("mousedown", handleMouseDown)
      window.addEventListener("mouseup", handleMouseUp)
      window.addEventListener("touchmove", handleTouchMove, { passive: false })
      window.addEventListener("touchstart", handleTouchStart)
      window.addEventListener("touchend", handleTouchEnd)
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("resize", handleResize)
      if (interactive) {
        window.removeEventListener("mousemove", handleMouseMove)
        window.removeEventListener("mousedown", handleMouseDown)
        window.removeEventListener("mouseup", handleMouseUp)
        window.removeEventListener("touchmove", handleTouchMove)
        window.removeEventListener("touchstart", handleTouchStart)
        window.removeEventListener("touchend", handleTouchEnd)
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [
    handleResize,
    handleMouseMove,
    handleMouseDown,
    handleMouseUp,
    handleTouchMove,
    handleTouchStart,
    handleTouchEnd,
    animate,
    interactive,
  ])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{
        width: "100%",
        height: "100%",
      }}
    />
  )
}
