-- Base lead table aligned with the existing Nexora D1 schema.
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
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 source TEXT NOT NULL DEFAULT 'website-chatbot',
 notification_status TEXT NOT NULL DEFAULT 'pending'
);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_notification_status ON leads(notification_status);
