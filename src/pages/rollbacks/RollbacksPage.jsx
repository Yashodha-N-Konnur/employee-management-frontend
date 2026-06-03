import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { rollbacksApi } from '../../api/index.js'
import { Pagination, EmptyState, SkeletonTable, Modal, FormField, Textarea, Spinner } from '../../components/ui/index.jsx'
import { RotateCcw, CheckCircle, XCircle } from 'lucide-react'
import { rollbackStatusBadge, formatDateTime, formatDuration, timeAgo, extractError } from '../../utils/index.js'
import { useAuth } from '../../context/AuthContext.jsx'
import toast from 'react-hot-toast'

export default function RollbacksPage() {
  const { isReleaseManager } = useAuth()
  const qc = useQueryClient()
  const [page, setPage] = useState(0)
  const [completeModal, setCompleteModal] = useState(null) // { id, success }
  const [errorMsg, setErrorMsg] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['rollbacks', page],
    queryFn: () => rollbacksApi.getAll({ page, size: 10 }).then((r) => r.data.data),
    keepPreviousData: true,
  })

  const completeMutation = useMutation({
    mutationFn: ({ id, success, errorMessage }) =>
      rollbacksApi.complete(id, success, errorMessage || undefined),
    onSuccess: () => {
      toast.success('Rollback updated')
      qc.invalidateQueries({ queryKey: ['rollbacks'] })
      setCompleteModal(null)
      setErrorMsg('')
    },
    onError: (e) => toast.error(extractError(e)),
  })

  const rollbacks = data?.content || []

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div>
          <h1 className="page-title">Rollbacks</h1>
          <p className="page-subtitle">{data?.totalElements ?? 0} total rollbacks</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Deployment</th>
                <th>Reason</th>
                <th>Initiated By</th>
                <th>Status</th>
                <th>Duration</th>
                <th>Started</th>
                {isReleaseManager() && <th></th>}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8}><SkeletonTable rows={5} /></td></tr>
              ) : rollbacks.length === 0 ? (
                <tr><td colSpan={8}><EmptyState icon={RotateCcw} title="No rollbacks found" /></td></tr>
              ) : rollbacks.map((rb) => (
                <tr key={rb.id}>
                  <td className="font-mono text-xs text-surface-400">#{rb.id}</td>
                  <td className="font-mono text-xs text-brand-300">#{rb.deploymentId}</td>
                  <td className="max-w-xs">
                    <p className="text-sm text-surface-200 truncate">{rb.reason}</p>
                    {rb.notes && <p className="text-xs text-surface-500 truncate">{rb.notes}</p>}
                  </td>
                  <td className="text-surface-300 text-sm">{rb.initiatedByUsername}</td>
                  <td><span className={rollbackStatusBadge(rb.status)}>{rb.status}</span></td>
                  <td className="text-surface-400 text-xs font-mono">{formatDuration(rb.durationSeconds)}</td>
                  <td className="text-surface-500 text-xs">{timeAgo(rb.createdAt)}</td>
                  {isReleaseManager() && (
                    <td>
                      {['INITIATED', 'IN_PROGRESS'].includes(rb.status) && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setCompleteModal({ id: rb.id, success: true })}
                            className="btn-ghost btn-sm p-1.5 text-emerald-400 hover:text-emerald-300"
                            title="Mark Success"
                          >
                            <CheckCircle size={14} />
                          </button>
                          <button
                            onClick={() => setCompleteModal({ id: rb.id, success: false })}
                            className="btn-ghost btn-sm p-1.5 text-red-400 hover:text-red-300"
                            title="Mark Failed"
                          >
                            <XCircle size={14} />
                          </button>
                        </div>
                      )}
                    </td>
                  )}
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

      <Modal
        open={!!completeModal}
        onClose={() => { setCompleteModal(null); setErrorMsg('') }}
        title={`Mark Rollback as ${completeModal?.success ? 'Success' : 'Failed'}`}
        size="sm"
      >
        <div className="space-y-4">
          {!completeModal?.success && (
            <FormField label="Error Message">
              <Textarea rows={3} placeholder="Describe what went wrong…"
                value={errorMsg} onChange={(e) => setErrorMsg(e.target.value)} />
            </FormField>
          )}
          <p className="text-sm text-surface-400">
            Are you sure you want to mark rollback <span className="font-mono text-surface-200">#{completeModal?.id}</span> as{' '}
            <strong className={completeModal?.success ? 'text-emerald-400' : 'text-red-400'}>
              {completeModal?.success ? 'successful' : 'failed'}
            </strong>?
          </p>
          <div className="flex justify-end gap-3">
            <button className="btn-secondary" onClick={() => { setCompleteModal(null); setErrorMsg('') }}>Cancel</button>
            <button
              className={completeModal?.success ? 'btn btn-primary' : 'btn btn-danger'}
              disabled={completeMutation.isPending}
              onClick={() => completeMutation.mutate({
                id: completeModal.id,
                success: completeModal.success,
                errorMessage: errorMsg,
              })}
            >
              {completeMutation.isPending ? <Spinner size="sm" /> : 'Confirm'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
