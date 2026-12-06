import { Link } from 'react-router-dom'
import SEO from '../components/SEO.jsx'
import '../styles/custom-engineering.css'

const path = '/services/custom-development/analytics-tracking'
const url = `https://openmnc.com${path}`
const title = 'Custom Analytics & Attribution Engineering | Open MNC LLP'
const description = 'Plan a private analytics and attribution system with event tracking APIs, mobile SDK integration, and ownership of your business data.'

export default function AnalyticsAttribution() {
  return <div className="eng-page">
    <SEO title={title} description={description} canonical={path} schema={[
      { '@context': 'https://schema.org', '@type': 'Service', '@id': `${url}#service`, name: 'Custom Analytics & Attribution Engineering', url, description, provider: { '@id': 'https://openmnc.com/#organization' } },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Services', item: 'https://openmnc.com/services' },
        { '@type': 'ListItem', position: 2, name: 'Custom Web & App Engineering', item: 'https://openmnc.com/services/custom-web-app-engineering' },
        { '@type': 'ListItem', position: 3, name: 'Analytics & Attribution', item: url },
      ] },
    ]} />
    <section className="eng-hero" aria-labelledby="analytics-title"><div className="eng-container"><div className="eng-hero-copy">
      <p className="premium-eyebrow">CUSTOM ANALYTICS & ATTRIBUTION</p>
      <h1 id="analytics-title">Own your product analytics data.</h1>
      <p>We design event tracking APIs and attribution workflows for teams that need to understand product usage without surrendering control of their data to a third-party platform.</p>
      <div className="eng-hero-actions"><Link className="eng-btn-primary glass-neu-btn" to="/contact?intent=b2b&service=analytics-tracking">Discuss an analytics system</Link></div>
    </div></div></section>
    <section className="eng-section" aria-labelledby="analytics-scope"><div className="eng-container"><header className="eng-section-header">
      <h2 id="analytics-scope">What we can build</h2>
      <p>Scope depends on your applications, reporting needs, consent requirements, and existing cloud infrastructure.</p>
    </header><div className="eng-bento-grid">
      <article className="eng-bento-card"><h3>Event collection</h3><p>Define meaningful product events and collect them through tracking APIs or lightweight mobile and web integrations.</p></article>
      <article className="eng-bento-card"><h3>Attribution and funnels</h3><p>Connect acquisition sources to downstream actions, then inspect conversion paths in reports built for your team.</p></article>
      <article className="eng-bento-card"><h3>Private infrastructure</h3><p>Keep agreed event data in infrastructure and accounts you control, with retention and access rules defined during discovery.</p></article>
    </div><p><Link to="/services/custom-web-app-engineering">Explore the wider web and app engineering process</Link></p></div></section>
  </div>
}
