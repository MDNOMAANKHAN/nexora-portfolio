-- Store one administrator credential and short-lived login throttling counters.
-- Passwords are PBKDF2-SHA-256 hashes; no plaintext password is stored.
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
