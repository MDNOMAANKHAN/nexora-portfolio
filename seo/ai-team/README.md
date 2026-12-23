# Nexora Technologies — AI SEO Team Playbook

A review-first, evidence-led five-role SEO operating system for https://nexoratechnologies.website/.

- **Primary market:** Hyderabad, Telangana, India; secondary reach: clients across India.
- **Primary conversion:** Discuss your project.
- **Confirmed service taxonomy:** business website development; custom software development; web application development; business automation; SEO services; website maintenance and support; AI development and automation; e-commerce websites; UI/UX design.
- **Brand facts:** Use the exact name **Nexora Technologies**. Do not invent a street address, client, testimonial, case-study outcome, price, award, certification, years of experience, project count, guarantee or ranking.
- **Workflow:** research → evidence → recommendation → human review → PR/approval → merge → separately approved deployment. No auto-publishing, automated outreach, paid links or production changes.

## Operating rules

1. Treat Google Search Console (GSC) as the source of truth for Nexora's observed Google clicks, impressions, CTR and average position. Record the exact property, country, search type, date range and filters.
2. Keep brand and non-brand queries separate. Preserve uncertain/misspelled queries as uncertain until verified.
3. GSC hides some low-volume queries and page rows. Never interpret missing rows as zero demand or zero traffic.
4. Calculate aggregate CTR as total clicks / total impressions. Do not average row CTRs or average positions.
5. Distinguish measured facts from hypotheses, and observations from recommendations. Do not promise rankings, leads, AI citations or traffic.
6. Do not create a second page for an intent already served by an existing canonical page. Improve the existing page first.
7. Do not create a PR that overlaps open PRs. Check changed-file lists and branch diffs first.
8. Never merge or deploy without the owner's approval.

## Team roles

### 1. Analyst — measure what is working

Owns the monthly GSC report, keyword opportunity sheet and evidence log. Reports branded vs non-branded demand, service-page performance, country/device splits and changes against comparable periods.

### 2. Strategist — choose the next best work

Owns page prioritisation, intent mapping and the SEO/AI SEO checklists. Prioritises qualified commercial enquiries over raw traffic.

### 3. Writer — turn evidence into useful pages

Owns content briefs and service-page drafting. Writes original, specific, conversion-oriented content; avoids generic AI filler and unsupported claims.

### 4. Technical SEO — keep the site discoverable and coherent

Owns crawl/index checks, sitemap and robots validation, dead-page triage, bot access, internal linking and structured-data consistency. Recommends changes; does not silently change production settings.

### 5. Digital PR — earn relevant reputation

Owns the PR calendar, outreach playbook, community participation and free-opportunity tracker. No spam, paid-link schemes, fabricated reviews, bulk directory submissions or unapproved outreach.

---

# The 16 reusable assets

## 1. Monthly SEO report sheet

Copy one row per month and preserve the exact reporting scope.

| Month | GSC property | Country | Date range | Search type | Clicks | Impressions | CTR | Avg position | Brand clicks | Non-brand clicks | Top landing page | Qualified enquiries | Notes |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---|---:|---|
| YYYY-MM | URL-prefix | India | YYYY-MM-DD–YYYY-MM-DD | Web | | | | | | | | | |

Required sections:
- Executive summary: one sentence on the biggest verified change.
- Winners: pages/queries with meaningful gains and adequate sample size.
- Opportunities: high-impression, low-CTR queries; relevant queries ranking outside the top positions; pages with impressions but weak engagement.
- Brand split: confirmed branded, non-branded and uncertain query groups.
- Page performance: clicks, impressions, CTR and position by landing page.
- Device/country notes: explain material mix changes.
- Actions: owner, task, priority, evidence, due date and status.
- Limitations: hidden queries, suppressed rows, small samples, missing conversion attribution and incomplete periods.

## 2. AI keyword opportunity sheet

Use one row per query/page intent, not one row per keyword variation.

| Query | Brand class | Intent | Service | Location | GSC clicks | GSC impressions | GSC CTR | GSC position | Landing page | SERP competitors | Page gap | Opportunity | Confidence | Next action |
|---|---|---|---|---|---:|---:|---:|---:|---|---|---|---|---|---|

