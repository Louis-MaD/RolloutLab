import { db } from '@/lib/db'
import Link from 'next/link'
import { CheckCircle } from 'lucide-react'
import { StatusBadge } from '@/components/ui/status-badge'

export const dynamic = 'force-dynamic'

interface ChecklistItem {
  label: string
  checked: boolean
}

export default async function ChecklistsPage() {
  const checklists = await db.releaseChecklist.findMany({
    include: {
      featureFlag: { select: { id: true, name: true, key: true, environment: true, status: true } },
    },
    orderBy: { updatedAt: 'desc' },
  })

  const completedCount = checklists.filter((c) => c.status === 'Completed').length
  const inProgressCount = checklists.filter((c) => c.status === 'In Progress').length

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Release Checklists</h1>
          <p className="text-gray-400 text-sm mt-1">
            Pre-release readiness tracking for feature flags
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500">
            {completedCount} completed · {inProgressCount} in progress
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total', count: checklists.length, color: 'text-white' },
          { label: 'Completed', count: completedCount, color: 'text-emerald-400' },
          { label: 'In Progress', count: inProgressCount, color: 'text-blue-400' },
          { label: 'Not Started', count: checklists.filter((c) => c.status === 'Not Started').length, color: 'text-gray-400' },
        ].map((stat) => (
          <div key={stat.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.count}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Checklists grid */}
      <div className="grid grid-cols-2 gap-4">
        {checklists.map((checklist) => {
          const items = JSON.parse(checklist.items || '[]') as ChecklistItem[]
          const completedItems = items.filter((i) => i.checked).length

          return (
            <div key={checklist.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-colors">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1 min-w-0 pr-3">
                  <Link
                    href={`/flags/${checklist.featureFlag.id}`}
                    className="text-sm font-semibold text-white hover:text-indigo-300 transition-colors"
                  >
                    {checklist.featureFlag.name}
                  </Link>
                  <p className="text-xs text-gray-600 font-mono mt-0.5">{checklist.featureFlag.key}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className={`text-xs px-1.5 py-0.5 rounded border font-medium ${
                      checklist.featureFlag.environment === 'production' ? 'text-emerald-400 bg-emerald-900/20 border-emerald-800/50' :
                      checklist.featureFlag.environment === 'staging' ? 'text-yellow-400 bg-yellow-900/20 border-yellow-800/50' :
                      'text-blue-400 bg-blue-900/20 border-blue-800/50'
                    }`}>
                      {checklist.featureFlag.environment}
                    </span>
                    <StatusBadge status={checklist.featureFlag.status} />
                  </div>
                </div>
                <StatusBadge status={checklist.status} />
              </div>

              {/* Progress */}
              <div className="mb-4">
                <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                  <span>{completedItems}/{items.length} items completed</span>
                  <span className="font-medium text-white">{checklist.completionPercentage}%</span>
                </div>
                <div className="h-2.5 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      checklist.completionPercentage === 100 ? 'bg-emerald-500' :
                      checklist.completionPercentage >= 60 ? 'bg-blue-500' :
                      checklist.completionPercentage > 0 ? 'bg-indigo-500' : 'bg-gray-700'
                    }`}
                    style={{ width: `${checklist.completionPercentage}%` }}
                  />
                </div>
              </div>

              {/* Items */}
              <div className="space-y-2">
                {items.slice(0, 6).map((item, i) => (
                  <div key={i} className="flex items-center gap-2.5">
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 border ${
                        item.checked
                          ? 'bg-emerald-500 border-emerald-400'
                          : 'border-gray-600 bg-gray-800/50'
                      }`}
                    >
                      {item.checked && <CheckCircle className="w-3 h-3 text-white" />}
                    </div>
                    <span className={`text-xs ${item.checked ? 'text-gray-500 line-through' : 'text-gray-400'}`}>
                      {item.label}
                    </span>
                  </div>
                ))}
                {items.length > 6 && (
                  <p className="text-xs text-gray-600 pl-6">+{items.length - 6} more items</p>
                )}
              </div>

              {/* Footer */}
              <div className="mt-4 pt-3 border-t border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-gray-700 flex items-center justify-center text-xs text-gray-300">
                    {checklist.owner.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </div>
                  <span className="text-xs text-gray-500">{checklist.owner}</span>
                </div>
                <Link href={`/flags/${checklist.featureFlag.id}`} className="text-xs text-indigo-400 hover:text-indigo-300">
                  View flag →
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
