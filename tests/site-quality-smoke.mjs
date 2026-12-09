import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(process.cwd());
const htmlPaths = [
  ...readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => entry.name),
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

for (const line of report) console.log('PASS ' + line);
if (failures.length) {
  for (const failure of failures) console.error('FAIL ' + failure);
  process.exitCode = 1;
} else {
  console.log(`PASS Nexora HTML quality checks completed for ${documents.size} pages.`);
}
