// pages/admin/ActivityLogs.jsx

import React, { useEffect, useState } from 'react'
import { analyticsAPI } from '../../services/api'
import Header from '../../components/common/Header'
import { Loader, Empty } from '../../components/common/index'

export default function ActivityLogs() {
  const [logs,    setLogs]    = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [roleFilter, setRoleFilter] = useState('All')

  useEffect(() => {
    analyticsAPI.getLogs(200).then(r => setLogs(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const filtered = logs.filter(l => {
    const matchRole = roleFilter === 'All' || l.role === roleFilter
    const q = search.toLowerCase()
    const matchS = !q || l.actor?.toLowerCase().includes(q) || l.action?.toLowerCase().includes(q)
    return matchRole && matchS
  })

  const roleColor = { employee: '#2563eb', manager: '#7c3aed', admin: '#d97706' }
  const roleBadge = { employee: 'submitted', manager: 'review', admin: '' }

  if (loading) return <><Header title="Activity Logs" /><div className="content"><Loader /></div></>

  return (
    <>
      <Header title="Activity Logs" subtitle="Complete audit trail of all system actions" />
      <div className="content">
        <div className="page">
          <div className="toolbar">
            <div className="toolbar-left">
              <div className="search-wrap">
                <span className="search-ico">🔍</span>
                <input placeholder="Search actor or action..." value={search} onChange={e => setSearch(e.target.value)} style={{ minWidth: 220 }} />
              </div>
              <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="filter-sel">
                <option value="All">All Roles</option>
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>{filtered.length} logs</span>
          </div>

          {filtered.length === 0
            ? <Empty title="No activity logs found" message="System actions will be recorded here." />
            : (
              <div className="tbl-wrap">
                <div className="tbl-hd"><div className="tbl-title">📜 Activity Logs <span className="tbl-cnt">{filtered.length}</span></div></div>
                <table>
                  <thead><tr><th>#</th><th>Actor</th><th>Role</th><th>Action</th><th>Target</th><th>Timestamp</th></tr></thead>
                  <tbody>
                    {filtered.map((log, i) => (
                      <tr key={log.id || i}>
                        <td className="mono" style={{ color: 'var(--muted)', fontSize: 12 }}>{i + 1}</td>
                        <td style={{ fontWeight: 600, color: roleColor[log.role] || 'var(--text)' }}>{log.actor}</td>
                        <td><span className={`badge ${roleBadge[log.role] || 'draft'}`} style={log.role === 'admin' ? { background: 'var(--amber-bg)', color: 'var(--amber-txt)', border: '1px solid var(--amber-bdr)' } : {}}>{log.role}</span></td>
                        <td style={{ fontSize: 13 }}>{log.action}</td>
                        <td style={{ fontSize: 11.5, color: 'var(--muted)', fontFamily: 'var(--mono)' }}>
                          {log.target_type?.replace('_', ' ')}
                          {log.target_id && <span style={{ opacity: .5 }}> · {log.target_id.slice(-6)}</span>}
                        </td>
                        <td className="mono" style={{ fontSize: 11, color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                          {new Date(log.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }
        </div>
      </div>
    </>
  )
}
