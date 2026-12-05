CREATE TABLE IF NOT EXISTS leads (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 name TEXT NOT NULL,business TEXT NOT NULL,phone TEXT NOT NULL,
 email TEXT,budget TEXT,project TEXT NOT NULL,details TEXT,
 status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','contacted','qualified','won','lost')),
 source TEXT NOT NULL DEFAULT 'website-form',ip_address TEXT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_ip_created ON leads(ip_address,created_at);