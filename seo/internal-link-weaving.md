# Internal link weaving map

The ten service pages now use contextual cross-links to closely related services rather than repeating one identical all-services link block. Each service page also points visitors to a useful planning resource, the answers hub, the digital visibility guide and the project enquiry route.

## Hub-and-spoke structure
- Discovery hub: `/services` links to all ten canonical service pages.
- Service spokes: each service page links to 4–5 related services selected by buyer journey and delivery relationship; it does not link to itself.
- Resource support: service pages link to `/website-project-checklist`, `/answers/` and `/resources/digital-visibility-guide/` where relevant.
- Entity/discovery: homepage footer and sitemap link to `/sitemap` and `/ai-information`; the XML sitemap lists all ten services and both discovery pages.
- Conversion: preserve the existing `/#contact` route.

## Contextual link priorities
| From | To | Why it helps |
|---|---|---|
| Business website | Landing page, SEO, maintenance, e-commerce, UI/UX | Extends the public website project journey |
| Landing page | Business website, SEO, UI/UX, e-commerce | Clarifies focused campaign vs broader web needs |
| Custom software | Web application, automation, UI/UX, maintenance | Connects software requirements to workflows and support |
| Web application | Custom software, automation, AI, UI/UX, maintenance | Connects application scope with adjacent capabilities |
| Automation | Custom software, web application, AI, SEO | Connects process improvement to suitable implementation |
| SEO | Website, landing page, e-commerce, UI/UX | Connects discoverability to the destination experience |
| Maintenance | Website, web application, e-commerce, SEO | Connects ongoing care to supported assets |
| AI development | Automation, custom software, web application, UI/UX | Connects AI use cases to real workflows and interfaces |
| E-commerce | Website, landing page, SEO, maintenance, UI/UX | Connects the store to acquisition and ongoing operation |
| UI/UX | Website, landing page, web application, e-commerce, custom software | Connects design work to implementation contexts |

## Quality rules
- Use visible, crawlable HTML anchors with descriptive wording.
- Link where the destination helps the visitor's next decision; avoid keyword-stuffed repeated anchors.
- Do not link to private, noindex, draft or redirect-only destinations.
- Keep link destinations aligned with canonical routes and the Vercel clean-URL configuration.
- Re-crawl after deployment for broken links, orphan pages, canonical consistency and indexability.
