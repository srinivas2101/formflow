// pages/employee/Dashboard.jsx

import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { leaveAPI, feedbackAPI } from '../../services/api'
import Header from '../../components/common/Header'
import { StatCard, StatusBadge, Loader, Empty } from '../../components/common/index'

export default function EmployeeDashboard() {
  const { user } = useAuth()
  const [leaves,    setLeaves]   = useState([])
  const [feedbacks, setFeedbacks]= useState([])
  const [loading,   setLoading]  = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [l, f] = await Promise.all([
          leaveAPI.getAll({ employee_id: user.employee_id }),
          feedbackAPI.getAll({ employee_id: user.employee_id }),
        ])
        setLeaves(l.data)
        setFeedbacks(f.data)
      } catch {} finally { setLoading(false) }
    }
    load()
  }, [user])

  const byStatus = (arr, s) => arr.filter(x => x.status === s).length

  if (loading) return <><Header title="Dashboard" subtitle="Your activity overview" /><div className="content"><Loader /></div></>

  const allRequests = [...leaves, ...feedbacks]
  const stats = [
    { label: 'Total Requests',   value: allRequests.length,                  icon: '📋', color: 'blue'  },
    { label: 'Pending',          value: byStatus(leaves, 'Submitted') + byStatus(leaves, 'Under Review'), icon: '⏳', color: 'amber' },
    { label: 'Approved',         value: byStatus(leaves, 'Approved'),        icon: '✅', color: 'green' },
    { label: 'Rejected',         value: byStatus(leaves, 'Rejected'),        icon: '❌', color: 'red'   },
  ]

  return (
    <>
      <Header title={`Welcome, ${user.name} 👋`} subtitle="Your employee portal overview" />
      <div className="content">
        <div className="page">

          {/* Stats */}
          <div className="stat-grid">
            {stats.map(s => <StatCard key={s.label} {...s} />)}
          </div>

          {/* Quick Actions */}
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/employee/leave"    className="btn btn-primary">📅 &nbsp;Request Leave</Link>
            <Link to="/employee/feedback" className="btn btn-purple">💬 &nbsp;Submit Feedback</Link>
            <Link to="/employee/requests" className="btn btn-ghost">📋 &nbsp;View All Requests</Link>
          </div>

          {/* Recent Leave Requests */}
          <div className="panel">
            <div className="panel-hd">
              <h3>📅 Recent Leave Requests</h3>
              <Link to="/employee/requests" className="btn btn-ghost btn-sm">View all →</Link>
            </div>
            {leaves.length === 0
              ? <Empty title="No leave requests yet" message="Submit your first leave request." action={<Link to="/employee/leave" className="btn btn-primary btn-sm">+ New Request</Link>} />
              : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th>Leave Type</th><th>Start</th><th>End</th><th>Status</th><th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaves.slice(0, 5).map(l => (
                      <tr key={l.id}>
                        <td style={{ fontWeight: 600 }}>{l.leave_type}</td>
                        <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{l.start_date}</td>
                        <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{l.end_date}</td>
                        <td><StatusBadge status={l.status} /></td>
                        <td style={{ color: 'var(--muted)', fontSize: 12 }}>{l.manager_remarks || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            }
          </div>

          {/* Profile card */}
          <div className="panel" style={{ padding: '16px 20px' }}>
            <div className="panel-hd"><h3>👤 My Profile</h3></div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14 }}>
              {[
                { label: 'Name',       value: user.name },
                { label: 'Email',      value: user.email },
                { label: 'Employee ID',value: user.employee_id || '—' },
                { label: 'Department', value: user.department  || '—' },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--muted)', marginBottom: 3 }}>{label}</div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{value}</div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </>
  )
}
