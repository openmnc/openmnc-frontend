import { useCallback, useEffect, useState } from 'react'

// Site-wide light/dark theme for the public pages.
// Dark is the default so the original look stays exactly as it was.
// The saved choice is applied in index.html before first paint (no flash).
const KEY = 'openmnc_theme'

export function readTheme() {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export function applyTheme(theme) {
  const next = theme === 'light' ? 'light' : 'dark'
  const root = document.documentElement
  root.dataset.theme = next
  root.style.colorScheme = next
  try { localStorage.setItem(KEY, next) } catch { /* private mode */ }
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', next === 'light' ? '#f7f4ee' : '#0b0b10')
  window.dispatchEvent(new CustomEvent('omc-theme', { detail: next }))
}

export function useTheme() {
  const [theme, setTheme] = useState(readTheme)
  useEffect(() => {
    const sync = () => setTheme(readTheme())
    window.addEventListener('omc-theme', sync)
    const onStorage = (e) => { if (e.key === KEY && e.newValue) applyTheme(e.newValue) }
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('omc-theme', sync)
      window.removeEventListener('storage', onStorage)
    }
  }, [])
  const toggle = useCallback(() => {
    const root = document.documentElement
    root.classList.add('omc-theme-switching')
    applyTheme(readTheme() === 'light' ? 'dark' : 'light')
    window.setTimeout(() => root.classList.remove('omc-theme-switching'), 450)
  }, [])
  return { theme, toggle, isLight: theme === 'light' }
}
