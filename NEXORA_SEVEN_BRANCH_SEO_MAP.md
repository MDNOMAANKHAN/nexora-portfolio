# Nexora Seven-Branch SEO Operating Map

Status: review-first operating framework for Nexora Technologies.
Scope: coordinate existing SEO assets and identify measurable work across keyword research, on-page SEO, technical SEO, content, off-page authority, analytics and AI search.
Last reviewed: 23 December 2026.

## North-star outcome

Increase qualified discovery and project enquiries for Nexora's real services in Hyderabad and across India, while building durable visibility in Google Search and answer/research experiences that cite or recommend websites.

SEO work is not seven disconnected checklists. Each branch should answer a decision question, use evidence, connect to a canonical URL, and have an owner/measurement.

## Important evidence corrections

- Google says its generative Search features are grounded in core Search systems and that foundational SEO practices remain relevant. There is no special AI schema requirement for AI Overviews or AI Mode.
- Google can process JavaScript, but server-rendered or pre-rendered primary content makes discovery more robust across crawlers and user agents. Do not assume every AI crawler executes JavaScript; test each relevant crawler separately.
- The claim that 85% of AI visibility comes from off-site sources and the claim that most AI citations come from the first 30% of a page are not universal, independently established rules. Do not use either as an engineering target.
- Shopify's Q2 2026 figures (AI-referred sessions +197% YoY; organic search +12%; organic search still larger than all tracked AI platforms combined) describe Shopify merchant storefronts, not Nexora or the agency market. Treat them as market context, not a forecast.
- AI referral growth does not replace organic search. Measure both where analytics can reliably distinguish them.

## Existing Nexora foundation — preserve and extend

Already present on main (verify live behavior before assuming production correctness):
- Service landing pages and a /services index.
- XML sitemap(s), robots.txt and an HTML sitemap at /sitemap.
- Company/AI reference content at /ai-information, /llms.txt and /llms-full.txt.
- Brand/entity data in /brand-profile.json and /entitymap.json.
- Service, Organization, FAQ and breadcrumb structured-data work.
- Existing SEO campaign guidance at /SEO_CAMPAIGN_PLAYBOOK.md and the public /resources/seo-campaign-playbook/ resource.

Existing workstreams to coordinate rather than duplicate:
- PR #63: backlink-ready insights and outreach assets. Review its draft before creating more outreach assets or external profile content.
- PR #64: weekly SEO agent workflow and sitemap crawler. It remains a separate draft until its end-to-end run is verified.
- PR #41: customer guides and local SEO content. Preserve its existing URL targets and avoid competing Hyderabad guides.
- PR #82: topical SEO, internal links, HTML sitemap, AI information and entity map; merged.
- PR #81: AI SEO playbook; merged.

## 1. Keyword research

Decision question: What are qualified buyers actually searching for, and does the intent deserve a distinct page?

### Nexora intent groups and canonical targets

| Search intent / topic | Primary URL | Guardrail |
|---|---|---|
| Business website development Hyderabad | /website-development-hyderabad | Primary business website service page |
| Landing page design Hyderabad | /landing-page-design-hyderabad | Keep distinct from full website projects |
| Custom software development Hyderabad | /custom-software-development-hyderabad | Do not split into thin software subpages |
| Web application development | /custom-web-application-development | Dashboards, portals and browser-based apps |
| Business automation Hyderabad | /business-automation-hyderabad | Target real workflow/automation needs |
| SEO services Hyderabad | /seo-services-hyderabad | Avoid unsupported ranking guarantees |
| Website maintenance and support | /website-maintenance-support-hyderabad | Keep support intent distinct |
| AI development and automation | /ai-development-automation-hyderabad | Explain suitable use cases and limitations |
| E-commerce website development | /ecommerce-website-development-hyderabad | Distinct commerce and store intent |
| UI/UX design Hyderabad | /ui-ux-design-hyderabad | Distinct design intent; link to build services contextually |

### Operating method
1. Export Search Console queries and pages for 3, 6 and 12 months; segment country, device, branded/non-branded and page.
2. Add customer enquiry language, sales-call questions and relevant live SERP observations.
3. Group by intent and commercial stage; map each group to one primary URL.
4. Assess relevance, observed demand, intent fit, SERP competition and Nexora's ability to provide a genuinely useful answer. Do not treat third-party keyword difficulty as a universal score.
5. Create a new page only when intent and useful content are meaningfully distinct from an existing canonical target.
6. Record rejected/merged opportunities to prevent duplicate page creation.

Deliverable: a dated keyword-to-URL map with source, intent, priority, owner and next review date. Never invent search volume or ranking data.

## 2. On-page SEO

Decision question: Does the page make its purpose and useful answer clear immediately?

