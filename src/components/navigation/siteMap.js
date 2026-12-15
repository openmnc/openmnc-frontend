// One map of what OpenMNC offers, grouped the way people search for it.
// The homepage directory, the Services menu and the footer all read from here,
// so a service only has to be named once. Every route below already exists.
//
// Group and link names follow common search phrases (checked by public web
// search, December 2026): "app development company in Kolkata", "custom
// software development", "fix vibe coded app" / "Lovable Bolt Cursor audit",
// "Google Play 12 testers closed testing", "restaurant QR ordering system",
// "free career counselling after 12th".

export const SERVICE_GROUPS = [
  {
    id: 'build',
    step: '01',
    verb: 'Build',
    title: 'Custom software & app development',
    line: 'New web platforms, SaaS products and Android/iOS apps, built from scratch and handed over with full ownership.',
    links: [
      { label: 'Custom software & scalable app development', desc: 'Full-cycle SaaS, web and iOS/Android apps built for growth', to: '/services/custom-software-and-scalable-app-development' },
      { label: 'Custom web & app engineering', desc: 'Web platforms and native mobile apps with 100% IP handover', to: '/services/custom-web-app-engineering' },
      { label: 'Ordering websites & D2C apps', desc: 'Direct ordering sites and apps for cloud kitchens and D2C brands', to: '/solutions/custom-web-app-development' },
      { label: 'Analytics & attribution tracking', desc: 'Event tracking, mobile SDKs and data you own', to: '/services/custom-development/analytics-tracking' },
    ],
  },
  {
    id: 'fix',
    step: '02',
    verb: 'Fix',
    title: 'AI-built app audit & fixing',
    line: 'Prototypes made with Cursor, Bolt, Lovable or Replit, checked line by line and made safe for real users.',
    links: [
      { label: 'Vibe-coded app audit & fixing', desc: 'Exposed keys, broken sign-in and Supabase/Firebase rules fixed', to: '/services/vibe-coded-app-audit-and-fixing' },
    ],
  },
  {
    id: 'launch',
    step: '03',
    verb: 'Launch',
    title: 'Play Store & App Store publishing',
    line: 'Get through Google and Apple review, including the 12-tester closed test and repeat rejections.',
    links: [
      { label: 'Play Store & App Store publishing', desc: 'Closed testing, review replies and rejection fixes', to: '/services/app-store-play-store-publishing-and-approval' },
      { label: 'App transfer & database migration', desc: 'Move an app, its users and its data without downtime', to: '/services/app-transfer-and-database-migration' },
    ],
  },
  {
    id: 'maintain',
    step: '04',
    verb: 'Maintain',
    title: 'App maintenance & support (AMC)',
    line: 'Yearly OS and SDK updates, uptime monitoring and bug fixes, so a live app stays live.',
    links: [
      { label: 'App maintenance & support (AMC)', desc: 'Updates, monitoring and a bug-fix safety net', to: '/services/app-maintenance-and-support' },
    ],
  },
  {
    id: 'grow',
    step: '05',
    verb: 'Grow',
    title: 'Restaurant ordering & social media growth',
    line: 'Commission-free direct orders for restaurants, and Reels plus WhatsApp lead capture for local brands.',
    links: [
      { label: 'Restaurant QR ordering & automation', desc: 'Direct orders and kitchen workflows without 30% commissions', to: '/services/restaurant-automation' },
      { label: 'Social media growth systems', desc: 'Reels, content strategy and DM-to-WhatsApp lead funnels', to: '/services/social-media-growth-systems' },
    ],
  },
  {
    id: 'learn',
    step: '06',
    verb: 'Learn',
    title: 'Career guidance & industrial training',
    line: 'Free counselling for students after Class 12, partner college fee subsidies, training and internships.',
    links: [
      { label: 'Free career guidance after 12th', desc: 'Aptitude counselling and the right college roadmap', to: '/career-guidance' },
      { label: 'College fee subsidies (₹3k–₹10k)', desc: 'Partner college admission grants', to: '/career-guidance#subsidies' },
      { label: 'Industrial training (3 months)', desc: 'Hands-on IoT, robotics, drones and full-stack work', to: '/services/industrial-training' },
      { label: 'Engineering internships', desc: 'Work on live OpenMNC systems', to: '/careers' },
    ],
  },
]

export const INDUSTRIES = [
  { title: 'Restaurants, cafés & cloud kitchens', problem: 'Aggregators take up to 30% of every order and keep the customer.', answer: 'Your own QR ordering and website, kitchen workflows and WhatsApp updates.', to: '/services/restaurant-automation', cta: 'Restaurant automation' },
  { title: 'Startups & founders', problem: 'An idea, or an AI-built prototype that breaks under real users.', answer: 'A secure, scalable product, launched on both app stores.', to: '/services/custom-software-and-scalable-app-development', cta: 'Custom app development' },
  { title: 'D2C & e-commerce brands', problem: 'Paying marketplaces for customers you never get to know.', answer: 'A direct ordering site or app with analytics you own.', to: '/solutions/custom-web-app-development', cta: 'Ordering websites & apps' },
  { title: 'App owners & buyers', problem: 'An app to move, sell or keep running after the first launch.', answer: 'Safe transfer, database migration and yearly maintenance.', to: '/services/app-transfer-and-database-migration', cta: 'Transfer & maintenance' },
  { title: 'Local businesses & brands', problem: 'Posting every day without new customers walking in.', answer: 'Short-form content and lead capture that end in a WhatsApp chat.', to: '/services/social-media-growth-systems', cta: 'Social media growth' },
  { title: 'Students & parents', problem: 'Choosing a course and college after Class 12 without a broker.', answer: 'Free counselling, partner fee subsidies and industrial training.', to: '/career-guidance', cta: 'Free career guidance' },
]

export const COMPANY_LINKS = [
  { label: 'About OpenMNC', to: '/about' },
  { label: 'All services', to: '/services' },
  { label: 'In-house products', to: '/inhouse-products' },
  { label: 'Blog & guides', to: '/blog' },
  { label: 'Careers & internships', to: '/careers' },
  { label: 'Track an application', to: '/careers/track' },
  { label: 'Contact us', to: '/contact' },
]

export const LEGAL_LINKS = [
  { label: 'Privacy policy', to: '/privacy-policy' },
  { label: 'Terms of service', to: '/terms' },
  { label: 'Refund policy', to: '/refund-policy' },
]

// The Services menu: three columns, each a kind of visitor.
const linksOf = (id) => SERVICE_GROUPS.find((g) => g.id === id).links
const ORDERING = linksOf('build').find((l) => l.to === '/solutions/custom-web-app-development')

export const MENU_COLUMNS = [
  {
    id: 'apps',
    title: 'Build, fix & launch apps',
    links: [
      ...linksOf('build').filter((l) => l !== ORDERING),
      ...linksOf('fix'),
      ...linksOf('launch'),
      ...linksOf('maintain'),
    ],
  },
  {
    id: 'business',
    title: 'Grow your business',
    links: [...linksOf('grow'), ORDERING],
  },
  {
    id: 'students',
    title: 'Students & careers',
    links: [...linksOf('learn'), { label: 'Track an application', desc: 'Live status of internship and subsidy applications', to: '/careers/track' }],
  },
]
