use crate::error::AppError;
use chrono::DateTime;
use rusqlite::{params, Connection, OptionalExtension};

fn invalid(message: &str) -> AppError {
    AppError::Validation(message.into())
}

fn verify_parent(conn: &Connection, previous: &str, decision: &str, session: &str, zone: &str, at: &str) -> Result<(), AppError> {
    let parent: Option<String> = conn.query_row(
        "SELECT d.occurred_at FROM trades t JOIN candidate_decisions d ON d.decision_id=t.decision_id
         JOIN candidates z ON z.candidate_id=t.candidate_id AND z.session_id=t.session_id
         WHERE t.trade_id=?1 AND t.session_id=?2 AND t.candidate_id=?3 AND t.status='CLOSED'
           AND d.session_id=t.session_id AND d.candidate_id=t.candidate_id
           AND d.decision_type='TRADE' AND d.decision_id<>?4",
        params![previous,session,zone,decision], |row| row.get(0),
    ).optional()?;
    let parent = parent.ok_or_else(|| invalid("Re-entry requires a closed previous Trade in this Session and Zone."))?;
    let earlier = DateTime::parse_from_rfc3339(&parent).ok();
    let later = DateTime::parse_from_rfc3339(at).ok();
    if !earlier.zip(later).is_some_and(|(parent,child)| parent < child) {
        return Err(invalid("The previous Trade's Decision must have a verified earlier timestamp."));
    }
    Ok(())
}

pub fn validate_capture(conn: &Connection, previous: &str, decision: &str, session: &str, zone: Option<&str>, at: &str) -> Result<(), AppError> {
    let zone = zone.ok_or_else(||invalid("Re-entry requires an active Zone."))?;
    verify_parent(conn,previous,decision,session,zone,at)?;
    let state: Option<String> = conn.query_row(
        "SELECT status FROM candidate_status_events WHERE candidate_id=?1
         ORDER BY occurred_at DESC,rowid DESC LIMIT 1",
        [zone], |row|row.get(0),
    ).optional()?;
    if !matches!(state.as_deref(),Some("PLANNED"|"WATCHING"|"REACHED"|"VALID")) {
        return Err(invalid("The original Zone is no longer active."));
    }
    Ok(())
}

pub fn verify_all(conn: &Connection) -> Result<(), AppError> {
    let mut stmt = conn.prepare(
        "SELECT reentry_from_trade_id,decision_id,session_id,candidate_id,occurred_at
         FROM candidate_decisions WHERE reentry_from_trade_id IS NOT NULL"
    )?;
    let rows = stmt.query_map([], |r| Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?,
        r.get::<_,String>(2)?,r.get::<_,Option<String>>(3)?,r.get::<_,String>(4)?)))?;
    for row in rows {
        let (previous,decision,session,zone,at) = row?;
        let zone = zone.ok_or_else(||invalid("Recorded Re-entry is missing its Zone."))?;
        // Strictly decreasing parent clocks rule out cycles, including corrupt archives.
        verify_parent(conn,&previous,&decision,&session,&zone,&at)?;
    }
    Ok(())
}
