'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { TrendingUp, Pause, RotateCcw, ChevronDown } from 'lucide-react'
import { toast } from 'sonner'
import { RollbackModal } from '@/components/ui/rollback-modal'

interface FlagActionsProps {
  flag: {
    id: string
    name: string
    status: string
    rolloutPercentage: number
  }
}

export function FlagActions({ flag }: FlagActionsProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState<string | null>(null)
  const [showRollbackModal, setShowRollbackModal] = useState(false)

  const handleAction = async (action: string, method = 'POST') => {
    setIsLoading(action)
    try {
      const res = await fetch(`/api/flags/${flag.id}/${action}`, { method })
      if (!res.ok) throw new Error()
      const updated = await res.json()

      if (action === 'increase-rollout') {
        toast.success(`Rollout increased to ${updated.rolloutPercentage}%`)
      } else if (action === 'pause') {
        toast.success('Flag paused successfully')
      } else if (action === 'rollback') {
        toast.success('Flag rolled back to 0%')
        setShowRollbackModal(false)
      }

      router.refresh()
    } catch {
      toast.error(`Failed to ${action} flag`)
    } finally {
      setIsLoading(null)
    }
  }

  const canIncrease = flag.rolloutPercentage < 100 && flag.status !== 'Rolled Back'
  const canPause = flag.status === 'Active'
  const canRollback = flag.status !== 'Rolled Back' && flag.status !== 'Archived'

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          onClick={() => handleAction('increase-rollout')}
          disabled={!canIncrease || isLoading !== null}
          className="flex items-center gap-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-colors"
        >
          <TrendingUp className="w-4 h-4" />
          {isLoading === 'increase-rollout' ? 'Increasing...' : `Increase to ${Math.min(100, flag.rolloutPercentage + 10)}%`}
        </button>

        <button
          onClick={() => handleAction('pause')}
          disabled={!canPause || isLoading !== null}
          className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed text-gray-300 border border-gray-700 rounded-lg text-sm transition-colors"
        >
          <Pause className="w-4 h-4" />
          {isLoading === 'pause' ? 'Pausing...' : 'Pause'}
        </button>

        <button
          onClick={() => setShowRollbackModal(true)}
          disabled={!canRollback || isLoading !== null}
          className="flex items-center gap-2 px-3 py-2 bg-red-950/40 hover:bg-red-900/40 disabled:opacity-40 disabled:cursor-not-allowed text-red-400 border border-red-800/50 rounded-lg text-sm transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Rollback
        </button>
      </div>

      <RollbackModal
        open={showRollbackModal}
        onOpenChange={setShowRollbackModal}
        onConfirm={() => handleAction('rollback')}
        title={`Rollback "${flag.name}"`}
        description={`This will immediately set the rollout percentage to 0% and mark the flag as "Rolled Back". All users will revert to the control experience.`}
        isLoading={isLoading === 'rollback'}
      />
    </>
  )
}
