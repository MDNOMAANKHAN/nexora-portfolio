const textEncoder = new TextEncoder();
let cachedJwks = null;
let cachedJwksUntil = 0;

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      ...headers
    }
  });
}

export function clean(value, max = 500) {
  return typeof value === "string"
    ? value.trim().replace(/[\u0000-\u001f\u007f]/g, "").slice(0, max)
    : "";
}

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

export function slugify(value) {
  return clean(value, 90).toLowerCase()
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "my-business";
}

export async function readJson(request, maxBytes = 180000) {
  const declared = Number(request.headers.get("Content-Length") || 0);
  if (declared > maxBytes) throw new Error("Request is too large.");
  const raw = await request.text();
  if (textEncoder.encode(raw).byteLength > maxBytes) throw new Error("Request is too large.");
  return JSON.parse(raw || "{}");
}

function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function decodePart(value) {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(value)));
}

function accessIssuer(env) {
  const configured = clean(env.STUDIO_ACCESS_TEAM_DOMAIN, 255);
  if (!configured) return "";
  const value = configured.startsWith("https://") ? configured : "https://" + configured;
  return value.replace(/\/+$/, "");
}

async function getAccessKeys(issuer) {
  if (cachedJwks && Date.now() < cachedJwksUntil) return cachedJwks;
  const response = await fetch(issuer + "/cdn-cgi/access/certs", {
    headers: { "Accept": "application/json" },
    cf: { cacheTtl: 300, cacheEverything: true }
  });
  if (!response.ok) throw new Error("Cloudflare Access signing keys are unavailable.");
  const payload = await response.json();
  if (!Array.isArray(payload.keys) || !payload.keys.length) throw new Error("Cloudflare Access returned no signing keys.");
  cachedJwks = payload.keys;
  cachedJwksUntil = Date.now() + 5 * 60 * 1000;
  return cachedJwks;
}

async function verifyAccessToken(request, env) {
  const token = request.headers.get("Cf-Access-Jwt-Assertion") || "";
  const issuer = accessIssuer(env);
  const audiences = clean(env.STUDIO_ACCESS_AUD, 2000).split(",").map((value) => value.trim()).filter(Boolean);
  if (!token || !issuer || !audiences.length) {
    throw new Error("Studio sign-in is not configured. Enable Cloudflare Access and set the Studio Access team domain and application audience.");
  }
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Your Studio sign-in token is invalid.");
  const header = decodePart(parts[0]);
  const claims = decodePart(parts[1]);
  if (header.alg !== "RS256" || !header.kid) throw new Error("Unsupported Studio sign-in token.");
  const expectedIssuer = issuer;
  if (claims.iss !== expectedIssuer) throw new Error("Studio sign-in issuer mismatch.");
  const claimAudiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!claimAudiences.some((value) => audiences.includes(value))) throw new Error("Studio sign-in audience mismatch.");
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(claims.exp) || claims.exp <= now || (claims.iat && claims.iat > now + 60)) {
    throw new Error("Your Studio sign-in has expired. Sign in again.");
  }
  const email = clean(claims.email, 254).toLowerCase();
  const subject = clean(claims.sub, 500);
  if (!subject || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Cloudflare Access did not provide a verified email identity.");
  }
  const keys = await getAccessKeys(issuer);
  const jwk = keys.find((key) => key.kid === header.kid);
  if (!jwk) {
    cachedJwks = null;
    cachedJwksUntil = 0;
    throw new Error("Studio sign-in key has rotated. Sign in again.");
  }
  const publicKey = await crypto.subtle.importKey(
    "jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]
  );
  const signatureValid = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5", publicKey, decodeBase64Url(parts[2]), textEncoder.encode(parts[0] + "." + parts[1])
  );
  if (!signatureValid) throw new Error("Studio sign-in token could not be verified.");
  return {
    id: "cloudflare-access:" + subject,
    email,
    displayName: clean(claims.name || claims.email.split("@")[0], 120),
    issuer
  };
}

function emailList(value) {
  return clean(value, 4000).split(",").map((item) => item.trim().toLowerCase()).filter(Boolean);
}

function configuredRole(email, env) {
  if (emailList(env.STUDIO_OWNER_EMAILS).includes(email)) return "owner";
  if (emailList(env.STUDIO_REVIEWER_EMAILS).includes(email)) return "reviewer";
  if (emailList(env.STUDIO_STAFF_EMAILS).includes(email)) return "staff";
  return "customer";
}

