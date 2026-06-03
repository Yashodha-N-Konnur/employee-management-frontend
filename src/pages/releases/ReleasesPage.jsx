import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { releasesApi } from '../../api/index.js'
import { Pagination, EmptyState, SkeletonTable, ConfirmDialog } from '../../components/ui/index.jsx'
import { GitBranch, Plus, Search, Trash2, Eye } from 'lucide-react'
import {
  releaseStatusBadge, releaseTypeBadge, formatDate, timeAgo, extractError
} from '../../utils/index.js'
import { useAuth } from '../../context/AuthContext.jsx'
import toast from 'react-hot-toast'

const STATUSES = ['ALL', 'DRAFT', 'PLANNED', 'IN_PROGRESS', 'DEPLOYED', 'FAILED', 'ROLLED_BACK', 'CANCELLED']

export default function ReleasesPage() {
  const { isReleaseManager } = useAuth()
  const qc = useQueryClient()
  const [page, setPage] = useState(0)
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [deleteId, setDeleteId] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['releases', page, statusFilter, search],
    queryFn: () => {
      if (search) return releasesApi.search(search, { page, size: 10 }).then((r) => r.data.data)
      if (statusFilter !== 'ALL') return releasesApi.getByStatus(statusFilter, { page, size: 10 }).then((r) => r.data.data)
      return releasesApi.getAll({ page, size: 10 }).then((r) => r.data.data)
    },
    keepPreviousData: true,
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => releasesApi.delete(id),
    onSuccess: () => {
      toast.success('Release deleted')
      qc.invalidateQueries({ queryKey: ['releases'] })
      setDeleteId(null)
    },
    onError: (e) => toast.error(extractError(e)),
  })

  function handleSearch(e) {
    e.preventDefault()
    setSearch(searchInput.trim())
    setPage(0)
  }

  const releases = data?.content || []

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div>
          <h1 className="page-title">Releases</h1>
          <p className="page-subtitle">{data?.totalElements ?? 0} total releases</p>
        </div>
        {isReleaseManager() && (
          <Link to="/releases/new" className="btn-primary">
            <Plus size={14} /> New Release
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500" />
            <input
              className="input pl-9 w-60"
              placeholder="Search releases…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-secondary btn-sm">Search</button>
          {search && (
            <button type="button" className="btn-ghost btn-sm" onClick={() => { setSearch(''); setSearchInput(''); setPage(0) }}>
              Clear
            </button>
          )}
        </form>

        <div className="flex items-center gap-1 flex-wrap">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(0); setSearch(''); setSearchInput('') }}
              className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-ghost'}`}
            >
              {s === 'ALL' ? 'All' : s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Release</th>
                <th>Version</th>
                <th>Type</th>
                <th>Status</th>
                <th>Planned Date</th>
                <th>Deployments</th>
                <th>Created</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8}><SkeletonTable rows={5} /></td></tr>
              ) : releases.length === 0 ? (
                <tr><td colSpan={8}>
                  <EmptyState icon={GitBranch} title="No releases found"
                    message="Create your first release to get started."
                    action={isReleaseManager() && <Link to="/releases/new" className="btn-primary btn-sm">New Release</Link>}
                  />
                </td></tr>
              ) : releases.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div>
                      <p className="font-medium text-surface-100">{r.releaseName}</p>
                      {r.gitBranch && <p className="text-xs text-surface-500 font-mono mt-0.5">{r.gitBranch}</p>}
                    </div>
                  </td>
                  <td><span className="font-mono text-xs text-brand-300">{r.version}</span></td>
                  <td><span className={releaseTypeBadge(r.releaseType)}>{r.releaseType}</span></td>
                  <td><span className={releaseStatusBadge(r.status)}>{r.status}</span></td>
                  <td className="text-surface-400 text-xs">{formatDate(r.plannedDate)}</td>
                  <td>
                    <span className="text-surface-300 text-xs font-mono">{r.totalDeployments}</span>
                  </td>
                  <td className="text-surface-500 text-xs">{timeAgo(r.createdAt)}</td>
                  <td>
                    <div className="flex items-center gap-1">
                      <Link to={`/releases/${r.id}`} className="btn-ghost btn-sm p-1.5">
                        <Eye size={13} />
                      </Link>
                      {isReleaseManager() && (
                        <button onClick={() => setDeleteId(r.id)} className="btn-danger btn-sm p-1.5">
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data && (
          <Pagination
            page={page}
            totalPages={data.totalPages}
            totalElements={data.totalElements}
            size={10}
            onPageChange={setPage}
          />
        )}
      </div>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        loading={deleteMutation.isPending}
        danger
        title="Delete Release"
        message="Are you sure you want to delete this release? This action cannot be undone."
      />
    </div>
  )
}
