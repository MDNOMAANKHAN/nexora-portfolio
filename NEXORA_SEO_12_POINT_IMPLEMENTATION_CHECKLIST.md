# Nexora 12-Point SEO Implementation Checklist

Status: implementation and verification checklist; no item is marked complete without evidence.
Applies to: Nexora Technologies website and its real service pages.
Related operating map: [NEXORA_SEVEN_BRANCH_SEO_MAP.md](./NEXORA_SEVEN_BRANCH_SEO_MAP.md).
Last reviewed: 23 December 2026.

## How to use this checklist

Work through the points in order, but revisit earlier points when data or site changes reveal a problem. Create one task per affected URL or technical issue. Record the evidence before marking an item complete.

For every task, record:

- **Owner:** person responsible for the change and verification.
- **Scope:** exact URL(s), query group, template or system affected.
- **Baseline:** current state and date checked.
- **Change:** what was actually changed (or why no change was needed).
- **Verification:** test, tool, result and date.
- **Outcome:** metric to monitor and review date (normally 28 and 90 days after release).
- **Status:** Not started / In progress / Blocked / Verified.

Do not use a high-level checklist tick as a substitute for URL-level evidence. A page can pass one check and fail another.

## 1. Keyword research

- [ ] Export Google Search Console query and page data for the available 3-, 6- and 12-month periods; record the actual date range and property.
- [ ] Segment queries into branded, non-branded commercial, informational and navigational intent; retain country and device context.
- [ ] Add real buyer language from enquiries, sales conversations and support questions where available.
- [ ] Review the live search results for each priority query group to understand the format, geography and intent Google is rewarding.
- [ ] Map each intent group to one primary canonical URL; record secondary supporting queries without forcing every phrase into the page.
- [ ] Record demand and competition only from named, dated sources. Do not invent volume, difficulty or traffic estimates.
- [ ] Reject or consolidate opportunities that duplicate an existing page without adding distinct user value.

**Completion evidence:** dated keyword-to-URL sheet with source, intent, priority, canonical URL, owner and next review date.

## 2. Search intent

- [ ] For each target query group, identify whether the searcher wants to compare providers, understand a service, solve a problem, see examples or contact a provider.
- [ ] Compare the proposed page with current search results and confirm that its format and depth match the dominant intent.
- [ ] Confirm the page answers the buyer's first questions early: what the service is, who it is for, likely scope, constraints and next step.
- [ ] Keep distinct intents on distinct pages only when the information and buyer task are genuinely different.
- [ ] Check for cannibalization: multiple Nexora URLs competing for the same query group without a clear role.
- [ ] Add internal links between related intents where they help the reader continue their decision.

**Completion evidence:** intent notes and a documented decision for each target URL (keep, improve, merge, redirect or create).

## 3. On-page SEO

- [ ] Give each priority page one clear primary topic and a descriptive, readable URL.
- [ ] Use one clear H1 that accurately describes the page.
- [ ] Organize content with descriptive H2/H3 headings that reflect real buyer questions.
- [ ] Put a direct, useful explanation near the start of the page; avoid generic introductions that delay the answer.
- [ ] Explain scope, process, deliverables, integrations, limitations and next steps accurately.
- [ ] Add contextual internal links to relevant services, proof and resources; use descriptive anchor text.
- [ ] Use informative image alt text; use empty alt text for decorative images.
- [ ] Remove repetitive keyword stuffing, thin sections and unsupported claims.

**Completion evidence:** URL-level review with before/after notes and a human readability check.

## 4. Title tags

- [ ] Write a unique title for every indexable priority URL.
- [ ] Put the page's primary service/topic first where it reads naturally; include Hyderabad only where the page genuinely targets that market.
- [ ] Make the title accurately distinguish the page from other Nexora pages.
- [ ] Avoid repeated boilerplate, keyword lists, unnecessary dates and unsupported superlatives.
- [ ] Check rendered HTML and the live indexed result where available; remember Google may generate a different title link.
- [ ] Recheck after publication and monitor impressions, clicks and CTR without assuming title changes guarantee ranking gains.

