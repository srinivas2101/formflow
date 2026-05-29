// components/common/Header.jsx

import React from 'react'
import { useAuth } from '../../context/AuthContext'

export default function Header({ title, subtitle }) {
  const { user } = useAuth()
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })

  return (
    <header className="header">
      <div>
        <h2>{title}</h2>
        {subtitle && <div className="header-sub">{subtitle}</div>}
      </div>
      <div className="header-right">
        <span className="hdr-date">{today}</span>
        <span className={`role-chip ${user?.role}`}>{user?.role}</span>
      </div>
    </header>
  )
}
