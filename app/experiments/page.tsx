import { db } from '@/lib/db'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { StatusBadge } from '@/components/ui/status-badge'
import { formatDistanceToNow } from 'date-fns'

export const dynamic = 'force-dynamic'

async function getExperiments() {
  return db.experiment.findMany({
    include: {
      featureFlag: { select: { id: true, name: true, key: true } },
    },
    orderBy: { updatedAt: 'desc' },
  })
}

export default async function ExperimentsPage() {
  const experiments = await getExperiments()

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Experiments</h1>
          <p className="text-gray-400 text-sm mt-1">{experiments.length} total experiments</p>
        </div>
        <Link
          href="/experiments/new"
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-500 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Experiment
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-3">
        {[
          { label: 'Total', count: experiments.length, color: 'text-white' },
          { label: 'Running', count: experiments.filter((e) => e.status === 'Running').length, color: 'text-blue-400' },
          { label: 'Completed', count: experiments.filter((e) => e.status === 'Completed').length, color: 'text-emerald-400' },
          { label: 'Draft', count: experiments.filter((e) => e.status === 'Draft').length, color: 'text-gray-400' },
          { label: 'Failed Guardrail', count: experiments.filter((e) => e.status === 'Failed Guardrail').length, color: 'text-red-400' },
        ].map((stat) => (
          <div key={stat.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.count}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Experiments table */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-800 flex items-center justify-between">
          <span className="text-xs text-gray-500">{experiments.length} experiments</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs text-gray-500 font-medium px-5 py-3">Experiment</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Status</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Confidence</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Lift</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Sample Size</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Feature Flag</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Owner</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {experiments.map((exp) => (
                <tr key={exp.id} className="group hover:bg-gray-800/30 transition-colors">
                  <td className="px-5 py-4">
                    <Link href={`/experiments/${exp.id}`} className="block">
                      <p className="text-sm font-medium text-white group-hover:text-indigo-300 transition-colors">
                        {exp.name}
                      </p>
                      <p className="text-xs text-gray-600 mt-0.5 truncate max-w-xs">{exp.hypothesis.slice(0, 60)}…</p>
                    </Link>
                  </td>
                  <td className="px-3 py-4">
                    <StatusBadge status={exp.status} showDot />
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            exp.confidenceLevel >= 95
                              ? 'bg-emerald-500'
                              : exp.confidenceLevel >= 80
                                ? 'bg-blue-500'
                                : exp.confidenceLevel >= 60
                                  ? 'bg-yellow-500'
                                  : 'bg-gray-600'
                          }`}
                          style={{ width: `${exp.confidenceLevel}%` }}
                        />
                      </div>
                      <span
                        className={`text-xs font-medium ${
                          exp.confidenceLevel >= 95
                            ? 'text-emerald-400'
                            : exp.confidenceLevel >= 80
                              ? 'text-blue-400'
                              : 'text-gray-400'
                        }`}
                      >
                        {exp.confidenceLevel.toFixed(0)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-4">
                    <span
                      className={`text-sm font-bold ${
                        exp.lift > 5
                          ? 'text-emerald-400'
                          : exp.lift > 0
                            ? 'text-blue-400'
                            : exp.lift < 0
                              ? 'text-red-400'
                              : 'text-gray-500'
                      }`}
                    >
                      {exp.lift > 0 ? '+' : ''}{exp.lift.toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-3 py-4">
                    <span className="text-sm text-gray-400">{exp.sampleSize.toLocaleString()}</span>
                  </td>
                  <td className="px-3 py-4">
                    {exp.featureFlag ? (
                      <Link
                        href={`/flags/${exp.featureFlag.id}`}
                        className="text-xs font-mono text-indigo-400 hover:text-indigo-300 bg-indigo-900/20 px-2 py-0.5 rounded"
                      >
                        {exp.featureFlag.key}
                      </Link>
                    ) : (
                      <span className="text-xs text-gray-700">—</span>
                    )}
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gray-700 flex items-center justify-center text-xs text-gray-300">
                        {exp.owner.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      <span className="text-xs text-gray-400">{exp.owner.split(' ')[0]}</span>
                    </div>
                  </td>
                  <td className="px-3 py-4">
                    <span className="text-xs text-gray-600">
                      {formatDistanceToNow(new Date(exp.updatedAt), { addSuffix: true })}
                    </span>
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
