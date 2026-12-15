import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createServer } from 'vite'
import { organizationSchema, localBusinessSchema, websiteSchema, blogPostSchema, jobPostingSchema, serviceSchema } from '../src/utils/jsonld.js'
import { jobPath } from '../src/utils/jobs.js'
import { dynamicFaqSchema } from '../src/utils/jsonld.js'
import { articlePageHtml } from '../src/utils/articleHtml.js'
import { HOME_FAQ, homeFaqSchema } from '../src/utils/homeFaq.js'
import { SERVICE_GROUPS, INDUSTRIES } from '../src/components/navigation/siteMap.js'
import { clip, plainText } from '../src/utils/articleMarkdown.js'

const base = 'https://openmnc.com'
const configuredApi = (process.env.VITE_API_URL || process.env.PRERENDER_API_URL || 'https://openmnc-backend.onrender.com/api').replace(/\/+$/, '')
const api = configuredApi.endsWith('/api') ? configuredApi : `${configuredApi}/api`
const pages = [
  ['/', 'Custom Software & App Development Company in Kolkata | OpenMNC', 'OpenMNC builds custom web and mobile apps in Kolkata, fixes AI-built apps, publishes on Play Store and App Store, and sets up commission-free restaurant ordering.', 'Custom software & app development, built to last', 'We build web and mobile apps, fix AI-built prototypes, get apps approved on Google Play and the App Store, and set up commission-free ordering for restaurants. Local brands grow with us on social media, and students get free career guidance.'],
  ['/services', 'Business Software Services | Open MNC LLP', 'Explore custom web and app engineering, restaurant automation, and social media growth services from Open MNC LLP.', 'Business software services', 'Choose the service that matches your project.'],
  ['/services/custom-web-app-engineering', 'Custom Web & App Engineering | Open MNC LLP', 'Custom web platforms and mobile app engineering with defined scope and ownership.', 'Custom web and app engineering', 'Scalable websites, applications, and product engineering.'],
  ['/services/custom-development/analytics-tracking', 'Custom Analytics & Attribution Engineering | Open MNC LLP', 'Plan a private analytics and attribution system with event tracking APIs, mobile SDK integration, and ownership of your business data.', 'Custom analytics and attribution engineering', 'Define meaningful product events, collect them through tracking APIs or lightweight mobile and web integrations, and inspect conversion paths in reports. Keep agreed event data in infrastructure and accounts you control, with retention and access rules defined during discovery.'],
  ['/solutions/custom-web-app-development', 'Custom Web & App Development | Open MNC LLP', 'Plan and build a custom web or mobile application with Open MNC LLP.', 'Custom web and app development', 'Product strategy, engineering, and launch support.'],
  ['/services/vibe-coded-app-audit-and-fixing', 'Vibe-Coded App Audit & Fixing | Open MNC LLP', 'Audit and repair AI-generated app prototypes for security, reliability, and production use.', 'Vibe-coded app audit and fixing', 'Review authentication, data security, deployment, and application quality.'],
  ['/services/app-store-play-store-publishing-and-approval', 'App Store & Play Store Publishing | Open MNC LLP', 'Get help preparing and submitting apps to Apple App Store and Google Play.', 'App Store and Play Store publishing', 'App review preparation, submission, and rejection fixes.'],
  ['/services/app-transfer-and-database-migration', 'App Transfer & Database Migration | Open MNC LLP', 'Plan app ownership transfers and database migrations with Open MNC LLP.', 'App transfer and database migration', 'Move application accounts, infrastructure, and data with a documented handover.'],
  ['/services/custom-software-and-scalable-app-development', 'Custom Software Development | Open MNC LLP', 'Build scalable custom software and mobile applications for your business.', 'Custom software and scalable app development', 'Full cycle product engineering for web and mobile.'],
  ['/services/app-maintenance-and-support', 'App Maintenance & Support | Open MNC LLP', 'Maintain and support existing web and mobile applications.', 'App maintenance and support', 'Updates, monitoring, bug fixes, and ongoing engineering support.'],
  ['/services/social-media-growth-systems', 'Social Media Growth Systems | Open MNC LLP', 'Short-form content strategy and lead capture workflows for businesses.', 'Social media growth systems', 'Reels, Shorts, content production, and enquiry tracking.'],
  ['/services/restaurant-automation', 'Restaurant Automation | Open MNC LLP', 'Direct ordering and restaurant workflow software.', 'Restaurant automation', 'QR ordering, payment verification, and kitchen workflows.'],
  ['/career-guidance', 'Free Career Guidance for Students | Open MNC LLP', 'Free career guidance for students after Class 12 in Kolkata and West Bengal. Ask about courses, colleges, and eligibility for partner offers.', 'Free student career guidance', 'Discuss courses, college options, and next steps with our guidance team.'],
  ['/services/industrial-training', 'Industrial Training | Open MNC LLP', 'Explore industrial training in software, IoT, and robotics.', 'Industrial training', 'Learn about available technical training programmes.'],
  ['/about', 'About Open MNC LLP | Kolkata Software Company', 'Learn about Open MNC LLP, its founder Amit Barai, software engineering work, and student guidance initiatives.', 'About Open MNC LLP', 'An engineering company based in Kolkata, West Bengal.'],
  ['/contact', 'Contact Open MNC LLP | Kolkata, India', 'Contact Open MNC LLP at hello@openmnc.com or +91 8509684056 about software projects and student guidance.', 'Contact Open MNC LLP', 'Ecospace Business Park, 4B Block, 8th Floor, New Town, Kolkata, West Bengal, India.'],
  ['/blog', 'Engineering Articles & Career Guides | Open MNC LLP', 'Read Open MNC LLP articles on software engineering, app publishing, and career guidance.', 'Articles and career guides', 'Read focused guides from the Open MNC team.'],
  ['/careers', 'Careers & Internships | Open MNC LLP', 'Explore current engineering jobs and internships at Open MNC LLP.', 'Careers and internships', 'See current roles and apply online.'],
  ['/careers/track', 'Candidate Application Tracker | Open MNC LLP', 'Private application status lookup for Open MNC LLP candidates.', 'Candidate application tracker', 'Use your application email and private tracking code to check your status.'],
  ['/privacy-policy', 'Privacy Policy | Open MNC LLP', 'How Open MNC LLP handles enquiries, applications, and personal information.', 'Privacy Policy', 'Read how we collect, use, and retain information.'],
  ['/terms', 'Terms of Service | Open MNC LLP', 'Terms for the Open MNC LLP website and service enquiries.', 'Terms of Service', 'Read our website and engagement terms.'],
  ['/refund-policy', 'Refund Policy | Open MNC LLP', 'How Open MNC LLP reviews refund requests under written service agreements.', 'Refund Policy', 'Read payment and refund information for services.'],
]
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const cleanText = value => String(value ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const safeJson = value => JSON.stringify(value).replace(/</g, '\\u003c')
let serviceData = []
let policies = {}
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
try {
  ({ STATIC_SERVICES: serviceData } = await vite.ssrLoadModule('/src/pages/Services.jsx'));
  ({ policies } = await vite.ssrLoadModule('/src/pages/Legal.jsx'));
}
finally { await vite.close() }
const timeout = null // each request has its own timeout and retries, see fetchJson
let blogs = [], jobs = [], cmsServices = []
const isProduction = process.env.VERCEL_ENV === 'production'
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
// The Render backend may be asleep. Try three times, giving it time to wake up, instead of failing the build.
const fetchJson = async (url, tries = isProduction ? 3 : 1) => {
  let lastError
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(isProduction ? 45000 : 15000) })
      if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`)
      const data = await response.json()
      if (!Array.isArray(data)) throw new Error(`${url} did not return an array`)
      return data
    } catch (error) {
      lastError = error
      if (attempt < tries) { console.warn(`[prerender] ${url} attempt ${attempt} failed (${error.message}); retrying`); await wait(15000) }
    }
  }
  throw lastError
}
const fetchPublishedBlogs = async () => {
  const all = []
  while (true) {
    const batch = await fetchJson(`${api}/blogs?limit=100&skip=${all.length}`)
    all.push(...batch)
    if (batch.length < 100) return all
  }
}
try {
  const [b, j, s] = await Promise.allSettled([
    fetchPublishedBlogs(),
    fetchJson(`${api}/careers`),
    fetchJson(`${api}/services`),
  ])
  const failed = [['blogs', b], ['careers', j], ['services', s]].filter(([, result]) => result.status === 'rejected')
  for (const [feed, result] of failed) console.error(`[prerender] ${feed} feed ${api}/${feed} failed: ${result.reason?.stack || result.reason}`)
  if (failed.length && process.env.VERCEL_ENV === 'production') throw new Error(`Production CMS snapshot failed: ${failed.map(([feed, result]) => `${feed}: ${result.reason?.message}`).join('; ')}`)
  blogs = b.status === 'fulfilled' ? b.value.filter(x => x.is_published && x.slug) : []
  jobs = j.status === 'fulfilled' ? j.value.filter(x => (x.id || x._id) && x.is_active !== false) : []
  cmsServices = s.status === 'fulfilled' ? s.value.filter(x => x.slug && x.is_active !== false) : []
  if (failed.length) console.warn(`[prerender] ${failed.length} CMS feed(s) unavailable. Dynamic pages cannot be generated from this snapshot.`)
} catch (error) {
  if (process.env.VERCEL_ENV === 'production') throw error
  console.warn(`CMS snapshot unavailable: ${error.message}. Static routes remain available.`)
} finally { clearTimeout(timeout) }

for (const post of blogs) pages.push([`/blog/${post.slug}`, `${post.title} | Open MNC LLP`, clip(post.meta_description || post.excerpt || plainText(post.content) || post.technical_solution || post.title, 155), post.title, cleanText([post.content,post.problem_statement,post.technical_solution,post.expected_outcome].filter(Boolean).join(' ')), post.updated_at || post.created_at, blogPostSchema(post), post.cover_image])
for (const job of jobs) {
  const fullText = [job.description, ...['responsibilities','requirements','benefits','unpaid_benefits','stipend_benefits','selection_process','tech_stack'].flatMap(field => job[field] || []),job.lor_terms,job.ppo_terms,job.bonus_terms,job.application_instructions,job.terms].filter(Boolean).join(' ')
  pages.push([jobPath(job), `${job.title} | Open MNC Careers`, cleanText(job.description).slice(0, 155), job.title, cleanText(fullText), job.updated_at || job.posted_at, jobPostingSchema(job)])
}
for (const service of cmsServices) {
  const path = `/services/${service.slug}`
  // These legacy CMS records share intent with dedicated canonical pages.
  if (['custom-development', 'social-media-management', 'student-guidance'].includes(service.slug)) continue
  if (pages.some(p => p[0] === path)) continue
  pages.push([path, `${service.title} | Open MNC LLP`, cleanText(service.description).slice(0, 155), service.title, [service.description, service.problem_statement, service.technical_solution, service.expected_outcome].filter(Boolean).join(' '), service.updated_at, serviceSchema(service)])
}
for (const page of pages) {
  if (page[0] === '/services/custom-development/analytics-tracking') {
    page[6] = { '@context': 'https://schema.org', '@type': 'Service', '@id': `${base}${page[0]}#service`, name: page[3], url: `${base}${page[0]}`, description: page[2], provider: { '@id': `${base}/#organization` } }
    continue
  }
  const service = serviceData.find(s => page[0] === `/services/${s.slug}`)
  if (!service) continue
  page[4] = [service.description, service.problem_statement, service.technical_solution, service.expected_outcome].filter(Boolean).join(' ')
  page[6] = serviceSchema(service)
}

