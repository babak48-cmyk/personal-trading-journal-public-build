CREATE TABLE zone_source_scopes (
  source_type_id TEXT PRIMARY KEY REFERENCES level_source_types(source_type_id),
  candidate_id TEXT NOT NULL REFERENCES candidates(candidate_id),
  normalized_label TEXT NOT NULL,
  UNIQUE(candidate_id, normalized_label)
);
CREATE TRIGGER candidate_zone_source_scope_insert BEFORE INSERT ON candidate_sources
WHEN EXISTS(SELECT 1 FROM zone_source_scopes s WHERE s.source_type_id=NEW.source_type_id AND s.candidate_id<>NEW.candidate_id)
BEGIN SELECT RAISE(ABORT,'source belongs to a different zone'); END;
CREATE TRIGGER candidate_zone_source_scope_update BEFORE UPDATE OF source_type_id,candidate_id ON candidate_sources
WHEN EXISTS(SELECT 1 FROM zone_source_scopes s WHERE s.source_type_id=NEW.source_type_id AND s.candidate_id<>NEW.candidate_id)
BEGIN SELECT RAISE(ABORT,'source belongs to a different zone'); END;
CREATE TRIGGER corrected_zone_source_scope BEFORE INSERT ON candidate_source_type_correction_events
WHEN EXISTS(
  SELECT 1 FROM zone_source_scopes s JOIN candidate_sources cs ON cs.candidate_source_id=NEW.candidate_source_id
  WHERE s.source_type_id=NEW.replacement_source_type_id AND s.candidate_id<>cs.candidate_id
)
BEGIN SELECT RAISE(ABORT,'replacement source belongs to a different zone'); END;
