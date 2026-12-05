# OpenMNC: section-by-section UI improvement

## Visual reference implementation — 5 December update

The user's supplied reference supersedes the earlier light-first rollout. Implemented a dark cinematic homepage with a lazy-loaded Three.js particle knot, pointer response, pause control, mobile/reduced-motion static artwork, dimensional service illustrations, floating glass labels and a violet navigation shell. Homepage content sections and footer share the new dark material palette. Public route layouts now share the palette, typography, form and card treatment. The main frontend's embedded admin has matching panels, sidebar icons, active navigation and input styling.

Validation: production build passes; 31 browser checks pass, including public and embedded-admin route smoke checks at desktop/mobile sizes, homepage visuals at 390/768/1440px, pause/reduced-motion behavior, and navigation interactions.

Dedicated homepage components live in `src/components/home/`; shared theme CSS is in `src/styles/premium-home.css`. Existing business routes and backend models remain intact. This is a visual redesign and shared styling pass, not completion of the queued CMS, SEO or data architecture upgrades. The separate legacy `admin/` project is not changed; the running app's `/admin/*` routes are styled and tested. Browser route checks use mocked data and do not verify live backend submissions.

Updated: 5 December 2026. Work in small parts; finish the checks for one part before starting the next. This board implements the user's new brief, which takes precedence over older conflicting font and color rules.

## Working agreement

- Preserve existing company content, API endpoints, form behavior, records, and routes.
- Use Inter and the exact five-color light/dark palette in `src/styles/tokens.css`. Use readable derived text colors where the dark accent cannot meet contrast requirements.
- Migrate styles per section. The navigation supports both palettes; a site-wide theme switch waits until the remaining pages support dark mode.
- Extract each completed section into its own component. Keep API fetching and business logic separate from presentation.
- Use animation for orientation and feedback. Respect reduced motion; keep native scrolling until enhanced scrolling has been tested with anchors, dialogs, and keyboard input.
- Do not run database migrations, publish, or submit real enquiries during UI checks.
- A task is complete only after the build and relevant interaction/responsive checks pass. Do not claim the entire application is bug-free from a build alone.

## Repository map

| Area | Current implementation | Follow-up |
| --- | --- | --- |
| Public site | `frontend/`, React 18 + Vite + Tailwind | Migrate one section at a time |
| Embedded admin | `frontend/src/pages/admin/` | Keep aligned with standalone admin |
| Standalone admin | `admin/` | Audit duplication before changing editors |
| API | `backend/`, FastAPI + MongoDB models | Extend models compatibly before data-dependent UI |
| SEO | Existing `SEO.jsx`, JSON-LD helpers, robots and sitemap | Extend existing implementation; avoid a competing SEO component |
| Home | Hero, stats, service pillars, growth/education sections, delivery process, why-us, CTA | Extract and validate independently |

## Part 1 — foundation and navigation

- [x] Inspect public routes, dependencies, existing styles, and model fields.
- [x] Confirm baseline production build.
- [x] Add exact light/dark palette tokens, semantic text/surface colors, glass card/button utilities.
- [x] Install self-hosted Inter and use it in the new navigation.
- [x] Install requested Motion, GSAP, GSAP React, ThreeUI and Lenis packages. Preserve existing compatible Three.js, React Three Fiber/Drei and Lucide packages. Align Three.js types with the installed runtime.
- [x] Extract shared navigation data.
- [x] Rebuild desktop/mobile navigation with readable service descriptions and all five engineering links.
- [x] Add careers navigation, active states, 44px minimum controls, focus outlines, and skip-to-content.
- [x] Add Escape/outside/focus-away dismissal, mobile focus containment, background inert state, scroll restoration, and breakpoint cleanup.
- [x] Add reduced-motion behavior to navigation and shared scroll reveals.
- [x] Remove hardcoded rating claims from navigation while preserving the Google review action.
- [x] Production build passes.
- [x] Eleven Edge browser tests pass at 390, 768, 1024 and 1440px, including both navigation palettes, text contrast, keyboard behavior, route changes and resize cleanup. Tests use mocked API responses.
- [x] Apply compatible dependency audit fix; critical cross-spawn finding resolved.

## Part 2 — homepage hero only (next)

- [ ] Install/read the requested Taste and Motion skills before the hero redesign; inspect their instructions and compatibility first.
- [ ] Extract `HomeHero` from `Home.jsx`, preserving enquiry links and business facts.
- [ ] Create an asymmetric heading/copy/visual layout, with one descriptive page h1.
- [ ] Apply Inter and new semantic palette to this section only.
- [ ] Build a purposeful engineering visual; isolate ThreeUI/WebGL in a lazy-loaded component.
- [ ] Static fallback below 768px, with reduced motion, unavailable WebGL, or context loss.
- [ ] Add restrained pointer response and entrance motion; avoid loading multiple animation engines for the same effect.
- [ ] Verify first-screen CTA visibility, keyboard use, contrast, 390/768/1440 layouts and build.

