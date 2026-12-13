-- Customer UPI payment submission and owner verification. Preview database migration.
ALTER TABLE studio_projects ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid','pending','verified','rejected'));
CREATE TABLE IF NOT EXISTS studio_payments (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL UNIQUE REFERENCES studio_projects(id) ON DELETE CASCADE,
  customer_user_id TEXT NOT NULL REFERENCES studio_users(id) ON DELETE RESTRICT,
  amount_inr INTEGER NOT NULL CHECK (amount_inr IN (10000,20000)),
  upi_id TEXT NOT NULL DEFAULT '7330804540@ybl',
  utr TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('pending','verified','rejected')),
  submitted_at TEXT NOT NULL,
  verified_at TEXT,
  verified_by_user_id TEXT REFERENCES studio_users(id) ON DELETE SET NULL,
  reviewer_note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_studio_payments_status_submitted ON studio_payments(status, submitted_at DESC);
