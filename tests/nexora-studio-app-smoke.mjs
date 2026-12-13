import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(path, "utf8");
const [
  foundation, migration, reviewMigration, scopeMigration, paymentMigration, auth, api, nexora, assetsApi, mediaRoute, published,
  rootRoute, pageRoute, ui, homepage, publicScript, workflow, headers
] = await Promise.all([
  read("cloudflare/migrations/0005_studio_foundation.sql"),
  read("cloudflare/migrations/0006_studio_review_versions.sql"),
  read("cloudflare/migrations/0006_studio_review_versions.sql"),
  read("cloudflare/migrations/0007_website_scope_templates.sql"),
  read("cloudflare/migrations/0008_studio_payments.sql"),
  read("functions/_lib/studio.js"),
  read("functions/api/studio/[[path]].js"),
  read("functions/api/nexora/[[path]].js"),
  read("functions/api/studio/assets/[id].js"),
  read("functions/media/[id].js"),
  read("functions/_lib/published-site.js"),
  read("functions/sites/[slug].js"),
  read("functions/sites/[slug]/[[page]].js"),
  read("studio/studio.js"),
  read("index.html"),
  read("script.js"),
  read(".github/workflows/nexora-studio.yml"),
  read("_headers")
]);

for (const table of ["studio_users","studio_projects","studio_pages","studio_versions","studio_assets","studio_reviews","studio_deployments","studio_events"]) {
  assert.match(foundation, new RegExp("CREATE TABLE IF NOT EXISTS " + table + "\\b"), table + " table exists");
}
assert.match(foundation, /role IN \('customer', 'staff', 'reviewer', 'owner'\)/);
assert.match(foundation, /approval_review_id TEXT NOT NULL REFERENCES studio_reviews/);
assert.match(foundation, /json_valid\(site_document_json\)/);
assert.match(reviewMigration, /ALTER TABLE studio_reviews ADD COLUMN version_id TEXT/);
assert.match(reviewMigration, /idx_studio_reviews_version/);
assert.match(scopeMigration, /package_type/);
assert.match(scopeMigration, /package_price_inr/);
assert.match(scopeMigration, /website_scope_json/);
assert.match(scopeMigration, /template_options_json/);
assert.match(scopeMigration, /selected_template_id/);
assert.match(paymentMigration, /payment_status/);
assert.match(paymentMigration, /studio_payments/);
assert.match(paymentMigration, /amount_inr/);
assert.match(paymentMigration, /utr TEXT NOT NULL UNIQUE/);
assert.match(paymentMigration, /verified_by_user_id/);
assert.match(auth, /Cf-Access-Jwt-Assertion/);
assert.match(auth, /crypto\.subtle\.verify/);
assert.match(auth, /STUDIO_ACCESS_TEAM_DOMAIN/);
assert.match(auth, /STUDIO_ACCESS_AUD/);
assert.match(auth, /STUDIO_OWNER_EMAILS/);
assert.match(auth, /scanWebsiteScope/);
assert.match(auth, /"payments"/);
assert.match(auth, /role: desiredRole/);
assert.match(auth, /cloudflare-access:/);
assert.match(auth, /claimAudiences\.some/);
assert.match(api, /project\.owner_user_id === user\.id/);
assert.match(api, /clean\(params\?\.path, 600\)\.split/);
assert.match(nexora, /clean\(params\?\.path, 600\)\.split/);
assert.match(api, /declaredBytes > 5 \* 1024 \* 1024 \+ 65536/);
assert.match(api, /review\.version_id !== latest\.id/);
assert.match(api, /requireRole\(user, \["owner"\]\)/);
assert.match(api, /review\.version_id/);
assert.match(api, /scanWebsiteScope/);
assert.match(api, /generateWebsiteTemplates/);
assert.match(api, /route\[0\] === "assistant"/);

