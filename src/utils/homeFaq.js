// Homepage questions. Plain JS so the prerender script can read it too.
// Answers repeat what the service pages already state, so the schema matches the page.
export const HOME_FAQ = [
  { q: 'What does OpenMNC do?', a: 'OpenMNC is a software and app development company in Kolkata. We build custom web and mobile apps, audit and fix AI-built apps, publish apps on Google Play and the App Store, migrate and maintain live apps, set up direct ordering for restaurants and run social media growth for local brands. We also give students free career guidance after Class 12.' },
  { q: 'Can you fix an app built with Cursor, Bolt or Lovable?', a: 'Yes. We review AI-generated code line by line, remove exposed keys, secure Supabase or Firebase rules, fix broken sign-in and payments, and make the app ready for real users.' },
  { q: 'Can you help publish my app on Google Play and the App Store?', a: 'Yes. We prepare the store listing, run Google Play closed testing (new personal developer accounts need 12 testers for 14 days), answer reviewer questions and fix rejections, including Apple guidelines 4.2 and 2.1.' },
  { q: 'Who owns the code and the app?', a: 'You do. Every repository, database and cloud account is yours, and we work under a mutual NDA.' },
  { q: 'How long does a custom app take to build?', a: 'It depends on scope. We work in short sprints, and a typical first version (MVP) is live in 3 to 6 weeks, followed by regular feature releases.' },
  { q: 'Can a restaurant take orders without paying aggregator commission?', a: 'Yes. We set up your own QR ordering and website with verified payments and kitchen workflows, so you keep the margin and the customer data instead of paying up to 30% per order.' },
  { q: 'Is the career guidance for students really free?', a: 'Yes. Career counselling for students after Class 12 is free, and partner colleges offer ₹3,000 to ₹10,000 off admission fees. We also run a 3-month industrial training programme.' },
  { q: 'Where is OpenMNC based?', a: 'Our office is at Ecospace Business Park, New Town, Kolkata, West Bengal. We work with clients across India and abroad.' },
]

export const homeFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: HOME_FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
}

