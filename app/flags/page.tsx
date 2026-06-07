import { db } from '@/lib/db'
import Link from 'next/link'
import { Plus, Flag, Search } from 'lucide-react'
import { StatusBadge } from '@/components/ui/status-badge'
import { RiskBadge } from '@/components/ui/risk-badge'
import { FlagsClient } from './flags-client'

async function getFlags() {
  return db.featureFlag.findMany({
    orderBy: { updatedAt: 'desc' },
  })
}

export default async function FlagsPage() {
  const flags = await getFlags()

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Feature Flags</h1>
          <p className="text-gray-400 text-sm mt-1">
            {flags.length} flags across all environments
          </p>
        </div>
        <Link
          href="/flags/new"
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-500 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Flag
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-3">
        {[
          { label: 'Total', count: flags.length, color: 'text-white' },
          { label: 'Active', count: flags.filter((f) => f.status === 'Active').length, color: 'text-emerald-400' },
          { label: 'Draft', count: flags.filter((f) => f.status === 'Draft').length, color: 'text-gray-400' },
          { label: 'Paused', count: flags.filter((f) => f.status === 'Paused').length, color: 'text-yellow-400' },
          { label: 'Rolled Back', count: flags.filter((f) => f.status === 'Rolled Back').length, color: 'text-red-400' },
        ].map((stat) => (
          <div key={stat.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.count}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <FlagsClient flags={flags} />
    </div>
  )
}
