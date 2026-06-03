import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { deploymentsApi, rollbacksApi } from '../../api/index.js'
import { LoadingOverlay, EmptyState, Modal, Select, FormField, Textarea, Spinner } from '../../components/ui/index.jsx'
import { ArrowLeft, Rocket, RotateCcw, ExternalLink, AlertCircle } from 'lucide-react'
import {
  deploymentStatusBadge, envTypeBadge, rollbackStatusBadge,
  formatDateTime, formatDuration, timeAgo, extractError
} from '../../utils/index.js'
import { useAuth } from '../../context/AuthContext.jsx'
import toast from 'react-hot-toast'

const STATUS_OPTIONS = ['PENDING', 'IN_PROGRESS', 'SUCCESS', 'FAILED', 'ROLLED_BACK', 'CANCELLED']

export default function DeploymentDetailPage() {
  const { id } = useParams()
  const qc = useQueryClient()
  const { isReleaseManager } = useAuth()
  const [showStatus, setShowStatus] = useState(false)
  const [showRollback, setShowRollback] = useState(false)
  const [statusForm, setStatusForm] = useState({ status: '', errorMessage: '' })
  const [rollbackForm, setRollbackForm] = useState({ reason: '', notes: '', rollbackToDeploymentId: '' })

  const { data: deployment, isLoading } = useQuery({
    queryKey: ['deployment', id],
    queryFn: () => deploymentsApi.getById(id).then((r) => r.data.data),
  })

  const { data: rollbacks } = useQuery({
    queryKey: ['deployment-rollbacks', id],
    queryFn: () => rollbacksApi.getByDeployment(id, { page: 0, size: 10 }).then((r) => r.data.data),
    enabled: !!id,
  })

  const statusMutation = useMutation({
    mutationFn: ({ status, errorMessage }) =>
      deploymentsApi.updateStatus(id, status, errorMessage || undefined),
    onSuccess: () => {
      toast.success('Status updated')
      qc.invalidateQueries({ queryKey: ['deployment', id] })
      setShowStatus(false)
    },
    onError: (e) => toast.error(extractError(e)),
  })

  const rollbackMutation = useMutation({
    mutationFn: (data) => rollbacksApi.initiate(data),
    onSuccess: () => {
      toast.success('Rollback initiated')
      qc.invalidateQueries({ queryKey: ['deployment-rollbacks', id] })
      setShowRollback(false)
    },
    onError: (e) => toast.error(extractError(e)),
  })

  if (isLoading) return <LoadingOverlay />
  if (!deployment) return <EmptyState title="Deployment not found" />

  const d = deployment
  const canRollback = ['SUCCESS', 'FAILED'].includes(d.status) && isReleaseManager()

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-4">
        <Link to="/deployments" className="btn-ghost btn-sm p-2 mt-0.5"><ArrowLeft size={16} /></Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="page-title">{d.releaseName}</h1>
            <span className="font-mono text-sm text-brand-300">{d.releaseVersion}</span>
            <span className={deploymentStatusBadge(d.status)}>{d.status}</span>
          </div>
          <p className="text-sm text-surface-400 mt-1">
            Deployed to <span className="text-surface-300">{d.environmentName}</span> ·{' '}
            {timeAgo(d.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isReleaseManager() && (
            <button
              onClick={() => { setStatusForm({ status: d.status, errorMessage: '' }); setShowStatus(true) }}
              className="btn-secondary btn-sm"
            >Update Status</button>
          )}
          {canRollback && (
            <button
              onClick={() => { setRollbackForm({ reason: '', notes: '', rollbackToDeploymentId: '' }); setShowRollback(true) }}
              className="btn-danger btn-sm"
            >
              <RotateCcw size={13} /> Rollback
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {/* Status timeline card */}
          <div className="card card-body">
            <h3 className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-4">Deployment Timeline</h3>
            <div className="space-y-3">
              {[
                { label: 'Created', value: formatDateTime(d.createdAt) },
                { label: 'Started', value: formatDateTime(d.startedAt) },
                { label: 'Completed', value: formatDateTime(d.completedAt) },
                { label: 'Duration', value: formatDuration(d.durationSeconds) },
              ].map(({ label, value }) => value && value !== '—' ? (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-brand-500 shrink-0" />
                  <span className="text-xs text-surface-500 w-24 shrink-0">{label}</span>
                  <span className="text-sm text-surface-200 font-mono">{value}</span>
                </div>
              ) : null)}
            </div>
          </div>

          {d.errorMessage && (
            <div className="card p-4 border-red-500/20 bg-red-500/5">
              <div className="flex items-start gap-3">
                <AlertCircle size={16} className="text-red-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-red-300 mb-1">Error Message</p>
                  <p className="text-xs text-red-400/80 font-mono whitespace-pre-wrap">{d.errorMessage}</p>
                </div>
              </div>
            </div>
          )}

          {d.deploymentNotes && (
            <div className="card card-body">
              <h3 className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-3">Deployment Notes</h3>
              <p className="text-sm text-surface-300 whitespace-pre-wrap">{d.deploymentNotes}</p>
            </div>
          )}

          {/* Rollbacks */}
          <div className="card">
            <div className="card-header"><h3 className="text-sm font-semibold text-surface-200 flex items-center gap-2">
              <RotateCcw size={14} className="text-amber-400" /> Rollback History
            </h3></div>
            <div className="divide-y divide-surface-800/50">
              {rollbacks?.content?.length ? (
                rollbacks.content.map((rb) => (
                  <div key={rb.id} className="px-5 py-3 flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-surface-200">{rb.reason}</p>
                      <p className="text-xs text-surface-500 mt-0.5">
                        by {rb.initiatedByUsername} · {timeAgo(rb.createdAt)}
                      </p>
                    </div>
                    <span className={rollbackStatusBadge(rb.status)}>{rb.status}</span>
                  </div>
                ))
              ) : (
                <EmptyState icon={RotateCcw} title="No rollbacks" />
              )}
            </div>
          </div>
        </div>

        {/* Meta sidebar */}
        <div className="space-y-5">
          <div className="card card-body">
            <h3 className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-4">Details</h3>
            <dl className="space-y-3">
              <div><dt className="text-xs text-surface-500">Environment</dt>
                <dd className="text-sm text-surface-200 flex items-center gap-1.5 mt-0.5">
                  {d.environmentName} <span className={envTypeBadge(d.environmentType)}>{d.environmentType}</span>
                </dd>
              </div>
              <div><dt className="text-xs text-surface-500">Type</dt>
                <dd className="text-sm text-surface-200 mt-0.5">{d.deploymentType}</dd>
              </div>
              <div><dt className="text-xs text-surface-500">Deployed By</dt>
                <dd className="text-sm text-surface-200 mt-0.5">{d.deployedByFullName || d.deployedByUsername || '—'}</dd>
              </div>
              <div><dt className="text-xs text-surface-500">Release</dt>
                <dd className="mt-0.5">
                  <Link to={`/releases/${d.releaseId}`} className="text-sm text-brand-400 hover:text-brand-300 flex items-center gap-1">
                    {d.releaseName} <ExternalLink size={11} />
                  </Link>
                </dd>
              </div>
            </dl>
          </div>

          {(d.jenkinsBuildNumber || d.jenkinsBuildUrl) && (
            <div className="card card-body">
              <h3 className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-4">Jenkins</h3>
              <dl className="space-y-2">
                {d.jenkinsBuildNumber && (
                  <div><dt className="text-xs text-surface-500">Build #</dt>
                    <dd className="text-xs font-mono text-surface-300">{d.jenkinsBuildNumber}</dd>
                  </div>
                )}
                {d.jenkinsBuildUrl && (
                  <div><dt className="text-xs text-surface-500">Build URL</dt>
                    <dd><a href={d.jenkinsBuildUrl} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
                      Open <ExternalLink size={11} />
                    </a></dd>
                  </div>
                )}
              </dl>
            </div>
          )}

          {d.dockerImageTag && (
            <div className="card card-body">
              <h3 className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-3">Docker</h3>
              <p className="text-xs font-mono text-surface-300 break-all">{d.dockerImageTag}</p>
            </div>
          )}
        </div>
      </div>

      {/* Update status modal */}
      <Modal open={showStatus} onClose={() => setShowStatus(false)} title="Update Deployment Status" size="sm">
        <div className="space-y-4">
          <FormField label="Status">
            <Select value={statusForm.status} onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}>
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Error Message (optional)">
            <Textarea rows={3} value={statusForm.errorMessage}
              onChange={(e) => setStatusForm({ ...statusForm, errorMessage: e.target.value })} />
          </FormField>
          <div className="flex justify-end gap-3">
            <button className="btn-secondary" onClick={() => setShowStatus(false)}>Cancel</button>
            <button className="btn-primary" onClick={() => statusMutation.mutate(statusForm)} disabled={statusMutation.isPending}>
              {statusMutation.isPending ? <Spinner size="sm" /> : 'Update'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Rollback modal */}
      <Modal open={showRollback} onClose={() => setShowRollback(false)} title="Initiate Rollback">
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
            <RotateCcw size={16} className="text-amber-400 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-300">
              This will initiate a rollback for deployment <span className="font-mono font-medium">#{id}</span> in{' '}
              <strong>{d.environmentName}</strong>.
            </p>
          </div>
          <FormField label="Reason" required>
            <Textarea rows={3} placeholder="Why is this rollback needed?" value={rollbackForm.reason}
              onChange={(e) => setRollbackForm({ ...rollbackForm, reason: e.target.value })} />
          </FormField>
          <FormField label="Notes (optional)">
            <Textarea rows={2} value={rollbackForm.notes}
              onChange={(e) => setRollbackForm({ ...rollbackForm, notes: e.target.value })} />
          </FormField>
          <div className="flex justify-end gap-3">
            <button className="btn-secondary" onClick={() => setShowRollback(false)}>Cancel</button>
            <button
              className="btn-danger"
              disabled={!rollbackForm.reason.trim() || rollbackMutation.isPending}
              onClick={() => rollbackMutation.mutate({
                deploymentId: Number(id),
                reason: rollbackForm.reason,
                notes: rollbackForm.notes || undefined,
                rollbackToDeploymentId: rollbackForm.rollbackToDeploymentId || undefined,
              })}
            >
              {rollbackMutation.isPending ? <Spinner size="sm" /> : <><RotateCcw size={13} /> Initiate Rollback</>}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
