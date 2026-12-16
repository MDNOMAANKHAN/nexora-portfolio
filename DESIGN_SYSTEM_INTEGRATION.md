# Nexora design-system integration

This branch applies the design principles requested from five public repositories without importing unrelated frameworks or copying a complete starter site.

## Repository decisions

| Reference | Intended role in Nexora | Integration decision |
| --- | --- | --- |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | Design quality gates: page purpose, visual direction, responsive checks, accessibility and real content | Apply its anti-template design discipline. Do not copy its theme engine or photo library. |
| [meta/astryx](https://github.com/meta/astryx) | Accessible component API and consistent design-system conventions | Use as a component-design reference only. Astryx currently targets React 19+ and StyleX; Nexora is a static HTML/CSS/JavaScript site, so adding the React runtime would be an unnecessary migration. |
| [Hairline-UI/hairline-icons](https://github.com/Hairline-UI/hairline-icons) | Crisp outline/solid icon visual language | Keep icons as lightweight inline SVG in the current static site. Do not add a React/shadcn icon dependency solely for decoration. |
| [21st-dev/magic-mcp](https://github.com/21st-dev/magic-mcp) | Discover and generate UI component ideas through the 21st MCP | This repository is now a compatibility proxy for the hosted 21st MCP. It requires the user's 21st.dev OAuth/API-key connection; it is not a package that can simply be copied into the deployed website. |
| [heydamir/unslop](https://github.com/heydamir/unslop) | Audit and remove generic AI-generated visual patterns | Apply the audit sequence: identify generic treatments, set a product-specific direction, then refine layout, typography, spacing, details and motion. |

## Changes in this branch

- Adds `nexora-design-system.css`, a final refinement layer for typography, layout rhythm, surfaces, navigation, cards, forms, focus visibility and responsive behaviour.
- Loads that stylesheet after the existing styles so it is an additive override rather than a replacement of the site's current system.
- Preserves the plain HTML/CSS/JavaScript architecture, existing enquiry flow, chatbot, WhatsApp link, structured data and existing motion scripts.
- Keeps reduced-motion preferences respected.

## Safety and compatibility rules

- Do not add React/StyleX to the static site just to use Astryx.
- Do not add a hosted MCP key, OAuth token, or other secret to browser code or Git.
- Do not bulk-copy third-party components or images. Select only assets that are necessary and preserve their licence notices.
- Do not invent testimonials, client logos, project results, statistics or product capabilities.
- Before merging, run the existing checks and inspect the Pages preview at desktop and mobile widths, including keyboard focus, reduced motion, enquiry form, chatbot and WhatsApp handoff.

## Licence notes

The new stylesheet is original Nexora CSS and does not copy source code or icon assets from the five reference repositories. If a future change imports code or assets, record the exact source, licence and required attribution in `THIRD_PARTY_LICENSES.md` before merging.
