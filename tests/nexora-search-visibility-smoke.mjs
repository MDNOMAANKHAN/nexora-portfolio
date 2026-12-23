import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(process.cwd());
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const servicePages = [
  ['Business website development', 'website-development-hyderabad.html'],
  ['Landing page design', 'landing-page-design-hyderabad.html'],
  ['Custom software development', 'custom-software-development-hyderabad.html'],
  ['Web application development', 'custom-web-application-development.html'],
  ['Business automation', 'business-automation-hyderabad.html'],
  ['SEO services', 'seo-services-hyderabad.html'],
  ['Website maintenance and support', 'website-maintenance-support-hyderabad.html'],
  ['AI development and automation', 'ai-development-automation-hyderabad.html'],
  ['E-commerce website development', 'ecommerce-website-development-hyderabad.html'],
  ['UI/UX design', 'ui-ux-design-hyderabad.html'],
];

const failures = [];
const check = (condition, message) => {
  if (!condition) failures.push(message);
};

const homepage = read('index.html');
const homepageJsonLd = homepage.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
check(Boolean(homepageJsonLd), 'homepage JSON-LD block is present');
const homeGraph = homepageJsonLd ? JSON.parse(homepageJsonLd[1])['@graph'] : [];
const organization = homeGraph.find((item) => item['@type'] === 'Organization');
const organizationKnowledge = organization?.knowsAbout ?? [];
for (const [name] of servicePages) {
  check(organizationKnowledge.some((item) => item.toLowerCase().includes(name.toLowerCase().replace(' in Hyderabad', ''))),
    `homepage Organization knowsAbout includes ${name}`);
}

check(homepage.includes('href="/services"'), 'homepage links to the full services catalogue');

const services = read('services.html');
const servicesJsonLd = services.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
check(Boolean(servicesJsonLd), 'services collection JSON-LD block is present');
const servicesGraph = servicesJsonLd ? JSON.parse(servicesJsonLd[1])['@graph'] : [];
const collection = servicesGraph.find((item) => item['@type'] === 'CollectionPage');
const listedUrls = collection?.mainEntity?.itemListElement?.map((item) => item.item) ?? [];
check(listedUrls.length === servicePages.length, 'services structured-data list contains all ten service URLs');
for (const [name, file] of servicePages) {
  const path = file.replace(/\.html$/, '');
  const url = `https://nexoratechnologies.website/${path}`;
  check(listedUrls.includes(url), `services structured-data list includes ${name}`);
  check(services.includes(`href="/${path}"`), `visible services hub links to ${name}`);
}

const seenTitles = new Set();
const seenCanonicals = new Set();
for (const [, file] of servicePages) {
  check(existsSync(resolve(root, file)), `service page exists: ${file}`);
  const html = read(file);
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  const description = html.match(/<meta name="description" content="([^"]+)"/i)?.[1];
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
  const h1Count = [...html.matchAll(/<h1\b/gi)].length;
  check(Boolean(title), `${file} has a title`);
  check(Boolean(description && description.length >= 70), `${file} has a useful meta description`);
  check(Boolean(canonical), `${file} has a canonical URL`);
  check(h1Count === 1, `${file} has exactly one H1`);
  if (title) {
    check(!seenTitles.has(title), `title is unique: ${file}`);
    seenTitles.add(title);
  }
  if (canonical) {
    check(!seenCanonicals.has(canonical), `canonical is unique: ${file}`);
    seenCanonicals.add(canonical);
  }
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    JSON.parse(match[1]);
  }
}

const seoPage = read('seo-services-hyderabad.html');
for (const layer of ['SEO — be discoverable', 'AEO — answer clearly', 'GEO — strengthen source value', 'AIO — clarify entities and facts', 'SXO — make the next step easy']) {
  check(seoPage.includes(layer), `SEO service page explains ${layer}`);
}
for (const topic of ['Keyword research', 'Search-intent mapping', 'title tags', 'meta descriptions', 'internal linking', 'Technical SEO', 'site audits', 'structured data', 'editorial link earning', 'Google Search Console', 'SEO reporting']) {
  check(seoPage.toLowerCase().includes(topic.toLowerCase()), `SEO service page covers ${topic}`);
}

const profile = JSON.parse(read('brand-profile.json'));
check(profile.name === 'Nexora Technologies', 'machine-readable brand name is canonical');
for (const [name] of servicePages) {
  check((profile.knowsAbout ?? []).some((item) => item.toLowerCase().includes(name.toLowerCase().replace(' in Hyderabad', ''))),
    `machine-readable brand profile covers ${name}`);
}

const concise = read('llms.txt');
const extended = read('llms-full.txt');
for (const [, file] of servicePages) {
  const path = file.replace(/\.html$/, '');
  const url = `https://nexoratechnologies.website/${path}`;
  check(concise.includes(url), `llms.txt references ${path}`);
  check(extended.includes(url), `llms-full.txt references ${path}`);
}

const serviceSitemap = read('services-sitemap.xml');
const sitemap = read('sitemap.xml') + serviceSitemap;
const robots = read('robots.txt');
check(robots.includes('Sitemap: https://nexoratechnologies.website/sitemap.xml'), 'robots.txt declares the primary sitemap');
for (const [, file] of servicePages) {
  const url = `https://nexoratechnologies.website/${file.replace(/\.html$/, '')}`;
  check(sitemap.includes(`<loc>${url}</loc>`), `XML sitemap includes ${file}`);
  check(serviceSitemap.includes(`<loc>${url}</loc>`), `services sitemap includes ${file}`);
}

if (failures.length) {
  for (const failure of failures) console.error(`FAIL ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`PASS Nexora search visibility checks: ten service URLs, metadata, H1s, structured data, entity facts, AI-readable references and sitemaps.`);
}
