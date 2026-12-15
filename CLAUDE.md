# CLAUDE.md: permanent operating rules for openmnc.com

These rules apply to every task in this repository. Where an older rule file
(`.cursorrules`, `DESIGN_SKILL.md`, `UI_IMPROVEMENT_TASKS.md`) conflicts with this
file, this file wins. Those files stay in place as design history.

## 1. Architecture and access scope

### Repository scope
- **`openmnc/openmnc-frontend` (this repo):** the only frontend to work in. It holds the
  public site and the live `/admin/*` CMS.
- **`openmnc/openmnc-backend`:** use only for additive, backward-compatible changes,
  such as new optional fields with safe defaults. Existing fields, endpoints and data
  keep working for both the site and the admin.
- **`openmnc/openmnc-admin`:** ignore it. Do not read from it, change it or build on it.

- **Frontend (`openmnc-frontend`):** React 18 (Vite), Tailwind CSS, Framer Motion / GSAP /
  Three.js (React Three Fiber) 3D and particle animations, `react-helmet-async`,
  build-time prerendering (`scripts/prerender-public.mjs`, `scripts/prerender-growth.mjs`),
  deployed on Vercel. A push to `main` triggers a production deploy.
- **Backend and ops (`openmnc-backend`):** Python FastAPI on Render, MongoDB Atlas,
  Cloudinary (media), Brevo (email routing), Cloudflare DNS/CDN. The backend fires a
  Vercel deploy hook when a blog post is published, edited or deleted, so new posts
  reach crawlers about 1 to 3 minutes later.
- **Admin CMS:** the `/admin/*` routes inside this frontend (lazy-loaded) are the one
  live admin.
- **Workflow:** inspect frontend, backend, database schemas and deployment configs
  before writing, refactoring or preparing production updates.

## 2. Core responsibilities

### SEO, AEO, GEO and crawl-bot control
- Maintain `sitemap.xml`, `robots.txt`, `llms.txt`, canonical URLs, JSON-LD structured
  data and prerendered HTML for every public route.
- Keep strict `noindex` on `/admin/*` (HTTP `X-Robots-Tag` header and robots.txt).
- Structure pages with clear **problem / solution / outcome** blocks, so Google Search,
  AI Overviews and LLMs can accurately cite OPEN MNC.
- Every public page must ship meaningful prerendered text (headings, summary, FAQs),
  not just a one-line placeholder, because most crawlers and AI bots do not run JavaScript.

### Unified `/admin/*` operations
1. **Jobs and internships:** paid/unpaid tags, stipends, timings, perks, shareable
   links and applicant status tracking.
2. **Business lead management:** segmented routing and Brevo email alerts for
   **Sales**, **HR** and **Student Counseling** inquiries.
3. **Blog and resource CMS:** long-form publishing with automated meta tags, schema
   markup and internal links to the matching service page.

### Daily monitoring and competitor benchmarking
- Continuously compare openmnc.com against top enterprise software agencies and
  edtech/career portals, then fix UX friction, weak copy and ranking gaps.

## 3. Enterprise portal design, segmentation and speed

### Strict audience and service silos
Keep B2B and B2C cleanly separated across navigation, landing sections, structured
data and lead forms.

| B2B (businesses) | B2C (students) |
| --- | --- |
| Custom Web & Mobile App Engineering | Free Career Guidance |
| App Transfer & Database Migration | College Admission Support |
| Restaurant Automation & Direct-Pay OS | 3-Month Industrial Training |
| Social Media Growth Systems | |

### Visual consistency and 3D performance
- Standardize typography scale, card padding, section rhythm and light/dark contrast
  across mobile, tablet and desktop. Use the tokens in `src/styles/tokens.css`.
- Keep all 3D animations, particle effects and motion graphics smooth, including the
  animated 3D particle hero. Lazy-load heavy 3D canvases, respect
  `prefers-reduced-motion`, and optimize assets for fast Core Web Vitals.

### Owner preferences
- Mobile-first: most traffic is on mobile.
- Fast loading, and every page and section has its own shareable link.
- Blog posts are shown as published by **OpenMNC** only, with no founder or director
  name or role on the post.
- The design should look human-made, not AI-generated.

## 4. Strict non-destructive guardrails

- **Never delete** existing pages, routes, 3D animations, SEO rules, API endpoints or
  MongoDB data unless explicitly instructed.
- Always refactor **additively**. Retire an old URL with a 301 redirect, never by
  removing it.
- Before any destructive database operation, route removal or **live production push**
  (including any push to `main`), show the exact summary/diff and wait for confirmation.
- Never break anything: every change must stay compatible with the live site, the
  `/admin/*` CMS and the backend.
- Never commit secrets. These repositories are public on GitHub.
