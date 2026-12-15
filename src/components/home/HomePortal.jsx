import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Plus, ShieldCheck, MapPin, FileLock2 } from 'lucide-react'
import IncenseSmoke from './IncenseSmoke.jsx'
import { SERVICE_GROUPS, INDUSTRIES } from '../navigation/siteMap.js'
import { HOME_FAQ } from '../../utils/homeFaq.js'

// The quickest routes, in the words people type into search.
const NEEDS = [
  { label: 'Build a custom app', to: '/services/custom-software-and-scalable-app-development' },
  { label: 'Fix my AI-built app', to: '/services/vibe-coded-app-audit-and-fixing' },
  { label: 'Publish on Play Store & App Store', to: '/services/app-store-play-store-publishing-and-approval' },
  { label: 'Get direct restaurant orders', to: '/services/restaurant-automation' },
  { label: 'Grow with Reels & Instagram', to: '/services/social-media-growth-systems' },
  { label: 'Free career guidance after 12th', to: '/career-guidance' },
]

export function PortalHero() {
  return (
    <section className="pt-hero" aria-labelledby="home-title">
      <IncenseSmoke className="pt-smoke" />
      <div className="pt-hero-veil" aria-hidden="true" />
      <div className="pt-hero-inner">
        <p className="pt-label">OpenMNC · Software &amp; app development company in Kolkata, India</p>
        <h1 id="home-title" className="pt-h1">
          Custom software &amp; app development, <em>built to last.</em>
        </h1>
        <p className="pt-lede">
          We build web and mobile apps, fix AI-built prototypes, get apps approved on Google Play and the App Store,
          and set up commission-free ordering for restaurants. Local brands grow with us on social media, and students
          get free career guidance.
        </p>
        <div className="pt-actions">
          <Link to="/contact" className="pt-button">Book a free discovery call <ArrowUpRight size={18} aria-hidden="true" /></Link>
          <a href="#services" className="pt-link">Explore services <ArrowRight size={16} aria-hidden="true" /></a>
        </div>

        <nav className="pt-needs" aria-label="Start from what you need">
          <p className="pt-needs-title">I need help to</p>
          <ul>
            {NEEDS.map((n) => (
              <li key={n.to}><Link to={n.to}>{n.label}<ArrowRight size={14} aria-hidden="true" /></Link></li>
            ))}
          </ul>
        </nav>

        <ul className="pt-assure" aria-label="How we work">
          <li><ShieldCheck size={15} aria-hidden="true" /> Your code, your ownership</li>
          <li><FileLock2 size={15} aria-hidden="true" /> NDA on every project</li>
          <li><MapPin size={15} aria-hidden="true" /> Kolkata team, India to worldwide</li>
        </ul>
      </div>
    </section>
  )
}

export function ServiceDirectory() {
  return (
    <section className="pt-section pt-directory" id="services" aria-labelledby="services-title">
      <div className="pt-wrap">
        <header className="pt-head">
          <p className="pt-label">Services · step by step</p>
          <h2 id="services-title">Software development services, <em>sorted by what you need.</em></h2>
          <p>From the first build to the yearly upkeep, each step has its own team and its own page. Start where you are today.</p>
        </header>
        <ol className="pt-groups">
          {SERVICE_GROUPS.map((g) => (
              <li key={g.id} className="pt-group pt-reveal" id={`service-${g.id}`}>
                <p className="pt-group-top"><span className="pt-step">{g.step}</span><span>{g.verb}</span></p>
                <h3>{g.title}</h3>
                <p className="pt-group-line">{g.line}</p>
                <ul className="pt-group-links">
                  {g.links.map((l) => (
                    <li key={l.to}>
                      <Link to={l.to}>
                        <span><strong>{l.label}</strong><small>{l.desc}</small></span>
                        <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function IndustryGrid() {
  return (
    <section className="pt-section pt-industries" id="industries" aria-labelledby="industries-title">
      <div className="pt-wrap">
        <header className="pt-head">
          <p className="pt-label">Industries</p>
          <h2 id="industries-title">Who we build for, <em>and the problem we solve.</em></h2>
          <p>Every sector starts from a different problem. Find yours and see the system we put in place.</p>
        </header>
        <ul className="pt-industry-grid">
          {INDUSTRIES.map((s) => (
              <li key={s.title} className="pt-industry pt-reveal">
                <h3>{s.title}</h3>
                <p className="pt-problem"><span>The problem</span>{s.problem}</p>
                <p className="pt-answer"><span>What we set up</span>{s.answer}</p>
                <Link to={s.to}>{s.cta}<ArrowUpRight size={16} aria-hidden="true" /></Link>
              </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function HomeFaq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="pt-section pt-faq" id="faq" aria-labelledby="faq-title">
      <div className="pt-wrap pt-faq-grid">
        <header className="pt-head">
          <p className="pt-label">Questions</p>
          <h2 id="faq-title">Answers before <em>you ask.</em></h2>
          <p>Still unsure? <Link to="/contact">Tell us about your project</Link> and we reply with a clear next step.</p>
        </header>
        <div className="pt-faq-list">
          {HOME_FAQ.map((f, i) => {
            const isOpen = open === i
            return (
              <div key={f.q} className={`pt-faq-item${isOpen ? ' is-open' : ''}`}>
                <h3>
                  <button type="button" aria-expanded={isOpen} aria-controls={`faq-a-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(isOpen ? -1 : i)}>
                    {f.q}<Plus size={18} aria-hidden="true" />
                  </button>
                </h3>
                <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} className="pt-faq-a" hidden={!isOpen}>
                  <p>{f.a}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
