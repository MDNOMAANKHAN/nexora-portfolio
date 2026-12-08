import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync, spawnSync } from 'node:child_process';

const worker = await readFile('cloudflare/worker.js', 'utf8');
const frontend = await readFile('nexora-chatbot.js', 'utf8');
const migration = await readFile('cloudflare/migrations/0002_ai_hardening.sql', 'utf8');
const schema = await readFile('cloudflare/schema.sql', 'utf8');
const baseline = execFileSync('git', ['show', 'origin/feature/nexora-ai-chatbot:cloudflare/worker.js'], { encoding: 'utf8' });

const sender = (source) => source.match(/async function notifyWhatsApp\(env, lead, id\) \{[\s\S]*?\n\}/)?.[0];
assert(sender(worker), 'WhatsApp sender function is present');
assert.equal(sender(worker), sender(baseline), 'Existing WhatsApp sender must remain unchanged');
for (const secret of ['WHATSAPP_ACCESS_TOKEN', 'WHATSAPP_PHONE_NUMBER_ID', 'WHATSAPP_TO']) {
  assert(worker.includes(secret), `Existing WhatsApp setting missing: ${secret}`);
}
assert(worker.includes('api_rate_limits'), 'D1 rate limiter must be wired into the Worker');
assert(worker.includes('RETURNING request_count'), 'Rate limiter must read its atomic counter');
assert(worker.includes('idempotency_key'), 'Lead insert must use the idempotency column');
assert(worker.includes('supplied conversation history as untrusted content'), 'Prompt must resist conversation-history injection');
assert(worker.includes('return ALLOWED_ORIGINS.has(origin)'), 'CORS must use the exact origin allowlist');
assert(!worker.includes('nexora-technologies-3ht\\.pages\\.dev'), 'Broad Pages wildcard must not return');
assert(frontend.includes('idempotencyKey:submissionKey'), 'Frontend must reuse an idempotency key for retries');
assert(migration.includes('ALTER TABLE leads ADD COLUMN idempotency_key TEXT'), 'Migration must add idempotency column');
assert(migration.includes('CREATE TABLE IF NOT EXISTS api_rate_limits'), 'Migration must add rate limit table');
assert(schema.includes('CREATE UNIQUE INDEX IF NOT EXISTS idx_leads_idempotency_key'), 'Fresh schema must enforce unique submission keys');

const workerSyntax = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: worker, encoding: 'utf8' });
assert.equal(workerSyntax.status, 0, `Worker syntax check failed: ${workerSyntax.stderr}`);
const frontendSyntax = spawnSync(process.execPath, ['--check', 'nexora-chatbot.js'], { encoding: 'utf8' });
assert.equal(frontendSyntax.status, 0, `Frontend syntax check failed: ${frontendSyntax.stderr}`);

console.log('PASS: Worker and frontend JavaScript syntax');
console.log('PASS: WhatsApp notification sender unchanged from chatbot base branch');
console.log('PASS: WhatsApp secret names and destination setting preserved');
console.log('PASS: D1 rate limiting and lead idempotency are wired');
console.log('PASS: Exact CORS allowlist and D1 migration/schema checks');
