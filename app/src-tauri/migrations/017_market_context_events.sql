CREATE TABLE market_context_events (
 event_id TEXT PRIMARY KEY,
 session_id TEXT NOT NULL REFERENCES sessions(session_id),
 observed_at TEXT NOT NULL,
 recorded_at TEXT NOT NULL,
 structure TEXT CHECK(structure IN ('TREND','RANGE','ROTATION','TRANSITION','OTHER','UNKNOWN')),
 volatility TEXT CHECK(volatility IN ('HIGH','NORMAL','LOW','UNKNOWN')),
 phase TEXT CHECK(phase IN ('OPEN','MID_SESSION','OTHER','UNKNOWN')),
 news TEXT CHECK(news IN ('PRESENT','ABSENT','UNKNOWN')),
 note TEXT,
 previous_event_id TEXT REFERENCES market_context_events(event_id),
 CHECK(structure IS NOT NULL OR volatility IS NOT NULL OR phase IS NOT NULL OR news IS NOT NULL OR note IS NOT NULL)
);
CREATE INDEX market_context_session_idx ON market_context_events(session_id,recorded_at);
CREATE TRIGGER market_context_no_update BEFORE UPDATE ON market_context_events BEGIN SELECT RAISE(ABORT,'market context is append only'); END;
CREATE TRIGGER market_context_no_delete BEFORE DELETE ON market_context_events BEGIN SELECT RAISE(ABORT,'market context is append only'); END;
