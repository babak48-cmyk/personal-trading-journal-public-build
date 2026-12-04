use chrono::{DateTime,Utc};
use rusqlite::{params,Connection};
use serde::{Deserialize,Serialize};
use crate::error::AppError;
#[derive(Debug,Clone,Serialize,Deserialize,PartialEq)]
pub struct ContextEvent{
 #[serde(default)] pub labels:std::collections::BTreeMap<String,String>,
 pub event_id:String,pub session_id:String,pub observed_at:String,pub recorded_at:String,
 pub structure:Option<String>,pub volatility:Option<String>,pub phase:Option<String>,pub news:Option<String>,pub note:Option<String>,pub previous_event_id:Option<String>
}
#[derive(Debug,Clone,Deserialize)]
pub struct ContextInput{
 pub session_id:String,pub observed_at:String,pub structure:Option<String>,pub volatility:Option<String>,pub phase:Option<String>,pub news:Option<String>,pub note:Option<String>,pub previous_event_id:Option<String>
}
pub fn list(conn:&Connection,session:&str)->Result<Vec<ContextEvent>,AppError>{
 let mut q=conn.prepare("SELECT event_id,session_id,observed_at,recorded_at,structure,volatility,phase,news,note,previous_event_id FROM market_context_events WHERE session_id=?1 ORDER BY rowid")?;
 let rows=q.query_map([session],|r|Ok(ContextEvent{labels:Default::default(),event_id:r.get(0)?,session_id:r.get(1)?,observed_at:r.get(2)?,recorded_at:r.get(3)?,structure:r.get(4)?,volatility:r.get(5)?,phase:r.get(6)?,news:r.get(7)?,note:r.get(8)?,previous_event_id:r.get(9)?}))?;
 let mut events=rows.collect::<Result<Vec<_>,_>>()?;
 for event in &mut events{resolve_labels(conn,event)?;}
 Ok(events)
}
fn resolve_labels(conn:&Connection,event:&mut ContextEvent)->Result<(),AppError>{
 let has_catalog:bool=conn.query_row("SELECT EXISTS(SELECT 1 FROM sqlite_master WHERE type='table' AND name='market_context_options')",[],|r|r.get(0))?;
 for (dimension,key) in [("structure",&event.structure),("volatility",&event.volatility),("phase",&event.phase),("news",&event.news)]{
  if let Some(key)=key{let label=if has_catalog{conn.query_row("SELECT label FROM market_context_options WHERE dimension=?1 AND option_key=?2",params![dimension,key],|r|r.get::<_,String>(0))?}else{key.clone()};event.labels.insert(dimension.into(),label);}
 }Ok(())
}
/// Human-facing report text excludes technical keys but preserves explicit unknown and absent values.
pub fn display_context(event:Option<&ContextEvent>)->String{
 let Some(event)=event else{return "Not recorded".into()};
 let mut parts=Vec::new();for (dimension,title,key) in [("structure","Market structure",&event.structure),("volatility","Volatility",&event.volatility),("phase","Session phase",&event.phase),("news","News",&event.news)]{let value=if key.is_none(){"Not recorded"}else{event.labels.get(dimension).map(String::as_str).unwrap_or("Label unavailable")};parts.push(format!("{title}: {value}"));}
 if let Some(note)=&event.note{parts.push(format!("Note: {note}"));}parts.push(format!("Observed: {}",event.observed_at));parts.join(" | ")
}
fn valid_value(v:&Option<String>,allowed:&[&str])->bool{v.as_deref().map_or(true,|x|allowed.contains(&x))}
fn valid_fields(conn:&Connection,s:&Option<String>,v:&Option<String>,p:&Option<String>,n:&Option<String>,note:&Option<String>,active_only:bool)->Result<bool,AppError>{
 let has_catalog:bool=conn.query_row("SELECT EXISTS(SELECT 1 FROM sqlite_master WHERE type='table' AND name='market_context_options')",[],|r|r.get(0))?;
 if !has_catalog{return Ok(valid_value(s,&["TREND","RANGE","ROTATION","TRANSITION","OTHER","UNKNOWN"])&&valid_value(v,&["HIGH","NORMAL","LOW","UNKNOWN"])&&valid_value(p,&["OPEN","MID_SESSION","OTHER","UNKNOWN"])&&valid_value(n,&["PRESENT","ABSENT","UNKNOWN"])&&valid_note(s,v,p,n,note));}
 for (dimension,value) in [("structure",s),("volatility",v),("phase",p),("news",n)]{
  if let Some(key)=value{let known:bool=conn.query_row("SELECT EXISTS(SELECT 1 FROM market_context_options WHERE dimension=?1 AND option_key=?2 AND (?3=0 OR active=1))",params![dimension,key,active_only],|r|r.get(0))?;if !known{return Ok(false);}}
 }
 Ok(valid_note(s,v,p,n,note))
}
fn valid_note(s:&Option<String>,v:&Option<String>,p:&Option<String>,n:&Option<String>,note:&Option<String>)->bool{
 note.as_ref().map_or(true,|x|!x.trim().is_empty()&&x.chars().count()<=2000)&&(s.is_some()||v.is_some()||p.is_some()||n.is_some()||note.is_some())
}
#[derive(Debug,Clone,Serialize,Deserialize,PartialEq)]
pub struct ContextOption{pub dimension:String,pub option_key:String,pub label:String,pub active:bool,pub builtin:bool}
pub fn options(conn:&Connection)->Result<Vec<ContextOption>,AppError>{
 let mut q=conn.prepare("SELECT dimension,option_key,label,active,builtin FROM market_context_options ORDER BY dimension,builtin DESC,rowid")?;
 let rows=q.query_map([],|r|Ok(ContextOption{dimension:r.get(0)?,option_key:r.get(1)?,label:r.get(2)?,active:r.get(3)?,builtin:r.get(4)?}))?;
 Ok(rows.collect::<Result<Vec<_>,_>>()?)
}
pub fn add_option(conn:&Connection,dimension:&str,label:&str)->Result<ContextOption,AppError>{
 let label=label.trim();
 if !["structure","volatility","phase","news"].contains(&dimension)||label.is_empty()||label.chars().count()>100||label.chars().any(char::is_control){return Err(AppError::Validation("Invalid context option dimension or label".into()));}
 let key=uuid::Uuid::new_v4().to_string();
 conn.execute("INSERT INTO market_context_options(dimension,option_key,label) VALUES(?1,?2,?3)",params![dimension,key,label])?;
 Ok(ContextOption{dimension:dimension.into(),option_key:key,label:label.into(),active:true,builtin:false})
}
pub fn set_option_active(conn:&Connection,dimension:&str,key:&str,active:bool)->Result<(),AppError>{
 if conn.execute("UPDATE market_context_options SET active=?3 WHERE dimension=?1 AND option_key=?2 AND builtin=0",params![dimension,key,active])?!=1{return Err(AppError::Validation("Unknown or protected context option".into()));}Ok(())
}
pub fn save(conn:&mut Connection,input:ContextInput)->Result<ContextEvent,AppError>{
 let note=input.note.map(|n|n.trim().to_string()).filter(|n|!n.is_empty());
 
 let observed=DateTime::parse_from_rfc3339(&input.observed_at).map_err(|_|AppError::Validation("Observation requires time with UTC offset".into()))?;
 let now=Utc::now();if observed.with_timezone(&Utc)>now{return Err(AppError::Validation("Observation cannot be in the future".into()));}
 let tx=conn.transaction()?;
 if !valid_fields(&tx,&input.structure,&input.volatility,&input.phase,&input.news,&note,true)?{return Err(AppError::Validation("Invalid, inactive or empty observed market context".into()));}
 let (status,opened_at):(String,String)=tx.query_row("SELECT status,opened_at FROM sessions WHERE session_id=?1",[&input.session_id],|r|Ok((r.get(0)?,r.get(1)?)))?;
 if status!="ACTIVE"{return Err(AppError::Validation("Live context capture requires an active Session".into()));}
 let opened=DateTime::parse_from_rfc3339(&opened_at).map_err(|_|AppError::Validation("Session opening time unavailable; context capture cannot verify observation bounds".into()))?;
 if observed<opened{return Err(AppError::Validation("Observation cannot precede Session opening".into()));}
 let history=list(&tx,&input.session_id)?;
 if history.last().map(|e|&e.event_id)!=input.previous_event_id.as_ref(){return Err(AppError::Validation("Context history changed; reload before capture".into()));}
 let mut event=ContextEvent{labels:Default::default(),event_id:uuid::Uuid::new_v4().to_string(),session_id:input.session_id,observed_at:observed.to_rfc3339(),recorded_at:now.to_rfc3339(),structure:input.structure,volatility:input.volatility,phase:input.phase,news:input.news,note,previous_event_id:input.previous_event_id};
 tx.execute("INSERT INTO market_context_events(event_id,session_id,observed_at,recorded_at,structure,volatility,phase,news,note,previous_event_id) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)",params![event.event_id,event.session_id,event.observed_at,event.recorded_at,event.structure,event.volatility,event.phase,event.news,event.note,event.previous_event_id])?;
 resolve_labels(&tx,&mut event)?;
 tx.commit()?;Ok(event)
}
/// Only observations both made and recorded by the original Decision instant are eligible.
pub fn at_decision(conn:&Connection,session:&str,decision:Option<&str>)->Result<Option<ContextEvent>,AppError>{
 let Some(cutoff)=decision.and_then(|v|DateTime::parse_from_rfc3339(v).ok()) else{return Ok(None)};
 let mut best=None;let mut best_time=None;
 for event in list(conn,session)?{let (Ok(observed),Ok(recorded))=(DateTime::parse_from_rfc3339(&event.observed_at),DateTime::parse_from_rfc3339(&event.recorded_at)) else{continue};if observed<=recorded&&recorded<=cutoff&&best_time.as_ref().map_or(true,|t|&observed>=t){best_time=Some(observed);best=Some(event);}}
 Ok(best)
}
pub fn verify_all(conn:&Connection)->Result<(),AppError>{
 let has_catalog:bool=conn.query_row("SELECT EXISTS(SELECT 1 FROM sqlite_master WHERE type='table' AND name='market_context_options')",[],|r|r.get(0))?;
 let has_meta:bool=conn.query_row("SELECT EXISTS(SELECT 1 FROM sqlite_master WHERE type='table' AND name='schema_meta')",[],|r|r.get(0))?;
 if has_meta&&!has_catalog&&crate::db::schema_version(conn)? >= 18{return Err(AppError::Validation("Missing market context option catalog".into()));}
 if has_catalog{
  let catalog=options(conn)?;
  let builtins=[("structure",&["TREND","RANGE","ROTATION","TRANSITION","OTHER","UNKNOWN"][..]),("volatility",&["HIGH","NORMAL","LOW","UNKNOWN"][..]),("phase",&["OPEN","MID_SESSION","OTHER","UNKNOWN"][..]),("news",&["PRESENT","ABSENT","UNKNOWN"][..])];
  for (dimension,keys) in builtins{
   for key in keys{if !catalog.iter().any(|o|o.dimension==dimension&&o.option_key==*key&&o.label==*key&&o.builtin&&o.active){return Err(AppError::Validation("Missing or altered built-in context option".into()));}}
  }
  for o in &catalog{if !builtins.iter().any(|(d,keys)|*d==o.dimension&&(!o.builtin||keys.contains(&o.option_key.as_str())))||o.label.trim()!=o.label||o.label.is_empty()||o.label.chars().count()>100||o.label.chars().any(char::is_control){return Err(AppError::Validation("Invalid context option catalog entry".into()));}}
 }

 let mut q=conn.prepare("SELECT DISTINCT session_id FROM market_context_events")?;
 let sessions=q.query_map([],|r|r.get::<_,String>(0))?.collect::<Result<Vec<_>,_>>()?;
 for session in sessions{
  let mut previous=None;
  for e in list(conn,&session)?{
   let observed=DateTime::parse_from_rfc3339(&e.observed_at);let recorded=DateTime::parse_from_rfc3339(&e.recorded_at);
   if e.previous_event_id!=previous||!valid_fields(conn,&e.structure,&e.volatility,&e.phase,&e.news,&e.note,false)?||!matches!((observed,recorded),(Ok(o),Ok(r)) if o<=r){return Err(AppError::Validation("Invalid market context event chain".into()));}
   previous=Some(e.event_id);
  }
 }Ok(())
}
#[cfg(test)]
mod tests{
 use super::*;
 #[test]
 fn preserves_snapshots_and_rejects_stale_append(){
 let mut c=Connection::open_in_memory().unwrap();
 c.execute_batch("PRAGMA foreign_keys=ON; CREATE TABLE sessions(session_id TEXT PRIMARY KEY,status TEXT,opened_at TEXT); INSERT INTO sessions VALUES('s','ACTIVE','2020-01-01T00:00:00Z');").unwrap();
 c.execute_batch(include_str!("../migrations/017_market_context_events.sql")).unwrap();
 let mut input=ContextInput{session_id:"s".into(),observed_at:"2020-01-01T00:00:00Z".into(),structure:Some("TREND".into()),volatility:None,phase:None,news:None,note:None,previous_event_id:None};
 let mut too_early=input.clone();too_early.observed_at="2019-12-31T23:59:59Z".into();assert!(save(&mut c,too_early).is_err());
 let first=save(&mut c,input.clone()).unwrap();assert!(save(&mut c,input.clone()).is_err());input.previous_event_id=Some(first.event_id.clone());input.structure=Some("RANGE".into());let second=save(&mut c,input).unwrap();assert_eq!(list(&c,"s").unwrap(),vec![first,second]);verify_all(&c).unwrap();assert!(c.execute("DELETE FROM market_context_events",[]).is_err());assert!(at_decision(&c,"s",Some("2021-01-01T00:00:00Z")).unwrap().is_none());assert!(at_decision(&c,"s",None).unwrap().is_none());assert_eq!(at_decision(&c,"s",Some("9999-01-01T00:00:00Z")).unwrap().unwrap().structure.as_deref(),Some("RANGE"));
 }
}

