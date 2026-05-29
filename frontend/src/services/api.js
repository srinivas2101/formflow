// services/api.js
// Centralized Axios instance — all API calls go through here.
//
// Three-Tier Architecture:
//   This file is the Presentation Layer's bridge to the Backend (Business Logic Layer).
//
// Features:
//   - Base URL from VITE_API_URL env variable
//   - Automatic JWT token attachment (request interceptor)
//   - Global 401 handler — clears session and redirects to login

import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

// Single Axios instance shared across all API calls
const api = axios.create({ baseURL: BASE_URL, timeout: 10000 })

// ── Request Interceptor — Attach JWT token ───────────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ff_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Response Interceptor — Handle 401 globally ───────────────────────────────
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      // Token expired or invalid → clear session and redirect to login
      localStorage.removeItem('ff_token')
      localStorage.removeItem('ff_user')
      window.location.href = '/login'
    }
    const msg = err.response?.data?.detail || err.message || 'Something went wrong'
    return Promise.reject(new Error(msg))
  }
)

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  login:        (data) => api.post('/auth/login', data),
  register:     (data) => api.post('/auth/register', data),    // public — creates employee
  createUser:   (data) => api.post('/auth/users', data),       // admin only — any role
  me:           ()     => api.get('/auth/me'),
  getUsers:     ()     => api.get('/auth/users'),
  deleteUser:   (id)   => api.delete(`/auth/users/${id}`),
}

// ── Leave Requests ────────────────────────────────────────────────────────────
export const leaveAPI = {
  create:  (data)     => api.post('/leave-requests', data),
  getAll:  (params)   => api.get('/leave-requests', { params }),
  getById: (id)       => api.get(`/leave-requests/${id}`),
  update:  (id, data) => api.put(`/leave-requests/${id}`, data),
  remove:  (id)       => api.delete(`/leave-requests/${id}`),
}

// ── Feedback ──────────────────────────────────────────────────────────────────
export const feedbackAPI = {
  create:  (data)     => api.post('/feedback', data),
  getAll:  (params)   => api.get('/feedback', { params }),
  getById: (id)       => api.get(`/feedback/${id}`),
  update:  (id, data) => api.put(`/feedback/${id}`, data),
  remove:  (id)       => api.delete(`/feedback/${id}`),
}

// ── Client Registrations ──────────────────────────────────────────────────────
export const clientAPI = {
  create:  (data)     => api.post('/client-registrations', data),
  getAll:  (params)   => api.get('/client-registrations', { params }),
  getById: (id)       => api.get(`/client-registrations/${id}`),
  update:  (id, data) => api.put(`/client-registrations/${id}`, data),
  remove:  (id)       => api.delete(`/client-registrations/${id}`),
}

// ── Onboarding ────────────────────────────────────────────────────────────────
export const onboardingAPI = {
  create:  (data)     => api.post('/onboarding', data),
  getAll:  (params)   => api.get('/onboarding', { params }),
  getById: (id)       => api.get(`/onboarding/${id}`),
  update:  (id, data) => api.put(`/onboarding/${id}`, data),
  remove:  (id)       => api.delete(`/onboarding/${id}`),
}

// ── Analytics + Activity Logs ─────────────────────────────────────────────────
export const analyticsAPI = {
  get:     ()           => api.get('/analytics'),
  getLogs: (limit = 50) => api.get('/activity-logs', { params: { limit } }),
}

export default api
