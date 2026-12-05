import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, Radio, CalendarDays, EyeOff, ChartNoAxesCombined, KeyRound, ShieldCheck, ChevronDown } from 'lucide-react'
import SEO from '../components/SEO.jsx'
import GrowthVisual from '../components/growth/GrowthVisual.jsx'
import '../styles/social-growth.css'

export const growthPath = '/services/social-media-growth-systems'
export const growthTitle = 'Social Media Growth Systems & Reels Marketing | OpenMNC'
export const growthDescription = 'OpenMNC builds social media growth systems with Reels, YouTube Shorts, H-E-R-R content strategy and DM-to-WhatsApp lead funnels. Compare monthly plans.'
const url = `https://openmnc.com${growthPath}`
const enquiry = '/contact?intent=b2b&service=social-media-management'

export const growthPlans = [
  {
    name: 'Starter Growth', slug: 'starter-growth', audience: 'Build consistent visibility and give visitors a clear next step.', stage: '01 / THE FOUNDATION',
    volume: '12 short-form Reels / month', inheritance: 'Your content and lead-capture foundation',
    features: [
      ['Content & production', '12 edited Reels with captions, brand styling and retention-focused pacing for your primary channel.'],
      ['Strategy & scripting', 'Audience research, content pillars, opening hooks, script outlines and a monthly content calendar.'],
      ['Website & lead capture', 'Profile bio optimization and a link-in-bio funnel directing visitors to your existing website, enquiry form or WhatsApp contact.'],
      ['Review & publishing', 'Recording guidance, an approval workflow and 1 revision round per asset. Publishing on the agreed primary channel, with account access.'],
      ['Reporting & support', 'Monthly analytics covering reach, retention, profile visits and available enquiry data, plus asynchronous chat support.'],
    ], cta: 'Choose Starter',
  },
  {
    name: 'Authority Scale', slug: 'authority-scale', audience: 'Turn content interest into enquiries with a landing page and automated follow-up.', stage: '02 / THE CONVERSION ENGINE',
    volume: '20 Reels + 8 carousels / month', inheritance: 'Everything in Starter Growth, plus:',
    features: [
      ['Upgraded content & revisions', '20 Reels and 8 educational or authority carousels. Adaptation for a primary and one secondary channel, with 2 revision rounds per asset.'],
      ['Full H-E-R-R strategy', 'Hook, Engagement, Relativity and Reveal: complete scripts that earn attention, build trust and guide viewers towards an enquiry.'],
      ['Conversion landing page', 'Design and setup of 1 mobile-first lead page, or optimization of an existing page, with your offer, enquiry form and WhatsApp or booking link.'],
      ['Instagram DM automation', 'Supported comment-to-DM or keyword triggers deliver a useful response and invite the viewer to continue on WhatsApp or a booking page.'],
      ['WhatsApp lead automation', 'Opt-in lead capture, an instant reply, qualification questions and agreed follow-up messages, with a handoff to your team.'],
      ['Strategy & optimization', 'Monthly analytics plus strategy calls every two weeks to review content, lead quality and improvements to the enquiry journey.'],
    ], cta: 'Start Scaling', featured: true,
  },
  {
    name: 'Enterprise Dominance', slug: 'enterprise-dominance', audience: 'Connect multiple channels, paid creative and your sales team in one growth system.', stage: '03 / THE PREMIUM GROWTH SYSTEM',
    volume: '30+ custom assets / month', inheritance: 'Everything in Authority Scale, plus:',
    features: [
      ['Custom content mix', '30+ total assets across an agreed mix of Reels, carousels, Shorts, LinkedIn adaptations, founder content and ad variations. Priority revisions with agreed turnaround.'],
      ['Multi-channel strategy', 'A custom distribution playbook connecting Instagram, YouTube, LinkedIn and your website to your audience and sales goals.'],
      ['Advanced website funnels', 'Multi-step lead journeys and integration with your existing site, including agreed enquiry forms and calendar booking. Page count and integrations are confirmed in your proposal.'],
      ['CRM & lead routing', 'Sync enquiries with your customer relationship management system, assign leads to the right team and trigger sales notifications through agreed integrations.'],
      ['Advanced WhatsApp workflows', 'Multi-path qualification, segmented follow-up and approved opt-in nurture or broadcast flows, with human handoff.'],
      ['Paid boost creatives', 'Ad-ready hooks and creative variations for the agreed campaigns. Creative counts sit within the monthly asset mix; ad spend and campaign management are scoped separately.'],
      ['Dedicated strategy & reporting', 'A dedicated growth strategist, weekly alignment and a live dashboard using connected data. Refresh frequency depends on the source platforms.'],
    ], cta: 'Book Custom Plan',
  },
]
export const growthFaqs = [
  ['What is a social media growth system?', 'A social media growth system connects content strategy, short-form video production, distribution and lead capture. OpenMNC uses the H-E-R-R framework to help businesses turn attention on Instagram, YouTube and LinkedIn into relevant enquiries through DMs, WhatsApp and booking pages.'],
  ['How soon can we see inbound leads instead of just views?', 'We use the first 30 days to establish a baseline for content performance and lead tracking, then review patterns over the following 60–90 days. This is a planning window, not a guaranteed result: enquiries depend on your offer, audience, publishing consistency and sales follow-up.'],
  ['Who handles the scriptwriting and hooks?', 'OpenMNC handles audience research, content ideas, opening hooks, scripts, editing and captions within the agreed plan. Your team supplies product knowledge, verifies claims and approves the content before publication.'],
  ['What if I have never been on camera before?', 'We provide prompts, a shot list and guidance for recording in batches. Depending on your business, content can use product demonstrations, voiceovers, screen recordings or behind-the-scenes footage instead of a founder speaking to camera.'],
  ['How does the DM-to-WhatsApp funnel work?', 'A relevant call to action invites a viewer to comment, send a DM or follow a link. Where supported and approved, an automation provides a useful response and a WhatsApp or booking link. The viewer chooses to continue; platform permissions, messaging rules and consent requirements shape the setup.'],
  ['How much do the monthly growth plans cost?', 'Each plan is quoted after reviewing your channels, production needs and automation scope. Starter includes 12 Reels per month; Authority includes 20 Reels and 8 carousels; Enterprise starts at 30 assets with a custom mix. Your proposal confirms fees, revisions, shoot arrangements and any third-party costs before work begins.'],
  ['Are we locked into a long-term contract?', 'All plans require a minimum 2-month engagement. Month 1 establishes strategy, the included funnel setup and initial content. Month 2 uses audience and enquiry data to refine the system. Renewal, cancellation notice, payment terms and handover are confirmed in your proposal before you sign.'],
  ['Who owns the accounts and content?', 'Your business keeps ownership of its social accounts and the original raw footage and commissioned final assets covered by the agreement. We use role-based access wherever supported. Licensed music, stock media and third-party tools remain subject to their own licence terms.'],
  ['Do you work with businesses outside Kolkata?', 'Yes. OpenMNC is based in West Bengal, India, and works remotely with businesses across India and internationally. Local shoot availability, languages, time zones and location-specific content are confirmed during discovery.'],
]
const catalog = { '@type': 'OfferCatalog', '@id': `${url}#plans`, name: 'Social Media Growth Plans', itemListElement: growthPlans.map(plan => ({ '@type': 'Offer', name: plan.name, url: `${url}#plans`, description: `${plan.audience}. ${plan.volume}. ${plan.inheritance} ${plan.features.map(([title, detail]) => `${title}: ${detail}`).join('. ')}. Minimum 2-month engagement. Pricing on request.`, itemOffered: { '@type': 'Service', name: plan.name } })) }
export const growthSchemas = [
  { '@context': 'https://schema.org', '@type': 'Service', '@id': `${url}#service`, name: 'Social Media Growth Systems', url, description: growthDescription, serviceType: 'Social media strategy, short-form video production and lead funnel setup', provider: { '@type': 'Organization', '@id': 'https://openmnc.com/#localbusiness', name: 'OpenMNC LLP', url: 'https://openmnc.com' }, areaServed: ['India', 'Worldwide'], hasOfferCatalog: catalog },
  { '@context': 'https://schema.org', ...catalog },
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: 'https://openmnc.com' }, { '@type': 'ListItem', position: 2, name: 'Services', item: 'https://openmnc.com/services' }, { '@type': 'ListItem', position: 3, name: 'Social Media Growth Systems', item: url }] },
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: growthFaqs.map(([question, answer]) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })) },
]
const problems = [
  [Radio, 'Dead reach & weak opening hooks', 'Slow intros lose attention before your offer is understood.', 'We open with a relevant problem, visual or question and test what keeps your audience watching.'],
  [CalendarDays, 'Random posting with zero strategy', 'Disconnected posts make it harder to build a recognisable brand.', 'We plan repeatable content pillars and a realistic monthly publishing calendar.'],
  [EyeOff, 'Vanity views without lead funnels', 'Attention alone does not give a buyer a next step.', 'We connect useful content to clear calls to action, profile links and enquiry journeys.'],
  [ChartNoAxesCombined, 'No attribution or ROI tracking', 'Views cannot tell you which conversations became customers.', 'We track available content and enquiry data, then connect sales outcomes where your CRM allows.'],
]
const framework = [
  ['H', 'Hook architecture', 'Give the first three seconds a purpose.', 'Lead with a specific customer problem, a compelling demonstration or an unexpected insight. Test opening lines and visuals against your own retention baseline.'],
  ['E', 'Engagement & retention', 'Make the next moment worth watching.', 'Use clear storytelling, captions, sound design and purposeful pacing to help viewers understand the message and stay with it.'],
  ['R', 'Relativity & brand trust', 'Make the story relevant to your buyer.', 'Connect your offer to real audience questions. Show your process, explain trade-offs and use evidence you can substantiate to build confidence.'],
  ['R', 'Reveal & lead conversion', 'Turn interest into a useful next step.', 'Reveal the offer and invite a relevant action: a DM, a WhatsApp enquiry or a discovery booking. Review the quality of those conversations, not just their volume.'],
]
const workflow = [
  ['Research & a monthly script bank', 'We map audience questions, content pillars, hooks and calls to action to your business goals.'],
  ['Guided shoot or remote footage drop', 'Batch-record with a shot list and prompts. A two-hour session is a starting plan; actual time depends on the agreed scope.'],
  ['Retention editing & approval', 'We edit pacing, captions, audio and brand elements, then send the assets for your approval before publishing.'],
  ['Distribution & lead routing', 'Approved content is adapted for the agreed channels. Enquiry links and supported automations guide interested viewers to your team.'],
]
const comparison = [
  ['Monthly content', '12 Reels', '20 Reels + 8 carousels', '30+ total assets; agreed mix replaces lower-tier quantities'],
  ['Channels & adaptations', '1 primary channel', 'Primary + 1 secondary channel', 'Custom multi-channel distribution'],
  ['Revision rounds', '1 round per asset', '2 rounds per asset', 'Priority revisions; rounds and turnaround agreed'],
  ['Hooks & content calendar', 'Included', 'Included', 'Included'],
  ['Strategy & scripting', 'Foundational script outlines', 'Full H-E-R-R scripts & positioning', 'Full H-E-R-R + custom multi-channel strategy'],
  ['Bio & link-in-bio funnel', 'Included', 'Included', 'Included'],
  ['Website facility', 'Existing site / form routing; new page quoted separately', '1 conversion landing page: new or optimized', 'Landing page + agreed multi-step funnel / existing site integrations'],
  ['Instagram DM automation', 'Quoted separately', 'Supported comment / keyword triggers', 'Advanced multi-path flows'],
  ['WhatsApp automation', 'Contact link; automation quoted separately', 'Opt-in capture, auto-reply, qualification & follow-up', 'Advanced nurture, segmentation & team routing'],
  ['CRM & booking integrations', 'Quoted separately', 'WhatsApp or booking link on landing page', 'Custom CRM sync, calendar booking & sales notifications'],
  ['Paid ad creative', 'Quoted separately', 'Quoted separately', 'Included within agreed asset mix'],
  ['Reporting', 'Monthly analytics report', 'Monthly analytics report', 'Monthly review + connected live dashboard'],
  ['Support & strategy calls', 'Async chat support', 'Chat support + calls every two weeks', 'Dedicated strategist + weekly alignment'],
  ['Fees', 'Custom quote', 'Custom quote', 'Custom quote'],
]
function Intro({ number, id, title, children }) {
  return <header className="sg-section-heading"><span className="sg-eyebrow">{number} / THE GROWTH SYSTEM</span><h2 id={id}>{title}</h2><p>{children}</p></header>
}
function Channels() {
  return <div className="sg-channels" aria-label="Supported content channels"><span>Instagram Reels</span><i aria-hidden="true">✦</i><span>YouTube Shorts</span><i aria-hidden="true">✦</i><span>LinkedIn carousels</span><i aria-hidden="true">✦</i><span>DM-to-WhatsApp funnels</span></div>
}
export default function SocialMediaGrowth() {
  const [activeProblem, setActiveProblem] = useState(false)
  const [activeStep, setActiveStep] = useState(0)
  const [openFaq, setOpenFaq] = useState(0)
  return <article className="sg-page">
    <SEO title={growthTitle} description={growthDescription} canonical={growthPath} keywords="social media growth systems, Instagram Reels marketing, YouTube Shorts production, H-E-R-R framework, DM to WhatsApp automation, social media management India, OpenMNC" schema={growthSchemas} />
    <div className="sg-wrap">
      <section className="sg-hero" aria-labelledby="growth-title">
        <div className="sg-hero-copy">
          <nav className="sg-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/services">Services</Link><span>/</span><span>Social growth</span></nav>
          <span className="sg-pill"><span /> ORGANIC GROWTH ENGINE</span>
          <h1 id="growth-title">Social Media<br /><span>Growth Systems</span></h1>
          <p className="sg-lead">Turn attention into your next customer conversation.</p>
          <p className="sg-summary">OpenMNC connects retention-focused Reels, YouTube Shorts and LinkedIn content with DM-to-WhatsApp lead funnels. One system for your strategy, production, publishing and enquiry tracking.</p>
          <div className="sg-actions"><Link className="sg-button sg-primary" to={enquiry}>Book Growth Audit <ArrowUpRight size={18} /></Link><a className="sg-button" href="#plans">View Growth Plans</a></div>
          <p className="sg-small">Based in West Bengal, India. Built for local brands, founders and growing teams worldwide.</p>
        </div>
        <GrowthVisual variant="play" label="From attention to action" />
      </section>
      <Channels />
      <section className="sg-section" aria-labelledby="problems-title">
        <Intro number="01" id="problems-title" title="Why brand accounts fail to convert">Weak hooks, inconsistent content and missing next steps can leave a busy account without meaningful enquiries. We address these gaps with a connected content and lead-capture workflow.</Intro>
        <div className="sg-split"><div className="sg-problems">{problems.map(([Icon, title, issue, solution]) => <div key={title} className="sg-card sg-problem" onPointerEnter={() => setActiveProblem(true)} onPointerLeave={() => setActiveProblem(false)}><Icon size={25} aria-hidden="true" /><h3>{title}</h3><p>{issue}</p><p className="sg-solution">{solution}</p></div>)}</div><GrowthVisual variant="signal" active={activeProblem} label="Reconnect content with intent" /></div>
      </section>
      <section className="sg-section" aria-labelledby="framework-title">
        <Intro number="02" id="framework-title" title="The H-E-R-R growth engine">H-E-R-R stands for Hook, Engagement, Relativity and Reveal: OpenMNC’s four-stage content framework. It connects an attention-grabbing opening with a relevant story and a clear invitation to enquire.</Intro>
        <div className="sg-split"><ol className="sg-steps">{framework.map(([letter, title, line, detail], index) => <li key={title} className={`sg-card ${activeStep === index ? 'is-active' : ''}`}><button aria-expanded={activeStep === index} aria-controls={`growth-step-${index}`} onClick={() => setActiveStep(index)}><span className="sg-step-letter">{letter}</span><span><strong>{title}</strong><small>{line}</small></span><ChevronDown size={18} aria-hidden="true" /></button><p id={`growth-step-${index}`} hidden={activeStep !== index}>{detail}</p></li>)}</ol><GrowthVisual variant="funnel" active={activeStep % 2 === 1} label={`${framework[activeStep][0]} / ${framework[activeStep][1]}`} /></div>
        <Channels />
      </section>
      <section className="sg-section" id="production" aria-labelledby="production-title">
        <Intro number="03" id="production-title" title="Hands-free production & distribution">OpenMNC manages the content workflow from research and scripts to editing, approval and distribution. Your team contributes business knowledge, footage and sign-off while we keep the agreed production calendar moving.</Intro>
        <div className="sg-split"><div className="sg-card sg-workflow"><h3>Your monthly execution workflow</h3><ol>{workflow.map(([title, body], index) => <li key={title}><span>{String(index + 1).padStart(2, '0')}</span><div><h4>{title}</h4><p>{body}</p></div></li>)}</ol></div><div className="sg-distribution"><GrowthVisual variant="broadcast" label="One idea. More relevant touchpoints." /><ul className="sg-check-list"><li><Check />Platform-specific edits & captions</li><li><Check />Approved DM & WhatsApp lead routing</li><li><Check />Watch time, enquiries & booked-call reporting</li></ul></div></div>
      </section>
      <section className="sg-section" id="plans" aria-labelledby="plans-title">
        <Intro number="04" id="plans-title" title="Transparent growth plans">Choose a monthly content scope that fits your team and channels, then confirm the investment in a written proposal. Each plan defines deliverables; performance targets and reporting are agreed against your starting point.</Intro>
        <div className="sg-plan-guide"><p>Starter builds your presence. Authority adds website conversion and automation. Enterprise connects your channels and sales systems.</p><a href="#plan-comparison">Compare all deliverables <ChevronDown size={16} aria-hidden="true" /></a></div>
        <div className="sg-plans">{growthPlans.map(plan => <div key={plan.slug} className={`sg-card sg-plan ${plan.featured ? 'sg-featured' : ''}`}>
          {plan.featured && <span className="sg-plan-badge">RECOMMENDED FOR LEAD GENERATION</span>}
          <span className="sg-plan-stage">{plan.stage}</span><h3>{plan.name}</h3><p>{plan.audience}</p>
          <div className="sg-plan-volume">{plan.volume}</div><p className="sg-plan-inheritance">{plan.inheritance}</p>
          <ul>{plan.features.map(([title, detail]) => <li key={title}><Check size={18} strokeWidth={1.5} aria-hidden="true" /><div><strong>{title}</strong><p>{detail}</p></div></li>)}</ul>
          <p className="sg-quote">Custom quote <span>/ monthly scope</span></p><Link className={`sg-button ${plan.featured ? 'sg-primary' : ''}`} to={`${enquiry}&plan=${plan.slug}`}>{plan.cta}<ArrowUpRight size={18} /></Link>
        </div>)}</div>
        <p className="sg-plan-note">Higher plans include the capabilities of the previous plan. Content totals and revision allowances are replaced by the higher plan, not added together. Website and automation setup happen during onboarding; monthly work covers the agreed content, reporting and optimization.</p>
        <div className="sg-table-wrap" id="plan-comparison" role="region" aria-label="Growth plan comparison" tabIndex={0}><table><caption>Compare monthly deliverables &amp; setup inclusions</caption><thead><tr><th scope="col">Included scope</th>{growthPlans.map(plan => <th scope="col" key={plan.slug}>{plan.name}</th>)}</tr></thead><tbody>{comparison.map(([label, ...values]) => <tr key={label}><th scope="row">{label}</th>{values.map((value, index) => <td key={index}>{value}</td>)}</tr>)}</tbody></table></div>
        <div className="sg-engagement sg-card" aria-labelledby="engagement-title">
          <div className="sg-engagement-heading"><span className="sg-eyebrow">APPLIES TO EVERY PLAN</span><h3 id="engagement-title">A minimum 2-month engagement</h3><p>Give the system time to launch, collect real audience feedback and improve. The same minimum commitment applies to Starter Growth, Authority Scale and Enterprise Dominance.</p></div>
          <ol className="sg-engagement-months"><li><span>MONTH 01</span><h4>Build &amp; launch</h4><p>Agree positioning and scripts, prepare your calendar, set up the website and automation features included in your plan, and deploy the first content.</p></li><li><span>MONTH 02</span><h4>Learn &amp; improve</h4><p>Review retention and enquiry data, refine hooks and follow-up flows, and prioritize the formats that work for your audience. Results depend on your offer, audience and follow-up.</p></li></ol>
          <p className="sg-engagement-terms">Your written proposal confirms the start date, payment schedule, renewal, cancellation notice and handover before work begins.</p>
        </div>
        <div className="sg-scope-details" aria-label="Scope and additional costs">
          <div><h3>Confirmed in your proposal</h3><p>Exact channels, asset mix, page count, integrations, revision rounds, turnaround times and remote or on-site production arrangements. A complete website rebuild and ongoing website maintenance require an agreed scope.</p></div>
          <div><h3>Quoted separately</h3><p>Ad spend, campaign management, travel, shoot logistics, licensed media and third-party costs, including domains, hosting, CRM subscriptions and WhatsApp or automation tools, unless expressly included in your proposal.</p></div>
          <div><h3>Access &amp; setup requirements</h3><p>Publishing and automations depend on client account access, supported platform features and necessary approvals. WhatsApp follow-up uses opt-in contacts and supported messaging flows. Your team approves content and handles sales conversations after handoff.</p></div>
        </div>
      </section>
      <section className="sg-section" aria-labelledby="safety-title">
        <Intro number="05" id="safety-title" title="Your brand. Your accounts. Full visibility.">Your business retains control of its accounts, approvals and commissioned content under the agreed terms. Reporting separates audience attention from qualified enquiries and records attribution limits clearly.</Intro>
        <div className="sg-trust">{[[KeyRound, 'Account & asset ownership', 'Keep control of your logins, raw footage and agreed final assets. Third-party licences are documented.'], [ShieldCheck, 'Pre-publish approval', 'Review scripts and edits before they go live. Role-based permissions keep access proportionate.'], [ChartNoAxesCombined, 'Reporting you can act on', 'Review watch time, saves, profile visits, enquiries and booked calls. Revenue reporting requires connected sales data.']].map(([Icon, title, body]) => <div className="sg-card" key={title}><Icon aria-hidden="true" /><h3>{title}</h3><p>{body}</p></div>)}</div>
        <div className="sg-faq-header"><h2 id="faq-title">Social media growth, explained.</h2><p>Get direct answers about the process, deliverables and ownership. We confirm business-specific requirements during your growth audit.</p></div>
        <div className="sg-split sg-faq" aria-labelledby="faq-title"><div>{growthFaqs.map(([question, answer], index) => <div className={`sg-card sg-faq-item ${openFaq === index ? 'is-active' : ''}`} key={question}><h3><button aria-expanded={openFaq === index} aria-controls={`growth-answer-${index}`} id={`growth-question-${index}`} onClick={() => setOpenFaq(openFaq === index ? -1 : index)}>{question}<ChevronDown size={19} aria-hidden="true" /></button></h3><div id={`growth-answer-${index}`} role="region" aria-labelledby={`growth-question-${index}`} hidden={openFaq !== index}><p>{answer}</p></div></div>)}</div><GrowthVisual variant="orb" active={openFaq > 0} label="Clarity at every stage" /></div>
        <div className="sg-card sg-final"><div><span className="sg-eyebrow">LET’S BUILD YOUR NEXT CHAPTER</span><h3>Give your content a clear direction.</h3><p>Share your channels and business goals. We’ll discuss the gaps, the workflow and a practical starting scope.</p></div><Link to={enquiry} className="sg-button sg-primary">Book Growth Audit<ArrowUpRight size={18} /></Link></div>
      </section>
    </div>
  </article>
}