#[cfg(test)]
mod migration18_tests {
 use super::*;
 #[test]
 fn v18_preserves_nonempty_chain_and_inactive_history(){
  let c=Connection::open_in_memory().unwrap();
  c.execute_batch("PRAGMA foreign_keys=ON; CREATE TABLE sessions(session_id TEXT PRIMARY KEY); INSERT INTO sessions VALUES('s');").unwrap();
  c.execute_batch(include_str!("../migrations/017_market_context_events.sql")).unwrap();
  c.execute_batch("INSERT INTO market_context_events(event_id,session_id,observed_at,recorded_at,structure) VALUES('e1','s','2026-01-01T00:00:00Z','2026-01-01T00:00:00Z','TREND');
  INSERT INTO market_context_events(event_id,session_id,observed_at,recorded_at,structure,previous_event_id) VALUES('e2','s','2026-01-01T01:00:00Z','2026-01-01T01:00:00Z','UNKNOWN','e1');").unwrap();
  let before=list(&c,"s").unwrap();
  let tx=c.unchecked_transaction().unwrap();
  tx.execute_batch(include_str!("../migrations/018_market_context_options.sql")).unwrap();
  tx.commit().unwrap();
  assert_eq!(list(&c,"s").unwrap(),before);
  assert_eq!(c.query_row("SELECT COUNT(*) FROM pragma_foreign_key_check",[],|r|r.get::<_,i64>(0)).unwrap(),0);
  assert!(c.execute("DELETE FROM market_context_events WHERE event_id='e1'",[]).is_err());
  assert!(c.execute("UPDATE market_context_options SET active=0 WHERE dimension='structure' AND option_key='UNKNOWN'",[]).is_err());
  c.execute_batch("INSERT INTO market_context_options(dimension,option_key,label) VALUES('structure','custom-1','Compression');
   INSERT INTO market_context_events(event_id,session_id,observed_at,recorded_at,structure,previous_event_id) VALUES('e3','s','2026-01-01T02:00:00Z','2026-01-01T02:00:00Z','custom-1','e2');
   UPDATE market_context_options SET active=0 WHERE dimension='structure' AND option_key='custom-1';").unwrap();
  let historical=list(&c,"s").unwrap().pop().unwrap();assert_eq!(historical.structure.as_deref(),Some("custom-1"));assert_eq!(historical.labels.get("structure").map(String::as_str),Some("Compression"));assert!(display_context(Some(&historical)).contains("Compression"));assert!(!display_context(Some(&historical)).contains("custom-1"));verify_all(&c).unwrap();
  assert!(c.execute("INSERT INTO market_context_events(event_id,session_id,observed_at,recorded_at,structure,previous_event_id) VALUES('e4','s','2026-01-01T03:00:00Z','2026-01-01T03:00:00Z','custom-1','e3')",[]).is_err());
  assert!(c.execute("DELETE FROM market_context_options WHERE option_key='custom-1'",[]).is_err());
  assert_eq!(at_decision(&c,"s",Some("2026-01-01T02:00:00Z")).unwrap().unwrap().event_id,"e3");
 }
}
