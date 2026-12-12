-- Nexora Studio foundation.
-- Additive only: does not alter or read the existing leads/CRM tables.
-- Apply to a dedicated Studio database after review; do not apply to production yet.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS studio_users (
  id TEXT PRIMARY KEY, -- stable subject from the selected identity provider
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  display_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL CHECK (role IN ('customer', 'staff', 'reviewer', 'owner')),
  identity_provider TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS studio_projects (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL REFERENCES studio_users(id) ON DELETE RESTRICT,
  created_by_user_id TEXT NOT NULL REFERENCES studio_users(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  business_name TEXT NOT NULL DEFAULT '',
  industry TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'generating', 'editing', 'submitted', 'in_review', 'changes_requested', 'approved', 'rejected', 'published')),
  site_document_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(site_document_json)),
  theme_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(theme_json)),
  requested_slug TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  submitted_at TEXT,
  approved_at TEXT,
  published_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_studio_projects_owner_updated
  ON studio_projects(owner_user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_studio_projects_status_updated
  ON studio_projects(status, updated_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_studio_projects_requested_slug
  ON studio_projects(requested_slug) WHERE requested_slug IS NOT NULL;

CREATE TABLE IF NOT EXISTS studio_pages (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES studio_projects(id) ON DELETE CASCADE,
  page_key TEXT NOT NULL,
  title TEXT NOT NULL,
  path TEXT NOT NULL,
  content_json TEXT NOT NULL CHECK (json_valid(content_json)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(project_id, page_key),
  UNIQUE(project_id, path)
);

CREATE INDEX IF NOT EXISTS idx_studio_pages_project_order
  ON studio_pages(project_id, sort_order);

CREATE TABLE IF NOT EXISTS studio_versions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES studio_projects(id) ON DELETE CASCADE,
  created_by_user_id TEXT NOT NULL REFERENCES studio_users(id) ON DELETE RESTRICT,
  label TEXT NOT NULL DEFAULT '',
  snapshot_json TEXT NOT NULL CHECK (json_valid(snapshot_json)),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_studio_versions_project_created
  ON studio_versions(project_id, created_at DESC);

CREATE TABLE IF NOT EXISTS studio_assets (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES studio_projects(id) ON DELETE CASCADE,
  uploaded_by_user_id TEXT NOT NULL REFERENCES studio_users(id) ON DELETE RESTRICT,
  r2_key TEXT NOT NULL UNIQUE,
  file_name TEXT NOT NULL,
  content_type TEXT NOT NULL,
  byte_size INTEGER NOT NULL CHECK (byte_size > 0),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_studio_assets_project_created
  ON studio_assets(project_id, created_at DESC);

CREATE TABLE IF NOT EXISTS studio_reviews (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES studio_projects(id) ON DELETE CASCADE,
  submitted_by_user_id TEXT NOT NULL REFERENCES studio_users(id) ON DELETE RESTRICT,
  reviewer_user_id TEXT REFERENCES studio_users(id) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK (status IN ('submitted', 'in_review', 'changes_requested', 'approved', 'rejected')),
  feedback TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_studio_reviews_project_created
  ON studio_reviews(project_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_studio_reviews_status_created
  ON studio_reviews(status, created_at DESC);

CREATE TABLE IF NOT EXISTS studio_deployments (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES studio_projects(id) ON DELETE RESTRICT,
  approval_review_id TEXT NOT NULL REFERENCES studio_reviews(id) ON DELETE RESTRICT,
  provider TEXT NOT NULL DEFAULT 'cloudflare-pages',
  provider_deployment_id TEXT,
  url TEXT,
  environment TEXT NOT NULL CHECK (environment IN ('preview', 'production')),
  status TEXT NOT NULL CHECK (status IN ('queued', 'building', 'ready', 'failed', 'rolled_back')),
  created_by_user_id TEXT NOT NULL REFERENCES studio_users(id) ON DELETE RESTRICT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_studio_deployments_project_created
  ON studio_deployments(project_id, created_at DESC);

CREATE TABLE IF NOT EXISTS studio_events (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES studio_projects(id) ON DELETE CASCADE,
  actor_user_id TEXT REFERENCES studio_users(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  event_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(event_json)),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_studio_events_project_created
  ON studio_events(project_id, created_at DESC);
