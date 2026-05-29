// components/common/StatCard.jsx
import React from 'react'
export function StatCard({ label, value, icon, color = 'blue', sub }) {
  return (
    <div className={`stat-card ${color}`}>
      <div className="stat-top">
        <div className="stat-icon">{icon}</div>
      </div>
      <div className="stat-lbl">{label}</div>
      <div className="stat-val">{value ?? 0}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  )
}

// components/common/StatusBadge.jsx
export function StatusBadge({ status }) {
  if (!status) return null
  const cls = {
    'Submitted':            'submitted',
    'Under Review':         'review',
    'Approved':             'approved',
    'Rejected':             'rejected',
    'Draft':                'draft',
    'Verification Pending': 'review',
    'Client Onboarded':     'completed',
    'Documents Pending':    'amber',
    'Training Pending':     'review',
    'Completed':            'completed',
    'Reviewed':             'completed',
  }[status] || 'submitted'
  return <span className={`badge ${cls}`}>{status}</span>
}

// components/common/Loader.jsx
export function Loader({ label = 'Loading...' }) {
  return (
    <div className="spinner-wrap">
      <div className="spinner" />
      <p>{label}</p>
    </div>
  )
}

// components/common/Empty.jsx
export function Empty({ title = 'No data found', message, action }) {
  return (
    <div className="empty">
      <div className="empty-ico">📭</div>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {action}
    </div>
  )
}

// components/common/ConfirmModal.jsx
export function ConfirmModal({ isOpen, title = 'Confirm', message, onConfirm, onCancel }) {
  if (!isOpen) return null
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">{title}</div>
        <div className="modal-msg">{message}</div>
        <div className="modal-actions">
          <button className="btn btn-ghost btn-sm" onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger btn-sm" onClick={onConfirm}>Confirm</button>
        </div>
      </div>
    </div>
  )
}
