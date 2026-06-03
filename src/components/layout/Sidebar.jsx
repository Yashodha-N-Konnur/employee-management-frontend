import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, GitBranch, Rocket, Globe, RotateCcw,
  Users, ChevronRight, Activity, Settings, X
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { cx } from '../../utils/index.js'

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, roles: null },
  { label: 'Releases', to: '/releases', icon: GitBranch, roles: null },
  { label: 'Deployments', to: '/deployments', icon: Rocket, roles: null },
  { label: 'Environments', to: '/environments', icon: Globe, roles: null },
  { label: 'Rollbacks', to: '/rollbacks', icon: RotateCcw, roles: ['ROLE_ADMIN', 'ROLE_RELEASE_MANAGER'] },
  { label: 'Users', to: '/users', icon: Users, roles: ['ROLE_ADMIN'] },
]

export default function Sidebar({ open, onClose }) {
  const { user, hasRole } = useAuth()
  const location = useLocation()

  const visible = navItems.filter(
    (item) => !item.roles || item.roles.some((r) => hasRole(r))
  )

  return (
    <>
      {/* Overlay for mobile */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/60 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cx(
          'fixed left-0 top-0 h-full z-30 flex flex-col bg-surface-900 border-r border-surface-700/50 transition-transform duration-200',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
        style={{ width: 240 }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-4 h-14 border-b border-surface-700/50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
              <Activity size={14} className="text-white" />
            </div>
            <div>
              <span className="text-sm font-semibold text-surface-50 tracking-wide">ARDMS</span>
              <div className="text-[10px] text-surface-500 -mt-0.5 font-mono">v1.0.0</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-surface-500 hover:text-surface-300 hover:bg-surface-800 lg:hidden"
          >
            <X size={16} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <div className="text-[10px] font-medium text-surface-600 uppercase tracking-widest px-3 py-2">
            Navigation
          </div>
          {visible.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cx(
                  isActive ? 'sidebar-item-active' : 'sidebar-item-inactive',
                  'group'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={16} className={cx(isActive ? 'text-brand-400' : 'text-surface-500 group-hover:text-surface-300')} />
                  <span className="flex-1 text-sm">{label}</span>
                  {isActive && <ChevronRight size={12} className="text-brand-400/60" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="p-3 border-t border-surface-700/50 shrink-0">
          <NavLink to="/profile" className="sidebar-item-inactive group w-full">
            <div className="w-7 h-7 rounded-full bg-brand-600/20 border border-brand-500/30 flex items-center justify-center shrink-0">
              <span className="text-xs font-semibold text-brand-400">
                {user?.fullName?.[0] || user?.username?.[0] || 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-surface-200 truncate">
                {user?.fullName || user?.username}
              </div>
              <div className="text-[11px] text-surface-500 truncate">{user?.email}</div>
            </div>
            <Settings size={14} className="text-surface-600 group-hover:text-surface-400" />
          </NavLink>
        </div>
      </aside>
    </>
  )
}
