import RestaurantAutomation from './pages/RestaurantAutomation.jsx'
import React, { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { HelmetProvider } from 'react-helmet-async'
import { AuthProvider } from './context/AuthContext.jsx'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import PageAmbience from './motion/PageAmbience.jsx'
import InteractiveSurfaces from './motion/InteractiveSurfaces.jsx'

// Lazy-loaded public views for minimal bundle size & zero initial CLS
const Home = lazy(() => import('./pages/Home.jsx'))
const SocialMediaGrowth = lazy(() => import('./pages/SocialMediaGrowth.jsx'))
const ServicesHub = lazy(() => import('./pages/ServicesHub.jsx'))
const Services = lazy(() => import('./pages/Services.jsx'))
const CustomWebAppEngineering = lazy(() => import('./pages/CustomWebAppEngineering.jsx'))
const AnalyticsAttribution = lazy(() => import('./pages/AnalyticsAttribution.jsx'))
const CustomWebAppDevelopment = lazy(() => import('./pages/CustomWebAppDevelopment.jsx'))
const CareerGuidance = lazy(() => import('./pages/CareerGuidance.jsx'))
const About = lazy(() => import('./pages/About.jsx'))
const Careers = lazy(() => import('./pages/Careers.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))
const Blog = lazy(() => import('./pages/Blog.jsx'))
const BlogPost = lazy(() => import('./pages/BlogPost.jsx'))
const ApplicationTracker = lazy(() => import('./pages/ApplicationTracker.jsx'))
const Legal = lazy(() => import('./pages/Legal.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

// Lazy-loaded admin views (isolated chunk — never loaded by public visitors)
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin.jsx'))
const AdminJoin = lazy(() => import('./pages/admin/AdminJoin.jsx'))
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'))
const ServicesAdmin = lazy(() => import('./pages/admin/ServicesAdmin.jsx'))
const CareersAdmin = lazy(() => import('./pages/admin/CareersAdmin.jsx'))
const SettingsAdmin = lazy(() => import('./pages/admin/SettingsAdmin.jsx'))
const ContactList = lazy(() => import('./pages/admin/ContactList.jsx'))
const BlogsAdmin = lazy(() => import('./pages/admin/BlogsAdmin.jsx'))
const ApplicationsAdmin = lazy(() => import('./pages/admin/ApplicationsAdmin.jsx'))
const EmployeesAdmin = lazy(() => import('./pages/admin/EmployeesAdmin.jsx'))
const TeamAdmin = lazy(() => import('./pages/admin/TeamAdmin.jsx'))

// Pre-reserved height loader preventing Cumulative Layout Shift (CLS)
function PageLoader() {
  return (
    <div
      className="min-h-screen bg-canvas text-ink-primary flex flex-col items-center justify-center"
      aria-label="Loading content"
    >
      <div className="w-12 h-12 rounded-full border-2 border-brand-primary/20 border-t-brand-primary animate-spin mb-4" />
      <span className="text-xs text-ink-muted font-medium tracking-wider uppercase">
        Loading OpenMNC...
      </span>
    </div>
  )
}

// New page: start at the top. Link with #section: wait for the lazy page to render, then scroll to it,
// so every section can be shared as its own link.
function RouteScroll() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      return undefined
    }
    const id = decodeURIComponent(hash.slice(1))
    let tries = 0
    let timer
    const seek = () => {
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ block: 'start' })
        return
      }
      if (tries++ < 30) timer = setTimeout(seek, 100)
    }
    seek()
    return () => clearTimeout(timer)
  }, [pathname, hash])
  return null
}

