import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  Check,
  ChevronDown,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react'
import SEO from '../components/SEO.jsx'
import {
  CrystalOrbVisual,
  DiscoveryNodeGraphVisual,
  HeroArchitectureVisual,
  PipelineClusterVisual,
  VaultKeyVisual,
} from '../components/engineering/EngineeringScenes3D.jsx'
import '../styles/custom-engineering.css'

const DISCOVERY_STEPS = [
  {
    title: '1. Business & Workflow Audit',
    desc: 'We map customer journeys, staff workflows, existing tools, integrations and reporting needs. You receive a prioritized requirements document with risks, dependencies and measurable acceptance criteria.',
  },
  {
    title: '2. User Flows & Wireframes',
    desc: 'We define roles, permissions, navigation, empty states and error recovery across desktop and mobile. Clickable wireframes let your team validate the critical journeys before development begins.',
  },
  {
    title: '3. System & Database Architecture',
    desc: 'We document the data model, API boundaries, authentication, third-party integrations, backups and deployment architecture. Security and operational costs are reviewed before the implementation plan is approved.',
  },
  {
    title: '4. Fixed Scope & Timeline Lock',
    desc: 'We agree the deliverables, exclusions, milestones, review windows and change-request process. Estimates depend on the approved scope; new requirements are assessed openly rather than silently added.',
  },
]

const SPRINT_MILESTONES = [
  {
    title: '1. Sprint 1: Interactive UI Prototype',
    desc: 'Review responsive screens, component states and accessible interactions using a clickable prototype. Approve the visual system and core journeys before the full application build.',
  },
  {
    title: '2. Sprint 2: Full-Stack & Mobile Build',
    desc: 'Build role-based authentication, business workflows, APIs, database migrations and required integrations. Web and mobile releases follow the agreed platform scope with working demos at each milestone.',
  },
  {
    title: '3. Sprint 3: Automated QA & Security Audit',
    desc: 'Verify critical journeys, validation, permissions, payment callbacks where applicable, responsive layouts and failure recovery. Review test results and outstanding issues before accepting the release.',
  },
  {
    title: '4. Sprint 4: Live Staging & Production Launch',
    desc: 'Complete staging acceptance, configure environments and monitoring, rehearse rollback, then deploy the approved release. Handover includes source, setup instructions, operational documentation and agreed training.',
  },
]

const PAYMENT_MILESTONES = [
  { pct: 20, label: 'Project Kickoff & Architecture Sign-Off' },
  { pct: 20, label: 'Approved Interactive UI/UX Prototype' },
  { pct: 30, label: 'Core App Build on Live Staging' },
  { pct: 20, label: 'Final QA & Security Approval' },
  { pct: 10, label: 'Production Launch & Full Handover' },
]

const OWNERSHIP_ITEMS = [
  'Full GitHub Source Code',
  'Cloud & Domain Credentials',
  'API Documentation & Training',
]

const MAINTENANCE_SLAS = [
  {
    title: '99.9% Uptime Monitoring',
    desc: 'Automated health checks, error telemetry, and zero-downtime alerts.',
    icon: <Activity size={26} strokeWidth={1.7} aria-hidden="true" />,
  },
  {
    title: 'Security Patches & Backups',
    desc: 'Encrypted automated database snapshots and dependency hardening.',
    icon: <ShieldCheck size={26} strokeWidth={1.7} aria-hidden="true" />,
  },
  {
    title: 'Feature Scaling & SLA Support',
    desc: 'Dedicated sprint capacity for new modules and traffic spikes.',
    icon: <TrendingUp size={26} strokeWidth={1.7} aria-hidden="true" />,
  },
]

