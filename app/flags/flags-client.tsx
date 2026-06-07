'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Search, SlidersHorizontal, ArrowRight, ExternalLink } from 'lucide-react'
import { StatusBadge } from '@/components/ui/status-badge'
import { RiskBadge } from '@/components/ui/risk-badge'

interface FeatureFlag {
  id: string
  name: string
  key: string
  description: string
  environment: string
  status: string
  rolloutPercentage: number
  targetAudience: string
  owner: string
  riskLevel: string
  successMetric: string | null
  createdAt: Date
  updatedAt: Date
}

interface FlagsClientProps {
  flags: FeatureFlag[]
}

const envColors: Record<string, string> = {
  production: 'text-emerald-400 bg-emerald-900/20 border-emerald-800/50',
  staging: 'text-yellow-400 bg-yellow-900/20 border-yellow-800/50',
  development: 'text-blue-400 bg-blue-900/20 border-blue-800/50',
}

export function FlagsClient({ flags }: FlagsClientProps) {
  const [search, setSearch] = useState('')
  const [envFilter, setEnvFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [riskFilter, setRiskFilter] = useState('all')

  const filtered = flags.filter((f) => {
    const matchSearch =
      !search ||
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.key.toLowerCase().includes(search.toLowerCase()) ||
      f.owner.toLowerCase().includes(search.toLowerCase())
    const matchEnv = envFilter === 'all' || f.environment === envFilter
    const matchStatus = statusFilter === 'all' || f.status === statusFilter
    const matchRisk = riskFilter === 'all' || f.riskLevel === riskFilter
    return matchSearch && matchEnv && matchStatus && matchRisk
  })

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      {/* Filters */}
      <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-800 bg-gray-900/50">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
          <input
            type="text"
            placeholder="Search flags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-gray-800/60 border border-gray-700 rounded-lg pl-8 pr-3 py-1.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-3.5 h-3.5 text-gray-500" />
          <select
            value={envFilter}
            onChange={(e) => setEnvFilter(e.target.value)}
            className="bg-gray-800 border border-gray-700 text-gray-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Environments</option>
            <option value="production">Production</option>
            <option value="staging">Staging</option>
            <option value="development">Development</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-gray-800 border border-gray-700 text-gray-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Draft">Draft</option>
            <option value="Paused">Paused</option>
            <option value="Rolled Back">Rolled Back</option>
          </select>
          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="bg-gray-800 border border-gray-700 text-gray-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Risk Levels</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
        <span className="text-xs text-gray-600 ml-auto">{filtered.length} results</span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="text-left text-xs text-gray-500 font-medium px-5 py-3">Flag</th>
              <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Environment</th>
              <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Status</th>
              <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Rollout</th>
              <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Risk</th>
              <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Owner</th>
              <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Metric</th>
              <th className="px-3 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/50">
            {filtered.map((flag) => (
              <tr
                key={flag.id}
                className="group hover:bg-gray-800/30 transition-colors cursor-pointer"
              >
                <td className="px-5 py-3.5">
                  <Link href={`/flags/${flag.id}`} className="block">
                    <p className="text-sm font-medium text-white group-hover:text-indigo-300 transition-colors">
                      {flag.name}
                    </p>
                    <p className="text-xs text-gray-600 font-mono mt-0.5">{flag.key}</p>
                  </Link>
                </td>
                <td className="px-3 py-3.5">
                  <span
                    className={`text-xs px-2 py-0.5 rounded border font-medium ${envColors[flag.environment] ?? 'text-gray-400 bg-gray-800 border-gray-700'}`}
                  >
                    {flag.environment}
                  </span>
                </td>
                <td className="px-3 py-3.5">
                  <StatusBadge status={flag.status} showDot />
                </td>
                <td className="px-3 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          flag.rolloutPercentage === 100
                            ? 'bg-emerald-500'
                            : flag.rolloutPercentage >= 75
                              ? 'bg-blue-500'
                              : flag.rolloutPercentage >= 25
                                ? 'bg-indigo-500'
                                : flag.rolloutPercentage > 0
                                  ? 'bg-indigo-600'
                                  : 'bg-gray-700'
                        }`}
                        style={{ width: `${flag.rolloutPercentage}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-400 w-8">{flag.rolloutPercentage}%</span>
                  </div>
                </td>
                <td className="px-3 py-3.5">
                  <RiskBadge risk={flag.riskLevel} />
                </td>
                <td className="px-3 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gray-700 flex items-center justify-center text-xs text-gray-300">
                      {flag.owner.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                    </div>
                    <span className="text-xs text-gray-400">{flag.owner.split(' ')[0]}</span>
                  </div>
                </td>
                <td className="px-3 py-3.5">
                  {flag.successMetric ? (
                    <span className="text-xs text-gray-600 font-mono">{flag.successMetric}</span>
                  ) : (
                    <span className="text-xs text-gray-700">—</span>
                  )}
                </td>
                <td className="px-3 py-3.5">
                  <Link href={`/flags/${flag.id}`} className="flex items-center justify-center w-7 h-7 rounded-lg hover:bg-gray-700 text-gray-600 hover:text-gray-300 transition-colors">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-600">
            <p className="text-sm">No flags match your filters</p>
            <p className="text-xs mt-1">Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>
    </div>
  )
}
