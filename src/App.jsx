import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import ProtectedRoute from './routes/ProtectedRoute.jsx'
import AppLayout from './components/layout/AppLayout.jsx'
import LoginPage from './pages/auth/LoginPage.jsx'
import RegisterPage from './pages/auth/RegisterPage.jsx'
import DashboardPage from './pages/dashboard/DashboardPage.jsx'
import ReleasesPage from './pages/releases/ReleasesPage.jsx'
import ReleaseDetailPage from './pages/releases/ReleaseDetailPage.jsx'
import CreateReleasePage from './pages/releases/CreateReleasePage.jsx'
import DeploymentsPage from './pages/deployments/DeploymentsPage.jsx'
import DeploymentDetailPage from './pages/deployments/DeploymentDetailPage.jsx'
import CreateDeploymentPage from './pages/deployments/CreateDeploymentPage.jsx'
import EnvironmentsPage from './pages/environments/EnvironmentsPage.jsx'
import RollbacksPage from './pages/rollbacks/RollbacksPage.jsx'
import UsersPage from './pages/users/UsersPage.jsx'
import ProfilePage from './pages/users/ProfilePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/releases" element={<ReleasesPage />} />
            <Route path="/releases/new" element={<CreateReleasePage />} />
            <Route path="/releases/:id" element={<ReleaseDetailPage />} />
            <Route path="/deployments" element={<DeploymentsPage />} />
            <Route path="/deployments/new" element={<CreateDeploymentPage />} />
            <Route path="/deployments/:id" element={<DeploymentDetailPage />} />
            <Route path="/environments" element={<EnvironmentsPage />} />
            <Route path="/rollbacks" element={<RollbacksPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AuthProvider>
  )
}
