# Nexora source-informed design integration

This branch studies the five requested public repositories and applies selected techniques and source assets to Nexora. The goal is a distinct Nexora identity, not a copy of any upstream demo or template.

## Source repositories and applied work

### 1. Hallmark — design discipline and anti-pattern checks
Source: https://github.com/Nutlope/hallmark (MIT)

Used its actual `skills/hallmark/SKILL.md` and gate definitions as a design-review reference. Applied relevant rules to Nexora:
- Prefer declared design tokens over scattered styling values.
- Remove generic gradients, decorative glow and blurred-orb treatments from the hero.
- Keep the hero's purpose, supporting sentence and primary action clear.
- Keep interactive focus visible and motion respectful of reduced-motion preferences.
- Avoid fabricated metrics, testimonials and client proof.
- Treat mobile layout, content density and real browser rendering as design checks.

### 2. Astryx — design-system foundations and component conventions
Source: https://github.com/meta/astryx (MIT)

Studied the core package documentation and neutral theme structure. Adapted the useful foundations—semantic color/typography/spacing tokens, consistent component states, composable patterns and accessible interaction states—into Nexora's CSS layer.

Astryx itself requires React 19+ and its own StyleX-based package setup. Nexora is currently a static HTML/CSS/JavaScript site, so its React runtime is not imported just to obtain design principles. This avoids a risky framework migration and preserves the existing deployment.

### 3. Hairline UI — actual SVG source assets
Source: https://github.com/Hairline-UI/hairline-icons (MIT)

Added six actual SVG icons from the upstream `svg/` source to `assets/icons/hairline/`:
- `monitor.svg`
- `code.svg`
- `workflow.svg`
- `bot.svg`
- `arrow-up-right.svg`
- `shield-check.svg`

The homepage now uses these assets in the service map, solution cards, service links and trust marker. Their original vector paths and attribution are retained; no React icon package was added.

### 4. 21st.dev Magic MCP — component discovery and generation workflow
Source: https://github.com/21st-dev/magic-mcp (ISC)

The repository is now a compatibility proxy for the hosted 21st MCP. It is a development-time MCP service, not a website UI dependency. It can search component references and, when the connected account has AI generation access, generate and iterate UI. It requires OAuth or a user-provided 21st.dev API key. A project-level `.mcp.json` now points to the hosted endpoint so a compatible coding client can initiate OAuth; no key or secret is committed to this repository or browser code.

Use the current setup guide at https://21st.dev/mcp. The 21st MCP connection should be used by the coding environment when building future Nexora components, then review and adapt the generated code to this site's static architecture.

### 5. Unslop — audit-first visual refinement
Source: https://github.com/heydamir/unslop (CC BY 4.0)

Studied the actual skill and applied its audit-first sequence to the Nexora hero and repeated UI:
1. Identify generic effects and inconsistent treatments.
2. Establish a product-specific direction and visual signature.
3. Refine spacing, color, icons, typography, layout, details and motion.
4. Prefer real product context and honest evidence over decorative mock metrics.

Attribution: Damir Sokolovsky, https://github.com/heydamir/unslop

## What changed in Nexora

- Replaced the generic orbit/glow hero illustration with a service map that explains Nexora's real offer: business websites, custom applications and workflow automation.
- Added actual Hairline SVG assets and replaced text-symbol placeholders in the solution and service areas.
- Reduced glass blur, floating decoration, gradient-heavy surfaces and oversized pill styling in favour of clearer surfaces and stronger content hierarchy.
- Refined sentence-case labels, keyboard focus visibility, responsive sizing and reduced-motion handling.
- Preserved the existing enquiry form, WhatsApp handoff, chatbot, metadata, structured data and existing GSAP motion integration.

## Review requirements before merge

- Inspect the Cloudflare Pages preview at 320px, 375px, 768px, 1024px and wide desktop.
- Check navigation, enquiry form, chatbot and WhatsApp handoff.
- Check keyboard-only focus and reduced-motion mode.
- Confirm every icon asset loads and no layout overflows horizontally.
- Run the existing source checks and available browser tests.
- Do not merge until the deployment and required checks are green.
