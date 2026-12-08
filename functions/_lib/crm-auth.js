const encoder = new TextEncoder();

function decodePart(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  return JSON.parse(atob(padded));
}

function base64UrlToBytes(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export function crmJson(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store, max-age=0",
      "x-content-type-options": "nosniff",
      "vary": "Cookie, Cf-Access-Jwt-Assertion"
    }
  });
}

export async function requireCrmAdmin(request, env) {
  const teamDomain = String(env.CF_ACCESS_TEAM_DOMAIN || "").trim().replace(/^https?:\/\//, "").replace(/\/$/, "");
  const audience = String(env.CF_ACCESS_AUD || "").trim();
  const allowedEmails = String(env.CRM_ADMIN_EMAILS || "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
  if (!teamDomain || !audience || allowedEmails.length === 0) {
    return { ok: false, response: crmJson({ error: "CRM access is not configured. Contact the site administrator." }, 503) };
  }

  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return { ok: false, response: crmJson({ error: "Authentication required." }, 401) };

  try {
    const parts = token.split(".");
    if (parts.length !== 3) throw new Error("Malformed token");
    const header = decodePart(parts[0]);
    const claims = decodePart(parts[1]);
    if (header.alg !== "RS256" || !header.kid) throw new Error("Unsupported token");
    const now = Math.floor(Date.now() / 1000);
    const issuer = "https://" + teamDomain;
    if (claims.iss !== issuer || !Array.isArray(claims.aud) || !claims.aud.includes(audience)) throw new Error("Invalid issuer or audience");
    if (typeof claims.exp !== "number" || claims.exp <= now || (typeof claims.nbf === "number" && claims.nbf > now + 60)) throw new Error("Expired token");
    const email = String(claims.email || "").toLowerCase();
    if (!email || !allowedEmails.includes(email)) throw new Error("Email not authorized");

    const certsResponse = await fetch(issuer + "/cdn-cgi/access/certs", { headers: { "accept": "application/json" } });
    if (!certsResponse.ok) throw new Error("Unable to retrieve signing keys");
    const certs = await certsResponse.json();
    const jwk = (certs.keys || []).find((key) => key.kid === header.kid && key.kty === "RSA");
    if (!jwk) throw new Error("Signing key not found");
    const publicKey = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const valid = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      publicKey,
      base64UrlToBytes(parts[2]),
      encoder.encode(parts[0] + "." + parts[1])
    );
    if (!valid) throw new Error("Invalid signature");
    return { ok: true, email };
  } catch {
    return { ok: false, response: crmJson({ error: "Your CRM session is invalid or expired. Refresh and sign in again." }, 401) };
  }
}

export function isValidStage(stage) {
  return ["new", "contacted", "qualified", "proposal_sent", "won", "lost"].includes(stage);
}
