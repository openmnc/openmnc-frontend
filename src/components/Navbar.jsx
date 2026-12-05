import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, ChevronDown, Menu, MessageSquare, X } from 'lucide-react'
import GoogleReviewModal from './GoogleReviewModal.jsx'
import { settingsApi } from '../api/settings.js'
import { CORE_SOLUTIONS, ENGINEERING_PILLARS, CAREER_GUIDANCE_SERVICES } from './navigation/navigationData.js'
import '../styles/navigation.css'

const LINKS = [{ to: '/blog', label: 'Insights' }, { to: '/about', label: 'About' }, { to: '/careers', label: 'Careers' }]
const GROUPS = [
  { id: 'solutions', label: 'Solutions', sections: [{ title: 'Build & grow', items: CORE_SOLUTIONS }, { title: 'Specialized engineering', items: ENGINEERING_PILLARS }] },
  { id: 'guidance', label: 'Career guidance', sections: [{ title: 'Learn & progress', items: CAREER_GUIDANCE_SERVICES }] },
]
function GroupContent({ group }) {
  return <>{group.sections.map(section => <section key={section.title} className="nav-section" aria-label={section.title}>
    <h2 className="nav-section-title">{section.title}</h2>
    {section.items.map(item => <Link className="nav-service" key={item.to} to={item.to}>
      <span><strong>{item.label}</strong><span>{item.desc}</span></span><ArrowUpRight size={17} aria-hidden="true" />
    </Link>)}
  </section>)}{group.id === 'solutions' && <Link className="nav-all" to="/services">Explore all services <ArrowUpRight size={16} aria-hidden="true" /></Link>}</>
}
export default function Navbar() {
  const [open, setOpen] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [reviewUrl, setReviewUrl] = useState('')
  const header = useRef(null), menuButton = useRef(null), triggers = useRef({})
  const location = useLocation()
  const reduceMotion = useReducedMotion()
  useEffect(() => {
    let active = true
    settingsApi.getAll().then(res => { if (active) setReviewUrl(res.data?.google_review_url || '') }).catch(() => {})
    return () => { active = false }
  }, [])
  useEffect(() => { setOpen(null); setMobileOpen(false) }, [location.key])
  useEffect(() => {
    const outside = event => { if (!header.current?.contains(event.target)) setOpen(null) }
    const desktop = window.matchMedia('(min-width: 1024px)')
    const reset = () => { setMobileOpen(false); setOpen(null) }
    document.addEventListener('pointerdown', outside)
    desktop.addEventListener('change', reset)
    return () => { document.removeEventListener('pointerdown', outside); desktop.removeEventListener('change', reset) }
  }, [])
  useEffect(() => {
    if (!mobileOpen) return
    const overflow = document.body.style.overflow
    const background = [...document.querySelectorAll('main, footer, .skip-link')]
    const previous = background.map(element => element.inert)
    background.forEach(element => { element.inert = true })
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = overflow; background.forEach((element, i) => { element.inert = previous[i] }) }
  }, [mobileOpen])
  function onKeyDown(event) {
    if (event.key === 'Escape') {
      if (open) { triggers.current[open]?.focus(); setOpen(null) }
      else if (mobileOpen) { setMobileOpen(false); menuButton.current?.focus() }
      event.stopPropagation()
    }
    if (event.key === 'Tab' && mobileOpen) {
      const elements = [...header.current.querySelectorAll('a[href], button:not([disabled])')].filter(el => el.getClientRects().length)
      const first = elements[0], last = elements.at(-1)
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
  }
  const toggle = id => setOpen(current => current === id ? null : id)
  const transition = { duration: reduceMotion ? 0 : 0.18 }
  const activeGroup = location.pathname.startsWith('/career-guidance') ? 'guidance' : /^\/(services|solutions)/.test(location.pathname) ? 'solutions' : null
  return <>
    <header className="site-header" ref={header} onKeyDown={onKeyDown}>
      <nav className="nav-shell" aria-label="Main navigation">
        <Link to="/" className="nav-brand" aria-label="OpenMNC home"><img src="/logo.webp" alt="" width="32" height="32" /><span>Open<span>MNC</span></span></Link>
        <div className="nav-desktop">
          {GROUPS.map(group => <div className="nav-group" key={group.id} onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setOpen(current => current === group.id ? null : current)
          }}>
            <button type="button" className={`nav-link ${activeGroup === group.id ? 'is-active' : ''}`} ref={el => { triggers.current[group.id] = el }}
              aria-expanded={open === group.id} aria-controls={`desktop-${group.id}`} onClick={() => toggle(group.id)}>
              {group.label}<ChevronDown size={15} className={open === group.id ? 'nav-chevron-open' : ''} aria-hidden="true" />
            </button>
            <AnimatePresence>{open === group.id && <motion.div id={`desktop-${group.id}`} className="nav-panel glass-neu-card"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={transition}>
              <GroupContent group={group} />
            </motion.div>}</AnimatePresence>
          </div>)}
          {LINKS.map(link => <NavLink key={link.to} to={link.to} className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}>{link.label}</NavLink>)}
        </div>
        <div className="nav-actions">
          <button className="nav-review nav-desktop" type="button" onClick={() => setReviewOpen(true)} aria-label="Review OpenMNC on Google"><MessageSquare size={18} aria-hidden="true" /></button>
          <Link className="nav-cta glass-neu-btn" to="/contact">Book a call <ArrowUpRight size={16} aria-hidden="true" /></Link>
          <button className="nav-toggle" type="button" ref={menuButton} aria-expanded={mobileOpen} aria-controls="mobile-menu" aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => { setMobileOpen(value => !value); setOpen(null) }}>{mobileOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}</button>
        </div>
      </nav>
      <AnimatePresence>{mobileOpen && <motion.nav id="mobile-menu" aria-label="Mobile navigation" className="nav-mobile"
        initial={{ opacity: 0, y: reduceMotion ? 0 : -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={transition}>
        <div className="nav-mobile-intro">Explore OpenMNC<span>Technology. Growth. Careers.</span></div>
        {GROUPS.map(group => <div className="nav-mobile-group" key={group.id}>
          <button type="button" className="nav-mobile-heading" ref={el => { triggers.current[`mobile-${group.id}`] = el }} aria-expanded={open === `mobile-${group.id}`}
            aria-controls={`mobile-${group.id}`} onClick={() => toggle(`mobile-${group.id}`)}>{group.label}<ChevronDown size={18} className={open === `mobile-${group.id}` ? 'nav-chevron-open' : ''} aria-hidden="true" /></button>
          {open === `mobile-${group.id}` && <div id={`mobile-${group.id}`}><GroupContent group={group} /></div>}
        </div>)}
        {LINKS.map(link => <NavLink className="nav-mobile-link" key={link.to} to={link.to}>{link.label}<ArrowUpRight size={18} aria-hidden="true" /></NavLink>)}
        <Link className="nav-mobile-link" to="/contact">Contact & bookings<ArrowUpRight size={18} aria-hidden="true" /></Link>
        <button className="nav-mobile-review" type="button" onClick={() => { setMobileOpen(false); setReviewOpen(true) }}><MessageSquare size={18} aria-hidden="true" />Review OpenMNC on Google</button>
      </motion.nav>}</AnimatePresence>
    </header>
    <GoogleReviewModal isOpen={reviewOpen} onClose={() => setReviewOpen(false)} reviewUrl={reviewUrl} />
  </>
}
