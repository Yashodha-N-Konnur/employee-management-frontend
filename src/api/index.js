import apiClient from './client.js'

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (data) => apiClient.post('/auth/login', data),
  register: (data) => apiClient.post('/auth/register', data),
  refreshToken: (refreshToken) =>
    apiClient.post('/auth/refresh-token', { refreshToken }),
  logout: () => apiClient.post('/auth/logout'),
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const dashboardApi = {
  getStats: () => apiClient.get('/dashboard/stats'),
}

// ── Releases ──────────────────────────────────────────────────────────────────
export const releasesApi = {
  getAll: (params) => apiClient.get('/releases', { params }),
  getById: (id) => apiClient.get(`/releases/${id}`),
  getByVersion: (version) => apiClient.get(`/releases/version/${version}`),
  getByStatus: (status, params) =>
    apiClient.get(`/releases/status/${status}`, { params }),
  search: (query, params) =>
    apiClient.get('/releases/search', { params: { query, ...params } }),
  create: (data) => apiClient.post('/releases', data),
  update: (id, data) => apiClient.put(`/releases/${id}`, data),
  updateStatus: (id, status) =>
    apiClient.patch(`/releases/${id}/status`, { status }),
  delete: (id) => apiClient.delete(`/releases/${id}`),
}

// ── Deployments ───────────────────────────────────────────────────────────────
export const deploymentsApi = {
  getAll: (params) => apiClient.get('/deployments', { params }),
  getById: (id) => apiClient.get(`/deployments/${id}`),
  getByRelease: (releaseId, params) =>
    apiClient.get(`/deployments/release/${releaseId}`, { params }),
  getByEnvironment: (envId, params) =>
    apiClient.get(`/deployments/environment/${envId}`, { params }),
  getByStatus: (status, params) =>
    apiClient.get(`/deployments/status/${status}`, { params }),
  create: (data) => apiClient.post('/deployments', data),
  updateStatus: (id, status, errorMessage) =>
    apiClient.patch(`/deployments/${id}/status`, { status, errorMessage }),
}

// ── Environments ──────────────────────────────────────────────────────────────
export const environmentsApi = {
  getAll: (params) => apiClient.get('/environments', { params }),
  getActive: () => apiClient.get('/environments/active'),
  getById: (id) => apiClient.get(`/environments/${id}`),
  create: (data) => apiClient.post('/environments', data),
  toggleStatus: (id) => apiClient.patch(`/environments/${id}/toggle-status`),
}

// ── Rollbacks ─────────────────────────────────────────────────────────────────
export const rollbacksApi = {
  getAll: (params) => apiClient.get('/rollbacks', { params }),
  getById: (id) => apiClient.get(`/rollbacks/${id}`),
  getByDeployment: (deploymentId, params) =>
    apiClient.get(`/rollbacks/deployment/${deploymentId}`, { params }),
  initiate: (data) => apiClient.post('/rollbacks', data),
  complete: (id, success, errorMessage) =>
    apiClient.patch(`/rollbacks/${id}/complete`, { success, errorMessage }),
}

// ── Users ─────────────────────────────────────────────────────────────────────
export const usersApi = {
  getAll: (params) => apiClient.get('/users', { params }),
  getById: (id) => apiClient.get(`/users/${id}`),
  getMe: () => apiClient.get('/users/me'),
  search: (query, params) =>
    apiClient.get('/users/search', { params: { query, ...params } }),
  toggleStatus: (id) => apiClient.patch(`/users/${id}/toggle-status`),
}
