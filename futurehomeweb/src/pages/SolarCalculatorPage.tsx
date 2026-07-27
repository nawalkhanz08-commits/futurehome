import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MarketingLayout } from '@/layouts/MarketingLayout'
import {
  Sun,
  Zap,
  TrendingUp,
  DollarSign,
  Leaf,
  Calculator,
  ChevronDown,
  Info,
  ShoppingBag,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { SolarBookingForm } from '@/features/solar/components/SolarBookingForm'

// Pakistan electricity tariff slabs (PKR per unit - approximate 2024)
const TARIFF_SLABS = [
  { label: 'Up to 100 units', rate: 19.99 },
  { label: '101 - 200 units', rate: 25.08 },
  { label: '201 - 300 units', rate: 32.59 },
  { label: '301 - 700 units', rate: 35.31 },
  { label: 'Above 700 units', rate: 43.95 },
]

function getRate(units: number): number {
  if (units <= 100) return TARIFF_SLABS[0].rate
  if (units <= 200) return TARIFF_SLABS[1].rate
  if (units <= 300) return TARIFF_SLABS[2].rate
  if (units <= 700) return TARIFF_SLABS[3].rate
  return TARIFF_SLABS[4].rate
}

function ResultCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: typeof Sun
  label: string
  value: string
  sub?: string
  color: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl p-5 border ${color} space-y-3`}
    >
      <div className="flex items-center gap-2">
        <Icon className="w-5 h-5" />
        <span className="text-sm font-medium opacity-80">{label}</span>
      </div>
      <div className="text-2xl font-bold">{value}</div>
      {sub && <div className="text-xs opacity-60">{sub}</div>}
    </motion.div>
  )
}

function Tooltip({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="relative inline-block">
      <Info
        className="w-3.5 h-3.5 text-gray-400 cursor-pointer hover:text-green-500 transition-colors inline"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      />
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-52 bg-white text-gray-900 text-xs rounded-lg p-2.5 shadow-xl text-center border border-gray-200"
          >
            {text}
            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-white" />
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  )
}

export default function SolarCalculatorPage() {
  const [monthlyUnits, setMonthlyUnits] = useState(400)
  const [systemSize, setSystemSize] = useState(5) // kW
  const [systemCost, setSystemCost] = useState(950000) // PKR
  const [panelEfficiency, setPanelEfficiency] = useState(20) // %
  const [peakSunHours, setPeakSunHours] = useState(5) // hrs/day Pakistan avg
  const [electricityEscalation, setElectricityEscalation] = useState(15) // % per year
  const [showAdvanced, setShowAdvanced] = useState(false)

  const results = useMemo(() => {
    const tariffRate = getRate(monthlyUnits) // PKR/unit
    const currentMonthlyBill = monthlyUnits * tariffRate
    const currentAnnualBill = currentMonthlyBill * 12

    // Solar generation
    // Simpler: kW * sun hours * degradation factor
    const dailyGenerationKwh = systemSize * peakSunHours * 0.8 // 80% efficiency factor
    const monthlyGeneration = dailyGenerationKwh * 30
    const annualGeneration = monthlyGeneration * 12

    // Coverage
    const coveragePercent = Math.min((monthlyGeneration / monthlyUnits) * 100, 100)

    // Savings
    const unitsOffSet = Math.min(monthlyGeneration, monthlyUnits)
    const monthlySavings = unitsOffSet * tariffRate
    const annualSavings = monthlySavings * 12

    // Payback
    const paybackYears = annualSavings > 0 ? systemCost / annualSavings : Infinity

    // 10-year & 25-year cumulative savings (with escalation)
    let cumulativeSavings10 = 0
    let cumulativeSavings25 = 0
    let yearlyRate = tariffRate
    for (let y = 1; y <= 25; y++) {
      const yearSavings = Math.min(monthlyGeneration, monthlyUnits) * yearlyRate * 12
      if (y <= 10) cumulativeSavings10 += yearSavings
      cumulativeSavings25 += yearSavings
      yearlyRate *= 1 + electricityEscalation / 100
    }

    // Net profit after 25 years
    const netProfit25 = cumulativeSavings25 - systemCost

    // CO2 offset (Pakistan grid: ~0.45 kg CO2/kWh)
    const annualCO2Offset = annualGeneration * 0.45

    // Trees equivalent (1 tree absorbs ~21 kg CO2/year)
    const treesEquivalent = Math.round(annualCO2Offset / 21)

    // Panels required (assuming 550W standard panels)
    const panelsRequired = Math.ceil((systemSize * 1000) / 550)

    return {
      tariffRate,
      currentMonthlyBill,
      currentAnnualBill,
      dailyGenerationKwh,
      monthlyGeneration,
      annualGeneration,
      coveragePercent,
      monthlySavings,
      annualSavings,
      paybackYears,
      cumulativeSavings10,
      cumulativeSavings25,
      netProfit25,
      annualCO2Offset,
      treesEquivalent,
      panelsRequired,
    }
  }, [monthlyUnits, systemSize, systemCost, panelEfficiency, peakSunHours, electricityEscalation])

  const fmt = (n: number) =>
    n.toLocaleString('en-PK', { maximumFractionDigits: 0 })

  return (
    <MarketingLayout>
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 text-sm font-semibold px-4 py-2 rounded-full mb-4">
              <Sun className="w-4 h-4" />
              Solar ROI Calculator
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-4">
              How much can you save with <span className="text-green-600">Solar?</span>
            </h1>
            <p className="text-gray-500 max-w-2xl mx-auto text-lg">
              Enter your monthly electricity usage and system details to get an accurate estimate of your savings, payback period, and return on investment.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* ── Input Panel ── */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-2 space-y-6"
            >
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-green-600" />
                  Your Details
                </h2>

                {/* Monthly Units */}
                <div className="space-y-2 mb-6">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-gray-700">
                      Monthly Electricity Usage{' '}
                      <Tooltip text="Check your WAPDA bill for monthly units consumed" />
                    </label>
                    <span className="text-sm font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                      {monthlyUnits} units
                    </span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={2000}
                    step={25}
                    value={monthlyUnits}
                    onChange={(e) => setMonthlyUnits(Number(e.target.value))}
                    className="w-full h-2 bg-green-100 rounded-lg appearance-none cursor-pointer accent-green-500"
                  />
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>50</span><span>2000 units</span>
                  </div>
                </div>

                {/* Current Bill */}
                <div className="bg-red-50 border border-red-100 rounded-2xl p-4 mb-6">
                  <div className="text-xs text-red-500 font-medium mb-1">Current monthly bill (estimated)</div>
                  <div className="text-2xl font-bold text-red-600">
                    Rs {fmt(results.currentMonthlyBill)}
                  </div>
                  <div className="text-xs text-red-400 mt-1">
                    At Rs {results.tariffRate.toFixed(2)}/unit (NEPRA {TARIFF_SLABS.find((s) => monthlyUnits <= parseInt(s.label))?.label ?? 'Above 700 units'} slab)
                  </div>
                </div>

                {/* System Size */}
                <div className="space-y-2 mb-6">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-gray-700">
                      Solar System Size{' '}
                      <Tooltip text="For 400 units/month, a 5 kW system is typical" />
                    </label>
                    <span className="text-sm font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                      {systemSize} kW
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={30}
                    step={0.5}
                    value={systemSize}
                    onChange={(e) => setSystemSize(Number(e.target.value))}
                    className="w-full h-2 bg-green-100 rounded-lg appearance-none cursor-pointer accent-green-500"
                  />
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>1 kW</span><span>30 kW</span>
                  </div>
                </div>

                {/* System Cost */}
                <div className="space-y-2 mb-6">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-gray-700">
                      Total Installation Cost{' '}
                      <Tooltip text="Includes panels, inverter, mounting, and installation. Approx Rs 150,000–200,000 per kW." />
                    </label>
                    <span className="text-sm font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                      Rs {fmt(systemCost)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={100000}
                    max={5000000}
                    step={50000}
                    value={systemCost}
                    onChange={(e) => setSystemCost(Number(e.target.value))}
                    className="w-full h-2 bg-green-100 rounded-lg appearance-none cursor-pointer accent-green-500"
                  />
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Rs 1 Lac</span><span>Rs 50 Lac</span>
                  </div>
                </div>

                {/* Advanced Toggle */}
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="w-full flex items-center justify-between text-sm font-semibold text-gray-500 hover:text-green-600 transition-colors py-2"
                >
                  Advanced Settings
                  <ChevronDown className={`w-4 h-4 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {showAdvanced && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden space-y-4 mt-4"
                    >
                      {/* Peak Sun Hours */}
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <label className="text-sm font-semibold text-gray-700">
                            Peak Sun Hours/Day <Tooltip text="Pakistan average: 4.5–5.5 hrs. Higher in Punjab/Sindh." />
                          </label>
                          <span className="text-xs font-bold text-green-600">{peakSunHours} hrs</span>
                        </div>
                        <input type="range" min={3} max={7} step={0.5} value={peakSunHours}
                          onChange={(e) => setPeakSunHours(Number(e.target.value))}
                          className="w-full h-2 bg-green-100 rounded-lg appearance-none cursor-pointer accent-green-500" />
                      </div>

                      {/* Panel Efficiency */}
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <label className="text-sm font-semibold text-gray-700">
                            Panel Efficiency <Tooltip text="Standard mono-PERC panels: 19–21%. Premium: 22–23%." />
                          </label>
                          <span className="text-xs font-bold text-green-600">{panelEfficiency}%</span>
                        </div>
                        <input type="range" min={15} max={25} step={1} value={panelEfficiency}
                          onChange={(e) => setPanelEfficiency(Number(e.target.value))}
                          className="w-full h-2 bg-green-100 rounded-lg appearance-none cursor-pointer accent-green-500" />
                      </div>

                      {/* Electricity Escalation */}
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <label className="text-sm font-semibold text-gray-700">
                            Annual Tariff Increase <Tooltip text="Pakistani electricity tariffs have historically increased 10–20% per year." />
                          </label>
                          <span className="text-xs font-bold text-green-600">{electricityEscalation}%</span>
                        </div>
                        <input type="range" min={5} max={25} step={1} value={electricityEscalation}
                          onChange={(e) => setElectricityEscalation(Number(e.target.value))}
                          className="w-full h-2 bg-green-100 rounded-lg appearance-none cursor-pointer accent-green-500" />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* CTA */}
              <Link
                to="/products?category=solar"
                className="flex items-center justify-center gap-3 w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold text-base shadow-lg shadow-green-200 hover:shadow-xl hover:-translate-y-0.5 transition-all"
              >
                <ShoppingBag className="w-5 h-5" />
                Shop Solar Products
              </Link>
            </motion.div>

            {/* ── Results Panel ── */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-3 space-y-6"
            >
              {/* Key Results */}
              <div className="grid grid-cols-2 gap-4">
                <ResultCard
                  icon={DollarSign}
                  label="Monthly Savings"
                  value={`Rs ${fmt(results.monthlySavings)}`}
                  sub={`Rs ${fmt(results.annualSavings)} per year`}
                  color="bg-green-50 border-green-200 text-green-700"
                />
                <ResultCard
                  icon={TrendingUp}
                  label="Payback Period"
                  value={results.paybackYears === Infinity ? 'N/A' : `${results.paybackYears.toFixed(1)} yrs`}
                  sub="Based on current tariff"
                  color="bg-blue-50 border-blue-200 text-blue-700"
                />
                <ResultCard
                  icon={Zap}
                  label="Bill Coverage"
                  value={`${results.coveragePercent.toFixed(0)}%`}
                  sub={`${fmt(results.monthlyGeneration)} units/month generated`}
                  color="bg-amber-50 border-amber-200 text-amber-700"
                />
                <ResultCard
                  icon={Leaf}
                  label="CO₂ Saved/Year"
                  value={`${fmt(results.annualCO2Offset)} kg`}
                  sub={`≈ ${results.treesEquivalent} trees planted`}
                  color="bg-emerald-50 border-emerald-200 text-emerald-700"
                />
              </div>

              {/* Cumulative Savings Timeline */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-6">Cumulative Savings Timeline</h3>
                <div className="space-y-4">
                  {[
                    { year: 1, savings: results.annualSavings },
                    { year: 5, savings: results.annualSavings * 5 },
                    { year: 10, savings: results.cumulativeSavings10 },
                    { year: 25, savings: results.cumulativeSavings25 },
                  ].map(({ year, savings }) => {
                    const net = savings - systemCost
                    const barWidth = Math.min((savings / (results.cumulativeSavings25 || 1)) * 100, 100)
                    return (
                      <div key={year} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium text-gray-700">Year {year}</span>
                          <div className="text-right">
                            <span className="font-bold text-gray-900">Rs {fmt(savings)}</span>
                            <span className={`ml-2 text-xs font-semibold ${net >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                              {net >= 0 ? '+' : ''}Rs {fmt(net)} net
                            </span>
                          </div>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${barWidth}%` }}
                            transition={{ delay: 0.3, duration: 0.8, ease: 'easeOut' }}
                            className={`h-full rounded-full ${net >= 0 ? 'bg-gradient-to-r from-green-400 to-emerald-500' : 'bg-gradient-to-r from-orange-400 to-red-400'}`}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* 25-Year Net Profit */}
              <div className="bg-gradient-to-r from-green-600 to-emerald-700 rounded-3xl p-6 text-white">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <p className="text-green-100 text-sm font-medium mb-1">25-Year Net Profit</p>
                    <p className="text-4xl font-bold">
                      Rs {fmt(Math.max(results.netProfit25, 0))}
                    </p>
                    <p className="text-green-200 text-sm mt-2">
                      After full system cost recovery (Rs {fmt(systemCost)})
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-green-100 text-sm font-medium mb-1">Total Generation (25yr)</p>
                    <p className="text-2xl font-bold">{fmt(results.annualGeneration * 25)} kWh</p>
                    <p className="text-green-200 text-sm mt-2">
                      {fmt(results.annualCO2Offset * 25 / 1000)} tons CO₂ prevented
                    </p>
                  </div>
                </div>
              </div>

              {/* System Summary */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-4">System Summary</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                  {[
                    { label: 'System Size', value: `${systemSize} kW` },
                    { label: 'Panels Required', value: `${results.panelsRequired} (550W)` },
                    { label: 'Daily Output', value: `${results.dailyGenerationKwh.toFixed(1)} kWh` },
                    { label: 'Monthly Output', value: `${fmt(results.monthlyGeneration)} units` },
                    { label: 'Annual Output', value: `${fmt(results.annualGeneration)} kWh` },
                    { label: 'Current Tariff', value: `Rs ${results.tariffRate.toFixed(2)}/unit` },
                    { label: 'Annual Bill Now', value: `Rs ${fmt(results.currentAnnualBill)}` },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-gray-50 rounded-xl p-3">
                      <p className="text-gray-500 text-xs mb-1">{label}</p>
                      <p className="font-bold text-gray-900">{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Booking Form */}
              <SolarBookingForm
                monthlyUnits={monthlyUnits}
                systemSizeKw={systemSize}
                panelsRequired={results.panelsRequired}
                estimatedCost={systemCost}
              />

            </motion.div>
          </div>
        </div>
      </div>
    </MarketingLayout>
  )
}
