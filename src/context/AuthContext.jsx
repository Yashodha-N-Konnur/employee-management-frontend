import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authApi } from '../api/index.js'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(false)

  const isAuthenticated = !!user && !!localStorage.getItem('accessToken')

  const hasRole = useCallback(
    (...roles) => {
      if (!user?.roles) return false
      return roles.some((r) => user.roles.includes(r))
    },
    [user]
  )

  const isAdmin = useCallback(() => hasRole('ROLE_ADMIN'), [hasRole])
  const isReleaseManager = useCallback(
    () => hasRole('ROLE_RELEASE_MANAGER', 'ROLE_ADMIN'),
    [hasRole]
  )
  const isDeveloper = useCallback(
    () => hasRole('ROLE_DEVELOPER', 'ROLE_RELEASE_MANAGER', 'ROLE_ADMIN'),
    [hasRole]
  )

  const login = useCallback(async (credentials) => {
    setLoading(true)
    try {
      const { data } = await authApi.login(credentials)
      const auth = data.data
      localStorage.setItem('accessToken', auth.accessToken)
      localStorage.setItem('refreshToken', auth.refreshToken)
      const userData = {
        id: auth.userId,
        username: auth.username,
        email: auth.email,
        fullName: auth.fullName,
        roles: auth.roles,
      }
      localStorage.setItem('user', JSON.stringify(userData))
      setUser(userData)
      toast.success(`Welcome back, ${auth.fullName || auth.username}!`)
      return { success: true }
    } catch (error) {
      const msg =
        error.response?.data?.message || 'Login failed. Please check your credentials.'
      toast.error(msg)
      return { success: false, error: msg }
    } finally {
      setLoading(false)
    }
  }, [])

  const register = useCallback(async (formData) => {
    setLoading(true)
    try {
      const { data } = await authApi.register(formData)
      const auth = data.data
      localStorage.setItem('accessToken', auth.accessToken)
      localStorage.setItem('refreshToken', auth.refreshToken)
      const userData = {
        id: auth.userId,
        username: auth.username,
        email: auth.email,
        fullName: auth.fullName,
        roles: auth.roles,
      }
      localStorage.setItem('user', JSON.stringify(userData))
      setUser(userData)
      toast.success('Account created successfully!')
      return { success: true }
    } catch (error) {
      const msg =
        error.response?.data?.message || 'Registration failed. Please try again.'
      toast.error(msg)
      return { success: false, error: msg }
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // silent – still clear local state
    }
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    setUser(null)
    toast.success('Logged out successfully')
  }, [])

  return (
    <AuthContext.Provider
      value={{ user, loading, isAuthenticated, login, register, logout, hasRole, isAdmin, isReleaseManager, isDeveloper }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
