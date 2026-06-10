import { Suspense } from 'react'
import { db } from '@/lib/db'
import Link from 'next/link'
import {
  Flag,
  FlaskConical,
  Shield,
  TrendingUp,
  Plus,
  ArrowRight,
  AlertTriangle,
  Activity,
} from 'lucide-react'
import { StatusBadge } from '@/components/ui/status-badge'
import { RiskBadge } from '@/components/ui/risk-badge'
import { DashboardCharts } from './dashboard-charts'
import { formatDistanceToNow } from 'date-fns'

export const dynamic = 'force-dynamic'

async function getDashboardData() {
  const [activeFlags, runningExperiments, guardrails, recentAuditLogs, experiments, flags] =
    await Promise.all([
      db.featureFlag.count({ where: { status: 'Active' } }),
      db.experiment.count({ where: { status: 'Running' } }),
      db.guardrail.findMany({ orderBy: { status: 'asc' } }),
      db.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 8 }),
      db.experiment.findMany({
        where: { status: { in: ['Running', 'Completed'] } },
        orderBy: { updatedAt: 'desc' },
        take: 6,
        include: { featureFlag: { select: { key: true } } },
      }),
      db.featureFlag.findMany({
        where: { status: 'Active', rolloutPercentage: { gt: 0 } },
        orderBy: { rolloutPercentage: 'desc' },
        take: 5,
      }),
    ])

  const atRisk = guardrails.filter((g) =>
    ['Critical', 'Watch', 'At Risk'].includes(g.status)
  ).length

  const avgConfidence =
    experiments.length > 0
      ? experiments.reduce((s, e) => s + e.confidenceLevel, 0) / experiments.length
      : 0

  return { activeFlags, runningExperiments, atRisk, avgConfidence, guardrails, recentAuditLogs, experiments, flags }
}

const actionColors: Record<string, string> = {
  'flag.created': 'text-emerald-400',
  'flag.rollout_increased': 'text-blue-400',
  'flag.paused': 'text-yellow-400',
  'flag.rolled_back': 'text-red-400',
  'experiment.created': 'text-indigo-400',
  'experiment.started': 'text-blue-400',
  'experiment.shipped': 'text-emerald-400',
  'experiment.readout_generated': 'text-purple-400',
  'experiment.failed_guardrail': 'text-red-400',
  'guardrail.triggered': 'text-red-400',
  'guardrail.created': 'text-indigo-400',
  'checklist.completed': 'text-emerald-400',
}

