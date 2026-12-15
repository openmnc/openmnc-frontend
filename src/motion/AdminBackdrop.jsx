import { useEffect, useRef } from 'react'

/**
 * Interactive particle backdrop for the admin console.
 * `variant="login"` fills the viewport behind the sign-in card.
 * `variant="header"` sits behind a page heading as a quiet band.
 * The field follows the admin's own light/dark choice, not the public site's.
 */
export default function AdminBackdrop({ theme = 'dark', variant = 'login', shape = 'globe' }) {
  const ref = useRef(null)
  const fieldRef = useRef(null)

  useEffect(() => {
    const host = ref.current
    if (!host) return undefined
    let cancelled = false
    const pointerTarget = host.parentElement || host
    import('./particleField.js').then(({ mountParticleField }) => {
      if (cancelled || !host.isConnected) return
      fieldRef.current = mountParticleField(host, variant === 'login'
        ? { shape, anchor: 'right', density: 0.9, opacity: 0.9, seed: 11, theme, pointerTarget }
        : { shape: 'constellation', anchor: 'full', density: 0.32, opacity: 0.55, seed: 5, theme, pointerTarget })
      host.classList.add('is-ready')
    }).catch(() => {})
    return () => {
      cancelled = true
      fieldRef.current?.dispose()
      fieldRef.current = null
    }
  }, [variant, shape])

  useEffect(() => { fieldRef.current?.setTheme?.(theme) }, [theme])

  return <div ref={ref} className={`omc-admin-backdrop omc-admin-backdrop--${variant}`} aria-hidden="true" />
}
