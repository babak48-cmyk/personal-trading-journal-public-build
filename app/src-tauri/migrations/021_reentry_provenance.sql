-- Legacy attempts retain NULL; no prior Trade is inferred.
ALTER TABLE candidate_decisions ADD COLUMN reentry_from_trade_id TEXT
    REFERENCES trades(trade_id);
CREATE INDEX idx_decision_reentry_prior ON candidate_decisions(reentry_from_trade_id)
    WHERE reentry_from_trade_id IS NOT NULL;

CREATE TRIGGER decision_reentry_scope BEFORE INSERT ON candidate_decisions
WHEN NEW.reentry_from_trade_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM trades t JOIN candidate_decisions parent ON parent.decision_id=t.decision_id
    JOIN candidates z ON z.candidate_id=t.candidate_id AND z.session_id=t.session_id
    WHERE t.trade_id=NEW.reentry_from_trade_id AND t.status='CLOSED'
      AND t.candidate_id=NEW.candidate_id AND t.session_id=NEW.session_id
      AND parent.session_id=t.session_id AND parent.candidate_id=t.candidate_id
      AND parent.decision_type='TRADE' AND parent.decision_id<>NEW.decision_id
)
BEGIN SELECT RAISE(ABORT, 'invalid previous Trade for Re-entry'); END;
