'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, FlaskConical, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface FeatureFlag {
  id: string
  name: string
  key: string
}

export default function NewExperimentPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [flags, setFlags] = useState<FeatureFlag[]>([])
  const [form, setForm] = useState({
    name: '',
    featureFlagId: '',
    hypothesis: '',
    primaryMetric: '',
    guardrailMetric: '',
    owner: '',
  })

  useEffect(() => {
    fetch('/api/flags')
      .then((r) => r.json())
      .then(setFlags)
      .catch(() => {})
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.hypothesis || !form.primaryMetric || !form.owner) {
      toast.error('Please fill in all required fields')
      return
    }

    setIsLoading(true)
    try {
      const res = await fetch('/api/experiments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          featureFlagId: form.featureFlagId || null,
          status: 'Draft',
        }),
      })

      if (!res.ok) throw new Error()
      const exp = await res.json()
      toast.success(`Experiment "${exp.name}" created`)
      router.push(`/experiments/${exp.id}`)
    } catch {
      toast.error('Failed to create experiment')
    } finally {
      setIsLoading(false)
    }
  }

  const inputClass = 'w-full bg-gray-800/60 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-colors'
  const labelClass = 'block text-xs font-medium text-gray-400 mb-1.5'

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <Link href="/experiments" className="flex items-center gap-2 text-gray-500 hover:text-gray-300 text-sm mb-4 w-fit">
          <ArrowLeft className="w-4 h-4" /> Back to Experiments
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-900/40 rounded-xl flex items-center justify-center">
            <FlaskConical className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">New Experiment</h1>
            <p className="text-gray-400 text-sm">Design and configure an A/B test</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white border-b border-gray-800 pb-3">Experiment Details</h2>

          <div>
            <label className={labelClass}>Experiment Name <span className="text-red-400">*</span></label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Checkout Flow Simplification Test"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Hypothesis <span className="text-red-400">*</span></label>
            <textarea
              value={form.hypothesis}
              onChange={(e) => setForm({ ...form, hypothesis: e.target.value })}
              placeholder="We believe that by simplifying the checkout from 5 steps to 3 steps, we will increase checkout conversion rate by at least 8%..."
              rows={4}
              className={`${inputClass} resize-none`}
            />
            <p className="text-xs text-gray-600 mt-1">
              A good hypothesis: &ldquo;By [change], we expect [metric] to improve by [amount] for [audience]&rdquo;
            </p>
          </div>

          <div>
            <label className={labelClass}>Owner <span className="text-red-400">*</span></label>
            <input
              type="text"
              value={form.owner}
              onChange={(e) => setForm({ ...form, owner: e.target.value })}
              placeholder="Sarah Chen"
              className={inputClass}
            />
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white border-b border-gray-800 pb-3">Metrics & Flag</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Primary Metric <span className="text-red-400">*</span></label>
              <input
                type="text"
                value={form.primaryMetric}
                onChange={(e) => setForm({ ...form, primaryMetric: e.target.value })}
                placeholder="checkout_conversion_rate"
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className={labelClass}>Guardrail Metric</label>
              <input
                type="text"
                value={form.guardrailMetric}
                onChange={(e) => setForm({ ...form, guardrailMetric: e.target.value })}
                placeholder="error_rate"
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Linked Feature Flag</label>
            <select
              value={form.featureFlagId}
              onChange={(e) => setForm({ ...form, featureFlagId: e.target.value })}
              className={inputClass}
            >
              <option value="">None (standalone experiment)</option>
              {flags.map((f) => (
                <option key={f.id} value={f.id}>{f.name} ({f.key})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link href="/experiments" className="px-4 py-2 text-gray-400 hover:text-white text-sm transition-colors">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <><Loader2 className="w-4 h-4 animate-spin" />Creating...</>
            ) : (
              <><FlaskConical className="w-4 h-4" />Create Experiment</>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
