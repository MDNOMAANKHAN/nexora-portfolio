-- Add fields required by the website form, admin inbox and abuse controls.
ALTER TABLE leads ADD COLUMN email TEXT;
ALTER TABLE leads ADD COLUMN details TEXT;
ALTER TABLE leads ADD COLUMN status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','qualified','won','lost'));
ALTER TABLE leads ADD COLUMN ip_hash TEXT;
ALTER TABLE leads ADD COLUMN updated_at TEXT;
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_ip_created ON leads(ip_hash,created_at);
CREATE TABLE IF NOT EXISTS chat_rate_limits (
 ip_hash TEXT NOT NULL,
 window_key TEXT NOT NULL,
 count INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY (ip_hash,window_key)
);
