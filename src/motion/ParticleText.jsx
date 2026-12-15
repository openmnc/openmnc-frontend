import { useEffect, useRef } from 'react'

// A word or number drawn in particles that scatter under the cursor and ripple on click.
// The real text is always in the page for readers and search engines; this is decoration.
export default function ParticleText({ text, className = '', seed = 404, density = 0.9 }) {
  const ref = useRef(null)
  useEffect(() => {
    const host = ref.current
    if (!host) return undefined
    let field = null
    let cancelled = false
    import('./particleField.js').then(({ mountParticleField }) => {
      if (cancelled || !host.isConnected) return
      field = mountParticleField(host, { shape: 'text', text, anchor: 'center', seed, density, spin: 0 })
    }).catch(() => {})
    return () => { cancelled = true; field?.dispose() }
  }, [text, seed, density])
  return <div ref={ref} className={`omc-particle-text ${className}`} aria-hidden="true" />
}