## Part 3 — homepage sections, individually

Complete each row before starting the following row.

| Task | Section | Change and acceptance check |
| --- | --- | --- |
| H02 | Statistics strip | Readable labels, responsive spacing, reduced-motion counters; retain only existing supported figures |
| H03 | Engineering service pillars | Clear service hierarchy, complete titles, problem/solution/CTA; all destinations work |
| H04 | Web/app growth | Extract comparison diagram; improve mobile reading and keyboard-operable enquiry |
| H05 | Social media | Clear workflow, deliverables and inquiry path; avoid ambiguous savings promises |
| H06 | Delivery process | Numbered steps, deliverables, scoped motion; no hidden content without scrolling |
| H07 | Career/education offering | Separate student intent from business services; verify guidance, subsidy and training links |
| H08 | Why OpenMNC | Readable proof and differentiators; no invented clients or testimonials |
| H09 | Final enquiry CTA | Clear action hierarchy, 44px controls, working contact and WhatsApp links |
| H10 | Footer | Group company/services/student links, readable contact details, keyboard focus and mobile layout |
| H11 | Homepage completion | Verify all sections together, both themes, headings, performance, errors and complete build |

## Part 4 — public pages, one page/section at a time

- [ ] Services hub: search/navigation, clear categories, loading/error/empty states.
- [ ] Service detail: problem, technical solution, workflow, deliverables, outcomes, FAQs and contextual enquiry.
- [ ] Package comparison/modal: keyboard focus, included/excluded deliverables, terms and selected-package handoff.
- [ ] Custom web/app development: hero, comparison, workflow, pricing and CTA in separate tasks.
- [ ] Career guidance: hero, benefits, courses, application process, form, FAQs in separate tasks.
- [ ] About: hero, mission/leadership, values, milestones; preserve verified content.
- [ ] Contact: direct channels, enquiry categories, form validation, submission success/failure and retry.
- [ ] Application tracker: accessible inputs, loading/not-found/error states and readable status timeline.
- [ ] Blog listing: categories, search, card hierarchy, loading/empty/error states.
- [ ] Blog detail (after B02/A03 below): long-form body, sticky TOC, sidebar modules, related links, FAQs.
- [ ] Careers (after B03/A04 below): jobs/internships and location filters, salary clarity, details and application states.
- [ ] Review and other shared dialogs: focus management, Escape, scroll locking, labels and layering.

## Part 5 — data and CMS, separate verified tasks

Complete the model task before its matching editor and public detail page.

| Task | Area | Small implementation boundary |
| --- | --- | --- |
| B01 | Services model | Add workflow steps, outcomes, sidebar CTA and structured SEO; preserve existing technical_solution/expected_outcome records |
| B02 | Blog model | Add author, cover alt, reading time, structured body/sidebar blocks and publication metadata with safe defaults |
| B03 | Careers model | Separate listing type/work mode; salary ranges, deadlines, duration, requirements/perks and internal/external application |
| A01 | Admin shell | Navigation, responsive sidebar, active page, keyboard and shared tokens |
| A02 | Service editor | Grouped fields, validation, slug generation and SEO completeness |
| A03 | Blog editor | Long-form preview, sidebar preview, publication validation and SEO completeness |
| A04 | Careers editor | Job/internship conditional fields, compensation clarity, deadlines and preview |
| A05 | Applications/contacts | Search, status controls, empty/error/loading states and readable tables |
| A06 | Settings/team/auth | Forms, permissions, validation, feedback and mobile usability |

## Part 6 — SEO and release checks

- [ ] Install/read SEO-GEO and audit skills from the user's brief when beginning this phase. Skill installers and global SEO CLI were not run in Part 1.
- [ ] Extend existing SEO component with complete route metadata; inspect duplicate static/client tags.
- [ ] Add real public-route pre-rendering/SSG and verify delivered HTML. Existing client-side metadata alone is insufficient.
- [ ] Audit robots and sitemap against actual published routes and bot access requirements.
- [ ] Publish factual `llms.txt` / `llms-full.txt` from real company and service data.
- [ ] Add validated Organization/WebSite, Service/FAQ/Breadcrumb, BlogPosting and JobPosting schema where applicable.
- [ ] Upgrade Vite and React Router in their own compatibility task. Current npm audit: 4 remaining findings (2 moderate, 2 high); fixes require major-version changes.
- [ ] Run full public/admin builds, backend model compatibility checks and real staging API/form checks without creating production enquiries.
- [ ] Audit SEO, accessibility, performance and all responsive/theme layouts before deployment.

## Repeatable verification

From `frontend/` on Windows:

```powershell
npm.cmd run build
npm.cmd run test:ui
npm.cmd audit
```

The browser configuration uses installed Microsoft Edge. Navigation screenshots are generated under ignored `test-results/`. Browser tests currently cover the new shared navigation, not the entire public site or admin. The original `DESIGN_SKILL.md` had a pre-existing local modification and was not edited by this task.