Rules:
- Label intent as commercial, transactional, informational or navigational.
- Label brand class as branded, non-branded or uncertain.
- Do not invent search volume or difficulty. Add third-party volume only when a dated source is available.
- Merge close variants when they share intent and landing page.
- Reject irrelevant traffic even if volume is high.

## 3. Analyst Claude prompt pack — eight prompts

**Prompt 1 — Monthly GSC report**
> Analyse the attached Nexora Technologies GSC export. State the exact property, country, search type, filters and date range. Calculate aggregate CTR from summed clicks / summed impressions. Separate branded, non-branded and uncertain queries. Identify winning pages, opportunities and limitations. Do not infer zero from hidden rows. Return an executive summary, KPI table and prioritised actions.

**Prompt 2 — Query opportunity mining**
> Find queries relevant to Nexora's nine confirmed services. Group by intent and service. Identify high-impression/low-CTR opportunities and relevant queries whose average position suggests page improvement may help. Exclude irrelevant queries and do not invent volume or difficulty.

**Prompt 3 — Landing-page diagnosis**
> Join GSC query and page exports. Map queries to their actual landing pages. Flag mismatched intent, multiple pages competing for one intent, and important queries with no suitable page. Respect hidden-query limitations.

**Prompt 4 — Brand vs non-brand**
> Classify visible Nexora queries into confirmed branded, non-branded and uncertain. Explain ambiguous names, location terms and possible misspellings. Calculate shares only over the returned visible query population and state that denominator.

**Prompt 5 — CTR review**
> Find pages and queries with meaningful impressions but weak CTR relative to Nexora's own comparable history. Keep title/snippet hypotheses separate from measured facts. Do not claim an AI Overview caused a CTR change without independent evidence.

**Prompt 6 — Service-page performance**
> Compare the nine service areas using GSC page/query data. Identify which pages have evidence of demand, which have insufficient data and what query groups should be monitored next. Never call a page unsuccessful solely because its rows are hidden.

**Prompt 7 — Monthly change analysis**
> Compare two equal-length, comparable periods with the same property, country, search type and filters. Explain clicks, impressions, aggregate CTR and position changes. Separate query mix, demand and ranking hypotheses.

**Prompt 8 — Decision memo**
> Convert the evidence into the three highest-value SEO actions for Nexora. For each give evidence, target page/query, expected mechanism (not a promised result), effort, confidence, risk and validation metric. Defer work that duplicates an open PR.

## 4. SEO audit checklist

- [ ] One indexable canonical URL per intended page.
- [ ] Unique title, meta description and one clear H1.
- [ ] Page answers one identifiable search intent.
- [ ] Relevant service and location wording is natural, not repeated mechanically.
- [ ] Internal links connect related guides, service pages and the enquiry action.
- [ ] Sitemap contains canonical, indexable URLs only.
- [ ] Robots rules do not accidentally block important pages.
- [ ] No broken internal links, redirect chains or orphan pages.
- [ ] Images have useful alt text where meaningful.
- [ ] Structured data matches visible page content.
- [ ] Mobile usability and Core Web Vitals checked with a dated test.
- [ ] GSC indexing status reviewed after release.
- [ ] Findings include URL, evidence, severity, fix and owner.

## 5. AI SEO checklist

- [ ] Nexora name, business description, location and contact details are consistent.
- [ ] Each service page clearly states what the service does and who it is for.
- [ ] Important facts are visible in crawlable HTML, not hidden behind an interaction.
- [ ] FAQs answer real buyer questions and match the visible content.
- [ ] Organization, Service, Breadcrumb and FAQ schema are accurate and eligible.
- [ ] robots.txt is checked for GPTBot, OAI-SearchBot, Google-Extended, ClaudeBot and PerplexityBot; explain the different purposes of training vs live search crawlers.
- [ ] Brand and service facts are available on authoritative owned pages.
- [ ] Third-party citations are earned through genuine expertise and useful resources.
- [ ] AI answers are measured with a stated prompt set, engine, country and collection date; no unsupported visibility score.
- [ ] Never promise inclusion in AI answers or treat one model response as a ranking.

