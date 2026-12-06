import { Link } from 'react-router-dom'
import SEO from '../components/SEO.jsx'

export const policies = {
  '/privacy-policy': {
    title: 'Privacy Policy',
    sections: [
      ['Information we collect', 'When you contact us, request career guidance, or apply for a role, we collect the details you submit, such as your name, contact information, message, application details, and uploaded documents. We also process basic technical information needed to operate and protect the site.'],
      ['How we use it', 'We use this information to answer enquiries, deliver requested services, manage applications, and maintain security. We do not publish candidate or enquiry details.'],
      ['Service providers and retention', 'Hosting, email, file storage, and analytics providers may process information to operate these services. We retain information only as needed for the relevant relationship, legal obligations, and security.'],
      ['Your choices', 'To request access, correction, or deletion of information you supplied, email hello@openmnc.com. We may need to verify your identity before acting.'],
    ],
  },
  '/terms': {
    title: 'Terms of Service',
    sections: [
      ['Website information', 'This website describes Open MNC LLP services and programmes. Descriptions, availability, and prices may change. A project begins only after both parties agree to a written scope, price, schedule, and applicable terms.'],
      ['Enquiries and applications', 'Submitting an enquiry, career guidance request, or job application does not create a service contract, admission offer, employment offer, or guarantee of a particular outcome.'],
      ['Ownership and third parties', 'Deliverables, intellectual property, third-party licences, platform fees, and support responsibilities are defined in the applicable written agreement.'],
      ['Questions', 'For questions about a proposed or existing engagement, contact hello@openmnc.com.'],
    ],
  },
  '/refund-policy': {
    title: 'Refund Policy',
    sections: [
      ['Project payments', 'Payment milestones, cancellation, and refund eligibility for software, marketing, and training services are set out in the written proposal or agreement accepted for that service. Contact us with your agreement and invoice if you want a refund reviewed.'],
      ['Social media growth offer', 'For monthly social media management plans, the 25% growth offer refunds 25% of one monthly service fee if no measurable organic growth is achieved after all conditions below are met. For example, the refund is ₹1,500 on a ₹6,000 monthly service fee. The offer is evaluated after 2 to 3 consecutive months (60–90 days); immediate results are not guaranteed.'],
      ['Baseline and measurement', 'We compare results with the 30-day pre-onboarding baseline. Measures may include organic reach, local profile visits, non-follower views, or qualified enquiries, as agreed in the service proposal.'],
      ['Footage schedule', 'For self-shoot plans, the client and Open MNC agree on two footage submission days each week. These days may be rescheduled in advance. Usable raw footage must be supplied within 24–48 hours of each scheduled request.'],
      ['When the offer does not apply', 'The growth offer is void if the client misses the footage deadline without prior rescheduling, becomes unreachable and causes missed posts, changes the agreed strategy, deletes posts, restricts access, or pauses or cancels the plan before the 2 to 3 month evaluation period ends.'],
      ['Free guidance', 'Our student career guidance does not charge a counselling fee, so there is no counselling payment to refund. College or training payments, if any, are governed by the institution or programme terms shown before payment.'],
      ['Request a review', 'Email hello@openmnc.com with your name, invoice or agreement, payment date, and reason for the request. We will review it against the agreed terms.'],
    ],
  },
}

export default function Legal() {
  const path = window.location.pathname
  const policy = policies[path] || policies['/terms']
  return <article className="min-h-screen bg-canvas pt-36 pb-24 px-4">
    <SEO title={`${policy.title} | Open MNC LLP`} description={`${policy.title} for Open MNC LLP website visitors, clients, students, and applicants.`} canonical={path} />
    <div className="max-w-3xl mx-auto text-ink-primary">
      <Link to="/" className="text-brand-primary text-sm">← Home</Link>
      <h1 className="type-h1 mt-8 mb-5">{policy.title}</h1>
      <p className="text-ink-secondary mb-10">Open MNC LLP · hello@openmnc.com</p>
      {policy.sections.map(([heading, body]) => <section key={heading} className="mb-9"><h2 className="type-h3 mb-3">{heading}</h2><p className="text-ink-secondary leading-relaxed">{body}</p></section>)}
    </div>
  </article>
}
