import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const baseUrl = (process.env.BASE_URL || 'https://nexoratechnologies.website').replace(/\/$/, '');
const requireSecurityHeaders = process.env.REQUIRE_SECURITY_HEADERS === 'true';
const routes = [
  '/',
  '/custom-web-application-development.html',
  '/website-development-hyderabad.html',
  '/privacy-policy.html',
  '/terms-and-conditions.html',
];
const fontRoutes = new Set(['/', '/custom-web-application-development.html', '/website-development-hyderabad.html']);
const requiredHeaders = [
  'strict-transport-security',
  'content-security-policy',
  'x-content-type-options',
  'x-frame-options',
  'referrer-policy',
  'permissions-policy',
  'cross-origin-opener-policy',
  'access-control-allow-origin',
];

const browser = await chromium.launch({ headless: true });
const failures = [];
const report = [];
const addFailure = (message) => failures.push(message);

try {
  const context = await browser.newContext({ viewport: { width: 1365, height: 900 } });
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.__cspViolations = [];
    window.__lastOpenedUrl = '';
    window.addEventListener('securitypolicyviolation', (event) => {
      window.__cspViolations.push({ directive: event.violatedDirective, blockedURI: event.blockedURI });
    });
    window.open = (url) => {
      window.__lastOpenedUrl = String(url);
      return null;
    };
  });
  page.on('pageerror', (error) => addFailure(`Uncaught browser error: ${error.message}`));

  let homeHeaders;
  for (let attempt = 0; attempt < (requireSecurityHeaders ? 24 : 1); attempt += 1) {
    const response = await page.goto(baseUrl + '/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    assert(response, 'Homepage did not return an HTTP response');
    homeHeaders = response.headers();
    if (!requireSecurityHeaders || requiredHeaders.every((name) => name in homeHeaders)) break;
    await new Promise((resolve) => setTimeout(resolve, 15000));
  }

  if (requireSecurityHeaders) {
    for (const name of requiredHeaders) {
      if (!(name in homeHeaders)) addFailure(`Missing deployed security header: ${name}`);
    }
    const csp = homeHeaders['content-security-policy'] || '';
    for (const directive of ["default-src 'self'", "script-src 'self'", "object-src 'none'", "frame-ancestors 'none'", "img-src 'self' data:"]) {
      if (!csp.includes(directive)) addFailure(`CSP missing directive: ${directive}`);
    }
    if (csp.includes("img-src 'self' data: https:")) addFailure('CSP still permits images from every HTTPS origin');
    if (homeHeaders['access-control-allow-origin'] !== baseUrl) addFailure('Static resources must not advertise wildcard or unrelated CORS origins');
    if (!/max-age=\d+/.test(homeHeaders['strict-transport-security'] || '')) {
      addFailure('HSTS header is missing a max-age');
    }
    report.push('Production security response headers checked');
  } else {
    const fs = await import('node:fs/promises');
    const vercelConfig = JSON.parse(await fs.readFile('vercel.json', 'utf8'));
    const configured = new Map((vercelConfig.headers?.[0]?.headers || []).map((h) => [h.key.toLowerCase(), h.value]));
    for (const name of requiredHeaders) {
      if (!configured.has(name)) addFailure(`vercel.json does not configure ${name}`);
    }
    const pagesHeaders = await fs.readFile('_headers', 'utf8');
    for (const name of requiredHeaders) {
      if (!pagesHeaders.toLowerCase().includes(name + ':')) addFailure(`_headers does not configure ${name}`);
    }
    const cspHeader = configured.get('content-security-policy') || '';
    if (!cspHeader.includes("img-src 'self' data:")) addFailure('vercel.json CSP must restrict images to first-party and data URLs');
    if (cspHeader.includes("img-src 'self' data: https:")) addFailure('vercel.json CSP still allows arbitrary HTTPS image origins');
    if (configured.get('cross-origin-opener-policy') !== 'same-origin') addFailure('vercel.json must set COOP to same-origin');
    if (configured.get('access-control-allow-origin') !== baseUrl) addFailure('vercel.json must use exact-origin CORS instead of wildcard CORS');
    report.push('PR source security-header configuration checked (deployment pending)');
  }

  for (const route of routes) {
    const response = await page.goto(baseUrl + route, { waitUntil: 'networkidle', timeout: 45000 });
    if (!response || !response.ok()) {
      addFailure(`Page failed: ${route} (HTTP ${response?.status() ?? 'no response'})`);
      continue;
    }
    const browserAudit = await page.evaluate(async (checkFonts) => {
      let loadedFonts = null;
      if (checkFonts) {
        const [dmSansFaces, spaceGroteskFaces] = await Promise.all([
          document.fonts.load('400 16px "DM Sans"'),
          document.fonts.load('700 32px "Space Grotesk"'),
        ]);
        await document.fonts.ready;
        loadedFonts = {
          dmSans: dmSansFaces.length > 0 && dmSansFaces.every((face) => face.status === 'loaded'),
          spaceGrotesk: spaceGroteskFaces.length > 0 && spaceGroteskFaces.every((face) => face.status === 'loaded'),
        };
      }
      const mixedContent = [...document.querySelectorAll('[src], [href]')]
        .map((element) => element.getAttribute('src') || element.getAttribute('href'))
        .filter((value) => value && value.startsWith('http://'));
      const unsafeBlankLinks = [...document.querySelectorAll('a[target="_blank"]')]
        .filter((anchor) => !/\bnoopener\b/.test(anchor.rel));
      return {
        dmSans: checkFonts ? loadedFonts.dmSans : null,
        spaceGrotesk: checkFonts ? loadedFonts.spaceGrotesk : null,
        bodyFont: checkFonts ? getComputedStyle(document.body).fontFamily : null,
        displayFont: checkFonts ? getComputedStyle(document.querySelector('h1, .brand-copy strong') || document.body).fontFamily : null,
        // Cloudflare Pages injects this optional analytics beacon outside the site source.
      // The site's strict CSP correctly blocks it; don't treat that platform injection as an app CSP regression.
      cspViolations: (window.__cspViolations || []).filter((violation) =>
        !(violation.blockedURI || '').startsWith('https://static.cloudflareinsights.com/beacon.min.js')
      ),
        mixedContent,
        unsafeBlankLinks: unsafeBlankLinks.map((anchor) => anchor.href),
      };
    }, fontRoutes.has(route));

    if (fontRoutes.has(route) && (!browserAudit.dmSans || !browserAudit.spaceGrotesk || !browserAudit.bodyFont.includes('DM Sans') || !browserAudit.displayFont.includes('Space Grotesk'))) {
      addFailure(`Google Fonts did not finish loading on ${route}: ${JSON.stringify(browserAudit)}`);
    }
    if (browserAudit.cspViolations.length) addFailure(`CSP violations on ${route}: ${JSON.stringify(browserAudit.cspViolations)}`);
    if (browserAudit.mixedContent.length) addFailure(`HTTP mixed-content references on ${route}: ${JSON.stringify(browserAudit.mixedContent)}`);
    if (browserAudit.unsafeBlankLinks.length) addFailure(`External target=_blank links missing noopener on ${route}: ${JSON.stringify(browserAudit.unsafeBlankLinks)}`);
    report.push(`HTTP ${response.status()} ${route} · DOM security checks passed${fontRoutes.has(route) ? ' · Google Fonts loaded' : ' · site uses local/system fonts'}`);
  }

  // Mobile navigation: opens, exposes its expanded state, and closes after a link is selected.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(baseUrl + '/', { waitUntil: 'networkidle' });
  const menu = page.locator('.menu-toggle');
  await menu.click();
  assert.equal(await menu.getAttribute('aria-expanded'), 'true', 'Mobile menu did not open');
  assert(await page.locator('.nav.open').count(), 'Mobile navigation panel did not open');
  await page.locator('.nav a[href="#services"]').click();
  assert.equal(await menu.getAttribute('aria-expanded'), 'false', 'Mobile menu did not close after navigation');
  report.push('Mobile navigation opens and closes correctly');

  // Submit a harmless test enquiry. window.open is intercepted; no WhatsApp message is sent.
  await page.locator('#inquiry-name').fill('Browser Test');
  await page.locator('#inquiry-business').fill('Nexora QA');
  await page.locator('#inquiry-phone').fill('+91 98765 43210');
  await page.locator('#inquiry-type').selectOption({ label: 'Business website' });
  await page.locator('input[name="privacyConsent"]').check();
  await page.locator('#project-inquiry button[type="submit"]').click();
  const whatsappUrl = await page.evaluate(() => window.__lastOpenedUrl);
  assert(whatsappUrl.startsWith('https://wa.me/917330804540?text='), 'Enquiry did not prepare the expected WhatsApp draft');
  const message = decodeURIComponent(whatsappUrl.split('?text=')[1] || '');
  for (const expected of ['Browser Test', 'Nexora QA', '+91 98765 43210', 'Business website']) {
    assert(message.includes(expected), `WhatsApp draft missing field: ${expected}`);
  }
  report.push('WhatsApp enquiry draft contains required fields (send action intercepted; nothing sent)');

  // Return a hostile-looking AI response and verify it is rendered as text, not HTML.
  const xssPayload = '<img src=x onerror="window.__xssExecuted = true">';
  await page.route('**/api/chat', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ reply: xssPayload, lead: {}, readyForSubmission: false })
  }));
  await page.locator('.nx-chat-launcher').click({ force: true });
  await page.locator('.nx-chat-compose textarea').fill(xssPayload);
  await page.locator('.nx-chat-send').click();
  await page.waitForFunction((expected) =>
    document.querySelector('.nx-chat-messages')?.textContent.includes(expected), xssPayload);
  assert.equal(await page.locator('.nx-chat-messages img').count(), 0, 'Untrusted chatbot content must not create HTML elements');
  assert.equal(await page.evaluate(() => Boolean(window.__xssExecuted)), false, 'Chatbot content must not execute event handlers');
  report.push('Chatbot renders untrusted messages as text; XSS regression payload was not interpreted');

  const cspViolations = await page.evaluate(() => (window.__cspViolations || []).filter((violation) =>
    !(violation.blockedURI || '').startsWith('https://static.cloudflareinsights.com/beacon.min.js')
  ));
  if (cspViolations.length) addFailure(`CSP violations on homepage interaction: ${JSON.stringify(cspViolations)}`);

  console.log('NEXORA BROWSER SECURITY REPORT');
  for (const item of report) console.log(`PASS  ${item}`);
  if (failures.length) {
    for (const failure of failures) console.error(`FAIL  ${failure}`);
    process.exitCode = 1;
  } else {
    console.log('PASS  No captured uncaught JavaScript errors or CSP violations');
  }
} finally {
  await browser.close();
}
