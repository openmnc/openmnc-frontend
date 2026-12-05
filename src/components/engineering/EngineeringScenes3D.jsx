import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

const LazyHeroCanvas = lazy(() =>
  import('./EngineeringCanvases.jsx').then((m) => ({ default: m.HeroArchitectureCanvas })),
)
const LazyDiscoveryCanvas = lazy(() =>
  import('./EngineeringCanvases.jsx').then((m) => ({ default: m.DiscoveryNodeGraphCanvas })),
)
const LazyPipelineCanvas = lazy(() =>
  import('./EngineeringCanvases.jsx').then((m) => ({ default: m.PipelineClusterCanvas })),
)
const LazyVaultCanvas = lazy(() =>
  import('./EngineeringCanvases.jsx').then((m) => ({ default: m.VaultKeyCanvas })),
)
const LazyCrystalOrbCanvas = lazy(() =>
  import('./EngineeringCanvases.jsx').then((m) => ({ default: m.CrystalOrbCanvas })),
)

class CanvasBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function LazyScene3D({ fallback, children, immediate = false }) {
  const hostRef = useRef(null)
  const reduced = useReducedMotion()
  const [desktop, setDesktop] = useState(false)
  const [inView, setInView] = useState(immediate)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const sync = () => setDesktop(mq.matches && !document.hidden)
    sync()
    mq.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      mq.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  useEffect(() => {
    if (immediate || !hostRef.current) return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? false)
      },
      { rootMargin: '220px 0px' },
    )
    observer.observe(hostRef.current)
    return () => observer.disconnect()
  }, [immediate])

  const shouldRender3D = desktop && !reduced && inView

  return (
    <div ref={hostRef} className="eng-canvas-host">
      {shouldRender3D ? (
        <CanvasBoundary fallback={fallback}>
          <Suspense fallback={fallback}>{children}</Suspense>
        </CanvasBoundary>
      ) : (
        fallback
      )}
    </div>
  )
}

/* ─── STATIC FALLBACK SVGs (Mobile / Reduced Motion / Instant Paint) ─────── */
function HeroCubeFallback() {
  return (
    <svg viewBox="0 0 420 340" className="eng-svg-fallback" aria-hidden="true">
      <defs>
        <linearGradient id="engCubeGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#77e1ff" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#7060ff" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#402dc4" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      {[0, 44, 88].map((dy, idx) => (
        <polygon
          key={dy}
          points={`210,${64 + dy} 312,${114 + dy} 210,${164 + dy} 108,${114 + dy}`}
          fill="url(#engCubeGrad)"
          fillOpacity={0.22 + idx * 0.08}
          stroke="#98b4ff"
          strokeWidth="1.5"
        />
      ))}
      <circle cx="210" cy="88" r="14" fill="#a2f0ff" opacity="0.85" />
    </svg>
  )
}

function DiscoveryGraphFallback() {
  return (
    <svg viewBox="0 0 420 320" className="eng-svg-fallback" aria-hidden="true">
      <line x1="210" y1="160" x2="90" y2="95" stroke="#7d8cff" strokeWidth="2" strokeDasharray="4 4" />
      <line x1="210" y1="160" x2="330" y2="105" stroke="#78e0ff" strokeWidth="2" />
      <line x1="210" y1="160" x2="310" y2="235" stroke="#967aff" strokeWidth="2" strokeDasharray="4 4" />
      <line x1="210" y1="160" x2="105" y2="230" stroke="#78e0ff" strokeWidth="2" />
      <rect x="176" y="132" width="68" height="56" rx="12" fill="#5e52f0" fillOpacity="0.45" stroke="#98a8ff" />
      <ellipse cx="90" cy="86" rx="28" ry="14" fill="#685eff" fillOpacity="0.5" stroke="#a6b2ff" />
      <ellipse cx="330" cy="96" rx="28" ry="14" fill="#5ad3ff" fillOpacity="0.45" stroke="#9deaff" />
      <ellipse cx="310" cy="226" rx="28" ry="14" fill="#7c63ff" fillOpacity="0.45" stroke="#b3a6ff" />
      <rect x="74" y="212" width="58" height="32" rx="8" fill="#1e1b3a" stroke="#78baff" />
      <text x="103" y="232" textAnchor="middle" fill="#b7deff" fontSize="11" fontWeight="600">API</text>
    </svg>
  )
}

function PipelineFallback() {
  return (
    <svg viewBox="0 0 420 320" className="eng-svg-fallback" aria-hidden="true">
      {[75, 130, 185, 240].map((y, idx) => (
        <path
          key={y}
          d={`M 18 ${y} C 110 ${y}, 145 160, 225 160`}
          fill="none"
          stroke={idx % 2 === 0 ? '#79e0ff' : '#9b7dff'}
          strokeWidth="2.2"
          strokeDasharray="6 4"
        />
      ))}
      <rect x="220" y="118" width="76" height="84" rx="14" fill="#5d4ef0" fillOpacity="0.4" stroke="#99abff" />
      <ellipse cx="348" cy="116" rx="30" ry="14" fill="#5ad3ff" fillOpacity="0.45" stroke="#9deaff" />
      <ellipse cx="348" cy="204" rx="30" ry="14" fill="#7e65ff" fillOpacity="0.45" stroke="#b6a8ff" />
    </svg>
  )
}

