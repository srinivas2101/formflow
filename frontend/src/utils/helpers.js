// utils/helpers.js

export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export const formatDate = (str) => {
  if (!str) return '—'
  return new Date(str).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export const truncate = (text, max = 60) => {
  if (!text) return ''
  return text.length > max ? text.slice(0, max) + '…' : text
}
