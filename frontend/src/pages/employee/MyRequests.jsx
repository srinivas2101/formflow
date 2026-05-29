// pages/employee/MyRequests.jsx

import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { leaveAPI, feedbackAPI } from '../../services/api'
import Header from '../../components/common/Header'
import { StatusBadge, Loader, Empty } from '../../components/common/index'

export default function MyRequests() {
  const { user } = useAuth()
  const [tab, setTab]       = useState('leave')
  const [leaves, setLeaves] = useState([])
  const [feedbacks, setFeedbacks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [l, f] = await Promise.all([
          leaveAPI.getAll({ employee_id: user.employee_id }),
          feedbackAPI.getAll({ employee_id: user.employee_id }),
        ])
        setLeaves(l.data); setFeedbacks(f.data)
      } catch {} finally { setLoading(false) }
    }
    load()
  }, [user])

  if (loading) return <><Header title="My Requests" subtitle="All your submissions" /><div className="content"><Loader /></div></>

  const tabStyle = (t) => ({
    padding: '7px 16px', borderRadius: 8, fontWeight: 600, fontSize: 13,
    cursor: 'pointer', border: '1.5px solid',
    background: tab === t ? 'var(--blue)' : 'var(--surface)',
    color:      tab === t ? '#fff'        : 'var(--text-2)',
    borderColor:tab === t ? 'var(--blue)' : 'var(--border)',
    transition: 'all .15s ease',
  })

  return (
    <>
      <Header title="My Requests" subtitle="Track all your submitted forms" />
      <div className="content">
        <div className="page">
          {/* Tabs */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button style={tabStyle('leave')}    onClick={() => setTab('leave')}>📅 Leave Requests ({leaves.length})</button>
            <button style={tabStyle('feedback')} onClick={() => setTab('feedback')}>💬 Feedback ({feedbacks.length})</button>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <Link to="/employee/leave"    className="btn btn-primary btn-sm">+ New Leave</Link>
              <Link to="/employee/feedback" className="btn btn-purple btn-sm">+ New Feedback</Link>
            </div>
          </div>

          {/* Leave Requests */}
          {tab === 'leave' && (
            <div className="tbl-wrap">
              <div className="tbl-hd">
                <div className="tbl-title">📅 Leave Requests <span className="tbl-cnt">{leaves.length}</span></div>
              </div>
              {leaves.length === 0
                ? <Empty title="No leave requests" message="You haven't submitted any leave requests yet." action={<Link to="/employee/leave" className="btn btn-primary btn-sm">Request Leave</Link>} />
                : (
                  <table>
                    <thead><tr><th>Type</th><th>Start</th><th>End</th><th>Reason</th><th>Status</th><th>Remarks</th></tr></thead>
                    <tbody>
                      {leaves.map(l => (
                        <tr key={l.id}>
                          <td style={{ fontWeight: 600 }}>{l.leave_type}</td>
                          <td className="mono" style={{ fontSize: 12 }}>{l.start_date}</td>
                          <td className="mono" style={{ fontSize: 12 }}>{l.end_date}</td>
                          <td style={{ color: 'var(--text-2)', maxWidth: 220 }}>{l.reason?.slice(0, 60)}{l.reason?.length > 60 ? '…' : ''}</td>
                          <td><StatusBadge status={l.status} /></td>
                          <td style={{ color: 'var(--muted)', fontSize: 12 }}>{l.manager_remarks || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )
              }
            </div>
          )}

          {/* Feedback */}
          {tab === 'feedback' && (
            <div className="tbl-wrap">
              <div className="tbl-hd">
                <div className="tbl-title">💬 Feedback Submissions <span className="tbl-cnt">{feedbacks.length}</span></div>
              </div>
              {feedbacks.length === 0
                ? <Empty title="No feedback yet" action={<Link to="/employee/feedback" className="btn btn-purple btn-sm">Submit Feedback</Link>} />
                : (
                  <table>
                    <thead><tr><th>Category</th><th>Rating</th><th>Message</th><th>Status</th><th>Remarks</th></tr></thead>
                    <tbody>
                      {feedbacks.map(f => (
                        <tr key={f.id}>
                          <td style={{ fontWeight: 600 }}>{f.feedback_category}</td>
                          <td>{'⭐'.repeat(Number(f.rating))}</td>
                          <td style={{ color: 'var(--text-2)', maxWidth: 220 }}>{f.feedback_message?.slice(0, 60)}{f.feedback_message?.length > 60 ? '…' : ''}</td>
                          <td><StatusBadge status={f.status} /></td>
                          <td style={{ color: 'var(--muted)', fontSize: 12 }}>{f.manager_remarks || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )
              }
            </div>
          )}
        </div>
      </div>
    </>
  )
}
