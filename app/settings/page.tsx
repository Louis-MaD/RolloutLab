'use client'

import { useState } from 'react'
import { Settings, Key, Sliders, Bell, GitBranch, Webhook, Eye, EyeOff, Check } from 'lucide-react'
import { toast } from 'sonner'

const environments = ['production', 'staging', 'development']

const sdkKeys: Record<string, string> = {
  production: 'rl_prod_sk_7f4a2b9c1e3d8f6a0b5c9e2d4f7a1b3c',
  staging: 'rl_stg_sk_3c8f1a4b7d2e9c6f0a5b8e1d4c7f2a9b',
  development: 'rl_dev_sk_1a9b3c5d7e2f4a6b8c0d1e3f5a7b9c2d',
}

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (value: boolean) => void }) {
  return (
    <button
      type="button"
      aria-pressed={enabled}
      onClick={() => onChange(!enabled)}
      className={`relative w-11 h-6 rounded-full transition-colors ${enabled ? 'bg-indigo-600' : 'bg-gray-700'}`}
    >
      <span
        className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${enabled ? 'left-6' : 'left-1'}`}
      />
    </button>
  )
}

export default function SettingsPage() {
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({})
  const [confidenceThreshold, setConfidenceThreshold] = useState(95)
  const [slackEnabled, setSlackEnabled] = useState(true)
  const [githubEnabled, setGithubEnabled] = useState(true)
  const [datadogEnabled, setDatadogEnabled] = useState(false)
  const [pagerdutyEnabled, setPagerdutyEnabled] = useState(true)
  const [autoRollback, setAutoRollback] = useState(true)
  const [notifySlack, setNotifySlack] = useState(true)
  const [emailCritical, setEmailCritical] = useState(true)
  const [weeklyDigest, setWeeklyDigest] = useState(true)

  const toggleKeyVisibility = (env: string) => {
    setShowKeys((prev) => ({ ...prev, [env]: !prev[env] }))
  }

  const copyKey = (key: string) => {
    navigator.clipboard.writeText(key).then(() => toast.success('API key copied to clipboard'))
  }

  const maskKey = (key: string) => {
    return key.slice(0, 12) + '•'.repeat(20) + key.slice(-4)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-gray-400 text-sm mt-1">Platform configuration and integrations</p>
      </div>

      {/* Environments */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <div className="flex items-center gap-3 mb-4">
          <Settings className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-semibold text-white">Environments</h2>
        </div>
        <div className="flex gap-2">
          {environments.map((env) => (
            <div
              key={env}
              className={`flex-1 rounded-lg p-3 border text-center ${
                env === 'production'
                  ? 'bg-emerald-900/20 border-emerald-800/50'
                  : env === 'staging'
                    ? 'bg-yellow-900/20 border-yellow-800/50'
                    : 'bg-blue-900/20 border-blue-800/50'
              }`}
            >
              <div className={`w-2 h-2 rounded-full mx-auto mb-2 ${
                env === 'production' ? 'bg-emerald-400' :
                env === 'staging' ? 'bg-yellow-400' : 'bg-blue-400'
              }`} />
              <p className={`text-sm font-medium ${
                env === 'production' ? 'text-emerald-400' :
                env === 'staging' ? 'text-yellow-400' : 'text-blue-400'
              }`}>{env}</p>
              <p className="text-xs text-gray-600 mt-1">Active</p>
            </div>
          ))}
        </div>
      </div>

      {/* SDK Keys */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <div className="flex items-center gap-3 mb-4">
          <Key className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-semibold text-white">SDK Keys</h2>
          <span className="text-xs text-yellow-400 bg-yellow-900/20 border border-yellow-800/40 px-2 py-0.5 rounded">Keep Secret</span>
        </div>
        <div className="space-y-3">
          {Object.entries(sdkKeys).map(([env, key]) => (
            <div key={env} className="flex items-center gap-3 bg-gray-800/50 rounded-lg p-3">
              <span className="text-xs text-gray-400 w-24 flex-shrink-0 capitalize">{env}</span>
              <code className="flex-1 text-xs text-gray-300 font-mono truncate">
                {showKeys[env] ? key : maskKey(key)}
              </code>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleKeyVisibility(env)}
                  className="text-gray-600 hover:text-gray-400 transition-colors"
                >
                  {showKeys[env] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => copyKey(key)}
                  className="text-gray-600 hover:text-indigo-400 transition-colors"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Experiment Config */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <div className="flex items-center gap-3 mb-4">
          <Sliders className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-semibold text-white">Experiment Configuration</h2>
        </div>
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm text-gray-300">Confidence Threshold for Shipping</label>
              <span className="text-sm font-bold text-indigo-400">{confidenceThreshold}%</span>
            </div>
            <input
              type="range"
              min={80}
              max={99}
              step={1}
              value={confidenceThreshold}
              onChange={(e) => setConfidenceThreshold(parseInt(e.target.value))}
              className="w-full accent-indigo-500"
            />
            <div className="flex justify-between text-xs text-gray-600 mt-1">
              <span>80% (lenient)</span>
              <span>95% (standard)</span>
              <span>99% (strict)</span>
            </div>
          </div>

          <div className="flex items-center justify-between py-3 border-t border-gray-800">
            <div>
              <p className="text-sm text-gray-300">Auto-rollback on Critical Guardrail</p>
              <p className="text-xs text-gray-600 mt-0.5">Automatically halt traffic when critical threshold is breached</p>
            </div>
            <Toggle enabled={autoRollback} onChange={setAutoRollback} />
          </div>

          <div className="flex items-center justify-between py-3 border-t border-gray-800">
            <div>
              <p className="text-sm text-gray-300">Require Approval above 50% rollout</p>
              <p className="text-xs text-gray-600 mt-0.5">Require VP sign-off before increasing rollout beyond 50%</p>
            </div>
            <Toggle enabled={true} onChange={() => {}} />
          </div>
        </div>
      </div>

      {/* Integrations */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <div className="flex items-center gap-3 mb-4">
          <Webhook className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-semibold text-white">Integrations</h2>
        </div>
        <div className="space-y-4">
          {[
            {
              name: 'Slack',
              description: 'Receive alerts and rollback notifications in #platform-releases',
              detail: '#platform-releases',
              enabled: slackEnabled,
              onChange: setSlackEnabled,
              statusText: 'Connected',
              color: 'emerald',
            },
            {
              name: 'GitHub',
              description: 'Link commits and PRs to feature flag changes',
              detail: 'acme-corp/monorepo',
              enabled: githubEnabled,
              onChange: setGithubEnabled,
              statusText: 'Connected',
              color: 'emerald',
            },
            {
              name: 'Datadog',
              description: 'Send experiment events and flag evaluations to Datadog',
              detail: 'datadog.acme.com',
              enabled: datadogEnabled,
              onChange: setDatadogEnabled,
              statusText: 'Disconnected',
              color: 'gray',
            },
            {
              name: 'PagerDuty',
              description: 'Create incidents automatically when critical guardrails trigger',
              detail: 'Platform On-Call Service',
              enabled: pagerdutyEnabled,
              onChange: setPagerdutyEnabled,
              statusText: 'Connected',
              color: 'emerald',
            },
          ].map((integration) => (
            <div key={integration.name} className="flex items-center justify-between py-4 border-b border-gray-800 last:border-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-gray-800 rounded-lg flex items-center justify-center">
                  <GitBranch className="w-4 h-4 text-gray-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{integration.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{integration.description}</p>
                  {integration.enabled && (
                    <p className="text-xs text-gray-600 font-mono mt-0.5">{integration.detail}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs ${integration.enabled ? 'text-emerald-400' : 'text-gray-600'}`}>
                  {integration.enabled ? integration.statusText : 'Disconnected'}
                </span>
                <Toggle enabled={integration.enabled} onChange={integration.onChange} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <div className="flex items-center gap-3 mb-4">
          <Bell className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-semibold text-white">Notifications</h2>
        </div>
        <div className="space-y-4">
          {[
            { label: 'Email on Critical Guardrail', desc: 'Notify all stakeholders when a critical threshold is breached', enabled: emailCritical, onChange: setEmailCritical },
            { label: 'Slack on Rollback', desc: 'Send a message to #platform-releases when a flag is rolled back', enabled: notifySlack, onChange: setNotifySlack },
            { label: 'Weekly Digest', desc: 'Receive a weekly summary of experiment results and flag changes', enabled: weeklyDigest, onChange: setWeeklyDigest },
          ].map((notification) => (
            <div key={notification.label} className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-300">{notification.label}</p>
                <p className="text-xs text-gray-600 mt-0.5">{notification.desc}</p>
              </div>
              <Toggle enabled={notification.enabled} onChange={notification.onChange} />
            </div>
          ))}
        </div>
      </div>

      {/* Save button */}
      <div className="flex justify-end">
        <button
          onClick={() => toast.success('Settings saved successfully')}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors"
        >
          Save Changes
        </button>
      </div>
    </div>
  )
}
