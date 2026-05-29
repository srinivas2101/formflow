// pages/manager/Dashboard.jsx

import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { leaveAPI, clientAPI, onboardingAPI } from '../../services/api'
import Header from '../../components/common/Header'
import { StatCard, StatusBadge, Loader, Empty } from '../../components/common/index'

export default function ManagerDashboard() {
  const { user } = useAuth()
  const [leaves,     setLeaves]     = useState([])
  const [clients,    setClients]    = useState([])
  const [onboarding, setOnboarding] = useState([])
  const [loading,    setLoading]    = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [l, c, o] = await Promise.all([
          leaveAPI.getAll(),
          clientAPI.getAll(),
          onboardingAPI.getAll(),
        ])
        setLeaves(l.data); setClients(c.data); setOnboarding(o.data)
      } catch {} finally { setLoading(false) }
    }
    load()
  }, [])

  if (loading) return <><Header title="Manager Dashboard" /><div className="content"><Loader /></div></>

  const pending  = leaves.filter(l => l.status === 'Submitted').length
  const reviewed = leaves.filter(l => l.status === 'Under Review').length

  return (
    <>
      <Header title={`Manager Portal – ${user.name}`} subtitle="Team workflow overview" />
      <div className="content">
        <div className="page">

          {/* Stats */}
          <div className="stat-grid">
            <StatCard label="Pending Leave Requests" value={pending}          icon="⏳" color="amber" sub="Awaiting your review" />
            <StatCard label="Under Review"           value={reviewed}         icon="🔍" color="purple" />
            <StatCard label="Client Registrations"   value={clients.length}   icon="🏢" color="blue" />
            <StatCard label="Onboarding Records"     value={onboarding.length}icon="👤" color="green" />
          </div>

          {/* Quick Actions */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/manager/leaves"     className="btn btn-primary">✅ Review Leaves</Link>
            <Link to="/manager/clients"    className="btn btn-blue" style={{ background: 'linear-gradient(150deg,#0ea5e9,#0284c7)', color: '#fff', border: '1.5px solid #0284c7', borderRadius: 10, padding: '8px 14px', fontWeight: 600, fontSize: 13, display: 'inline-flex', gap: 6 }}>🏢 Client Reg.</Link>
            <Link to="/manager/onboarding" className="btn btn-success">👤 New Onboarding</Link>
            <Link to="/manager/activity"   className="btn btn-ghost">📈 Team Activity</Link>
          </div>

          {/* Pending Leave Requests */}
          <div className="panel">
            <div className="panel-hd">
              <h3>⏳ Pending Leave Requests</h3>
              <Link to="/manager/leaves" className="btn btn-ghost btn-sm">Manage →</Link>
            </div>
            {leaves.filter(l => l.status === 'Submitted').length === 0
              ? <Empty title="No pending requests" message="All leave requests have been reviewed." />
              : (
                <table>
                  <thead><tr><th>Employee</th><th>Leave Type</th><th>From</th><th>To</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {leaves.filter(l => l.status === 'Submitted').slice(0, 5).map(l => (
                      <tr key={l.id}>
                        <td><div style={{ fontWeight: 600 }}>{l.employee_name}</div><div style={{ fontSize: 11, color: 'var(--muted)' }}>{l.department}</div></td>
                        <td style={{ fontWeight: 500 }}>{l.leave_type}</td>
                        <td className="mono" style={{ fontSize: 12 }}>{l.start_date}</td>
                        <td className="mono" style={{ fontSize: 12 }}>{l.end_date}</td>
                        <td><StatusBadge status={l.status} /></td>
                        <td><Link to="/manager/leaves" className="btn btn-xs btn-primary">Review</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            }
          </div>

          {/* Recent Clients */}
          <div className="panel">
            <div className="panel-hd">
              <h3>🏢 Recent Client Registrations</h3>
              <Link to="/manager/clients" className="btn btn-ghost btn-sm">View all →</Link>
            </div>
            {clients.length === 0
              ? <Empty title="No client registrations" action={<Link to="/manager/clients" className="btn btn-primary btn-sm">+ Add Client</Link>} />
              : (
                <table>
                  <thead><tr><th>Company</th><th>Project Type</th><th>Priority</th><th>Status</th></tr></thead>
                  <tbody>
                    {clients.slice(0, 4).map(c => (
                      <tr key={c.id}>
                        <td><div style={{ fontWeight: 600 }}>{c.company_name}</div><div style={{ fontSize: 11, color: 'var(--muted)' }}>{c.client_name}</div></td>
                        <td style={{ fontWeight: 500 }}>{c.project_type}</td>
                        <td><span className={`badge ${c.priority === 'High' ? 'rejected' : c.priority === 'Medium' ? 'review' : 'submitted'}`}>{c.priority}</span></td>
                        <td><StatusBadge status={c.approval_status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            }
          </div>

        </div>
      </div>
    </>
  )
}
