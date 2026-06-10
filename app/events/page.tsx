import { db } from '@/lib/db'
import { Zap } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function EventsPage() {
  const events = await db.event.findMany({
    include: {
      featureFlag: { select: { id: true, name: true, key: true } },
      experiment: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  })

  const eventCounts: Record<string, number> = {}
  events.forEach((e) => {
    eventCounts[e.eventName] = (eventCounts[e.eventName] ?? 0) + 1
  })

  const topEvents = Object.entries(eventCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)

  const envColors: Record<string, string> = {
    production: 'text-emerald-400 bg-emerald-900/20 border-emerald-800/50',
    staging: 'text-yellow-400 bg-yellow-900/20 border-yellow-800/50',
    development: 'text-blue-400 bg-blue-900/20 border-blue-800/50',
  }

  const eventColors: Record<string, string> = {
    flag_evaluated: 'text-indigo-400 bg-indigo-900/20',
    experiment_exposed: 'text-blue-400 bg-blue-900/20',
    conversion: 'text-emerald-400 bg-emerald-900/20',
    click: 'text-purple-400 bg-purple-900/20',
    page_view: 'text-gray-400 bg-gray-800/60',
    checkout_completed: 'text-emerald-400 bg-emerald-900/20',
    checkout_started: 'text-blue-400 bg-blue-900/20',
    payment_succeeded: 'text-emerald-400 bg-emerald-900/20',
    payment_initiated: 'text-indigo-400 bg-indigo-900/20',
    form_submit: 'text-purple-400 bg-purple-900/20',
  }

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Event Stream</h1>
          <p className="text-gray-400 text-sm mt-1">
            Real-time experiment and feature flag events
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 bg-emerald-900/20 border border-emerald-800/40 rounded-lg">
          <Zap className="w-4 h-4 text-emerald-400" />
          <span className="text-xs text-emerald-400">Live Stream</span>
        </div>
      </div>

      {/* Top events */}
      <div className="grid grid-cols-5 gap-3">
        {topEvents.map(([name, count]) => (
          <div key={name} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <p className={`text-xs font-mono px-2 py-0.5 rounded inline-block mb-2 ${eventColors[name] ?? 'text-gray-400 bg-gray-800/60'}`}>
              {name}
            </p>
            <p className="text-2xl font-bold text-white">{count}</p>
            <p className="text-xs text-gray-600 mt-0.5">events</p>
          </div>
        ))}
      </div>

      {/* Events table */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-800 flex items-center justify-between">
          <span className="text-xs text-gray-500">{events.length} recent events</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-gray-600">Live</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs text-gray-500 font-medium px-5 py-3">Event</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">User ID</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Feature Flag</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Experiment</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Variant</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Environment</th>
                <th className="text-left text-xs text-gray-500 font-medium px-3 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {events.map((event) => (
                <tr key={event.id} className="hover:bg-gray-800/20 transition-colors">
                  <td className="px-5 py-3">
                    <span className={`text-xs font-mono px-2 py-0.5 rounded ${eventColors[event.eventName] ?? 'text-gray-400 bg-gray-800/60'}`}>
                      {event.eventName}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-xs text-gray-500 font-mono">{event.userId}</span>
                  </td>
                  <td className="px-3 py-3">
                    {event.featureFlag ? (
                      <Link href={`/flags/${event.featureFlag.id}`} className="text-xs text-indigo-400 hover:text-indigo-300 font-mono">
                        {event.featureFlag.key}
                      </Link>
                    ) : (
                      <span className="text-xs text-gray-700">—</span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {event.experiment ? (
                      <Link href={`/experiments/${event.experiment.id}`} className="text-xs text-blue-400 hover:text-blue-300 truncate max-w-[140px] block">
                        {event.experiment.name}
                      </Link>
                    ) : (
                      <span className="text-xs text-gray-700">—</span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {event.variant ? (
                      <span className="text-xs text-gray-400 font-mono">{event.variant}</span>
                    ) : (
                      <span className="text-xs text-gray-700">—</span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded border font-medium ${envColors[event.environment] ?? 'text-gray-400 bg-gray-800 border-gray-700'}`}>
                      {event.environment}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-xs text-gray-600">{formatDistanceToNow(new Date(event.createdAt), { addSuffix: true })}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {events.length === 0 && (
            <div className="text-center py-16 text-gray-600">
              <Zap className="w-8 h-8 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No events yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
