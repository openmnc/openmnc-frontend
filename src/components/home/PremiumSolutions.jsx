import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import ScrollReveal from '../ScrollReveal.jsx'

const solutions = [
  { id: '01', eyebrow: 'Digital products', title: 'Custom web and app engineering', copy: 'Scalable web platforms, native mobile apps and full IP handover. Built from discovery through automated CI/CD launch.', to: '/services/custom-web-app-engineering', action: 'Explore engineering', tags: ['Web and mobile', '100% ownership'] },
  { id: '02', eyebrow: 'Brand and growth', title: 'Social that moves your business', copy: 'Hook, retention, action. Reels, professional audio and WhatsApp workflows that connect your brand to its next customer.', to: '/services/social-media-growth-systems', action: 'Explore social growth', tags: ['Content systems', 'Organic reach'] },
  { id: '03', eyebrow: 'Your next chapter', title: 'A clearer path to your future', copy: 'Free career counseling, college guidance and partner fee subsidies for students. Practical direction, without the brokerage.', to: '/career-guidance', action: 'Find your direction', tags: ['Free guidance', 'Student first'] },
]

export default function PremiumSolutions() {
  return (
    <section className="premium-solutions ed-solutions" id="our-solutions" aria-labelledby="solutions-title">
      <div className="ed-section-head">
        <div>
          <p className="ed-label">Where we can begin</p>
          <h2 id="solutions-title">Different ambitions. <em>One steady partner.</em></h2>
        </div>
        <p>Technology that works harder, and ideas that travel further. Choose where we start.</p>
      </div>
      <div className="premium-solution-grid">
        {solutions.map((item, i) => (
          <ScrollReveal key={item.id} delay={i * 0.06} direction="none">
            <article className="premium-solution-card">
              <p className="ed-card-top"><span className="ed-card-n">{item.id}</span><span>{item.eyebrow}</span></p>
              <h3>{item.title}</h3>
              <p className="ed-card-copy">{item.copy}</p>
              <p className="ed-card-tags">{item.tags.join(' · ')}</p>
              <Link to={item.to}>{item.action}<ArrowUpRight size={18} aria-hidden="true" /></Link>
            </article>
          </ScrollReveal>
        ))}
      </div>
    </section>
  )
}