const template = await readFile('dist/index.html', 'utf8')
const remove = template.replace(/<title>[\s\S]*?<\/title>/i, '').replace(/<meta\s+(?:name|property)="(?:title|description|keywords|author|robots|og:[^"]+|twitter:[^"]+)"[^>]*>/gi, '').replace(/<link\s+rel="canonical"[^>]*>/gi, '').replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/gi, '')
const related = path => path === '/services/custom-web-app-engineering' ? ['/services/custom-development/analytics-tracking', '/services', '/contact'] : path.startsWith('/services/') ? ['/services', '/contact'] : path.startsWith('/blog/') ? ['/blog', '/contact'] : path.startsWith('/careers/') ? ['/careers', '/contact'] : ['/', '/services', '/career-guidance', '/contact']
for (const [path, title, description, heading, copy, modified, schema, image] of pages) {
  if (path === '/services/social-media-growth-systems') continue // Dedicated full-page prerender.
  const url = `${base}${path === '/' ? '/' : path}`
  const post = path.startsWith('/blog/') ? blogs.find(b => `/blog/${b.slug}` === path) : null
  const breadcrumb = post ? { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ['Blog', '/blog'], [post.title, path]].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${base}${p}` })) } : null
  const schemas = path === '/' ? [websiteSchema, organizationSchema, localBusinessSchema, homeFaqSchema] : post ? [schema, breadcrumb, dynamicFaqSchema(post.faqs)].filter(Boolean) : [schema || organizationSchema]
  const robots = path === '/careers/track' ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'
  const head = `<title>${escape(title)}</title><meta name="description" content="${escape(description)}"><meta name="robots" content="${robots}"><link rel="canonical" href="${escape(url)}"><meta property="og:type" content="${path.startsWith('/blog/') ? 'article' : 'website'}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${escape(url)}"><meta property="og:image" content="${escape(image || `${base}/logo.webp`)}"><meta name="twitter:card" content="summary_large_image">${schemas.map(s => `<script type="application/ld+json">${safeJson(s)}</script>`).join('')}`
  const links = related(path).filter(p => p !== path).map(p => { const page = pages.find(x => x[0] === p); return page ? `<a href="${escape(p)}">${escape(page[3])}</a>` : '' }).join(' ')
  const service = serviceData.find(s => path === `/services/${s.slug}`)
  const extra = service?.faqs?.slice(0, 5).map(f => `<section><h2>${escape(f.question)}</h2><p>${escape(f.answer)}</p></section>`).join('') || ''
  // Homepage: the service directory, industries and FAQ, so crawlers see the same structure as visitors.
  const homeHtml = path === '/' ? `<section><h2>Software development services, sorted by what you need</h2>${SERVICE_GROUPS.map(g => `<section><h3>${escape(g.title)}</h3><p>${escape(g.line)}</p><ul>${g.links.map(l => `<li><a href="${escape(l.to)}">${escape(l.label)}</a>: ${escape(l.desc)}</li>`).join('')}</ul></section>`).join('')}</section><section><h2>Who we build for, and the problem we solve</h2>${INDUSTRIES.map(i => `<section><h3>${escape(i.title)}</h3><p>${escape(i.problem)} ${escape(i.answer)} <a href="${escape(i.to)}">${escape(i.cta)}</a></p></section>`).join('')}</section><section><h2>Frequently asked questions</h2>${HOME_FAQ.map(f => `<section><h3>${escape(f.q)}</h3><p>${escape(f.a)}</p></section>`).join('')}</section>` : ''
  const legal = policies[path]?.sections.map(([q, a]) => `<section><h2>${escape(q)}</h2><p>${escape(a)}</p></section>`).join('') || ''
  let article = `<article><h1>${escape(heading)}</h1><p>${escape(copy)}</p>`
  if (post) { try { article = articlePageHtml(post) } catch (error) { console.warn(`[prerender] full article HTML failed for ${path}: ${error.message}`) } }
  const content = `<main id="main-content">${article.replace(/<\/article>$/, '')}${extra}${homeHtml}${legal}${path === '/blog' ? blogs.map(p => `<p><a href="/blog/${escape(p.slug)}">${escape(p.title)}</a> — ${escape(p.excerpt)}</p>`).join('') : ''}${path === '/careers' ? jobs.map(j => `<p><a href="${escape(jobPath(j))}">${escape(j.title)}</a></p>`).join('') : ''}</article><nav aria-label="Related pages">${links}</nav></main>`
  const html = remove.replace('</head>', `${head}</head>`).replace(/<div id="root">[\s\S]*?<\/div>(?=\s*<script|\s*<\/body>)/, `<div id="root">${content}</div>`)
  const output = `dist${path === '/' ? '' : path}/index.html`
  if (path !== '/') await mkdir(`dist${path}`, { recursive: true })
  await writeFile(output, html)
}
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter(([path]) => path !== '/careers/track').map(([path,,,,,modified]) => `  <url><loc>${escape(`${base}${path === '/' ? '/' : path}`)}</loc>${modified ? `<lastmod>${escape(String(modified).slice(0, 10))}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`
await writeFile('dist/sitemap.xml', sitemap)

// A real 404 page: Vercel serves dist/404.html with a 404 status for any address that matches nothing.
const notFoundHead = `<title>Page not found | Open MNC LLP</title><meta name="robots" content="noindex, nofollow">`
await writeFile('dist/404.html', remove.replace('</head>', `${notFoundHead}</head>`).replace(/<div id="root">[\s\S]*?<\/div>(?=\s*<script|\s*<\/body>)/, `<div id="root"><main id="main-content"><h1>Page not found</h1><p>This page does not exist.</p><nav><a href="/">Home</a> <a href="/blog">Blog</a> <a href="/services">Services</a> <a href="/contact">Contact</a></nav></main></div>`))

// llms.txt: the hand-written intro plus every published article, so AI tools can find each one.
try {
  const intro = (await readFile('public/llms.txt', 'utf8')).trimEnd()
  const list = blogs.map(p => `- [${p.title}](${base}/blog/${p.slug}): ${clip(p.meta_description || p.excerpt || '', 140)}`).join('\n')
  await writeFile('dist/llms.txt', `${intro}\n${list ? `\n## Articles\n\n${list}\n` : ''}`)
} catch (error) { console.warn(`[prerender] llms.txt not updated: ${error.message}`) }

// RSS feed for readers, Bing and Perplexity.
const rss = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>OpenMNC Journal</title><link>${base}/blog</link><description>Articles on software engineering, app publishing and career guidance from OpenMNC.</description>\n${blogs.map(p => `<item><title>${escape(p.title)}</title><link>${base}/blog/${escape(p.slug)}</link><guid>${base}/blog/${escape(p.slug)}</guid>${p.created_at ? `<pubDate>${new Date(p.created_at).toUTCString()}</pubDate>` : ''}<description>${escape(clip(p.meta_description || p.excerpt || '', 300))}</description></item>`).join('\n')}\n</channel></rss>\n`
await writeFile('dist/blog/rss.xml', rss)
console.log(`Prerendered ${pages.length} public routes (${blogs.length} articles, ${jobs.length} jobs).`)
console.log(`[prerender] Blog routes: ${blogs.length ? blogs.map(post => `/blog/${post.slug}`).join(', ') : '(none)'}`)
console.log(`[prerender] Job routes: ${jobs.length ? jobs.map(jobPath).join(', ') : '(none)'}`)