// Single structured array powering BOTH the Interactive 3D FAQ UI & FAQPage JSON-LD
const ENGINEERING_FAQS = [
  {
    id: 'code-ownership',
    category: 'Code Ownership',
    q: 'Do we own 100% of the source code and cloud accounts?',
    a: 'Yes, 100% of the code, cloud infrastructure, and associated credentials are handed over directly to you upon project sign-off, with absolute IP ownership.',
    orbPreset: { speed: 0.35, ringTiltX: 0.42, ringTiltZ: 0.32, glowHex: '#7d6cff', intensity: 1.35 },
  },
  {
    id: 'payments',
    category: 'Payments',
    q: 'How do milestone payments and change requests work?',
    a: 'Every payment tier (20% / 20% / 30% / 20% / 10%) is tied strictly to a verifiable staging or prototype deliverable. Any new out-of-scope features are estimated transparently and approved before engineering starts.',
    orbPreset: { speed: 0.62, ringTiltX: 0.85, ringTiltZ: 0.72, glowHex: '#5fd4ff', intensity: 1.55 },
  },
  {
    id: 'timelines',
    category: 'Timelines',
    q: 'How predictable are sprint timelines and weekly demos?',
    a: 'After Requirement Discovery locks your architecture and scope, we run weekly sprint demos on a private staging URL with CI/CD automated builds so you track working software every week.',
    orbPreset: { speed: 0.9, ringTiltX: 1.15, ringTiltZ: 0.2, glowHex: '#a382ff', intensity: 1.65 },
  },
  {
    id: 'maintenance',
    category: 'Maintenance',
    q: 'What happens after launch if we need new features?',
    a: 'Your software launches with full documentation and zero vendor lock-in. You can continue with our SLA maintenance plan for 99.9% uptime monitoring, security backups, and incremental feature sprints anytime.',
    orbPreset: { speed: 0.48, ringTiltX: 0.25, ringTiltZ: 1.1, glowHex: '#74e8c4', intensity: 1.45 },
  },
]

const CANONICAL_URL = 'https://openmnc.com/services/custom-web-app-engineering'

const serviceJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${CANONICAL_URL}#service`,
  name: 'Custom Web & App Engineering',
  serviceType: 'Custom Software, Web Platform & Native Mobile App Engineering',
  url: CANONICAL_URL,
  description:
    'OpenMNC engineers scalable custom web platforms, native iOS & Android mobile apps, API architectures, and cloud systems with milestone-based billing and 100% source code ownership.',
  provider: {
    '@type': 'Organization',
    name: 'OpenMNC LLP',
    url: 'https://openmnc.com',
    logo: 'https://openmnc.com/logo.webp',
  },
  areaServed: [
    { '@type': 'Country', name: 'India' },
    { '@type': 'Country', name: 'Worldwide' },
  ],
}

const breadcrumbJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://openmnc.com/' },
    { '@type': 'ListItem', position: 2, name: 'Services', item: 'https://openmnc.com/services' },
    { '@type': 'ListItem', position: 3, name: 'Custom Web & App Engineering', item: CANONICAL_URL },
  ],
}

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: ENGINEERING_FAQS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.a,
    },
  })),
}