For every priority service/resource URL:
- Title states the service/topic and relevant geography only when it is genuinely served.
- One clear H1 matches the page's primary intent.
- Opening paragraph gives a direct, factual answer before background detail.
- H2/H3 sections address buyer questions, scope, process, fit, constraints and next steps.
- Meta description is a concise, accurate invitation; it is not a ranking guarantee.
- Canonical points to the preferred URL; index/noindex directives match intent.
- Contextual internal links connect service pages to genuinely relevant resources and related services.
- Images have accurate alt text when informative; decorative images use empty alt.
- Structured data describes visible, verified content and matches the canonical URL.

Quality gate: a human buyer should understand what Nexora offers, who it helps, what is included/uncertain and how to enquire without needing to decode SEO language.

## 3. Technical SEO

Decision question: Can search engines and relevant assistants discover, fetch and understand the primary content reliably?

### Checks
- Verify production HTTP status, redirect chain, canonical, robots directives and rendered/raw HTML for every priority URL.
- Confirm core service content and important links are present in initial HTML where practical; test JavaScript-dependent pages with Google URL Inspection and relevant crawler user agents.
- Check robots.txt, XML sitemap index/child sitemaps, sitemap response headers and every listed URL's canonical/indexability.
- Investigate the previously reported Search Console "Couldn't fetch" status for /sitemap.xml and /services-sitemap.xml using live HTTP response, content type, redirects and Search Console validation. A valid XML file alone does not prove Google can fetch it.
- Check mobile usability, Core Web Vitals/real-user data, image weight, caching and broken internal links.
- Validate JSON-LD syntax and consistency; use Google's Rich Results Test only for supported rich-result eligibility, not as an AI ranking test.
- Keep security headers and Cloudflare controls compatible with legitimate search crawlers; do not block Googlebot or verified assistant crawlers inadvertently.

Do not claim that ChatGPT, Claude or Perplexity universally cannot execute JavaScript. Their retrieval/crawler behavior differs and can change. Prefer robust HTML and verify the specific user agents and published crawler documentation.

## 4. Content creation

Decision question: What useful, accurate information does this page add that a generic competitor page does not?

Prioritize:
- Original workflow examples and implementation trade-offs relevant to small businesses.
- Clear comparisons, decision tables, checklists and calculators when they solve the task better than long prose.
- Real project evidence only where permission and verifiable facts exist.
- Practical answers on scope, integrations, security, maintenance, timelines and ownership, with uncertainty disclosed.
- Answer-first sections, descriptive headings and concise summaries supported by detail and sources.

Do not optimize to a fixed word count, fixed paragraph position or arbitrary "first 30%" citation rule. Do not generate near-identical location pages or mass-produced AI pages. Publish only when there is distinct user value.

## 5. Off-page SEO and brand authority

Decision question: Which relevant, independent sources can verify Nexora exists and has earned trust?

Coordinate with PR #63 before creating additional assets.
- Earn relevant editorial mentions through useful resources, community contributions and genuine expertise.
- Keep official business profiles accurate and consistent; create/claim profiles only where Nexora meets platform eligibility.
- Use relevant professional/community listings, not bulk directory blasts.
- Seek links because the resource helps the audience, not because a site advertises a DA/PA score.
- Review referring domains for relevance, editorial context, destination and risk; raw backlink counts and third-party authority scores are not success metrics.
- Never buy links, use PBNs, automate mass submissions, exchange links at scale, fabricate reviews or claim endorsements that do not exist.
- Track outreach as proposed, sent, accepted, published or declined. A pitch is not a backlink until a publisher publishes it.

## 6. Analytics and monitoring

Decision question: What changed, what moved, and did qualified business outcomes improve?

### Baseline and monthly scorecard
- Search Console: non-branded clicks, impressions, CTR, average position, query groups, priority landing pages, country and device.
- Indexation: submitted vs indexed priority URLs, canonical mismatches, sitemap fetch status and crawl errors.
- Analytics: organic and identifiable AI referral sessions, engaged sessions and conversion events, subject to correct consent and tracking configuration.
- Business outcome: qualified project enquiries by service and source, not just total traffic.
- Authority: relevant new editorial mentions/referring domains and their destination pages.

Before each release, record date, URLs changed, intended outcome and expected metric movement. Review at 28-day and 90-day intervals, accounting for seasonality, algorithm changes, tracking changes and competitor activity. Do not attribute causality to one change without evidence.

Search Console read access is verified through Windsor.ai for the URL-prefix property used in the snapshot above. The OpenSEO project currently reports Google Analytics as disconnected; conversion attribution and GA4 event quality therefore remain unverified. Do not invent a monthly success metric or claim GA4 conversion data is available.

## 7. AI search and assistant discoverability

Decision question: Can an assistant retrieve accurate Nexora facts, understand service fit and cite a useful canonical page?

