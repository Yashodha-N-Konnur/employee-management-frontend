import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Menu, Bell, LogOut, User, ChevronDown } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { formatRole } from '../../utils/index.js'

const BREADCRUMB_MAP = {
  '/dashboard': 'Dashboard',
  '/releases': 'Releases',
  '/releases/new': 'New Release',
  '/deployments': 'Deployments',
  '/deployments/new': 'New Deployment',
  '/environments': 'Environments',
  '/rollbacks': 'Rollbacks',
  '/users': 'Users',
  '/profile': 'Profile',
}

export default function TopNav({ onMenuClick, sidebarOpen }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [dropOpen, setDropOpen] = useState(false)
  const dropRef = useRef(null)

  const pageName =
    BREADCRUMB_MAP[location.pathname] ||
    (location.pathname.includes('/releases/') && location.pathname !== '/releases/new'
      ? 'Release Detail'
      : location.pathname.includes('/deployments/')
        ? 'Deployment Detail'
        : 'ARDMS')

  useEffect(() => {
    function handleClick(e) {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <header className="h-14 bg-surface-900/80 backdrop-blur border-b border-surface-700/50 flex items-center px-4 gap-4 shrink-0 sticky top-0 z-10">
      <button
        onClick={onMenuClick}
        className="p-2 rounded-lg text-surface-400 hover:text-surface-200 hover:bg-surface-800 transition-colors"
        aria-label="Toggle sidebar"
      >
        <Menu size={18} />
      </button>

      <div className="flex-1">
        <h1 className="text-sm font-semibold text-surface-100">{pageName}</h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Notification bell (decorative) */}
        <button className="relative p-2 rounded-lg text-surface-400 hover:text-surface-200 hover:bg-surface-800 transition-colors">
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-brand-500 rounded-full" />
        </button>

        {/* User menu */}
        <div className="relative" ref={dropRef}>
          <button
            onClick={() => setDropOpen((v) => !v)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-surface-800 transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-brand-600/20 border border-brand-500/30 flex items-center justify-center">
              <span className="text-xs font-semibold text-brand-400">
                {user?.fullName?.[0] || user?.username?.[0] || 'U'}
              </span>
            </div>
            <span className="text-sm text-surface-200 hidden sm:block">
              {user?.username}
            </span>
            <ChevronDown size={14} className="text-surface-500" />
          </button>

          {dropOpen && (
            <div className="absolute right-0 top-full mt-1 w-52 bg-surface-800 border border-surface-700 rounded-xl shadow-xl z-50 py-1 animate-slide-in">
              <div className="px-3 py-2 border-b border-surface-700/50">
                <div className="text-sm font-medium text-surface-100">{user?.fullName}</div>
                <div className="text-xs text-surface-500 mt-0.5">{user?.email}</div>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {user?.roles?.map((r) => (
                    <span key={r} className="badge badge-blue text-[10px]">
                      {formatRole(r)}
                    </span>
                  ))}
                </div>
              </div>
              <Link
                to="/profile"
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-surface-300 hover:bg-surface-700/50 hover:text-surface-100 transition-colors"
                onClick={() => setDropOpen(false)}
              >
                <User size={14} />
                Profile
              </Link>
              <button
                onClick={() => { logout(); navigate('/login') }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <LogOut size={14} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
