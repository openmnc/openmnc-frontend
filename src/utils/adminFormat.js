// Display-only helpers for the admin console. They never change values sent to the API.
const SPECIAL = { b2b: 'B2B', b2c: 'B2C', ai: 'AI', seo: 'SEO', aeo: 'AEO', geo: 'GEO', hr: 'HR', url: 'URL', id: 'ID', ifsc: 'IFSC', pan: 'PAN', utm: 'UTM', cc: 'CC' }

export function label(value) {
  if (value === null || value === undefined) return ''
  const text = String(value).trim()
  if (!text) return ''
  if (/[A-Z]/.test(text)) return text
  const words = text.replace(/_/g, ' ').split(' ').map(w => SPECIAL[w] || w)
  const out = words.join(' ')
  return out.charAt(0).toUpperCase() + out.slice(1)
}

function toDate(value) {
  if (!value) return null
  const d = value instanceof Date ? value : new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatDate(value) {
  const d = toDate(value)
  if (!d) return value ? String(value) : ''
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDateTime(value) {
  const d = toDate(value)
  if (!d) return value ? String(value) : ''
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
}
