// routes/AppRoutes.jsx
// Centralized routing with role-based protection
//
// Route structure:
//   /login     — Public
//   /register  — Public (creates employee accounts)
//   /employee  — Protected: role = employee
//   /manager   — Protected: role = manager
//   /admin     — Protected: role = admin

import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Auth pages
import LoginPage    from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'

// Layouts
import EmployeeLayout from '../layouts/EmployeeLayout'
import ManagerLayout  from '../layouts/ManagerLayout'
import AdminLayout    from '../layouts/AdminLayout'

// Employee pages
import EmployeeDashboard from '../pages/employee/Dashboard'
import LeaveForm         from '../pages/employee/LeaveForm'
import FeedbackForm      from '../pages/employee/FeedbackForm'
import MyRequests        from '../pages/employee/MyRequests'

// Manager pages
import ManagerDashboard   from '../pages/manager/Dashboard'
import LeaveApproval      from '../pages/manager/LeaveApproval'
import ClientRegistration from '../pages/manager/ClientRegistration'
import OnboardingForm     from '../pages/manager/OnboardingForm'
import TeamActivity       from '../pages/manager/TeamActivity'

// Admin pages
import AdminDashboard     from '../pages/admin/Dashboard'
import UserManagement     from '../pages/admin/UserManagement'
import WorkflowMonitor    from '../pages/admin/WorkflowMonitor'
import ClientApproval     from '../pages/admin/ClientApproval'
import OnboardingApproval from '../pages/admin/OnboardingApproval'
import ActivityLogs       from '../pages/admin/ActivityLogs'


// ── Protected Route Guard ────────────────────────────────────────────────────
// Blocks unauthenticated users and wrong-role users from accessing pages.
const ProtectedRoute = ({ children, allowedRole }) => {
  const { user } = useAuth()

  // Not logged in → redirect to login
  if (!user) return <Navigate to="/login" replace />

  // Wrong role → redirect to own dashboard
  if (user.role !== allowedRole) return <Navigate to={`/${user.role}`} replace />

  return children
}


// ── App Routes ───────────────────────────────────────────────────────────────
export default function AppRoutes() {
  const { user } = useAuth()

  return (
    <Routes>

      {/* ── Public Routes ── */}
      <Route
        path="/login"
        element={user ? <Navigate to={`/${user.role}`} replace /> : <LoginPage />}
      />
      <Route
        path="/register"
        element={user ? <Navigate to={`/${user.role}`} replace /> : <RegisterPage />}
      />

      {/* ── Employee Portal ── */}
      <Route
        path="/employee"
        element={
          <ProtectedRoute allowedRole="employee">
            <EmployeeLayout />
          </ProtectedRoute>
        }
      >
        <Route index           element={<EmployeeDashboard />} />
        <Route path="leave"    element={<LeaveForm />} />
        <Route path="feedback" element={<FeedbackForm />} />
        <Route path="requests" element={<MyRequests />} />
      </Route>

      {/* ── Manager Portal ── */}
      <Route
        path="/manager"
        element={
          <ProtectedRoute allowedRole="manager">
            <ManagerLayout />
          </ProtectedRoute>
        }
      >
        <Route index             element={<ManagerDashboard />} />
        <Route path="leaves"     element={<LeaveApproval />} />
        <Route path="clients"    element={<ClientRegistration />} />
        <Route path="onboarding" element={<OnboardingForm />} />
        <Route path="activity"   element={<TeamActivity />} />
      </Route>

      {/* ── Admin Portal ── */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index               element={<AdminDashboard />} />
        <Route path="users"        element={<UserManagement />} />
        <Route path="workflows"    element={<WorkflowMonitor />} />
        <Route path="clients"      element={<ClientApproval />} />
        <Route path="onboarding"   element={<OnboardingApproval />} />
        <Route path="logs"         element={<ActivityLogs />} />
      </Route>

      {/* ── Default ── */}
      <Route
        path="/"
        element={user ? <Navigate to={`/${user.role}`} replace /> : <Navigate to="/login" replace />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  )
}
