import { clean, escapeHtml, json, normalizeDocument } from "./studio.js";

function renderSection(section) {
  const sectionId = escapeHtml(section.id || "");
  const heading = section.heading ? "<h2>" + escapeHtml(section.heading) + "</h2>" : "";
  const eyebrow = section.eyebrow ? "<p class='eyebrow'>" + escapeHtml(section.eyebrow) + "</p>" : "";
  const body = section.body ? "<p>" + escapeHtml(section.body) + "</p>" : "";
  const image = section.imageAssetId
    ? "<img class='site-image' src='/media/" + escapeHtml(section.imageAssetId) + "' alt='" + escapeHtml(section.heading || "Business image") + "' loading='lazy'>" : "";
  const items = section.items?.length
    ? "<div class='items'>" + section.items.map((item) => "<article>" + escapeHtml(item) + "</article>").join("") + "</div>" : "";
  const href = clean(section.ctaHref, 240);
  const cta = section.ctaLabel && href
    ? "<a class='button' href='" + escapeHtml(href) + "'>" + escapeHtml(section.ctaLabel) + "</a>" : "";
  return "<section id='" + sectionId + "' class='section type-" + escapeHtml(section.type) + "'>" + image + eyebrow + heading + body + items + cta + "</section>";
}

export async function renderPublishedSite(env, slugInput, pageParts = []) {
  if (!env.STUDIO_DB) return json({ error: "Published sites are not configured in this environment." }, 503);
  const slug = clean(slugInput, 80).toLowerCase();
  if (!/^[a-z0-9-]{2,70}$/.test(slug)) return new Response("Not found", { status: 404 });
  const project = await env.STUDIO_DB.prepare(
    "SELECT name, business_name, site_document_json FROM studio_projects WHERE requested_slug = ? AND status = 'published' AND payment_status = 'verified' LIMIT 1"
  ).bind(slug).first();
  if (!project) return new Response("This website is not published.", { status: 404 });
  let document;
  try { document = normalizeDocument(JSON.parse(project.site_document_json)); }
  catch { return new Response("This published website is temporarily unavailable.", { status: 500 }); }
  const requestedPath = Array.isArray(pageParts) ? pageParts.join("/") : clean(pageParts, 200);
  const page = document.pages.find((item) => (item.path || "/").replace(/^\/+|\/+$/g, "") === requestedPath.replace(/^\/+|\/+$/g, "")) || (requestedPath ? null : document.pages[0]);
  if (!page) return new Response("Page not found.", { status: 404 });
  const title = escapeHtml(page.title + " | " + (document.meta.title || project.business_name || project.name));
  const description = escapeHtml(document.meta.description || "");
  const basePath = "/sites/" + slug;
  const nav = document.pages.map((item, index) => {
    const pagePath = (item.path || (index === 0 ? "/" : "/" + item.id)).replace(/^\/+|\/+$/g, "");
    const href = basePath + (pagePath ? "/" + pagePath : "");
    return "<a href='" + escapeHtml(href) + "'>" + escapeHtml(item.title) + "</a>";
  }).join("");
  const sections = (page.sections || []).map(renderSection).join("");
  const theme = document.theme;
  const css = ":root{--primary:" + theme.primary + ";--accent:" + theme.accent + ";--bg:" + theme.background + ";--ink:" + theme.text + "}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:Inter,system-ui,sans-serif;line-height:1.65}header{padding:18px max(6vw,20px);border-bottom:1px solid #0001;display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;font-weight:700}header nav{display:flex;gap:16px;flex-wrap:wrap}header nav a{font-size:13px;color:var(--primary);text-decoration:none}main{max-width:1080px;margin:auto;padding:30px 22px 90px}.site-image{display:block;width:100%;max-height:460px;object-fit:cover;border-radius:16px;margin:0 0 20px}.section{padding:64px 38px;margin:18px 0;border-radius:22px;background:#fff;box-shadow:0 14px 50px #12203b0a}.type-hero{background:linear-gradient(135deg,var(--primary),#11376f);color:#fff;padding:90px 42px}.eyebrow{font-size:12px;letter-spacing:.16em;font-weight:700;color:var(--primary)}.type-hero .eyebrow{color:#a8ddff}h1,h2{line-height:1.12;letter-spacing:-.04em}h2{font-size:clamp(28px,4vw,48px);margin:10px 0 18px}.type-hero h2{font-size:clamp(36px,6vw,66px)}.section p{max-width:760px}.items{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-top:25px}.items article{padding:20px;border:1px solid #0001;border-radius:14px;background:#fff}.button{display:inline-block;margin-top:20px;padding:13px 20px;border-radius:999px;background:var(--accent);color:#071323;font-weight:800;text-decoration:none}.site-footer{text-align:center;padding:28px;color:#667085;font-size:13px}@media(max-width:640px){header{align-items:flex-start}header nav{gap:10px}.section{padding:34px 22px}.type-hero{padding:58px 25px}}";
  const html = "<!doctype html><html lang='en'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><meta name='description' content='" + description + "'><meta name='robots' content='index,follow'><title>" + title + "</title><style>" + css + "</style></head><body><header><span>" + escapeHtml(project.business_name || project.name) + "</span><nav aria-label='Website pages'>" + nav + "</nav></header><main>" + sections + "</main><footer class='site-footer'>Created with Nexora Studio</footer></body></html>";
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=60, s-maxage=300",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; img-src https: data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
    }
  });
}
