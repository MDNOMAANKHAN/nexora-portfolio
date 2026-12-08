-- Add CRM workflow fields without changing or deleting existing lead records.
ALTER TABLE leads ADD COLUMN crm_status TEXT NOT NULL DEFAULT 'new'
  CHECK (crm_status IN ('new', 'contacted', 'qualified', 'proposal_sent', 'won', 'lost'));
ALTER TABLE leads ADD COLUMN crm_notes TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN follow_up_at TEXT;
ALTER TABLE leads ADD COLUMN crm_updated_at TEXT;

CREATE INDEX IF NOT EXISTS idx_leads_crm_status_created
  ON leads(crm_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_follow_up
  ON leads(follow_up_at);
