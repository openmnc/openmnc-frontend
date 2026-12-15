import { lazy, Suspense } from 'react'
import { PortalHero, ServiceDirectory, IndustryGrid, HomeFaq } from '../components/home/HomePortal.jsx'
import { homeFaqSchema } from '../utils/homeFaq.js'
import IncenseSmoke from '../components/home/IncenseSmoke.jsx'
import PremiumSolutions from '../components/home/PremiumSolutions.jsx'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Zap,
  Rocket,
  RefreshCw,
  Wrench,
  ShieldCheck,
  Building2,
  Lock,
  GraduationCap,
  MessageSquare,
  ArrowRight,
  TrendingUp,
  Percent,
  CheckCircle2,
  Star,
} from 'lucide-react'
import ServiceCard from '../components/ServiceCard.jsx'
import StatCounter from '../components/StatCounter.jsx'
import ScrollReveal from '../components/ScrollReveal.jsx'
import SectionHeader from '../components/SectionHeader.jsx'
import SEO from '../components/SEO.jsx'
import GoogleReviewModal from '../components/GoogleReviewModal.jsx'
import { servicesApi } from '../api/services.js'
import { settingsApi } from '../api/settings.js'
import { whatsappUrl } from '../utils/helpers.js'
import { organizationSchema, localBusinessSchema, websiteSchema } from '../utils/jsonld.js'

// The earlier 3D hero is kept, unmounted, at the owner's request (December 2026).
// Set this to true to bring it back; its code only loads when it is switched on.
const SHOW_3D_HERO = false
const PremiumHero = lazy(() => import('../components/home/PremiumHero.jsx'))

// ─── MOTION GRAPHICS & VISUAL DIAGRAMS FOR SILOS ─────────────────────────────

function CommissionLeakDiagram() {
  return (
    <div className="w-full bg-subtle p-4 sm:p-5 rounded-2xl border border-hairline my-4 select-none">
      <div className="text-[11px] font-mono text-ink-muted uppercase tracking-wider mb-2.5 flex items-center justify-between">
        <span>Commission Math Comparison</span>
        <span className="text-red-500 font-semibold">-30% vs 0%</span>
      </div>
      <div className="grid grid-cols-2 gap-3 text-left">
        {/* Aggregator Route */}
        <div className="p-3 rounded-xl bg-red-50/80 border border-red-200">
          <div className="text-[11px] font-semibold text-red-600 mb-1">
            Aggregators
          </div>
          <div className="text-xs text-ink-secondary font-sans">₹10 Lakh GMV</div>
          <div className="text-sm font-bold text-red-600 font-mono mt-0.5">-₹3,00,000</div>
          <div className="text-[10px] text-red-500/80 mt-1">Swiggy/Zomato cut + no customer data</div>
        </div>

        {/* Direct Platform Route */}
        <div className="p-3 rounded-xl bg-blue-50/90 border border-blue-200 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-7 h-7 bg-blue-600/10 rounded-bl-xl flex items-center justify-center">
            <CheckCircle2 className="w-3.5 h-3.5 text-brand-primary" strokeWidth={2.5} />
          </div>
          <div className="text-[11px] font-semibold text-brand-primary mb-1">Your Direct App</div>
          <div className="text-xs text-ink-secondary font-sans">₹10 Lakh GMV</div>
          <div className="text-sm font-bold text-status-success font-mono mt-0.5">₹10,00,000 Kept</div>
          <div className="text-[10px] text-brand-primary mt-1">100% Direct Margins + WhatsApp CRM</div>
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-hairline flex items-center justify-between text-[11px] text-ink-muted font-sans">
        <span className="flex items-center gap-1.5 text-brand-primary font-medium">
          <Percent className="w-3.5 h-3.5" />
          Annual Profit Plugged: ₹12L–₹36L
        </span>
        <span className="font-mono text-ink-muted">Zero Middleman</span>
      </div>
    </div>
  )
}

