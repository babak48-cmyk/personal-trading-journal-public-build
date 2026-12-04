-- Additive review history; never rewrite the original decision.
CREATE TABLE decision_review_events (
  review_event_id TEXT PRIMARY KEY,
  decision_id TEXT NOT NULL REFERENCES candidate_decisions(decision_id),
  recorded_at_utc TEXT NOT NULL,
  actor TEXT NOT NULL CHECK(actor='LOCAL_USER'),
  validity TEXT CHECK(validity IN ('VALID','INVALID','UNKNOWN') OR validity IS NULL),
  validity_reason TEXT,
  observed_context TEXT,
  observed_at TEXT,
  evidence_refs_json TEXT NOT NULL DEFAULT '[]',
  based_on_event_id TEXT REFERENCES decision_review_events(review_event_id),
  CHECK(validity IS NOT NULL OR observed_context IS NOT NULL),
  CHECK(validity IS NULL OR validity='UNKNOWN' OR length(trim(coalesce(validity_reason,'')))>0),
  CHECK(observed_context IS NULL OR length(trim(observed_context))>0)
);
CREATE INDEX idx_decision_review_events_owner ON decision_review_events(decision_id);
CREATE TRIGGER decision_review_no_update BEFORE UPDATE ON decision_review_events
BEGIN SELECT RAISE(ABORT,'decision review history is immutable'); END;
CREATE TRIGGER decision_review_no_delete BEFORE DELETE ON decision_review_events
BEGIN SELECT RAISE(ABORT,'decision review history is immutable'); END;
CREATE TRIGGER decision_review_owner_guard BEFORE INSERT ON decision_review_events
WHEN NOT EXISTS(SELECT 1 FROM candidate_decisions d WHERE d.decision_id=NEW.decision_id AND d.decision_type IN ('NO_TRADE','MISSED'))
OR (NEW.based_on_event_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM decision_review_events e WHERE e.review_event_id=NEW.based_on_event_id AND e.decision_id=NEW.decision_id))
BEGIN SELECT RAISE(ABORT,'invalid decision review owner'); END;
