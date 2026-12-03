use crate::error::AppError;
use chrono::DateTime;
use rusqlite::{params, Connection, OptionalExtension};
use std::collections::HashSet;

fn invalid(message: &str) -> AppError {
    AppError::Validation(message.into())
}

pub fn validate(conn: &Connection, session: &str, zone: Option<&str>, at: &str, ids: &[String]) -> Result<(), AppError> {
    if ids.is_empty() { return Ok(()); }
    let zone = zone.ok_or_else(|| invalid("Decision evidence requires a Zone."))?;
    if ids.len() > 32 || ids.iter().collect::<HashSet<_>>().len() != ids.len() {
        return Err(invalid("Select at most 32 distinct saved Evidence observations."));
    }
    let at = DateTime::parse_from_rfc3339(at).map_err(|_| invalid("Decision time is unverified."))?;
    let mut stmt = conn.prepare(
        "SELECT occurred_at FROM evidence_observations
         WHERE evidence_id=?1 AND session_id=?2 AND candidate_id=?3 AND trade_id IS NULL"
    )?;
    for id in ids {
        let clock: Option<Option<String>> = stmt.query_row(params![id,session,zone], |row| row.get(0)).optional()?;
        if !clock.flatten().and_then(|s| DateTime::parse_from_rfc3339(&s).ok()).is_some_and(|time| time <= at) {
            return Err(invalid("Selected Evidence must be saved for this Session and Zone before the Decision."));
        }
    }
    Ok(())
}

pub fn read(conn: &Connection, id: &str, count: Option<i64>) -> Result<Option<Vec<String>>, AppError> {
    let Some(count) = count else { return Ok(None); };
    if count == 0 { return Ok(Some(Vec::new())); }
    let mut stmt = conn.prepare(
        "SELECT evidence_id FROM decision_capture_evidence WHERE decision_id=?1 ORDER BY ordinal"
    )?;
    let ids = stmt.query_map([id], |row| row.get(0))?.collect::<Result<Vec<_>,_>>()?;
    if ids.len() as i64 != count { return Err(invalid("Incomplete Decision evidence links.")); }
    Ok(Some(ids))
}

pub fn verify_all(conn: &Connection) -> Result<(), AppError> {
    let orphan: bool = conn.query_row(
        "SELECT EXISTS(SELECT 1 FROM decision_capture_evidence l JOIN candidate_decisions d USING(decision_id)
          WHERE d.capture_evidence_count IS NULL OR l.ordinal >= d.capture_evidence_count)",
        [], |row|row.get(0),
    )?;
    if orphan { return Err(invalid("Decision evidence link has no valid capture slot.")); }
    let mut stmt = conn.prepare(
        "SELECT d.decision_id,d.session_id,d.candidate_id,d.occurred_at,d.capture_evidence_count
         FROM candidate_decisions d
         WHERE d.capture_evidence_count > 0 OR EXISTS (SELECT 1 FROM decision_capture_evidence l WHERE l.decision_id=d.decision_id)"
    )?;
    let decisions = stmt.query_map([], |row| Ok((
        row.get::<_,String>(0)?, row.get::<_,String>(1)?, row.get::<_,Option<String>>(2)?,
        row.get::<_,String>(3)?, row.get::<_,Option<i64>>(4)?
    )))?;
    for row in decisions {
        let (id,session,zone,at,count) = row?;
        let links = read(conn,&id,count)?.unwrap_or_default();
        validate(conn,&session,zone.as_deref(),&at,&links)?;
    }
    Ok(())
}