function SocialGrowthDiagram() {
  return (
    <div className="w-full bg-subtle p-4 sm:p-5 rounded-2xl border border-hairline my-4 select-none">
      <div className="text-[11px] font-mono text-ink-muted uppercase tracking-wider mb-2.5 flex items-center justify-between">
        <span>Organic Funnel Flow</span>
        <span className="text-status-success font-semibold">24/7 Engine</span>
      </div>

      <div className="flex items-center justify-between gap-1 sm:gap-2">
        <div className="flex-1 p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-center">
          <div className="text-[10px] uppercase font-mono text-ink-muted">Step 1</div>
          <div className="text-xs font-bold text-status-success font-heading">0-3s Hook</div>
          <div className="text-[9px] text-ink-secondary mt-0.5">High retention</div>
        </div>
        <div className="text-emerald-500 text-xs font-bold">→</div>
        <div className="flex-1 p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-center">
          <div className="text-[10px] uppercase font-mono text-ink-muted">Step 2</div>
          <div className="text-xs font-bold text-status-success font-heading">Pro Denoise</div>
          <div className="text-[9px] text-ink-secondary mt-0.5">Studio 4K audio</div>
        </div>
        <div className="text-emerald-500 text-xs font-bold">→</div>
        <div className="flex-1 p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-center">
          <div className="text-[10px] uppercase font-mono text-ink-muted">Step 3</div>
          <div className="text-xs font-bold text-status-success font-heading">Footfall</div>
          <div className="text-[9px] text-ink-secondary mt-0.5">WhatsApp walk-in</div>
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-hairline flex items-center justify-between text-[11px] text-ink-muted font-sans">
        <span className="flex items-center gap-1.5 text-status-success font-medium">
          <TrendingUp className="w-3.5 h-3.5" />
          Organic Viral Growth
        </span>
        <span className="font-mono text-ink-muted">Zero Ad Spend Burn</span>
      </div>
    </div>
  )
}

function CareerGrantDiagram() {
  return (
    <div className="w-full bg-subtle p-4 sm:p-5 rounded-2xl border border-hairline my-4 select-none">
      <div className="text-[11px] font-mono text-ink-muted uppercase tracking-wider mb-2.5 flex items-center justify-between">
        <span>Direct Admission Grant</span>
        <span className="text-amber-600 font-semibold">100% Free ₹0</span>
      </div>

      <div className="p-3 rounded-xl bg-amber-50/90 border border-amber-200 flex items-center justify-between gap-3">
        <div className="text-left">
          <span className="text-[10px] uppercase font-mono text-amber-700 font-semibold block">Official Industrial Subsidy</span>
          <span className="text-sm sm:text-base font-extrabold text-ink-primary font-heading">₹3,000 – ₹10,000 Off</span>
          <span className="text-[10px] text-ink-secondary block">Direct deduction on partner college admission fees</span>
        </div>
        <div className="shrink-0 px-3 py-1.5 rounded-full bg-amber-500 text-slate-950 font-bold text-xs uppercase font-sans">
          Apply ₹0
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-hairline flex items-center justify-between text-[11px] text-ink-muted font-sans">
        <span className="flex items-center gap-1.5 text-amber-700 font-medium">
          <GraduationCap className="w-3.5 h-3.5" />
          Zero Agent Brokerage
        </span>
        <span className="font-mono text-ink-muted">12+ Partner Colleges</span>
      </div>
    </div>
  )
}

// ─── VISUAL MOTION LIFECYCLE DIAGRAM (DARK SHOWCASE BAND) ─────────────────────

