use chrono::{DateTime,Utc};
use rusqlite::{params,Connection,OptionalExtension};
use serde::{Deserialize,Serialize};
use uuid::Uuid;
use crate::error::AppError;

#[derive(Debug,Clone,Serialize)]
pub struct DecisionReviewEvent {
 pub review_event_id:String,pub decision_id:String,pub recorded_at_utc:String,pub actor:String,
 pub validity:Option<String>,pub validity_reason:Option<String>,pub observed_context:Option<String>,
 pub observed_at:Option<String>,pub evidence_ids:Vec<String>,pub based_on_event_id:Option<String>,
}
#[derive(Debug,Clone,Deserialize)]
pub struct SaveDecisionReviewInput{
 pub decision_id:String,pub validity:Option<String>,pub validity_reason:Option<String>,
 pub observed_context:Option<String>,pub observed_at:Option<String>,pub evidence_ids:Vec<String>,
 pub based_on_event_id:Option<String>,
}
fn owner(conn:&Connection,id:&str)->Result<(String,Option<String>),AppError>{
 conn.query_row("SELECT session_id,candidate_id FROM candidate_decisions WHERE decision_id=?1 AND decision_type IN ('NO_TRADE','MISSED')",[id],|r|Ok((r.get(0)?,r.get(1)?))).optional()?.ok_or_else(||AppError::Validation("Original NO_TRADE/MISSED decision not found".into()))
}
pub fn list(conn:&Connection,id:&str)->Result<Vec<DecisionReviewEvent>,AppError>{
 owner(conn,id)?;
 let mut stmt=conn.prepare("SELECT review_event_id,decision_id,recorded_at_utc,actor,validity,validity_reason,observed_context,observed_at,evidence_refs_json,based_on_event_id FROM decision_review_events WHERE decision_id=?1 ORDER BY rowid")?;
 let rows=stmt.query_map([id],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?,r.get::<_,String>(2)?,r.get::<_,String>(3)?,r.get::<_,Option<String>>(4)?,r.get::<_,Option<String>>(5)?,r.get::<_,Option<String>>(6)?,r.get::<_,Option<String>>(7)?,r.get::<_,String>(8)?,r.get::<_,Option<String>>(9)?)))?;
 let mut out=vec![];
 for row in rows{let (review_event_id,decision_id,recorded_at_utc,actor,validity,validity_reason,observed_context,observed_at,json,based_on_event_id)=row?;
 out.push(DecisionReviewEvent{review_event_id,decision_id,recorded_at_utc,actor,validity,validity_reason,observed_context,observed_at,evidence_ids:serde_json::from_str(&json)?,based_on_event_id});}
 Ok(out)
}
pub fn save(conn:&mut Connection,input:SaveDecisionReviewInput)->Result<DecisionReviewEvent,AppError>{
 let reason=input.validity_reason.map(|v|v.trim().to_string()).filter(|v|!v.is_empty());
 let context=input.observed_context.map(|v|v.trim().to_string()).filter(|v|!v.is_empty());
 if input.validity.as_deref().is_some_and(|v|!matches!(v,"VALID"|"INVALID"|"UNKNOWN"))|| (input.validity.is_none()&&context.is_none()) || (matches!(input.validity.as_deref(),Some("VALID"|"INVALID"))&&reason.is_none()) || (input.validity.is_none()&&reason.is_some()) || reason.as_ref().is_some_and(|v|v.chars().count()>2000)||context.as_ref().is_some_and(|v|v.chars().count()>2000){return Err(AppError::Validation("Review requires a valid assessment/reason or recorded observed context (max 2000 characters)".into()));}
 let observed_at=match input.observed_at{Some(v)=>{if context.is_none(){return Err(AppError::Validation("Observation time requires observed context".into()));}let dt=DateTime::parse_from_rfc3339(&v).map_err(|_|AppError::Validation("Observation time requires RFC3339 with offset".into()))?;if dt.with_timezone(&Utc)>Utc::now(){return Err(AppError::Validation("Observation cannot be in the future".into()));}Some(dt.to_rfc3339())},None=>None};
 let mut ids=input.evidence_ids;ids.sort();ids.dedup();if ids.len()>100{return Err(AppError::Validation("Too many evidence references".into()));}
 let tx=conn.transaction()?;let (session,candidate)=owner(&tx,&input.decision_id)?;
 let history=list(&tx,&input.decision_id)?;
 if history.last().map(|e|e.review_event_id.as_str())!=input.based_on_event_id.as_deref(){return Err(AppError::Validation("Review changed; reload history before appending".into()));}
 for id in &ids{let valid:bool=tx.query_row("SELECT EXISTS(SELECT 1 FROM evidence_observations WHERE evidence_id=?1 AND session_id=?2 AND candidate_id=?3 AND trade_id IS NULL)",params![id,session,candidate],|r|r.get(0))?;if !valid{return Err(AppError::Validation("Evidence must belong to this decision's Zone and Session; Trade-owned evidence excluded".into()));}}
 let event=DecisionReviewEvent{review_event_id:Uuid::new_v4().to_string(),decision_id:input.decision_id,recorded_at_utc:Utc::now().to_rfc3339(),actor:"LOCAL_USER".into(),validity:input.validity,validity_reason:reason,observed_context:context,observed_at,evidence_ids:ids,based_on_event_id:input.based_on_event_id};
 tx.execute("INSERT INTO decision_review_events(review_event_id,decision_id,recorded_at_utc,actor,validity,validity_reason,observed_context,observed_at,evidence_refs_json,based_on_event_id) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)",params![event.review_event_id,event.decision_id,event.recorded_at_utc,event.actor,event.validity,event.validity_reason,event.observed_context,event.observed_at,serde_json::to_string(&event.evidence_ids)?,event.based_on_event_id])?;
 tx.commit()?;Ok(event)
}
/// Validate every persisted review chain, including JSON evidence ownership.
/// Read-only: never repair or infer missing history during backup/restore.
pub fn verify_all(conn:&Connection)->Result<(),AppError>{
 let mut q=conn.prepare("SELECT DISTINCT decision_id FROM decision_review_events")?;
 let ids=q.query_map([],|r|r.get::<_,String>(0))?.collect::<Result<Vec<_>,_>>()?;
 for id in ids{
  let (session,candidate)=owner(conn,&id)?;
  let mut previous:Option<String>=None;
  for event in list(conn,&id)?{
   if event.based_on_event_id!=previous || event.actor!="LOCAL_USER" || DateTime::parse_from_rfc3339(&event.recorded_at_utc).is_err() || event.validity.as_deref().is_some_and(|v|!matches!(v,"VALID"|"INVALID"|"UNKNOWN")) || (event.validity.is_none()&&event.observed_context.is_none()) || (matches!(event.validity.as_deref(),Some("VALID"|"INVALID"))&&event.validity_reason.as_ref().map_or(true,|v|v.trim().is_empty())) || (event.validity.is_none()&&event.validity_reason.is_some()) || event.observed_context.as_ref().is_some_and(|v|v.trim().is_empty()) || event.observed_at.as_ref().is_some_and(|v|event.observed_context.is_none()||DateTime::parse_from_rfc3339(v).is_err()){
    return Err(AppError::Validation("Invalid decision review history chain".into()));
   }
   let mut seen=std::collections::HashSet::new();
   if event.evidence_ids.len()>100{return Err(AppError::Validation("Too many decision review evidence references".into()));}
   for evidence in &event.evidence_ids{
    let valid:bool=conn.query_row("SELECT EXISTS(SELECT 1 FROM evidence_observations WHERE evidence_id=?1 AND session_id=?2 AND candidate_id=?3 AND trade_id IS NULL)",params![evidence,session,candidate],|r|r.get(0))?;
    if !seen.insert(evidence)||!valid{return Err(AppError::Validation("Invalid decision review evidence ownership".into()));}
   }
   previous=Some(event.review_event_id);
  }
 }
 Ok(())
}
#[cfg(test)]
mod tests{
 use super::*;
 #[test]
 fn explicit_review_history_is_independent_and_rejects_stale_or_foreign_evidence(){
 let mut c=Connection::open_in_memory().unwrap();
 c.execute_batch("PRAGMA foreign_keys=ON; CREATE TABLE candidate_decisions(decision_id TEXT PRIMARY KEY,session_id TEXT,candidate_id TEXT,decision_type TEXT); INSERT INTO candidate_decisions VALUES('d','s','z','MISSED'),('t','s','z','TRADE'); CREATE TABLE evidence_observations(evidence_id TEXT,session_id TEXT,candidate_id TEXT,trade_id TEXT); INSERT INTO evidence_observations VALUES('e','s','z',NULL),('foreign','s','other',NULL),('private','s','z','trade');").unwrap();
 c.execute_batch(include_str!("../migrations/016_decision_review_events.sql")).unwrap();
 let mut req=SaveDecisionReviewInput{decision_id:"d".into(),validity:Some("VALID".into()),validity_reason:Some("Recorded reclaim and risk criteria met".into()),observed_context:None,observed_at:None,evidence_ids:vec!["foreign".into()],based_on_event_id:None};
 assert!(save(&mut c,req.clone()).is_err());req.evidence_ids=vec!["private".into()];assert!(save(&mut c,req.clone()).is_err());req.evidence_ids=vec!["e".into()];let first=save(&mut c,req.clone()).unwrap();assert!(save(&mut c,req.clone()).is_err());
 req.based_on_event_id=Some(first.review_event_id);req.validity=None;req.validity_reason=None;req.observed_context=Some("Observed rejection".into());req.observed_at=Some("2020-01-01T10:00:00Z".into());save(&mut c,req).unwrap();
 let events=list(&c,"d").unwrap();assert_eq!(events.len(),2);assert_eq!(events[0].validity.as_deref(),Some("VALID"));assert!(events[1].validity.is_none());verify_all(&c).unwrap();assert!(list(&c,"t").is_err());assert!(c.execute("DELETE FROM decision_review_events",[]).is_err());assert_eq!(c.query_row("SELECT decision_type FROM candidate_decisions WHERE decision_id='d'",[],|r|r.get::<_,String>(0)).unwrap(),"MISSED");
 c.execute_batch("DROP TRIGGER decision_review_no_update; UPDATE decision_review_events SET evidence_refs_json=\'[\"foreign\"]\' WHERE validity=\'VALID\';").unwrap();assert!(verify_all(&c).is_err());
 }
}
