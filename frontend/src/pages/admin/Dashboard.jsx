// pages/admin/Dashboard.jsx

import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { analyticsAPI, leaveAPI } from '../../services/api'
import Header from '../../components/common/Header'
import { StatCard, Loader } from '../../components/common/index'

const COLORS = ['#2563eb', '#d97706', '#059669', '#dc2626', '#7c3aed']

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null)
  const [logs,      setLogs]      = useState([])
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    Promise.all([analyticsAPI.get(), analyticsAPI.getLogs(8)])
      .then(([a, l]) => { setAnalytics(a.data); setLogs(l.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <><Header title="Admin Dashboard" /><div className="content"><Loader /></div></>

  const a = analytics || {}

  const barData = [
    { name: 'Leave',      Total: a.leave?.total || 0,    Approved: a.leave?.approved || 0,  Rejected: a.leave?.rejected || 0 },
    { name: 'Clients',    Total: a.clients?.total || 0,  Approved: a.clients?.approved || 0, Pending: a.clients?.pending || 0 },
    { name: 'Onboarding', Total: a.onboarding?.total || 0, Completed: a.onboarding?.completed || 0 },
    { name: 'Feedback',   Total: a.feedback?.total || 0 },
  ]

  const pieData = [
    { name: 'Leave',      value: a.leave?.total || 0 },
    { name: 'Clients',    value: a.clients?.total || 0 },
    { name: 'Onboarding', value: a.onboarding?.total || 0 },
    { name: 'Feedback',   value: a.feedback?.total || 0 },
  ].filter(d => d.value > 0)

  const roleColor = { employee: 'var(--blue)', manager: 'var(--purple)', admin: 'var(--amber)' }

  return (
    <>
      <Header title="Admin Dashboard" subtitle="System-wide workflow analytics and monitoring" />
      <div className="content">
        <div className="page">

          {/* Stats */}
          <div className="stat-grid">
            <StatCard label="Total Forms"       value={a.total_forms || 0}           icon="📋" color="blue"   />
            <StatCard label="Leave Requests"    value={a.leave?.total || 0}          icon="📅" color="amber"  sub={`${a.leave?.pending || 0} pending`} />
            <StatCard label="Client Regs."      value={a.clients?.total || 0}        icon="🏢" color="purple" sub={`${a.clients?.pending || 0} pending`} />
            <StatCard label="Onboarding"        value={a.onboarding?.total || 0}     icon="👤" color="green"  sub={`${a.onboarding?.completed || 0} completed`} />
            <StatCard label="Feedback Forms"    value={a.feedback?.total || 0}       icon="💬" color="blue"   />
            <StatCard label="Approved Leaves"   value={a.leave?.approved || 0}       icon="✅" color="green"  />
          </div>

          {/* Quick Actions */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/admin/users"      className="btn btn-primary">👥 User Management</Link>
            <Link to="/admin/clients"    className="btn btn-success">🏢 Client Approvals</Link>
            <Link to="/admin/onboarding" className="btn btn-warning">👤 Onboarding</Link>
            <Link to="/admin/logs"       className="btn btn-ghost">📜 Activity Logs</Link>
          </div>

          {/* Charts Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

            {/* Bar Chart */}
            <div className="panel">
              <div className="panel-hd"><h3>📊 Form Submissions Overview</h3></div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid var(--border)' }} />
                  <Bar dataKey="Total"    fill="#2563eb" radius={[4,4,0,0]} />
                  <Bar dataKey="Approved" fill="#059669" radius={[4,4,0,0]} />
                  <Bar dataKey="Rejected" fill="#dc2626" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Pie Chart */}
            <div className="panel">
              <div className="panel-hd"><h3>🥧 Form Distribution</h3></div>
              {pieData.length === 0
                ? <div className="empty" style={{ padding: '40px 0' }}><p className="muted">No data yet</p></div>
                : (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                        {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                      <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                )
              }
            </div>
          </div>

          {/* Recent Activity */}
          <div className="panel">
            <div className="panel-hd">
              <h3>📜 Recent Activity</h3>
              <Link to="/admin/logs" className="btn btn-ghost btn-sm">View all →</Link>
            </div>
            {logs.length === 0
              ? <p className="muted" style={{ padding: '20px 0', textAlign: 'center' }}>No activity yet</p>
              : (
                <div className="timeline">
                  {logs.map((log, i) => (
                    <div key={log.id || i} className="tl-item">
                      <div className="tl-line">
                        <div className="tl-dot" style={{ background: roleColor[log.role] || 'var(--blue)' }} />
                        <div className="tl-tail" />
                      </div>
                      <div className="tl-body">
                        <div className="tl-action">
                          <span style={{ color: roleColor[log.role], fontWeight: 700 }}>{log.actor}</span>&nbsp;{log.action}
                        </div>
                        <div className="tl-meta">
                          {new Date(log.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            }
          </div>

        </div>
      </div>
    </>
  )
}
