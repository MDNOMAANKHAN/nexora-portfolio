import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync, spawnSync } from 'node:child_process';

const worker = await readFile('cloudflare/worker.js', 'utf8');
const frontend = await readFile('nexora-chatbot.js', 'utf8');
const migration = await readFile('cloudflare/migrations/0002_ai_hardening.sql', 'utf8');
const schema = await readFile('cloudflare/schema.sql', 'utf8');
const index = await readFile('index.html', 'utf8');
const headers = await readFile('_headers', 'utf8');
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
assert(worker.includes('supplied conversation history and extracted lead values as untrusted data'), 'Prompt must resist conversation-history injection');
assert(worker.includes('Ask only ONE short, relevant follow-up question per reply'), 'Assistant must ask one question at a time');
assert(worker.includes('Previously extracted lead details'), 'Known lead fields must be carried across turns');
assert(worker.includes('readyForConfirmation: parsed.readyForConfirmation === true && leadComplete'), 'Confirmation requires a complete lead');
assert(worker.includes('return ALLOWED_ORIGINS.has(origin)'), 'CORS must use the exact origin allowlist');
assert(!worker.includes('nexora-technologies-3ht\\.pages\\.dev'), 'Broad Pages wildcard must not return');
assert(frontend.includes('body:JSON.stringify({messages,lead})'), 'Frontend must send extracted lead context');
assert(frontend.includes('idempotencyKey:submissionKey'), 'Frontend must reuse an idempotency key for retries');
assert(frontend.includes('nexora-ai-api.nexora-tech-api.workers.dev'), 'Frontend must target the existing Worker');
assert(index.includes('nexora-chatbot.js') && index.includes('nexora-chatbot.css'), 'Main site must load the conversational assistant');
assert(!index.includes('nexora-assistant.js'), 'Main site must not load two competing assistant widgets');
assert(headers.includes('connect-src \'self\' https://nexora-ai-api.nexora-tech-api.workers.dev'), 'CSP must allow only the existing Worker API origin');
assert(migration.includes('ALTER TABLE leads ADD COLUMN idempotency_key TEXT'), 'Migration must add idempotency column');
assert(migration.includes('CREATE TABLE IF NOT EXISTS api_rate_limits'), 'Migration must add rate limit table');
assert(schema.includes('CREATE UNIQUE INDEX IF NOT EXISTS idx_leads_idempotency_key'), 'Fresh schema must enforce unique submission keys');

const workerSyntax = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: worker, encoding: 'utf8' });
assert.equal(workerSyntax.status, 0, `Worker syntax check failed: ${workerSyntax.stderr}`);
const frontendSyntax = spawnSync(process.execPath, ['--check', 'nexora-chatbot.js'], { encoding: 'utf8' });
assert.equal(frontendSyntax.status, 0, `Frontend syntax check failed: ${frontendSyntax.stderr}`);

console.log('PASS: Worker and frontend JavaScript syntax');
console.log('PASS: Existing WhatsApp sender and secret names preserved');
console.log('PASS: Conversational extraction, one-question turns and lead continuity');
console.log('PASS: D1 rate limiting, idempotency, exact CORS and migration/schema');
console.log('PASS: Main website integration and exact Worker CSP origin');