function VaultFallback() {
  return (
    <svg viewBox="0 0 260 200" className="eng-svg-fallback" aria-hidden="true">
      <rect x="65" y="42" width="110" height="110" rx="20" fill="#5c56db" fillOpacity="0.35" stroke="#8de8ff" strokeWidth="1.8" />
      <circle cx="120" cy="97" r="24" fill="none" stroke="#9ef0ff" strokeWidth="3" />
      <circle cx="182" cy="74" r="14" fill="none" stroke="#b6f6ff" strokeWidth="3" />
      <line x1="182" y1="88" x2="182" y2="142" stroke="#b6f6ff" strokeWidth="4" strokeLinecap="round" />
      <line x1="182" y1="130" x2="196" y2="130" stroke="#b6f6ff" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

function CrystalOrbFallback({ glowHex = '#8873ff' }) {
  return (
    <svg viewBox="0 0 360 320" className="eng-svg-fallback" aria-hidden="true">
      <defs>
        <radialGradient id="orbGlow">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="45%" stopColor={glowHex} stopOpacity="0.7" />
          <stop offset="100%" stopColor="#1b1540" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="180" cy="160" r="110" fill="url(#orbGlow)" opacity="0.5" />
      <ellipse cx="180" cy="160" rx="126" ry="44" transform="rotate(-24 180 160)" fill="none" stroke="#b3a6ff" strokeWidth="2.5" opacity="0.75" />
      <ellipse cx="180" cy="160" rx="134" ry="48" transform="rotate(28 180 160)" fill="none" stroke="#7de4ff" strokeWidth="1.8" strokeDasharray="5 5" opacity="0.7" />
      <circle cx="180" cy="160" r="64" fill="url(#orbGlow)" stroke="#d2caff" strokeWidth="1.5" />
    </svg>
  )
}

/* ─── EXPORTED COMPOSITE VISUALS ──────────────────────────────────────────── */
export function HeroArchitectureVisual() {
  return (
    <div className="eng-hero-visual">
      <div className="eng-hero-cube-stage">
        <LazyScene3D immediate fallback={<HeroCubeFallback />}>
          <LazyHeroCanvas />
        </LazyScene3D>
      </div>

      {/* Glass Web & Mobile Wireframes matching Frame 1 */}
      <div className="eng-wireframe-browser glass-neu-card" aria-hidden="true">
        <div className="eng-wf-bar">
          <span />
          <span />
          <span />
        </div>
        <div className="eng-wf-hero-block" />
        <div className="eng-wf-cols">
          <div />
          <div />
          <div />
        </div>
        <div className="eng-wf-code">
          <span className="w-4/5" />
          <span className="w-3/5" />
        </div>
      </div>

      <div className="eng-wireframe-mobile glass-neu-card" aria-hidden="true">
        <div className="eng-wf-notch" />
        <div className="eng-wf-mob-card" />
        <div className="eng-wf-mob-line" />
        <div className="eng-wf-mob-line short" />
        <div className="eng-wf-mob-pill" />
      </div>
    </div>
  )
}

export function DiscoveryNodeGraphVisual({ activeStep }) {
  return (
    <div className="eng-stage-box">
      <LazyScene3D fallback={<DiscoveryGraphFallback />}>
        <LazyDiscoveryCanvas activeStep={activeStep} />
      </LazyScene3D>
      <div className="eng-node-badge badge-top" aria-hidden="true">API Gateway</div>
      <div className="eng-node-badge badge-bottom" aria-hidden="true">Schema Lock</div>
    </div>
  )
}

export function PipelineClusterVisual({ activeSprint }) {
  return (
    <div className="eng-stage-box">
      <LazyScene3D fallback={<PipelineFallback />}>
        <LazyPipelineCanvas activeSprint={activeSprint} />
      </LazyScene3D>
      <div className="eng-node-badge badge-top" aria-hidden="true">CI / CD Stream</div>
      <div className="eng-node-badge badge-bottom" aria-hidden="true">Zero-Downtime Deploy</div>
    </div>
  )
}

export function VaultKeyVisual() {
  return (
    <div className="eng-vault-stage">
      <LazyScene3D fallback={<VaultFallback />}>
        <LazyVaultCanvas />
      </LazyScene3D>
    </div>
  )
}

export function CrystalOrbVisual({ preset, activeCategory }) {
  return (
    <div className="eng-orb-stage">
      <LazyScene3D fallback={<CrystalOrbFallback glowHex={preset.glowHex} />}>
        <LazyCrystalOrbCanvas preset={preset} />
      </LazyScene3D>
      <div className="eng-orb-telemetry glass-neu-card" aria-live="polite">
        <span className="eng-orb-dot" style={{ backgroundColor: preset.glowHex, boxShadow: `0 0 12px ${preset.glowHex}` }} />
        <span>Active State: <strong>{activeCategory}</strong></span>
      </div>
    </div>
  )
}
