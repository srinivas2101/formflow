// components/common/Sidebar.jsx — Shared sidebar with role-specific nav

import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const NAV = {
  employee: [
    { to: '/employee',          label: 'Dashboard',     icon: '📊' },
    { to: '/employee/leave',    label: 'Leave Request',  icon: '📅' },
    { to: '/employee/feedback', label: 'Submit Feedback',icon: '💬' },
    { to: '/employee/requests', label: 'My Requests',    icon: '📋' },
  ],
  manager: [
    { to: '/manager',             label: 'Dashboard',       icon: '📊' },
    { to: '/manager/leaves',      label: 'Leave Approvals', icon: '✅' },
    { to: '/manager/clients',     label: 'Client Reg.',     icon: '🏢' },
    { to: '/manager/onboarding',  label: 'Onboarding',      icon: '👤' },
    { to: '/manager/activity',    label: 'Team Activity',   icon: '📈' },
  ],
  admin: [
    { to: '/admin',             label: 'Dashboard',     icon: '📊' },
    { to: '/admin/users',       label: 'User Management',icon: '👥' },
    { to: '/admin/workflows',   label: 'Workflow Monitor',icon: '⚙️' },
    { to: '/admin/clients',     label: 'Client Approvals',icon: '🏢' },
    { to: '/admin/onboarding',  label: 'Onboarding',    icon: '🆕' },
    { to: '/admin/logs',        label: 'Activity Logs', icon: '📜' },
  ],
}

const ROLE_LABEL = { employee: 'Employee Portal', manager: 'Manager Portal', admin: 'Admin Portal' }

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const links = NAV[user?.role] || []
  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'U'

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <aside className="sidebar">
      <div className="sb-brand">
        <div className="sb-mark">FF</div>
        <div>
          <h2>FormFlow</h2>
          <p>{ROLE_LABEL[user?.role] || 'Portal'}</p>
        </div>
      </div>

      <div className="sb-section">Navigation</div>

      <nav className="sb-nav">
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === `/${user?.role}`}
            className={({ isActive }) => 'sb-link' + (isActive ? ' active' : '')}
          >
            <span className="sb-ico">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sb-footer">
        <div className="sb-user">
          <div className="sb-avatar">{initials}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="sb-uname" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
            <div className="sb-urole">{user?.role}</div>
          </div>
          <button className="sb-logout" onClick={handleLogout} title="Logout">⏻</button>
        </div>
      </div>
    </aside>
  )
}
