import { Component, lazy, Suspense, useEffect, useId, useRef, useState } from 'react'

const ParticleScene = lazy(() => import('./SettleParticleMorph.jsx'))
class VisualBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}
function StaticVisual({ variant }) {
  const id = useId().replace(/:/g, '')
  return <svg className="sg-static-art" viewBox="0 0 520 430" aria-hidden="true">
    <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#a5f2fa" /><stop offset=".45" stopColor="#9388f1" stopOpacity=".45" /><stop offset="1" stopColor="#c9b2ff" /></linearGradient></defs>
    <g fill="none" stroke={`url(#${id})`}><path opacity=".4" d="M55 280V80L230 110V310ZM325 290V145L460 160V310Z" /><path opacity=".5" d="m70 230 30-42 30 12 30-60 40 15M342 263l24-25 26 12 20-40 30-12" />
    {variant === 'play' ? <g strokeWidth="9" strokeLinejoin="round"><path fill={`url(#${id})`} fillOpacity=".3" d="m177 85 178 123-178 120Z" /><path d="m157 65 218 143-218 146Z" /><path d="m220 155 80 53-80 53Z" /></g> : variant === 'funnel' ? <g strokeWidth="5">{[0,1,2,3,4].map(i => <ellipse key={i} cx="260" cy={115+i*44} rx={110-i*20} ry={30-i*4} fill={`url(#${id})`} fillOpacity=".14" />)}<path d="m150 115 105 200h10l105-200" /></g> : variant === 'orb' ? <g><circle cx="260" cy="210" r="95" fill={`url(#${id})`} fillOpacity=".65" /><ellipse cx="260" cy="210" rx="157" ry="55" strokeWidth="3" transform="rotate(-32 260 210)" /><ellipse cx="260" cy="210" rx="145" ry="60" transform="rotate(35 260 210)" /></g> : <g strokeWidth="4"><path fill={`url(#${id})`} fillOpacity=".3" d="m260 90 110 62v120l-110 65-110-65V152Z" /><path d="m150 152 110 63 110-63m-110 63v122" />{variant === 'broadcast' && <circle cx="260" cy="215" r="45" strokeWidth="8" />}</g>}
    </g><g>{Array.from({ length: 65 }, (_, i) => <circle key={i} cx={310 + Math.sin(i*3.7)*135} cy={75+(i*37)%285} r={1+i%3} fill={i%2 ? '#a995ff' : '#87e9f7'} opacity={.25+(i%4)*.18} />)}</g>
  </svg>
}
export default function GrowthVisual({ variant, label, active = false }) {
  const ref = useRef(null)
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [pulse, setPulse] = useState(false)
  const [pressed, setPressed] = useState(false)
  // Selection changes give a short response, never lock the sculpture in dispersion.
  useEffect(() => {
    if (!active) { setPulse(false); return undefined }
    setPulse(true)
    const timer = window.setTimeout(() => setPulse(false), 850)
    return () => window.clearTimeout(timer)
  }, [active, label])
  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)')
    let supported = false
    try { const canvas = document.createElement('canvas'); const gl = canvas.getContext('webgl2') || canvas.getContext('webgl'); supported = !!gl; gl?.getExtension('WEBGL_lose_context')?.loseContext() } catch { /* Static artwork remains available. */ }
    const update = () => setEnabled(media.matches && supported)
    update(); media.addEventListener('change', update)
    let frame = 0
    const checkViewport = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const bounds = ref.current?.getBoundingClientRect()
        if (bounds) setVisible(bounds.bottom > -120 && bounds.top < window.innerHeight + 120)
      })
    }
    // Recheck actual bounds after scrolling: nested overflow and canvas layout changes
    // can leave an IntersectionObserver entry stale in embedded browsers.
    const observer = new IntersectionObserver(checkViewport, { rootMargin: '120px' })
    observer.observe(ref.current)
    window.addEventListener('scroll', checkViewport, { passive: true, capture: true })
    window.addEventListener('resize', checkViewport, { passive: true })
    checkViewport()
    return () => { media.removeEventListener('change', update); observer.disconnect(); cancelAnimationFrame(frame); window.removeEventListener('scroll', checkViewport, true); window.removeEventListener('resize', checkViewport) }
  }, [])
  const fallback = <StaticVisual variant={variant} />
  return <figure ref={ref} data-in-view={visible} className={`sg-visual sg-visual-${variant}`} onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}>
    <div className="sg-visual-glow" aria-hidden="true" />
    <div className="sg-art" aria-hidden="true">{enabled && visible ? <VisualBoundary fallback={fallback}><Suspense fallback={fallback}><ParticleScene variant={variant} active={hovered || pulse || pressed} /></Suspense></VisualBoundary> : fallback}</div>
    <figcaption><span className="sg-live-dot" />{label}</figcaption>
    {enabled && <button className="sg-motion-trigger" aria-label={`Disperse ${variant} sculpture`} aria-pressed={pressed} onClick={() => setPressed(value => !value)}>{pressed ? 'Tap to reform' : 'Hover or tap to explore'} <span aria-hidden="true">↗</span></button>}
  </figure>
}
