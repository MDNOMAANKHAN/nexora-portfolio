-- Nexora lead pipeline upgrade for the existing D1 schema.
-- Apply to a Preview D1 database first. Do not run against Production until Preview passes.
-- Existing columns already present in the current database are intentionally not re-added.
ALTER TABLE leads ADD COLUMN business_name TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN project_type TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN goals TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN timeframe TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN notification_updated_at TEXT;
ALTER TABLE leads ADD COLUMN idempotency_key TEXT;
ALTER TABLE leads ADD COLUMN notification_error TEXT;
ALTER TABLE leads ADD COLUMN crm_status TEXT NOT NULL DEFAULT 'new'
  CHECK (crm_status IN ('new', 'contacted', 'qualified', 'proposal_sent', 'won', 'lost'));
ALTER TABLE leads ADD COLUMN crm_notes TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN follow_up_at TEXT;
ALTER TABLE leads ADD COLUMN crm_updated_at TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_leads_idempotency_key ON leads(idempotency_key);
CREATE INDEX IF NOT EXISTS idx_leads_crm_status_created ON leads(crm_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_follow_up ON leads(follow_up_at);
CREATE TABLE IF NOT EXISTS crm_admin_auth (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  email TEXT NOT NULL UNIQUE,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  password_changed_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS crm_login_attempts (
  ip_hash TEXT PRIMARY KEY,
  window_started_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0
);

-- Required by the existing Pages AI rate limiter.
CREATE TABLE IF NOT EXISTS api_rate_limits (
  bucket TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  request_count INTEGER NOT NULL
);
