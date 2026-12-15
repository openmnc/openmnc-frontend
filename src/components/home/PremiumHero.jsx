import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Pause, Play, ShieldCheck } from 'lucide-react'

// What the company actually does, in the words used on the service pages.
const WORK = [
  { n: '01', title: 'Custom web & app engineering', line: 'Platforms and mobile apps, built by one team and handed over with full ownership.', to: '/services/custom-web-app-engineering' },
  { n: '02', title: 'AI-built app audit & fixing', line: 'Prototypes from Cursor, Bolt or Lovable made secure and ready for real users.', to: '/services/vibe-coded-app-audit-and-fixing' },
  { n: '03', title: 'Social media growth systems', line: 'Short-form content and lead capture that connect your brand to its next customer.', to: '/services/social-media-growth-systems' },
  { n: '04', title: 'Free career guidance', line: 'Practical direction for students after Class 12, without the brokerage.', to: '/career-guidance' },
]

// Shown instantly while the 3D scene loads, and kept for visitors who should not get motion.
function Poster() {
  return (
    <svg className="hero-poster" viewBox="0 0 400 400" aria-hidden="true">
      <g fill="none" stroke="#e6cf9f" strokeWidth="1.4" strokeDasharray="1 5" strokeLinecap="round" opacity=".85">
        <circle cx="150" cy="200" r="112" /><circle cx="150" cy="200" r="96" opacity=".5" />
      </g>
      <g fill="none" stroke="#bfd6ff" strokeWidth="1.4" strokeDasharray="1 5" strokeLinecap="round" opacity=".85">
        <ellipse cx="250" cy="200" rx="112" ry="30" /><ellipse cx="250" cy="200" rx="96" ry="22" opacity=".5" />
      </g>
    </svg>
  )
}

function canRunScene() {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (navigator.connection?.saveData) return false
  const lowPower = (navigator.hardwareConcurrency || 4) < 4 || (navigator.deviceMemory || 4) < 4
  return !lowPower
}

export default function PremiumHero() {
  const stage = useRef(null)
  const scene = useRef(null)
  const [live, setLive] = useState(false)
  const [paused, setPaused] = useState(false)
  const [eligible, setEligible] = useState(false)

  useEffect(() => {
    if (!canRunScene()) return undefined
    setEligible(true)
    let cancelled = false
    const start = async () => {
      try {
        const { mountHeroScene } = await import('./heroScene.js')
        if (cancelled || !stage.current) return
        const small = window.matchMedia('(max-width: 767px)').matches
        scene.current = mountHeroScene(stage.current, { particles: small ? 3800 : 9000, dprCap: small ? 1.25 : 1.5 })
        if (scene.current) setLive(true)
      } catch { /* the poster stays; nothing is lost */ }
    }
    // Text paints first. The 3D code is only fetched once the browser is idle.
    const idle = 'requestIdleCallback' in window
    const handle = idle ? window.requestIdleCallback(start, { timeout: 2500 }) : window.setTimeout(start, 1200)
    return () => {
      cancelled = true
      if (idle) window.cancelIdleCallback(handle)
      else window.clearTimeout(handle)
      scene.current?.dispose()
      scene.current = null
    }
  }, [])

  const toggle = () => {
    if (!scene.current) return
    if (paused) scene.current.resume()
    else scene.current.pause()
    setPaused(!paused)
  }

  return (
    <section className="premium-hero ed-hero" aria-labelledby="premium-title">
      <div className="ed-hero-inner">
        <div className="hero-copy">
          <p className="ed-label">Independent thinking. Serious engineering.</p>
          <h1 id="premium-title">
            Your next big idea,
            <em> engineered.</em>
          </h1>
          <p className="ed-lede">
            Custom software, web and mobile apps. From the first ambitious build to your next million users, we make the complex work.
          </p>
          <div className="ed-actions">
            <Link to="/contact" className="ed-button">Build with OpenMNC <ArrowUpRight size={18} aria-hidden="true" /></Link>
            <a href="#what-we-do" className="ed-link">See what we do <ArrowRight size={16} aria-hidden="true" /></a>
          </div>
          <p className="ed-assure">
            <span><ShieldCheck size={15} aria-hidden="true" /> Your code. Your ownership.</span>
            <span>India to worldwide</span>
          </p>
        </div>

        <div className="ed-stage" ref={stage}>
          <div className={`ed-poster${live ? ' is-hidden' : ''}`}><Poster /></div>
          {live && (
            <button type="button" className="ed-pause" onClick={toggle} aria-label={paused ? 'Play visual animation' : 'Pause visual animation'}>
              {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
              {paused ? 'Play' : 'Pause'}
            </button>
          )}
          {eligible && !live && <span className="sr-only">Loading visual</span>}
        </div>
      </div>

      <nav className="ed-index" id="what-we-do" aria-label="What OpenMNC does">
        <p className="ed-label">What we do</p>
        <ol>
          {WORK.map((item) => (
            <li key={item.n}>
              <Link to={item.to}>
                <span className="ed-n">{item.n}</span>
                <span className="ed-text">
                  <strong>{item.title}</strong>
                  <span>{item.line}</span>
                </span>
                <ArrowRight size={18} aria-hidden="true" className="ed-arrow" />
              </Link>
            </li>
          ))}
        </ol>
      </nav>
    </section>
  )
}