## 6. Content brief template

- **Page / canonical URL:**
- **Service / audience:**
- **Primary query and intent:**
- **Secondary query cluster:**
- **Market:** Hyderabad / India
- **Existing page to improve or reason a new page is needed:**
- **Search evidence:** GSC rows, SERP observations and dates
- **Buyer problem:**
- **What Nexora can factually offer:**
- **Required sections:** problem, service explanation, process, scope boundaries, FAQs, CTA
- **Proof available:** only verified portfolio demonstrations or documented facts
- **Internal links in / out:**
- **Title / description / H1 proposal:**
- **Schema type and visible-content match:**
- **Conversion action:** Discuss your project
- **Claims to avoid:**
- **Review checklist / owner:**

## 7. Eight service-page writing prompts

Use the content brief and existing page as inputs. Preserve the canonical URL and do not create duplicate intent pages.

1. **Business website development:** Draft a page for Hyderabad small businesses needing a professional, responsive business website. Cover discovery, structure, design, development, launch considerations and ongoing support. Do not invent packages or prices.
2. **Custom software development:** Explain when a business may need software tailored to its workflow, requirements discovery, scope, integrations, security and maintenance. Do not imply every integration or capability is already available.
3. **Web application development:** Address portals, dashboards, booking workflows and management tools as possible project types. Explain how requirements determine scope; distinguish examples from delivered client work.
4. **Business automation:** Explain how to identify repetitive processes, map inputs/approvals/exceptions and assess whether automation is appropriate. Do not promise fixed time or cost savings.
5. **SEO services:** Explain technical, on-page, content and measurement work. State that rankings and traffic are not guaranteed; define transparent reporting and realistic dependencies.
6. **Website maintenance and support:** Cover updates, backups, monitoring, content changes, security hygiene and support scope. Do not promise 24/7 support or response times unless verified.
7. **AI development and automation:** Describe discovery, suitable AI use cases, data/privacy considerations, human review and evaluation. Do not claim model accuracy or capabilities without evidence.
8. **E-commerce website development and UI/UX:** For e-commerce, cover catalogue, checkout, payments and store operations subject to confirmed scope. For UI/UX, cover user flows, wireframes, responsive interface design and usability review. Keep each page's primary intent distinct.

## 8. HTML sitemap template

- [ ] Generate sitemap from the production canonical URL inventory.
- [ ] Include only useful, indexable, canonical pages returning HTTP 200.
- [ ] Exclude redirects, noindex pages, duplicate parameters and private routes.
- [ ] Keep XML valid and URLs absolute.
- [ ] Add sitemap location to robots.txt.
- [ ] Validate every listed URL and compare against GSC indexing.
- [ ] Submit/inspect sitemap in GSC after approved release.
- [ ] Keep HTML sitemap useful for people; do not generate a keyword-stuffed link farm.

## 9. Dead-page audit template

| URL | In sitemap? | HTTP status | Canonical | Internal links | GSC clicks/impressions | Backlinks | Recommended action | Approval |
|---|---|---:|---|---:|---|---|---|---|

Decision rules:
- Keep and improve useful pages.
- Redirect only when a genuinely equivalent replacement exists.
- Return 404/410 for permanently removed pages with no replacement.
- Fix internal links pointing to dead URLs.
- Do not redirect unrelated pages to the homepage.
- Check backlinks and GSC history before removing a URL.

## 10. Bot-fix checklist

- [ ] Fetch robots.txt and test important page paths.
- [ ] Separate live search crawlers from model-training crawlers.
- [ ] Check server/CDN responses for accidental 403, 429, challenge or 5xx responses.
- [ ] Confirm canonical pages render meaningful HTML without requiring login.
- [ ] Check sitemap accessibility and canonical URL consistency.
- [ ] Review Cloudflare bot/security settings before changing them.
- [ ] Never disable security controls globally just to make a crawler pass.
- [ ] Record user agent, URL, status, timestamp and reproducible evidence.
- [ ] Make configuration changes only after owner approval; verify afterward.

## 11. Internal-linking template

