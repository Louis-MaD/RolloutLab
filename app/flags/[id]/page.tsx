import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { StatusBadge } from '@/components/ui/status-badge'
import { RiskBadge } from '@/components/ui/risk-badge'
import { CodeBlock } from '@/components/ui/code-block'
import { FlagActions } from './flag-actions'
import { formatDistanceToNow } from 'date-fns'

export const dynamic = 'force-dynamic'

async function getFlag(id: string) {
  const [flag, auditLogs] = await Promise.all([
    db.featureFlag.findUnique({
      where: { id },
      include: {
        experiments: { select: { id: true, name: true, status: true, confidenceLevel: true } },
        checklists: true,
        events: { orderBy: { createdAt: 'desc' }, take: 10 },
      },
    }),
    db.auditLog.findMany({
      where: { entityId: id },
      orderBy: { createdAt: 'desc' },
      take: 10,
    }),
  ])
  if (!flag) return null
  return { ...flag, auditLogs }
}

const sdkSnippet = (flagKey: string) => `import { rolloutlab } from '@rolloutlab/sdk'

// Initialize the client
const client = rolloutlab.init({
  apiKey: process.env.ROLLOUTLAB_API_KEY,
  environment: process.env.NODE_ENV,
})

// Check if feature is enabled for a user
const isEnabled = await client.isEnabled('${flagKey}', {
  userId: user.id,
  plan: user.plan,
  region: user.region,
})

if (isEnabled) {
  // Show new feature
  return <NewCheckoutFlow />
} else {
  // Show original
  return <OriginalCheckoutFlow />
}

// Track conversion event
client.track('checkout_completed', {
  userId: user.id,
  variant: isEnabled ? 'variant_a' : 'control',
  value: order.total,
})`

