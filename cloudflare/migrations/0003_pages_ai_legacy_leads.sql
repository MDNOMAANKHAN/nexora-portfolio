-- Add the conversational assistant fields to the existing legacy leads table.
-- This migration is additive: existing rows and their original columns are preserved.
ALTER TABLE leads ADD COLUMN business TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN business_type TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN requirement TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN budget TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN timeline TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN features TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN consent INTEGER NOT NULL DEFAULT 0 CHECK (consent IN (0, 1));
ALTER TABLE leads ADD COLUMN notification_status TEXT NOT NULL DEFAULT 'legacy';
ALTER TABLE leads ADD COLUMN notification_updated_at TEXT;
ALTER TABLE leads ADD COLUMN idempotency_key TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_leads_idempotency_key
ON leads(idempotency_key);

CREATE TABLE IF NOT EXISTS api_rate_limits (
  bucket TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  request_count INTEGER NOT NULL
);