assert.match(auth, /id: "cloudflare-access:" \+ subject/, "Cloudflare Access subject must identify the user's Studio account");
assert.match(auth, /user\.email\.toLowerCase\(\) !== identity\.email/, "a Studio account cannot silently switch to a different verified email");
assert.match(api, /WHERE owner_user_id = \? ORDER BY updated_at DESC LIMIT 100/, "customer project listing must be restricted to the signed-in account");
assert.match(api, /payment_status, selected_template_id, template_options_json/, "customer project list must include the current payment and design stage");
assert.match(ui, /function customerProjectStage\(project\)/, "customer projects must display delivery progress");
assert.match(ui, /Payment verification/, "customer progress must distinguish pending payment verification");
assert.match(ui, /Nexora approval/, "customer progress must show the Nexora review stage");
assert.match(api, /project\.owner_user_id === user\.id/, "customer project routes must enforce project ownership");
const customerPaymentSubmit = api.slice(api.indexOf('if (route[0] === "projects" && route[1] && route[2] === "payment" && method === "POST")'), api.indexOf('if (route[0] === "projects" && route[1] && route[2] === "payment" && route[3] === "decision"'));
assert.doesNotMatch(customerPaymentSubmit, /payment_status !== "verified"/, "customers must be able to submit a UTR before verification");
assert.match(customerPaymentSubmit, /payment_status === "verified"/, "already verified payments must not be resubmitted");
assert.match(api, /languagePreference/);
assert.match(api, /patient 24\/7 multilingual website-planning agent/);
assert.match(ui, /function setView\(view\)/, "customer navigation must have a working view switcher");
assert.match(ui, /if \(title\) title\.textContent/, "customer rendering must not assume staff-only title elements exist");
assert.match(ui, /YOUR VERIFIED ACCOUNT/, "customer portal must show the verified email account");
assert.match(ui, /customer-account-pill/, "customer header must keep the signed-in email visible");
assert.match(ui, /ai-chat-language/, "customer must be able to choose a chat language");
assert.match(ui, /languagePreference:/, "chat language preference must be sent to the AI endpoint");
assert.match(ui, /rebuild-feedback/, "customers must be able to explain how they want their templates rebuilt");
assert.doesNotMatch(ui, /prompt\("What should Nexora AI change/, "template rebuild must use the inline feedback form instead of a browser prompt");
assert.match(ui, /Only projects owned by your signed-in account appear here/, "customer dashboard must explain its account boundary");

assert.match(api, /createStudioLead/);
assert.match(api, /route\[0\] === "payments"/);
assert.match(api, /route\[2\] === "payment"/);
assert.match(api, /payment_status !== "verified"/);
assert.match(api, /Payment must be verified before publishing/);
assert.match(api, /payment_verified/);
assert.match(api, /select-template/);
assert.match(api, /Choose a website template before submitting/);
assert.match(api, /status = 'published'/);
assert.match(nexora, /requireRole\(user, STAFF_ROLES\)/);
assert.match(nexora, /LEADS_DB/);
assert.match(nexora, /AI Sales Copilot|copilot/);
assert.match(api, /STUDIO_ASSETS/);
assert.match(api, /verifyProjectAssets/);
assert.match(api, /5 \* 1024 \* 1024/);
assert.match(api, /image\/jpeg/);
assert.match(assetsApi, /owner_user_id !== user\.id/);
assert.match(assetsApi, /STUDIO_ASSETS\.get/);
assert.match(mediaRoute, /p\.status = 'published'/);
assert.match(mediaRoute, /STUDIO_ASSETS\.get/);
assert.match(published, /imageAssetId/);
assert.match(published, /\/media\//);
assert.match(published, /requested_slug = \? AND status = 'published'/);
assert.match(published, /escapeHtml/);
assert.match(published, /document\.pages\.find/);
assert.doesNotMatch(published, /eval\s*\(|new Function\s*\(/);
assert.match(rootRoute, /renderPublishedSite/);
assert.match(pageRoute, /params\.page/);
assert.match(ui, /Scan requirements & generate 3 templates/);
assert.match(ui, /Generate (?:templates|3 designs)/);
assert.match(ui, /function renderCustomerShell/);
assert.match(ui, /customer-mode-switch/);
assert.match(ui, /Chat with 24\/7 AI/);
assert.match(ui, /Fill in the form/);
assert.match(ui, /if \(state\.user\.role === "customer"\) state\.view = "newProject"/);
assert.match(ui, /function renderPaymentGate/);
assert.match(ui, /STEP 03 OF 04 · PAYMENT/);
assert.match(ui, /7330804540@ybl/);
assert.match(ui, /payment-decision/);
assert.match(ui, /refresh-payment/);
assert.match(ui, /Rebuild all 3 designs/);
assert.match(ui, /Use this conversation as my website brief/);
assert.match(ui, /contactConsent: data.get\("contactConsent"\) === "yes"/);
assert.match(ui, /template-choice-grid/);
assert.match(ui, /₹20,000/);
assert.match(ui, /const dynamicWords = .*payment/);
assert.match(ui, /₹10,000/);
assert.match(ui, /review-decision/);
assert.match(ui, /Lead command|lead-results/);
assert.match(ui, /AI Sales Copilot/);
assert.match(ui, /Version history/);
assert.match(ui, /Upload to media library/);
assert.match(ui, /data-action="publish-project"/);
assert.match(ui, /async function publishProject/);
assert.match(ui, /imageAssetId/);
assert.match(homepage, /WEBSITE DESIGN \/ 24×7 AI SUPPORT/);
assert.match(homepage, /href="\/studio\//);
assert.match(homepage, /Chat with Nexora AI/);
assert.match(homepage, /Or fill in the form/);
assert.match(homepage, /Customer sign-in, AI chat/);
assert.match(homepage, /₹10,000/);
assert.match(homepage, /₹20,000/);
assert.match(homepage, /advisor-result-price/);
assert.match(homepage, /value="orders"/);
assert.match(homepage, /value="payments"/);
assert.match(publicScript, /Online Ordering System/);
assert.match(publicScript, /goal\.value === 'orders' \|\| goal\.value === 'payments'/);
assert.match(homepage, /id="project-inquiry"/, "existing contact form remains present");
assert.match(homepage, /nexora-chatbot\.js/, "existing public chatbot script remains present");
assert.match(workflow, /tests\/nexora-studio-app-smoke\.mjs/);
assert.match(workflow, /functions\/api\/studio\/\*\*/);
assert.match(headers, /style-src 'self' 'unsafe-inline'/);

console.log("PASS: Nexora 2.0 Studio routes, Access identity, ownership, exact-version review, publishing, staff APIs and homepage are covered.");
