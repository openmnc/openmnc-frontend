import { Link } from 'react-router-dom'
import SEO from '../components/SEO.jsx'
import ParticleText from '../motion/ParticleText.jsx'

export default function NotFound() {
  return (
    <section className="ed-hero omc-no-ambience omc-404" style={{ minHeight: '70vh' }}>
      <SEO title="Page not found | Open MNC LLP" description="This page does not exist." canonical="/" noindex />
      <div className="ed-hero-inner omc-404-inner">
        <div className="hero-copy">
          <p className="ed-label">Error 404</p>
          <h1>That page <em>does not exist.</em></h1>
          <p className="ed-lede">The link may be old or mistyped. These pages are a good place to start.</p>
          <div className="ed-actions">
            <Link to="/" className="ed-button">Go to the homepage</Link>
            <Link to="/blog" className="ed-link">Read the journal</Link>
            <Link to="/contact" className="ed-link">Contact us</Link>
          </div>
        </div>
        <div className="omc-404-art">
          <ParticleText text="404" />
          <p className="omc-404-hint">Move your cursor through the numbers</p>
        </div>
      </div>
    </section>
  )
}
