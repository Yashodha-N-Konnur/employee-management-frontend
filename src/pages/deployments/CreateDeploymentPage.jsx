import { useState } from 'react'
import { useNavigate, Link, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { deploymentsApi, releasesApi, environmentsApi } from '../../api/index.js'
import { FormField, Select, Textarea, Spinner } from '../../components/ui/index.jsx'
import { ArrowLeft, Rocket } from 'lucide-react'
import { extractError } from '../../utils/index.js'
import toast from 'react-hot-toast'

const DEPLOYMENT_TYPES = ['FULL', 'INCREMENTAL', 'HOTFIX', 'ROLLBACK']

export default function CreateDeploymentPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [form, setForm] = useState({
    releaseId: searchParams.get('releaseId') || '',
    environmentId: '',
    deploymentType: 'FULL',
    jenkinsBuildNumber: '',
    jenkinsBuildUrl: '',
    dockerImageTag: '',
    deploymentNotes: '',
  })
  const [errors, setErrors] = useState({})

  const { data: releasesData } = useQuery({
    queryKey: ['releases-list'],
    queryFn: () => releasesApi.getAll({ page: 0, size: 100 }).then((r) => r.data.data),
  })

  const { data: environments } = useQuery({
    queryKey: ['active-environments'],
    queryFn: () => environmentsApi.getActive().then((r) => r.data.data),
  })

  const mutation = useMutation({
    mutationFn: (data) => deploymentsApi.create(data),
    onSuccess: (res) => {
      toast.success('Deployment initiated!')
      navigate(`/deployments/${res.data.data.id}`)
    },
    onError: (e) => toast.error(extractError(e)),
  })

  function validate() {
    const e = {}
    if (!form.releaseId) e.releaseId = 'Release is required'
    if (!form.environmentId) e.environmentId = 'Environment is required'
    if (!form.deploymentType) e.deploymentType = 'Deployment type is required'
    return e
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    mutation.mutate({
      releaseId: Number(form.releaseId),
      environmentId: Number(form.environmentId),
      deploymentType: form.deploymentType,
      jenkinsBuildNumber: form.jenkinsBuildNumber || undefined,
      jenkinsBuildUrl: form.jenkinsBuildUrl || undefined,
      dockerImageTag: form.dockerImageTag || undefined,
      deploymentNotes: form.deploymentNotes || undefined,
    })
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/deployments" className="btn-ghost btn-sm p-2"><ArrowLeft size={16} /></Link>
        <div>
          <h1 className="page-title flex items-center gap-2"><Rocket size={18} className="text-brand-400" /> New Deployment</h1>
          <p className="page-subtitle">Initiate a new deployment</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="card card-body space-y-4">
          <h3 className="text-xs font-medium text-surface-400 uppercase tracking-wider">Target</h3>
          <FormField label="Release" error={errors.releaseId} required>
            <Select value={form.releaseId} onChange={(e) => set('releaseId', e.target.value)}
              className={errors.releaseId ? 'border-red-500' : ''}>
              <option value="">Select release…</option>
              {releasesData?.content?.map((r) => (
                <option key={r.id} value={r.id}>{r.releaseName} ({r.version})</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Environment" error={errors.environmentId} required>
            <Select value={form.environmentId} onChange={(e) => set('environmentId', e.target.value)}
              className={errors.environmentId ? 'border-red-500' : ''}>
              <option value="">Select environment…</option>
              {environments?.map((env) => (
                <option key={env.id} value={env.id}>{env.name} ({env.envType})</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Deployment Type" error={errors.deploymentType} required>
            <Select value={form.deploymentType} onChange={(e) => set('deploymentType', e.target.value)}>
              {DEPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </FormField>
        </div>

        <div className="card card-body space-y-4">
          <h3 className="text-xs font-medium text-surface-400 uppercase tracking-wider">Jenkins / Docker (Optional)</h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Jenkins Build #">
              <input className="input font-mono" placeholder="42" value={form.jenkinsBuildNumber}
                onChange={(e) => set('jenkinsBuildNumber', e.target.value)} />
            </FormField>
            <FormField label="Docker Image Tag">
              <input className="input font-mono" placeholder="myapp:1.0.0" value={form.dockerImageTag}
                onChange={(e) => set('dockerImageTag', e.target.value)} />
            </FormField>
          </div>
          <FormField label="Jenkins Build URL">
            <input className="input font-mono" placeholder="https://jenkins.example.com/job/myapp/42/"
              value={form.jenkinsBuildUrl} onChange={(e) => set('jenkinsBuildUrl', e.target.value)} />
          </FormField>
          <FormField label="Deployment Notes">
            <Textarea rows={3} placeholder="Any notes about this deployment…"
              value={form.deploymentNotes} onChange={(e) => set('deploymentNotes', e.target.value)} />
          </FormField>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link to="/deployments" className="btn-secondary">Cancel</Link>
          <button type="submit" className="btn-primary" disabled={mutation.isPending}>
            {mutation.isPending ? <Spinner size="sm" /> : <><Rocket size={14} /> Initiate Deployment</>}
          </button>
        </div>
      </form>
    </div>
  )
}
