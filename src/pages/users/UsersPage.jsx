import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { usersApi } from '../../api/index.js'
import { Pagination, EmptyState, SkeletonTable, StatusDot, ConfirmDialog } from '../../components/ui/index.jsx'
import { Users, Search, ToggleLeft } from 'lucide-react'
import { formatDate, formatRole, extractError } from '../../utils/index.js'
import toast from 'react-hot-toast'

export default function UsersPage() {
  const qc = useQueryClient()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [toggleId, setToggleId] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['users', page, search],
    queryFn: () => {
      if (search) return usersApi.search(search, { page, size: 10 }).then((r) => r.data.data)
      return usersApi.getAll({ page, size: 10 }).then((r) => r.data.data)
    },
    keepPreviousData: true,
  })

  const toggleMutation = useMutation({
    mutationFn: (id) => usersApi.toggleStatus(id),
    onSuccess: () => {
      toast.success('User status updated')
      qc.invalidateQueries({ queryKey: ['users'] })
      setToggleId(null)
    },
    onError: (e) => toast.error(extractError(e)),
  })

  function handleSearch(e) {
    e.preventDefault()
    setSearch(searchInput.trim())
    setPage(0)
  }

  const users = data?.content || []
  const targetUser = users.find((u) => u.id === toggleId)

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">{data?.totalElements ?? 0} registered users</p>
        </div>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex items-center gap-2">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500" />
          <input className="input pl-9 w-64" placeholder="Search users…"
            value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
        </div>
        <button type="submit" className="btn-secondary btn-sm">Search</button>
        {search && (
          <button type="button" className="btn-ghost btn-sm"
            onClick={() => { setSearch(''); setSearchInput(''); setPage(0) }}>Clear</button>
        )}
      </form>

      <div className="card overflow-hidden">
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>User</th>
                <th>Username</th>
                <th>Roles</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Joined</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={7}><SkeletonTable rows={5} /></td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={7}><EmptyState icon={Users} title="No users found" /></td></tr>
              ) : users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-brand-600/20 border border-brand-500/20 flex items-center justify-center shrink-0">
                        <span className="text-xs font-semibold text-brand-400">
                          {u.fullName?.[0] || u.username?.[0] || 'U'}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-surface-100">{u.fullName}</p>
                        <p className="text-xs text-surface-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="font-mono text-xs text-surface-300">{u.username}</td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {u.roles?.map((r) => (
                        <span key={r} className="badge badge-blue text-[10px]">{formatRole(r)}</span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <StatusDot active={u.isActive} />
                      <span className="text-xs text-surface-400">{u.isActive ? 'Active' : 'Inactive'}</span>
                    </div>
                  </td>
                  <td className="text-surface-500 text-xs">{u.lastLoginAt ? formatDate(u.lastLoginAt) : '—'}</td>
                  <td className="text-surface-500 text-xs">{formatDate(u.createdAt)}</td>
                  <td>
                    <button
                      onClick={() => setToggleId(u.id)}
                      className="btn-ghost btn-sm flex items-center gap-1.5 text-xs"
                    >
                      <ToggleLeft size={13} />
                      {u.isActive ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data && (
          <Pagination page={page} totalPages={data.totalPages} totalElements={data.totalElements}
            size={10} onPageChange={setPage} />
        )}
      </div>

      <ConfirmDialog
        open={!!toggleId}
        onClose={() => setToggleId(null)}
        onConfirm={() => toggleMutation.mutate(toggleId)}
        loading={toggleMutation.isPending}
        danger={targetUser?.isActive}
        title={targetUser?.isActive ? 'Disable User' : 'Enable User'}
        message={`Are you sure you want to ${targetUser?.isActive ? 'disable' : 'enable'} ${targetUser?.fullName || targetUser?.username}?`}
      />
    </div>
  )
}
