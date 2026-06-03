import { Link } from 'react-router-dom'
import { Home, AlertCircle } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center p-4">
      <div className="text-center">
        <div className="w-16 h-16 rounded-2xl bg-surface-800 flex items-center justify-center mx-auto mb-6">
          <AlertCircle size={28} className="text-surface-500" />
        </div>
        <h1 className="text-5xl font-bold text-surface-200 mb-2 font-mono">404</h1>
        <p className="text-surface-400 mb-8">The page you're looking for doesn't exist.</p>
        <Link to="/dashboard" className="btn-primary">
          <Home size={16} /> Back to Dashboard
        </Link>
      </div>
    </div>
  )
}
