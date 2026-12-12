-- Bind every review decision to the exact immutable Studio version submitted.
-- Existing review rows remain valid but cannot be published until resubmitted against a version.
ALTER TABLE studio_reviews ADD COLUMN version_id TEXT;
CREATE INDEX IF NOT EXISTS idx_studio_reviews_version ON studio_reviews(version_id);
