import { useQuery } from '@tanstack/react-query'
import { usersApi } from '../../api/index.js'
import { LoadingOverlay } from '../../components/ui/index.jsx'
import { User, Mail, Shield, Calendar, Clock } from 'lucide-react'
import { formatDateTime, formatRole } from '../../utils/index.js'
import { useAuth } from '../../context/AuthContext.jsx'

export default function ProfilePage() {
  const { user: authUser, logout } = useAuth()
  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: () => usersApi.getMe().then((r) => r.data.data),
  })

  if (isLoading) return <LoadingOverlay />

  const u = profile || authUser

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="page-title">Profile</h1>
        <p className="page-subtitle">Your account details</p>
      </div>

      {/* Avatar + name */}
      <div className="card p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-brand-600/20 border-2 border-brand-500/30 flex items-center justify-center shrink-0">
          <span className="text-2xl font-bold text-brand-400">
            {u?.fullName?.[0] || u?.username?.[0] || 'U'}
          </span>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-surface-50">{u?.fullName}</h2>
          <p className="text-sm text-surface-400">@{u?.username}</p>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {u?.roles?.map((r) => (
              <span key={r} className="badge badge-blue">{formatRole(r)}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="card card-body">
        <h3 className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-4">Account Details</h3>
        <dl className="space-y-4">
          {[
            { label: 'Full Name', value: u?.fullName, icon: User },
            { label: 'Email', value: u?.email, icon: Mail },
            { label: 'Username', value: `@${u?.username}`, icon: User },
            { label: 'Last Login', value: formatDateTime(u?.lastLoginAt), icon: Clock },
            { label: 'Account Created', value: formatDateTime(u?.createdAt), icon: Calendar },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3">
              <Icon size={15} className="text-surface-500 shrink-0" />
              <div className="flex-1 flex items-center justify-between">
                <dt className="text-sm text-surface-500 w-36">{label}</dt>
                <dd className="text-sm text-surface-200 text-right">{value || '—'}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>

      {/* Roles */}
      <div className="card card-body">
        <h3 className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
          <Shield size={12} /> Permissions
        </h3>
        <div className="space-y-2">
          {u?.roles?.map((r) => (
            <div key={r} className="flex items-center justify-between p-3 bg-surface-800/50 rounded-lg">
              <span className="text-sm text-surface-200">{formatRole(r)}</span>
              <span className="badge badge-blue">{r}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-2">
        <button
          onClick={logout}
          className="btn-danger"
        >
          Sign out of ARDMS
        </button>
      </div>
    </div>
  )
}
