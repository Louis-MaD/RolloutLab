'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Sparkles, CheckCircle, RotateCcw, Pause, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { RollbackModal } from '@/components/ui/rollback-modal'

interface ExperimentActionsProps {
  experiment: {
    id: string
    name: string
    status: string
    owner: string
  }
}

export function ExperimentActions({ experiment }: ExperimentActionsProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState<string | null>(null)
  const [showRollbackModal, setShowRollbackModal] = useState(false)

  const handleGenerateReadout = async () => {
    setIsLoading('readout')
    try {
      const res = await fetch(`/api/experiments/${experiment.id}/generate-readout`, { method: 'POST' })
      if (!res.ok) throw new Error()
      const data = await res.json()
      toast.success(`AI Readout generated — Recommendation: ${data.readout.recommendation}`)
      router.refresh()
    } catch {
      toast.error('Failed to generate AI readout')
    } finally {
      setIsLoading(null)
    }
  }

  const handleShipWinner = async () => {
    setIsLoading('ship')
    try {
      const res = await fetch(`/api/experiments/${experiment.id}/ship-winner`, { method: 'POST' })
      if (!res.ok) throw new Error()
      toast.success('Winner shipped! Beginning staged rollout.')
      router.refresh()
    } catch {
      toast.error('Failed to ship winner')
    } finally {
      setIsLoading(null)
    }
  }

  const handleRollback = async () => {
    setIsLoading('rollback')
    try {
      const res = await fetch(`/api/experiments/${experiment.id}/rollback`, { method: 'POST' })
      if (!res.ok) throw new Error()
      toast.success('Experiment rolled back')
      setShowRollbackModal(false)
      router.refresh()
    } catch {
      toast.error('Failed to rollback experiment')
    } finally {
      setIsLoading(null)
    }
  }

  const isCompleted = experiment.status === 'Completed'
  const isFailed = experiment.status === 'Failed Guardrail'

  return (
    <>
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={handleGenerateReadout}
          disabled={isLoading !== null}
          className="flex items-center gap-2 px-3 py-2 bg-purple-900/40 hover:bg-purple-900/60 disabled:opacity-40 text-purple-300 border border-purple-700/50 rounded-lg text-sm transition-colors"
        >
          {isLoading === 'readout' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          {isLoading === 'readout' ? 'Analyzing...' : 'Generate AI Readout'}
        </button>

        {!isCompleted && !isFailed && (
          <button
            onClick={handleShipWinner}
            disabled={isLoading !== null}
            className="flex items-center gap-2 px-3 py-2 bg-emerald-900/40 hover:bg-emerald-900/60 disabled:opacity-40 text-emerald-300 border border-emerald-700/50 rounded-lg text-sm transition-colors"
          >
            {isLoading === 'ship' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle className="w-4 h-4" />
            )}
            {isLoading === 'ship' ? 'Shipping...' : 'Ship Winner'}
          </button>
        )}

        {!isCompleted && !isFailed && (
          <button
            onClick={() => setShowRollbackModal(true)}
            disabled={isLoading !== null}
            className="flex items-center gap-2 px-3 py-2 bg-red-950/40 hover:bg-red-900/40 disabled:opacity-40 text-red-400 border border-red-800/50 rounded-lg text-sm transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Roll Back
          </button>
        )}
      </div>

      <RollbackModal
        open={showRollbackModal}
        onOpenChange={setShowRollbackModal}
        onConfirm={handleRollback}
        title={`Roll Back "${experiment.name}"`}
        description={`This will mark the experiment as "Failed Guardrail" and halt all variant traffic. Control group will receive 100% of traffic.`}
        confirmLabel="Roll Back Experiment"
        isLoading={isLoading === 'rollback'}
      />
    </>
  )
}
