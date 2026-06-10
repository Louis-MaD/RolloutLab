import { db } from '@/lib/db'
import Link from 'next/link'
import { Activity, AlertTriangle, CheckCircle, Eye } from 'lucide-react'
import { StatusBadge } from '@/components/ui/status-badge'
import { RiskBadge } from '@/components/ui/risk-badge'

export const dynamic = 'force-dynamic'

function getHealthStatus(flag: { rolloutPercentage: number; riskLevel: string; status: string }): string {
  if (flag.status === 'Rolled Back') return 'Rolled Back'
  if (flag.status === 'Paused') return 'Paused'
  if (flag.riskLevel === 'High' && flag.rolloutPercentage > 70) return 'Watch'
  if (flag.riskLevel === 'High' && flag.rolloutPercentage > 50) return 'Monitor'
  return 'Healthy'
}

function getReleaseConfidence(flag: { rolloutPercentage: number; riskLevel: string; status: string }): number {
  if (flag.status !== 'Active') return 0
  let base = flag.rolloutPercentage
  if (flag.riskLevel === 'High') base *= 0.7
  else if (flag.riskLevel === 'Medium') base *= 0.85
  return Math.round(Math.min(100, base))
}

export default async function RolloutMonitorPage() {
  const flags = await db.featureFlag.findMany({
    where: { status: { in: ['Active', 'Paused', 'Rolled Back'] } },
    orderBy: [{ rolloutPercentage: 'desc' }, { updatedAt: 'desc' }],
  })

  const activeCount = flags.filter((f) => f.status === 'Active').length
  const watchCount = flags.filter((f) => getHealthStatus(f) === 'Watch').length

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Rollout Monitor</h1>
          <p className="text-gray-400 text-sm mt-1">
            Real-time view of all active feature flag rollouts
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 bg-emerald-900/30 border border-emerald-800/40 rounded-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-emerald-400">{activeCount} Active</span>
          </div>
          {watchCount > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 bg-yellow-900/30 border border-yellow-800/40 rounded-lg">
              <span className="w-2 h-2 rounded-full bg-yellow-400" />
              <span className="text-xs text-yellow-400">{watchCount} Watch</span>
            </div>
          )}
        </div>
      </div>

      {/* Overview cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Active Rollouts', value: activeCount, color: 'text-emerald-400', icon: CheckCircle },
          { label: 'At Watch', value: watchCount, color: 'text-yellow-400', icon: Eye },
          { label: 'Paused', value: flags.filter((f) => f.status === 'Paused').length, color: 'text-gray-400', icon: Activity },
          { label: 'Rolled Back', value: flags.filter((f) => f.status === 'Rolled Back').length, color: 'text-red-400', icon: AlertTriangle },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="flex items-center gap-3">
              <Icon className={`w-5 h-5 ${color}`} />
              <div>
                <p className={`text-2xl font-bold ${color}`}>{value}</p>
                <p className="text-xs text-gray-500">{label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Rollout table */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-800">
          <span className="text-xs text-gray-500">{flags.length} rollouts</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs text-gray-500 font-medium px-5 py-3">Feature Flag</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Status</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Rollout Progress</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Health</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Release Confidence</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Risk</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Environment</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Owner</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {flags.map((flag) => {
                const health = getHealthStatus(flag)
                const confidence = getReleaseConfidence(flag)
                return (
                  <tr key={flag.id} className="group hover:bg-gray-800/30 transition-colors">
                    <td className="px-5 py-4">
                      <Link href={`/flags/${flag.id}`} className="block">
                        <p className="text-sm font-medium text-white group-hover:text-indigo-300 transition-colors">{flag.name}</p>
                        <p className="text-xs text-gray-600 font-mono mt-0.5">{flag.key}</p>
                      </Link>
                    </td>
                    <td className="px-3 py-4">
                      <StatusBadge status={flag.status} showDot />
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-28 h-2 bg-gray-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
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
                        <span className="text-sm font-bold text-white w-10">{flag.rolloutPercentage}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            health === 'Healthy' ? 'bg-emerald-400' :
                            health === 'Watch' ? 'bg-yellow-400' :
                            health === 'Monitor' ? 'bg-orange-400' :
                            health === 'Paused' ? 'bg-gray-500' :
                            'bg-red-400'
                          }`}
                        />
                        <span className={`text-xs font-medium ${
                          health === 'Healthy' ? 'text-emerald-400' :
                          health === 'Watch' ? 'text-yellow-400' :
                          health === 'Monitor' ? 'text-orange-400' :
                          health === 'Paused' ? 'text-gray-400' :
                          'text-red-400'
                        }`}>{health}</span>
                      </div>
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${confidence >= 80 ? 'bg-emerald-500' : confidence >= 50 ? 'bg-blue-500' : 'bg-gray-600'}`}
                            style={{ width: `${confidence}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-400">{confidence}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-4">
                      <RiskBadge risk={flag.riskLevel} />
                    </td>
                    <td className="px-3 py-4">
                      <span className={`text-xs px-2 py-0.5 rounded border font-medium ${
                        flag.environment === 'production' ? 'text-emerald-400 bg-emerald-900/20 border-emerald-800/50' :
                        flag.environment === 'staging' ? 'text-yellow-400 bg-yellow-900/20 border-yellow-800/50' :
                        'text-blue-400 bg-blue-900/20 border-blue-800/50'
                      }`}>
                        {flag.environment}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gray-700 flex items-center justify-center text-xs text-gray-300">
                          {flag.owner.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <span className="text-xs text-gray-400">{flag.owner.split(' ')[0]}</span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