export default async function FlagDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const flag = await getFlag(id)

  if (!flag) notFound()

  const variants = JSON.parse(flag.variants || '[]') as Array<{ key: string; name: string; weight: number }>
  const targetingRules = JSON.parse(flag.targetingRules || '[]') as Array<{ attribute: string; operator: string; values: string[] }>
  const checklist = flag.checklists[0]

  const envColor: Record<string, string> = {
    production: 'text-emerald-400 bg-emerald-900/20 border-emerald-800/50',
    staging: 'text-yellow-400 bg-yellow-900/20 border-yellow-800/50',
    development: 'text-blue-400 bg-blue-900/20 border-blue-800/50',
  }

  const actionColors: Record<string, string> = {
    'flag.created': 'text-emerald-400',
    'flag.rollout_increased': 'text-blue-400',
    'flag.paused': 'text-yellow-400',
    'flag.rolled_back': 'text-red-400',
    'flag.targeting_updated': 'text-purple-400',
    'flag.approved': 'text-emerald-400',
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Breadcrumb */}
      <div>
        <Link href="/flags" className="flex items-center gap-2 text-gray-500 hover:text-gray-300 text-sm mb-4 w-fit">
          <ArrowLeft className="w-4 h-4" /> All Flags
        </Link>

        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-white">{flag.name}</h1>
              <StatusBadge status={flag.status} showDot size="md" />
              <span className={`text-xs px-2 py-0.5 rounded border font-medium ${envColor[flag.environment] ?? 'text-gray-400 bg-gray-800 border-gray-700'}`}>
                {flag.environment}
              </span>
              <RiskBadge risk={flag.riskLevel} />
            </div>
            <p className="text-gray-400 text-sm mt-2">{flag.description}</p>
            <p className="text-gray-600 font-mono text-xs mt-1">key: {flag.key}</p>
          </div>
          <FlagActions flag={{ id: flag.id, name: flag.name, status: flag.status, rolloutPercentage: flag.rolloutPercentage }} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-5">
        {/* Main content */}
        <div className="col-span-2 space-y-5">
          {/* Rollout */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-white mb-4">Rollout Status</h2>
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Current Rollout</span>
              <span className="text-2xl font-bold text-white">{flag.rolloutPercentage}%</span>
            </div>
            <div className="h-3 bg-gray-800 rounded-full overflow-hidden mb-3">
              <div
                className={`h-full rounded-full transition-all ${
                  flag.rolloutPercentage === 100 ? 'bg-emerald-500' :
                  flag.rolloutPercentage >= 75 ? 'bg-blue-500' :
                  flag.rolloutPercentage >= 25 ? 'bg-indigo-500' : 'bg-indigo-600'
                }`}
                style={{ width: `${flag.rolloutPercentage}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-600">
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-gray-800">
              <div>
                <p className="text-xs text-gray-500">Target Audience</p>
                <p className="text-sm text-gray-200 mt-1">{flag.targetAudience}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Owner</p>
                <p className="text-sm text-gray-200 mt-1">{flag.owner}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Last Updated</p>
                <p className="text-sm text-gray-200 mt-1">{formatDistanceToNow(new Date(flag.updatedAt), { addSuffix: true })}</p>
              </div>
            </div>
          </div>

          {/* Variants */}
          {variants.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-white mb-4">Variants</h2>
              <div className="space-y-3">
                {variants.map((v) => (
                  <div key={v.key} className="flex items-center gap-4">
                    <span className="text-xs font-mono text-gray-500 w-24 flex-shrink-0">{v.key}</span>
                    <span className="text-sm text-gray-300 flex-1">{v.name}</span>
                    <div className="w-24 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${v.weight}%` }} />
                    </div>
                    <span className="text-sm font-medium text-white w-8 text-right">{v.weight}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Targeting Rules */}
          {targetingRules.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-white mb-4">Targeting Rules</h2>
              <div className="space-y-2">
                {targetingRules.map((rule, i) => (
                  <div key={i} className="flex items-center gap-3 bg-gray-800/50 rounded-lg px-4 py-2.5">
                    <span className="text-xs text-gray-400 font-mono">{rule.attribute}</span>
                    <span className="text-xs text-indigo-400 bg-indigo-900/30 px-2 py-0.5 rounded">{rule.operator}</span>
                    <span className="text-xs text-gray-300">{rule.values.join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SDK Snippet */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-white mb-4">SDK Integration</h2>
            <CodeBlock code={sdkSnippet(flag.key)} language="typescript" title="Integration example" />
          </div>

          {/* Recent Events */}
          {flag.events.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-white">Recent Events</h2>
                <Link href={`/events?flagId=${flag.id}`} className="text-xs text-gray-500 hover:text-gray-300">
                  View all
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-800">
                      <th className="text-left text-xs text-gray-500 pb-2 pr-4">Event</th>
                      <th className="text-left text-xs text-gray-500 pb-2 pr-4">User</th>
                      <th className="text-left text-xs text-gray-500 pb-2 pr-4">Variant</th>
                      <th className="text-left text-xs text-gray-500 pb-2">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {flag.events.map((event) => (
                      <tr key={event.id}>
                        <td className="py-2 pr-4">
                          <span className="text-xs bg-indigo-900/30 text-indigo-400 px-2 py-0.5 rounded font-mono">{event.eventName}</span>
                        </td>
                        <td className="py-2 pr-4 text-xs text-gray-500 font-mono">{event.userId}</td>
                        <td className="py-2 pr-4 text-xs text-gray-500">{event.variant ?? '—'}</td>
                        <td className="py-2 text-xs text-gray-600">{formatDistanceToNow(new Date(event.createdAt), { addSuffix: true })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Metrics */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-white mb-4">Metrics</h2>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500">Success Metric</p>
                <p className="text-xs font-mono text-indigo-400 mt-1">{flag.successMetric ?? 'Not set'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Guardrail Metric</p>
                <p className="text-xs font-mono text-yellow-400 mt-1">{flag.guardrailMetric ?? 'Not set'}</p>
              </div>
            </div>
          </div>

          {/* Linked Experiments */}
          {flag.experiments.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-white mb-4">Linked Experiments</h2>
              <div className="space-y-2">
                {flag.experiments.map((exp) => (
                  <Link
                    key={exp.id}
                    href={`/experiments/${exp.id}`}
                    className="block p-3 bg-gray-800/50 rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    <p className="text-xs text-gray-300 font-medium">{exp.name}</p>
                    <div className="flex items-center justify-between mt-1">
                      <StatusBadge status={exp.status} />
                      <span className="text-xs text-gray-500">{exp.confidenceLevel.toFixed(0)}%</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Release Checklist */}
          {checklist && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-white">Release Checklist</h2>
                <StatusBadge status={checklist.status} />
              </div>
              <div className="mb-3">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Progress</span>
                  <span>{checklist.completionPercentage}%</span>
                </div>
                <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${checklist.completionPercentage === 100 ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                    style={{ width: `${checklist.completionPercentage}%` }}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                {(JSON.parse(checklist.items || '[]') as Array<{ label: string; checked: boolean }>).slice(0, 5).map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className={`w-3.5 h-3.5 rounded flex items-center justify-center flex-shrink-0 ${item.checked ? 'bg-emerald-500' : 'border border-gray-600'}`}>
                      {item.checked && <span className="text-white text-[8px]">✓</span>}
                    </div>
                    <span className={`text-xs ${item.checked ? 'text-gray-500 line-through' : 'text-gray-400'}`}>{item.label}</span>
                  </div>
                ))}
              </div>
              <Link href="/checklists" className="text-xs text-indigo-400 hover:text-indigo-300 mt-3 block">
                View full checklist →
              </Link>
            </div>
          )}

          {/* Audit Timeline */}
          {flag.auditLogs.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-white mb-4">Audit Trail</h2>
              <div className="space-y-3">
                {flag.auditLogs.map((log, i) => (
                  <div key={log.id} className="flex items-start gap-3">
                    <div className="relative flex-shrink-0">
                      <div className="w-6 h-6 rounded-full bg-gray-800 flex items-center justify-center text-xs text-gray-400">
                        {log.actor.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      {i < flag.auditLogs.length - 1 && (
                        <div className="absolute left-3 top-6 w-px h-full bg-gray-800" style={{ height: 'calc(100% + 8px)' }} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 pb-3">
                      <p className="text-xs text-gray-300">
                        <span className="font-medium">{log.actor}</span>{' '}
                        <span className={`${actionColors[log.action] ?? 'text-gray-500'} font-mono`}>{log.action}</span>
                      </p>
                      <p className="text-xs text-gray-600 mt-0.5 truncate">{log.details}</p>
                      <p className="text-xs text-gray-700 mt-0.5">
                        {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