**Completion evidence:** title inventory with URL, exact title, uniqueness check and verification date.

## 5. Meta descriptions

- [ ] Write a unique, accurate description for each priority page.
- [ ] Summarize the page's real value and include a relevant next step without making guarantees.
- [ ] Avoid duplicate descriptions, keyword lists and claims not supported on the page.
- [ ] Confirm the description is present in the rendered HTML.
- [ ] Review the search snippet when the page earns impressions; Google may choose page text instead of the supplied description.
- [ ] Treat CTR changes as an observation and account for query mix, position and seasonality.

**Completion evidence:** description inventory and rendered-source check for each priority URL.

## 6. Internal linking

- [ ] Ensure every important service page is reachable through crawlable links from relevant navigation, service index or contextual content.
- [ ] Link supporting resources to the most relevant service page when the link helps the reader.
- [ ] Use descriptive, natural anchor text; avoid repetitive exact-match anchors.
- [ ] Identify orphan pages, broken links, redirect chains and links to non-canonical URLs.
- [ ] Keep breadcrumbs and HTML sitemap links accurate where implemented.
- [ ] Avoid sitewide footer link blocks created solely to manipulate rankings.
- [ ] Re-crawl after changes and verify the destination and canonical URL.

**Completion evidence:** crawl report or URL/link inventory showing source URL, destination URL, status and action taken.

## 7. Technical SEO

- [ ] Verify HTTP status, redirect chain, canonical, robots directives and indexability for every priority URL.
- [ ] Check robots.txt and XML sitemap responses, content types, redirects and listed URL canonicals.
- [ ] Investigate Search Console sitemap processing and indexing reports; do not assume a pending status means the XML is invalid.
- [ ] Confirm important content and internal links are available to crawlers; test JavaScript-dependent content with URL Inspection and relevant user agents.
- [ ] Check mobile rendering, Core Web Vitals/field data, page weight, caching and broken resources.
- [ ] Validate HTTPS, security headers and Cloudflare controls without blocking legitimate search crawlers.
- [ ] Validate structured-data syntax and consistency with visible page content.
- [ ] Re-test after deployment and record any regressions.

**Completion evidence:** dated crawl/URL Inspection results, HTTP response details, performance evidence and resolved issue references.

## 8. Site audits

- [ ] Run a full crawl of the production domain and record the crawler, configuration, date and crawl limits.
- [ ] Audit indexability, status codes, redirects, canonicals, robots directives, duplicate titles/descriptions, heading structure and orphan URLs.
- [ ] Review XML and HTML sitemaps against canonical, indexable URLs.
- [ ] Check internal and external broken links, image errors, missing/incorrect alt text and oversized assets.
- [ ] Review mobile usability, accessibility basics and Core Web Vitals/field data.
- [ ] Review structured data with the appropriate validators and inspect Search Console enhancement reports where applicable.
- [ ] Prioritize findings by user impact, search impact, affected URL count and confidence; distinguish confirmed defects from tool warnings.
- [ ] Assign each confirmed issue an owner, fix, validation step and due date; re-crawl to confirm resolution.

**Completion evidence:** audit report, prioritized issue register, assigned owners and a post-fix re-crawl.

## 9. Structured data

- [ ] Use only schema types that accurately describe the visible page and the actual business/service.
- [ ] Keep Organization, WebSite, WebPage, Service, breadcrumb and any eligible FAQ information consistent with visible content and canonical URLs.
- [ ] Use real business identity/contact details and verified profile links only; never invent addresses, reviews, ratings, credentials or awards.
- [ ] Ensure JSON-LD is valid and does not conflict with visible page content or other schema blocks.
- [ ] Test supported rich-result types with Google's Rich Results Test; use Schema.org Validator for broader vocabulary validation.
- [ ] Check Search Console enhancement reports when relevant and monitor for errors after release.
- [ ] Do not promise rich results or treat structured data as a guaranteed ranking or AI citation factor.