export default async function DashboardPage() {
  const {
    activeFlags,
    runningExperiments,
    atRisk,
    avgConfidence,
    guardrails,
    recentAuditLogs,
    experiments,
    flags,
  } = await getDashboardData()

  const criticalGuardrails = guardrails.filter((g) => g.status === 'Critical')

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">
            Platform health overview and recent activity
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/experiments/new"
            className="flex items-center gap-2 px-4 py-2 bg-gray-800 border border-gray-700 text-gray-300 rounded-lg text-sm hover:bg-gray-700 hover:text-white transition-colors"
          >
            <FlaskConical className="w-4 h-4" />
            New Experiment
          </Link>
          <Link
            href="/flags/new"
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-500 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Flag
          </Link>
        </div>
      </div>

      {/* Critical guardrail alert */}
      {criticalGuardrails.length > 0 && (
        <div className="bg-red-950/40 border border-red-800/60 rounded-xl p-4 flex items-start gap-4">
          <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-red-300 font-semibold text-sm">
              {criticalGuardrails.length} Critical Guardrail{criticalGuardrails.length > 1 ? 's' : ''} Triggered
            </p>
            <p className="text-red-400/70 text-xs mt-1">
              {criticalGuardrails.map((g) => g.name).join(', ')} — immediate action required
            </p>
          </div>
          <Link
            href="/guardrails"
            className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 flex-shrink-0"
          >
            View <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-colors">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 bg-indigo-900/40 rounded-lg flex items-center justify-center">
              <Flag className="w-5 h-5 text-indigo-400" />
            </div>
            <span className="text-xs text-emerald-400 bg-emerald-900/30 px-2 py-0.5 rounded-full">Live</span>
          </div>
          <p className="text-3xl font-bold text-white mt-4">{activeFlags}</p>
          <p className="text-sm text-gray-400 mt-1">Active Feature Flags</p>
          <Link href="/flags" className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 mt-3">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-colors">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 bg-blue-900/40 rounded-lg flex items-center justify-center">
              <FlaskConical className="w-5 h-5 text-blue-400" />
            </div>
            <span className="text-xs text-blue-400 bg-blue-900/30 px-2 py-0.5 rounded-full">Running</span>
          </div>
          <p className="text-3xl font-bold text-white mt-4">{runningExperiments}</p>
          <p className="text-sm text-gray-400 mt-1">Running Experiments</p>
          <Link href="/experiments" className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 mt-3">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-colors">
          <div className="flex items-center justify-between">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${atRisk > 0 ? 'bg-red-900/40' : 'bg-emerald-900/40'}`}>
              <Shield className={`w-5 h-5 ${atRisk > 0 ? 'text-red-400' : 'text-emerald-400'}`} />
            </div>
            {atRisk > 0 ? (
              <span className="text-xs text-red-400 bg-red-900/30 px-2 py-0.5 rounded-full animate-pulse">Alert</span>
            ) : (
              <span className="text-xs text-emerald-400 bg-emerald-900/30 px-2 py-0.5 rounded-full">OK</span>
            )}
          </div>
          <p className={`text-3xl font-bold mt-4 ${atRisk > 0 ? 'text-red-400' : 'text-white'}`}>{atRisk}</p>
          <p className="text-sm text-gray-400 mt-1">Rollouts at Risk</p>
          <Link href="/guardrails" className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-300 mt-3">
            View guardrails <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-colors">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 bg-purple-900/40 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-purple-400" />
            </div>
            <span className="text-xs text-purple-400 bg-purple-900/30 px-2 py-0.5 rounded-full">Avg</span>
          </div>
          <p className="text-3xl font-bold text-white mt-4">{avgConfidence.toFixed(0)}%</p>
          <p className="text-sm text-gray-400 mt-1">Avg Release Confidence</p>
          <Link href="/experiments" className="flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 mt-3">
            View experiments <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Charts + Guardrails row */}
      <div className="grid grid-cols-3 gap-5">
        {/* Experiment performance chart */}
        <div className="col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-white font-semibold text-sm">Experiment Performance</h2>
              <p className="text-gray-500 text-xs mt-0.5">Confidence level vs. lift by experiment</p>
            </div>
            <Activity className="w-4 h-4 text-gray-600" />
          </div>
          <Suspense fallback={<div className="h-64 flex items-center justify-center text-gray-600 text-sm">Loading chart...</div>}>
            <DashboardCharts experiments={experiments} flags={flags} />
          </Suspense>
        </div>

        {/* Guardrails panel */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold text-sm">Guardrail Status</h2>
            <Link href="/guardrails" className="text-xs text-gray-500 hover:text-gray-300">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {guardrails.slice(0, 6).map((g) => (
              <div key={g.id} className="flex items-center gap-3">
                <div
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    g.status === 'Critical'
                      ? 'bg-red-400 animate-pulse'
                      : g.status === 'Watch'
                        ? 'bg-yellow-400'
                        : 'bg-emerald-400'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-300 truncate">{g.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="flex-1 h-1 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          g.status === 'Critical' ? 'bg-red-500' : g.status === 'Watch' ? 'bg-yellow-500' : 'bg-emerald-500'
                        }`}
                        style={{
                          width: `${Math.min(100, (Math.abs(g.currentValue) / Math.abs(g.threshold)) * 100)}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs text-gray-600 flex-shrink-0">
                      {g.currentValue.toFixed(1)}/{g.threshold.toFixed(1)}
                    </span>
                  </div>
                </div>
                <StatusBadge status={g.status} className="flex-shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom row: Recent activity + Active rollouts */}
      <div className="grid grid-cols-2 gap-5">
        {/* Recent activity */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold text-sm">Recent Activity</h2>
            <Link href="/audit-logs" className="text-xs text-gray-500 hover:text-gray-300">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {recentAuditLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-gray-800 flex items-center justify-center text-xs text-gray-400 flex-shrink-0 font-medium">
                  {log.actor.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-300 font-medium">{log.actor}</span>
                    <span
                      className={`text-xs font-mono ${actionColors[log.action] ?? 'text-gray-500'}`}
                    >
                      {log.action}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">{log.details}</p>
                </div>
                <span className="text-xs text-gray-600 flex-shrink-0 whitespace-nowrap">
                  {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Active rollouts */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold text-sm">Active Rollouts</h2>
            <Link href="/rollout-monitor" className="text-xs text-gray-500 hover:text-gray-300">
              Monitor
            </Link>
          </div>
          <div className="space-y-4">
            {flags.map((flag) => (
              <div key={flag.id}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/flags/${flag.id}`}
                      className="text-sm text-gray-300 hover:text-white font-medium truncate max-w-[180px]"
                    >
                      {flag.name}
                    </Link>
                    <RiskBadge risk={flag.riskLevel} />
                  </div>
                  <span className="text-sm font-bold text-white">{flag.rolloutPercentage}%</span>
                </div>
                <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      flag.rolloutPercentage === 100
                        ? 'bg-emerald-500'
                        : flag.rolloutPercentage >= 75
                          ? 'bg-blue-500'
                          : flag.rolloutPercentage >= 50
                            ? 'bg-indigo-500'
                            : 'bg-indigo-600'
                    }`}
                    style={{ width: `${flag.rolloutPercentage}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-gray-600">{flag.environment}</span>
                  <span className="text-xs text-gray-600">{flag.owner}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Experiments table */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-white font-semibold text-sm">Recent Experiments</h2>
            <p className="text-gray-500 text-xs mt-0.5">Latest A/B tests and their results</p>
          </div>
          <Link href="/experiments" className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs text-gray-500 font-medium pb-2 pr-4">Experiment</th>
                <th className="text-left text-xs text-gray-500 font-medium pb-2 pr-4">Status</th>
                <th className="text-left text-xs text-gray-500 font-medium pb-2 pr-4">Confidence</th>
                <th className="text-left text-xs text-gray-500 font-medium pb-2 pr-4">Lift</th>
                <th className="text-left text-xs text-gray-500 font-medium pb-2">Sample</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {experiments.map((exp) => (
                <tr key={exp.id} className="group">
                  <td className="py-3 pr-4">
                    <Link href={`/experiments/${exp.id}`} className="text-sm text-gray-300 hover:text-white group-hover:text-white font-medium">
                      {exp.name}
                    </Link>
                    {exp.featureFlag && (
                      <p className="text-xs text-gray-600 font-mono mt-0.5">{exp.featureFlag.key}</p>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    <StatusBadge status={exp.status} showDot />
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${exp.confidenceLevel >= 95 ? 'bg-emerald-500' : exp.confidenceLevel >= 80 ? 'bg-blue-500' : 'bg-gray-600'}`}
                          style={{ width: `${exp.confidenceLevel}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-400">{exp.confidenceLevel.toFixed(0)}%</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`text-sm font-medium ${exp.lift > 0 ? 'text-emerald-400' : exp.lift < 0 ? 'text-red-400' : 'text-gray-500'}`}
                    >
                      {exp.lift > 0 ? '+' : ''}{exp.lift.toFixed(1)}%
                    </span>
                  </td>
                  <td className="py-3">
                    <span className="text-sm text-gray-400">{exp.sampleSize.toLocaleString()}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