- Keep /ai-information, /llms.txt, /llms-full.txt, /brand-profile.json and /entitymap.json accurate and mutually consistent.
- Make service pages answer concrete buyer questions in accessible HTML.
- Keep Organization, Service, WebSite and WebPage facts consistent with visible copy; do not add fake credentials, case studies, review scores, sameAs profiles or addresses.
- Ensure official contact details and service-area claims are consistent across the website and eligible official profiles.
- Check robots and server responses for Googlebot and the relevant published assistant/search crawler user agents. Do not assume one robots rule controls every AI product or use case.
- Maintain a repeatable prompt test set across relevant assistants: company identity, each service, Hyderabad provider discovery, comparisons and common buyer questions. Record date, exact prompt, whether Nexora appeared, cited URL, factual accuracy and competitors shown.
- Treat prompt tests as directional observations, not statistically representative rankings. Never promise citations or recommendations.
- No special "AI markup" is required for Google AI Overviews/AI Mode; implement valid structured data for its supported search uses and machine-readable clarity, not as a guaranteed AI visibility switch.

## Priority execution order

1. **Measurement and crawl baseline:** use the verified Windsor.ai Search Console property for query/page monitoring; connect or otherwise verify GA4 before conversion attribution; inspect sitemap processing and crawl priority service URLs.
2. **Intent-to-URL validation:** reconcile GSC query data with the table above; resolve cannibalization and missing high-intent answers without creating duplicates.
3. **Service-page quality:** improve the pages with the strongest commercial opportunity and weakest answer/CTA clarity.
4. **Technical reliability:** fix confirmed fetch, canonical, indexability, rendering, performance or mobile defects.
5. **Content differentiation:** publish only resources with original evidence or decision value; coordinate with existing content PRs.
6. **Authority:** execute PR #63's reviewed outreach plan and measure earned placements.
7. **AI monitoring:** establish repeatable assistant prompt tests and referral measurement where available.

## Release and safety guardrails

- Work in a single coordinated PR per related change set; check open PRs and branch diffs before touching shared files.
- Do not overwrite or duplicate the existing sitemap, service pages, AI reference pages, entity map or SEO campaign playbook without a verified defect.
- No mass publishing, automated outreach, paid backlinks, fabricated claims or unsupported local-office claims.
- No production deployment, PR merge, Search Console submission or external outreach without the account owner's explicit approval.
- Report what was changed, what was tested, what remains unverified and the exact next action.

## Official references

- Google Search Central: AI optimization guide — https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- Google Search Central: JavaScript SEO basics — https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- Google Search Central: helpful, reliable, people-first content — https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- Shopify Q2 2026 AI/organic search context — https://www.shopify.com/enterprise/blog/ai-search-category-behavior


## First-party baseline snapshot — 23 December 2026

Source: Windsor.ai read of Nexora's Google Search Console URL-prefix property `https://nexoratechnologies.website/`, Search type = web, last 28 days.

- Total: **9 clicks, 102 impressions, 8.82% CTR, average position 12.23**.
- Visible query rows are still dominated by Nexora brand/name variants. `nexora technologies hyderabad` showed 21 impressions at average position 3.14; `nexora technologies` showed 9 impressions at average position 2.11.
- A visible `thenexoraproject.xyz` query produced 8 impressions at average position 59.75 and is not a Nexora commercial service query.
- The visible query table is not a complete representation of all impressions; Google may omit low-volume/anonymized queries. Do not sum the visible query rows as the site total.
- No meaningful non-branded commercial service query is established by this small visible sample. This is the clearest current strategic gap: move from branded discovery toward qualified service-intent visibility.

Interpretation and action:
1. Keep the homepage as the brand/entity hub; do not force every service keyword onto it.
2. Use the service-to-URL map above to improve and measure the relevant canonical service page for each commercial intent.
3. Recheck query + page pairs after 28–90 days to identify pages earning impressions, cannibalization and new opportunities.
4. Treat the baseline as a small-sample snapshot, not a forecast or proof that a particular change caused a result.

The 3-month request was unavailable because the connected Windsor.ai trial only exposes the last 30 days of history. The figures above therefore use the available 28-day window.


### Sitemap status snapshot — 23 December 2026

A fresh Search Console sitemap-list read for the same URL-prefix property returned:
- `/sitemap.xml`: submitted 22 December 2026, pending, no last-downloaded timestamp, 0 reported errors and 0 warnings.
- `/services-sitemap.xml`: submitted 22 December 2026, pending, no last-downloaded timestamp, 0 reported errors and 0 warnings.

This is not proof that the sitemap XML is invalid or that Google has rejected it. It means Search Console had not yet reported a download at the time checked. Verify the public HTTP response/content type and recheck the Search Console processing state before changing sitemap implementation or resubmitting repeatedly.
