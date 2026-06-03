import { cx } from '../../utils/index.js'
import { ChevronLeft, ChevronRight, AlertTriangle, X, Inbox } from 'lucide-react'

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ size = 'md', className }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' }
  return (
    <div
      className={cx(
        'border-2 border-surface-700 border-t-brand-500 rounded-full animate-spin',
        sizes[size] || sizes.md,
        className
      )}
    />
  )
}

// ── Loading overlay ───────────────────────────────────────────────────────────
export function LoadingOverlay() {
  return (
    <div className="flex items-center justify-center py-20">
      <Spinner size="lg" />
    </div>
  )
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
export function Skeleton({ className }) {
  return <div className={cx('skeleton', className)} />
}

export function SkeletonCard() {
  return (
    <div className="card p-5 space-y-3">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  )
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div className="space-y-2 p-4">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  )
}

// ── Pagination ────────────────────────────────────────────────────────────────
export function Pagination({ page, totalPages, onPageChange, totalElements, size }) {
  if (totalPages <= 1) return null
  const start = page * size + 1
  const end = Math.min((page + 1) * size, totalElements)

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-surface-700/50">
      <p className="text-xs text-surface-500">
        Showing {start}–{end} of {totalElements}
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 0}
          className="btn btn-ghost btn-sm p-1.5 disabled:opacity-30"
        >
          <ChevronLeft size={14} />
        </button>
        {Array.from({ length: Math.min(totalPages, 7) }).map((_, i) => {
          const pageNum = i
          if (totalPages > 7) {
            if (i === 5) return <span key="ellipsis" className="px-2 text-surface-500 text-xs">…</span>
            if (i === 6) {
              return (
                <button key="last" onClick={() => onPageChange(totalPages - 1)}
                  className={cx('btn btn-sm min-w-[32px]', page === totalPages - 1 ? 'btn-primary' : 'btn-ghost')}>
                  {totalPages}
                </button>
              )
            }
          }
          return (
            <button
              key={pageNum}
              onClick={() => onPageChange(pageNum)}
              className={cx('btn btn-sm min-w-[32px]', page === pageNum ? 'btn-primary' : 'btn-ghost')}
            >
              {pageNum + 1}
            </button>
          )
        })}
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages - 1}
          className="btn btn-ghost btn-sm p-1.5 disabled:opacity-30"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon = Inbox, title = 'No data', message, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-12 h-12 rounded-xl bg-surface-800 flex items-center justify-center mb-4">
        <Icon size={22} className="text-surface-500" />
      </div>
      <h3 className="text-sm font-medium text-surface-300 mb-1">{title}</h3>
      {message && <p className="text-xs text-surface-500 max-w-xs">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

// ── Modal ─────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, size = 'md' }) {
  if (!open) return null
  const widths = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className={cx('relative bg-surface-900 border border-surface-700 rounded-xl shadow-2xl w-full animate-slide-in', widths[size])}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-700/50">
          <h2 className="text-base font-semibold text-surface-50">{title}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-surface-500 hover:text-surface-200 hover:bg-surface-800 transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

// ── Confirm dialog ────────────────────────────────────────────────────────────
export function ConfirmDialog({ open, onClose, onConfirm, title, message, danger = false, loading = false }) {
  if (!open) return null
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="flex gap-3 mb-5">
        {danger && (
          <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center shrink-0">
            <AlertTriangle size={18} className="text-red-400" />
          </div>
        )}
        <p className="text-sm text-surface-300 mt-1">{message}</p>
      </div>
      <div className="flex justify-end gap-3">
        <button onClick={onClose} className="btn-secondary" disabled={loading}>Cancel</button>
        <button
          onClick={onConfirm}
          className={cx('btn', danger ? 'btn-danger' : 'btn-primary')}
          disabled={loading}
        >
          {loading ? <Spinner size="sm" /> : 'Confirm'}
        </button>
      </div>
    </Modal>
  )
}

// ── Select ────────────────────────────────────────────────────────────────────
export function Select({ className, children, ...props }) {
  return (
    <select
      className={cx(
        'w-full px-3 py-2.5 text-sm bg-surface-800 border border-surface-600 rounded-lg text-surface-100 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-150',
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
}

// ── Textarea ──────────────────────────────────────────────────────────────────
export function Textarea({ className, ...props }) {
  return (
    <textarea
      className={cx(
        'w-full px-3 py-2.5 text-sm bg-surface-800 border border-surface-600 rounded-lg text-surface-100 placeholder-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all resize-none',
        className
      )}
      {...props}
    />
  )
}

// ── FormField ─────────────────────────────────────────────────────────────────
export function FormField({ label, error, required, children }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="label">
          {label}
          {required && <span className="text-red-400 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  )
}

// ── StatusDot ─────────────────────────────────────────────────────────────────
export function StatusDot({ active }) {
  return (
    <span className={cx(
      'inline-block w-2 h-2 rounded-full',
      active ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]' : 'bg-surface-600'
    )} />
  )
}