export async function authenticate(request, env) {
  if (!env.STUDIO_DB) throw new Error("Studio Preview database is not connected. Add the STUDIO_DB binding in Cloudflare Pages.");
  const identity = await verifyAccessToken(request, env);
  const desiredRole = configuredRole(identity.email, env);
  const now = new Date().toISOString();
  let user = await env.STUDIO_DB.prepare(
    "SELECT id, email, display_name, role, status FROM studio_users WHERE id = ?"
  ).bind(identity.id).first();

  if (!user) {
    const existingEmail = await env.STUDIO_DB.prepare(
      "SELECT id, email FROM studio_users WHERE email = ? COLLATE NOCASE"
    ).bind(identity.email).first();
    if (existingEmail && existingEmail.id !== identity.id) {
      throw new Error("This email is already linked to another sign-in identity. Contact Nexora support.");
    }
    await env.STUDIO_DB.prepare(
      "INSERT INTO studio_users (id, email, display_name, role, identity_provider, status, created_at, updated_at) VALUES (?, ?, ?, ?, 'cloudflare-access', 'active', ?, ?)"
    ).bind(identity.id, identity.email, identity.displayName, desiredRole, now, now).run();
    user = { id: identity.id, email: identity.email, display_name: identity.displayName, role: desiredRole, status: "active" };
  } else {
    if (user.email.toLowerCase() !== identity.email) throw new Error("The sign-in email no longer matches your Studio account.");
    if (user.status !== "active") throw new Error("Your Nexora Studio account is suspended. Contact Nexora support.");
    if (user.role === "customer" && desiredRole !== "customer") {
      await env.STUDIO_DB.prepare("UPDATE studio_users SET role = ?, updated_at = ? WHERE id = ?")
        .bind(desiredRole, now, identity.id).run();
      user.role = desiredRole;
    }
    if (identity.displayName && identity.displayName !== user.display_name) {
      await env.STUDIO_DB.prepare("UPDATE studio_users SET display_name = ?, updated_at = ? WHERE id = ?")
        .bind(identity.displayName, now, identity.id).run();
      user.display_name = identity.displayName;
    }
  }
  return user;
}

export function isStaff(user) {
  return ["staff", "reviewer", "owner"].includes(user?.role);
}

export function requireRole(user, roles) {
  return Array.isArray(roles) && roles.includes(user?.role);
}

const DYNAMIC_FEATURE_LABELS = {
  "online-orders": "Online ordering or shopping cart",
  "booking-system": "Online booking or appointments",
  "customer-accounts": "Customer sign-in and accounts",
  "online-payments": "Online payment or checkout",
  "admin-dashboard": "Staff or admin dashboard",
  inventory: "Inventory or stock management",
  delivery: "Delivery or order tracking",
  workflow: "Custom business workflow"
};

export function scanWebsiteScope(input = {}) {
  const source = input && typeof input === "object" ? input : {};
  const features = Array.isArray(source.features)
    ? [...new Set(source.features.map((value) => clean(value, 50)).filter(Boolean))].slice(0, 12)
    : [];
  const description = clean(source.description, 1800);
  const services = clean(source.services, 1000);
  const goal = clean(source.goal, 60).toLowerCase();
  const combined = [description, services, goal, ...features].join(" ").toLowerCase();
  const reasons = features
    .filter((feature) => DYNAMIC_FEATURE_LABELS[feature])
    .map((feature) => DYNAMIC_FEATURE_LABELS[feature]);
  const keywordRules = [
    [/\b(order|ordering|orders|checkout|shopping cart|add to cart|e-?commerce)\b/i, "Online ordering or shopping cart"],
    [/\b(book|booking|appointment|appointments|reservation|reservations|schedule|scheduling)\b/i, "Online booking or appointments"],
    [/\b(customer login|customer account|user account|sign.?in|portal)\b/i, "Customer sign-in or portal"],
    [/\b(payment|payments|online payment|payment gateway|pay online|checkout payment|checkout)\b/i, "Online payments"],
    [/\b(admin dashboard|management dashboard|manage orders|staff dashboard|inventory|stock management)\b/i, "Business management dashboard"]
  ];
  for (const [pattern, label] of keywordRules) {
    if (pattern.test(combined) && !reasons.includes(label)) reasons.push(label);
  }
  const dynamicGoals = new Set(["orders", "booking", "payments", "management", "application"]);
  const isDynamic = reasons.length > 0 || dynamicGoals.has(goal);
  const packageType = isDynamic ? "dynamic" : "static";
  return {
    businessName: clean(source.businessName, 140),
    industry: clean(source.industry, 100),
    services,
    audience: clean(source.audience, 400),
    goal,
    description,
    features,
    contactPhone: clean(source.contactPhone, 24),
    contactConsent: source.contactConsent === true,
    timeframe: clean(source.timeframe, 100),
    packageType,
    packagePriceInr: isDynamic ? 20000 : 10000,
    scannerReasons: isDynamic ? reasons : [
      "Information-led pages and service or product presentation",
      "Responsive design with contact and WhatsApp enquiry actions"
    ]
  };
}

