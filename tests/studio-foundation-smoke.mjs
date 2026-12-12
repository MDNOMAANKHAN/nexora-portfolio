import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const migration = await readFile("cloudflare/migrations/0005_studio_foundation.sql", "utf8");
const docs = await readFile("docs/nexora-studio-implementation.md", "utf8");
const expectedTables = [
  "studio_users", "studio_projects", "studio_pages", "studio_versions",
  "studio_assets", "studio_reviews", "studio_deployments", "studio_events"
];

for (const table of expectedTables) {
  assert.match(migration, new RegExp("CREATE TABLE IF NOT EXISTS " + table + "\\b"), table + " table exists");
}
assert.match(migration, /FOREIGN KEY|REFERENCES studio_users/, "Studio ownership uses relational references");
assert.match(migration, /role IN \('customer', 'staff', 'reviewer', 'owner'\)/, "Studio roles are constrained");
assert.match(migration, /status IN \('draft'.*'published'\)/s, "Project lifecycle is constrained");
assert.match(migration, /approval_review_id TEXT NOT NULL REFERENCES studio_reviews/, "Deployments require a review record");
assert.match(migration, /json_valid\(site_document_json\)/, "Website document JSON is validated");
assert.doesNotMatch(migration, /ALTER TABLE leads|DROP TABLE|DELETE FROM leads|UPDATE leads/i, "Migration does not mutate lead records");
assert.match(docs, /Publishing: approval required/i, "Approval-required product decision is documented");
assert.match(docs, /applied and verified against the newly created, empty `nexora-studio-preview` database only/i, "Migration is documented as applied only to isolated Studio Preview");
assert.match(docs, /dedicated Studio D1 database/i, "Studio data is isolated from lead databases");
assert.match(docs, /customer self-service identity flow/i, "Authentication dependency is explicit");

console.log("PASS: Nexora Studio schema is additive, role-constrained and approval-oriented.");
