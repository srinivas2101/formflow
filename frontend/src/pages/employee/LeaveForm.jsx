// pages/employee/LeaveForm.jsx

import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { leaveAPI } from '../../services/api'
import Header from '../../components/common/Header'

const LEAVE_TYPES = ['Casual Leave', 'Sick Leave', 'Annual Leave', 'Emergency Leave']
const EMPTY = { leave_type: '', start_date: '', end_date: '', reason: '' }

export default function LeaveForm() {
  const { user }  = useAuth()
  const navigate  = useNavigate()
  const [form, setForm]   = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.leave_type)   e.leave_type  = 'Select leave type'
    if (!form.start_date)   e.start_date  = 'Start date required'
    if (!form.end_date)     e.end_date    = 'End date required'
    if (!form.reason.trim())e.reason      = 'Reason is required'
    if (form.start_date && form.end_date && form.start_date > form.end_date)
      e.end_date = 'End date must be after start date'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handle = e => {
    const { name, value } = e.target
    setForm(p => ({ ...p, [name]: value }))
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      await leaveAPI.create({
        ...form,
        employee_id:   user.employee_id || user.user_id,
        employee_name: user.name,
        department:    user.department || 'General',
      })
      toast.success('Leave request submitted!')
      navigate('/employee/requests')
    } catch (err) {
      toast.error(err.message)
    } finally { setSaving(false) }
  }

  return (
    <>
      <Header title="Leave Request" subtitle="Submit a new leave application" />
      <div className="content">
        <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>

        <form className="panel" onSubmit={handleSubmit} style={{ maxWidth: 700 }}>
          <div className="panel-hd"><h3>📅 New Leave Request</h3>
            <span className="badge submitted">Auto: Submitted</span>
          </div>

          <div className="form-grid">
            {/* Read-only employee info */}
            <div className="field">
              <label>Employee Name</label>
              <input value={user.name} readOnly style={{ background: 'var(--surface-3)', cursor: 'not-allowed' }} />
            </div>
            <div className="field">
              <label>Department</label>
              <input value={user.department || 'General'} readOnly style={{ background: 'var(--surface-3)', cursor: 'not-allowed' }} />
            </div>

            {/* Leave type */}
            <div className="field form-full">
              <label>Leave Type *</label>
              <select name="leave_type" value={form.leave_type} onChange={handle} className={errors.leave_type ? 'err' : ''}>
                <option value="">— Select Leave Type —</option>
                {LEAVE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              {errors.leave_type && <span className="field-err">{errors.leave_type}</span>}
            </div>

            <div className="field">
              <label>Start Date *</label>
              <input type="date" name="start_date" value={form.start_date} onChange={handle} className={errors.start_date ? 'err' : ''} />
              {errors.start_date && <span className="field-err">{errors.start_date}</span>}
            </div>
            <div className="field">
              <label>End Date *</label>
              <input type="date" name="end_date" value={form.end_date} onChange={handle} className={errors.end_date ? 'err' : ''} />
              {errors.end_date && <span className="field-err">{errors.end_date}</span>}
            </div>

            <div className="field form-full">
              <label>Reason *</label>
              <textarea name="reason" rows={4} placeholder="Briefly explain the reason for leave..." value={form.reason} onChange={handle} className={errors.reason ? 'err' : ''} />
              {errors.reason && <span className="field-err">{errors.reason}</span>}
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Submitting...' : '📤 Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
