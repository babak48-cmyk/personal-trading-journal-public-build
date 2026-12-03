-- NULL preserves unknown linkage for decisions recorded before this feature.
ALTER TABLE candidate_decisions ADD COLUMN capture_evidence_count INTEGER
    CHECK(capture_evidence_count BETWEEN 0 AND 32);

CREATE TABLE decision_capture_evidence (
    decision_id TEXT NOT NULL REFERENCES candidate_decisions(decision_id),
    evidence_id TEXT NOT NULL REFERENCES evidence_observations(evidence_id),
    ordinal INTEGER NOT NULL CHECK(ordinal BETWEEN 0 AND 31),
    PRIMARY KEY(decision_id, evidence_id),
    UNIQUE(decision_id, ordinal)
);
CREATE INDEX idx_decision_capture_evidence_observation ON decision_capture_evidence(evidence_id);

CREATE TRIGGER decision_capture_evidence_insert_scope BEFORE INSERT ON decision_capture_evidence
WHEN NOT EXISTS (
    SELECT 1 FROM candidate_decisions d JOIN evidence_observations e
      ON e.evidence_id=NEW.evidence_id AND e.session_id=d.session_id
      AND e.candidate_id=d.candidate_id AND e.trade_id IS NULL
    WHERE d.decision_id=NEW.decision_id AND NEW.ordinal < d.capture_evidence_count
      AND julianday(e.occurred_at) <= julianday(d.occurred_at)
)
BEGIN SELECT RAISE(ABORT, 'invalid Decision capture evidence'); END;

CREATE TRIGGER decision_capture_evidence_no_update BEFORE UPDATE ON decision_capture_evidence
BEGIN SELECT RAISE(ABORT, 'Decision capture evidence is immutable'); END;
CREATE TRIGGER decision_capture_evidence_no_delete BEFORE DELETE ON decision_capture_evidence
BEGIN SELECT RAISE(ABORT, 'Decision capture evidence is immutable'); END;
