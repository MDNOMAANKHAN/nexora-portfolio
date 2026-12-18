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
assert.match(html, /href="nexora-project-planner\.css"/, 'homepage must load the project planner styles');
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
assert.match(html, /<div class="hero-console" aria-hidden="true">/, 'decorative systems ribbon must be hidden from assistive technology');
assert.match(css, /prefers-reduced-motion:\s*reduce/, 'animations must respect reduced-motion preferences');
assert.match(css, /@keyframes orbit-spin/, 'orbital motion must be present');
assert.match(css, /\.hero-console/, 'hero systems ribbon must be styled');
assert.match(motion, /prefers-reduced-motion/, 'motion script must respect reduced-motion preferences');
assert.match(motion, /requestAnimationFrame/, 'scroll progress must be frame-throttled');
assert.match(motion, /pointermove/, 'pointer interactions must be implemented');
const motionSuiteCss = read('../nexora-motion-suite.css');
const motionSuiteJs = read('../nexora-motion-suite.js');
assert.match(html, /href="nexora-motion-suite\\.css"/, 'homepage must load the motion suite stylesheet');
assert.match(html, /src="nexora-motion-suite\\.js"/, 'homepage must load the motion suite script');
assert.match(html, /id="nx-motion-heading"/, 'homepage must include the motion experience section');
assert.match(html, /nx-prompt-form/, 'AI project prompt must be available');
assert.match(motionSuiteCss, /nx-dashboard-rise/, 'dashboard rise animation must be present');
assert.match(motionSuiteCss, /nx-shooting-star/, 'shooting-star animation must be present');
assert.match(motionSuiteCss, /prefers-reduced-motion:\s*reduce/, 'motion suite must respect reduced motion');
assert.match(motionSuiteJs, /nx-chat-launcher/, 'project prompt must hand off to the existing AI assistant');
assert.match(motionSuiteJs, /IntersectionObserver/, 'motion suite must progressively reveal content');
assert.match(motionSuiteCss, /nx-hero-left-in/, 'hero content must slide in from the left');
assert.match(motionSuiteCss, /nx-hero-right-in/, 'hero visual must slide in from the right');
assert.match(motionSuiteCss, /nx-icon-orbit/, 'orbiting icon accent must be present');
assert.match(motionSuiteCss, /nx-scroll-column-a/, 'scrolling card columns must be present');
const faqSection = html.slice(html.indexOf('id="faq"'), html.indexOf('id="contact"'));
assert.match(faqSection, /How is the project price decided/, 'FAQ must explain project pricing');
assert.match(faqSection, /How long will the project take/, 'FAQ must explain timelines');
assert.match(faqSection, /hosting and ongoing maintenance/i, 'FAQ must explain hosting and maintenance');
assert.match(faqSection, /support is available after my project launches/i, 'FAQ must explain post-launch support');
assert.match(faqSection, /build something specific to my business/i, 'FAQ must explain custom requirements');
assert.match(html, /id="nx-final-cta-title"/, 'homepage must include the final business-growth CTA');
assert.match(html, /Ready to grow your business\?/, 'final CTA must use the approved headline');
assert.match(html, /href="#contact">Discuss your project/, 'final CTA must link to the enquiry form');

assert.match(motionSuiteCss, /@media\\(max-width:760px\\)/, 'tablet navigation must collapse before desktop links become cramped');
assert.match(motionSuiteCss, /\.site-header \.menu-toggle\{display:none\}/, 'desktop navigation must not show the hamburger beside desktop links');
assert.match(motionSuiteCss, /@media\(max-width:1040px\)/, 'navigation must switch to the compact menu before links become cramped');
assert.match(motionSuiteCss, /\.site-header \.nav\.open\{display:flex\}/, 'compact navigation must open as a vertical menu');
assert.match(motionSuiteCss, /white-space:nowrap/, 'desktop navigation labels must not wrap onto multiple lines');

assert.match(motionSuiteCss, /background:linear-gradient\\(180deg,#081321 0%,#09182b 48%,#07111f 100%\\)/, 'motion section must match the existing Nexora navy palette');

assert.match(motionSuiteCss, /nx-layered-wave/, 'layered wave transition must be present');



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

console.log('Nexora redesign source smoke passed: motion, reduced-motion, enquiry requirements, business details, SEO, legal pages and security config.');