**Completion evidence:** page URL, schema type, validation output, visible-content comparison and date checked.

## 10. Link building

- [ ] Define the audience and useful asset before identifying publishers or outreach targets.
- [ ] Prioritize relevant editorial, industry, local and community sources with genuine readership and context.
- [ ] Verify every prospect and its proposed link destination manually; a domain authority score alone is not qualification.
- [ ] Personalize outreach and track proposed, sent, replied, accepted, published and declined states.
- [ ] Verify a link exists, is live, points to the intended canonical URL and appears in an appropriate editorial context.
- [ ] Monitor relevant referring domains and earned mentions, not raw link volume.
- [ ] Do not buy links, use private blog networks, automate mass submissions, fabricate reviews or create scaled reciprocal-link schemes.
- [ ] Coordinate outreach assets with existing Nexora PRs and avoid duplicate campaigns.

**Completion evidence:** prospect/source, relevance rationale, outreach status, published URL and link verification date.

## 11. Google Search Console

- [ ] Confirm the correct verified property and search type before exporting data.
- [ ] Review Performance by query, page, country, device and search appearance; record the selected date range.
- [ ] Separate branded from non-branded queries and group non-branded terms by service intent.
- [ ] Compare clicks, impressions, CTR and average position over comparable periods; annotate releases and tracking changes.
- [ ] Review URL Inspection for priority pages when indexation, canonical or crawl status is in question.
- [ ] Review Page Indexing, Sitemaps, Core Web Vitals, HTTPS and relevant enhancement reports.
- [ ] Inspect sitemap fetch status and listed URLs before making sitemap changes or repeatedly resubmitting.
- [ ] Treat query rows as partial when anonymized/low-volume queries are omitted; do not expect visible rows to sum to totals.
- [ ] Record findings and create specific actions; do not change settings or submit removals without a clear reason and approval.

**Completion evidence:** property, date range, report/export or inspection result, finding, action and follow-up date.

## 12. SEO reporting

- [ ] Maintain a dated baseline for organic clicks, impressions, CTR, average position and priority landing pages.
- [ ] Report branded and non-branded performance separately, with service-intent query groups visible.
- [ ] Include indexation/sitemap health, confirmed technical issues and completed audit fixes.
- [ ] Track organic and identifiable AI referral sessions only when analytics configuration and consent allow reliable measurement.
- [ ] Track qualified enquiries by service and source; verify conversion events before reporting conversion rates.
- [ ] Report relevant earned links/mentions with destination and quality context.
- [ ] Compare 28-day and 90-day periods where data is available; note seasonality, algorithm updates, tracking changes and other confounders.
- [ ] Separate facts, interpretation, actions and unresolved questions. Do not claim a change caused a result without supporting evidence.
- [ ] End each report with the next three prioritized actions, owners and review dates.

**Completion evidence:** monthly report with data sources, date range, KPI definitions, annotations, qualified enquiry data (if verified) and action owners.


---

## 13. Five-layer search visibility: Crawled to Converted

Nexora should treat search visibility as a connected journey, not only a Google ranking exercise. This five-layer model extends the 12-point checklist; it does not replace its technical, content, measurement or conversion checks.

**Terminology note:** SEO, AEO, GEO, AIO and SXO are useful industry labels, but definitions are not universally standardized. In this document, AIO means *AI-oriented content and entity clarity*. These labels describe practical workstreams, not five separate ranking algorithms or guaranteed placement factors.

### Layer 1 — SEO: Search Engine Optimization

**Goal:** Make useful Nexora pages discoverable, crawlable, indexable and competitive in conventional search.

- [ ] Maintain clean crawl paths, valid canonical URLs, robots directives and XML sitemaps.
- [ ] Publish helpful, original service content aligned to real search intent and Nexora's actual capabilities.
- [ ] Demonstrate experience and trust with verifiable team expertise, project examples, process details, policies and contact information.
- [ ] Improve page experience, mobile usability and Core Web Vitals using field data where available.
- [ ] Use accurate structured data and earn relevant editorial links; do not treat schema or backlink metrics as guaranteed ranking levers.

