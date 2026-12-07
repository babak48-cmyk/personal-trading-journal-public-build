-- Optional reference origin on each immutable candidate-source association.
-- Existing records remain NULL (unknown); no source identities are changed.
ALTER TABLE candidate_sources ADD COLUMN level_origin TEXT CHECK(level_origin IS NULL OR (length(trim(level_origin)) BETWEEN 1 AND 120));