| Source page | Destination page | Contextual anchor | User journey | Existing/new | Checked |
|---|---|---|---|---|---|

Rules:
- Link guides to the service page that genuinely solves the reader's next problem.
- Link service pages to related services only where useful.
- Use descriptive natural anchors; vary wording without forcing exact-match keywords.
- Ensure every important service page is reachable from the services hub and relevant navigation.
- Avoid sitewide repetitive keyword anchors and orphan pages.

## 12. Schema specialist checklist

- [ ] Organization schema uses one stable entity ID and verified business facts.
- [ ] Service schema describes only the service actually represented on that page.
- [ ] BreadcrumbList matches the visible navigation hierarchy.
- [ ] FAQPage is used only when qualifying FAQs are visible on the page and current Google eligibility rules are met.
- [ ] JSON-LD parses and has no conflicting duplicate entities.
- [ ] URLs, names, logo and contact details match the canonical site.
- [ ] No fabricated ratings, reviews, prices, awards, address or service claims.
- [ ] Validate with Google's Rich Results Test and Schema Markup Validator.
- [ ] Structured data is not a guarantee of rich results.

## 13. Digital PR calendar

| Month | Theme / useful asset | Target audience or publisher | Pitch angle | Asset owner | Approval | Outreach date | Outcome |
|---|---|---|---|---|---|---|---|
| YYYY-MM | Practical small-business digital guide | Relevant Hyderabad business/community publisher | Evidence-led educational resource | | Pending | | |

Plan one genuinely useful asset or expert contribution at a time. Seasonal hooks must be timely and verified. Record pitches separately from accepted publication and earned links.

## 14. Digital PR playbook

1. Select a real audience problem related to websites, web apps, automation, AI or small-business digital operations.
2. Create an original checklist, explainer, benchmark or practical guide using verifiable sources.
3. Identify relevant publishers, professional communities, associations, event organisers and local business resources.
4. Read submission rules and confirm the resource is appropriate.
5. Draft a short, personalised pitch explaining the reader value; disclose affiliation with Nexora.
6. Obtain owner approval before sending.
7. Log response, publication URL, link type, date and follow-up.
8. Thank publishers and correct factual errors. Never buy links, exchange links at scale or claim an unearned endorsement.

## 15. Reddit/community participation checklist

- [ ] Read subreddit/community rules and self-promotion policies.
- [ ] Search for a real question Nexora can answer accurately.
- [ ] Provide a complete helpful answer without requiring a click.
- [ ] Disclose affiliation when relevant.
- [ ] Link only when directly useful and permitted.
- [ ] Do not create fake accounts, ask for artificial votes, spam comments or post the same pitch repeatedly.
- [ ] Track helpful contributions separately from backlinks; a no-link answer can still build trust.

## 16. Free backlink opportunity sheet

| Opportunity / publisher | URL | Category | Relevance to Nexora | Free? | Eligibility / editorial rules | Contact route | Pitch idea | Status | Link URL | Follow-up |
|---|---|---|---|---|---|---|---|---|---|---|

Prioritise relevant Hyderabad business resources, legitimate startup/technology communities, event speaker opportunities, partner/vendor resource pages where a real relationship exists, and editorial contributions. Verify each opportunity manually. Do not treat a directory listing as automatically valuable, and do not submit to low-quality bulk directories.

---

# Weekly operating cadence

- **Monday — Analyst:** refresh complete GSC period, annotate anomalies and update opportunity sheet.
- **Tuesday — Strategist:** choose up to three evidence-backed page improvements; check existing PRs first.
- **Wednesday — Writer:** prepare or revise one high-priority page brief/draft.
- **Thursday — Technical SEO:** crawl/index/sitemap/internal-link/schema review; file fixes with reproducible evidence.
- **Friday — Digital PR:** qualify a small number of relevant opportunities and prepare owner-reviewed pitches.

## Approval gates

- Research and read-only reporting may run without changing the site.
- Drafts and code changes stay in a separate branch and pull request.
- No outreach is sent and no third-party account is changed without explicit approval.
- No PR is merged and no production deployment is performed without explicit approval.
- After an approved release, re-crawl, inspect GSC indexing and record the date before judging results.
