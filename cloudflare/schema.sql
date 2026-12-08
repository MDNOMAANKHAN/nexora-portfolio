CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  business TEXT NOT NULL,
  business_type TEXT NOT NULL,
  requirement TEXT NOT NULL,
  budget TEXT NOT NULL,
  timeline TEXT NOT NULL,
  phone TEXT NOT NULL,
  features TEXT NOT NULL,
  consent INTEGER NOT NULL CHECK (consent = 1),
  created_at TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'website-chatbot',
  notification_status TEXT NOT NULL DEFAULT 'pending',
  idempotency_key TEXT
);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);
CREATE UNIQUE INDEX IF NOT EXISTS idx_leads_idempotency_key ON leads(idempotency_key);


CREATE TABLE IF NOT EXISTS api_rate_limits (
  bucket TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  request_count INTEGER NOT NULL
);
