import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin, Star, ArrowUpRight, MessageSquare } from 'lucide-react'
import GoogleReviewModal from './GoogleReviewModal.jsx'
import { settingsApi } from '../api/settings.js'
import { SERVICE_GROUPS, INDUSTRIES, LEGAL_LINKS } from './navigation/siteMap.js'
import '../styles/footer.css'

// Footer columns are grouped by what people search for. Names and routes come
// from one shared map (navigation/siteMap.js), so the menu and footer agree.
const linkOnly = (l) => ({ label: l.label, to: l.to })
const group = (id) => SERVICE_GROUPS.find((g) => g.id === id).links.map(linkOnly)

const FOOTER_SECTIONS = [
  {
    title: 'App development',
    links: [
      ...group('build').filter((l) => l.to !== '/solutions/custom-web-app-development'),
      ...group('fix'),
      ...group('launch'),
      ...group('maintain'),
    ],
  },
  {
    title: 'Business growth',
    links: [
      ...group('grow'),
      { label: 'Ordering websites & D2C apps', to: '/solutions/custom-web-app-development' },
      { label: 'In-house products', to: '/inhouse-products' },
      { label: 'All services', to: '/services' },
    ],
  },
  {
    title: 'Industries',
    links: INDUSTRIES.map((i) => ({ label: i.title, to: i.to })),
  },
  {
    title: 'Students & careers',
    links: [...group('learn'), { label: 'Track an application', to: '/careers/track' }],
  },
  {
    title: 'Company',
    links: [
      { label: 'About OpenMNC', to: '/about' },
      { label: 'Blog & guides', to: '/blog' },
      { label: 'Careers', to: '/careers' },
      { label: 'Contact & booking', to: '/contact' },
    ],
    review: true,
  },
]

export default function Footer() {
  const year = new Date().getFullYear()
  const [reviewModalOpen, setReviewModalOpen] = useState(false)
  const [reviewUrl, setReviewUrl] = useState('')

  useEffect(() => {
    settingsApi.getAll().then((res) => {
      if (res.data?.google_review_url) {
        setReviewUrl(res.data.google_review_url)
      }
    }).catch(() => {})
  }, [])

  return (
    <>
      <footer className="site-footer" role="contentinfo" aria-label="Site footer">
        <div className="ft-wrap">
          <div className="ft-top">
            <div className="ft-brand">
              <Link to="/" className="ft-logo" aria-label="OpenMNC home">
                <img src="/logo.webp" alt="" width="32" height="32" />
                <span>Open<em>MNC</em></span>
              </Link>
              <p className="ft-about">
                Engineering-first software development, AI app audits, App Store publishing, and the OpenMNC Academy
                providing 100% free career guidance and college fee subsidies across India and worldwide.
              </p>
            </div>
            <div className="ft-reach">
              <p className="ft-reach-title">Have a project or a question?</p>
              <div className="ft-reach-actions">
                <Link to="/contact" className="ft-cta">Book a free discovery call <ArrowUpRight size={16} aria-hidden="true" /></Link>
                <a href="https://wa.me/918509684056" target="_blank" rel="noopener noreferrer" className="ft-ghost" aria-label="WhatsApp OpenMNC">
                  <MessageSquare size={16} aria-hidden="true" /> WhatsApp
                </a>
              </div>
            </div>
          </div>

          <div className="ft-grid">
            {FOOTER_SECTIONS.map((section) => (
              <nav key={section.title} aria-label={`${section.title} links`} className="ft-col">
                <h3>{section.title}</h3>
                <ul>
                  {section.links.map((link) => (
                    <li key={link.label}>
                      <Link to={link.to}>{link.label}</Link>
                    </li>
                  ))}
                  {section.review && (
                    <li>
                      <button type="button" onClick={() => setReviewModalOpen(true)} className="ft-review-link">
                        <Star size={14} aria-hidden="true" /> Review us on Google
                      </button>
                    </li>
                  )}
                </ul>
              </nav>
            ))}
          </div>

          <div className="ft-contact">
            {/* Google Business Profile rating badge */}
            <div className="ft-gbp">
              <span className="ft-gbp-qr">
                <img
                  src="/google-qr-framed.png"
                  alt="Google QR"
                  width="40"
                  height="40"
                  loading="lazy"
                  onError={(e) => { e.target.src = '/google-qr-code.png' }}
                />
              </span>
              <span>
                <strong><Star size={13} aria-hidden="true" /> Google Business Profile</strong>
                <button type="button" onClick={() => setReviewModalOpen(true)}>Rate OPEN MNC on Google →</button>
              </span>
            </div>
            <address>
              <a href="mailto:hello@openmnc.com"><Mail size={15} aria-hidden="true" /> hello@openmnc.com</a>
              <a href="tel:+918509684056"><Phone size={15} aria-hidden="true" /> +91 8509684056</a>
              <span><MapPin size={15} aria-hidden="true" /> Ecospace Business Park, 4B Block, 8th Floor, New Town, Kolkata, West Bengal, India</span>
            </address>
          </div>

          {/* Bottom bar with legal registration notice */}
          <div className="ft-bottom">
            <p>
              &copy; {year} <strong>M/S. OPEN MNC LLP</strong>. All rights reserved. Founded by <span>Amit Barai</span>.
            </p>
            <ul className="ft-legal" aria-label="Legal">
              {LEGAL_LINKS.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
              <li><a href="https://wa.me/918509684056" target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
              <li><a href="mailto:hello@openmnc.com">Email us</a></li>
            </ul>
          </div>
        </div>
      </footer>

      <GoogleReviewModal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        reviewUrl={reviewUrl}
      />
    </>
  )
}
