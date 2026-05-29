// pages/admin/OnboardingApproval.jsx

import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { onboardingAPI } from '../../services/api'
import Header from '../../components/common/Header'
import { StatusBadge, Loader, Empty } from '../../components/common/index'

const OB_STATUSES = ['Documents Pending', 'Training Pending', 'Completed', 'Rejected']
const TRAINING    = ['Not Started', 'In Progress', 'Completed']

export default function OnboardingApproval() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal,   setModal]   = useState(null)
  const [upd,     setUpd]     = useState({})
  const [saving,  setSaving]  = useState(false)

  const load = async () => {
    try { const { data } = await onboardingAPI.getAll(); setRecords(data) }
    catch {} finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openModal = (r) => { setModal(r); setUpd({ approval_status: r.approval_status, training_status: r.training_status, laptop_assigned: r.laptop_assigned, documents_submitted: r.documents_submitted, admin_remarks: r.admin_remarks || '' }) }

  const handleUpdate = async () => {
    setSaving(true)
    try {
      await onboardingAPI.update(modal.id, upd)
      toast.success('Onboarding updated!'); await load(); setModal(null)
    } catch (err) { toast.error(err.message) } finally { setSaving(false) }
  }

  if (loading) return <><Header title="Onboarding Approval" /><div className="content"><Loader /></div></>

  return (
    <>
      <Header title="Onboarding Approvals" subtitle="Review and approve employee onboarding records" />
      <div className="content">
        <div className="page">
          {records.length === 0
            ? <Empty title="No onboarding records" message="Managers will create onboarding records here." />
            : (
              <div className="tbl-wrap">
                <div className="tbl-hd"><div className="tbl-title">👤 Onboarding Records <span className="tbl-cnt">{records.length}</span></div></div>
                <table>
                  <thead><tr><th>Candidate</th><th>Role</th><th>Dept</th><th>Joining</th><th>Laptop</th><th>Docs</th><th>Training</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {records.map(r => (
                      <tr key={r.id}>
                        <td><div style={{ fontWeight: 600 }}>{r.candidate_name}</div><div style={{ fontSize: 11, color: 'var(--muted)' }}>{r.employee_id}</div></td>
                        <td style={{ fontWeight: 500 }}>{r.role}</td>
                        <td style={{ fontSize: 12 }}>{r.department}</td>
                        <td className="mono" style={{ fontSize: 12 }}>{r.joining_date}</td>
                        <td>{r.laptop_assigned ? '✅' : '❌'}</td>
                        <td>{r.documents_submitted ? '✅' : '❌'}</td>
                        <td><span className={`badge ${r.training_status === 'Completed' ? 'approved' : r.training_status === 'In Progress' ? 'review' : 'draft'}`}>{r.training_status}</span></td>
                        <td><StatusBadge status={r.approval_status} /></td>
                        <td><button className="btn btn-xs btn-primary" onClick={() => openModal(r)}>✏️ Update</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }

          {modal && (
            <div className="modal-overlay" onClick={() => setModal(null)}>
              <div className="modal" style={{ maxWidth: 460 }} onClick={e => e.stopPropagation()}>
                <div className="modal-title">👤 Update: {modal.candidate_name}</div>
                <div className="form-grid" style={{ gap: 12, marginBottom: 16 }}>
                  <div className="field">
                    <label>Approval Status</label>
                    <select value={upd.approval_status} onChange={e => setUpd(p => ({ ...p, approval_status: e.target.value }))}>
                      {OB_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Training Status</label>
                    <select value={upd.training_status} onChange={e => setUpd(p => ({ ...p, training_status: e.target.value }))}>
                      {TRAINING.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="field form-full" style={{ flexDirection: 'row', gap: 20 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 7, textTransform: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                      <input type="checkbox" checked={upd.laptop_assigned} onChange={e => setUpd(p => ({ ...p, laptop_assigned: e.target.checked }))} style={{ width: 15, height: 15 }} />💻 Laptop
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 7, textTransform: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                      <input type="checkbox" checked={upd.documents_submitted} onChange={e => setUpd(p => ({ ...p, documents_submitted: e.target.checked }))} style={{ width: 15, height: 15 }} />📄 Documents
                    </label>
                  </div>
                  <div className="field form-full">
                    <label>Admin Remarks</label>
                    <textarea rows={2} value={upd.admin_remarks} onChange={e => setUpd(p => ({ ...p, admin_remarks: e.target.value }))} placeholder="Optional remarks..." />
                  </div>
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
