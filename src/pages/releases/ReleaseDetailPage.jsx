import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { releasesApi, deploymentsApi } from '../../api/index.js'
import { LoadingOverlay, EmptyState, ConfirmDialog, Modal, Select } from '../../components/ui/index.jsx'
import {
  ArrowLeft, GitBranch, Rocket, Tag, Calendar, Clock, Edit2, Trash2, RefreshCw
} from 'lucide-react'
import {
  releaseStatusBadge, releaseTypeBadge, deploymentStatusBadge,
  formatDateTime, timeAgo, formatDate, extractError
} from '../../utils/index.js'
import { useAuth } from '../../context/AuthContext.jsx'
import toast from 'react-hot-toast'

const STATUSES = ['DRAFT', 'PLANNED', 'IN_PROGRESS', 'DEPLOYED', 'FAILED', 'ROLLED_BACK', 'CANCELLED']

export default function ReleaseDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { isReleaseManager } = useAuth()
  const [showDelete, setShowDelete] = useState(false)
  const [showStatus, setShowStatus] = useState(false)
  const [newStatus, setNewStatus] = useState('')

  const { data: release, isLoading } = useQuery({
    queryKey: ['release', id],
    queryFn: () => releasesApi.getById(id).then((r) => r.data.data),
  })

  const { data: deployments } = useQuery({
    queryKey: ['release-deployments', id],
    queryFn: () => deploymentsApi.getByRelease(id, { page: 0, size: 10 }).then((r) => r.data.data),
    enabled: !!id,
  })

  const deleteMutation = useMutation({
    mutationFn: () => releasesApi.delete(id),
    onSuccess: () => { toast.success('Release deleted'); navigate('/releases') },
    onError: (e) => toast.error(extractError(e)),
  })

  const statusMutation = useMutation({
    mutationFn: (status) => releasesApi.updateStatus(id, status),
    onSuccess: () => {
      toast.success('Status updated')
      qc.invalidateQueries({ queryKey: ['release', id] })
      setShowStatus(false)
    },
    onError: (e) => toast.error(extractError(e)),
  })

  if (isLoading) return <LoadingOverlay />
  if (!release) return <EmptyState title="Release not found" />

  const r = release
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link to="/releases" className="btn-ghost btn-sm p-2 mt-0.5">
          <ArrowLeft size={16} />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="page-title">{r.releaseName}</h1>
            <span className="font-mono text-sm text-brand-300">{r.version}</span>
            <span className={releaseStatusBadge(r.status)}>{r.status}</span>
            <span className={releaseTypeBadge(r.releaseType)}>{r.releaseType}</span>
          </div>
          <p className="text-sm text-surface-400 mt-1">
            Created by <span className="text-surface-300">{r.createdBy}</span> · {timeAgo(r.createdAt)}
          </p>
        </div>
        {isReleaseManager() && (
          <div className="flex items-center gap-2">
            <button onClick={() => { setNewStatus(r.status); setShowStatus(true) }} className="btn-secondary btn-sm">
              <RefreshCw size={13} /> Status
            </button>
            <Link to={`/releases/${id}/edit`} className="btn-secondary btn-sm">
              <Edit2 size={13} /> Edit
            </Link>
            <button onClick={() => setShowDelete(true)} className="btn-danger btn-sm">
              <Trash2 size={13} />
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-5">
          {r.description && (
            <div className="card card-body">
              <h3 className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-3">Description</h3>
              <p className="text-sm text-surface-300 leading-relaxed">{r.description}</p>
            </div>
          )}

          {r.releaseNotes && (
            <div className="card card-body">
              <h3 className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-3">Release Notes</h3>
              <pre className="text-sm text-surface-300 whitespace-pre-wrap font-sans leading-relaxed">{r.releaseNotes}</pre>
            </div>
          )}

          {/* Deployments */}
          <div className="card">
            <div className="card-header flex items-center justify-between">
              <h3 className="text-sm font-semibold text-surface-200 flex items-center gap-2">
                <Rocket size={14} className="text-brand-400" /> Deployments ({r.totalDeployments})
              </h3>
              <Link to={`/deployments/new?releaseId=${id}`} className="btn-primary btn-sm">
                <Rocket size={12} /> Deploy
              </Link>
            </div>
            <div className="divide-y divide-surface-800/50">
              {deployments?.content?.length ? (
                deployments.content.map((d) => (
                  <Link key={d.id} to={`/deployments/${d.id}`}
                    className="flex items-center gap-3 px-5 py-3 hover:bg-surface-800/30 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-surface-200">{d.environmentName}
                        <span className="text-surface-500 ml-2 text-xs font-mono">{d.environmentType}</span>
                      </p>
                      <p className="text-xs text-surface-500">{timeAgo(d.createdAt)} · {d.deployedByUsername}</p>
                    </div>
                    <span className={deploymentStatusBadge(d.status)}>{d.status}</span>
                  </Link>
                ))
              ) : (
                <EmptyState icon={Rocket} title="No deployments yet" />
              )}
            </div>
          </div>
        </div>

        {/* Sidebar meta */}
        <div className="space-y-5">
          <div className="card card-body">
            <h3 className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-4">Details</h3>
            <dl className="space-y-3">
              {[
                { label: 'Planned Date', value: formatDate(r.plannedDate), icon: Calendar },
                { label: 'Actual Date', value: formatDate(r.actualDate), icon: Calendar },
                { label: 'Created', value: formatDateTime(r.createdAt), icon: Clock },
                { label: 'Updated', value: formatDateTime(r.updatedAt), icon: Clock },
                { label: 'Updated By', value: r.updatedBy, icon: null },
              ].map(({ label, value, icon: Icon }) => value && value !== '—' ? (
                <div key={label} className="flex items-start gap-2">
                  {Icon && <Icon size={13} className="text-surface-500 mt-0.5 shrink-0" />}
                  <div className="flex-1">
                    <dt className="text-xs text-surface-500">{label}</dt>
                    <dd className="text-sm text-surface-200">{value}</dd>
                  </div>
                </div>
              ) : null)}
            </dl>
          </div>

          {(r.gitTag || r.gitBranch || r.gitCommitHash) && (
            <div className="card card-body">
              <h3 className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <GitBranch size={12} /> Git Info
              </h3>
              <dl className="space-y-2">
                {r.gitBranch && <div><dt className="text-xs text-surface-500">Branch</dt><dd className="text-xs font-mono text-brand-300">{r.gitBranch}</dd></div>}
                {r.gitTag && <div><dt className="text-xs text-surface-500">Tag</dt><dd className="text-xs font-mono text-brand-300">{r.gitTag}</dd></div>}
                {r.gitCommitHash && <div><dt className="text-xs text-surface-500">Commit</dt><dd className="text-xs font-mono text-surface-300 truncate">{r.gitCommitHash}</dd></div>}
              </dl>
            </div>
          )}

          {(r.artifactPath || r.artifactVersion) && (
            <div className="card card-body">
              <h3 className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <Tag size={12} /> Artifact
              </h3>
              <dl className="space-y-2">
                {r.artifactVersion && <div><dt className="text-xs text-surface-500">Version</dt><dd className="text-xs font-mono text-surface-300">{r.artifactVersion}</dd></div>}
                {r.artifactPath && <div><dt className="text-xs text-surface-500">Path</dt><dd className="text-xs font-mono text-surface-300 break-all">{r.artifactPath}</dd></div>}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Status change modal */}
      <Modal open={showStatus} onClose={() => setShowStatus(false)} title="Update Release Status" size="sm">
        <div className="space-y-4">
          <Select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <div className="flex justify-end gap-3">
            <button className="btn-secondary" onClick={() => setShowStatus(false)}>Cancel</button>
            <button className="btn-primary" onClick={() => statusMutation.mutate(newStatus)} disabled={statusMutation.isPending}>
              Update Status
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={showDelete} onClose={() => setShowDelete(false)}
        onConfirm={() => deleteMutation.mutate()} loading={deleteMutation.isPending}
        danger title="Delete Release"
        message={`Delete "${r.releaseName}" (${r.version})? This cannot be undone.`}
      />
    </div>
  )
}
