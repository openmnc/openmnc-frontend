import { Link } from 'react-router-dom'
import { ArrowUpRight, Code2, GraduationCap, Radio, Smartphone, Database, Globe } from 'lucide-react'
import ScrollReveal from '../ScrollReveal.jsx'

const solutions = [
  { id: '01', kind: 'software', eyebrow: 'DIGITAL PRODUCTS', title: 'Custom Web & App Engineering.', copy: 'Scalable web platforms, native mobile apps and full IP handover. Built from discovery through automated CI/CD launch.', to: '/services/custom-web-app-engineering', action: 'Explore engineering', tags: ['Web & mobile', '100% Ownership'] },
  { id: '02', kind: 'growth', eyebrow: 'BRAND & GROWTH', title: 'Social that moves your business.', copy: 'Hook. Retention. Action. Reels, professional audio and WhatsApp workflows that connect your brand to its next customer.', to: '/services/social-media-growth-systems', action: 'Explore social growth', tags: ['Content systems', 'Organic reach'] },
  { id: '03', kind: 'career', eyebrow: 'YOUR NEXT CHAPTER', title: 'A clearer path to your future.', copy: 'Free career counseling, college guidance and partner fee subsidies for students. Practical direction, without the brokerage.', to: '/career-guidance', action: 'Find your direction', tags: ['Free guidance', 'Student first'] },
]
function ServiceVisual({ kind }) {
  if (kind === 'software') return <div className="service-visual software-visual" aria-hidden="true"><div className="app-window"><div className="window-dots">•••<span>openmnc / build</span></div><div className="code-line" /><div className="code-line short" /><div className="code-line medium" /><div className="code-line" /><div className="code-line short" /></div><div className="floating-chip chip-one"><Code2 /></div><div className="floating-chip chip-two"><Smartphone /></div><div className="floating-chip chip-three"><Database /></div></div>
  if (kind === 'growth') return <div className="service-visual growth-visual" aria-hidden="true"><div className="signal-ring ring-one" /><div className="signal-ring ring-two" /><div className="signal-ring ring-three" /><div className="signal-core"><Radio size={38} strokeWidth={1} /></div><span className="signal-point p-one" /><span className="signal-point p-two" /><span className="signal-point p-three" /></div>
  return <div className="service-visual career-visual" aria-hidden="true"><div className="step-block step-one" /><div className="step-block step-two" /><div className="step-block step-three"><GraduationCap size={42} strokeWidth={1.2} /></div><Globe className="career-globe" size={90} strokeWidth={0.5} /></div>
}
export default function PremiumSolutions() {
  return <section className="premium-solutions" id="our-solutions" aria-labelledby="solutions-title">
    <div className="premium-section-heading"><div><span className="premium-eyebrow">02 / WHAT WE MAKE POSSIBLE</span><h2 id="solutions-title">Different ambitions.<br /><span>One exceptional partner.</span></h2></div><p>Technology that works harder.<br />Ideas that travel further.<br />Choose where we begin.</p></div>
    <div className="premium-solution-grid">{solutions.map((item, i) => <ScrollReveal key={item.id} delay={i * .08}><article className={`premium-solution-card ${item.kind}`}><div className="solution-card-top"><span>{item.eyebrow}</span><span>{item.id}</span></div><ServiceVisual kind={item.kind} /><div className="solution-card-copy"><h3>{item.title}</h3><p>{item.copy}</p><div className="solution-tags">{item.tags.map(tag => <span key={tag}>{tag}</span>)}</div><Link to={item.to}>{item.action}<ArrowUpRight size={19} /></Link></div></article></ScrollReveal>)}</div>
  </section>
}
