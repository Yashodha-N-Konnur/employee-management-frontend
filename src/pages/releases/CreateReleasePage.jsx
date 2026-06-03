import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { releasesApi } from '../../api/index.js'
import { FormField, Textarea, Select, Spinner } from '../../components/ui/index.jsx'
import { ArrowLeft, GitBranch } from 'lucide-react'
import { extractError } from '../../utils/index.js'
import toast from 'react-hot-toast'

const RELEASE_TYPES = ['MAJOR', 'MINOR', 'PATCH', 'HOTFIX', 'EMERGENCY']

export default function CreateReleasePage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    releaseName: '', version: '', description: '', releaseType: 'MINOR',
    plannedDate: '', releaseNotes: '', gitTag: '', gitBranch: '',
    gitCommitHash: '', artifactPath: '', artifactVersion: '',
  })
  const [errors, setErrors] = useState({})

  const mutation = useMutation({
    mutationFn: (data) => releasesApi.create(data),
    onSuccess: (res) => {
      toast.success('Release created!')
      navigate(`/releases/${res.data.data.id}`)
    },
    onError: (e) => toast.error(extractError(e)),
  })

  function validate() {
    const e = {}
    if (!form.releaseName.trim()) e.releaseName = 'Release name is required'
    if (!form.version.trim()) e.version = 'Version is required'
    else if (!/^\d+\.\d+\.\d+(-[a-zA-Z0-9]+)?$/.test(form.version))
      e.version = 'Must follow semver (e.g. 1.0.0 or 1.0.0-SNAPSHOT)'
    if (!form.releaseType) e.releaseType = 'Release type is required'
    return e
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    const payload = { ...form, plannedDate: form.plannedDate || undefined }
    mutation.mutate(payload)
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/releases" className="btn-ghost btn-sm p-2"><ArrowLeft size={16} /></Link>
        <div>
          <h1 className="page-title flex items-center gap-2"><GitBranch size={18} className="text-brand-400" /> New Release</h1>
          <p className="page-subtitle">Create a new software release</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="card card-body space-y-4">
          <h3 className="text-xs font-medium text-surface-400 uppercase tracking-wider">Basic Info</h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Release Name" error={errors.releaseName} required>
              <input className={`input ${errors.releaseName ? 'input-error' : ''}`} placeholder="e.g. Q1 2025 Release"
                value={form.releaseName} onChange={(e) => set('releaseName', e.target.value)} />
            </FormField>
            <FormField label="Version" error={errors.version} required>
              <input className={`input font-mono ${errors.version ? 'input-error' : ''}`} placeholder="1.0.0"
                value={form.version} onChange={(e) => set('version', e.target.value)} />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Release Type" error={errors.releaseType} required>
              <Select value={form.releaseType} onChange={(e) => set('releaseType', e.target.value)}>
                {RELEASE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </Select>
            </FormField>
            <FormField label="Planned Date">
              <input className="input" type="datetime-local" value={form.plannedDate}
                onChange={(e) => set('plannedDate', e.target.value)} />
            </FormField>
          </div>
          <FormField label="Description">
            <Textarea rows={3} placeholder="Brief description of this release…"
              value={form.description} onChange={(e) => set('description', e.target.value)} />
          </FormField>
          <FormField label="Release Notes">
            <Textarea rows={5} placeholder="Changelog, features, bug fixes…"
              value={form.releaseNotes} onChange={(e) => set('releaseNotes', e.target.value)} />
          </FormField>
        </div>

        <div className="card card-body space-y-4">
          <h3 className="text-xs font-medium text-surface-400 uppercase tracking-wider flex items-center gap-1.5">
            <GitBranch size={12} /> Git / Artifact (Optional)
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Git Branch">
              <input className="input font-mono" placeholder="main" value={form.gitBranch}
                onChange={(e) => set('gitBranch', e.target.value)} />
            </FormField>
            <FormField label="Git Tag">
              <input className="input font-mono" placeholder="v1.0.0" value={form.gitTag}
                onChange={(e) => set('gitTag', e.target.value)} />
            </FormField>
          </div>
          <FormField label="Git Commit Hash">
            <input className="input font-mono" placeholder="abc1234def5678..." value={form.gitCommitHash}
              onChange={(e) => set('gitCommitHash', e.target.value)} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Artifact Version">
              <input className="input font-mono" placeholder="1.0.0-build.42" value={form.artifactVersion}
                onChange={(e) => set('artifactVersion', e.target.value)} />
            </FormField>
            <FormField label="Artifact Path">
              <input className="input font-mono" placeholder="/artifacts/app-1.0.0.jar" value={form.artifactPath}
                onChange={(e) => set('artifactPath', e.target.value)} />
            </FormField>
          </div>
        </div>

        <div className="flex items-center gap-3 justify-end">
          <Link to="/releases" className="btn-secondary">Cancel</Link>
          <button type="submit" className="btn-primary" disabled={mutation.isPending}>
            {mutation.isPending ? <Spinner size="sm" /> : 'Create Release'}
          </button>
        </div>
      </form>
    </div>
  )
}
