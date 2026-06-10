import { db } from '@/lib/db'
import { FileText, Flag, FlaskConical, Shield, Settings } from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'

export const dynamic = 'force-dynamic'

const actionConfig: Record<string, { label: string; color: string; bg: string }> = {
  'flag.created': { label: 'Created', color: 'text-emerald-400', bg: 'bg-emerald-900/30' },
  'flag.rollout_increased': { label: 'Rollout +', color: 'text-blue-400', bg: 'bg-blue-900/30' },
  'flag.paused': { label: 'Paused', color: 'text-yellow-400', bg: 'bg-yellow-900/30' },
  'flag.rolled_back': { label: 'Rolled Back', color: 'text-red-400', bg: 'bg-red-900/30' },
  'flag.targeting_updated': { label: 'Targeting Updated', color: 'text-purple-400', bg: 'bg-purple-900/30' },
  'flag.approved': { label: 'Approved', color: 'text-emerald-400', bg: 'bg-emerald-900/30' },
  'experiment.created': { label: 'Created', color: 'text-indigo-400', bg: 'bg-indigo-900/30' },
  'experiment.started': { label: 'Started', color: 'text-blue-400', bg: 'bg-blue-900/30' },
  'experiment.shipped': { label: 'Shipped', color: 'text-emerald-400', bg: 'bg-emerald-900/30' },
  'experiment.readout_generated': { label: 'AI Readout', color: 'text-purple-400', bg: 'bg-purple-900/30' },
  'experiment.failed_guardrail': { label: 'Guardrail Failed', color: 'text-red-400', bg: 'bg-red-900/30' },
  'experiment.rolled_back': { label: 'Rolled Back', color: 'text-red-400', bg: 'bg-red-900/30' },
  'experiment.paused': { label: 'Paused', color: 'text-yellow-400', bg: 'bg-yellow-900/30' },
  'guardrail.triggered': { label: 'Triggered', color: 'text-red-400', bg: 'bg-red-900/30' },
  'guardrail.created': { label: 'Created', color: 'text-indigo-400', bg: 'bg-indigo-900/30' },
  'guardrail.acknowledged': { label: 'Acknowledged', color: 'text-yellow-400', bg: 'bg-yellow-900/30' },
  'checklist.completed': { label: 'Completed', color: 'text-emerald-400', bg: 'bg-emerald-900/30' },
  'checklist.item_completed': { label: 'Item Done', color: 'text-blue-400', bg: 'bg-blue-900/30' },
  'settings.threshold_updated': { label: 'Config Changed', color: 'text-gray-400', bg: 'bg-gray-800' },
}

const entityIcons: Record<string, typeof Flag> = {
  FeatureFlag: Flag,
  Experiment: FlaskConical,
  Guardrail: Shield,
  Settings: Settings,
}

export default async function AuditLogsPage() {
  const logs = await db.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
  })

  // Group by day
  const grouped: Record<string, typeof logs> = {}
  logs.forEach((log) => {
    const day = format(new Date(log.createdAt), 'yyyy-MM-dd')
    if (!grouped[day]) grouped[day] = []
    grouped[day].push(log)
  })

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Audit Logs</h1>
          <p className="text-gray-400 text-sm mt-1">
            Complete history of platform changes and actions
          </p>
        </div>
        <span className="text-xs text-gray-500 bg-gray-800 px-3 py-1.5 rounded-lg border border-gray-700">
          {logs.length} entries
        </span>
      </div>

      {/* Action breakdown */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-white mb-3">Activity Summary</h2>
        <div className="flex flex-wrap gap-2">
          {Object.entries(
            logs.reduce((acc, log) => {
              const action = log.action.split('.')[0]
              acc[action] = (acc[action] ?? 0) + 1
              return acc
            }, {} as Record<string, number>)
          ).map(([entity, count]) => (
            <div key={entity} className="flex items-center gap-2 bg-gray-800 px-3 py-1.5 rounded-lg">
              <span className="text-xs text-gray-400 capitalize">{entity}</span>
              <span className="text-xs font-bold text-white">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-6">
        {Object.entries(grouped).map(([day, dayLogs]) => (
          <div key={day}>
            <div className="flex items-center gap-3 mb-3">
              <div className="h-px flex-1 bg-gray-800" />
              <span className="text-xs text-gray-600 font-medium">{format(new Date(day), 'MMMM d, yyyy')}</span>
              <div className="h-px flex-1 bg-gray-800" />
            </div>

            <div className="space-y-2">
              {dayLogs.map((log, i) => {
                const config = actionConfig[log.action]
                const EntityIcon = entityIcons[log.entityType] ?? FileText
                const isLast = i === dayLogs.length - 1

                return (
                  <div key={log.id} className="flex items-start gap-4 group">
                    {/* Timeline dot */}
                    <div className="relative flex-shrink-0 pt-2">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center ${config?.bg ?? 'bg-gray-800'} border border-gray-700 group-hover:border-gray-600 transition-colors`}
                      >
                        <EntityIcon className={`w-3.5 h-3.5 ${config?.color ?? 'text-gray-500'}`} />
                      </div>
                      {!isLast && (
                        <div className="absolute left-3.5 top-9 w-px h-full bg-gray-800" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 pb-4 min-w-0">
                      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 group-hover:border-gray-700 transition-colors">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-white">{log.actor}</span>
                            <span className={`text-xs px-2 py-0.5 rounded font-medium ${config?.bg ?? 'bg-gray-800'} ${config?.color ?? 'text-gray-400'}`}>
                              {config?.label ?? log.action}
                            </span>
                            <span className="text-xs text-gray-600 font-mono">{log.entityType}</span>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-xs text-gray-600">
                              {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                            </p>
                            <p className="text-xs text-gray-700 mt-0.5">
                              {format(new Date(log.createdAt), 'HH:mm:ss')}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm text-gray-400 mt-2">{log.details}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
