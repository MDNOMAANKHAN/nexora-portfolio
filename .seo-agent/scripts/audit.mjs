import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const profile = JSON.parse(await fs.readFile(path.join(here, "..", "site-profile.json"), "utf8"));
const maxPages = Math.max(1, Math.min(100, Number(process.env.SEO_MAX_PAGES || 50)));
const reportDir = process.env.SEO_REPORT_DIR || "seo-agent-reports";
const origin = new URL(profile.baseUrl).origin;

function decodeXml(value) {
  return value.replaceAll("&amp;", "&").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&apos;", "'");
}
function locs(xml) {
  return [...xml.matchAll(/<loc>\s*([\s\S]*?)\s*<\/loc>/gi)].map(m => decodeXml(m[1].trim()));
}
async function get(url) {
  const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(15000), headers: { "user-agent": "SEO-Agent-Pack-Adapted/1.0 (+read-only technical audit)" } });
  return response;
}
async function sitemapUrls(url, depth = 0) {
  if (depth > 2) throw new Error("Sitemap nesting exceeds the safety limit.");
  const response = await get(url);
  if (!response.ok) throw new Error(`Sitemap request failed: HTTP ${response.status} at ${url}`);
  const xml = await response.text();
  const entries = locs(xml);
  if (/<sitemapindex\b/i.test(xml)) {
    const nested = entries.filter(item => new URL(item).origin === origin);
    const groups = await Promise.all(nested.map(item => sitemapUrls(item, depth + 1)));
    return groups.flat();
  }
  return entries.filter(item => {
    try { return new URL(item).origin === origin; } catch { return false; }
  });
}
function cleanText(html) {
  return html.replace(/<!--[\s\S]*?-->/g, " ").replace(/<(script|style|noscript|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/&amp;/gi, "&").replace(/&#\d+;/g, " ").replace(/\s+/g, " ").trim();
}
function attr(tag, name) {
  const match = tag.match(new RegExp("\\b" + name + "\\s*=\\s*[\"']([^\"']*)[\"']", "i"));
  return match ? match[1].trim() : "";
}
function inspect(html, finalUrl, status, headers) {
  const title = (html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "").replace(/<[^>]+>/g, "").trim();
  const descriptionTag = html.match(/<meta\b[^>]*name\s*=\s*["']description["'][^>]*>/i)?.[0] || "";
  const robotsTag = html.match(/<meta\b[^>]*name\s*=\s*["']robots["'][^>]*>/i)?.[0] || "";
  const canonicalTag = html.match(/<link\b[^>]*rel\s*=\s*["'][^"']*canonical[^"']*["'][^>]*>/i)?.[0] || "";
  const description = attr(descriptionTag, "content");
  const robots = (attr(robotsTag, "content") + " " + (headers.get("x-robots-tag") || "")).toLowerCase();
  const canonical = attr(canonicalTag, "href");
  const h1Count = [...html.matchAll(/<h1\b/gi)].length;
  const text = cleanText(html);
  const wordCount = text ? text.split(/\s+/).length : 0;
  const imageTags = [...html.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]);
  const missingAlt = imageTags.filter(tag => !/\balt\s*=\s*["'][^"']*["']/i.test(tag)).length;
  let internalLinks = 0;
  for (const match of html.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["']/gi)) {
    try { if (new URL(match[1], finalUrl).hostname === new URL(origin).hostname) internalLinks++; } catch {}
  }
  return { url: finalUrl, status, title, titleLength: title.length, description, descriptionLength: description.length, canonical, robots, noindex: /\bnoindex\b/.test(robots), h1Count, wordCount, images: imageTags.length, imagesMissingAlt: missingAlt, internalLinks };
}
const sitemapEntries = await sitemapUrls(profile.sitemapUrl);
const uniqueUrls = [...new Set(sitemapEntries)].slice(0, maxPages);
const results = [];
let cursor = 0;
async function worker() {
  while (cursor < uniqueUrls.length) {
    const index = cursor++;
    const url = uniqueUrls[index];
    try {
      const response = await get(url);
      const finalUrl = response.url || url;
      if (new URL(finalUrl).origin !== origin) throw new Error("Redirect left the configured site origin; skipped.");
      const html = await response.text();
      results[index] = inspect(html, finalUrl, response.status, response.headers);
    } catch (error) {
      results[index] = { url, error: String(error?.message || error) };
    }
  }
}
await Promise.all(Array.from({ length: Math.min(5, uniqueUrls.length) }, worker));

const expectedNoindex = new Set(profile.expectedNoindexPaths || []);
const issues = [];
for (const page of results) {
  if (page.error) { issues.push({ severity: "error", url: page.url, issue: page.error }); continue; }
  const pathname = new URL(page.url).pathname;
  if (page.status >= 400) issues.push({ severity: "error", url: page.url, issue: `HTTP ${page.status}` });
  if (!page.title) issues.push({ severity: "warning", url: page.url, issue: "Missing title" });
  if (!page.description) issues.push({ severity: "warning", url: page.url, issue: "Missing meta description" });
  if (!page.canonical) issues.push({ severity: "warning", url: page.url, issue: "Missing canonical" });
  if (page.h1Count !== 1) issues.push({ severity: "warning", url: page.url, issue: `Expected one H1; found ${page.h1Count}` });
  if (page.imagesMissingAlt) issues.push({ severity: "warning", url: page.url, issue: `${page.imagesMissingAlt} images missing alt attributes` });
  if (page.noindex && !expectedNoindex.has(pathname)) issues.push({ severity: "warning", url: page.url, issue: "Unexpected noindex directive on a sitemap URL" });
  if (!page.noindex && expectedNoindex.has(pathname)) issues.push({ severity: "warning", url: page.url, issue: "Expected noindex policy is not present; verify manually before changing it" });
}
const report = {
  site: profile.name, baseUrl: profile.baseUrl, generatedAt: new Date().toISOString(),
  sitemapUrl: profile.sitemapUrl, sitemapUrlCount: sitemapEntries.length,
  pagesChecked: results.length, maxPages, issues, pages: results,
  guardrails: ["Read-only public crawl; no site mutations.", "No content is published or committed.", "Sitemap URLs are restricted to the configured origin.", "Expected noindex paths are treated as intentional policy, not defects."]
};
await fs.mkdir(reportDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const jsonPath = path.join(reportDir, `seo-audit-${stamp}.json`);
const mdPath = path.join(reportDir, `seo-audit-${stamp}.md`);
await fs.writeFile(jsonPath, JSON.stringify(report, null, 2) + "\n");
const lines = [
  `# Weekly SEO technical audit — ${profile.name}`, "",
  `- Generated: ${report.generatedAt}`,
  `- Sitemap URLs discovered: ${sitemapEntries.length}`,
  `- Pages checked: ${results.length}`,
  `- Errors: ${issues.filter(x => x.severity === "error").length}`,
  `- Warnings: ${issues.filter(x => x.severity === "warning").length}`, "",
  "## Findings",
  ...(issues.length ? issues.map(x => `- [${x.severity.toUpperCase()}] ${x.url}: ${x.issue}`) : ["- No issues detected by these checks. This is not a complete SEO or ranking assessment."]),
  "", "## Guardrails", ...report.guardrails.map(x => `- ${x}`), "",
  "This report checks only the sampled sitemap URLs. It does not measure rankings, backlinks, Core Web Vitals, structured-data validity, or AI-answer citations."
];
await fs.writeFile(mdPath, lines.join("\n") + "\n");
console.log(JSON.stringify({ site: profile.name, pagesChecked: results.length, issues: issues.length, markdownReport: mdPath, jsonReport: jsonPath }, null, 2));
if (!results.length) process.exitCode = 1;