**Measure:** indexed priority URLs, organic impressions/clicks, query groups, landing-page traffic, Core Web Vitals and relevant referring domains. Use Search Console and analytics with documented date ranges.

### Layer 2 — AEO: Answer Engine Optimization

**Goal:** Make Nexora's content easy to extract as a clear answer when search products show featured snippets, AI-generated summaries or voice responses.

- [ ] Identify genuine questions buyers ask about each service, such as scope, process, integrations, timelines, maintenance and selection criteria.
- [ ] Answer each important question directly near the relevant heading, then provide the context, caveats and supporting detail.
- [ ] Use descriptive headings, concise paragraphs, ordered steps and comparison tables when they genuinely improve comprehension.
- [ ] Keep answers consistent with the rest of the page and support factual claims with evidence.
- [ ] Use FAQ-style content only when it helps users; do not add FAQ markup expecting a rich result. Google limits FAQ rich results and does not guarantee their display.
- [ ] Review eligible search features and AI Overview appearances manually where available; record query, country, device, date and evidence.

**Measure:** observed featured-snippet/AI Overview presence, query-level impressions and clicks, and qualified visits. Zero-click visibility is difficult to measure comprehensively; label manual observations separately from Search Console metrics. Do not promise inclusion.

### Layer 3 — GEO: Generative Engine Optimization

**Goal:** Improve the likelihood that independent AI answer products can discover, understand and choose to reference reliable Nexora information.

- [ ] Publish genuinely useful original material: documented project learnings, technical explainers, comparison criteria, case studies with permission and attributable first-hand insights.
- [ ] Support numerical claims with transparent methodology, dates, sample sizes and source links; omit claims that cannot be substantiated.
- [ ] Make authorship, organization identity, service scope, location coverage and contact information consistent across the website and trusted profiles.
- [ ] Earn legitimate third-party mentions through useful contributions, partnerships, editorial coverage and community participation.
- [ ] Keep important pages current; show meaningful update dates only when content has actually been reviewed or changed.
- [ ] Make key facts available in accessible HTML; use PDFs, images and video as supporting formats rather than the only place where essential facts appear.
- [ ] Test a repeatable set of relevant prompts across supported AI products at intervals. Record exact prompt, product, date, locale, whether Nexora was mentioned/cited and the cited source URL.
- [ ] Distinguish a brand mention from a clickable citation and from a qualified referral; do not equate them.

**Measure:** verified AI citations, brand mentions, cited URLs, referral sessions where analytics can identify them, and qualified enquiries attributable to those visits. Results vary by product, prompt, user and time; no placement is guaranteed.

### Layer 4 — AIO: AI-oriented content and entity clarity

**Goal:** Make Nexora's identity, services and supporting facts unambiguous and machine-readable across its public information.

- [ ] Maintain one authoritative organization identity: exact brand name, canonical domain, verified contact channels and consistent descriptions.
- [ ] Use clear semantic page structure and descriptive names for services, people, projects and locations where those facts are true.
- [ ] Implement accurate JSON-LD and other structured data only where it matches visible page content; validate it and remove stale/conflicting markup.
- [ ] Use stable canonical URLs and consistent internal references between organization, service, author and project pages.
- [ ] Give images meaningful filenames and alt text when informative; provide captions/transcripts for video and accessible text equivalents for important visual information.
- [ ] Ensure essential facts in PDFs and downloadable resources are also represented on relevant HTML pages.
- [ ] Keep public profiles and business listings consistent, correcting duplicates or outdated information where possible.
- [ ] Do not create fake entity pages, fabricated profiles, keyword-stuffed metadata or unsupported claims of knowledge-graph inclusion.

**Measure:** structured-data validation, consistency audit results, crawlable HTML coverage, accurate profile information and observed entity disambiguation in search/AI responses. There is no public universal metric for “AI understanding”; report concrete checks rather than claiming an opaque score.

