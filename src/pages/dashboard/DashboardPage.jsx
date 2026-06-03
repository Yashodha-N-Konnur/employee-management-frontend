import { useQuery } from '@tanstack/react-query'
import { dashboardApi, deploymentsApi, releasesApi } from '../../api/index.js'
import { SkeletonCard, EmptyState } from '../../components/ui/index.jsx'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { Rocket, GitBranch, RotateCcw, Globe, Users, TrendingUp, CheckCircle, XCircle, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { releaseStatusBadge, deploymentStatusBadge, formatDateTime, timeAgo } from '../../utils/index.js'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

function StatCard({ label, value, icon: Icon, color, sub }) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-surface-500 uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-bold text-surface-50 mt-1">{value ?? '—'}</p>
          {sub && <p className="text-xs text-surface-500 mt-1">{sub}</p>}
        </div>
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
          <Icon size={16} className="text-white" />
        </div>
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-xs">
      <p className="text-surface-400 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.fill || p.color }}>
          {p.name}: <span className="text-surface-100 font-medium">{p.value}</span>
        </p>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => dashboardApi.getStats().then((r) => r.data.data),
  })

  const { data: deploymentsData } = useQuery({
    queryKey: ['recent-deployments'],
    queryFn: () => deploymentsApi.getAll({ page: 0, size: 5 }).then((r) => r.data.data),
  })

  const { data: releasesData } = useQuery({
    queryKey: ['recent-releases'],
    queryFn: () => releasesApi.getAll({ page: 0, size: 5 }).then((r) => r.data.data),
  })

  const s = statsData

  const deploymentPie = s
    ? [
        { name: 'Success', value: Number(s.successfulDeployments) },
        { name: 'Failed', value: Number(s.failedDeployments) },
        { name: 'Pending', value: Number(s.pendingDeployments) },
        { name: 'Other', value: Math.max(0, Number(s.totalDeployments) - Number(s.successfulDeployments) - Number(s.failedDeployments) - Number(s.pendingDeployments)) },
      ].filter((d) => d.value > 0)
    : []

  const releaseBar = s
    ? [
        { name: 'Draft', count: Number(s.draftReleases) },
        { name: 'Planned', count: Number(s.plannedReleases) },
        { name: 'Deployed', count: Number(s.deployedReleases) },
        { name: 'Failed', count: Number(s.failedReleases) },
      ]
    : []

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Deployment & release overview</p>
        </div>
        <Link to="/deployments/new" className="btn-primary">
          <Rocket size={14} /> New Deployment
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsLoading ? (
          Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard label="Total Releases" value={s?.totalReleases} icon={GitBranch} color="bg-brand-600" sub={`${s?.deployedReleases} deployed`} />
            <StatCard label="Total Deployments" value={s?.totalDeployments} icon={Rocket} color="bg-emerald-600" sub={`Last 30d: ${s?.deploymentsLast30Days}`} />
            <StatCard label="Rollbacks" value={s?.totalRollbacks} icon={RotateCcw} color="bg-amber-600" sub={`${s?.successfulRollbacks} successful`} />
            <StatCard label="Environments" value={s?.totalEnvironments} icon={Globe} color="bg-purple-600" sub={`${s?.activeEnvironments} active`} />
            <StatCard label="Successful Deploys" value={s?.successfulDeployments} icon={CheckCircle} color="bg-emerald-700" />
            <StatCard label="Failed Deploys" value={s?.failedDeployments} icon={XCircle} color="bg-red-700" />
            <StatCard label="Pending Deploys" value={s?.pendingDeployments} icon={Clock} color="bg-amber-700" />
            <StatCard label="Total Users" value={s?.totalUsers} icon={Users} color="bg-surface-600" />
          </>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <div className="card-header flex items-center gap-2">
            <TrendingUp size={15} className="text-brand-400" />
            <h3 className="text-sm font-semibold text-surface-200">Releases by Status</h3>
          </div>
          <div className="p-4 h-56">
            {statsLoading ? (
              <div className="skeleton h-full w-full rounded-lg" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={releaseBar} barSize={28}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                  <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Count" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header flex items-center gap-2">
            <Rocket size={15} className="text-emerald-400" />
            <h3 className="text-sm font-semibold text-surface-200">Deployment Distribution</h3>
          </div>
          <div className="p-4 h-56">
            {statsLoading ? (
              <div className="skeleton h-full w-full rounded-lg" />
            ) : deploymentPie.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={deploymentPie} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                    {deploymentPie.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 11 }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="No deployment data" />
            )}
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent deployments */}
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h3 className="text-sm font-semibold text-surface-200">Recent Deployments</h3>
            <Link to="/deployments" className="text-xs text-brand-400 hover:text-brand-300">View all →</Link>
          </div>
          <div className="divide-y divide-surface-800/50">
            {deploymentsData?.content?.length ? (
              deploymentsData.content.map((d) => (
                <Link key={d.id} to={`/deployments/${d.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-surface-800/30 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-surface-800 flex items-center justify-center shrink-0">
                    <Rocket size={14} className="text-surface-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-surface-200 truncate">{d.releaseName} → {d.environmentName}</p>
                    <p className="text-xs text-surface-500">{timeAgo(d.createdAt)}</p>
                  </div>
                  <span className={deploymentStatusBadge(d.status)}>{d.status}</span>
                </Link>
              ))
            ) : (
              <EmptyState title="No deployments yet" />
            )}
          </div>
        </div>

        {/* Recent releases */}
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h3 className="text-sm font-semibold text-surface-200">Recent Releases</h3>
            <Link to="/releases" className="text-xs text-brand-400 hover:text-brand-300">View all →</Link>
          </div>
          <div className="divide-y divide-surface-800/50">
            {releasesData?.content?.length ? (
              releasesData.content.map((r) => (
                <Link key={r.id} to={`/releases/${r.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-surface-800/30 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-surface-800 flex items-center justify-center shrink-0">
                    <GitBranch size={14} className="text-surface-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-surface-200 truncate">{r.releaseName}</p>
                    <p className="text-xs text-surface-500 font-mono">{r.version} · {timeAgo(r.createdAt)}</p>
                  </div>
                  <span className={releaseStatusBadge(r.status)}>{r.status}</span>
                </Link>
              ))
            ) : (
              <EmptyState title="No releases yet" />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
