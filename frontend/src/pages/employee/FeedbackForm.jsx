// pages/employee/FeedbackForm.jsx

import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { feedbackAPI } from '../../services/api'
import Header from '../../components/common/Header'

const CATEGORIES = ['Work Environment', 'Management', 'Process', 'Tools', 'Other']

export default function FeedbackForm() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ feedback_category: '', rating: 3, feedback_message: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.feedback_category) e.feedback_category = 'Select a category'
    if (!form.feedback_message.trim()) e.feedback_message = 'Feedback message is required'
    if (form.feedback_message.trim().length < 10) e.feedback_message = 'At least 10 characters required'
    setErrors(e); return Object.keys(e).length === 0
  }

  const handle = e => { const { name, value } = e.target; setForm(p => ({ ...p, [name]: value })); if (errors[name]) setErrors(p => ({ ...p, [name]: '' })) }

  const handleSubmit = async (e) => {
    e.preventDefault(); if (!validate()) return; setSaving(true)
    try {
      await feedbackAPI.create({ ...form, rating: Number(form.rating), employee_id: user.employee_id || user.user_id, employee_name: user.name, department: user.department || 'General' })
      toast.success('Feedback submitted!'); navigate('/employee/requests')
    } catch (err) { toast.error(err.message) } finally { setSaving(false) }
  }

  return (
    <>
      <Header title="Submit Feedback" subtitle="Share your thoughts with management" />
      <div className="content">
        <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
        <form className="panel" onSubmit={handleSubmit} style={{ maxWidth: 700 }}>
          <div className="panel-hd"><h3>💬 Employee Feedback Form</h3></div>
          <div className="form-grid">
            <div className="field">
              <label>Your Name</label>
              <input value={user.name} readOnly style={{ background: 'var(--surface-3)' }} />
            </div>
            <div className="field">
              <label>Department</label>
              <input value={user.department || 'General'} readOnly style={{ background: 'var(--surface-3)' }} />
            </div>
            <div className="field form-full">
              <label>Feedback Category *</label>
              <select name="feedback_category" value={form.feedback_category} onChange={handle} className={errors.feedback_category ? 'err' : ''}>
                <option value="">— Select Category —</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.feedback_category && <span className="field-err">{errors.feedback_category}</span>}
            </div>
            <div className="field form-full">
              <label>Rating (1–5): <strong style={{ color: 'var(--blue)' }}>{form.rating} ⭐</strong></label>
              <input type="range" name="rating" min={1} max={5} value={form.rating} onChange={handle} style={{ height: 6, cursor: 'pointer' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--muted)' }}>
                <span>1 – Poor</span><span>5 – Excellent</span>
              </div>
            </div>
            <div className="field form-full">
              <label>Feedback Message *</label>
              <textarea name="feedback_message" rows={5} placeholder="Describe your feedback in detail..." value={form.feedback_message} onChange={handle} className={errors.feedback_message ? 'err' : ''} />
              {errors.feedback_message && <span className="field-err">{errors.feedback_message}</span>}
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
            <button type="submit" className="btn btn-purple" disabled={saving}>{saving ? 'Submitting...' : '💬 Submit Feedback'}</button>
          </div>
        </form>
      </div>
    </>
  )
}
