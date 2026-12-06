import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react'
import { PRIMARY_SERVICES, ENGINEERING_PILLARS } from './navigation/navigationData.js'
import '../styles/navigation.css'

const NAV_LINKS = [
  { to: '/services/custom-web-app-engineering#discovery', label: 'Process', matchPath: '/process' },
  { to: '/blog', label: 'Blog' },
  { to: '/careers', label: 'Careers' },
]
const SERVICES_MENU = [...PRIMARY_SERVICES, ...ENGINEERING_PILLARS]

export default function Navbar() {
  const [servicesOpen, setServicesOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileServicesOpen, setMobileServicesOpen] = useState(true)

  const headerRef = useRef(null)
  const dropdownRef = useRef(null)
  const servicesTriggerRef = useRef(null)
  const mobileMenuBtnRef = useRef(null)
  const scrollStartY = useRef(0)

  const location = useLocation()
  const reduceMotion = useReducedMotion()

  // Close menus on route or hash navigation
  useEffect(() => {
    setServicesOpen(false)
    setMobileOpen(false)
    setMobileServicesOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (!mobileOpen) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    const closeOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) setMobileOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.removeEventListener('pointerdown', closeOutside)
    }
  }, [mobileOpen])

  // Auto-retract on pointerdown outside trigger + dropdown, Escape key, and page scroll
  useEffect(() => {
    if (!servicesOpen) return undefined

    scrollStartY.current = window.scrollY

    const handlePointerDown = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setServicesOpen(false)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setServicesOpen(false)
        servicesTriggerRef.current?.focus()
      }
    }

    const handleScroll = () => {
      if (Math.abs(window.scrollY - scrollStartY.current) > 8) {
        setServicesOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [servicesOpen])

  // Reset mobile menu when resizing across desktop breakpoint
  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 1024px)')
    const handleViewportChange = () => {
      setMobileOpen(false)
      setServicesOpen(false)
    }
    desktopQuery.addEventListener('change', handleViewportChange)
    return () => desktopQuery.removeEventListener('change', handleViewportChange)
  }, [])

  // Lock background scroll & trap inertness when mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return undefined
    const previousOverflow = document.body.style.overflow
    const backgroundNodes = [...document.querySelectorAll('main, footer, .skip-link')]
    const previousInert = backgroundNodes.map((node) => node.inert)
    backgroundNodes.forEach((node) => {
      node.inert = true
    })
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
      backgroundNodes.forEach((node, index) => {
        node.inert = previousInert[index]
      })
    }
  }, [mobileOpen])

  function handleHeaderKeyDown(event) {
    if (event.key === 'Escape' && mobileOpen) {
      setMobileOpen(false)
      mobileMenuBtnRef.current?.focus()
      event.stopPropagation()
    }
    if (event.key === 'Tab' && mobileOpen && headerRef.current) {
      const focusables = [
        ...headerRef.current.querySelectorAll('a[href], button:not([disabled])'),
      ].filter((el) => el.getClientRects().length)
      const first = focusables[0]
      const last = focusables.at(-1)
      if (!first || !last) return
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
  }

  const isServicesRoute =
    location.pathname.startsWith('/services') || location.pathname.startsWith('/solutions')
  const isProcessActive =
    location.pathname === '/services/custom-web-app-engineering' &&
    (location.hash === '#discovery' || location.hash === '#pipeline')

  const springTransition = reduceMotion
    ? { duration: 0 }
    : { type: 'spring', stiffness: 360, damping: 28, mass: 0.72 }

  return (
    <header className="site-header" ref={headerRef} onKeyDown={handleHeaderKeyDown}>
      <nav className="nav-shell" aria-label="Main Navigation">
        <Link to="/" className="nav-brand" aria-label="OpenMNC home">
          <img src="/logo.webp" alt="" width="24" height="24" />
          <span>
            OPEN <span>MNC</span>
          </span>
        </Link>

        <div className="nav-desktop">
          {/* ARIA Disclosure Pattern for Services Dropdown */}
          <div
            className="nav-group"
            ref={dropdownRef}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setServicesOpen(false)
              }
            }}
          >
            <button
              ref={servicesTriggerRef}
              type="button"
              className={`nav-link ${servicesOpen || (isServicesRoute && !isProcessActive) ? 'is-active' : ''}`}
              aria-expanded={servicesOpen}
              aria-controls="services-menu"
              onClick={() => setServicesOpen((prev) => !prev)}
            >
              Services
              <ChevronDown
                size={14}
                className={servicesOpen ? 'nav-chevron-open' : ''}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {servicesOpen && (
                <motion.div
                  id="services-menu"
                  className="nav-panel glass-neu-card"
                  initial={reduceMotion ? false : { height: 0, opacity: 0, y: -6 }}
                  animate={{ height: 'auto', opacity: 1, y: 0 }}
                  exit={{ height: 0, opacity: 0, transition: { duration: 0 } }}
                  transition={springTransition}
                >
                  <ul className="nav-menu-list">
                    {SERVICES_MENU.map((item) => {
                      const active = location.pathname === item.to
                      return (
                        <li key={item.to}>
                          <Link
                            to={item.to}
                            className={`nav-service-item ${active ? 'is-current' : ''}`}
                            onClick={() => setServicesOpen(false)}
                          >
                            <span className="nav-service-title">{item.label}</span>
                            {item.badge && <span className="nav-service-badge">{item.badge}</span>}
                            <span className="nav-service-desc">{item.desc}</span>
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                  <div className="nav-menu-footer">
                    <Link
                      to="/services"
                      className="nav-all-link"
                      onClick={() => setServicesOpen(false)}
                    >
                      Explore all services &amp; pillars
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {NAV_LINKS.map((item) =>
            item.label === 'Process' ? (
              <Link
                key={item.label}
                to={item.to}
                className={`nav-link ${isProcessActive ? 'is-active' : ''}`}
                onClick={() => {
                  if (location.pathname === '/services/custom-web-app-engineering') {
                    document.getElementById('discovery')?.scrollIntoView({ behavior: 'smooth' })
                  }
                }}
              >
                {item.label}
              </Link>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ),
          )}
        </div>

        <div className="nav-actions">
          <Link className="nav-cta glass-neu-btn" to="/contact">
            Book Discovery Call
          </Link>
          <button
            ref={mobileMenuBtnRef}
            type="button"
            className="nav-toggle"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => {
              setMobileOpen((prev) => {
                if (!prev) setMobileServicesOpen(true)
                return !prev
              })
              setServicesOpen(false)
            }}
          >
            {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div className="nav-mobile-backdrop" aria-hidden="true" onClick={() => setMobileOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, pointerEvents: 'none', transition: { duration: 0 } }} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile Navigation"
            className="nav-mobile"
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0 } }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
          >
            <div className="nav-mobile-group">
              <button
                type="button"
                className="nav-mobile-heading"
                aria-expanded={mobileServicesOpen}
                aria-controls="mobile-services-menu"
                onClick={() => setMobileServicesOpen((prev) => !prev)}
              >
                Services
                <ChevronDown
                  size={18}
                  className={mobileServicesOpen ? 'nav-chevron-open' : ''}
                  aria-hidden="true"
                />
              </button>
              {mobileServicesOpen && (
                <ul id="mobile-services-menu" className="nav-mobile-list">
                  {SERVICES_MENU.map((item) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className={`nav-service-item ${location.pathname === item.to ? 'is-current' : ''}`}
                        onClick={() => { setMobileOpen(false); setMobileServicesOpen(false) }}
                      >
                        <span className="nav-service-title">{item.label}</span>
                        {item.badge && <span className="nav-service-badge">{item.badge}</span>}
                        <span className="nav-service-desc">{item.desc}</span>
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      to="/services"
                      className="nav-all-link"
                      onClick={() => setMobileOpen(false)}
                    >
                      Explore all services &amp; pillars
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  </li>
                </ul>
              )}
            </div>

            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="nav-mobile-link"
                onClick={() => setMobileOpen(false)}
              >
                <span>{item.label}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            ))}

            <Link
              to="/contact"
              className="nav-mobile-cta glass-neu-btn"
              onClick={() => setMobileOpen(false)}
            >
              Book Discovery Call
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
