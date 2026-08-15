## Product Requirements Document

## Department of Fisheries, Government of Andhra Pradesh — Website & CMS Rebuild

| files) | Working title (draft AFCOF |
| --- | --- |
|   | Reference site fisheries.ap.gov.in |
| Date | Status Draft v1.0 for review 11 August 2026 |
|   | Department of Fisheries, GoAP — stakeholder Prepared for review Document owner Project / Product Lead (TBD) |

Note on naming: the uploaded prototypes ( afcofweb , afcofweb1 ) title the site "AFCOF." This PRD keeps that as a working label. Replace with the department's approved site name/domain before build.

## 1. Purpose & Background

The Department of Fisheries currently runs on an old, static site (fisheries.ap.gov.in) and an internal team has produced two rough prototype passes ( afcofweb , afcofweb1 — static HTML/CSS/JS, English + Telugu, ~7 pages each: Home, About, Organization Structure, Schemes, Events & Gallery, Acts & G.O.s, Contact).

Auditing the current site and the prototypes surfaced the same class of problem repeatedly: the kind of technical debt that shows up the moment


anyone views page source, runs Lighthouse, or checks robots.txt. Both are here:

- No canonical tags, no meta descriptions, no og:image , no structured data on any page.

- No <html lang> attribute set (bilingual EN/Telugu site with no language declared).

- Zero <h1> tags on any page in the latest prototype.

- No robots.txt , no sitemap.xml , no llms.txt , no custom 404.

- No alt text on any image, no favicon manifest.

None of this is a Vite/React/Vercel problem specifically — it's what happens when SEO, accessibility, and crawlability aren't written into requirements up front. This PRD exists to make sure the rebuild doesn't repeat it, and to define the CMS that lets non-technical department staff keep it that way after launch.

This is a government website. It needs to hold up under public scrutiny (RTI requests, audits, accessibility complaints), and it needs to be maintainable by department staff, not just the original dev team.

## 2. Goals

- 1. Robust, error-free public site — no console errors, no broken links, no dead-ends, correct HTTP status codes everywhere.

- 2. Fully crawlable & indexable — a search engine, an AI crawler, or a citizen using "View Source" all see real content, not an empty shell.

- 3. Clean, restrained UI — information-first design. No autoplaying carousels, no parallax/scroll-jacking, no animated counters, no stock- photo hero sliders. Government-site sobriety, not a marketing landing page.

- 4. CMS-driven — department staff can publish schemes, notifications, G.O.s, events, and gallery updates without a developer, in English and Telugu, with an approval workflow.

- 5. Passes technical scrutiny — the site should not trip any of the 20 issues in Section 7, whether checked manually or via automated site- quality/"is this AI-generated" tooling.


## Success metrics

| Metric | Target |
| --- | --- |
| Lighthouse Performance (mobile) | ≥ 90 |
| Lighthouse SEO / Accessibility / Best |   |
| Practices | 100 / ≥ 95 / 100 |
| Initial JS payload (gzipped, per route) | < 180 KB |
| Console errors in production | 0 |
| Pages with unique title + meta description | 100% |
| Images with alt text | 100% (or explicit alt="" |
|   | for decorative) |
| WCAG 2.1 AA automated audit (axe) | 0 critical violations |
| Time for a non-technical staff member to |   |
| publish a scheme update | < 5 minutes |

## 3. Scope

In scope: public website (EN + Telugu), CMS/admin panel, content migration from the old site and prototypes, hosting/deployment pipeline, SEO/technical foundation, basic contact/grievance form.

Out of scope (this phase): payment/licensing transactions, fisherman ID- card issuance workflows, GIS/mapping of fishing zones, integration with state SSO (unless department already mandates it — flag as an open question in Section 14), mobile app.

## 4. Users & Roles


| User | Needs |
| --- | --- |
| Citizen / fisherman / | Find schemes, subsidies, eligibility, forms, |
|   | contact info, notifications — fast, in Telugu |
| farmer | or English, on a low-end phone. |
| Researcher / investor / | Statistics, acts & G.O.s, annual reports, org |
| press | structure. |
| Department staff | Publish/update pages, schemes, notifications, |
| (Editor) | events, gallery photos — no code. |
| Department staff | Review and approve content before it goes |
| (Publisher/Approver) | live. |
|   | Manage users, roles, redirects, SEO settings, |
| Site Admin | media library, site-wide settings (menus, |
|   | footer, contact details). |
| Auditor / accessibility | Needs the site to be inspectable and |
| reviewer | standards-compliant. |

## 5. Information Architecture (site map)

Based on the prototypes plus what a state Fisheries Department site actually needs to carry (per the current fisheries.ap.gov.in content: Commissioner/org details, coastline & production statistics, marine/inland/aquaculture sections, AP Fisheries Policy, PMMSY, district offices):

/ (Home)

/about-us

/about-us/vision-mission

/organization-structure

/organization-structure/district-offices

/schemes

/schemes/[scheme-slug]

subsidies)