function EngineeringLifecycleFlow() {
  const steps = [
    {
      num: '01',
      title: 'Vibe Code & Security Audit',
      desc: 'Line-by-line review of AI-generated code (Cursor/Bolt). We eliminate exposed keys, secure Supabase/Firebase RLS, and fix auth crashes.',
      color: 'border-brand-primary/40 text-brand-accent-bright bg-brand-primary/20',
      badge: 'Security',
    },
    {
      num: '02',
      title: 'Production Architecture',
      desc: 'Scalable FastAPI, Node.js, and PostgreSQL schemas with caching and rate limiting. Built to sustain tens of thousands of simultaneous users.',
      color: 'border-sky-500/40 text-sky-400 bg-sky-500/20',
      badge: 'Speed & Scale',
    },
    {
      num: '03',
      title: 'App Store Review & Release',
      desc: 'Compliance with Apple Guideline 4.2 / 2.1 and Google 12-tester closed tracks. We manage reviewer responses until your app is live.',
      color: 'border-emerald-500/40 text-emerald-400 bg-emerald-500/20',
      badge: '100% Approval',
    },
    {
      num: '04',
      title: '24/7 SLA & AMC Support',
      desc: 'Annual OS SDK updates, third-party webhook monitoring, and immediate bug-fix response so your platform never stays down.',
      color: 'border-amber-500/40 text-amber-400 bg-amber-500/20',
      badge: 'Peace of Mind',
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      {steps.map((st) => (
        <div
          key={st.num}
          className="p-6 rounded-2xl bg-surface border border-hairline hover:border-brand-primary/40 transition-all flex flex-col justify-between group shadow-sm hover:shadow-md"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-2xl font-extrabold text-ink-muted group-hover:text-brand-primary transition-colors">
                {st.num}
              </span>
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${st.color}`}>
                {st.badge}
              </span>
            </div>
            <h3 className="font-heading text-lg font-bold text-ink-primary mb-2 group-hover:text-brand-primary transition-colors">
              {st.title}
            </h3>
            <p className="text-ink-secondary font-sans text-sm leading-relaxed">
              {st.desc}
            </p>
          </div>
          <div className="pt-4 mt-4 border-t border-hairline flex items-center gap-1.5 text-xs text-ink-secondary font-medium font-sans">
            <CheckCircle2 className="w-3.5 h-3.5 text-brand-primary" />
            <span>Standard SLA Delivery</span>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── DATA CONFIGURATIONS ──────────────────────────────────────────────────────

const QUICK_PROBLEM_ROUTER = [
  {
    icon: <Zap className="w-6 h-6 text-brand-primary" strokeWidth={1.5} aria-hidden="true" />,
    badge: 'Pillar 1',
    headline: 'AI-Built Code Fix',
    question: 'I built an app with AI (Cursor / Bolt / Lovable) and need it fixed & secured.',
    link: '/services/vibe-coded-app-audit-and-fixing',
    btnText: 'Audit & Fix My App →',
    color: 'hover:border-brand-primary',
  },
  {
    icon: <Rocket className="w-6 h-6 text-brand-accent" strokeWidth={1.5} aria-hidden="true" />,
    badge: 'Pillar 2',
    headline: 'App Store Approval',
    question: 'My app is ready (or rejected) and I need it live on Google Play & App Store.',
    link: '/services/app-store-play-store-publishing-and-approval',
    btnText: 'Get My App Approved →',
    color: 'hover:border-brand-accent',
  },
  {
    icon: <RefreshCw className="w-6 h-6 text-indigo-500" strokeWidth={1.5} aria-hidden="true" />,
    badge: 'Pillar 3',
    headline: 'App & DB Migration',
    question: 'I am buying, selling, or moving an app, database & cloud assets safely.',
    link: '/services/app-transfer-and-database-migration',
    btnText: 'Plan Safe Transfer →',
    color: 'hover:border-indigo-400',
  },
  {
    icon: <Wrench className="w-6 h-6 text-status-success" strokeWidth={1.5} aria-hidden="true" />,
    badge: 'Pillar 4',
    headline: 'Custom Software & SaaS',
    question: 'I want to build a serious, scalable custom SaaS, web or mobile app from scratch.',
    link: '/services/custom-software-and-scalable-app-development',
    btnText: 'Discuss Architecture →',
    color: 'hover:border-status-success',
  },
  {
    icon: <ShieldCheck className="w-6 h-6 text-amber-500" strokeWidth={1.5} aria-hidden="true" />,
    badge: 'Pillar 5',
    headline: 'Maintenance & AMC',
    question: 'I have a live app and need reliable ongoing maintenance, OS updates & bug fixing.',
    link: '/services/app-maintenance-and-support',
    btnText: 'Explore AMC Plans →',
    color: 'hover:border-amber-500',
  },
]

const DEFAULT_SERVICES = [
  {
    slug: 'vibe-coded-app-audit-and-fixing',
    title: 'Vibe-Coded App Audit & Fixing',
    tagline: 'Turn AI prototypes from Cursor & Bolt into production apps.',
    icon: 'audit',
    features: ['Line-by-line security audit', 'Supabase/Firebase RLS hardening', 'Stripe & webhook stabilization'],
  },
  {
    slug: 'app-store-play-store-publishing-and-approval',
    title: 'Play Store & App Store Publishing',
    tagline: 'Pass Apple/Google review & fix repeat policy violations.',
    icon: 'apps',
    features: ['Guideline 4.2 & 2.1 compliance', '12 testers closed testing management', 'Direct reviewer resolution appeal'],
  },
  {
    slug: 'app-transfer-and-database-migration',
    title: 'App Transfer & Database Migration',
    tagline: 'Zero-downtime acquisition transfer & cloud handover.',
    icon: 'transfer',
    features: ['Retain 100% store reviews & users', 'Dry-run database verification', 'Stripe & RevenueCat continuity'],
  },
  {
    slug: 'custom-software-and-scalable-app-development',
    title: 'Custom Software & Scalable Apps',
    tagline: 'Engineered for high-scale businesses from day one.',
    icon: 'code',
    features: ['React 18, FastAPI & PostgreSQL', 'Cross-platform iOS/Android apps', '100% source code ownership'],
  },
  {
    slug: 'app-maintenance-and-support',
    title: 'App Maintenance & Support (AMC)',
    tagline: '24/7 uptime monitoring, security patches & bug fixes.',
    icon: 'maintenance',
    features: ['Annual OS/SDK compliance checks', 'Priority SLA bug response', 'Dedicated monthly feature hours'],
  },
  {
    slug: 'business-automation',
    title: 'Enterprise AI Workflow Automation',
    tagline: 'Multiply revenue and eliminate repetitive manual tasks.',
    icon: 'automation',
    features: ['Autonomous AI multi-agent pipelines', 'CRM & WhatsApp lead qualification', 'Zero time-waste operations'],
  },
]

const STATS = [
  { value: '5+', label: 'Specialized Pillars' },
  { value: '100%', label: 'Free Student Guidance' },
  { value: '2', label: 'Major App Stores Supported' },
  { value: '3', label: 'Month Industrial Training' },
]

const WHY_US = [
  {
    icon: <Building2 className="w-8 h-8 text-brand-primary" strokeWidth={1.5} aria-hidden="true" />,
    title: 'Architecture-First Engineering',
    desc: 'No fragile shortcuts or endless AI hallucination loops. We model clean database schemas, define modular API contracts, and secure credentials before writing code.',
  },
  {
    icon: <Lock className="w-8 h-8 text-brand-primary" strokeWidth={1.5} aria-hidden="true" />,
    title: '100% IP & NDA Ownership',
    desc: 'Every repository commit, database table, and cloud account belongs exclusively to you under strict mutual non-disclosure agreements.',
  },
  {
    icon: <GraduationCap className="w-8 h-8 text-amber-500" strokeWidth={1.5} aria-hidden="true" />,
    title: 'Zero-Broker Educational Support',
    desc: 'We support 12th-pass students with 100% free career counseling and direct ₹3,000–₹10,000 institutional partner college fee subsidies.',
  },
]

export default function Home() {
  const [services, setServices] = useState(DEFAULT_SERVICES)
  const [settings, setSettings] = useState({})
  const [loading, setLoading] = useState(true)
  const [reviewModalOpen, setReviewModalOpen] = useState(false)

  useEffect(() => {
    Promise.allSettled([
      servicesApi.getAll(),
      settingsApi.getAll(),
    ]).then(([svcResult, setResult]) => {
      if (svcResult.status === 'fulfilled' && Array.isArray(svcResult.value?.data)) {
        const data = svcResult.value.data.filter((s) => s.is_active !== false)
        if (data.length > 0) setServices(data)
      }
      if (setResult.status === 'fulfilled' && setResult.value?.data) {
        setSettings(setResult.value.data)
      }
    }).finally(() => setLoading(false))
  }, [])

  return (
    <>
      <SEO
        title="Custom Software & App Development Company in Kolkata | OpenMNC"
        description="OpenMNC builds custom web and mobile apps in Kolkata, fixes AI-built apps, publishes on Play Store and App Store, and sets up commission-free restaurant ordering."
        canonical="/"
        keywords="app development company in kolkata, custom software development company, vibe coded app audit, publish app on play store, fix app store rejection, app transfer service, custom software development india, free career guidance 12th pass, openmnc"
        schema={[websiteSchema, organizationSchema, localBusinessSchema, homeFaqSchema]}
      />

      {/* ══════ SECTION 1: HERO (PLAIN, KEYWORD-LED, OVER INCENSE SMOKE) ══════ */}
      {SHOW_3D_HERO ? <Suspense fallback={null}><PremiumHero /></Suspense> : <PortalHero />}

      {/* ══════ SECTION 2: STATS STRIP (SUBTLE BG) ══════ */}
      <section
        className="py-12 px-4 bg-subtle border-y border-hairline"
        id="by-the-numbers" aria-label="OpenMNC by the numbers"
      >
        <div className="max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS.map((stat, i) => (
            <ScrollReveal key={stat.label} delay={i * 0.1}>
              <StatCounter value={stat.value} label={stat.label} />
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* ══════ SECTION 3: BUSINESS VERTICAL SILOS (CANVAS WITH SURFACE CARDS) ══════ */}
      <PremiumSolutions />

      {/* ══════ SECTION 3B: SERVICE DIRECTORY, STEP BY STEP ══════ */}
      <ServiceDirectory />

      {/* ══════ SECTION 3C: INDUSTRIES ══════ */}
      <IndustryGrid />

      {/* ══════ SECTION 4: 5-PILLAR PROBLEM SELECTOR (SUBTLE BG) ══════ */}
      <section
        className="section-spacing bg-subtle border-y border-hairline"
        id="find-your-fix" aria-label="Quick Problem Selector"
      >
        <div className="section-container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="type-eyebrow block mb-2">
              Instant Solution Finder
            </span>
            <h2 className="type-h2 mb-3">
              Where Are You Right Now?
            </h2>
            <p className="type-body text-ink-secondary mx-auto">
              Click your current technical bottleneck to land directly on the specialized solution you need:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {QUICK_PROBLEM_ROUTER.map((card, i) => (
              <ScrollReveal key={card.headline} delay={i * 0.08}>
                <Link
                  to={card.link}
                  className={`p-6 h-full flex flex-col justify-between rounded-card bg-surface border border-hairline ${card.color} transition-all duration-300 hover:-translate-y-1 group shadow-sm`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="w-10 h-10 rounded-xl bg-subtle border border-hairline flex items-center justify-center shadow-sm" aria-hidden="true">
                        {card.icon}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-subtle text-brand-primary border border-hairline font-mono">
                        {card.badge}
                      </span>
                    </div>
                    <h3 className="type-h3 text-base mb-2 group-hover:text-brand-primary transition-colors">
                      {card.headline}
                    </h3>
                    <p className="type-body text-xs sm:text-[13px] leading-relaxed mb-4 text-ink-secondary">
                      {card.question}
                    </p>
                  </div>

                  <span className="text-xs font-bold text-brand-primary flex items-center gap-1 group-hover:translate-x-1 transition-transform font-sans">
                    {card.btnText}
                  </span>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ SECTION 4: VISUAL ENGINEERING LIFECYCLE (SUBTLE BG) ══════ */}
      <section className="py-24 px-4 bg-subtle border-y border-hairline" id="how-we-deliver" aria-label="How OpenMNC Delivers">
        <div className="section-container">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-bold text-brand-primary uppercase tracking-widest block mb-2 font-mono">
              How We Engineer Software
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-ink-primary mb-3 tracking-tight">
              Battle-Tested Engineering Lifecycle
            </h2>
            <p className="text-ink-secondary text-base font-sans leading-relaxed">
              Every system follows our structured 4-phase production roadmap to guarantee zero downtime and 100% code ownership:
            </p>
          </div>

          <EngineeringLifecycleFlow />
        </div>
      </section>

      {/* ══════ SECTION 5: GOOGLE REVIEWS SHOWCASE (SUBTLE BG) ══════ */}
      <section
        className="section-spacing bg-subtle border-b border-hairline"
        id="client-feedback" aria-label="Client feedback"
      >
        <div className="section-container">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold mb-4 font-sans">
              <span>★ 5.0 Rated on Google Business Profile</span>
            </div>
            <h2 className="type-h2 mb-3">
              Explore Our Work and Reviews
            </h2>
            <p className="type-lead mx-auto">
              Learn how we work, and open our Google Business Profile to read current public reviews.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {/* Review Card 1 */}
            <div className="p-7 rounded-card bg-surface border border-hairline flex flex-col justify-between shadow-sm">
              <div>
                <h3 className="font-heading font-semibold text-ink-primary mb-3">App Audit &amp; Repair</h3>
                <p className="type-body text-ink-secondary mb-4">We review security, data access, payments, and deployment risks in an existing app, then agree on a repair plan.</p>
              </div>
              <div className="pt-4 border-t border-hairline flex items-center justify-between text-xs">
                <div>
                  <p className="font-heading font-semibold text-ink-primary">Engineering service</p>
                  <p className="text-ink-muted font-sans">Scope before delivery</p>
                </div>
                <Link to="/services/vibe-coded-app-audit-and-fixing" className="text-brand-primary font-mono text-[11px]">Learn more →</Link>
              </div>
            </div>

            {/* Review Card 2 */}
            <div className="p-7 rounded-card bg-surface border border-hairline flex flex-col justify-between shadow-sm">
              <div>
                <h3 className="font-heading font-semibold text-ink-primary mb-3">App Store Publishing</h3>
                <p className="type-body text-ink-secondary mb-4">We help prepare app builds, metadata, testing, and submission workflows for Apple App Store and Google Play.</p>
              </div>
              <div className="pt-4 border-t border-hairline flex items-center justify-between text-xs">
                <div>
                  <p className="font-heading font-semibold text-ink-primary">Publishing service</p>
                  <p className="text-ink-muted font-sans">Platform rules reviewed</p>
                </div>
                <Link to="/services/app-store-play-store-publishing-and-approval" className="text-brand-primary font-mono text-[11px]">Learn more →</Link>
              </div>
            </div>

            {/* Google QR Card */}
            <div className="p-7 rounded-card bg-surface border border-amber-200 flex flex-col items-center justify-center text-center shadow-sm">
              <div className="w-36 h-36 p-2 rounded-2xl bg-white border border-hairline shadow-sm mb-3 flex items-center justify-center">
                <img
                  src="/google-qr-framed.png"
                  alt="OPEN MNC Google QR code"
                  className="w-full h-auto object-contain"
                  onError={(e) => { e.target.src = '/google-qr-code.png' }}
                />
              </div>
              <span className="text-xs text-ink-secondary font-medium mb-3 font-sans">
                Scan with phone camera to review us
              </span>
              <button
                type="button"
                onClick={() => setReviewModalOpen(true)}
                className="w-full py-2.5 rounded-btn bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-sm font-sans"
              >
                Rate OPEN MNC on Google →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ══════ SECTION 6: WHY US (CANVAS) ══════ */}
      <section
        className="section-spacing bg-canvas"
        aria-label="Why choose OpenMNC"
        id="why-openmnc"
      >
        <div className="section-container">
          <SectionHeader
            eyebrow="Why OpenMNC"
            title="Engineering First. No Agency Noise."
          />
          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-8">
            {WHY_US.map((item, i) => (
              <ScrollReveal key={item.title} delay={i * 0.15}>
                <div className="p-8 rounded-card bg-surface border border-hairline text-center group hover:border-brand-primary/40 transition-all duration-300 shadow-sm">
                  <div
                    className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center group-hover:bg-blue-100 transition-colors duration-300"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </div>
                  <h3 className="type-h3 mb-3 group-hover:text-brand-primary transition-colors duration-300">
                    {item.title}
                  </h3>
                  <p className="type-body text-ink-secondary text-sm">{item.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ SECTION 6B: FREQUENTLY ASKED QUESTIONS ══════ */}
      <HomeFaq />

      {/* ══════ SECTION 7: BOTTOM CTA (WARM SUBTLE BG) ══════ */}
      <section
        className="omc-cta-smoke relative py-24 px-4 overflow-hidden bg-subtle border-t border-hairline"
        id="start-a-project" aria-label="Call to action"
      >
        <IncenseSmoke sources="0.08,0.92" intensity={0.7} />
        <div className="relative max-w-4xl mx-auto text-center">
          <ScrollReveal>
            <h2 className="font-heading text-3xl sm:text-5xl font-extrabold text-ink-primary mb-4 tracking-tight leading-tight">
              Stop Fighting Broken Code. Ship With Senior Engineers.
            </h2>
            <p className="text-ink-secondary font-sans text-base sm:text-lg mb-8 max-w-xl mx-auto leading-relaxed">
              Book a discovery call with founder Amit Barai. We sign an NDA, audit your requirements, and ship with speed.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/contact"
                className="w-full sm:w-auto px-8 py-3.5 rounded-btn bg-brand-primary hover:bg-brand-primary-hover text-white font-sans font-semibold text-base transition-all duration-200 shadow-[0_4px_20px_rgba(37,99,235,0.35)] text-center"
              >
                Book a Free Discovery Call →
              </Link>
              <a
                href={whatsappUrl('918509684056', 'Hi Amit! I want to discuss my app project.')}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-8 py-3.5 rounded-btn bg-surface hover:bg-white border border-hairline text-ink-primary font-sans font-medium text-base transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                <MessageSquare className="w-4 h-4 text-status-success" strokeWidth={1.5} aria-hidden="true" />
                <span>WhatsApp Chat</span>
              </a>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <GoogleReviewModal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        reviewUrl={settings?.google_review_url}
      />
    </>
  )
}
