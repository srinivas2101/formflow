// pages/admin/UserManagement.jsx

import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { authAPI } from '../../services/api'
import Header from '../../components/common/Header'
import { Loader, Empty, ConfirmModal } from '../../components/common/index'

const ROLES    = ['employee', 'manager', 'admin']
const DEPTS    = ['Engineering', 'Operations', 'Sales', 'HR', 'Finance', 'Marketing', 'Design', 'Management']
const EMPTY    = { name: '', email: '', password: '', role: 'employee', department: '', employee_id: '' }

export default function UserManagement() {
  const [users,    setUsers]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form,     setForm]     = useState(EMPTY)
  const [errors,   setErrors]   = useState({})
  const [saving,   setSaving]   = useState(false)
  const [delId,    setDelId]    = useState(null)
  const [search,   setSearch]   = useState('')
  const [roleFilter, setRoleFilter] = useState('All')

  const load = async () => {
    try { const { data } = await authAPI.getUsers(); setUsers(data) }
    catch {} finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const validate = () => {
    const e = {}
    if (!form.name.trim())     e.name     = 'Required'
    if (!form.email.trim())    e.email    = 'Required'
    if (!form.password.trim()) e.password = 'Min 6 characters'
    if (form.password.length > 0 && form.password.length < 6) e.password = 'Min 6 characters'
    if (!form.role)            e.role     = 'Required'
    setErrors(e); return Object.keys(e).length === 0
  }

  const handle = e => { const { name, value } = e.target; setForm(p => ({ ...p, [name]: value })); if (errors[name]) setErrors(p => ({ ...p, [name]: '' })) }

  const handleCreate = async (ev) => {
    ev.preventDefault(); if (!validate()) return; setSaving(true)
    try {
      await authAPI.createUser(form)
      toast.success('User created!'); await load(); setShowForm(false); setForm(EMPTY)
    } catch (err) { toast.error(err.message) } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    try { await authAPI.deleteUser(delId); toast.success('User deleted'); await load() }
    catch (err) { toast.error(err.message) } finally { setDelId(null) }
  }

  const filtered = users.filter(u => {
    const matchRole = roleFilter === 'All' || u.role === roleFilter
    const q = search.toLowerCase()
    const matchS = !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)
    return matchRole && matchS
  })

  const roleColor = { employee: 'submitted', manager: 'review', admin: 'amber' }

  if (loading) return <><Header title="User Management" /><div className="content"><Loader /></div></>

  return (
    <>
      <Header title="User Management" subtitle="Create, manage and remove system users" />
      <div className="content">
        <div className="page">

          {/* Toolbar */}
          <div className="toolbar">
            <div className="toolbar-left">
              <div className="search-wrap">
                <span className="search-ico">🔍</span>
                <input placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} style={{ minWidth: 200 }} />
              </div>
              <select className="filter-sel" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
                <option value="All">All Roles</option>
                {ROLES.map(r => <option key={r} value={r} style={{ textTransform: 'capitalize' }}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
              </select>
            </div>
            <button className="btn btn-primary" onClick={() => setShowForm(s => !s)}>
              {showForm ? '✕ Cancel' : '+ New User'}
            </button>
          </div>

          {/* Create Form */}
          {showForm && (
            <form className="panel" onSubmit={handleCreate}>
              <div className="panel-hd"><h3>👤 Create New User</h3></div>
              <div className="form-grid">
                <div className="field">
                  <label>Full Name *</label>
                  <input name="name" value={form.name} onChange={handle} placeholder="e.g. Priya Sharma" className={errors.name ? 'err' : ''} />
                  {errors.name && <span className="field-err">{errors.name}</span>}
                </div>
                <div className="field">
                  <label>Email *</label>
                  <input name="email" type="email" value={form.email} onChange={handle} placeholder="user@company.com" className={errors.email ? 'err' : ''} />
                  {errors.email && <span className="field-err">{errors.email}</span>}
                </div>
                <div className="field">
                  <label>Password *</label>
                  <input name="password" type="password" value={form.password} onChange={handle} placeholder="Min 6 characters" className={errors.password ? 'err' : ''} />
                  {errors.password && <span className="field-err">{errors.password}</span>}
                </div>
                <div className="field">
                  <label>Role *</label>
                  <select name="role" value={form.role} onChange={handle}>
                    {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Employee ID</label>
                  <input name="employee_id" value={form.employee_id} onChange={handle} placeholder="e.g. EMP005" />
                </div>
                <div className="field">
                  <label>Department</label>
                  <select name="department" value={form.department} onChange={handle}>
                    <option value="">— Select —</option>
                    {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Creating...' : '✅ Create User'}</button>
              </div>
            </form>
          )}

          {/* Users Table */}
          {filtered.length === 0
            ? <Empty title="No users found" />
            : (
              <div className="tbl-wrap">
                <div className="tbl-hd">
                  <div className="tbl-title">👥 System Users <span className="tbl-cnt">{filtered.length}</span></div>
                </div>
                <table>
                  <thead><tr><th>#</th><th>User</th><th>Email</th><th>Role</th><th>Employee ID</th><th>Department</th><th>Joined</th><th>Actions</th></tr></thead>
                  <tbody>
                    {filtered.map((u, i) => (
                      <tr key={u.id}>
                        <td className="mono" style={{ color: 'var(--muted)', fontSize: 12 }}>{i + 1}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                            <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,#3b82f6,#7c3aed)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 11, flexShrink: 0 }}>
                              {u.name?.charAt(0).toUpperCase()}
                            </div>
                            <div style={{ fontWeight: 600 }}>{u.name}</div>
                          </div>
                        </td>
                        <td style={{ fontSize: 12, color: 'var(--text-2)' }}>{u.email}</td>
                        <td><span className={`badge ${roleColor[u.role] || 'submitted'}`}>{u.role}</span></td>
                        <td className="mono" style={{ fontSize: 12 }}>{u.employee_id || '—'}</td>
                        <td style={{ fontSize: 12 }}>{u.department || '—'}</td>
                        <td className="mono" style={{ fontSize: 11, color: 'var(--muted)' }}>
                          {u.created_at ? new Date(u.created_at).toLocaleDateString('en-IN') : '—'}
                        </td>
                        <td>
                          <button className="btn btn-xs btn-danger" onClick={() => setDelId(u.id)}>🗑 Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }

          <ConfirmModal isOpen={!!delId} title="Delete User" message="This will permanently delete the user account. This action cannot be undone." onConfirm={handleDelete} onCancel={() => setDelId(null)} />
        </div>
      </div>
    </>
  )
}