/acts-and-gos

year/category)

/acts-and-gos/[document-slug] (PDF + metadata, not a raw file

(index)

(state schemes, PMMSY,

(index, filterable by


```
link only)
/notifications (tenders, recruitment,
circulars)
/events-and-gallery
/events-and-gallery/[event-slug]
/publications (annual reports, statistics-at-
a-glance)
/rti
/contact-us
/grievance (form)
/sitemap (human-readable, distinct from
sitemap.xml)
/te/... (Telugu mirror of every path
above)
```

Every content-bearing section above ( Schemes , Acts & G.O.s ,

Notifications , Events & Gallery , Publications ) must be a CMS-

managed collection, not a hand-coded page.

## 6. Technical Architecture

This is the section that resolves the tension in the original list: "Vite + React" was flagged as a problem (item 4, tied to item 2/20) because a pure client-side-rendered SPA ships an empty <div id="root"> to the browser — bad for SEO, bad for crawlers, bad for anyone viewing source. The fix isn't to avoid React; it's to not render the public site client-side only.

Decision:

| Layer | Choice | Why |
| --- | --- | --- |
|   | Server- | Real HTML is sent on first response. |
|   | rendered/static- |   |
| Public | generated React (e.g. | Solves "empty view-source," |
|   |   | canonical/meta injection per route, |
| website | Next.js App Router, or | and lets most pages ship near-zero |
|   | Astro with React | JS. |
|   | islands) |   |
| CMS / | Vite + React SPA, | An SPA is fine here — it's not |
| admin | behind auth, on a | meant to be indexed, doesn't need |


| Layer | Choice | Why |
| --- | --- | --- |
| panel | separate | SEO, and Vite gives a fast internal- |
|   | subpath/subdomain | tool dev experience. Add <meta |
|   | (e.g. /admin or | name="robots" |
|   | admin.<domain> ) | content="noindex,nofollow"> |
|   |   | and a Disallow rule for this |
|   |   | path regardless. |
|   | Headless CMS (e.g. | Needs: content versioning, |
|   | Payload, Strapi, or |   |
| CMS | Directus) with | draft/publish states, role-based |
| backend |   | access, media library, bilingual |
|   | Postgres, or a custom | fields. |
|   | Node/Express API |   |
|   | S3-compatible object | Keeps JS bundle small; images |
| Media | storage + CDN, with | served in modern formats |
| storage | on-the-fly image | (AVIF/WebP) at responsive sizes. |
|   | optimization |   |
|   | Vercel (or equivalent) |   |
|   | for the frontend |   |
|   | build; custom domain |   |
|   | only — the default |   |
|   | *.vercel.app | URL Preview URLs are a legitimate dev |
|   | must be | tool; a production site living on a |
| Hosting | disabled/redirected in | vercel.app subdomain reads as |
|   | production. Use a | unfinished/unofficial for a |
|   | staging environment | government property. |
|   | on a *.vercel.app |   |
|   | preview URL, which is |   |
|   | fine for internal |   |
|   | review. |   |
|   | Site-wide search |   |
|   | (Algolia, Meilisearch, |   |
| Search | or Postgres full-text) | High-value for a document-heavy |
|   | across pages, | govt site. |
|   | schemes, G.O.s, |   |
|   | notifications |   |


## 7. Technical Health Checklist — Requirement & Acceptance Criteria

This is the anti-pattern list from the brief, translated into build requirements. Every row must be independently verifiable in QA before launch.

| # | Issue to avoid | Requirement | Acceptance criteria |
| --- | --- | --- | --- |
|   |   |   | vercel.app |
|   |   |   | production URL returns |
|   | Site lives on a | Production served only on | a redirect (or 404) to |
| 1 | vercel.app | the department's own | the real domain; only |
|   | URL | domain |   |
|   |   |   | staging previews use |
|   |   |   | vercel.app |
|   |   |   | curl <url> (no JS |
| 2 | View-source is | Server-render (SSR/SSG) all | execution) returns full |
|   | empty | public routes | page text content, |
|   |   |   | headings, and links |
|   |   |   | Non-existent URL |
|   |   |   | returns HTTP 404 status |
|   |   | Branded custom 404 (and | with on-brand page |
| 3 | No 404 page | 500) page | offering search + nav, |
|   |   |   | not a blank/default |
|   |   |   | error |
|   | Pure client- |   |   |
|   | rendered | SSR/SSG framework for |   |
|   |   | public routes (see §6); | Public pages fully |
| 4 | Vite+React SPA | Vite SPA reserved for CMS | render with JS disabled |
|   | for the public |   |   |
|   | site | admin only |   |
|   | Same | Unique, descriptive title per | No duplicate <title> |
| 5 | <title> on | route from CMS "SEO" field | values across the site |
|   | every page |   | (checked by crawl) |


| # | Issue to avoid | Requirement | Acceptance criteria |
| --- | --- | --- | --- |
|   |   | Unique meta description | Every published page |
|   | Missing meta |   | has a non-empty, non- |
| 6 | description | (120–160 chars) per page, | truncated <meta |
|   |   | editable in CMS | name="description"> |
|   |   | Open Graph + Twitter Card | Every page passes a |
|   |   |   | social-preview |
| 7 | Missing | image per page, with a | debugger with a |
|   | og:image | department-wide default |   |
|   |   | fallback | correct image, title, |
|   |   |   | description |
|   |   | JSON-LD: |   |
|   |   | GovernmentOrganization | Google Rich Results |
| 8 | No structured | sitewide; BreadcrumbList | Test shows valid |
|   | data | on all pages; | structured data with no |
|   |   | Event / Article on | errors |
|   |   | events & notifications |   |
|   | Multiple | Exactly one <h1> per | Automated crawl |
| 9 | <h1> per | template, enforced by the | confirms h1 count == |
|   | page | page layout component | 1 on every page |
|   |   | Logical h1 h2 | h3 |
|   |   | hierarchy; CMS rich-text |   |
|   | Missing/skipped | editor restricts heading | axe/Lighthouse |
| 10 |   |   | heading-order audit |
|   | headings | levels, doesn't allow | passes |
|   |   | visually-styled paragraphs |   |
|   |   | pretending to be headings |   |
|   |   | <link rel="canonical"> | Every page has exactly |
|   | No canonical | on every page (self- | one canonical tag |
| 11 |   | referencing by default); |   |
|   | tag | hreflang pairing EN | pointing to the correct |
|   |   |   | preferred URL |
|   |   | Telugu versions |   |
|   |   | Publish /llms.txt |   |
|   |   | summarizing site purpose, | File exists, returns 200, |
| 12 | No llms.txt | structure, and key content | stays in sync with the |
|   |   | links; regenerate on content | current sitemap |
|   |   | changes |   |


| # | Issue to avoid | Requirement | Acceptance criteria |
| --- | --- | --- | --- |
|   |   | Default robots.txt |   |
|   |   | allows reputable crawlers |   |
|   |   | (Googlebot, Bingbot, GPTBot, | robots.txt explicitly |
|   | AI crawlers | ClaudeBot, PerplexityBot, | disallows only /admin |
| 13 | blocked in | etc.) except /admin ; | and any true no-index |
|   | robots.txt | expose an admin- | paths; no wildcard |
|   |   | configurable allow/deny list | Disallow: / |
|   |   | rather than a hardcoded |   |
|   |   | blanket block |   |
|   |   | Full favicon set |   |
|   |   | (favicon.ico, 16/32/180px | Icon renders correctly |
| 14 | No favicon | PNG, site.webmanifest , | in browser tab, |
|   |   | theme-color ) using the | bookmarks, iOS/Android |
|   |   | approved department | home-screen add |
|   |   | emblem/logo |   |
|   |   | Auto-generated |   |
|   |   | sitemap.xml (+ sitemap |   |
|   |   | index for EN/Telugu and | /sitemap.xml is |
|   | No |   | valid, includes all |
| 15 | sitemap.xml | per content type), | published URLs, |
|   |   | regenerated on every |   |
|   |   | publish, submitted to Search | excludes drafts/admin |
|   |   | Console |   |
|   |   | <html lang="en"> | / |
|   |   | <html lang="te"> | set Every page's root |
| 16 | No lang | per locale at the template | <html> tag has the |
|   | attribute |   |   |
|   |   | level; lang on any inline | correct lang value |
|   |   | foreign-language phrase |   |
|   |   | alt text is a required |   |
|   | Missing alt | CMS field on every image | Automated audit finds |
| 17 | text | upload (with an explicit | 0 <img> tags missing |
|   |   | "decorative — no alt" | an alt attribute |
|   |   | toggle) |   |
| 18 | Exposed source | Production build disables | No .map files are |
|   | maps | public source maps (or | publicly fetchable in |
|   |   | restricts them); maps still | production |
|   |   | generated privately and |   |


| # | Issue to avoid | Requirement | Acceptance criteria |
| --- | --- | --- | --- |
|   |   | uploaded directly to the |   |
|   |   | error-monitoring tool |   |
|   |   | Zero errors/warnings in | CI |
|   |   | production console across | (Playwright/Lighthouse) |
| 19 | Console errors | all pages and the CMS- | fails the build if any |
|   |   | published content they | console error is |
|   |   | render | detected on any route |
|   |   | Performance budget |   |
|   |   | enforced in CI: initial route | Bundle analyzer report |
|   | Massive JS | JS < 180 KB gzipped; | checked into CI; build |
| 20 |   | route-based code splitting; |   |
|   | bundle | no unused component | fails if a route |
|   |   |   | exceeds budget |
|   |   | libraries shipped to pages |   |
|   |   | that don't need them |   |

## 8. CMS Requirements

## 8.1 Content types (collections)

| Collection | Key fields | Workflow |
| --- | --- | --- |
|   | title (EN/TE), slug, body |   |
| Pages (About, Vision, RTI, | (rich text), SEO block | Draft |
|   | (title/description/og- | Review |
| etc.) | image/canonical | Published |
|   | override), status |   |
|   | title, summary, eligibility, |   |
|   | benefits, documents | Draft |
| Schemes | required, application | Review |
|   | link/PDF, category, | Published |
|   | effective dates |   |


| Collection | Key fields | Workflow |
| --- | --- | --- |
|   | title, G.O. number, date, |   |
|   | category, PDF upload, | Draft |
| Acts & G.O.s | summary text (for | Review |
|   | accessibility — not just | Published |
|   | a PDF link) |   |
|   |   | Draft |
|   |   | Review |
| Notifications | title, type, publish date, | Published, |
| (tenders/recruitment/circulars) | expiry date, attachment | auto- |
|   |   | archives |
|   |   | after expiry |
|   | title, date, location, | Draft |
|   | description, image |   |
| Events & Gallery | gallery (each image | Review |
|   |   | Published |
|   | requires alt text) |   |
|   |   | Draft |
| Publications | title, year, category, PDF | Review |
|   |   | Published |
|   | name, designation, | Editor |
| Org Structure / Staff |   | Published |
| Directory | office, contact, photo | (lighter |
|   | (optional) |   |
|   |   | workflow) |
| District Offices | district, address, phone, | Editor |
|   | email, map link | Published |
| Media Library | file, alt text (required), | — |
|   | caption, credit |   |
|   | from-path, to-path, type | Admin- |
| Redirects | (301/302) | managed |
| Site Settings | header/footer nav, | Admin-only |
|   | contact details, social |   |
|   | links, default OG image, |   |
|   | analytics IDs, |   |


| Collection | Key fields | Workflow |
| --- | --- | --- |
|   | robots.txt crawler |   |
|   | allow-list |   |

## 8.2 Roles & workflow

- Editor: create/edit drafts, cannot publish.

- Approver/Publisher: review, request changes, or publish.

- Admin: full access, user management, site settings, redirects, SEO defaults.

- All content changes are versioned with an audit trail (who/when/what changed, diff view, rollback).

- Every collection is bilingual: English is required; Telugu can be saved as a draft/incomplete without blocking English publish, but the page must clearly indicate to visitors when a Telugu translation isn't yet available.

## 8.3 Editorial guardrails baked into the CMS (this is what prevents Section 7 issues from recurring)

- Rich-text editor restricts output to semantic HTML (proper h2 / h3 , no more than one h1 which is auto-generated from the page title).

- "SEO" tab required before publish: title, meta description, OG image (with a sensible default so nothing is ever blank), canonical override (rare use).

- Image upload blocks publish until alt text or "decorative" is set.

- Preview mode shows exactly what will render, including a live Lighthouse/axe score, before publish is allowed.

- Sitemap and llms.txt regenerate automatically on publish — no manual step to forget.

## 9. Non-Functional Requirements

- Accessibility: WCAG 2.1 AA minimum; this is a public-sector site and should target Government of India's GIGW guidelines for accessibility, language, and usability.


- Performance: Core Web Vitals in the "Good" band on real mobile devices (3G/4G conditions), given the primary audience includes fishermen on low-end phones in coastal areas with patchy connectivity.

- Security: HTTPS enforced (HSTS), CSP headers, admin panel behind authentication + rate limiting, regular dependency audits, encrypted backups of CMS content and media.

- Browser support: last 2 versions of major browsers + graceful degradation on older Android WebView (common on budget phones).

- Bilingual parity: every public route must have a working /te/ counterpart or a clear "not yet translated" state — never a broken link.

- Uptime/monitoring: uptime monitoring + error tracking (e.g. Sentry) with alerts to the dev/admin team.

## 10. Design Requirements — "robust and clean, no flashy things"

- No auto-playing hero carousels, no parallax/scroll-jacking, no animated number counters, no gratuitous page-load animations.

- Motion, where used at all, is functional only (e.g. a menu opening) — short, subtle, and skippable/respects prefers-reduced-motion .

- Typography-led, high-contrast, generous whitespace; content hierarchy communicated through type scale and spacing, not color noise.

- Consistent header/footer across EN and Telugu with correct rendering of Telugu script (test font stack specifically for this — many "clean" UI kits break on Indic scripts).

- Print-friendly styling for G.O.s, notifications, and scheme pages (citizens print these for office visits).

- Fully responsive; mobile is the primary device — design mobile-first, not as an afterthought.

## 11. Analytics & Monitoring


- Privacy-respecting analytics (cookie consent per applicable rules) tracking page views, top schemes/documents accessed, search queries with no results (content-gap signal).

- Search Console + Bing Webmaster Tools verified from day one.

- Automated Lighthouse CI run on every deploy, with results visible to the team, not just a one-time launch check.

## 12. Content Migration

- 1. Inventory all content currently on fisheries.ap.gov.in and in the afcofweb / afcofweb1 prototypes.

- 2. Map old URLs new URLs; generate 301 redirects for every old path that had external links/backlinks (avoid link rot, preserve any existing search ranking).

- 3. Re-key every image with proper alt text during migration (do not carry over undocumented images).

- 4. Have department staff review and correct machine-translated Telugu content before publish, not after.

## 13. Rollout Phases

| Phase | Deliverable |
| --- | --- |
|   | IA finalized, tech stack scaffolded, design system, |
| 1 — Foundation | CMS schema built |
| 2 — Core CMS + | All collections in §8.1 working end-to-end in |
| Public Templates | staging ( *.vercel.app preview acceptable here) |
| 3 — Content | All existing content migrated, redirects mapped, |
| Migration | Telugu review complete |
| 4 — QA against | Every row in the table independently verified; |
| Section 7 checklist | Lighthouse/axe/crawl reports attached to sign-off |


| Phase | Deliverable |   |   |
| --- | --- | --- | --- |
| 5 — Launch | Custom domain live, | vercel.app | production URL |
|   | disabled, sitemap submitted, monitoring live |   |   |
|   | CMS training for department |   |   |
| 6 — Handover | Editors/Approvers/Admins, documentation delivered |   |   |

## 14. Open Questions

- Confirm the department's approved official site name/domain (working title "AFCOF" needs replacing).

- Is SSO/integration with any existing state citizen-login system required for the grievance form, or is a standalone form acceptable for this phase?

- Who are the named Editors/Approvers/Admins at launch, and what's the approval SLA for publishing time-sensitive notices (e.g. fishing- ban announcements)?

- Confirm hosting budget/provider approval (Vercel vs. state-empanelled cloud/NIC hosting — some GoAP properties are required to host on NIC/state data centers; verify this isn't a hard constraint before committing to the Vercel-based architecture in §6).

- Confirm whether GIGW/STQC certification is mandatory for this property, since that would add formal audit checkpoints to Phase 4.
