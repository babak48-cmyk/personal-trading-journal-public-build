-- Preserve original V17 event identity and append order while introducing
-- dimension-specific stable option keys. This migration runs in one transaction.
CREATE TABLE market_context_options (
 dimension TEXT NOT NULL CHECK(dimension IN ('structure','volatility','phase','news')),
 option_key TEXT NOT NULL CHECK(length(trim(option_key)) BETWEEN 1 AND 100),
 label TEXT NOT NULL CHECK(length(trim(label)) BETWEEN 1 AND 100),
 active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
 builtin INTEGER NOT NULL DEFAULT 0 CHECK(builtin IN (0,1)),
 PRIMARY KEY(dimension,option_key),
 UNIQUE(dimension,label COLLATE NOCASE)
);
INSERT INTO market_context_options(dimension,option_key,label,builtin) VALUES
 ('structure','TREND','TREND',1),('structure','RANGE','RANGE',1),('structure','ROTATION','ROTATION',1),('structure','TRANSITION','TRANSITION',1),('structure','OTHER','OTHER',1),('structure','UNKNOWN','UNKNOWN',1),
 ('volatility','HIGH','HIGH',1),('volatility','NORMAL','NORMAL',1),('volatility','LOW','LOW',1),('volatility','UNKNOWN','UNKNOWN',1),
 ('phase','OPEN','OPEN',1),('phase','MID_SESSION','MID_SESSION',1),('phase','OTHER','OTHER',1),('phase','UNKNOWN','UNKNOWN',1),
 ('news','PRESENT','PRESENT',1),('news','ABSENT','ABSENT',1),('news','UNKNOWN','UNKNOWN',1);
CREATE TRIGGER market_context_option_no_delete BEFORE DELETE ON market_context_options BEGIN SELECT RAISE(ABORT,'context options must be retained'); END;
CREATE TRIGGER market_context_option_identity BEFORE UPDATE ON market_context_options
 WHEN NEW.dimension<>OLD.dimension OR NEW.option_key<>OLD.option_key OR NEW.label<>OLD.label OR NEW.builtin<>OLD.builtin OR (OLD.builtin=1 AND NEW.active<>OLD.active)
 BEGIN SELECT RAISE(ABORT,'context option identity and built-ins protected'); END;
CREATE TABLE market_context_events_v18 (
 event_id TEXT PRIMARY KEY,
 session_id TEXT NOT NULL REFERENCES sessions(session_id),
 observed_at TEXT NOT NULL,
 recorded_at TEXT NOT NULL,
 structure TEXT, volatility TEXT, phase TEXT, news TEXT, note TEXT,
 previous_event_id TEXT REFERENCES market_context_events_v18(event_id),
 CHECK(structure IS NOT NULL OR volatility IS NOT NULL OR phase IS NOT NULL OR news IS NOT NULL OR note IS NOT NULL)
);
INSERT INTO market_context_events_v18(rowid,event_id,session_id,observed_at,recorded_at,structure,volatility,phase,news,note,previous_event_id)
 SELECT rowid,event_id,session_id,observed_at,recorded_at,structure,volatility,phase,news,note,previous_event_id FROM market_context_events ORDER BY rowid;
DROP TRIGGER market_context_no_delete;
DROP TRIGGER market_context_no_update;
DROP TABLE market_context_events;
ALTER TABLE market_context_events_v18 RENAME TO market_context_events;
CREATE INDEX market_context_session_idx ON market_context_events(session_id,recorded_at);
CREATE TRIGGER market_context_no_update BEFORE UPDATE ON market_context_events BEGIN SELECT RAISE(ABORT,'market context is append only'); END;
CREATE TRIGGER market_context_no_delete BEFORE DELETE ON market_context_events BEGIN SELECT RAISE(ABORT,'market context is append only'); END;
CREATE TRIGGER market_context_option_validate BEFORE INSERT ON market_context_events
 WHEN (NEW.structure IS NOT NULL AND NOT EXISTS(SELECT 1 FROM market_context_options WHERE dimension='structure' AND option_key=NEW.structure AND active=1))
 OR (NEW.volatility IS NOT NULL AND NOT EXISTS(SELECT 1 FROM market_context_options WHERE dimension='volatility' AND option_key=NEW.volatility AND active=1))
 OR (NEW.phase IS NOT NULL AND NOT EXISTS(SELECT 1 FROM market_context_options WHERE dimension='phase' AND option_key=NEW.phase AND active=1))
 OR (NEW.news IS NOT NULL AND NOT EXISTS(SELECT 1 FROM market_context_options WHERE dimension='news' AND option_key=NEW.news AND active=1))
 BEGIN SELECT RAISE(ABORT,'invalid or inactive market context option'); END;
