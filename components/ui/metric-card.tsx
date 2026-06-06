import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface MetricCardProps {
  label: string
  value: string | number
  subvalue?: string
  change?: number
  icon?: LucideIcon
  iconColor?: string
  iconBg?: string
  className?: string
  trend?: 'up' | 'down' | 'neutral'
}

export function MetricCard({
  label,
  value,
  subvalue,
  change,
  icon: Icon,
  iconColor = 'text-indigo-400',
  iconBg = 'bg-indigo-900/40',
  className,
  trend,
}: MetricCardProps) {
  const TrendIcon =
    trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus
  const trendColor =
    trend === 'up' ? 'text-emerald-400' : trend === 'down' ? 'text-red-400' : 'text-gray-500'

  return (
    <div
      className={cn(
        'bg-gray-900 border border-gray-800 rounded-xl p-5 flex items-start gap-4 hover:border-gray-700 transition-colors',
        className
      )}
    >
      {Icon && (
        <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0', iconBg)}>
          <Icon className={cn('w-5 h-5', iconColor)} />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-400 font-medium">{label}</p>
        <p className="text-2xl font-bold text-white mt-1 leading-none">{value}</p>
        {subvalue && <p className="text-xs text-gray-500 mt-1">{subvalue}</p>}
        {(change !== undefined || trend) && (
          <div className={cn('flex items-center gap-1 mt-2', trendColor)}>
            <TrendIcon className="w-3 h-3" />
            {change !== undefined && (
              <span className="text-xs font-medium">
                {change > 0 ? '+' : ''}{change}%
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
