"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Zap, Magnet, Settings, EyeOff, Orbit, ArrowUp, ArrowDown } from "lucide-react"

interface GravityControlsProps {
  onGravityModeChange: (mode: "attraction" | "repulsion" | "orbital" | "dynamic") => void
  onGravityStrengthChange: (strength: number) => void
  onParticleCountChange: (count: number) => void
  onToggleGravityField: (show: boolean) => void
  onToggleGravity: (enabled: boolean) => void
  currentMode: string
  isVisible?: boolean
  onToggleVisibility?: () => void
}

export default function GravityControls({
  onGravityModeChange,
  onGravityStrengthChange,
  onParticleCountChange,
  onToggleGravityField,
  onToggleGravity,
  currentMode,
  isVisible = false,
  onToggleVisibility,
}: GravityControlsProps) {
  const [gravityStrength, setGravityStrength] = useState(0.5)
  const [particleCount, setParticleCount] = useState(50)
  const [showGravityField, setShowGravityField] = useState(true)
  const [gravityEnabled, setGravityEnabled] = useState(true)

  const gravityModes = [
    {
      id: "attraction" as const,
      name: "Attraction",
      description: "Particles are drawn to the mouse",
      icon: <ArrowDown className="h-4 w-4" />,
      color: "bg-blue-500",
    },
    {
      id: "repulsion" as const,
      name: "Repulsion",
      description: "Particles are pushed away from the mouse",
      icon: <ArrowUp className="h-4 w-4" />,
      color: "bg-red-500",
    },
    {
      id: "orbital" as const,
      name: "Orbital",
      description: "Particles orbit around the mouse",
      icon: <Orbit className="h-4 w-4" />,
      color: "bg-purple-500",
    },
    {
      id: "dynamic" as const,
      name: "Dynamic",
      description: "Click/hold to switch between attraction and repulsion",
      icon: <Zap className="h-4 w-4" />,
      color: "bg-green-500",
    },
  ]

  const handleGravityStrengthChange = (value: number[]) => {
    const newStrength = value[0]
    setGravityStrength(newStrength)
    onGravityStrengthChange(newStrength)
  }

  const handleParticleCountChange = (value: number[]) => {
    const newCount = value[0]
    setParticleCount(newCount)
    onParticleCountChange(newCount)
  }

  const handleToggleGravityField = (checked: boolean) => {
    setShowGravityField(checked)
    onToggleGravityField(checked)
  }

  const handleToggleGravity = (checked: boolean) => {
    setGravityEnabled(checked)
    onToggleGravity(checked)
  }

  if (!isVisible) {
    return (
      <Button
        onClick={onToggleVisibility}
        className="fixed top-4 right-4 z-50 bg-white/80 backdrop-blur-sm hover:bg-white/90 text-gray-700 border border-gray-200 shadow-lg"
        size="sm"
      >
        <Settings className="h-4 w-4 mr-2" />
        Gravity Controls
      </Button>
    )
  }

  return (
    <Card className="fixed top-4 right-4 z-50 w-80 bg-white/90 backdrop-blur-sm border border-gray-200 shadow-2xl">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Magnet className="h-5 w-5 text-purple-600" />
            Gravity Controls
          </CardTitle>
          <Button onClick={onToggleVisibility} variant="ghost" size="sm" className="h-8 w-8 p-0">
            <EyeOff className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Gravity Mode Selection */}
        <div className="space-y-3">
          <Label className="text-sm font-semibold text-gray-700">Gravity Mode</Label>
          <div className="grid grid-cols-2 gap-2">
            {gravityModes.map((mode) => (
              <Button
                key={mode.id}
                onClick={() => onGravityModeChange(mode.id)}
                variant={currentMode === mode.id ? "default" : "outline"}
                className={`h-auto p-3 flex flex-col items-center gap-2 text-xs ${
                  currentMode === mode.id ? mode.color : ""
                }`}
              >
                {mode.icon}
                <span className="font-medium">{mode.name}</span>
              </Button>
            ))}
          </div>
          <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
            {gravityModes.find((m) => m.id === currentMode)?.description}
          </div>
        </div>

        {/* Gravity Strength */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-semibold text-gray-700">Gravity Strength</Label>
            <Badge variant="secondary" className="text-xs">
              {gravityStrength.toFixed(1)}x
            </Badge>
          </div>
          <Slider
            value={[gravityStrength]}
            onValueChange={handleGravityStrengthChange}
            min={0.1}
            max={2.0}
            step={0.1}
            className="w-full"
          />
        </div>

        {/* Particle Count */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-semibold text-gray-700">Particle Count</Label>
            <Badge variant="secondary" className="text-xs">
              {particleCount}
            </Badge>
          </div>
          <Slider
            value={[particleCount]}
            onValueChange={handleParticleCountChange}
            min={20}
            max={100}
            step={5}
            className="w-full"
          />
        </div>

        {/* Toggle Options */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="gravity-enabled" className="text-sm font-semibold text-gray-700">
              Enable Gravity
            </Label>
            <Switch id="gravity-enabled" checked={gravityEnabled} onCheckedChange={handleToggleGravity} />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="gravity-field" className="text-sm font-semibold text-gray-700">
              Show Gravity Field
            </Label>
            <Switch id="gravity-field" checked={showGravityField} onCheckedChange={handleToggleGravityField} />
          </div>
        </div>

        {/* Current Mode Indicator */}
        <div className="p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-3 h-3 rounded-full ${gravityModes.find((m) => m.id === currentMode)?.color}`} />
            <span className="text-sm font-semibold text-gray-700">
              Active: {gravityModes.find((m) => m.id === currentMode)?.name}
            </span>
          </div>
          <div className="text-xs text-gray-600">
            {currentMode === "dynamic" && "Click and hold to switch to repulsion mode"}
            {currentMode === "orbital" && "Particles will orbit around your cursor"}
            {currentMode === "attraction" && "Particles are attracted to your cursor"}
            {currentMode === "repulsion" && "Particles are repelled by your cursor"}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
