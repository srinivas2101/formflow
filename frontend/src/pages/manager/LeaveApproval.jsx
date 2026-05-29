// pages/manager/LeaveApproval.jsx

import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { leaveAPI } from '../../services/api'
import Header from '../../components/common/Header'
import { StatusBadge, Loader, Empty, ConfirmModal } from '../../components/common/index'

export default function LeaveApproval() {
  const [leaves,  setLeaves]  = useState([])
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState('All')
  const [search,  setSearch]  = useState('')
  const [modal,   setModal]   = useState(null)   // { id, action }
  const [remarks, setRemarks] = useState('')
  const [saving,  setSaving]  = useState(false)

  const load = async () => {
    try { const { data } = await leaveAPI.getAll(); setLeaves(data) }
    catch {} finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const doAction = async () => {
    if (!modal) return
    setSaving(true)
    try {
      const status = modal.action === 'approve' ? 'Approved' : modal.action === 'reject' ? 'Rejected' : 'Under Review'
      await leaveAPI.update(modal.id, { status, manager_remarks: remarks })
      toast.success(`Leave request ${status.toLowerCase()}!`)
      await load()
      setModal(null); setRemarks('')
    } catch (err) { toast.error(err.message) } finally { setSaving(false) }
  }

  const filtered = leaves.filter(l => {
    const matchF = filter === 'All' || l.status === filter
    const q = search.toLowerCase()
    const matchS = !q || l.employee_name?.toLowerCase().includes(q) || l.leave_type?.toLowerCase().includes(q)
    return matchF && matchS
  })

  const STATUS_OPTIONS = ['All', 'Submitted', 'Under Review', 'Approved', 'Rejected']

  if (loading) return <><Header title="Leave Approvals" /><div className="content"><Loader /></div></>

  return (
    <>
      <Header title="Leave Approvals" subtitle="Review and manage team leave requests" />
      <div className="content">
        <div className="page">

          {/* Toolbar */}
          <div className="toolbar">
            <div className="toolbar-left">
              <div className="search-wrap">
                <span className="search-ico">🔍</span>
                <input placeholder="Search by employee or type..." value={search} onChange={e => setSearch(e.target.value)} style={{ minWidth: 220 }} />
              </div>
              <select className="filter-sel" value={filter} onChange={e => setFilter(e.target.value)}>
                {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>{filtered.length} results</span>
          </div>

          {/* Table */}
          {filtered.length === 0
            ? <Empty title="No leave requests found" message="Try adjusting your filters." />
            : (
              <div className="tbl-wrap">
                <div className="tbl-hd">
                  <div className="tbl-title">📅 Leave Requests <span className="tbl-cnt">{filtered.length}</span></div>
                </div>
                <table>
                  <thead>
                    <tr><th>Employee</th><th>Type</th><th>From</th><th>To</th><th>Reason</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {filtered.map(l => (
                      <tr key={l.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{l.employee_name}</div>
                          <div style={{ fontSize: 11, color: 'var(--muted)' }}>{l.department}</div>
                        </td>
                        <td style={{ fontWeight: 500 }}>{l.leave_type}</td>
                        <td className="mono" style={{ fontSize: 12 }}>{l.start_date}</td>
                        <td className="mono" style={{ fontSize: 12 }}>{l.end_date}</td>
                        <td style={{ color: 'var(--text-2)', maxWidth: 180, fontSize: 12 }}>
                          {l.reason?.slice(0, 50)}{l.reason?.length > 50 ? '…' : ''}
                        </td>
                        <td><StatusBadge status={l.status} /></td>
                        <td>
                          <div style={{ display: 'flex', gap: 5 }}>
                            {l.status !== 'Approved' && (
                              <button className="btn btn-xs btn-success" onClick={() => { setModal({ id: l.id, action: 'approve' }); setRemarks('') }}>✅ Approve</button>
                            )}
                            {l.status !== 'Rejected' && (
                              <button className="btn btn-xs btn-danger" onClick={() => { setModal({ id: l.id, action: 'reject' }); setRemarks('') }}>❌ Reject</button>
                            )}
                            {l.status === 'Submitted' && (
                              <button className="btn btn-xs btn-warning" onClick={() => { setModal({ id: l.id, action: 'review' }); setRemarks('') }}>🔍</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }

          {/* Action Modal */}
          {modal && (
            <div className="modal-overlay" onClick={() => setModal(null)}>
              <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-title">
                  {modal.action === 'approve' ? '✅ Approve Leave Request' : modal.action === 'reject' ? '❌ Reject Leave Request' : '🔍 Mark Under Review'}
                </div>
                <div className="modal-msg">Add remarks for the employee (optional):</div>
                <textarea
                  rows={3}
                  placeholder="Add your remarks here..."
                  value={remarks}
                  onChange={e => setRemarks(e.target.value)}
                  style={{ marginBottom: 16 }}
                />
                <div className="modal-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>Cancel</button>
                  <button
                    className={`btn btn-sm ${modal.action === 'approve' ? 'btn-success' : modal.action === 'reject' ? 'btn-danger' : 'btn-warning'}`}
                    onClick={doAction}
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : 'Confirm'}
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </>
  )
}
