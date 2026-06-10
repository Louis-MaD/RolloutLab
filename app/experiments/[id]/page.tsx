import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Users, TrendingUp, BarChart3, CheckCircle } from 'lucide-react'
import { StatusBadge } from '@/components/ui/status-badge'
import { ExperimentActions } from './experiment-actions'
import { ExperimentCharts } from './experiment-charts'
import { formatDistanceToNow } from 'date-fns'

export const dynamic = 'force-dynamic'

async function getExperiment(id: string) {
  const [experiment, auditLogs] = await Promise.all([
    db.experiment.findUnique({
      where: { id },
      include: {
        featureFlag: { select: { id: true, name: true, key: true } },
        events: { orderBy: { createdAt: 'desc' }, take: 20 },
      },
    }),
    db.auditLog.findMany({
      where: { entityId: id },
      orderBy: { createdAt: 'desc' },
      take: 15,
    }),
  ])
  if (!experiment) return null
  return { ...experiment, auditLogs }
}

export default async function ExperimentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const experiment = await getExperiment(id)

  if (!experiment) notFound()

  const aiReadout = experiment.aiReadout ? JSON.parse(experiment.aiReadout) : null
  const variantSplit = experiment.variantSplit ? JSON.parse(experiment.variantSplit) : {}

  const actionColors: Record<string, string> = {
    'experiment.created': 'text-indigo-400',
    'experiment.started': 'text-blue-400',
    'experiment.shipped': 'text-emerald-400',
    'experiment.readout_generated': 'text-purple-400',
    'experiment.failed_guardrail': 'text-red-400',
    'experiment.rolled_back': 'text-red-400',
    'experiment.paused': 'text-yellow-400',
  }

  const confidenceColor =
    experiment.confidenceLevel >= 95
      ? 'text-emerald-400'
      : experiment.confidenceLevel >= 80
        ? 'text-blue-400'
        : 'text-gray-400'

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div>
        <Link href="/experiments" className="flex items-center gap-2 text-gray-500 hover:text-gray-300 text-sm mb-4 w-fit">
          <ArrowLeft className="w-4 h-4" /> All Experiments
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-white">{experiment.name}</h1>
              <StatusBadge status={experiment.status} showDot size="md" />
              {experiment.recommendation && (
                <StatusBadge status={experiment.recommendation} />
              )}
            </div>
            {experiment.featureFlag && (
              <Link
                href={`/flags/${experiment.featureFlag.id}`}
                className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-mono bg-indigo-900/20 px-2 py-0.5 rounded mt-2"
              >
                flag: {experiment.featureFlag.key}
              </Link>
            )}
            <p className="text-gray-400 text-sm mt-2 max-w-2xl">{experiment.hypothesis}</p>
          </div>
          <ExperimentActions
            experiment={{
              id: experiment.id,
              name: experiment.name,
              status: experiment.status,
              owner: experiment.owner,
            }}
          />
        </div>
      </div>

      {/* Metrics row */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Users className="w-4 h-4 text-blue-400" />
            <span className="text-xs text-gray-500 font-medium">Sample Size</span>
          </div>
          <p className="text-2xl font-bold text-white">{experiment.sampleSize.toLocaleString()}</p>
          <p className="text-xs text-gray-600 mt-1">participants across variants</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="w-4 h-4 text-purple-400" />
            <span className="text-xs text-gray-500 font-medium">Confidence</span>
          </div>
          <p className={`text-2xl font-bold ${confidenceColor}`}>{experiment.confidenceLevel.toFixed(1)}%</p>
          <div className="mt-2 h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${experiment.confidenceLevel >= 95 ? 'bg-emerald-500' : experiment.confidenceLevel >= 80 ? 'bg-blue-500' : 'bg-gray-600'}`}
              style={{ width: `${experiment.confidenceLevel}%` }}
            />
          </div>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className={`w-4 h-4 ${experiment.lift > 0 ? 'text-emerald-400' : 'text-red-400'}`} />
            <span className="text-xs text-gray-500 font-medium">Lift</span>
          </div>
          <p className={`text-2xl font-bold ${experiment.lift > 0 ? 'text-emerald-400' : experiment.lift < 0 ? 'text-red-400' : 'text-gray-400'}`}>
            {experiment.lift > 0 ? '+' : ''}{experiment.lift.toFixed(1)}%
          </p>
          <p className="text-xs text-gray-600 mt-1">{experiment.primaryMetric}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle className="w-4 h-4 text-indigo-400" />
            <span className="text-xs text-gray-500 font-medium">Conversion</span>
          </div>
          <div className="flex items-end gap-2">
            <span className="text-lg font-bold text-gray-400">{experiment.conversionRateControl.toFixed(1)}%</span>
            <span className="text-gray-600 text-sm mb-0.5">→</span>
            <span className="text-2xl font-bold text-white">{experiment.conversionRateVariant.toFixed(1)}%</span>
          </div>
          <p className="text-xs text-gray-600 mt-1">control → variant</p>
        </div>
      </div>

      {/* Charts + AI Readout */}
      <div className="grid grid-cols-3 gap-5">
        {/* Chart */}
        <div className="col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Variant Performance</h2>
          <ExperimentCharts
            controlRate={experiment.conversionRateControl}
            variantRate={experiment.conversionRateVariant}
            primaryMetric={experiment.primaryMetric}
            confidenceLevel={experiment.confidenceLevel}
            variantSplit={variantSplit}
          />
        </div>

        {/* AI Readout */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white">AI Analysis</h2>
            {aiReadout && (
              <span className="text-xs text-purple-400 bg-purple-900/20 px-2 py-0.5 rounded">Generated</span>
            )}
          </div>

          {aiReadout ? (
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 mb-1">Winner</p>
                <p className="text-sm text-white font-medium">{aiReadout.winner}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Summary</p>
                <p className="text-xs text-gray-400 leading-relaxed">{aiReadout.summary}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Confidence</p>
                <p className="text-xs text-gray-400 leading-relaxed">{aiReadout.confidenceInterpretation}</p>
              </div>
              {aiReadout.guardrailAnalysis && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">Guardrails</p>
                  <p className={`text-xs leading-relaxed ${aiReadout.guardrailAnalysis.includes('CRITICAL') ? 'text-red-400' : 'text-gray-400'}`}>
                    {aiReadout.guardrailAnalysis}
                  </p>
                </div>
              )}
              <div className="pt-2 border-t border-gray-800">
                <p className="text-xs text-gray-500 mb-1">Recommendation</p>
                <StatusBadge status={aiReadout.recommendation} size="md" />
              </div>
              {aiReadout.nextSteps && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">Next Steps</p>
                  <pre className="text-xs text-gray-400 whitespace-pre-wrap leading-relaxed font-sans">{aiReadout.nextSteps}</pre>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <BarChart3 className="w-8 h-8 text-gray-700 mx-auto mb-3" />
              <p className="text-sm text-gray-500">No AI analysis yet</p>
              <p className="text-xs text-gray-600 mt-1">Generate a readout to get AI-powered insights</p>
            </div>
          )}
        </div>
      </div>

      {/* Variant Split detail */}
      {Object.keys(variantSplit).length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Traffic Allocation</h2>
          <div className="flex gap-3">
            {Object.entries(variantSplit).map(([variant, weight]) => (
              <div key={variant} className="flex-1 bg-gray-800/50 rounded-lg p-4">
                <p className="text-xs font-mono text-gray-400">{variant}</p>
                <p className="text-2xl font-bold text-white mt-1">{String(weight)}%</p>
                <div className="mt-2 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${weight}%` }} />
                </div>
                {variant === 'control' && (
                  <p className="text-xs text-gray-600 mt-1">{experiment.conversionRateControl.toFixed(1)}% conversion</p>
                )}
                {variant !== 'control' && (
                  <p className="text-xs text-emerald-400 mt-1">{experiment.conversionRateVariant.toFixed(1)}% conversion</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Events + Audit row */}
      <div className="grid grid-cols-2 gap-5">
        {/* Events */}
        {experiment.events.length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-white">Event Stream</h2>
              <span className="text-xs text-gray-600">{experiment.events.length} recent</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-800">
                    <th className="text-left text-xs text-gray-500 pb-2 pr-3">Event</th>
                    <th className="text-left text-xs text-gray-500 pb-2 pr-3">User</th>
                    <th className="text-left text-xs text-gray-500 pb-2 pr-3">Variant</th>
                    <th className="text-left text-xs text-gray-500 pb-2">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/50">
                  {experiment.events.slice(0, 8).map((event) => (
                    <tr key={event.id}>
                      <td className="py-2 pr-3">
                        <span className="text-xs bg-blue-900/30 text-blue-400 px-2 py-0.5 rounded font-mono">{event.eventName}</span>
                      </td>
                      <td className="py-2 pr-3 text-xs text-gray-500 font-mono">{event.userId}</td>
                      <td className="py-2 pr-3 text-xs text-gray-500">{event.variant ?? '—'}</td>
                      <td className="py-2 text-xs text-gray-600">{formatDistanceToNow(new Date(event.createdAt), { addSuffix: true })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Audit */}
        {experiment.auditLogs.length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-white mb-4">Audit Trail</h2>
            <div className="space-y-3">
              {experiment.auditLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-gray-800 flex items-center justify-center text-xs text-gray-400 flex-shrink-0">
                    {log.actor.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-300 font-medium">{log.actor}</span>
                      <span className={`text-xs font-mono ${actionColors[log.action] ?? 'text-gray-500'}`}>{log.action}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">{log.details}</p>
                    <p className="text-xs text-gray-700 mt-0.5">{formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
