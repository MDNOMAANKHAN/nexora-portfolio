import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(process.cwd());
const htmlPaths = [
  ...readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => entry.name),
  ...readdirSync(join(root, 'brand'), { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => join('brand', entry.name)),
  ...readdirSync(join(root, 'research'), { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => join('research', entry.name)),
];

const documents = new Map();
for (const relativePath of htmlPaths) {
  documents.set(relativePath, readFileSync(join(root, relativePath), 'utf8'));
}

const failures = [];
const report = [];
const fail = (file, message) => failures.push(`${file}: ${message}`);

for (const [file, html] of documents) {
  const titles = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  const canonicals = [...html.matchAll(/<link\b(?=[^>]*\brel=["']canonical["'])(?=[^>]*\bhref=["']([^"']+)["'])[^>]*>/gi)];

  if (titles.length !== 1 || !titles[0][1].trim()) fail(file, 'expected exactly one non-empty title');
  if (canonicals.length !== 1) fail(file, 'expected exactly one canonical URL');

  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/gi)].map((match) => match[1]);
  const duplicates = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  if (duplicates.length) fail(file, 'duplicate HTML id(s): ' + duplicates.join(', '));

  for (const [index, match] of [...html.matchAll(/<script\b(?=[^>]*\btype=["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script>/gi)].entries()) {
    try {
      JSON.parse(match[1]);
    } catch (error) {
      fail(file, `JSON-LD block ${index + 1} is invalid JSON: ${error.message}`);
    }
  }

  for (const match of html.matchAll(/<a\b([^>]*\btarget=["']_blank["'][^>]*)>/gi)) {
    if (!/\brel=["'][^"']*\bnoopener\b/i.test(match[1])) {
      fail(file, 'target="_blank" link is missing rel="noopener"');
    }
  }

  const publicBase = file.startsWith('research/') ? 'https://nexoratechnologies.website/research/' : 'https://nexoratechnologies.website/';
  for (const match of html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)) {
    const value = match[1].trim();
    if (!value || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) continue;

    let target;
    try {
      target = new URL(value, publicBase);
    } catch {
      fail(file, 'invalid local URL: ' + value);
      continue;
    }
    if (target.origin !== 'https://nexoratechnologies.website') continue;

    let targetPath = decodeURIComponent(target.pathname).replace(/^\/+/, '');
    if (!targetPath) targetPath = 'index.html';
    else if (targetPath.endsWith('/')) targetPath += 'index.html';
    else if (!/\.[a-z0-9]+$/i.test(targetPath)) {
      const cleanUrlCandidates = [targetPath + '.html', join(targetPath, 'index.html')];
      const match = cleanUrlCandidates.find((candidate) => existsSync(join(root, candidate)));
      targetPath = match ?? cleanUrlCandidates[0];
    }

    const diskPath = join(root, targetPath);
    if (!existsSync(diskPath)) {
      fail(file, `local link or asset does not exist: ${value} (expected ${targetPath})`);
      continue;
    }

    if (target.hash) {
      const targetHtml = documents.get(targetPath) ?? (targetPath.endsWith('.html') ? readFileSync(diskPath, 'utf8') : '');
      if (targetHtml) {
        const fragment = decodeURIComponent(target.hash.slice(1));
        const doubleQuotedId = 'id="' + fragment + '"';
        const singleQuotedId = "id='" + fragment + "'";
        if (!targetHtml.includes(doubleQuotedId) && !targetHtml.includes(singleQuotedId)) {
          fail(file, `fragment target does not exist: ${value}`);
        }
      }
    }
  }

  report.push(`${file}: title, canonical, IDs, JSON-LD and link checks complete`);
}


const identity = 'Nexora Technologies is a founder-led digital solutions business based in Hyderabad, Telangana, India. It plans and develops business websites and custom web applications for small and local businesses in Hyderabad and clients across India.';
const brandProfile = JSON.parse(readFileSync(join(root, 'brand-profile.json'), 'utf8'));
if (brandProfile.name !== 'Nexora Technologies') fail('brand-profile.json', 'brand name must be canonical');
if (brandProfile.description !== identity) fail('brand-profile.json', 'canonical brand description mismatch');
if (brandProfile.url !== 'https://nexoratechnologies.website/') fail('brand-profile.json', 'official domain mismatch');
if (brandProfile.email !== 'contact@nexoratechnologies.website' || brandProfile.telephone !== '+91-73308-04540') fail('brand-profile.json', 'public contact details mismatch');
if (!documents.get('brand/index.html')?.includes(identity)) fail('brand/index.html', 'canonical brand description missing');
if (!documents.get('index.html')?.includes('href="/brand-profile.json"')) fail('index.html', 'structured brand profile is not discoverable from homepage');
for (const referenceFile of ['llms.txt', 'llms-full.txt']) {
  const reference = readFileSync(join(root, referenceFile), 'utf8');
  if (!reference.includes(identity)) fail(referenceFile, 'canonical brand description missing');
  if (!reference.includes('https://nexoratechnologies.website/brand-profile.json')) fail(referenceFile, 'structured brand profile link missing');
}
const homepage = documents.get('index.html') || '';
if (!homepage.includes('Discuss your project')) fail('index.html', 'primary project CTA missing');
if (!homepage.includes('Continue to WhatsApp')) fail('index.html', 'clear enquiry submission CTA missing');
const formStart = homepage.indexOf('<form class="inquiry-form" id="project-inquiry"');
const enquiryForm = formStart >= 0 ? homepage.slice(formStart, homepage.indexOf('>', formStart) + 1) : '';
if (!enquiryForm.includes('method="post"')) fail('index.html', 'enquiry form must use POST so personal details are not placed in URL query strings');

const openSourceSpotlight = homepage.slice(homepage.indexOf('<section class="open-source section-wrap"'));
if (!openSourceSpotlight.includes('Video ShotCraft')) fail('index.html', 'Video ShotCraft spotlight is missing');
if (!openSourceSpotlight.includes('https://github.com/MDNOMAANKHAN/video-shotcraft')) fail('index.html', 'Video ShotCraft fork link is missing');
if (!openSourceSpotlight.includes('https://github.com/Vincentwei1021/video-shotcraft')) fail('index.html', 'original project attribution link is missing');
if (!openSourceSpotlight.includes('unchanged fork of the upstream project')) fail('index.html', 'fork status must remain transparent');
const customApp = documents.get('custom-web-application-development.html') || '';const customApp = documents.get('custom-web-application-development.html') || '';
const detailTokens = [...customApp.matchAll(/<\/?details\b[^>]*>/gi)].map((match) => match[0]);
let detailsDepth = 0;
let maximumDetailsDepth = 0;
for (const token of detailTokens) {
  if (token.startsWith('</')) detailsDepth--;
  else { detailsDepth++; maximumDetailsDepth = Math.max(maximumDetailsDepth, detailsDepth); }
}
if (detailsDepth !== 0 || maximumDetailsDepth > 1) fail('custom-web-application-development.html', 'FAQ details elements must be balanced and not nested');
const customJsonLd = customApp.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
const customGraph = customJsonLd ? JSON.parse(customJsonLd[1]) : {};
const customFaq = (customGraph['@graph'] || []).find((item) => item['@type'] === 'FAQPage');
if (customFaq && customFaq.mainEntity.length !== (customApp.match(/<details\b/g) || []).length) fail('custom-web-application-development.html', 'visible FAQ count must match FAQPage structured data');

for (const line of report) console.log('PASS ' + line);
if (failures.length) {
  for (const failure of failures) console.error('FAIL ' + failure);
  process.exitCode = 1;
} else {
  console.log(`PASS Nexora HTML quality checks completed for ${documents.size} pages.`);
}
