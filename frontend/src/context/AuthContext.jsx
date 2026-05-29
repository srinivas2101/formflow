// context/AuthContext.jsx — Global authentication state

import React, { createContext, useContext, useState, useCallback } from 'react'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

const loadUser = () => {
  try {
    const raw = localStorage.getItem('ff_user')
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(loadUser)

  const login = useCallback(async (email, password) => {
    const { data } = await authAPI.login({ email, password })
    localStorage.setItem('ff_token', data.access_token)
    localStorage.setItem('ff_user', JSON.stringify(data))
    setUser(data)
    return data
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('ff_token')
    localStorage.removeItem('ff_user')
    setUser(null)
    toast.success('Logged out successfully')
  }, [])

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
