// pages/manager/TeamActivity.jsx

import React, { useEffect, useState } from 'react'
import { analyticsAPI } from '../../services/api'
import Header from '../../components/common/Header'
import { Loader, Empty } from '../../components/common/index'

export default function TeamActivity() {
  const [logs,    setLogs]    = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    analyticsAPI.getLogs(100).then(r => setLogs(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <><Header title="Team Activity" /><div className="content"><Loader /></div></>

  const roleColor = { employee: 'var(--blue)', manager: 'var(--purple)', admin: 'var(--amber)' }

  return (
    <>
      <Header title="Team Activity" subtitle="Recent workflow actions across the team" />
      <div className="content">
        <div className="page">
          <div className="panel">
            <div className="panel-hd">
              <h3>📈 Activity Timeline</h3>
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>Last {logs.length} actions</span>
            </div>
            {logs.length === 0
              ? <Empty title="No activity yet" message="Actions will appear here as the team uses the system." />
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
                          <span style={{ color: roleColor[log.role], fontWeight: 700 }}>{log.actor}</span>
                          &nbsp;{log.action}
                        </div>
                        <div className="tl-meta">
                          <span className={`badge ${log.role === 'admin' ? 'amber' : log.role === 'manager' ? 'review' : 'submitted'}`} style={{ fontSize: 10 }}>{log.role}</span>
                          &nbsp;·&nbsp;
                          {log.target_type?.replace('_', ' ')}
                          &nbsp;·&nbsp;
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
