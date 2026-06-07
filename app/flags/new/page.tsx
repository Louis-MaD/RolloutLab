'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Flag, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

export default function NewFlagPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    key: '',
    description: '',
    environment: 'production',
    status: 'Draft',
    rolloutPercentage: 0,
    targetAudience: 'All users',
    owner: '',
    riskLevel: 'Low',
    successMetric: '',
    guardrailMetric: '',
  })

  const handleNameChange = (name: string) => {
    setForm((prev) => ({
      ...prev,
      name,
      key: name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, ''),
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.key || !form.owner || !form.description) {
      toast.error('Please fill in all required fields')
      return
    }

    setIsLoading(true)
    try {
      const res = await fetch('/api/flags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (!res.ok) throw new Error('Failed to create flag')
      const flag = await res.json()
      toast.success(`Flag "${flag.name}" created successfully`)
      router.push(`/flags/${flag.id}`)
    } catch {
      toast.error('Failed to create feature flag')
    } finally {
      setIsLoading(false)
    }
  }

  const inputClass = 'w-full bg-gray-800/60 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-colors'
  const labelClass = 'block text-xs font-medium text-gray-400 mb-1.5'

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <Link href="/flags" className="flex items-center gap-2 text-gray-500 hover:text-gray-300 text-sm mb-4 w-fit">
          <ArrowLeft className="w-4 h-4" /> Back to Flags
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-900/40 rounded-xl flex items-center justify-center">
            <Flag className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Create Feature Flag</h1>
            <p className="text-gray-400 text-sm">Configure a new feature flag for controlled rollout</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Basic Info */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white border-b border-gray-800 pb-3">Basic Information</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Flag Name <span className="text-red-400">*</span></label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="New Checkout Flow"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Flag Key <span className="text-red-400">*</span></label>
              <input
                type="text"
                value={form.key}
                onChange={(e) => setForm({ ...form, key: e.target.value })}
                placeholder="new_checkout_flow"
                className={`${inputClass} font-mono`}
              />
              <p className="text-xs text-gray-600 mt-1">Used in SDK calls — must be unique</p>
            </div>
          </div>

          <div>
            <label className={labelClass}>Description <span className="text-red-400">*</span></label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe what this flag controls and why it exists..."
              rows={3}
              className={`${inputClass} resize-none`}
            />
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

        {/* Config */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white border-b border-gray-800 pb-3">Configuration</h2>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Environment</label>
              <select
                value={form.environment}
                onChange={(e) => setForm({ ...form, environment: e.target.value })}
                className={inputClass}
              >
                <option value="production">Production</option>
                <option value="staging">Staging</option>
                <option value="development">Development</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Initial Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={inputClass}
              >
                <option value="Draft">Draft</option>
                <option value="Active">Active</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Risk Level</label>
              <select
                value={form.riskLevel}
                onChange={(e) => setForm({ ...form, riskLevel: e.target.value })}
                className={inputClass}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Initial Rollout Percentage</label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={form.rolloutPercentage}
                onChange={(e) => setForm({ ...form, rolloutPercentage: parseInt(e.target.value) })}
                className="flex-1 accent-indigo-500"
              />
              <span className="text-white font-bold text-sm w-10 text-right">{form.rolloutPercentage}%</span>
            </div>
          </div>

          <div>
            <label className={labelClass}>Target Audience</label>
            <input
              type="text"
              value={form.targetAudience}
              onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
              placeholder="All users"
              className={inputClass}
            />
          </div>
        </div>

        {/* Metrics */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white border-b border-gray-800 pb-3">Metrics</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Success Metric</label>
              <input
                type="text"
                value={form.successMetric}
                onChange={(e) => setForm({ ...form, successMetric: e.target.value })}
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
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/flags"
            className="px-4 py-2 text-gray-400 hover:text-white text-sm transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Flag className="w-4 h-4" />
                Create Flag
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
