import { Component, lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUpRight, Code2, Layers3, Pause, Play, ShieldCheck } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'

const ParticleSculpture = lazy(() => import('./ParticleSculpture.jsx'))
function StaticSculpture() {
  return <svg viewBox="0 0 600 600" className="sculpture-fallback" aria-hidden="true">
    <defs><linearGradient id="orbit-color"><stop stopColor="#78e0ff" /><stop offset=".45" stopColor="#8873ff" /><stop offset="1" stopColor="#e2aaff" /></linearGradient></defs>
    {Array.from({ length: 24 }, (_, i) => <ellipse key={i} cx="300" cy="300" rx={178 + i * 1.5} ry={65 + i * 2.6} transform={`rotate(${i * 7.5} 300 300)`} fill="none" stroke="url(#orbit-color)" strokeWidth="1.3" strokeDasharray="1 4" opacity=".8" />)}
  </svg>
}
class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <StaticSculpture /> : this.props.children }
}
export default function PremiumHero() {
  const reduced = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [paused, setPaused] = useState(false)
  const [idleReady, setIdleReady] = useState(false)
  useEffect(() => {
    if (navigator.connection?.saveData) return
    const ready = () => setIdleReady(true)
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(ready, { timeout: 3000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(ready, 1500)
    return () => window.clearTimeout(id)
  }, [])
  useEffect(() => {
    const desktop = matchMedia('(min-width: 768px)')
    const update = () => setEnabled(desktop.matches && !document.hidden)
    update()
    desktop.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    return () => { desktop.removeEventListener('change', update); document.removeEventListener('visibilitychange', update) }
  }, [])
  return <section className="premium-hero" aria-labelledby="premium-title">
    <div className="hero-grid" aria-hidden="true" />
    <div className="premium-hero-inner">
      <motion.div className="hero-copy" initial={reduced ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65 }}>
        <span className="premium-eyebrow"><span className="status-dot" /> Independent thinking. Serious engineering.</span>
        <h1 id="premium-title">Your next<br />big idea.<br /><span>Engineered.</span></h1>
        <p>Custom software, web & mobile apps.<br />From ambitious first build to your next million users—we make the complex work.</p>
        <div className="premium-actions"><Link to="/contact" className="premium-button">Build with OpenMNC <ArrowUpRight size={18} /></Link><a href="#our-solutions" className="premium-text-link">Explore our work <ArrowDown size={16} /></a></div>
        <div className="hero-assurances"><span><ShieldCheck size={15} /> Your code. Your ownership.</span><span>India → Worldwide</span></div>
      </motion.div>
      <div className="hero-art">
        <div className="sculpture-stage">
          {enabled && idleReady && !reduced && !paused ? <SceneBoundary><Suspense fallback={<StaticSculpture />}><ParticleSculpture /></Suspense></SceneBoundary> : <StaticSculpture />}
        </div>
        <div className="orbital-label label-top"><span className="label-icon"><Code2 size={17} /></span><span>Built to evolve<small>Software / Systems / Scale</small></span></div>
        <div className="orbital-label label-bottom"><span className="label-icon"><Layers3 size={17} /></span><span>Complexity, connected.<small>One engineering partner.</small></span><svg viewBox="0 0 80 28" width="75" aria-hidden="true"><path d="M1 25 12 18 22 21 32 9 42 14 52 5 62 9 78 1" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg></div>
        {enabled && !reduced && <button className="scene-toggle" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play visual animation' : 'Pause visual animation'}>{paused ? <Play size={14} /> : <Pause size={14} />}{paused ? 'Play' : 'Pause'} visual</button>}
      </div>
    </div>
    <div className="hero-bottom"><span>01 / THE POSSIBILITIES</span><a href="#our-solutions">Scroll to discover <ArrowDown size={15} /></a><span>ENGINEERING WITH INTENT</span></div>
  </section>
}
