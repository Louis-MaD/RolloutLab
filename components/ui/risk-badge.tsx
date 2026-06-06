import { cn } from '@/lib/utils'

const riskStyles: Record<string, string> = {
  Low: 'bg-emerald-900/30 text-emerald-400 border-emerald-800/50',
  Medium: 'bg-yellow-900/30 text-yellow-400 border-yellow-800/50',
  High: 'bg-orange-900/30 text-orange-400 border-orange-800/50',
  Critical: 'bg-red-900/40 text-red-300 border-red-700/60',
}

interface RiskBadgeProps {
  risk: string
  className?: string
}

export function RiskBadge({ risk, className }: RiskBadgeProps) {
  const styles = riskStyles[risk] ?? riskStyles.Low
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-medium',
        styles,
        className
      )}
    >
      {risk}
    </span>
  )
}
