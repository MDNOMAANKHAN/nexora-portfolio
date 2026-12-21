# Nexora visual design workflow with Design Mode

Nexora uses SandeepBaskaran/design-mode, an MIT-licensed browser extension, as a visual editing and handoff tool. It is not a runtime dependency and is not embedded in the public website.

## Install

- Chrome / Chromium: install the Design Mode extension from https://chromewebstore.google.com/detail/design-mode/ighgobegfcmjagombgnfhgioflinojih
- Firefox: install the add-on from https://addons.mozilla.org/firefox/addon/design-mode-add-on/
- Safari on macOS: follow the release instructions in the upstream README.
- Project and MIT license: https://github.com/SandeepBaskaran/design-mode

## Workflow

1. Work on a feature branch and open its Cloudflare Pages Preview URL.
2. Open that preview in a desktop browser where Design Mode is installed. A local dev server or authenticated staging tab can also be edited.
3. Select elements and adjust spacing, typography, colours, layout, borders, effects and motion.
4. Review the Changes tab. Check mobile and desktop widths, keyboard/focus states and reduced motion.
5. Use Copy as Prompt to hand the exact requested changes to the coding agent, or connect the upstream MCP integration after reviewing its access and authentication setup.
6. Apply changes to source files on the same feature branch. Run project checks and inspect the source diff.
7. Deploy a fresh Preview and compare it with the intended design. Merge only after review.

## Guardrails

- In-browser edits are a visual prototype; they do not update repository source or deploy the site.
- Do not experiment directly on Production. Use Preview or localhost.
- Never paste Cloudflare, GitHub, Meta or Design Mode tokens into prompts, page content, commits or screenshots.
- Review generated code for accessibility, responsive behavior, performance, content security policy and reduced-motion support.
- Do not add the extension or CLI to the customer-facing site's JavaScript bundle. The upstream CLI/MCP agent is optional; copying the prompt is sufficient.

Keep the existing Nexora dark navy/cyan identity. Prefer consistent design tokens, clear contrast and restrained glass effects over heavy blur.
