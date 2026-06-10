'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

interface ExperimentChartsProps {
  controlRate: number
  variantRate: number
  primaryMetric: string
  confidenceLevel: number
  variantSplit: Record<string, number>
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 text-xs shadow-xl">
        <p className="text-gray-300 font-medium mb-1">{label}</p>
        <p className="text-white font-bold">{payload[0].value.toFixed(2)}%</p>
      </div>
    )
  }
  return null
}

export function ExperimentCharts({
  controlRate,
  variantRate,
  primaryMetric,
  confidenceLevel,
}: ExperimentChartsProps) {
  const data = [
    { name: 'Control', rate: controlRate, fill: '#6b7280' },
    { name: 'Variant A', rate: variantRate, fill: variantRate > controlRate ? '#10b981' : '#ef4444' },
  ]

  const lift = ((variantRate - controlRate) / controlRate) * 100

  return (
    <div className="space-y-4">
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 208 }}>
          <BarChart data={data} margin={{ top: 5, right: 20, left: -15, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis
              dataKey="name"
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              axisLine={{ stroke: '#1f2937' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#6b7280', fontSize: 10 }}
              axisLine={{ stroke: '#1f2937' }}
              tickLine={false}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="rate" name="Rate" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-gray-800/50 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-500">Control</p>
          <p className="text-lg font-bold text-gray-300 mt-1">{controlRate.toFixed(1)}%</p>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-500">Variant A</p>
          <p className={`text-lg font-bold mt-1 ${variantRate > controlRate ? 'text-emerald-400' : 'text-red-400'}`}>
            {variantRate.toFixed(1)}%
          </p>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-500">Relative Lift</p>
          <p className={`text-lg font-bold mt-1 ${lift > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {lift > 0 ? '+' : ''}{lift.toFixed(1)}%
          </p>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
          <span>Statistical Confidence</span>
          <span className={confidenceLevel >= 95 ? 'text-emerald-400' : confidenceLevel >= 80 ? 'text-blue-400' : 'text-gray-400'}>
            {confidenceLevel.toFixed(1)}%
          </span>
        </div>
        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              confidenceLevel >= 95 ? 'bg-emerald-500' :
              confidenceLevel >= 80 ? 'bg-blue-500' :
              confidenceLevel >= 60 ? 'bg-yellow-500' : 'bg-gray-600'
            }`}
            style={{ width: `${confidenceLevel}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-700 mt-1">
          <span>0%</span>
          <span className="text-yellow-700">80% threshold</span>
          <span className="text-emerald-700">95% ship</span>
          <span>100%</span>
        </div>
      </div>

      <div className="text-xs text-gray-600 text-center">
        Primary metric: <span className="font-mono text-gray-500">{primaryMetric}</span>
      </div>
    </div>
  )
}
