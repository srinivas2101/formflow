// pages/admin/WorkflowMonitor.jsx

import React, { useEffect, useState } from 'react'
import { leaveAPI, feedbackAPI, clientAPI, onboardingAPI } from '../../services/api'
import Header from '../../components/common/Header'
import { StatusBadge, Loader, Empty } from '../../components/common/index'

export default function WorkflowMonitor() {
  const [data,    setData]    = useState({ leaves: [], feedbacks: [], clients: [], onboarding: [] })
  const [loading, setLoading] = useState(true)
  const [tab,     setTab]     = useState('leaves')

  useEffect(() => {
    Promise.all([leaveAPI.getAll(), feedbackAPI.getAll(), clientAPI.getAll(), onboardingAPI.getAll()])
      .then(([l, f, c, o]) => setData({ leaves: l.data, feedbacks: f.data, clients: c.data, onboarding: o.data }))
      .catch(() => {}).finally(() => setLoading(false))
  }, [])

  const tabs = [
    { key: 'leaves',     label: `📅 Leaves (${data.leaves.length})` },
    { key: 'feedbacks',  label: `💬 Feedback (${data.feedbacks.length})` },
    { key: 'clients',    label: `🏢 Clients (${data.clients.length})` },
    { key: 'onboarding', label: `👤 Onboarding (${data.onboarding.length})` },
  ]

  const tabStyle = (t) => ({
    padding: '6px 14px', borderRadius: 8, fontWeight: 600, fontSize: 12.5,
    cursor: 'pointer', border: '1.5px solid', transition: 'all .15s ease',
    background: tab === t ? 'var(--blue)' : 'var(--surface)',
    color: tab === t ? '#fff' : 'var(--text-2)',
    borderColor: tab === t ? 'var(--blue)' : 'var(--border)',
  })

  if (loading) return <><Header title="Workflow Monitor" /><div className="content"><Loader /></div></>

  return (
    <>
      <Header title="Workflow Monitor" subtitle="View all submissions across the system" />
      <div className="content">
        <div className="page">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {tabs.map(t => <button key={t.key} style={tabStyle(t.key)} onClick={() => setTab(t.key)}>{t.label}</button>)}
          </div>

          {tab === 'leaves' && (
            <div className="tbl-wrap">
              <div className="tbl-hd"><div className="tbl-title">📅 All Leave Requests <span className="tbl-cnt">{data.leaves.length}</span></div></div>
              {data.leaves.length === 0 ? <Empty title="No leave requests" /> : (
                <table>
                  <thead><tr><th>Employee</th><th>Dept</th><th>Type</th><th>From</th><th>To</th><th>Status</th><th>Remarks</th></tr></thead>
                  <tbody>
                    {data.leaves.map(l => (
                      <tr key={l.id}>
                        <td style={{ fontWeight: 600 }}>{l.employee_name}</td>
                        <td style={{ fontSize: 12 }}>{l.department}</td>
                        <td style={{ fontWeight: 500 }}>{l.leave_type}</td>
                        <td className="mono" style={{ fontSize: 12 }}>{l.start_date}</td>
                        <td className="mono" style={{ fontSize: 12 }}>{l.end_date}</td>
                        <td><StatusBadge status={l.status} /></td>
                        <td style={{ fontSize: 12, color: 'var(--muted)' }}>{l.manager_remarks || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {tab === 'feedbacks' && (
            <div className="tbl-wrap">
              <div className="tbl-hd"><div className="tbl-title">💬 All Feedback <span className="tbl-cnt">{data.feedbacks.length}</span></div></div>
              {data.feedbacks.length === 0 ? <Empty title="No feedback submissions" /> : (
                <table>
                  <thead><tr><th>Employee</th><th>Category</th><th>Rating</th><th>Message</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.feedbacks.map(f => (
                      <tr key={f.id}>
                        <td style={{ fontWeight: 600 }}>{f.employee_name}</td>
                        <td style={{ fontWeight: 500 }}>{f.feedback_category}</td>
                        <td>{'⭐'.repeat(Number(f.rating))}</td>
                        <td style={{ fontSize: 12, color: 'var(--text-2)', maxWidth: 220 }}>{f.feedback_message?.slice(0, 60)}…</td>
                        <td><StatusBadge status={f.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {tab === 'clients' && (
            <div className="tbl-wrap">
              <div className="tbl-hd"><div className="tbl-title">🏢 All Client Registrations <span className="tbl-cnt">{data.clients.length}</span></div></div>
              {data.clients.length === 0 ? <Empty title="No client registrations" /> : (
                <table>
                  <thead><tr><th>Company</th><th>Project</th><th>Budget</th><th>Priority</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.clients.map(c => (
                      <tr key={c.id}>
                        <td><div style={{ fontWeight: 600 }}>{c.company_name}</div><div style={{ fontSize: 11, color: 'var(--muted)' }}>{c.client_name}</div></td>
                        <td style={{ fontWeight: 500 }}>{c.project_type}</td>
                        <td className="mono" style={{ fontSize: 12 }}>{c.estimated_budget}</td>
                        <td><span className={`badge ${c.priority === 'High' ? 'rejected' : c.priority === 'Medium' ? 'review' : 'submitted'}`}>{c.priority}</span></td>
                        <td><StatusBadge status={c.approval_status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {tab === 'onboarding' && (
            <div className="tbl-wrap">
              <div className="tbl-hd"><div className="tbl-title">👤 All Onboarding Records <span className="tbl-cnt">{data.onboarding.length}</span></div></div>
              {data.onboarding.length === 0 ? <Empty title="No onboarding records" /> : (
                <table>
                  <thead><tr><th>Candidate</th><th>Role</th><th>Dept</th><th>Joining</th><th>Training</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.onboarding.map(o => (
                      <tr key={o.id}>
                        <td style={{ fontWeight: 600 }}>{o.candidate_name}</td>
                        <td style={{ fontWeight: 500 }}>{o.role}</td>
                        <td style={{ fontSize: 12 }}>{o.department}</td>
                        <td className="mono" style={{ fontSize: 12 }}>{o.joining_date}</td>
                        <td><span className={`badge ${o.training_status === 'Completed' ? 'approved' : o.training_status === 'In Progress' ? 'review' : 'draft'}`}>{o.training_status}</span></td>
                        <td><StatusBadge status={o.approval_status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
