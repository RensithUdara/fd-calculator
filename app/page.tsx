"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Calculator, PiggyBank, TrendingUp, Download, Eye, EyeOff, RefreshCw, Sparkles, BarChart3 } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Legend,
} from "recharts"

import jsPDF from "jspdf"
import "jspdf-autotable"

import ParticleSystem from "@/components/particle-system"
import FloatingElements from "@/components/floating-elements"
import InteractiveBackground from "@/components/interactive-background"
import GravityControls from "@/components/gravity-controls"

export default function FixedDepositCalculator() {
  const [principal, setPrincipal] = useState("")
  const [interestRate, setInterestRate] = useState("")
  const [timePeriod, setTimePeriod] = useState("")
  const [timeUnit, setTimeUnit] = useState("years")
  const [calculationType, setCalculationType] = useState("maturity")
  const [results, setResults] = useState({
    totalAmount: 0,
    interestEarned: 0,
    monthlyInterest: 0,
  })

  const [taxStatus, setTaxStatus] = useState("resident")
  const [isSeniorCitizen, setIsSeniorCitizen] = useState(false)
  const [taxResults, setTaxResults] = useState({
    grossInterest: 0,
    withholdingTax: 0,
    netInterest: 0,
    netTotalAmount: 0,
  })

  const [showComparison, setShowComparison] = useState(false)
  const [showCharts, setShowCharts] = useState(false)
  const [isCalculating, setIsCalculating] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Gravity system state
  const [gravityMode, setGravityMode] = useState<"attraction" | "repulsion" | "orbital" | "dynamic">("dynamic")
  const [gravityStrength, setGravityStrength] = useState(0.5)
  const [particleCount, setParticleCount] = useState(50)
  const [showGravityField, setShowGravityField] = useState(true)
  const [gravityEnabled, setGravityEnabled] = useState(true)
  const [showGravityControls, setShowGravityControls] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatCurrencyDetailed = (amount: number) => {
    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 2,
    }).format(amount)
  }

  const generateGrowthData = () => {
    const P = Number.parseFloat(principal) || 0
    const R = Number.parseFloat(interestRate) || 0
    const T = Number.parseFloat(timePeriod) || 0

    if (P <= 0 || R <= 0 || T <= 0) {
      return []
    }

    const totalMonths = timeUnit === "months" ? T : T * 12
    const data = []

    // Generate data points for each month
    for (let month = 0; month <= totalMonths; month++) {
      const timeInYears = month / 12
      let grossAmount = P
      let grossInterest = 0

      if (calculationType === "maturity") {
        // Compound interest calculation
        if (month > 0) {
          const n = 4 // Quarterly compounding
          grossAmount = P * Math.pow(1 + R / 100 / n, n * timeInYears)
          grossInterest = grossAmount - P
        }
      } else {
        // Simple interest calculation
        grossInterest = (P * R * timeInYears) / 100
        grossAmount = P + grossInterest
      }

      // Calculate for different tax scenarios
      const scenarios = [
        { name: "Senior Citizen", taxRate: 0, color: "#10b981" },
        { name: "Resident", taxRate: 5, color: "#3b82f6" },
        { name: "Non-Resident", taxRate: 14, color: "#ef4444" },
      ]

      const monthData: any = {
        month,
        period: month === 0 ? "Start" : `${month}M`,
        grossAmount: Math.round(grossAmount),
        grossInterest: Math.round(grossInterest),
      }

      scenarios.forEach((scenario) => {
        const withholdingTax = (grossInterest * scenario.taxRate) / 100
        const netInterest = grossInterest - withholdingTax
        const netAmount = P + netInterest

        monthData[`${scenario.name.replace(/\s+/g, "")}Amount`] = Math.round(netAmount)
        monthData[`${scenario.name.replace(/\s+/g, "")}Interest`] = Math.round(netInterest)
        monthData[`${scenario.name.replace(/\s+/g, "")}Tax`] = Math.round(withholdingTax)
      })

      data.push(monthData)
    }

    return data
  }

  const generateComparisonChartData = () => {
    const data = calculateComparisonData()
    return data.map((scenario) => ({
      status: scenario.status.replace(" (Resident)", ""),
      grossInterest: Math.round(scenario.grossInterest),
      withholdingTax: Math.round(scenario.withholdingTax),
      netInterest: Math.round(scenario.netInterest),
      netTotal: Math.round(scenario.netTotalAmount),
      effectiveRate: Number.parseFloat(scenario.effectiveRate.toFixed(2)),
    }))
  }

  const calculateFD = () => {
    setIsCalculating(true)

    // Add a small delay for smooth animation
    setTimeout(() => {
      const P = Number.parseFloat(principal) || 0
      const R = Number.parseFloat(interestRate) || 0
      const T = Number.parseFloat(timePeriod) || 0

      if (P <= 0 || R <= 0 || T <= 0) {
        setResults({ totalAmount: 0, interestEarned: 0, monthlyInterest: 0 })
        setTaxResults({ grossInterest: 0, withholdingTax: 0, netInterest: 0, netTotalAmount: 0 })
        setIsCalculating(false)
        return
      }

      // Convert time to years if needed
      const timeInYears = timeUnit === "months" ? T / 12 : T

      let totalAmount = 0
      let interestEarned = 0
      let monthlyInterest = 0

      if (calculationType === "maturity") {
        // Compound interest calculation (quarterly compounding is common in Sri Lanka)
        const n = 4 // Quarterly compounding
        totalAmount = P * Math.pow(1 + R / 100 / n, n * timeInYears)
        interestEarned = totalAmount - P
      } else {
        // Monthly interest calculation
        monthlyInterest = (P * R) / (100 * 12)
        const totalMonths = timeUnit === "months" ? T : T * 12
        interestEarned = monthlyInterest * totalMonths
        totalAmount = P + interestEarned
      }

      // Calculate withholding tax
      let taxRate = 0

      // Sri Lankan withholding tax rates
      if (taxStatus === "resident") {
        // 5% for residents, but senior citizens (60+) may have exemptions
        taxRate = isSeniorCitizen ? 0 : 5
      } else {
        // 14% for non-residents
        taxRate = 14
      }

      const withholdingTax = (interestEarned * taxRate) / 100
      const netInterest = interestEarned - withholdingTax
      const netTotalAmount = P + netInterest

      setResults({
        totalAmount: Math.round(totalAmount * 100) / 100,
        interestEarned: Math.round(interestEarned * 100) / 100,
        monthlyInterest: Math.round(monthlyInterest * 100) / 100,
      })

      setTaxResults({
        grossInterest: Math.round(interestEarned * 100) / 100,
        withholdingTax: Math.round(withholdingTax * 100) / 100,
        netInterest: Math.round(netInterest * 100) / 100,
        netTotalAmount: Math.round(netTotalAmount * 100) / 100,
      })

      setIsCalculating(false)
    }, 300)
  }

  const calculateComparisonData = () => {
    const P = Number.parseFloat(principal) || 0
    const R = Number.parseFloat(interestRate) || 0
    const T = Number.parseFloat(timePeriod) || 0

    if (P <= 0 || R <= 0 || T <= 0) {
      return []
    }

    const timeInYears = timeUnit === "months" ? T / 12 : T
    let interestEarned = 0

    if (calculationType === "maturity") {
      const n = 4
      const totalAmount = P * Math.pow(1 + R / 100 / n, n * timeInYears)
      interestEarned = totalAmount - P
    } else {
      const monthlyInterest = (P * R) / (100 * 12)
      const totalMonths = timeUnit === "months" ? T : T * 12
      interestEarned = monthlyInterest * totalMonths
    }

    const scenarios = [
      {
        status: "Senior Citizen",
        subtitle: "Resident (60+ years)",
        taxRate: 0,
        color: "from-emerald-500 to-green-600",
        bgColor: "bg-gradient-to-br from-emerald-50 to-green-50",
        textColor: "text-emerald-700",
        badgeColor: "bg-emerald-100 text-emerald-800",
      },
      {
        status: "Resident",
        subtitle: "Sri Lankan Citizen",
        taxRate: 5,
        color: "from-blue-500 to-indigo-600",
        bgColor: "bg-gradient-to-br from-blue-50 to-indigo-50",
        textColor: "text-blue-700",
        badgeColor: "bg-blue-100 text-blue-800",
      },
      {
        status: "Non-Resident",
        subtitle: "Foreign Investor",
        taxRate: 14,
        color: "from-red-500 to-rose-600",
        bgColor: "bg-gradient-to-br from-red-50 to-rose-50",
        textColor: "text-red-700",
        badgeColor: "bg-red-100 text-red-800",
      },
    ]

    return scenarios.map((scenario) => {
      const withholdingTax = (interestEarned * scenario.taxRate) / 100
      const netInterest = interestEarned - withholdingTax
      const netTotalAmount = P + netInterest
      const effectiveRate = (netInterest / P) * (12 / (timeUnit === "months" ? T : T * 12)) * 100

      return {
        ...scenario,
        grossInterest: interestEarned,
        withholdingTax,
        netInterest,
        netTotalAmount,
        effectiveRate,
      }
    })
  }

  const generatePDFReport = () => {
    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.width
    const pageHeight = doc.internal.pageSize.height

    // Header
    doc.setFontSize(20)
    doc.setTextColor(40, 40, 40)
    doc.text("Fixed Deposit Calculator Report", pageWidth / 2, 20, { align: "center" })

    doc.setFontSize(12)
    doc.setTextColor(100, 100, 100)
    doc.text(`Generated on: ${new Date().toLocaleDateString("en-GB")}`, pageWidth / 2, 30, { align: "center" })

    // Input Parameters Section
    doc.setFontSize(16)
    doc.setTextColor(40, 40, 40)
    doc.text("Investment Parameters", 20, 50)

    doc.setFontSize(11)
    doc.setTextColor(60, 60, 60)
    const params = [
      `Principal Amount: ${formatCurrencyDetailed(Number.parseFloat(principal) || 0)}`,
      `Interest Rate: ${interestRate}% per annum`,
      `Time Period: ${timePeriod} ${timeUnit}`,
      `Calculation Type: ${calculationType === "maturity" ? "Interest at Maturity (Compound)" : "Monthly Interest Payout"}`,
      `Your Tax Status: ${taxStatus === "resident" ? (isSeniorCitizen ? "Senior Citizen (Resident)" : "Resident") : "Non-Resident"}`,
    ]

    params.forEach((param, index) => {
      doc.text(param, 20, 60 + index * 8)
    })

    // Your Results Section
    doc.setFontSize(16)
    doc.setTextColor(40, 40, 40)
    doc.text("Your Calculation Results", 20, 110)

    doc.setFontSize(11)
    const yourResults = [
      ["Description", "Amount"],
      ["Principal Amount", formatCurrencyDetailed(Number.parseFloat(principal) || 0)],
      ["Gross Interest", formatCurrencyDetailed(taxResults.grossInterest)],
      ["Withholding Tax", `-${formatCurrencyDetailed(taxResults.withholdingTax)}`],
      ["Net Interest (After Tax)", formatCurrencyDetailed(taxResults.netInterest)],
      ["Net Total Amount", formatCurrencyDetailed(taxResults.netTotalAmount)],
    ]

    if (calculationType === "monthly" && results.monthlyInterest > 0) {
      yourResults.push(["Monthly Interest (Gross)", formatCurrencyDetailed(results.monthlyInterest)])
      if (taxResults.withholdingTax > 0) {
        const monthlyNet =
          (results.monthlyInterest * (100 - (taxStatus === "resident" ? (isSeniorCitizen ? 0 : 5) : 14))) / 100
        yourResults.push(["Monthly Interest (Net)", formatCurrencyDetailed(monthlyNet)])
      }
    }
    ;(doc as any).autoTable({
      startY: 120,
      head: [yourResults[0]],
      body: yourResults.slice(1),
      theme: "grid",
      headStyles: { fillColor: [59, 130, 246] },
      styles: { fontSize: 10 },
    })

    // Tax Status Comparison Section
    const comparisonData = calculateComparisonData()
    if (comparisonData.length > 0) {
      doc.addPage()

      doc.setFontSize(16)
      doc.setTextColor(40, 40, 40)
      doc.text("Tax Status Comparison Analysis", 20, 30)

      const comparisonTable = [
        [
          "Tax Status",
          "Tax Rate",
          "Gross Interest",
          "Withholding Tax",
          "Net Interest",
          "Total Amount",
          "Effective Rate",
        ],
      ]

      comparisonData.forEach((scenario) => {
        comparisonTable.push([
          scenario.status,
          `${scenario.taxRate}%`,
          formatCurrencyDetailed(scenario.grossInterest),
          `-${formatCurrencyDetailed(scenario.withholdingTax)}`,
          formatCurrencyDetailed(scenario.netInterest),
          formatCurrencyDetailed(scenario.netTotalAmount),
          `${scenario.effectiveRate.toFixed(2)}%`,
        ])
      })
      ;(doc as any).autoTable({
        startY: 40,
        head: [comparisonTable[0]],
        body: comparisonTable.slice(1),
        theme: "grid",
        headStyles: { fillColor: [59, 130, 246] },
        styles: { fontSize: 9 },
        columnStyles: {
          0: { cellWidth: 35 },
          1: { cellWidth: 20 },
          2: { cellWidth: 25 },
          3: { cellWidth: 25 },
          4: { cellWidth: 25 },
          5: { cellWidth: 30 },
          6: { cellWidth: 20 },
        },
      })

      // Key Insights
      doc.setFontSize(14)
      doc.setTextColor(40, 40, 40)
      doc.text("Key Insights", 20, (doc as any).lastAutoTable.finalY + 20)

      doc.setFontSize(10)
      doc.setTextColor(60, 60, 60)

      const seniorCitizen = comparisonData.find((d) => d.taxRate === 0)
      const resident = comparisonData.find((d) => d.taxRate === 5)
      const nonResident = comparisonData.find((d) => d.taxRate === 14)

      const insights = []

      if (seniorCitizen && resident) {
        const advantage = (((seniorCitizen.netInterest - resident.netInterest) / resident.netInterest) * 100).toFixed(1)
        insights.push(`• Senior citizens save ${advantage}% more than regular residents due to tax exemption`)
        insights.push(`• Tax savings for senior citizens: ${formatCurrencyDetailed(resident.withholdingTax)}`)
      }

      if (resident && nonResident) {
        const advantage = (((resident.netInterest - nonResident.netInterest) / nonResident.netInterest) * 100).toFixed(
          1,
        )
        insights.push(`• Residents earn ${advantage}% more than non-residents after tax`)
        insights.push(
          `• Additional tax burden for non-residents: ${formatCurrencyDetailed(nonResident.withholdingTax - resident.withholdingTax)}`,
        )
      }

      insights.push("• Tax impact ranges from 0% to 14% depending on your status")
      insights.push("• Consider your tax status when choosing investment duration")
      insights.push("• Longer investment periods amplify the tax impact differences")

      insights.forEach((insight, index) => {
        doc.text(insight, 20, (doc as any).lastAutoTable.finalY + 35 + index * 8)
      })
    }

    // Footer with disclaimers
    doc.setFontSize(8)
    doc.setTextColor(120, 120, 120)
    const disclaimers = [
      "IMPORTANT DISCLAIMERS:",
      "• This calculator provides estimates only. Please consult with your bank for exact figures.",
      "• Interest rates vary between banks and financial institutions.",
      "• Tax rates are subject to change based on government regulations.",
      "• Compound interest assumes quarterly compounding (common in Sri Lanka).",
      "• Always verify current tax rates with your bank or tax advisor before making investment decisions.",
    ]

    const startY = pageHeight - 40
    disclaimers.forEach((disclaimer, index) => {
      doc.text(disclaimer, 20, startY + index * 5)
    })

    // Save the PDF
    const fileName = `FD_Calculator_Report_${new Date().toISOString().split("T")[0]}.pdf`
    doc.save(fileName)
  }

  useEffect(() => {
    calculateFD()
  }, [principal, interestRate, timePeriod, timeUnit, calculationType, taxStatus, isSeniorCitizen])

  const resetCalculator = () => {
    setPrincipal("")
    setInterestRate("")
    setTimePeriod("")
    setTimeUnit("years")
    setCalculationType("maturity")
    setTaxStatus("resident")
    setIsSeniorCitizen(false)
    setResults({ totalAmount: 0, interestEarned: 0, monthlyInterest: 0 })
    setTaxResults({ grossInterest: 0, withholdingTax: 0, netInterest: 0, netTotalAmount: 0 })
  }

  const hasValidInputs = principal && interestRate && timePeriod
  const growthData = generateGrowthData()
  const comparisonChartData = generateComparisonChartData()

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <InteractiveBackground>
      <div className="min-h-screen relative overflow-hidden">
        {/* Enhanced Particle System with Gravitational Physics */}
        <ParticleSystem
          particleCount={particleCount}
          interactive={true}
          colors={["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#ef4444", "#06b6d4", "#ec4899"]}
          minSize={1}
          maxSize={6}
          speed={0.3}
          mouseRadius={150}
          mouseForce={0.15}
          gravitationalConstant={gravityStrength}
          enableGravity={gravityEnabled}
          mouseGravityMode={gravityMode}
        />

        {/* Floating Elements */}
        <FloatingElements count={12} interactive={true} />

        {/* Gravity Controls */}
        <GravityControls
          onGravityModeChange={setGravityMode}
          onGravityStrengthChange={setGravityStrength}
          onParticleCountChange={setParticleCount}
          onToggleGravityField={setShowGravityField}
          onToggleGravity={setGravityEnabled}
          currentMode={gravityMode}
          isVisible={showGravityControls}
          onToggleVisibility={() => setShowGravityControls(!showGravityControls)}
        />

        {/* Enhanced Background decorative elements with animations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-indigo-600/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-emerald-400/20 to-blue-600/20 rounded-full blur-3xl animate-pulse delay-1000"></div>

          {/* Floating particles */}
          <div className="absolute top-20 left-20 w-2 h-2 bg-blue-400/30 rounded-full animate-bounce delay-300"></div>
          <div className="absolute top-40 right-32 w-3 h-3 bg-emerald-400/30 rounded-full animate-bounce delay-700"></div>
          <div className="absolute bottom-32 left-1/4 w-2 h-2 bg-indigo-400/30 rounded-full animate-bounce delay-1000"></div>
          <div className="absolute bottom-20 right-20 w-4 h-4 bg-purple-400/30 rounded-full animate-bounce delay-500"></div>

          {/* Animated gradient orbs */}
          <div className="absolute top-1/3 left-1/3 w-32 h-32 bg-gradient-to-r from-pink-300/10 to-violet-300/10 rounded-full blur-2xl animate-pulse delay-2000"></div>
          <div className="absolute bottom-1/3 right-1/3 w-24 h-24 bg-gradient-to-r from-cyan-300/10 to-blue-300/10 rounded-full blur-2xl animate-pulse delay-3000"></div>
        </div>

        <div className="relative z-10 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl space-y-8">
            {/* Enhanced Header with animations */}
            <div className="text-center space-y-4 animate-fade-in-up">
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur-lg opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
                  <div className="relative bg-gradient-to-r from-blue-600 to-indigo-600 p-3 rounded-2xl transform group-hover:scale-110 transition-transform duration-300">
                    <PiggyBank className="h-8 w-8 text-white animate-pulse" />
                  </div>
                </div>
                <div className="animate-fade-in-up delay-200">
                  <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent animate-gradient-x">
                    Fixed Deposit Calculator
                  </h1>
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <Sparkles className="h-4 w-4 text-blue-600 animate-spin-slow" />
                    <span className="text-sm font-medium text-blue-600">Sri Lanka</span>
                  </div>
                </div>
              </div>
              <p className="text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed animate-fade-in-up delay-300">
                Calculate your Fixed Deposit returns with precision. Compare tax scenarios, generate detailed reports,
                and make informed investment decisions with realistic gravitational physics!
              </p>
            </div>

            <div className="grid xl:grid-cols-5 gap-8">
              {/* Enhanced Calculator Form with hover effects */}
              <div className="xl:col-span-2 animate-fade-in-left">
                <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm hover:shadow-3xl hover:bg-white/90 transition-all duration-500 transform hover:-translate-y-1">
                  <CardHeader className="pb-6">
                    <CardTitle className="flex items-center gap-3 text-xl">
                      <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg group-hover:from-blue-600 group-hover:to-indigo-600 transition-all duration-300">
                        <Calculator className="h-5 w-5 text-white" />
                      </div>
                      Investment Calculator
                    </CardTitle>
                    <CardDescription className="text-base">
                      Enter your investment details for accurate calculations
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-8">
                    {/* Principal Amount with enhanced effects */}
                    <div className="space-y-3 group">
                      <Label
                        htmlFor="principal"
                        className="text-sm font-semibold text-gray-700 group-hover:text-blue-700 transition-colors duration-200"
                      >
                        Principal Amount (LKR)
                      </Label>
                      <div className="relative">
                        <Input
                          id="principal"
                          type="number"
                          placeholder="e.g., 1,000,000"
                          value={principal}
                          onChange={(e) => setPrincipal(e.target.value)}
                          className="text-lg h-12 pl-4 pr-12 border-2 border-gray-200 focus:border-blue-500 hover:border-blue-300 transition-all duration-200 focus:shadow-lg focus:scale-[1.02]"
                        />
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 font-medium group-hover:text-blue-500 transition-colors duration-200">
                          LKR
                        </div>
                      </div>
                    </div>

                    {/* Interest Rate with enhanced effects */}
                    <div className="space-y-3 group">
                      <Label
                        htmlFor="rate"
                        className="text-sm font-semibold text-gray-700 group-hover:text-blue-700 transition-colors duration-200"
                      >
                        Annual Interest Rate
                      </Label>
                      <div className="relative">
                        <Input
                          id="rate"
                          type="number"
                          step="0.01"
                          placeholder="e.g., 12.5"
                          value={interestRate}
                          onChange={(e) => setInterestRate(e.target.value)}
                          className="text-lg h-12 pl-4 pr-12 border-2 border-gray-200 focus:border-blue-500 hover:border-blue-300 transition-all duration-200 focus:shadow-lg focus:scale-[1.02]"
                        />
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 font-medium group-hover:text-blue-500 transition-colors duration-200">
                          %
                        </div>
                      </div>
                    </div>

                    {/* Time Period with enhanced effects */}
                    <div className="space-y-3 group">
                      <Label className="text-sm font-semibold text-gray-700 group-hover:text-blue-700 transition-colors duration-200">
                        Investment Period
                      </Label>
                      <div className="flex gap-3">
                        <Input
                          type="number"
                          placeholder="e.g., 2"
                          value={timePeriod}
                          onChange={(e) => setTimePeriod(e.target.value)}
                          className="text-lg h-12 flex-1 border-2 border-gray-200 focus:border-blue-500 hover:border-blue-300 transition-all duration-200 focus:shadow-lg focus:scale-[1.02]"
                        />
                        <Select value={timeUnit} onValueChange={setTimeUnit}>
                          <SelectTrigger className="w-32 h-12 border-2 border-gray-200 hover:border-blue-300 transition-all duration-200 hover:shadow-md">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="months">Months</SelectItem>
                            <SelectItem value="years">Years</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Calculation Type with enhanced hover effects */}
                    <div className="space-y-4">
                      <Label className="text-sm font-semibold text-gray-700">Interest Calculation Method</Label>
                      <RadioGroup value={calculationType} onValueChange={setCalculationType} className="space-y-3">
                        <div className="flex items-center space-x-3 p-3 rounded-lg border-2 border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition-all duration-300 hover:shadow-md hover:scale-[1.02]">
                          <RadioGroupItem value="maturity" id="maturity" />
                          <Label htmlFor="maturity" className="cursor-pointer flex-1">
                            <div className="font-medium">Interest at Maturity</div>
                            <div className="text-sm text-gray-500">Compound interest (quarterly)</div>
                          </Label>
                        </div>
                        <div className="flex items-center space-x-3 p-3 rounded-lg border-2 border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition-all duration-300 hover:shadow-md hover:scale-[1.02]">
                          <RadioGroupItem value="monthly" id="monthly" />
                          <Label htmlFor="monthly" className="cursor-pointer flex-1">
                            <div className="font-medium">Monthly Interest Payout</div>
                            <div className="text-sm text-gray-500">Simple interest monthly</div>
                          </Label>
                        </div>
                      </RadioGroup>
                    </div>

                    {/* Tax Status with enhanced hover effects */}
                    <div className="space-y-4">
                      <Label className="text-sm font-semibold text-gray-700">Tax Status</Label>
                      <RadioGroup value={taxStatus} onValueChange={setTaxStatus} className="space-y-3">
                        <div className="flex items-center space-x-3 p-3 rounded-lg border-2 border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition-all duration-300 hover:shadow-md hover:scale-[1.02]">
                          <RadioGroupItem value="resident" id="resident" />
                          <Label htmlFor="resident" className="cursor-pointer flex-1">
                            <div className="font-medium">Sri Lankan Resident</div>
                            <div className="text-sm text-gray-500">5% withholding tax</div>
                          </Label>
                        </div>
                        <div className="flex items-center space-x-3 p-3 rounded-lg border-2 border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition-all duration-300 hover:shadow-md hover:scale-[1.02]">
                          <RadioGroupItem value="non-resident" id="non-resident" />
                          <Label htmlFor="non-resident" className="cursor-pointer flex-1">
                            <div className="font-medium">Non-Resident</div>
                            <div className="text-sm text-gray-500">14% withholding tax</div>
                          </Label>
                        </div>
                      </RadioGroup>
                    </div>

                    {/* Senior Citizen Option with enhanced effects */}
                    {taxStatus === "resident" && (
                      <div className="p-4 bg-gradient-to-r from-emerald-50 to-green-50 rounded-lg border border-emerald-200 hover:from-emerald-100 hover:to-green-100 transition-all duration-300 hover:shadow-md hover:scale-[1.02] animate-fade-in-up">
                        <div className="flex items-center space-x-3">
                          <input
                            type="checkbox"
                            id="senior-citizen"
                            checked={isSeniorCitizen}
                            onChange={(e) => setIsSeniorCitizen(e.target.checked)}
                            className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 transition-all duration-200 hover:scale-110"
                          />
                          <Label htmlFor="senior-citizen" className="cursor-pointer flex-1">
                            <div className="font-medium text-emerald-800">Senior Citizen (60+ years)</div>
                            <div className="text-sm text-emerald-600">Tax exempt - 0% withholding tax</div>
                          </Label>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons with enhanced effects */}
                    <div className="flex gap-3 pt-4">
                      <Button
                        variant="outline"
                        onClick={resetCalculator}
                        className="flex-1 h-12 border-2 hover:bg-gray-50 bg-transparent hover:shadow-lg hover:scale-105 transition-all duration-300 group"
                      >
                        <RefreshCw className="h-4 w-4 mr-2 group-hover:rotate-180 transition-transform duration-500" />
                        Reset
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Enhanced Results Section */}
              <div className="xl:col-span-3 space-y-6 animate-fade-in-right">
                {/* Action Buttons with enhanced effects */}
                <div className="flex flex-wrap gap-3">
                  <Button
                    variant={showComparison ? "default" : "outline"}
                    onClick={() => setShowComparison(!showComparison)}
                    className="flex-1 sm:flex-none h-12 min-w-48 hover:shadow-lg hover:scale-105 transition-all duration-300 group"
                  >
                    {showComparison ? (
                      <EyeOff className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform duration-200" />
                    ) : (
                      <Eye className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform duration-200" />
                    )}
                    {showComparison ? "Hide" : "Show"} Comparison
                  </Button>
                  <Button
                    variant={showCharts ? "default" : "outline"}
                    onClick={() => setShowCharts(!showCharts)}
                    className="flex-1 sm:flex-none h-12 min-w-48 hover:shadow-lg hover:scale-105 transition-all duration-300 group"
                    disabled={!hasValidInputs}
                  >
                    {showCharts ? (
                      <EyeOff className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform duration-200" />
                    ) : (
                      <BarChart3 className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform duration-200" />
                    )}
                    {showCharts ? "Hide" : "Show"} Charts
                  </Button>
                  <Button
                    onClick={generatePDFReport}
                    className="flex-1 sm:flex-none h-12 min-w-48 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 hover:shadow-lg hover:scale-105 transition-all duration-300 group"
                    disabled={!hasValidInputs}
                  >
                    <Download className="h-4 w-4 mr-2 group-hover:scale-110 group-hover:animate-bounce transition-all duration-200" />
                    Download Report
                  </Button>
                </div>

                {/* Interactive Charts with enhanced animations */}
                {showCharts && hasValidInputs && (
                  <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm hover:shadow-3xl hover:bg-white/90 transition-all duration-500 transform hover:-translate-y-1 animate-fade-in-up">
                    <CardHeader className="pb-6">
                      <CardTitle className="flex items-center gap-3 text-xl">
                        <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg animate-pulse">
                          <BarChart3 className="h-5 w-5 text-white" />
                        </div>
                        Investment Growth Analysis
                      </CardTitle>
                      <CardDescription className="text-base">
                        Interactive charts showing your investment growth over time
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Tabs defaultValue="growth" className="w-full">
                        <TabsList className="grid w-full grid-cols-3">
                          <TabsTrigger value="growth" className="hover:scale-105 transition-transform duration-200">
                            Growth Over Time
                          </TabsTrigger>
                          <TabsTrigger value="comparison" className="hover:scale-105 transition-transform duration-200">
                            Tax Comparison
                          </TabsTrigger>
                          <TabsTrigger value="breakdown" className="hover:scale-105 transition-transform duration-200">
                            Interest Breakdown
                          </TabsTrigger>
                        </TabsList>

                        <TabsContent value="growth" className="space-y-4 animate-fade-in">
                          <div className="h-80 hover:scale-[1.02] transition-transform duration-300">
                            <ChartContainer
                              config={{
                                SeniorCitizenAmount: {
                                  label: "Senior Citizen",
                                  color: "hsl(var(--chart-1))",
                                },
                                ResidentAmount: {
                                  label: "Resident",
                                  color: "hsl(var(--chart-2))",
                                },
                                NonResidentAmount: {
                                  label: "Non-Resident",
                                  color: "hsl(var(--chart-3))",
                                },
                              }}
                            >
                              <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={growthData}>
                                  <CartesianGrid strokeDasharray="3 3" />
                                  <XAxis dataKey="period" tick={{ fontSize: 12 }} interval="preserveStartEnd" />
                                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => formatCurrency(value)} />
                                  <ChartTooltip
                                    content={
                                      <ChartTooltipContent formatter={(value) => formatCurrency(Number(value))} />
                                    }
                                  />
                                  <Legend />
                                  <Area
                                    type="monotone"
                                    dataKey="SeniorCitizenAmount"
                                    stackId="1"
                                    stroke="#10b981"
                                    fill="#10b981"
                                    fillOpacity={0.6}
                                    name="Senior Citizen"
                                  />
                                  <Area
                                    type="monotone"
                                    dataKey="ResidentAmount"
                                    stackId="2"
                                    stroke="#3b82f6"
                                    fill="#3b82f6"
                                    fillOpacity={0.6}
                                    name="Resident"
                                  />
                                  <Area
                                    type="monotone"
                                    dataKey="NonResidentAmount"
                                    stackId="3"
                                    stroke="#ef4444"
                                    fill="#ef4444"
                                    fillOpacity={0.6}
                                    name="Non-Resident"
                                  />
                                </AreaChart>
                              </ResponsiveContainer>
                            </ChartContainer>
                          </div>
                          <div className="text-sm text-gray-600 text-center animate-fade-in delay-200">
                            Investment growth comparison across different tax statuses over time
                          </div>
                        </TabsContent>

                        <TabsContent value="comparison" className="space-y-4 animate-fade-in">
                          <div className="h-80 hover:scale-[1.02] transition-transform duration-300">
                            <ChartContainer
                              config={{
                                netInterest: {
                                  label: "Net Interest",
                                  color: "hsl(var(--chart-1))",
                                },
                                withholdingTax: {
                                  label: "Withholding Tax",
                                  color: "hsl(var(--chart-2))",
                                },
                              }}
                            >
                              <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={comparisonChartData}>
                                  <CartesianGrid strokeDasharray="3 3" />
                                  <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => formatCurrency(value)} />
                                  <ChartTooltip
                                    content={
                                      <ChartTooltipContent formatter={(value) => formatCurrency(Number(value))} />
                                    }
                                  />
                                  <Legend />
                                  <Bar dataKey="netInterest" fill="#10b981" name="Net Interest" />
                                  <Bar dataKey="withholdingTax" fill="#ef4444" name="Withholding Tax" />
                                </BarChart>
                              </ResponsiveContainer>
                            </ChartContainer>
                          </div>
                          <div className="text-sm text-gray-600 text-center animate-fade-in delay-200">
                            Net interest vs withholding tax comparison across tax statuses
                          </div>
                        </TabsContent>

                        <TabsContent value="breakdown" className="space-y-4 animate-fade-in">
                          <div className="h-80 hover:scale-[1.02] transition-transform duration-300">
                            <ChartContainer
                              config={{
                                SeniorCitizenInterest: {
                                  label: "Senior Citizen Interest",
                                  color: "hsl(var(--chart-1))",
                                },
                                ResidentInterest: {
                                  label: "Resident Interest",
                                  color: "hsl(var(--chart-2))",
                                },
                                NonResidentInterest: {
                                  label: "Non-Resident Interest",
                                  color: "hsl(var(--chart-3))",
                                },
                              }}
                            >
                              <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={growthData}>
                                  <CartesianGrid strokeDasharray="3 3" />
                                  <XAxis dataKey="period" tick={{ fontSize: 12 }} interval="preserveStartEnd" />
                                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => formatCurrency(value)} />
                                  <ChartTooltip
                                    content={
                                      <ChartTooltipContent formatter={(value) => formatCurrency(Number(value))} />
                                    }
                                  />
                                  <Legend />
                                  <Line
                                    type="monotone"
                                    dataKey="SeniorCitizenInterest"
                                    stroke="#10b981"
                                    strokeWidth={3}
                                    name="Senior Citizen Interest"
                                    dot={{ fill: "#10b981", strokeWidth: 2, r: 4 }}
                                  />
                                  <Line
                                    type="monotone"
                                    dataKey="ResidentInterest"
                                    stroke="#3b82f6"
                                    strokeWidth={3}
                                    name="Resident Interest"
                                    dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
                                  />
                                  <Line
                                    type="monotone"
                                    dataKey="NonResidentInterest"
                                    stroke="#ef4444"
                                    strokeWidth={3}
                                    name="Non-Resident Interest"
                                    dot={{ fill: "#ef4444", strokeWidth: 2, r: 4 }}
                                  />
                                </LineChart>
                              </ResponsiveContainer>
                            </ChartContainer>
                          </div>
                          <div className="text-sm text-gray-600 text-center animate-fade-in delay-200">
                            Net interest accumulation over time for different tax statuses
                          </div>
                        </TabsContent>
                      </Tabs>
                    </CardContent>
                  </Card>
                )}

                {/* Current Results Card with enhanced animations */}
                <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm hover:shadow-3xl hover:bg-white/90 transition-all duration-500 transform hover:-translate-y-1 animate-fade-in-up">
                  <CardHeader className="pb-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-r from-emerald-500 to-green-500 rounded-lg animate-pulse">
                          <TrendingUp className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-xl">Your Investment Results</CardTitle>
                          <CardDescription className="text-base">
                            {taxStatus === "resident"
                              ? isSeniorCitizen
                                ? "Senior Citizen"
                                : "Resident"
                              : "Non-Resident"}{" "}
                            • {calculationType === "maturity" ? "Compound" : "Monthly"} Interest
                          </CardDescription>
                        </div>
                      </div>
                      {hasValidInputs && (
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800 animate-pulse">
                          {taxStatus === "resident" ? (isSeniorCitizen ? "0%" : "5%") : "14%"} Tax
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {isCalculating ? (
                      <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        <span className="ml-3 text-gray-600 animate-pulse">Calculating...</span>
                      </div>
                    ) : (
                      <div className="grid gap-4">
                        <div className="flex justify-between items-center p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 animate-fade-in-up">
                          <span className="font-semibold text-gray-700">Principal Amount</span>
                          <span className="font-bold text-xl text-blue-700 animate-number-change">
                            {formatCurrencyDetailed(Number.parseFloat(principal) || 0)}
                          </span>
                        </div>

                        <div className="flex justify-between items-center p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 animate-fade-in-up delay-100">
                          <span className="font-semibold text-gray-700">Gross Interest</span>
                          <span className="font-bold text-xl text-green-700 animate-number-change">
                            {formatCurrencyDetailed(taxResults.grossInterest)}
                          </span>
                        </div>

                        {taxResults.withholdingTax > 0 && (
                          <div className="flex justify-between items-center p-4 bg-gradient-to-r from-red-50 to-rose-50 rounded-xl border border-red-100 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 animate-fade-in-up delay-200">
                            <span className="font-semibold text-gray-700">
                              Withholding Tax ({taxStatus === "resident" ? (isSeniorCitizen ? "0%" : "5%") : "14%"})
                            </span>
                            <span className="font-bold text-xl text-red-700 animate-number-change">
                              -{formatCurrencyDetailed(taxResults.withholdingTax)}
                            </span>
                          </div>
                        )}

                        <div className="flex justify-between items-center p-4 bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl border-2 border-emerald-200 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 animate-fade-in-up delay-300">
                          <span className="font-semibold text-gray-700">Net Interest (After Tax)</span>
                          <span className="font-bold text-2xl text-emerald-700 animate-number-change">
                            {formatCurrencyDetailed(taxResults.netInterest)}
                          </span>
                        </div>

                        <div className="flex justify-between items-center p-6 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl border-2 border-indigo-200 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 animate-fade-in-up delay-400">
                          <span className="font-semibold text-lg text-gray-700">Total Amount</span>
                          <span className="font-bold text-3xl text-indigo-700 animate-number-change animate-pulse">
                            {formatCurrencyDetailed(taxResults.netTotalAmount)}
                          </span>
                        </div>

                        {calculationType === "monthly" && results.monthlyInterest > 0 && (
                          <>
                            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-100 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 animate-fade-in-up delay-500">
                              <span className="font-semibold text-gray-700">Monthly Interest (Gross)</span>
                              <span className="font-bold text-xl text-orange-700 animate-number-change">
                                {formatCurrencyDetailed(results.monthlyInterest)}
                              </span>
                            </div>
                            {taxResults.withholdingTax > 0 && (
                              <div className="flex justify-between items-center p-4 bg-gradient-to-r from-amber-50 to-yellow-50 rounded-xl border border-amber-100 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 animate-fade-in-up delay-600">
                                <span className="font-semibold text-gray-700">Monthly Interest (Net)</span>
                                <span className="font-bold text-xl text-amber-700 animate-number-change">
                                  {formatCurrencyDetailed(
                                    (results.monthlyInterest *
                                      (100 - (taxStatus === "resident" ? (isSeniorCitizen ? 0 : 5) : 14))) /
                                      100,
                                  )}
                                </span>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Enhanced Tax Status Comparison with animations */}
                {showComparison && hasValidInputs && (
                  <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm hover:shadow-3xl hover:bg-white/90 transition-all duration-500 transform hover:-translate-y-1 animate-fade-in-up">
                    <CardHeader className="pb-6">
                      <CardTitle className="flex items-center gap-3 text-xl">
                        <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg animate-pulse">
                          <TrendingUp className="h-5 w-5 text-white" />
                        </div>
                        Tax Status Comparison
                      </CardTitle>
                      <CardDescription className="text-base">
                        Compare returns across different tax statuses for the same investment
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {calculateComparisonData().map((scenario, index) => {
                        const maxNetInterest = Math.max(...calculateComparisonData().map((s) => s.netInterest))
                        const progressPercentage =
                          maxNetInterest > 0 ? (scenario.netInterest / maxNetInterest) * 100 : 0

                        return (
                          <div
                            key={scenario.status}
                            className={`p-6 rounded-2xl ${scenario.bgColor} border-2 border-opacity-20 transition-all duration-500 hover:shadow-lg hover:scale-[1.02] hover:border-opacity-40 animate-fade-in-up`}
                            style={{ animationDelay: `${index * 100}ms` }}
                          >
                            <div className="flex justify-between items-start mb-4">
                              <div>
                                <h4 className={`font-bold text-lg ${scenario.textColor}`}>{scenario.status}</h4>
                                <p className="text-sm text-gray-600 mt-1">{scenario.subtitle}</p>
                              </div>
                              <Badge className={`${scenario.badgeColor} animate-pulse`}>{scenario.taxRate}% Tax</Badge>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-4">
                              <div className="hover:scale-105 transition-transform duration-200">
                                <div className="text-sm text-gray-600">Gross Interest</div>
                                <div className="font-bold text-lg animate-number-change">
                                  {formatCurrencyDetailed(scenario.grossInterest)}
                                </div>
                              </div>
                              <div className="hover:scale-105 transition-transform duration-200">
                                <div className="text-sm text-gray-600">Withholding Tax</div>
                                <div className="font-bold text-lg text-red-600 animate-number-change">
                                  -{formatCurrencyDetailed(scenario.withholdingTax)}
                                </div>
                              </div>
                              <div className="hover:scale-105 transition-transform duration-200">
                                <div className="text-sm text-gray-600">Net Interest</div>
                                <div className={`font-bold text-xl ${scenario.textColor} animate-number-change`}>
                                  {formatCurrencyDetailed(scenario.netInterest)}
                                </div>
                              </div>
                              <div className="hover:scale-105 transition-transform duration-200">
                                <div className="text-sm text-gray-600">Total Amount</div>
                                <div className={`font-bold text-xl ${scenario.textColor} animate-number-change`}>
                                  {formatCurrencyDetailed(scenario.netTotalAmount)}
                                </div>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <div className="flex justify-between text-sm text-gray-600">
                                <span>Return Efficiency</span>
                                <span className="font-medium animate-number-change">
                                  {progressPercentage.toFixed(1)}% of optimal
                                </span>
                              </div>
                              <Progress
                                value={progressPercentage}
                                className="h-3 hover:scale-105 transition-transform duration-200"
                              />
                              <div className="text-sm text-gray-600">
                                Effective Annual Rate:{" "}
                                <span className="font-semibold animate-number-change">
                                  {scenario.effectiveRate.toFixed(2)}%
                                </span>
                              </div>
                            </div>
                          </div>
                        )
                      })}

                      {/* Enhanced Insights with animations */}
                      <div className="mt-8 p-6 bg-gradient-to-r from-gray-50 to-slate-50 rounded-2xl border border-gray-200 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 animate-fade-in-up">
                        <h4 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                          <Sparkles className="h-5 w-5 text-blue-600 animate-spin-slow" />
                          Key Insights
                        </h4>
                        <div className="grid sm:grid-cols-2 gap-4 text-sm text-gray-700">
                          {(() => {
                            const data = calculateComparisonData()
                            if (data.length === 0) return null

                            const seniorCitizen = data.find((d) => d.taxRate === 0)
                            const resident = data.find((d) => d.taxRate === 5)
                            const nonResident = data.find((d) => d.taxRate === 14)

                            const insights = []

                            if (seniorCitizen && resident) {
                              const advantage = (
                                ((seniorCitizen.netInterest - resident.netInterest) / resident.netInterest) *
                                100
                              ).toFixed(1)
                              insights.push(
                                <div
                                  key="senior-advantage"
                                  className="flex items-start gap-2 hover:scale-105 transition-transform duration-200 animate-fade-in-up"
                                >
                                  <div className="w-2 h-2 bg-emerald-500 rounded-full mt-2 flex-shrink-0 animate-pulse"></div>
                                  <div>
                                    <div className="font-semibold">Senior Citizen Advantage</div>
                                    <div>Save {advantage}% more than regular residents</div>
                                  </div>
                                </div>,
                              )
                            }

                            if (resident && nonResident) {
                              const advantage = (
                                ((resident.netInterest - nonResident.netInterest) / nonResident.netInterest) *
                                100
                              ).toFixed(1)
                              insights.push(
                                <div
                                  key="resident-advantage"
                                  className="flex items-start gap-2 hover:scale-105 transition-transform duration-200 animate-fade-in-up delay-100"
                                >
                                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0 animate-pulse delay-200"></div>
                                  <div>
                                    <div className="font-semibold">Resident Advantage</div>
                                    <div>Earn {advantage}% more than non-residents</div>
                                  </div>
                                </div>,
                              )
                            }

                            insights.push(
                              <div
                                key="tax-impact"
                                className="flex items-start gap-2 hover:scale-105 transition-transform duration-200 animate-fade-in-up delay-200"
                              >
                                <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0 animate-pulse delay-400"></div>
                                <div>
                                  <div className="font-semibold">Tax Impact Range</div>
                                  <div>0% to 14% depending on status</div>
                                </div>
                              </div>,
                            )

                            insights.push(
                              <div
                                key="planning-tip"
                                className="flex items-start gap-2 hover:scale-105 transition-transform duration-200 animate-fade-in-up delay-300"
                              >
                                <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0 animate-pulse delay-600"></div>
                                <div>
                                  <div className="font-semibold">Planning Tip</div>
                                  <div>Consider tax status for investment duration</div>
                                </div>
                              </div>,
                            )

                            return insights
                          })()}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Enhanced Information Card with animations */}
                <Card className="shadow-xl border-0 bg-gradient-to-r from-blue-50 to-indigo-50 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 animate-fade-in-up">
                  <CardHeader>
                    <CardTitle className="text-lg text-blue-900">Important Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-blue-800">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="flex items-start gap-2 hover:scale-105 transition-transform duration-200 animate-fade-in-up">
                        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0 animate-pulse"></div>
                        <div>Interest rates vary between financial institutions</div>
                      </div>
                      <div className="flex items-start gap-2 hover:scale-105 transition-transform duration-200 animate-fade-in-up delay-100">
                        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0 animate-pulse delay-200"></div>
                        <div>Compound interest uses quarterly compounding</div>
                      </div>
                      <div className="flex items-start gap-2 hover:scale-105 transition-transform duration-200 animate-fade-in-up delay-200">
                        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0 animate-pulse delay-400"></div>
                        <div>Tax rates: 5% residents, 14% non-residents</div>
                      </div>
                      <div className="flex items-start gap-2 hover:scale-105 transition-transform duration-200 animate-fade-in-up delay-300">
                        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0 animate-pulse delay-600"></div>
                        <div>Senior citizens (60+) may be tax exempt</div>
                      </div>
                      <div className="flex items-start gap-2 hover:scale-105 transition-transform duration-200 animate-fade-in-up delay-400">
                        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0 animate-pulse delay-800"></div>
                        <div>Tax deducted at source by banks</div>
                      </div>
                      <div className="flex items-start gap-2 hover:scale-105 transition-transform duration-200 animate-fade-in-up delay-500">
                        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0 animate-pulse delay-1000"></div>
                        <div>Always verify rates with your bank</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Enhanced Footer with animations */}
            <div className="text-center py-8 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/60 backdrop-blur-sm rounded-full border border-gray-200 hover:bg-white/80 hover:shadow-lg hover:scale-105 transition-all duration-300">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-600">
                  This calculator provides estimates only. Consult your bank for exact figures.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </InteractiveBackground>
  )
}
