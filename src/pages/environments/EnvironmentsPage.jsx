import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { environmentsApi } from '../../api/index.js'
import { LoadingOverlay, EmptyState, Modal, FormField, Select, Textarea, Spinner, StatusDot } from '../../components/ui/index.jsx'
import { Globe, Plus, ToggleLeft, ExternalLink } from 'lucide-react'
import { envTypeBadge, formatDate, extractError } from '../../utils/index.js'
import { useAuth } from '../../context/AuthContext.jsx'
import toast from 'react-hot-toast'

const ENV_TYPES = ['DEVELOPMENT', 'QA', 'STAGING', 'PRODUCTION', 'DR']

export default function EnvironmentsPage() {
  const { isReleaseManager, isAdmin } = useAuth()
  const qc = useQueryClient()
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', envType: 'DEVELOPMENT', baseUrl: '' })
  const [errors, setErrors] = useState({})

  const { data, isLoading } = useQuery({
    queryKey: ['environments'],
    queryFn: () => environmentsApi.getAll({ page: 0, size: 50 }).then((r) => r.data.data),
  })

  const createMutation = useMutation({
    mutationFn: (d) => environmentsApi.create(d),
    onSuccess: () => {
      toast.success('Environment created')
      qc.invalidateQueries({ queryKey: ['environments'] })
      setShowCreate(false)
      setForm({ name: '', description: '', envType: 'DEVELOPMENT', baseUrl: '' })
    },
    onError: (e) => toast.error(extractError(e)),
  })

  const toggleMutation = useMutation({
    mutationFn: (id) => environmentsApi.toggleStatus(id),
    onSuccess: () => { toast.success('Status updated'); qc.invalidateQueries({ queryKey: ['environments'] }) },
    onError: (e) => toast.error(extractError(e)),
  })

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.envType) e.envType = 'Type is required'
    return e
  }

  function handleCreate(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    createMutation.mutate(form)
  }

  const envs = data?.content || []

  if (isLoading) return <LoadingOverlay />

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div>
          <h1 className="page-title">Environments</h1>
          <p className="page-subtitle">{envs.length} environments configured</p>
        </div>
        {isReleaseManager() && (
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            <Plus size={14} /> New Environment
          </button>
        )}
      </div>

      {envs.length === 0 ? (
        <EmptyState icon={Globe} title="No environments" message="Add your first deployment environment." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {envs.map((env) => (
            <div key={env.id} className={`card p-5 space-y-4 ${!env.isActive ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <StatusDot active={env.isActive} />
                  <h3 className="text-sm font-semibold text-surface-100">{env.name}</h3>
                </div>
                <span className={envTypeBadge(env.envType)}>{env.envType}</span>
              </div>
              {env.description && (
                <p className="text-xs text-surface-500 leading-relaxed">{env.description}</p>
              )}
              {env.baseUrl && (
                <a href={env.baseUrl} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300 truncate">
                  <ExternalLink size={11} />
                  {env.baseUrl}
                </a>
              )}
              <div className="flex items-center justify-between pt-2 border-t border-surface-700/50">
                <span className="text-xs text-surface-500">
                  {env.isActive ? 'Active' : 'Inactive'} · {formatDate(env.createdAt)}
                </span>
                {isAdmin() && (
                  <button
                    onClick={() => toggleMutation.mutate(env.id)}
                    disabled={toggleMutation.isPending}
                    className="btn-ghost btn-sm flex items-center gap-1.5 text-xs"
                  >
                    <ToggleLeft size={13} />
                    {env.isActive ? 'Disable' : 'Enable'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Environment" size="sm">
        <form onSubmit={handleCreate} className="space-y-4">
          <FormField label="Name" error={errors.name} required>
            <input className={`input ${errors.name ? 'input-error' : ''}`} placeholder="Production US-East"
              value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </FormField>
          <FormField label="Environment Type" error={errors.envType} required>
            <Select value={form.envType} onChange={(e) => setForm({ ...form, envType: e.target.value })}>
              {ENV_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </FormField>
          <FormField label="Base URL">
            <input className="input font-mono" placeholder="https://app.example.com"
              value={form.baseUrl} onChange={(e) => setForm({ ...form, baseUrl: e.target.value })} />
          </FormField>
          <FormField label="Description">
            <Textarea rows={2} value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={createMutation.isPending}>
              {createMutation.isPending ? <Spinner size="sm" /> : 'Create Environment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
