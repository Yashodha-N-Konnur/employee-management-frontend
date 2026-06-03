import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { deploymentsApi } from '../../api/index.js'
import { Pagination, EmptyState, SkeletonTable } from '../../components/ui/index.jsx'
import { Rocket, Plus, Eye } from 'lucide-react'
import { deploymentStatusBadge, envTypeBadge, formatDateTime, timeAgo, formatDuration } from '../../utils/index.js'
import { useAuth } from '../../context/AuthContext.jsx'

const STATUSES = ['ALL', 'PENDING', 'IN_PROGRESS', 'SUCCESS', 'FAILED', 'ROLLED_BACK', 'CANCELLED']

export default function DeploymentsPage() {
  const { isDeveloper } = useAuth()
  const [page, setPage] = useState(0)
  const [statusFilter, setStatusFilter] = useState('ALL')

  const { data, isLoading } = useQuery({
    queryKey: ['deployments', page, statusFilter],
    queryFn: () => {
      if (statusFilter !== 'ALL')
        return deploymentsApi.getByStatus(statusFilter, { page, size: 10 }).then((r) => r.data.data)
      return deploymentsApi.getAll({ page, size: 10 }).then((r) => r.data.data)
    },
    keepPreviousData: true,
  })

  const deployments = data?.content || []

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div>
          <h1 className="page-title">Deployments</h1>
          <p className="page-subtitle">{data?.totalElements ?? 0} total deployments</p>
        </div>
        {isDeveloper() && (
          <Link to="/deployments/new" className="btn-primary">
            <Plus size={14} /> New Deployment
          </Link>
        )}
      </div>

      {/* Status filter */}
      <div className="flex items-center gap-1 flex-wrap">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => { setStatusFilter(s); setPage(0) }}
            className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-ghost'}`}
          >
            {s === 'ALL' ? 'All' : s}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Release</th>
                <th>Environment</th>
                <th>Type</th>
                <th>Status</th>
                <th>Duration</th>
                <th>Deployed By</th>
                <th>Started</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8}><SkeletonTable rows={6} /></td></tr>
              ) : deployments.length === 0 ? (
                <tr><td colSpan={8}>
                  <EmptyState icon={Rocket} title="No deployments found"
                    action={isDeveloper() && <Link to="/deployments/new" className="btn-primary btn-sm">New Deployment</Link>}
                  />
                </td></tr>
              ) : deployments.map((d) => (
                <tr key={d.id}>
                  <td>
                    <div>
                      <p className="font-medium text-surface-100">{d.releaseName}</p>
                      <p className="text-xs font-mono text-brand-300">{d.releaseVersion}</p>
                    </div>
                  </td>
                  <td>
                    <div>
                      <p className="text-surface-200">{d.environmentName}</p>
                      <span className={envTypeBadge(d.environmentType)}>{d.environmentType}</span>
                    </div>
                  </td>
                  <td><span className="badge badge-gray">{d.deploymentType}</span></td>
                  <td><span className={deploymentStatusBadge(d.status)}>{d.status}</span></td>
                  <td className="text-surface-400 text-xs font-mono">{formatDuration(d.durationSeconds)}</td>
                  <td className="text-surface-400 text-xs">{d.deployedByUsername || '—'}</td>
                  <td className="text-surface-500 text-xs">{timeAgo(d.createdAt)}</td>
                  <td>
                    <Link to={`/deployments/${d.id}`} className="btn-ghost btn-sm p-1.5">
                      <Eye size={13} />
                    </Link>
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
    </div>
  )
}
