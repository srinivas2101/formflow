// pages/admin/ClientApproval.jsx

import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { clientAPI } from '../../services/api'
import Header from '../../components/common/Header'
import { StatusBadge, Loader, Empty } from '../../components/common/index'

const STATUSES = ['Draft', 'Verification Pending', 'Approved', 'Client Onboarded']

export default function ClientApproval() {
  const [clients,  setClients]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [modal,    setModal]    = useState(null)
  const [newStatus, setNewStatus] = useState('')
  const [remarks,  setRemarks]  = useState('')
  const [saving,   setSaving]   = useState(false)
  const [filter,   setFilter]   = useState('All')

  const load = async () => {
    try { const { data } = await clientAPI.getAll(); setClients(data) }
    catch {} finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openModal = (c) => { setModal(c); setNewStatus(c.approval_status); setRemarks(c.admin_remarks || '') }

  const handleUpdate = async () => {
    setSaving(true)
    try {
      await clientAPI.update(modal.id, { approval_status: newStatus, admin_remarks: remarks })
      toast.success('Client registration updated!'); await load(); setModal(null)
    } catch (err) { toast.error(err.message) } finally { setSaving(false) }
  }

  const filtered = clients.filter(c => filter === 'All' || c.approval_status === filter)

  if (loading) return <><Header title="Client Approvals" /><div className="content"><Loader /></div></>

  return (
    <>
      <Header title="Client Approvals" subtitle="Review and approve client registrations" />
      <div className="content">
        <div className="page">
          <div className="toolbar">
            <div className="toolbar-left">
              <select value={filter} onChange={e => setFilter(e.target.value)} className="filter-sel">
                <option value="All">All Status</option>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>{filtered.length} records</span>
            </div>
          </div>

          {filtered.length === 0
            ? <Empty title="No client registrations" message="Managers will create registrations for review here." />
            : (
              <div className="tbl-wrap">
                <div className="tbl-hd"><div className="tbl-title">🏢 Client Registrations <span className="tbl-cnt">{filtered.length}</span></div></div>
                <table>
                  <thead><tr><th>Company</th><th>Contact</th><th>Project</th><th>Budget</th><th>Priority</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {filtered.map(c => (
                      <tr key={c.id}>
                        <td><div style={{ fontWeight: 600 }}>{c.company_name}</div><div style={{ fontSize: 11, color: 'var(--muted)' }}>{c.client_name}</div></td>
                        <td><div style={{ fontSize: 12 }}>{c.contact_email}</div><div style={{ fontSize: 11, color: 'var(--muted)' }}>{c.phone_number}</div></td>
                        <td style={{ fontWeight: 500 }}>{c.project_type}</td>
                        <td className="mono" style={{ fontSize: 12 }}>{c.estimated_budget}</td>
                        <td><span className={`badge ${c.priority === 'High' ? 'rejected' : c.priority === 'Medium' ? 'review' : 'submitted'}`}>{c.priority}</span></td>
                        <td><StatusBadge status={c.approval_status} /></td>
                        <td><button className="btn btn-xs btn-primary" onClick={() => openModal(c)}>✏️ Review</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }

          {modal && (
            <div className="modal-overlay" onClick={() => setModal(null)}>
              <div className="modal" style={{ maxWidth: 480 }} onClick={e => e.stopPropagation()}>
                <div className="modal-title">🏢 Review: {modal.company_name}</div>
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>Current Status</div>
                  <StatusBadge status={modal.approval_status} />
                </div>
                <div className="field" style={{ marginBottom: 12 }}>
                  <label>Update Status</label>
                  <select value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="field" style={{ marginBottom: 18 }}>
                  <label>Admin Remarks</label>
                  <textarea rows={3} placeholder="Add remarks..." value={remarks} onChange={e => setRemarks(e.target.value)} />
                </div>
                <div className="modal-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>Cancel</button>
                  <button className="btn btn-primary btn-sm" onClick={handleUpdate} disabled={saving}>{saving ? 'Saving...' : '✅ Update'}</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
