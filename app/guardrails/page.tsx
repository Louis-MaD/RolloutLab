import { db } from '@/lib/db'
import { Shield, AlertTriangle } from 'lucide-react'
import { StatusBadge } from '@/components/ui/status-badge'

export const dynamic = 'force-dynamic'

export default async function GuardrailsPage() {
  const guardrails = await db.guardrail.findMany({
    include: {
      links: {
        include: {
          featureFlag: { select: { id: true, name: true, key: true } },
        },
      },
    },
    orderBy: [{ status: 'asc' }, { name: 'asc' }],
  })

  const critical = guardrails.filter((g) => g.status === 'Critical')
  const healthy = guardrails.filter((g) => g.status === 'Healthy')

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Guardrails</h1>
          <p className="text-gray-400 text-sm mt-1">
            Safety thresholds protecting production metrics
          </p>
        </div>
        {critical.length > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-red-950/40 border border-red-700/50 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <span className="text-sm text-red-300 font-medium">{critical.length} Critical Alert{critical.length > 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <p className="text-2xl font-bold text-white">{guardrails.length}</p>
          <p className="text-xs text-gray-500 mt-1">Total Guardrails</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <p className="text-2xl font-bold text-emerald-400">{healthy.length}</p>
          <p className="text-xs text-gray-500 mt-1">Healthy</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <p className="text-2xl font-bold text-yellow-400">{guardrails.filter((g) => g.status === 'Watch').length}</p>
          <p className="text-xs text-gray-500 mt-1">Watching</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <p className="text-2xl font-bold text-red-400">{critical.length}</p>
          <p className="text-xs text-gray-500 mt-1">Critical</p>
        </div>
      </div>

      {/* Guardrails grid */}
      <div className="grid grid-cols-2 gap-4">
        {guardrails.map((g) => {
          const usagePercent = Math.min(100, (Math.abs(g.currentValue) / Math.abs(g.threshold)) * 100)
          const isCritical = g.status === 'Critical'
          const linkedFlags = g.links.filter((l) => l.featureFlag)

          return (
            <div
              key={g.id}
              className={`bg-gray-900 border rounded-xl p-5 ${
                isCritical ? 'border-red-700/50 bg-red-950/10' : 'border-gray-800'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${isCritical ? 'bg-red-900/40' : 'bg-gray-800'}`}>
                    {isCritical ? (
                      <AlertTriangle className="w-4 h-4 text-red-400" />
                    ) : (
                      <Shield className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{g.name}</p>
                    <p className="text-xs text-gray-600 font-mono mt-0.5">{g.metric}</p>
                  </div>
                </div>
                <StatusBadge status={g.status} showDot />
              </div>

              {/* Threshold bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                  <span>Current: <span className={isCritical ? 'text-red-400 font-bold' : 'text-white'}>{g.currentValue.toFixed(1)}</span></span>
                  <span>Threshold: <span className="text-gray-300">{g.threshold.toFixed(1)}</span></span>
                </div>
                <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isCritical ? 'bg-red-500' :
                      usagePercent > 75 ? 'bg-yellow-500' :
                      'bg-emerald-500'
                    }`}
                    style={{ width: `${usagePercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-700 mt-1">
                  <span>0</span>
                  <span>{usagePercent.toFixed(0)}% of threshold</span>
                  <span>limit</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Owner</p>
                  <p className="text-xs text-gray-400 mt-0.5">{g.owner}</p>
                </div>
                {linkedFlags.length > 0 && (
                  <div className="text-right">
                    <p className="text-xs text-gray-600">Linked Flags</p>
                    <div className="flex gap-1 mt-0.5 justify-end">
                      {linkedFlags.slice(0, 2).map((link) => (
                        <span key={link.id} className="text-xs text-indigo-400 font-mono bg-indigo-900/20 px-1.5 py-0.5 rounded">
                          {link.featureFlag?.key}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {isCritical && (
                <div className="mt-4 pt-3 border-t border-red-800/40">
                  <p className="text-xs text-red-300 font-medium">
                    Threshold exceeded by {((Math.abs(g.currentValue) - Math.abs(g.threshold)) / Math.abs(g.threshold) * 100).toFixed(1)}%
                  </p>
                  <p className="text-xs text-red-400/60 mt-0.5">Immediate investigation required</p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
