-- Scope scanner, package selection and AI-generated template options.
-- Additive migration for the isolated Nexora Studio database only.
ALTER TABLE studio_projects ADD COLUMN package_type TEXT NOT NULL DEFAULT 'static'
  CHECK (package_type IN ('static', 'dynamic'));
ALTER TABLE studio_projects ADD COLUMN package_price_inr INTEGER NOT NULL DEFAULT 10000
  CHECK (package_price_inr IN (10000, 20000));
ALTER TABLE studio_projects ADD COLUMN website_scope_json TEXT NOT NULL DEFAULT '{}'
  CHECK (json_valid(website_scope_json));
ALTER TABLE studio_projects ADD COLUMN template_options_json TEXT NOT NULL DEFAULT '[]'
  CHECK (json_valid(template_options_json));
ALTER TABLE studio_projects ADD COLUMN selected_template_id TEXT;

CREATE INDEX IF NOT EXISTS idx_studio_projects_package_updated
  ON studio_projects(package_type, updated_at DESC);