### Layer 5 — SXO: Search Experience Optimization

**Goal:** Turn relevant search and AI-assisted visits into a useful experience and qualified business outcomes.

- [ ] Match the landing-page headline and opening content to the promise made in the search result or referring answer.
- [ ] Make navigation, service comparisons, contact routes and next steps clear on mobile and desktop.
- [ ] Explain who the service is for, what is included, how delivery works, what happens next and how to request an estimate.
- [ ] Add real trust evidence such as approved case studies, named client testimonials with permission, team expertise, transparent policies and working contact details.
- [ ] Improve page speed, readability, accessibility, form usability and error handling.
- [ ] Keep calls to action specific and proportionate; avoid intrusive pop-ups, misleading urgency and unsupported guarantees.
- [ ] Test important conversion paths end to end, including form submission, confirmation, CRM delivery and analytics events.
- [ ] Review friction using privacy-respecting analytics and real user feedback; do not collect more personal data than needed.

**Measure:** engaged landing-page sessions, CTA interactions, completed forms/calls, qualified leads by service, lead-to-opportunity rate and revenue where reliable CRM/analytics attribution exists. Define each event and validate it before reporting.

### Unified operating scorecard

| Layer | Primary evidence | Useful measures |
|---|---|---|
| SEO | Search Console, crawl and field data | Indexed priority URLs, impressions, clicks, organic landing pages, Core Web Vitals |
| AEO | Dated search-feature observations | Featured snippets/AI Overview observations, query coverage, clicks |
| GEO | Repeatable AI prompt log and cited URLs | Verified citations, mentions, AI referrals, qualified enquiries |
| AIO | Schema validation and entity consistency audit | Valid markup, consistent identity/service facts, accessible HTML coverage |
| SXO | Tested conversion paths and analytics/CRM | CTA rate, completed enquiries, qualified leads, opportunities, revenue |

### Reporting and governance rules

- [ ] Keep SEO metrics from Search Console separate from analytics/CRM conversion metrics; they measure different stages and use different attribution.
- [ ] Maintain a dated prompt log for AI visibility. Use the same prompts, locale and products for trend comparisons, while noting that outputs are variable and not a stable ranking report.
- [ ] Record screenshots or source URLs for manually observed AI answers; do not infer citation from a brand mention alone.
- [ ] Report measured facts, manual observations and hypotheses in separate fields.
- [ ] Never promise a featured snippet, AI Overview, ChatGPT citation, knowledge-graph entry or ranking position.
- [ ] Prioritize work that improves user value, factual reliability, accessibility and qualified conversions across multiple layers rather than chasing speculative AI hacks.
- [ ] Review this five-layer scorecard alongside the 12-point checklist and the seven-branch SEO operating map to prevent duplicate work.


## Nexora canonical service-page coverage

Use the canonical service targets below as the starting point. Confirm each URL exists, returns the expected status and is the intended page before treating coverage as complete.

| Service intent | Primary URL |
|---|---|
| Business website development | /website-development-hyderabad |
| Landing page design | /landing-page-design-hyderabad |
| Custom software development | /custom-software-development-hyderabad |
| Web application development | /custom-web-application-development |
| Business automation | /business-automation-hyderabad |
| SEO services | /seo-services-hyderabad |
| Website maintenance and support | /website-maintenance-support-hyderabad |
| AI development and automation | /ai-development-automation-hyderabad |
| E-commerce website development | /ecommerce-website-development-hyderabad |
| UI/UX design | /ui-ux-design-hyderabad |

## Release and approval guardrails

- Do not mark work verified until the post-change test has passed.
- Do not create duplicate service pages, sitemaps, AI reference files or outreach assets; coordinate with the existing SEO operating map and active PRs.
- Do not publish fabricated claims, case studies, testimonials, ratings, locations or performance results.
- Do not merge this checklist PR or deploy production changes without the owner's explicit approval.
- Keep this document operational: update status/evidence in the relevant task tracker or dated report rather than leaving stale checkboxes marked complete.
