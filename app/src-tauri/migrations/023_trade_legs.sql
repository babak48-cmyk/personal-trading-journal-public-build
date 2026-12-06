-- Additive execution leg identities; legacy fills and risks remain untouched.
CREATE TABLE trade_legs (
  leg_id TEXT PRIMARY KEY,
  trade_id TEXT NOT NULL REFERENCES trades(trade_id),
  leg_number INTEGER NOT NULL CHECK(leg_number > 0),
  initial_entry_price REAL NOT NULL,
  initial_quantity REAL NOT NULL CHECK(initial_quantity > 0 AND initial_quantity = CAST(initial_quantity AS INTEGER)),
  initial_stop_price REAL NOT NULL,
  initial_target_price REAL,
  created_at TEXT NOT NULL,
  UNIQUE(trade_id,leg_number),
  UNIQUE(trade_id,leg_id)
);
CREATE TABLE trade_leg_fills (
  execution_id TEXT PRIMARY KEY REFERENCES execution_fills(execution_id),
  trade_id TEXT NOT NULL,
  leg_id TEXT NOT NULL,
  FOREIGN KEY(trade_id,leg_id) REFERENCES trade_legs(trade_id,leg_id)
);
CREATE TABLE trade_leg_stop_events (
  event_id TEXT PRIMARY KEY,
  trade_id TEXT NOT NULL,
  leg_id TEXT NOT NULL,
  occurred_at TEXT NOT NULL,
  stop_price REAL NOT NULL,
  reason TEXT,
  FOREIGN KEY(trade_id,leg_id) REFERENCES trade_legs(trade_id,leg_id)
);
CREATE INDEX idx_trade_leg_fills_leg ON trade_leg_fills(leg_id);
CREATE INDEX idx_trade_leg_stop_events_leg ON trade_leg_stop_events(leg_id,occurred_at);
CREATE TRIGGER trade_leg_fill_scope BEFORE INSERT ON trade_leg_fills
WHEN NOT EXISTS(SELECT 1 FROM execution_fills f WHERE f.execution_id=NEW.execution_id AND f.trade_id=NEW.trade_id)
BEGIN SELECT RAISE(ABORT,'fill belongs to another trade'); END;
CREATE TRIGGER trade_legs_no_update BEFORE UPDATE ON trade_legs BEGIN SELECT RAISE(ABORT,'leg identities are immutable'); END;
CREATE TRIGGER trade_legs_no_delete BEFORE DELETE ON trade_legs BEGIN SELECT RAISE(ABORT,'leg identities are immutable'); END;
CREATE TRIGGER trade_leg_fills_no_update BEFORE UPDATE ON trade_leg_fills BEGIN SELECT RAISE(ABORT,'leg fill links are immutable'); END;
CREATE TRIGGER trade_leg_fills_no_delete BEFORE DELETE ON trade_leg_fills BEGIN SELECT RAISE(ABORT,'leg fill links are immutable'); END;
CREATE TRIGGER trade_leg_stops_no_update BEFORE UPDATE ON trade_leg_stop_events BEGIN SELECT RAISE(ABORT,'leg stop events are immutable'); END;
CREATE TRIGGER trade_leg_stops_no_delete BEFORE DELETE ON trade_leg_stop_events BEGIN SELECT RAISE(ABORT,'leg stop events are immutable'); END;
