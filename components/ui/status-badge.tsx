import { cn } from '@/lib/utils'

type StatusVariant =
  | 'Draft'
  | 'Active'
  | 'Paused'
  | 'Rolled Back'
  | 'Archived'
  | 'Running'
  | 'Completed'
  | 'Failed Guardrail'
  | 'Healthy'
  | 'Watch'
  | 'At Risk'
  | 'Critical'
  | string

const statusStyles: Record<string, string> = {
  Draft: 'bg-gray-800 text-gray-400 border-gray-700',
  Active: 'bg-emerald-900/40 text-emerald-400 border-emerald-700/50',
  Paused: 'bg-yellow-900/40 text-yellow-400 border-yellow-700/50',
  'Rolled Back': 'bg-red-900/40 text-red-400 border-red-700/50',
  Archived: 'bg-slate-800/60 text-slate-500 border-slate-700',
  Running: 'bg-blue-900/40 text-blue-400 border-blue-700/50',
  Completed: 'bg-emerald-900/40 text-emerald-400 border-emerald-700/50',
  'Failed Guardrail': 'bg-red-900/40 text-red-400 border-red-700/50',
  Healthy: 'bg-emerald-900/40 text-emerald-400 border-emerald-700/50',
  Watch: 'bg-yellow-900/40 text-yellow-400 border-yellow-700/50',
  'At Risk': 'bg-orange-900/40 text-orange-400 border-orange-700/50',
  Critical: 'bg-red-900/60 text-red-300 border-red-600/60',
  'In Progress': 'bg-blue-900/40 text-blue-400 border-blue-700/50',
  'Not Started': 'bg-gray-800 text-gray-400 border-gray-700',
  'Ship Winner': 'bg-emerald-900/40 text-emerald-400 border-emerald-700/50',
  'Roll Back': 'bg-red-900/40 text-red-400 border-red-700/50',
  'Needs More Data': 'bg-yellow-900/40 text-yellow-400 border-yellow-700/50',
  'Pause Experiment': 'bg-orange-900/40 text-orange-400 border-orange-700/50',
  'Continue Test': 'bg-blue-900/40 text-blue-400 border-blue-700/50',
}

const dotColors: Record<string, string> = {
  Active: 'bg-emerald-400',
  Running: 'bg-blue-400',
  Critical: 'bg-red-400 animate-pulse',
  'Failed Guardrail': 'bg-red-400',
  Healthy: 'bg-emerald-400',
}

interface StatusBadgeProps {
  status: StatusVariant
  showDot?: boolean
  className?: string
  size?: 'sm' | 'md'
}

export function StatusBadge({ status, showDot = false, className, size = 'sm' }: StatusBadgeProps) {
  const styles = statusStyles[status] ?? 'bg-gray-800 text-gray-400 border-gray-700'
  const dotColor = dotColors[status]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm',
        styles,
        className
      )}
    >
      {(showDot || dotColor) && (
        <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', dotColor ?? 'bg-gray-500')} />
      )}
      {status}
    </span>
  )
}