function PublicLayout({ children }) {
  const isHome = useLocation().pathname === '/'
  return (
    <div className={`premium-site dark ${isHome ? 'premium-home' : 'premium-inner-page'} min-h-screen bg-canvas text-ink-primary flex flex-col w-full overflow-x-hidden`}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar />
      <PageAmbience />
      <main id="main-content" tabIndex={-1} className="min-h-[70vh] flex-1 w-full overflow-x-hidden">{children}</main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <RouteScroll />
        <InteractiveSurfaces />
        <AuthProvider>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/services/restaurant-automation" element={<PublicLayout><RestaurantAutomation /></PublicLayout>} />
              {/* ══════ PUBLIC ROUTES (ZERO ORPHANED ROUTES) ══════ */}
              <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
              
              {/* ══════ DEDICATED HIGH-AUTHORITY SERVICE SILOS ══════ */}
              <Route
                path="/services/custom-web-app-engineering"
                element={<PublicLayout><CustomWebAppEngineering /></PublicLayout>}
              />
              <Route path="/services/custom-development/analytics-tracking" element={<PublicLayout><AnalyticsAttribution /></PublicLayout>} />
              <Route
                path="/process"
                element={<Navigate to="/services/custom-web-app-engineering#discovery" replace />}
              />
              <Route
                path="/solutions/custom-web-app-development"
                element={<PublicLayout><CustomWebAppDevelopment /></PublicLayout>}
              />
              <Route
                path="/solutions"
                element={<Navigate to="/solutions/custom-web-app-development" replace />}
              />
              <Route
                path="/solutions/custom-web-and-app-development"
                element={<Navigate to="/solutions/custom-web-app-development" replace />}
              />
              <Route
                path="/services/custom-web-app-development"
                element={<Navigate to="/solutions/custom-web-app-development" replace />}
              />

              <Route path="/services/social-media-growth-systems" element={<PublicLayout><SocialMediaGrowth /></PublicLayout>} />

              {/* Main Services Hub */}
              <Route path="/services" element={<PublicLayout><ServicesHub /></PublicLayout>} />

              {/* 5 DEDICATED LASER-FOCUSED SEO PILLAR ROUTES */}
              <Route
                path="/services/vibe-coded-app-audit-and-fixing"
                element={<PublicLayout><Services initialSlug="vibe-coded-app-audit-and-fixing" /></PublicLayout>}
              />
              <Route
                path="/services/app-store-play-store-publishing-and-approval"
                element={<PublicLayout><Services initialSlug="app-store-play-store-publishing-and-approval" /></PublicLayout>}
              />
              <Route
                path="/services/app-transfer-and-database-migration"
                element={<PublicLayout><Services initialSlug="app-transfer-and-database-migration" /></PublicLayout>}
              />
              <Route
                path="/services/custom-software-and-scalable-app-development"
                element={<PublicLayout><Services initialSlug="custom-software-and-scalable-app-development" /></PublicLayout>}
              />
              <Route
                path="/services/app-maintenance-and-support"
                element={<PublicLayout><Services initialSlug="app-maintenance-and-support" /></PublicLayout>}
              />

              {/* Dynamic slug & sub-slug fallback */}
              <Route path="/services/:slug" element={<PublicLayout><Services /></PublicLayout>} />
              <Route path="/services/:slug/:subSlug" element={<PublicLayout><Services /></PublicLayout>} />

              {/* Permanent 301/SPA Client Route Redirects for Deprecated / Old URLs */}
              <Route
                path="/services/business-automation"
                element={<Navigate to="/services" replace />}
              />
              <Route
                path="/business-automation"
                element={<Navigate to="/services" replace />}
              />
              <Route
                path="/custom-development"
                element={<Navigate to="/services/custom-software-and-scalable-app-development" replace />}
              />
              <Route
                path="/inhouse-products"
                element={<PublicLayout><Services initialSlug="inhouse-products" /></PublicLayout>}
              />
              {/* Dedicated Pillar & Core Service Routes */}
              <Route
                path="/services/social-media-management"
                element={<Navigate to="/services/social-media-growth-systems" replace />}
              />
              <Route
                path="/social-media-management"
                element={<Navigate to="/services/social-media-growth-systems" replace />}
              />

              {/* ══════ BANK-STYLE DEDICATED CAREER GUIDANCE & ACADEMY PORTAL ══════ */}
              <Route
                path="/career-guidance"
                element={<PublicLayout><CareerGuidance /></PublicLayout>}
              />
              <Route
                path="/services/student-guidance"
                element={<Navigate to="/career-guidance" replace />}
              />
              <Route
                path="/student-guidance"
                element={<Navigate to="/career-guidance" replace />}
              />
              <Route
                path="/academy"
                element={<Navigate to="/career-guidance" replace />}
              />
              <Route
                path="/industrial-training"
                element={<PublicLayout><Services initialSlug="industrial-training" /></PublicLayout>}
              />
              <Route
                path="/training"
                element={<PublicLayout><Services initialSlug="industrial-training" /></PublicLayout>}
              />

              {/* Core Company Pages */}
              <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
              <Route path="/careers" element={<PublicLayout><Careers /></PublicLayout>} />
              <Route path="/careers/track" element={<PublicLayout><ApplicationTracker /></PublicLayout>} />
              <Route path="/careers/:jobId" element={<PublicLayout><Careers /></PublicLayout>} />
              <Route path="/blog" element={<PublicLayout><Blog /></PublicLayout>} />
              <Route path="/blog/:slug" element={<PublicLayout><BlogPost /></PublicLayout>} />
              <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
              <Route path="/privacy-policy" element={<PublicLayout><Legal /></PublicLayout>} />
              <Route path="/terms" element={<PublicLayout><Legal /></PublicLayout>} />
              <Route path="/refund-policy" element={<PublicLayout><Legal /></PublicLayout>} />

              {/* ══════ ADMIN & HR PANEL ROUTES ══════ */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/join" element={<AdminJoin />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="blogs" element={<BlogsAdmin />} />
                <Route path="applications" element={<ApplicationsAdmin />} />
                <Route path="services" element={<ServicesAdmin />} />
                <Route path="careers" element={<CareersAdmin />} />
                <Route path="employees" element={<EmployeesAdmin />} />
                <Route path="profile" element={<EmployeesAdmin self />} />
                <Route path="team" element={<TeamAdmin />} />
                <Route path="settings" element={<SettingsAdmin />} />
                <Route path="contacts" element={<ContactList />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<PublicLayout><NotFound /></PublicLayout>} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </HelmetProvider>
  )
}
