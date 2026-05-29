// pages/auth/RegisterPage.jsx
// Self-registration page — creates employee accounts only

import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../services/api'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form,    setForm]    = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors,  setErrors]  = useState({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.name.trim() || form.name.length < 2) e.name    = 'Name must be at least 2 characters'
    if (!form.email.trim())                         e.email   = 'Email is required'
    if (!form.password || form.password.length < 6) e.password= 'Password must be at least 6 characters'
    if (form.password !== form.confirm)             e.confirm = 'Passwords do not match'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handle = (e) => {
    const { name, value } = e.target
    setForm(p => ({ ...p, [name]: value }))
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }))
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await api.post('/auth/register', {
        name:     form.name,
        email:    form.email,
        password: form.password,
      })
      toast.success('Account created! Please sign in.')
      navigate('/login')
    } catch (err) {
      toast.error(err.message || 'Registration failed. Email may already be in use.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card" style={{ maxWidth: 460 }}>

        <div className="login-logo">
          <div className="login-mark">FF</div>
          <div>
            <h1>FormFlow</h1>
            <p>Enterprise Workflow System</p>
          </div>
        </div>

        <div className="login-title">Create your account</div>
        <div className="login-sub">Employee accounts are created here. Contact your Admin for Manager or Admin access.</div>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 13, marginTop: 18 }}>
          <div className="field">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="e.g. Arjun Kumar"
              value={form.name}
              onChange={handle}
              className={errors.name ? 'err' : ''}
              autoFocus
            />
            {errors.name && <span className="field-err">{errors.name}</span>}
          </div>

          <div className="field">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="name@company.com"
              value={form.email}
              onChange={handle}
              className={errors.email ? 'err' : ''}
            />
            {errors.email && <span className="field-err">{errors.email}</span>}
          </div>

          <div className="field">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={handle}
              className={errors.password ? 'err' : ''}
            />
            {errors.password && <span className="field-err">{errors.password}</span>}
          </div>

          <div className="field">
            <label>Confirm Password</label>
            <input
              type="password"
              name="confirm"
              placeholder="Repeat your password"
              value={form.confirm}
              onChange={handle}
              className={errors.confirm ? 'err' : ''}
            />
            {errors.confirm && <span className="field-err">{errors.confirm}</span>}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', marginTop: 6 }}
          >
            {loading ? 'Creating account...' : '✅ Create Employee Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 18, fontSize: 13, color: 'var(--muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--blue)', fontWeight: 600 }}>
            Sign in →
          </Link>
        </p>
      </div>
    </div>
  )
}
