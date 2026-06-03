import { format, formatDistanceToNow, parseISO } from 'date-fns'
import clsx from 'clsx'

export { clsx as cx }

// ── Date helpers ──────────────────────────────────────────────────────────────
export function formatDate(dateStr) {
  if (!dateStr) return '—'
  try {
    return format(parseISO(dateStr), 'MMM d, yyyy')
  } catch {
    return dateStr
  }
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—'
  try {
    return format(parseISO(dateStr), 'MMM d, yyyy HH:mm')
  } catch {
    return dateStr
  }
}

export function timeAgo(dateStr) {
  if (!dateStr) return '—'
  try {
    return formatDistanceToNow(parseISO(dateStr), { addSuffix: true })
  } catch {
    return dateStr
  }
}

export function formatDuration(seconds) {
  if (!seconds) return '—'
  if (seconds < 60) return `${seconds}s`
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  if (m < 60) return `${m}m ${s}s`
  const h = Math.floor(m / 60)
  return `${h}h ${m % 60}m`
}

// ── Status badge helpers ──────────────────────────────────────────────────────
export function releaseStatusBadge(status) {
  const map = {
    DRAFT: 'badge-gray',
    PLANNED: 'badge-blue',
    IN_PROGRESS: 'badge-yellow',
    DEPLOYED: 'badge-green',
    FAILED: 'badge-red',
    ROLLED_BACK: 'badge-orange',
    CANCELLED: 'badge-gray',
  }
  return map[status] || 'badge-gray'
}

export function deploymentStatusBadge(status) {
  const map = {
    PENDING: 'badge-gray',
    IN_PROGRESS: 'badge-yellow',
    SUCCESS: 'badge-green',
    FAILED: 'badge-red',
    ROLLED_BACK: 'badge-orange',
    CANCELLED: 'badge-gray',
  }
  return map[status] || 'badge-gray'
}

export function rollbackStatusBadge(status) {
  const map = {
    INITIATED: 'badge-blue',
    IN_PROGRESS: 'badge-yellow',
    SUCCESS: 'badge-green',
    FAILED: 'badge-red',
  }
  return map[status] || 'badge-gray'
}

export function envTypeBadge(type) {
  const map = {
    DEVELOPMENT: 'badge-gray',
    QA: 'badge-blue',
    STAGING: 'badge-yellow',
    PRODUCTION: 'badge-red',
    DR: 'badge-purple',
  }
  return map[type] || 'badge-gray'
}

export function releaseTypeBadge(type) {
  const map = {
    MAJOR: 'badge-red',
    MINOR: 'badge-blue',
    PATCH: 'badge-green',
    HOTFIX: 'badge-orange',
    EMERGENCY: 'badge-red',
  }
  return map[type] || 'badge-gray'
}

// ── Role display ──────────────────────────────────────────────────────────────
export function formatRole(role) {
  return role
    .replace('ROLE_', '')
    .split('_')
    .map((w) => w[0] + w.slice(1).toLowerCase())
    .join(' ')
}

// ── Error message extraction ──────────────────────────────────────────────────
export function extractError(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    'An unexpected error occurred'
  )
}

// ── Pagination helpers ────────────────────────────────────────────────────────
export function buildPageParams(page = 0, size = 10, sortBy, sortDir) {
  return { page, size, ...(sortBy && { sortBy }), ...(sortDir && { sortDir }) }
}