export function normalizeDocument(input) {
  const allowedTypes = new Set(["hero", "features", "about", "services", "gallery", "testimonials", "faq", "cta", "contact", "text"]);
  const source = input && typeof input === "object" ? input : {};
  const rawPages = Array.isArray(source.pages) ? source.pages.slice(0, 12) : [];
  const pages = rawPages.map((page, pageIndex) => {
    const rawSections = Array.isArray(page?.sections) ? page.sections.slice(0, 30) : [];
    return {
      id: clean(page?.id, 60) || "page-" + (pageIndex + 1),
      title: clean(page?.title, 80) || "Page " + (pageIndex + 1),
      path: pageIndex === 0 ? "/" : ("/" + slugify(page?.path || page?.title)),
      sections: rawSections.map((section, sectionIndex) => {
        const items = Array.isArray(section?.items) ? section.items.slice(0, 12).map((item) => clean(item, 180)).filter(Boolean) : [];
        const href = clean(section?.ctaHref, 240);
        const safeHref = /^(https:\/\/|mailto:|tel:|#|\/)/i.test(href) ? href : "";
        return {
          id: clean(section?.id, 60) || "section-" + (sectionIndex + 1),
          type: allowedTypes.has(section?.type) ? section.type : "text",
          eyebrow: clean(section?.eyebrow, 80),
          heading: clean(section?.heading, 160),
          body: clean(section?.body, 1400),
          ctaLabel: clean(section?.ctaLabel, 80),
          ctaHref: safeHref,
          imageAssetId: clean(section?.imageAssetId, 100),
          items
        };
      })
    };
  });
  if (!pages.length) throw new Error("Add at least one page before saving.");
  const theme = source.theme && typeof source.theme === "object" ? source.theme : {};
  const color = (value, fallback) => /^#[0-9a-fA-F]{6}$/.test(value || "") ? value : fallback;
  return {
    meta: {
      title: clean(source.meta?.title, 100) || "Welcome",
      description: clean(source.meta?.description, 220),
      language: "en"
    },
    theme: {
      primary: color(theme.primary, "#1769ff"),
      accent: color(theme.accent, "#18c6e9"),
      background: color(theme.background, "#f7f9fc"),
      text: color(theme.text, "#172033")
    },
    pages
  };
}

export function defaultDocument(businessName = "Your business", templateKey = "service") {
  const templates = {
    service: [
      { id: "services", type: "services", eyebrow: "WHAT WE DO", heading: "Services built around you", body: "Showcase the ways you help your customers.", ctaLabel: "", ctaHref: "", items: ["Service one", "Service two", "Service three"] },
      { id: "about", type: "about", eyebrow: "ABOUT", heading: "A business people can trust", body: "Share your story, experience and what makes your business different.", ctaLabel: "", ctaHref: "", items: [] },
      { id: "contact", type: "contact", eyebrow: "LET'S TALK", heading: "Ready to get started?", body: "Tell visitors how to contact your team.", ctaLabel: "Contact us", ctaHref: "#contact", items: [] }
    ],
    restaurant: [
      { id: "menu", type: "services", eyebrow: "OUR MENU", heading: "Something for every craving", body: "Show your signature dishes, drinks and customer favourites.", ctaLabel: "", ctaHref: "", items: ["Signature dish", "Fresh favourites", "Drinks and desserts"] },
      { id: "story", type: "about", eyebrow: "OUR STORY", heading: "Made with care, served with pride", body: "Introduce your kitchen, ingredients and what makes your food special.", ctaLabel: "", ctaHref: "", items: [] },
      { id: "visit", type: "contact", eyebrow: "FIND US", heading: "Plan your next visit", body: "Add your address, opening hours and reservation details.", ctaLabel: "Contact us", ctaHref: "#contact", items: [] }
    ],
    salon: [
      { id: "services", type: "services", eyebrow: "SALON SERVICES", heading: "A little time for yourself", body: "Introduce your treatments and signature services.", ctaLabel: "", ctaHref: "", items: ["Hair and styling", "Skin and beauty", "Bridal packages"] },
      { id: "gallery", type: "gallery", eyebrow: "OUR WORK", heading: "Looks made for you", body: "Add your own authentic work and portfolio images after the media library is enabled.", ctaLabel: "", ctaHref: "", items: [] },
      { id: "booking", type: "cta", eyebrow: "BOOK AN APPOINTMENT", heading: "Your next look starts here", body: "Explain how customers can contact you to request a booking.", ctaLabel: "Contact us", ctaHref: "#contact", items: [] },
      { id: "contact", type: "contact", eyebrow: "FIND YOUR SALON", heading: "We would love to see you", body: "Add your location, hours and booking contact details.", ctaLabel: "", ctaHref: "", items: [] }
    ],
    retail: [
      { id: "collection", type: "features", eyebrow: "EXPLORE", heading: "Discover the collection", body: "Show the products, collections or categories your customers can browse.", ctaLabel: "", ctaHref: "", items: ["Featured collection", "New arrivals", "Customer favourites"] },
      { id: "story", type: "about", eyebrow: "OUR BRAND", heading: "Thoughtfully chosen for you", body: "Explain what you sell, how you source it and what makes your brand different.", ctaLabel: "", ctaHref: "", items: [] },
      { id: "contact", type: "contact", eyebrow: "NEED HELP?", heading: "We are here to help", body: "Add your store location and customer support details.", ctaLabel: "Contact us", ctaHref: "#contact", items: [] }
    ],
    professional: [
      { id: "expertise", type: "services", eyebrow: "OUR EXPERTISE", heading: "Clear advice. Practical outcomes.", body: "Explain your areas of expertise and the problems you help clients solve.", ctaLabel: "", ctaHref: "", items: ["Consultation", "Specialist services", "Ongoing support"] },
      { id: "approach", type: "about", eyebrow: "OUR APPROACH", heading: "Professional support you can rely on", body: "Introduce your experience, working approach and service standards without making unverified claims.", ctaLabel: "", ctaHref: "", items: [] },
      { id: "contact", type: "contact", eyebrow: "GET IN TOUCH", heading: "Discuss your requirements", body: "Invite visitors to arrange an initial conversation.", ctaLabel: "Contact us", ctaHref: "#contact", items: [] }
    ]
  };
  const sections = templates[templateKey] || templates.service;
  return {
    meta: { title: businessName, description: "A clear, welcoming website for " + businessName + ".", language: "en" },
    theme: { primary: "#1769ff", accent: "#18c6e9", background: "#f7f9fc", text: "#172033" },
    pages: [{
      id: "home", title: "Home", path: "/", sections: [
        { id: "hero", type: "hero", eyebrow: "WELCOME", heading: "Welcome to " + businessName, body: "Tell visitors what you do, who you help and why they should choose you.", ctaLabel: "Get in touch", ctaHref: "#contact", items: [] },
        ...sections
      ]
    }]
  };
}

export async function recordEvent(db, projectId, userId, eventType, payload = {}) {
  await db.prepare(
    "INSERT INTO studio_events (id, project_id, actor_user_id, event_type, event_json, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(crypto.randomUUID(), projectId, userId || null, eventType, JSON.stringify(payload), new Date().toISOString()).run();
}

export async function saveVersion(db, project, user, label) {
  const id = crypto.randomUUID();
  const snapshot = {
    name: project.name,
    businessName: project.business_name,
    industry: project.industry,
    requestedSlug: project.requested_slug || "",
    siteDocument: JSON.parse(project.site_document_json || "{}"),
    theme: JSON.parse(project.theme_json || "{}"),
    selectedTemplateId: project.selected_template_id || "",
    websiteScope: JSON.parse(project.website_scope_json || "{}"),
    packageType: project.package_type || "static",
    packagePriceInr: Number(project.package_price_inr || 10000)
  };
  await db.prepare(
    "INSERT INTO studio_versions (id, project_id, created_by_user_id, label, snapshot_json, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(id, project.id, user.id, clean(label, 100), JSON.stringify(snapshot), new Date().toISOString()).run();
  return id;
}
