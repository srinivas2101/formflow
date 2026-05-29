// pages/manager/OnboardingForm.jsx

import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { onboardingAPI } from '../../services/api'
import Header from '../../components/common/Header'
import { StatusBadge, Loader, Empty, ConfirmModal } from '../../components/common/index'

const DEPTS    = ['Engineering', 'Operations', 'Sales', 'HR', 'Finance', 'Marketing', 'Design']
const TRAINING = ['Not Started', 'In Progress', 'Completed']
const EMPTY    = { candidate_name: '', role: '', department: '', joining_date: '', employee_id: '', laptop_assigned: false, documents_submitted: false, training_status: 'Not Started' }

export default function OnboardingForm() {
  const [records,  setRecords]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form,     setForm]     = useState(EMPTY)
  const [errors,   setErrors]   = useState({})
  const [saving,   setSaving]   = useState(false)
  const [delId,    setDelId]    = useState(null)

  const load = async () => {
    try { const { data } = await onboardingAPI.getAll(); setRecords(data) }
    catch {} finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const validate = () => {
    const e = {}
    if (!form.candidate_name.trim()) e.candidate_name = 'Required'
    if (!form.role.trim())           e.role           = 'Required'
    if (!form.department)            e.department     = 'Select department'
    if (!form.joining_date)          e.joining_date   = 'Required'
    if (!form.employee_id.trim())    e.employee_id    = 'Required'
    setErrors(e); return Object.keys(e).length === 0
  }

  const handle = e => {
    const { name, value, type, checked } = e.target
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? checked : value }))
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }))
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault(); if (!validate()) return; setSaving(true)
    try {
      await onboardingAPI.create(form)
      toast.success('Onboarding record created!'); await load(); setShowForm(false); setForm(EMPTY)
    } catch (err) { toast.error(err.message) } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    try { await onboardingAPI.remove(delId); toast.success('Deleted'); await load() }
    catch (err) { toast.error(err.message) } finally { setDelId(null) }
  }

  if (loading) return <><Header title="Employee Onboarding" /><div className="content"><Loader /></div></>

  return (
    <>
      <Header title="Employee Onboarding" subtitle="Create and track onboarding records" />
      <div className="content">
        <div className="page">

          <div className="toolbar">
            <div className="tbl-title">👤 Onboarding Records <span className="tbl-cnt">{records.length}</span></div>
            <button className="btn btn-success" onClick={() => setShowForm(s => !s)}>
              {showForm ? '✕ Cancel' : '+ New Onboarding'}
            </button>
          </div>

          {showForm && (
            <form className="panel" onSubmit={handleSubmit}>
              <div className="panel-hd"><h3>👤 New Onboarding Record</h3></div>
              <div className="form-grid">
                <div className="field">
                  <label>Candidate Name *</label>
                  <input name="candidate_name" value={form.candidate_name} onChange={handle} placeholder="Full name" className={errors.candidate_name ? 'err' : ''} />
                  {errors.candidate_name && <span className="field-err">{errors.candidate_name}</span>}
                </div>
                <div className="field">
                  <label>Role / Position *</label>
                  <input name="role" value={form.role} onChange={handle} placeholder="e.g. Frontend Developer" className={errors.role ? 'err' : ''} />
                  {errors.role && <span className="field-err">{errors.role}</span>}
                </div>
                <div className="field">
                  <label>Department *</label>
                  <select name="department" value={form.department} onChange={handle} className={errors.department ? 'err' : ''}>
                    <option value="">— Select —</option>
                    {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  {errors.department && <span className="field-err">{errors.department}</span>}
                </div>
                <div className="field">
                  <label>Employee ID *</label>
                  <input name="employee_id" value={form.employee_id} onChange={handle} placeholder="e.g. EMP042" className={errors.employee_id ? 'err' : ''} />
                  {errors.employee_id && <span className="field-err">{errors.employee_id}</span>}
                </div>
                <div className="field">
                  <label>Joining Date *</label>
                  <input type="date" name="joining_date" value={form.joining_date} onChange={handle} className={errors.joining_date ? 'err' : ''} />
                  {errors.joining_date && <span className="field-err">{errors.joining_date}</span>}
                </div>
                <div className="field">
                  <label>Training Status</label>
                  <select name="training_status" value={form.training_status} onChange={handle}>
                    {TRAINING.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="field form-full" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 24, padding: '4px 0' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, textTransform: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                    <input type="checkbox" name="laptop_assigned" checked={form.laptop_assigned} onChange={handle} style={{ width: 16, height: 16 }} />
                    💻 Laptop Assigned
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, textTransform: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                    <input type="checkbox" name="documents_submitted" checked={form.documents_submitted} onChange={handle} style={{ width: 16, height: 16 }} />
                    📄 Documents Submitted
                  </label>
                </div>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-success" disabled={saving}>{saving ? 'Saving...' : '✅ Create Record'}</button>
              </div>
            </form>
          )}

          {records.length === 0
            ? <Empty title="No onboarding records" action={<button className="btn btn-success btn-sm" onClick={() => setShowForm(true)}>+ New Onboarding</button>} />
            : (
              <div className="tbl-wrap">
                <table>
                  <thead><tr><th>Candidate</th><th>Role</th><th>Dept</th><th>Joining</th><th>Laptop</th><th>Docs</th><th>Training</th><th>Status</th><th></th></tr></thead>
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
                        <td><button className="btn btn-xs btn-danger" onClick={() => setDelId(r.id)}>🗑</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }

          <ConfirmModal isOpen={!!delId} title="Delete Record" message="Remove this onboarding record?" onConfirm={handleDelete} onCancel={() => setDelId(null)} />
        </div>
      </div>
    </>
  )
}
