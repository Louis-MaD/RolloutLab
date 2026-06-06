'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Flag,
  FlaskConical,
  Activity,
  Shield,
  Zap,
  CheckSquare,
  FileText,
  Settings,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/flags', label: 'Feature Flags', icon: Flag },
  { href: '/experiments', label: 'Experiments', icon: FlaskConical },
  { href: '/rollout-monitor', label: 'Rollout Monitor', icon: Activity },
  { href: '/guardrails', label: 'Guardrails', icon: Shield },
  { href: '/events', label: 'Event Stream', icon: Zap },
  { href: '/checklists', label: 'Release Checklists', icon: CheckSquare },
  { href: '/audit-logs', label: 'Audit Logs', icon: FileText },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-gray-900/95 border-r border-gray-800 flex flex-col z-40 backdrop-blur-sm">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-800">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0">
          <FlaskConical className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-white font-bold text-sm leading-none">RolloutLab</p>
          <p className="text-gray-500 text-xs mt-0.5">Feature Experimentation</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === '/' ? pathname === '/' : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all group',
                isActive
                  ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-600/30'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
              )}
            >
              <Icon
                className={cn(
                  'w-4 h-4 flex-shrink-0',
                  isActive ? 'text-indigo-400' : 'text-gray-500 group-hover:text-gray-300'
                )}
              />
              <span className="flex-1">{label}</span>
              {isActive && (
                <ChevronRight className="w-3 h-3 text-indigo-500 opacity-60" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Bottom section */}
      <div className="px-4 py-4 border-t border-gray-800">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-gray-800/60 cursor-pointer">
          <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-xs text-white font-bold">
            M
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white leading-none truncate">Morgan Davis</p>
            <p className="text-xs text-gray-500 mt-0.5">VP Engineering</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
