# Nexora development guidance

## Product identity
Nexora Technologies is a founder-led Hyderabad digital solutions business. The site should feel like a credible, modern software studio: clear, precise, useful and distinctive. Avoid generic AI landing-page patterns, exaggerated claims, fabricated client proof or decorative technology effects without purpose.

## Design review sources
Use these public repositories as development references, not as a request to clone their sites:
- Hallmark: https://github.com/Nutlope/hallmark — apply its audit-first workflow, design-token discipline, responsive/browser checks, visible focus and reduced-motion rules.
- Astryx: https://github.com/meta/astryx — use semantic tokens, consistent component states, accessible patterns and composable layouts. Keep Nexora's static HTML/CSS/JavaScript stack unless a separately approved migration is justified.
- Hairline UI: https://github.com/Hairline-UI/hairline-icons — prefer the selected local SVG assets in assets/icons/hairline/ for consistent interface iconography; preserve attribution and MIT terms.
- 21st.dev: https://github.com/21st-dev/magic-mcp — use the connected 21st MCP to discover UI ideas/components when available; inspect and adapt generated output to this repository's architecture.
- Unslop: https://github.com/heydamir/unslop — audit first, establish a product-specific direction, then refine spacing, color, icons, copy, type, layout, details and motion.

## Implementation constraints
- Preserve the current static HTML/CSS/JavaScript architecture and Cloudflare Pages compatibility.
- Do not add React, StyleX, Tailwind or a new bundler solely to consume a reference library.
- Keep existing enquiry form, WhatsApp handoff, chatbot, legal pages, SEO metadata, structured data and security headers working.
- Keep secrets and API keys out of browser code and Git.
- Do not invent metrics, testimonials, customer logos, awards or case-study outcomes.
- Use local assets where practical; include the required source and licence attribution.
- Prefer design tokens and semantic component states. Avoid `transition: all`, horizontal overflow, excessive blur/glow, decorative gradient text and motion that ignores reduced-motion preferences.
- Make interactive controls keyboard accessible with a visible `:focus-visible` state.

## Required review before merge
1. Run source smoke tests and any available browser tests.
2. Check 320px, 375px, 768px, 1024px and wide desktop layouts.
3. Test navigation, project planner, enquiry form, chatbot and WhatsApp handoff.
4. Check keyboard-only navigation and reduced-motion behaviour.
5. Inspect the Cloudflare Pages preview and confirm all local SVGs load.
6. Keep work in a feature branch and do not merge without explicit owner approval.