export default function CustomWebAppEngineering() {
  const [activeDiscovery, setActiveDiscovery] = useState(0)
  const [activeSprint, setActiveSprint] = useState(0)
  const [openFaqId, setOpenFaqId] = useState(ENGINEERING_FAQS[0].id)
  const [lastOrbFaqId, setLastOrbFaqId] = useState(ENGINEERING_FAQS[0].id)
  const reduceMotion = useReducedMotion()

  const activeFaq = useMemo(
    () => ENGINEERING_FAQS.find((item) => item.id === (openFaqId || lastOrbFaqId)) || ENGINEERING_FAQS[0],
    [openFaqId, lastOrbFaqId],
  )

  return (
    <div className="eng-page">
      <SEO
        title="Custom Web & App Engineering | OpenMNC Software Architecture & Mobile Apps"
        description="We engineer highly scalable web platforms and native mobile apps tailored for impact—from requirement discovery and agile sprints to 100% source code handover."
        canonical="/services/custom-web-app-engineering"
        keywords="Custom Web & App Engineering, Custom Software Development, Web Platform Engineering, Native Mobile App Engineering, 100% Source Code Ownership, OpenMNC"
        schema={[serviceJsonLd, breadcrumbJsonLd, faqJsonLd]}
      />

      {/* ══════ FRAME 1: HERO SECTION ══════ */}
      <section className="eng-hero" aria-labelledby="eng-hero-title">
        <div className="eng-container eng-hero-grid">
          <div className="eng-hero-copy">
            <h1 id="eng-hero-title">Custom Web &amp; App Engineering</h1>
            <p>
              We engineer highly scalable web platforms and native mobile apps tailored for impact. Explore our <Link to="/services/custom-development/analytics-tracking">custom analytics and attribution engineering</Link> when measurement needs its own system.
            </p>
            <div className="eng-hero-actions">
              <Link
                to="/contact?intent=b2b&service=custom-web-app-engineering"
                className="eng-btn-primary glass-neu-btn"
              >
                Start Your Project
              </Link>
              <a href="#pipeline" className="eng-btn-secondary">
                View Our Work
              </a>
            </div>
          </div>

          <HeroArchitectureVisual />
        </div>
      </section>

      {/* ══════ FRAME 2: 01. REQUIREMENT DISCOVERY & ARCHITECTURE ══════ */}
      <section id="discovery" className="eng-section" aria-labelledby="discovery-title">
        <div className="eng-container">
          <header className="eng-section-header">
            <h2 id="discovery-title">01. Requirement Discovery &amp; Architecture</h2>
            <p>How we map your business requirements before writing a single line of code.</p>
          </header>

          <div className="eng-split-grid">
            <div className="eng-step-list">
              {DISCOVERY_STEPS.map((step, idx) => (
                <button
                  key={step.title}
                  type="button"
                  className={`eng-step-card ${activeDiscovery === idx ? 'is-active' : ''}`}
                  onClick={() => setActiveDiscovery(idx)}
                  onMouseEnter={() => setActiveDiscovery(idx)}
                >
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </button>
              ))}
            </div>

            <DiscoveryNodeGraphVisual activeStep={activeDiscovery} />
          </div>
        </div>
      </section>

      {/* ══════ FRAME 3: 02. AGILE ENGINEERING & DELIVERY PIPELINE ══════ */}
      <section id="pipeline" className="eng-section" aria-labelledby="pipeline-title">
        <div className="eng-container eng-pipeline-wrap">
          <header className="eng-section-header">
            <h2 id="pipeline-title">02. Agile Engineering &amp; Delivery Pipeline</h2>
            <p>
              How we execute rapid, iterative sprints to bring your product to life without friction.
            </p>
          </header>

          <div className="eng-pipeline-grid">
            <div className="eng-step-list">
              {SPRINT_MILESTONES.map((sprint, idx) => (
                <button
                  key={sprint.title}
                  type="button"
                  className={`eng-step-card ${activeSprint === idx ? 'is-active' : ''}`}
                  onClick={() => setActiveSprint(idx)}
                  onMouseEnter={() => setActiveSprint(idx)}
                >
                  <h3>{sprint.title}</h3>
                  <p>{sprint.desc}</p>
                </button>
              ))}
            </div>

            <svg className="eng-beam-bridge" viewBox="0 0 70 330" aria-hidden="true">
              {[42, 122, 206, 286].map((y, idx) => (
                <path
                  key={y}
                  d={`M 0 ${y} C 35 ${y}, 35 165, 70 165`}
                  className={`eng-beam-line ${activeSprint === idx ? 'is-active' : ''}`}
                />
              ))}
            </svg>

            <PipelineClusterVisual activeSprint={activeSprint} />
          </div>

          <div className="eng-telemetry-bar glass-neu-card" role="status">
            <span>Weekly Client Demos</span>
            <span className="eng-telemetry-dot" aria-hidden="true">•</span>
            <span>Private Staging URL</span>
            <span className="eng-telemetry-dot" aria-hidden="true">•</span>
            <span>CI/CD Automated Builds</span>
          </div>
        </div>
      </section>

      {/* ══════ FRAME 4: 03. TRANSPARENT PAYMENT TERMS & 100% HANDOVER ══════ */}
      <section id="handover" className="eng-section" aria-labelledby="handover-title">
        <div className="eng-container">
          <header className="eng-section-header">
            <h2 id="handover-title">03. Transparent Payment Terms &amp; 100% Handover</h2>
            <p>Flexible, outcome-driven billing matched with absolute intellectual IP ownership.</p>
          </header>

          <div className="eng-bento-grid">
            <article className="eng-bento-card">
              <h3>Milestone-Based Payment Schedule</h3>
              <div className="eng-milestone-list">
                {PAYMENT_MILESTONES.map((item) => (
                  <div key={item.label} className="eng-milestone-row">
                    <div className="eng-milestone-label">
                      <span className="eng-milestone-pct">{item.pct}%</span>
                      <span>{item.label}</span>
                    </div>
                    <div className="eng-progress-track" aria-hidden="true">
                      <motion.div
                        className="eng-progress-fill"
                        initial={reduceMotion ? { width: `${item.pct * 2.2}%` } : { width: 0 }}
                        whileInView={{ width: `${Math.min(100, item.pct * 2.4)}%` }}
                        viewport={{ once: true, amount: 0.4 }}
                        transition={{ duration: reduceMotion ? 0 : 0.7, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="eng-bento-card">
              <div className="eng-handover-top">
                <h3>100% Ownership &amp; Zero Lock-In</h3>
                <VaultKeyVisual />
              </div>

              <div className="eng-ownership-list">
                {OWNERSHIP_ITEMS.map((item) => (
                  <div key={item} className="eng-ownership-item">
                    <span className="eng-check-badge" aria-hidden="true">
                      <Check size={16} strokeWidth={2.5} />
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ══════ FRAME 5A: 04. ONGOING MAINTENANCE & SUPPORT ══════ */}
      <section id="maintenance" className="eng-section" aria-labelledby="maintenance-title">
        <div className="eng-container">
          <header className="eng-section-header">
            <h2 id="maintenance-title">04. Ongoing Maintenance &amp; Support</h2>
          </header>

          <div className="eng-sla-grid">
            {MAINTENANCE_SLAS.map((sla) => (
              <article key={sla.title} className="eng-sla-card glass-neu-card">
                <div>
                  <h3>{sla.title}</h3>
                  <p>{sla.desc}</p>
                </div>
                <div className="eng-sla-icon">{sla.icon}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ FRAME 5B: INTERACTIVE 3D ENGINEERING FAQ ══════ */}
      <section id="faq" className="eng-section" aria-labelledby="faq-title">
        <div className="eng-container">
          <header className="eng-section-header">
            <h2 id="faq-title">Interactive Engineering FAQ</h2>
          </header>

          <div className="eng-faq-grid">
            <div className="eng-faq-list">
              {ENGINEERING_FAQS.map((item) => {
                const isOpen = openFaqId === item.id
                const panelId = `faq-panel-${item.id}`
                return (
                  <article key={item.id} className={`eng-faq-card ${isOpen ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      className="eng-faq-trigger"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => {
                        setLastOrbFaqId(item.id)
                        setOpenFaqId((prev) => (prev === item.id ? null : item.id))
                      }}
                    >
                      <span className="eng-faq-trigger-meta">
                        <span className="eng-faq-tag">{item.category}</span>
                        <span>{item.q}</span>
                      </span>
                      <ChevronDown size={18} className="eng-faq-chevron" aria-hidden="true" />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          className="eng-faq-body"
                          initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 320, damping: 26 }
                          }
                        >
                          <p className="eng-faq-answer">{item.a}</p>
                          <motion.div
                            className="eng-faq-glowline"
                            initial={reduceMotion ? false : { scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: reduceMotion ? 0 : 0.45, ease: 'easeOut' }}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </article>
                )
              })}

              <div className="pt-4">
                <Link
                  to="/contact?intent=b2b&service=custom-web-app-engineering"
                  className="eng-btn-primary glass-neu-btn"
                >
                  Book Discovery Call <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <CrystalOrbVisual preset={activeFaq.orbPreset} activeCategory={activeFaq.category} />
          </div>
        </div>
      </section>
    </div>
  )
}
