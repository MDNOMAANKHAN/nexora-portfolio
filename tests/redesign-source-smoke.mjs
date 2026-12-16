import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const html = read('../index.html');
const css = read('../nexora-redesign.css');
const glass = read('../nexora-glass.css');
const motion = read('../nexora-motion.js');
const appScript = read('../script.js');
const security = read('../vercel.json');
const plannerCss = read('../nexora-project-planner.css');
const plannerJs = read('../nexora-project-planner.js');
const designSystem = read('../nexora-design-system.css');
assert.match(html, /href="nexora-project-planner\.css"/, 'homepage must load the project planner styles');
assert.match(html, /href="nexora-design-system\.css"/, 'homepage must load the Nexora design-system refinement');
assert.match(html, /src="nexora-project-planner\.js" defer/, 'homepage must load the project planner script');
assert.match(html, /id="project-planner"/, 'homepage must include the interactive project brief builder');
assert.match(html, /data-planner-choice="website"/, 'planner must offer a business website project type');
assert.match(html, /data-planner-choice="application"/, 'planner must offer a custom application project type');
assert.match(html, /data-planner-outcome/, 'planner must allow visitors to choose business outcomes');
assert.match(plannerJs, /#inquiry-type/, 'planner must reuse the existing project enquiry field');
assert.match(plannerJs, /#inquiry-details/, 'planner must reuse the existing enquiry details field');
assert.match(plannerJs, /Project brief from the Nexora planner:/, 'planner must label the generated brief clearly');
assert.match(plannerJs, /prefers-reduced-motion/, 'planner navigation must respect reduced-motion preferences');
assert.match(plannerCss, /@media\(max-width:560px\)/, 'planner must have a mobile layout');
assert.match(plannerCss, /focus-visible/, 'planner controls must have visible keyboard focus styles');


assert.match(html, /href="nexora-redesign\.css"/, 'homepage must load the redesign stylesheet');
assert.match(html, /href="nexora-glass\.css"/, 'homepage must load the iOS-inspired glass layer');
assert.match(glass, /backdrop-filter:blur/, 'glass surfaces must use backdrop blur');
assert.match(glass, /prefers-reduced-transparency/, 'reduced-transparency preference must be respected');
assert.match(glass, /prefers-reduced-motion/, 'glass interactions must respect reduced-motion preferences');
assert.equal((glass.match(/\{/g) || []).length, (glass.match(/\}/g) || []).length, 'glass stylesheet braces must be balanced');

assert.match(html, /src="nexora-motion\.js"/, 'homepage must load the motion script');
assert.match(html, /class="hero-art nx-hero-system"/, 'hero must present the Nexora service map');
assert.match(html, /class="nx-system-map"/, 'hero service map must be rendered as structured content');
assert.match(html, /Business website/, 'service map must describe the business website offer');
assert.match(html, /Custom application/, 'service map must describe custom applications');
assert.match(html, /Workflow automation/, 'service map must describe workflow automation');
assert.doesNotMatch(html, /class="orbit orbit-one"|class="float-card card-web"/, 'generic orbit and floating-card hero decoration must be removed');
assert.match(designSystem, /\.nx-system-map/, 'design system must style the new service map');
assert.match(designSystem, /overflow-x:\s*clip/, 'design system must prevent horizontal overflow without hiding content');
assert.match(designSystem, /:focus-visible/, 'design system must preserve keyboard focus visibility');
assert.match(designSystem, /prefers-reduced-motion:\s*reduce/, 'design system must respect reduced motion');
for (const icon of ['monitor.svg', 'code.svg', 'workflow.svg', 'bot.svg', 'arrow-up-right.svg', 'shield-check.svg']) {
  assert.ok(existsSync(new URL('../assets/icons/hairline/' + icon, import.meta.url)), 'Hairline icon ' + icon + ' must exist');
}
assert.match(html, /assets\/icons\/hairline\/monitor\.svg/, 'homepage must use actual Hairline SVG assets');
assert.match(html, /assets\/icons\/hairline\/workflow\.svg/, 'homepage must use actual Hairline workflow icon');
assert.match(css, /prefers-reduced-motion:\s*reduce/, 'animations must respect reduced-motion preferences');
assert.match(css, /@media\(max-width:900px\)/, 'site must retain responsive tablet layout');
assert.match(designSystem, /\.nx-system-map/, 'new hero service map must be styled');
assert.match(motion, /prefers-reduced-motion/, 'motion script must respect reduced-motion preferences');
assert.match(motion, /requestAnimationFrame/, 'scroll progress must be frame-throttled');
assert.match(motion, /pointermove/, 'pointer interactions must be implemented');

for (const [id, name] of [
  ['inquiry-name', 'name'],
  ['inquiry-business', 'business'],
  ['inquiry-phone', 'phone'],
  ['inquiry-type', 'project']
]) {
  const field = new RegExp('<(?:input|select)[^>]*id="' + id + '"[^>]*name="' + name + '"[^>]*required|<(?:input|select)[^>]*name="' + name + '"[^>]*id="' + id + '"[^>]*required', 's');
  assert.match(html, field, id + ' must remain required');
}
assert.match(html, /name="privacyConsent"[^>]*required|<input[^>]*name="privacyConsent"[^>]*required/s, 'privacy consent must remain required');
assert.match(html, /<meta name="description"/, 'homepage description must remain');
assert.match(html, /application\/ld\+json/, 'structured data must remain');
assert.match(html, /rel="canonical" href="https:\/\/nexoratechnologies\.website\//, 'canonical URL must remain');
assert.match(html, /favicon\.svg/, 'branded SVG favicon must remain');
assert.match(appScript, /https:\/\/wa\.me\/917330804540/, 'existing WhatsApp enquiry flow must remain');
assert.match(html, /contact@nexoratechnologies\.website/, 'Nexora business email must remain');
assert.doesNotMatch(html, /mdnomaankhan5@gmail\.com/i, 'personal Gmail address must not appear on the public homepage');
assert.match(html, /\+91 73308 04540/, 'business phone display must remain');

for (const path of [
  '../custom-web-application-development.html',
  '../website-development-hyderabad.html',
  '../privacy-policy.html',
  '../terms-and-conditions.html',
  '../sitemap.xml',
  '../robots.txt',
  '../llms.txt'
]) {
  assert.ok(existsSync(new URL(path, import.meta.url)), path + ' must remain in the site');
}
assert.match(security, /Content-Security-Policy/, 'existing CSP response header must remain');
assert.match(security, /script-src 'self'/, 'script policy must remain same-origin');

console.log('Nexora source smoke passed: source-informed service map, Hairline SVG assets, responsive design, motion, enquiry requirements, SEO, legal pages and security config.');
