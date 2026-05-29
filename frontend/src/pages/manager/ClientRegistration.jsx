// pages/manager/ClientRegistration.jsx

import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { clientAPI } from '../../services/api'
import Header from '../../components/common/Header'
import { StatusBadge, Loader, Empty, ConfirmModal } from '../../components/common/index'

const PROJECT_TYPES = ['Web Development', 'Mobile App', 'Data Analytics', 'Consulting', 'Other']
const PRIORITIES    = ['Low', 'Medium', 'High']
const EMPTY_FORM    = { client_name: '', company_name: '', contact_email: '', phone_number: '', project_type: '', estimated_budget: '', priority: 'Medium', notes: '' }

export default function ClientRegistration() {
  const [clients,  setClients]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form,     setForm]     = useState(EMPTY_FORM)
  const [errors,   setErrors]   = useState({})
  const [saving,   setSaving]   = useState(false)
  const [delId,    setDelId]    = useState(null)

  const load = async () => {
    try { const { data } = await clientAPI.getAll(); setClients(data) }
    catch {} finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const validate = () => {
    const e = {}
    if (!form.client_name.trim())   e.client_name   = 'Required'
    if (!form.company_name.trim())  e.company_name  = 'Required'
    if (!form.contact_email.trim()) e.contact_email = 'Required'
    if (!form.project_type)         e.project_type  = 'Select project type'
    if (!form.estimated_budget.trim()) e.estimated_budget = 'Required'
    setErrors(e); return Object.keys(e).length === 0
  }

  const handle = e => { const { name, value } = e.target; setForm(p => ({ ...p, [name]: value })); if (errors[name]) setErrors(p => ({ ...p, [name]: '' })) }

  const handleSubmit = async (ev) => {
    ev.preventDefault(); if (!validate()) return; setSaving(true)
    try {
      await clientAPI.create(form)
      toast.success('Client registration created!'); await load(); setShowForm(false); setForm(EMPTY_FORM)
    } catch (err) { toast.error(err.message) } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    try { await clientAPI.remove(delId); toast.success('Deleted'); await load() }
    catch (err) { toast.error(err.message) } finally { setDelId(null) }
  }

  if (loading) return <><Header title="Client Registration" /><div className="content"><Loader /></div></>

  return (
    <>
      <Header title="Client Registration" subtitle="Create and manage client registrations" />
      <div className="content">
        <div className="page">

          {/* Toolbar */}
          <div className="toolbar">
            <div className="tbl-title">🏢 All Registrations <span className="tbl-cnt">{clients.length}</span></div>
            <button className="btn btn-primary" onClick={() => setShowForm(s => !s)}>
              {showForm ? '✕ Cancel' : '+ New Client'}
            </button>
          </div>

          {/* Create Form */}
          {showForm && (
            <form className="panel" onSubmit={handleSubmit}>
              <div className="panel-hd"><h3>🏢 New Client Registration</h3></div>
              <div className="form-grid">
                <div className="field">
                  <label>Client Name *</label>
                  <input name="client_name" value={form.client_name} onChange={handle} placeholder="e.g. John Smith" className={errors.client_name ? 'err' : ''} />
                  {errors.client_name && <span className="field-err">{errors.client_name}</span>}
                </div>
                <div className="field">
                  <label>Company Name *</label>
                  <input name="company_name" value={form.company_name} onChange={handle} placeholder="e.g. Tech Corp Ltd" className={errors.company_name ? 'err' : ''} />
                  {errors.company_name && <span className="field-err">{errors.company_name}</span>}
                </div>
                <div className="field">
                  <label>Contact Email *</label>
                  <input name="contact_email" type="email" value={form.contact_email} onChange={handle} className={errors.contact_email ? 'err' : ''} />
                  {errors.contact_email && <span className="field-err">{errors.contact_email}</span>}
                </div>
                <div className="field">
                  <label>Phone Number</label>
                  <input name="phone_number" value={form.phone_number} onChange={handle} placeholder="+91 9999999999" />
                </div>
                <div className="field">
                  <label>Project Type *</label>
                  <select name="project_type" value={form.project_type} onChange={handle} className={errors.project_type ? 'err' : ''}>
                    <option value="">— Select —</option>
                    {PROJECT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  {errors.project_type && <span className="field-err">{errors.project_type}</span>}
                </div>
                <div className="field">
                  <label>Estimated Budget *</label>
                  <input name="estimated_budget" value={form.estimated_budget} onChange={handle} placeholder="e.g. ₹5,00,000" className={errors.estimated_budget ? 'err' : ''} />
                  {errors.estimated_budget && <span className="field-err">{errors.estimated_budget}</span>}
                </div>
                <div className="field">
                  <label>Priority</label>
                  <select name="priority" value={form.priority} onChange={handle}>
                    {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Notes</label>
                  <input name="notes" value={form.notes} onChange={handle} placeholder="Optional notes..." />
                </div>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : '✅ Create Registration'}</button>
              </div>
            </form>
          )}

          {/* Table */}
          {clients.length === 0
            ? <Empty title="No client registrations" action={<button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>+ New Client</button>} />
            : (
              <div className="tbl-wrap">
                <table>
                  <thead><tr><th>#</th><th>Company</th><th>Contact</th><th>Project Type</th><th>Budget</th><th>Priority</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {clients.map((c, i) => (
                      <tr key={c.id}>
                        <td className="mono" style={{ color: 'var(--muted)', fontSize: 12 }}>{i + 1}</td>
                        <td><div style={{ fontWeight: 600 }}>{c.company_name}</div><div style={{ fontSize: 11, color: 'var(--muted)' }}>{c.client_name}</div></td>
                        <td><div style={{ fontSize: 12 }}>{c.contact_email}</div><div style={{ fontSize: 11, color: 'var(--muted)' }}>{c.phone_number}</div></td>
                        <td style={{ fontWeight: 500 }}>{c.project_type}</td>
                        <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{c.estimated_budget}</td>
                        <td><span className={`badge ${c.priority === 'High' ? 'rejected' : c.priority === 'Medium' ? 'review' : 'submitted'}`}>{c.priority}</span></td>
                        <td><StatusBadge status={c.approval_status} /></td>
                        <td>
                          <button className="btn btn-xs btn-danger" onClick={() => setDelId(c.id)}>🗑 Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }

          <ConfirmModal isOpen={!!delId} title="Delete Client Registration" message="This will permanently remove this client registration. Are you sure?" onConfirm={handleDelete} onCancel={() => setDelId(null)} />
        </div>
      </div>
    </>
  )
}
