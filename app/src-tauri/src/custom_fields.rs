use rusqlite::{params, Connection, OptionalExtension};
use serde::{Deserialize, Serialize};
use crate::error::AppError;

#[derive(Deserialize)]
pub struct RecordSelectInput {
    pub event_id: String,
    pub field_id: String,
    pub owner_stage: String,
    pub owner_id: String,
    pub option_ids: Vec<String>,
}
#[derive(Serialize, PartialEq, Debug)]
pub struct SelectionSnapshot {
    pub option_id: String,
    pub label_at_selection: String,
    pub ordinal: i64,
}
fn invalid(message:&str)->AppError { AppError::Validation(message.into()) }
fn valid_key(s:&str)->bool { !s.is_empty() && s.len()<=128 && !s.chars().any(char::is_control) }

// Do not append a custom review answer after the corresponding review was finalized.
// The check runs in the same transaction as the new immutable value event.
fn ensure_review_writable(conn:&Connection,stage:&str,trade_id:&str)->Result<(),AppError>{
    if stage=="session-review" {
        let status:Option<String>=conn.query_row(
            "SELECT status FROM session_reviews WHERE review_id=?1",
            [trade_id],|row|row.get(0)
        ).optional()?;
        if status.as_deref()==Some("COMPLETED") {
            return Err(invalid("completed session-review custom fields are locked"));
        }
        return Ok(());
    }
    if !matches!(stage,"post-trade-review"|"trade") {return Ok(());}
    let status:Option<String>=conn.query_row(
        "SELECT status FROM trade_reviews WHERE trade_id=?1",
        [trade_id],|row|row.get(0)
    ).optional()?;
    if status.as_deref()==Some("COMPLETED") {
        return Err(invalid("completed trade/review custom fields are locked"));
    }
    Ok(())
}


/// Creates one immutable event and its complete option snapshots in one transaction.
/// Owner existence is validated within the same transaction before event insertion.
pub fn record_select(conn:&mut Connection, input:&RecordSelectInput)->Result<(),AppError> {
    if ![&input.event_id,&input.field_id,&input.owner_stage,&input.owner_id].iter().all(|v|valid_key(v))
        || input.option_ids.is_empty() || input.option_ids.len()>100 {
        return Err(invalid("invalid selection identity or size"));
    }
    let tx=conn.transaction()?;
    let config:Option<(String,String,i64)>=tx.query_row(
        "SELECT field_type,stage,is_active FROM custom_field_definitions WHERE field_id=?1",
        [&input.field_id], |r|Ok((r.get(0)?,r.get(1)?,r.get(2)?))
    ).optional()?;
    let (kind,stage,active)=config.ok_or_else(||invalid("unknown field"))?;
    if active!=1 || stage!=input.owner_stage || !matches!(kind.as_str(),"SINGLE_SELECT"|"MULTI_SELECT")
        || (kind=="SINGLE_SELECT"&&input.option_ids.len()!=1) {
        return Err(invalid("inactive, wrong-stage or invalid select field"));
    }
    // Fail closed: a display-stage label is not sufficient proof of real record ownership.
    // Add new stage mappings only after the corresponding canonical entity is verified.
    let owner_query = match input.owner_stage.as_str() {
        "session" | "premarket-plan" => "SELECT 1 FROM sessions WHERE session_id=?1",
        "candidate" | "zone" => "SELECT 1 FROM candidates WHERE candidate_id=?1",
        "trade" | "post-trade-review" | "execution" => "SELECT 1 FROM trades WHERE trade_id=?1",
        "session-review" => "SELECT 1 FROM session_reviews WHERE review_id=?1",
        _ => return Err(invalid("unsupported custom-field owner stage")),
    };
    let owner_exists: Option<i64> = tx.query_row(owner_query, [&input.owner_id], |r| r.get(0)).optional()?;
    if owner_exists.is_none() {
        return Err(invalid("custom-field owner does not exist"));
    }
    ensure_review_writable(&tx,&input.owner_stage,&input.owner_id)?;
    let mut snapshots=Vec::new();
    for (index,id) in input.option_ids.iter().enumerate() {
        if !valid_key(id) || snapshots.iter().any(|(other,_,_) : &(String,String,i64)|other==id) {
            return Err(invalid("invalid or repeated option"));
        }
        let label:Option<String>=tx.query_row(
            "SELECT label FROM custom_field_options WHERE option_id=?1 AND field_id=?2 AND is_active=1",
            params![id,input.field_id],|r|r.get(0)
        ).optional()?;
        snapshots.push((id.clone(),label.ok_or_else(||invalid("unknown or inactive option"))?,index as i64));
    }
    tx.execute("INSERT INTO custom_field_value_events(event_id,field_id,owner_stage,owner_id,value_type) VALUES(?1,?2,?3,?4,?5)",
        params![input.event_id,input.field_id,input.owner_stage,input.owner_id,kind])?;
    for (id,label,index) in snapshots {
        tx.execute("INSERT INTO custom_field_selection_snapshots(event_id,option_id,label_at_selection,ordinal) VALUES(?1,?2,?3,?4)",
            params![input.event_id,id,label,index])?;
    }
    tx.commit()?;
    Ok(())
}
pub fn read_snapshots(conn:&Connection,event_id:&str)->Result<Vec<SelectionSnapshot>,AppError>{
    if !valid_key(event_id){return Err(invalid("invalid event id"));}
    let mut stmt=conn.prepare("SELECT option_id,label_at_selection,ordinal FROM custom_field_selection_snapshots WHERE event_id=?1 ORDER BY ordinal")?;
    let rows=stmt.query_map([event_id],|r|Ok(SelectionSnapshot{option_id:r.get(0)?,label_at_selection:r.get(1)?,ordinal:r.get(2)?}))?;
    Ok(rows.collect::<Result<Vec<_>,_>>()?)
}
/// Read the latest selection for one real owner without changing historical events.
#[derive(Serialize, PartialEq, Debug)]
pub struct CurrentSelection {
    pub event_id: String,
    pub options: Vec<SelectionSnapshot>,
}
pub fn read_current_selection(conn:&Connection,owner_stage:&str,owner_id:&str,field_id:&str)->Result<Option<CurrentSelection>,AppError>{
    if ![owner_stage,owner_id,field_id].iter().all(|v|valid_key(v)) {
        return Err(invalid("invalid selection lookup key"));
    }
    let event_id:Option<String>=conn.query_row(
        "SELECT event_id FROM custom_field_value_events WHERE owner_stage=?1 AND owner_id=?2 AND field_id=?3 AND value_type IN ('SINGLE_SELECT','MULTI_SELECT') ORDER BY recorded_at DESC, rowid DESC LIMIT 1",
        params![owner_stage,owner_id,field_id],|r|r.get(0)
    ).optional()?;
    event_id.map(|id|Ok(CurrentSelection{options:read_snapshots(conn,&id)?,event_id:id})).transpose()
}


/// Read-only, owner-scoped recent selection events. The event's immutable
/// label snapshots are returned, not today's mutable option labels.
#[derive(Serialize, PartialEq, Debug)]
pub struct HistoricalSelection {
    pub event_id: String,
    pub recorded_at: String,
    pub options: Vec<SelectionSnapshot>,
}
pub fn read_selection_history(
    conn:&Connection,owner_stage:&str,owner_id:&str,field_id:&str,
)->Result<Vec<HistoricalSelection>,AppError>{
    if ![owner_stage,owner_id,field_id].iter().all(|v|valid_key(v)) {
        return Err(invalid("invalid selection history lookup key"));
    }
    // Bounded read avoids slowing down Quick during a long-running journal.
    let mut stmt=conn.prepare(
        "SELECT event_id,recorded_at FROM custom_field_value_events
         WHERE owner_stage=?1 AND owner_id=?2 AND field_id=?3
           AND value_type IN ('SINGLE_SELECT','MULTI_SELECT')
         ORDER BY recorded_at DESC,rowid DESC LIMIT 100"
    )?;
    let matches=stmt.query_map(params![owner_stage,owner_id,field_id],
        |r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?)))?
        .collect::<Result<Vec<_>,_>>()?;
    matches.into_iter().map(|(event_id,recorded_at)|{
        Ok(HistoricalSelection{
            options:read_snapshots(conn,&event_id)?,event_id,recorded_at
        })
    }).collect()
}


#[derive(Deserialize)]
pub struct OptionDefinitionInput {
    pub option_id: String,
    pub field_id: String,
    pub label: String,
    pub display_order: i64,
}
#[derive(Serialize, PartialEq, Debug)]
pub struct ManagedOption {
    pub option_id: String,
    pub label: String,
    pub active: bool,
    pub display_order: i64,
}
pub(crate) fn label_whitespace(c: char) -> bool {
    // ECMAScript trim()/\s includes BOM and excludes U+0085.
    matches!(c, '\t'..='\r' | ' ' | '\u{00a0}' | '\u{1680}' | '\u{2000}'..='\u{200a}'
        | '\u{2028}' | '\u{2029}' | '\u{202f}' | '\u{205f}' | '\u{3000}' | '\u{feff}')
}

pub(crate) fn valid_label(label:&str)->bool {
    label.len() <= 240
        && !label.chars().any(char::is_control)
        && !label.trim_matches(label_whitespace).is_empty()
}

pub(crate) fn normalized_label(label: &str) -> String {
    let normalizer = icu_normalizer::ComposingNormalizerBorrowed::new_nfkc();
    normalizer.normalize(label)
        .split(label_whitespace)
        .filter(|part| !part.is_empty())
        .collect::<Vec<_>>()
        .join(" ")
        .to_lowercase()
}
fn ensure_unique_option_label(conn:&Connection,field_id:&str,except_id:&str,label:&str)->Result<(),AppError>{
    let mut stmt=conn.prepare("SELECT label FROM custom_field_options WHERE field_id=?1 AND option_id<>?2 AND is_active=1")?;
    let labels=stmt.query_map(params![field_id,except_id],|r|r.get::<_,String>(0))?;
    let requested=normalized_label(label);
    for existing in labels {
        if normalized_label(&existing?)==requested{return Err(invalid("another active option already uses this label"));}
    }
    Ok(())
}
fn ensure_unique_field_label(conn:&Connection,stage:&str,except_id:&str,label:&str)->Result<(),AppError>{
    let mut stmt=conn.prepare("SELECT label FROM custom_field_definitions WHERE stage=?1 AND field_id<>?2 AND is_active=1")?;
    let labels=stmt.query_map(params![stage,except_id],|r|r.get::<_,String>(0))?;
    let requested=normalized_label(label);
    for existing in labels {
        if normalized_label(&existing?)==requested{return Err(invalid("another active field in this stage already uses this label"));}
    }
    Ok(())
}
/// Explicit create; never repurpose an existing historical option ID.
pub fn create_option(conn:&mut Connection,input:&OptionDefinitionInput)->Result<(),AppError>{
    if !valid_key(&input.option_id)||!valid_key(&input.field_id)||!valid_label(&input.label)||input.display_order<0 {
        return Err(invalid("invalid option definition"));
    }
    let tx=conn.transaction()?;
    let kind:Option<(String,i64)>=tx.query_row(
        "SELECT field_type,is_active FROM custom_field_definitions WHERE field_id=?1",
        [&input.field_id],|r|Ok((r.get(0)?,r.get(1)?))
    ).optional()?;
    match kind {
        Some((kind,1)) if matches!(kind.as_str(),"SINGLE_SELECT"|"MULTI_SELECT")=>{},
        _=>return Err(invalid("options require an active select field")),
    };
    ensure_unique_option_label(&tx,&input.field_id,&input.option_id,&input.label)?;
    tx.execute("INSERT INTO custom_field_options(option_id,field_id,label,display_order) VALUES(?1,?2,?3,?4)",
        params![input.option_id,input.field_id,input.label.trim_matches(label_whitespace),input.display_order])?;
    tx.commit()?;
    Ok(())
}
/// Rename/deactivate changes future selection only; immutable snapshots remain unchanged.
pub fn edit_option(conn:&mut Connection,field_id:&str,option_id:&str,label:&str,active:bool,order:i64)->Result<(),AppError>{
    if !valid_key(field_id)||!valid_key(option_id)||!valid_label(label)||order<0 {
        return Err(invalid("invalid option edit"));
    }
    let tx=conn.transaction()?;
    if active {ensure_unique_option_label(&tx,field_id,option_id,label)?;}
    if !active {
        let must_keep:i64=tx.query_row(
            "SELECT count(*) FROM custom_field_definitions WHERE field_id=?1 AND is_active=1 AND is_required=1",
            [field_id],|r|r.get(0)
        )?;
        let other_active:i64=tx.query_row(
            "SELECT count(*) FROM custom_field_options WHERE field_id=?1 AND option_id<>?2 AND is_active=1",
            params![field_id,option_id],|r|r.get(0)
        )?;
        if must_keep>0 && other_active==0 {
            return Err(invalid("cannot remove final active option from a required field"));
        }
    }
    let changed=tx.execute(
        "UPDATE custom_field_options SET label=?1,is_active=?2,display_order=?3 WHERE field_id=?4 AND option_id=?5",
        params![label.trim_matches(label_whitespace),if active {1} else {0},order,field_id,option_id])?;
    if changed!=1 {return Err(invalid("unknown option or field"));}
    tx.commit()?;
    Ok(())
}
pub fn list_options(conn:&Connection,field_id:&str)->Result<Vec<ManagedOption>,AppError>{
    if !valid_key(field_id){return Err(invalid("invalid field id"));}
    let mut stmt=conn.prepare("SELECT option_id,label,is_active,display_order FROM custom_field_options WHERE field_id=?1 ORDER BY display_order,option_id")?;
    let rows=stmt.query_map([field_id],|r|Ok(ManagedOption{
        option_id:r.get(0)?,label:r.get(1)?,active:r.get::<_,i64>(2)?==1,display_order:r.get(3)?
    }))?;
    Ok(rows.collect::<Result<Vec<_>,_>>()?)
}


#[derive(Deserialize)]
pub struct CustomFieldDefinitionInput {
    pub field_id: String,
    pub stage: String,
    pub field_type: String,
    pub label: String,
    pub help_text: String,
    pub required: bool,
    pub display_order: i64,
}
#[derive(Serialize, PartialEq, Debug)]
pub struct ManagedField {
    pub field_id: String,
    pub stage: String,
    pub field_type: String,
    pub label: String,
    pub help_text: String,
    pub required: bool,
    pub active: bool,
    pub display_order: i64,
}
pub(crate) fn supported_stage(stage:&str)->bool {
    matches!(stage,"session"|"premarket-plan"|"candidate"|"zone"|"trade"|"post-trade-review"|"execution"|"session-review")
}
fn supported_type(kind:&str)->bool {
    matches!(kind,"TEXT"|"NUMBER"|"DATE"|"BOOLEAN"|"SINGLE_SELECT"|"MULTI_SELECT")
}
pub fn create_custom_field(conn:&mut Connection,input:&CustomFieldDefinitionInput)->Result<(),AppError>{
    // Distinguish each deterministic, pre-transaction validation failure without
    // echoing the user's label/help contents or changing the write contract.
    if !valid_key(&input.field_id) {
        return Err(invalid("custom field ID must be 1–128 UTF-8 bytes without control characters"));
    }
    if !supported_stage(&input.stage) {
        return Err(invalid("unsupported custom field stage"));
    }
    if !supported_type(&input.field_type) {
        return Err(invalid("unsupported custom field type"));
    }
    if !valid_label(&input.label) {
        return Err(invalid("custom field label must be nonempty and at most 240 UTF-8 bytes, without control characters"));
    }
    if input.help_text.len()>240 || input.help_text.chars().any(char::is_control) {
        return Err(invalid("custom field help text must be at most 240 UTF-8 bytes, without control characters"));
    }
    if input.display_order<0 {
        return Err(invalid("custom field display order must not be negative"));
    }
    let tx=conn.transaction()?;
    if input.required && matches!(input.field_type.as_str(),"SINGLE_SELECT"|"MULTI_SELECT"){return Err(invalid("create select field as optional, add choices, then require it"));}
    ensure_unique_field_label(&tx,&input.stage,&input.field_id,&input.label)?;
    tx.execute("INSERT INTO custom_field_definitions(field_id,stage,field_type,label,help_text,is_required,display_order) VALUES(?1,?2,?3,?4,?5,?6,?7)",
        params![input.field_id,input.stage,input.field_type,input.label.trim_matches(label_whitespace),input.help_text,if input.required {1} else {0},input.display_order])?;
    tx.commit()?;
    Ok(())
}
/// Only presentation and future use are editable: identity/stage/type and old events stay intact.
pub fn edit_custom_field(conn:&mut Connection,field_id:&str,label:&str,help_text:&str,required:bool,active:bool,order:i64)->Result<(),AppError>{
    if !valid_key(field_id)||!valid_label(label)||help_text.len()>240||help_text.chars().any(char::is_control)||order<0{
        return Err(invalid("invalid field edit"));
    }
    let tx=conn.transaction()?;
    let stage:String=tx.query_row("SELECT stage FROM custom_field_definitions WHERE field_id=?1",[field_id],|r|r.get(0))?;
    if active {ensure_unique_field_label(&tx,&stage,field_id,label)?;}
    // A required select field must have an active choice, or Quick could never be completed.
    if required && active {
        let choice_count:i64=tx.query_row(
            "SELECT count(*) FROM custom_field_options WHERE field_id=?1 AND is_active=1",
            [field_id],|r|r.get(0)
        )?;
        let kind:String=tx.query_row("SELECT field_type FROM custom_field_definitions WHERE field_id=?1",
            [field_id],|r|r.get(0)).map_err(|_|invalid("unknown custom field"))?;
        if matches!(kind.as_str(),"SINGLE_SELECT"|"MULTI_SELECT") && choice_count==0 {
            return Err(invalid("required select field needs at least one active option"));
        }
    }
    let changed=tx.execute("UPDATE custom_field_definitions SET label=?1,help_text=?2,is_required=?3,is_active=?4,display_order=?5 WHERE field_id=?6",
        params![label.trim_matches(label_whitespace),help_text,if required {1} else {0},if active {1} else {0},order,field_id])?;
    if changed!=1 {return Err(invalid("unknown custom field"));}
    tx.commit()?;
    Ok(())
}
/// Atomically move one custom field within its own stage. Reordering changes
/// presentation metadata only; no event, answer or selection snapshot is edited.
pub fn move_custom_field(conn:&mut Connection,field_id:&str,direction:i64)->Result<(),AppError>{
    if !valid_key(field_id)||!matches!(direction,-1|1){return Err(invalid("invalid field move"));}
    let tx=conn.transaction()?;
    let stage:String=tx.query_row("SELECT stage FROM custom_field_definitions WHERE field_id=?1",
        [field_id],|row|row.get(0)).map_err(|_|invalid("unknown custom field"))?;
    let mut stmt=tx.prepare("SELECT field_id FROM custom_field_definitions WHERE stage=?1 ORDER BY display_order,field_id")?;
    let mut ids=stmt.query_map([&stage],|row|row.get::<_,String>(0))?
        .collect::<Result<Vec<_>,_>>()?;
    drop(stmt);
    let at=ids.iter().position(|id|id==field_id).ok_or_else(||invalid("custom field not in stage"))?;
    let dest=at as i64+direction;
    if dest<0||dest>=ids.len() as i64{return Err(invalid("custom field already at order boundary"));}
    ids.swap(at,dest as usize);
    for (order,id) in ids.iter().enumerate(){
        tx.execute("UPDATE custom_field_definitions SET display_order=?1 WHERE field_id=?2",
            params![order as i64,id])?;
    }
    tx.commit()?;
    Ok(())
}

/// Atomically reorder options inside one select field, including retired
/// options. Existing option IDs and immutable historical selection labels stay.
pub fn move_custom_field_option(conn:&mut Connection,field_id:&str,option_id:&str,direction:i64)->Result<(),AppError>{
    if !valid_key(field_id)||!valid_key(option_id)||!matches!(direction,-1|1){
        return Err(invalid("invalid option move"));
    }
    let tx=conn.transaction()?;
    let mut stmt=tx.prepare("SELECT option_id FROM custom_field_options WHERE field_id=?1 ORDER BY display_order,option_id")?;
    let mut ids=stmt.query_map([field_id],|row|row.get::<_,String>(0))?
        .collect::<Result<Vec<_>,_>>()?;
    drop(stmt);
    let at=ids.iter().position(|id|id==option_id).ok_or_else(||invalid("option does not belong to field"))?;
    let dest=at as i64+direction;
    if dest<0||dest>=ids.len() as i64{return Err(invalid("option already at order boundary"));}
    ids.swap(at,dest as usize);
    for (order,id) in ids.iter().enumerate(){
        tx.execute("UPDATE custom_field_options SET display_order=?1 WHERE field_id=?2 AND option_id=?3",
            params![order as i64,field_id,id])?;
    }
    tx.commit()?;
    Ok(())
}

pub fn list_custom_fields(conn:&Connection)->Result<Vec<ManagedField>,AppError>{
    let mut stmt=conn.prepare("SELECT field_id,stage,field_type,label,help_text,is_required,is_active,display_order FROM custom_field_definitions ORDER BY stage,display_order,field_id")?;
    let rows=stmt.query_map([],|r|Ok(ManagedField{
        field_id:r.get(0)?,stage:r.get(1)?,field_type:r.get(2)?,label:r.get(3)?,help_text:r.get(4)?,
        required:r.get::<_,i64>(5)?==1,active:r.get::<_,i64>(6)?==1,display_order:r.get(7)?
    }))?;
    Ok(rows.collect::<Result<Vec<_>,_>>()?)
}


/// Read-only preflight: never delete an existing custom-field value or snapshot.
#[derive(Serialize, PartialEq, Debug)]
pub struct CleanupPreflight {
    pub field_id: String,
    pub label: String,
    pub stage: String,
    pub option_count: i64,
    pub event_count: i64,
    pub snapshot_count: i64,
    pub eligible_unused_definition: bool,
}
pub fn cleanup_preflight(conn:&Connection,field_id:&str)->Result<CleanupPreflight,AppError>{
    if !valid_key(field_id){return Err(invalid("invalid cleanup field ID"));}
    let (label,stage):(String,String)=conn.query_row(
        "SELECT label,stage FROM custom_field_definitions WHERE field_id=?1",
        [field_id],|r|Ok((r.get(0)?,r.get(1)?))
    ).map_err(|_|invalid("custom field not found"))?;
    let option_count:i64=conn.query_row(
        "SELECT COUNT(*) FROM custom_field_options WHERE field_id=?1",[field_id],|r|r.get(0))?;
    let event_count:i64=conn.query_row(
        "SELECT COUNT(*) FROM custom_field_value_events WHERE field_id=?1",[field_id],|r|r.get(0))?;
    let snapshot_count:i64=conn.query_row(
        "SELECT COUNT(*) FROM custom_field_selection_snapshots s JOIN custom_field_value_events e ON e.event_id=s.event_id WHERE e.field_id=?1",
        [field_id],|r|r.get(0))?;
    Ok(CleanupPreflight{field_id:field_id.to_string(),label,stage,option_count,event_count,snapshot_count,eligible_unused_definition:event_count==0&&snapshot_count==0})
}
/// Only unused field definitions may be physically removed. Recorded history is NEVER purged.
/// Rechecking under a single write transaction prevents a stale preflight from deleting data.
pub fn cleanup_unused_definition(conn:&mut Connection,field_id:&str,confirmation:&str)->Result<(),AppError>{
    if confirmation!="DELETE"{return Err(invalid("type DELETE to confirm irreversible field deletion"));}
    let tx=conn.transaction()?;
    let report=cleanup_preflight(&tx,field_id)?;
    if !report.eligible_unused_definition {
        return Err(invalid("field has saved values: history is protected; use Deactivate. Historical test-data purge is not implemented"));
    }
    tx.execute("DELETE FROM custom_field_options WHERE field_id=?1",[field_id])?;
    let n=tx.execute("DELETE FROM custom_field_definitions WHERE field_id=?1",[field_id])?;
    if n!=1{return Err(invalid("field deletion did not affect exactly one definition"));}
    tx.commit()?;
    Ok(())
}

#[derive(Deserialize)]
pub struct TypedValueInput {
    pub event_id: String,
    pub field_id: String,
    pub owner_stage: String,
    pub owner_id: String,
    pub text_value: Option<String>,
    pub number_value: Option<f64>,
    pub boolean_value: Option<bool>,
    pub date_value: Option<String>,
}
fn canonical_owner_query(stage:&str)->Option<&'static str> {
    match stage {
        "session" | "premarket-plan" => Some("SELECT 1 FROM sessions WHERE session_id=?1"),
        "candidate" | "zone" => Some("SELECT 1 FROM candidates WHERE candidate_id=?1"),
        "trade" | "post-trade-review" | "execution" => Some("SELECT 1 FROM trades WHERE trade_id=?1"),
        "session-review" => Some("SELECT 1 FROM session_reviews WHERE review_id=?1"),
        _ => None,
    }
}
pub(crate) fn valid_calendar_date(value:&str)->bool {
    let b=value.as_bytes();
    if b.len()!=10 || b[4]!=b'-' || b[7]!=b'-'
        || !b.iter().enumerate().all(|(i,c)|i==4||i==7||c.is_ascii_digit()) {return false;}
    let year=match value[0..4].parse::<u32>() {Ok(y)=>y,Err(_)=>return false};
    let month=match value[5..7].parse::<u32>() {Ok(m)=>m,Err(_)=>return false};
    let day=match value[8..10].parse::<u32>() {Ok(d)=>d,Err(_)=>return false};
    if year==0 || !(1..=12).contains(&month) {return false;}
    let leap=year%4==0 && (year%100!=0 || year%400==0);
    let max_day=match month {2=>if leap {29} else {28},4|6|9|11=>30,_=>31};
    (1..=max_day).contains(&day)
}
#[derive(Serialize,PartialEq,Debug)]
pub struct CurrentTypedValue {
    pub event_id:String,
    pub value_type:String,
    pub text_value:Option<String>,
    pub number_value:Option<f64>,
    pub boolean_value:Option<bool>,
    pub date_value:Option<String>,
}
pub fn read_current_typed_value(conn:&Connection,owner_stage:&str,owner_id:&str,field_id:&str)->Result<Option<CurrentTypedValue>,AppError>{
    if ![owner_stage,owner_id,field_id].iter().all(|v|valid_key(v)) {return Err(invalid("invalid typed lookup key"));}
    let found=conn.query_row(
        "SELECT event_id,value_type,text_value,number_value,boolean_value,date_value FROM custom_field_value_events WHERE owner_stage=?1 AND owner_id=?2 AND field_id=?3 AND value_type IN ('TEXT','NUMBER','BOOLEAN','DATE') ORDER BY recorded_at DESC,rowid DESC LIMIT 1",
        params![owner_stage,owner_id,field_id],|r|Ok(CurrentTypedValue{
            event_id:r.get(0)?,value_type:r.get(1)?,text_value:r.get(2)?,
            number_value:r.get(3)?,boolean_value:r.get::<_,Option<i64>>(4)?.map(|v|v==1),date_value:r.get(5)?
        })
    ).optional()?;
    Ok(found)
}
/// Read-only immutable typed-value history, with the same scoped/bounded contract
/// as selection history. The current field definition is not a historical label snapshot.
#[derive(Serialize,PartialEq,Debug)]
pub struct HistoricalTypedValue {
    pub recorded_at:String,
    #[serde(flatten)]
    pub value:CurrentTypedValue,
}
pub fn read_typed_history(conn:&Connection,owner_stage:&str,owner_id:&str,field_id:&str)->Result<Vec<HistoricalTypedValue>,AppError>{
    if ![owner_stage,owner_id,field_id].iter().all(|v|valid_key(v)) {
        return Err(invalid("invalid typed history lookup key"));
    }
    let mut stmt=conn.prepare(
        "SELECT event_id,value_type,text_value,number_value,boolean_value,date_value,recorded_at
         FROM custom_field_value_events
         WHERE owner_stage=?1 AND owner_id=?2 AND field_id=?3
           AND value_type IN ('TEXT','NUMBER','BOOLEAN','DATE')
         ORDER BY recorded_at DESC,rowid DESC LIMIT 100"
    )?;
    let rows=stmt.query_map(params![owner_stage,owner_id,field_id],|r|Ok(HistoricalTypedValue{
        recorded_at:r.get(6)?,
        value:CurrentTypedValue{
            event_id:r.get(0)?,value_type:r.get(1)?,text_value:r.get(2)?,
            number_value:r.get(3)?,boolean_value:r.get::<_,Option<i64>>(4)?.map(|v|v==1),date_value:r.get(5)?
        }
    }))?;
    Ok(rows.collect::<Result<Vec<_>,_>>()?)
}
pub fn record_typed_value(conn:&mut Connection,input:&TypedValueInput)->Result<(),AppError>{
    if ![&input.event_id,&input.field_id,&input.owner_stage,&input.owner_id].iter().all(|v|valid_key(v)) {
        return Err(invalid("invalid value identity"));
    }
    let tx=conn.transaction()?;
    let config:Option<(String,String,i64)>=tx.query_row(
        "SELECT field_type,stage,is_active FROM custom_field_definitions WHERE field_id=?1",
        [&input.field_id],|r|Ok((r.get(0)?,r.get(1)?,r.get(2)?))
    ).optional()?;
    let (kind,stage,active)=config.ok_or_else(||invalid("unknown custom field"))?;
    if active!=1 || stage!=input.owner_stage || !matches!(kind.as_str(),"TEXT"|"NUMBER"|"DATE"|"BOOLEAN"){
        return Err(invalid("inactive, wrong-stage or unsupported typed field"));
    }
    let owner_sql=canonical_owner_query(&input.owner_stage).ok_or_else(||invalid("unsupported owner stage"))?;
    let owner:Option<i64>=tx.query_row(owner_sql,[&input.owner_id],|r|r.get(0)).optional()?;
    if owner.is_none(){return Err(invalid("custom-field owner does not exist"));}
    ensure_review_writable(&tx,&input.owner_stage,&input.owner_id)?;
    let text_value=if kind=="TEXT" {input.text_value.as_deref()} else {None};
    let number_value=if kind=="NUMBER" {input.number_value} else {None};
    let boolean_value=if kind=="BOOLEAN" {input.boolean_value.map(i64::from)} else {None};
    let date_value=if kind=="DATE" {input.date_value.as_deref()} else {None};
    let count=[input.text_value.is_some(),input.number_value.is_some(),input.boolean_value.is_some(),input.date_value.is_some()]
        .iter().filter(|v|**v).count();
    if count!=1 || (kind=="TEXT" && text_value.map_or(true,|v|v.trim().is_empty() || v.len()>4000 || v.chars().any(char::is_control)))
        || (kind=="NUMBER" && number_value.map_or(true,|v|!v.is_finite()))
        || (kind=="BOOLEAN" && boolean_value.is_none())
        || (kind=="DATE" && date_value.map_or(true,|v|!valid_calendar_date(v))) {
        return Err(invalid("invalid or mismatched typed value"));
    }
    tx.execute("INSERT INTO custom_field_value_events(event_id,field_id,owner_stage,owner_id,value_type,text_value,number_value,boolean_value,date_value) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9)",
        params![input.event_id,input.field_id,input.owner_stage,input.owner_id,kind,text_value,number_value,boolean_value,date_value])?;
    tx.commit()?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn selection_history_reads_immutable_snapshots_per_owner_and_field() {
        let c=Connection::open_in_memory().unwrap();
        crate::db::migrate(&c).unwrap();
        c.execute("INSERT INTO custom_field_definitions(field_id,stage,field_type,label) VALUES('focus','session','SINGLE_SELECT','Focus')",[]).unwrap();
        c.execute("INSERT INTO custom_field_options(option_id,field_id,label) VALUES('range','focus','Range reversal')",[]).unwrap();
        c.execute("INSERT INTO custom_field_value_events(event_id,field_id,owner_stage,owner_id,value_type,recorded_at) VALUES('evt-old','focus','session','owner-a','SINGLE_SELECT','2026-11-19T00:00:00Z')",[]).unwrap();
        c.execute("INSERT INTO custom_field_selection_snapshots(event_id,option_id,label_at_selection,ordinal) VALUES('evt-old','range','Range reversal',0)",[]).unwrap();
        c.execute("UPDATE custom_field_options SET label='Range reversal UPDATED TEST' WHERE option_id='range'",[]).unwrap();
        c.execute("INSERT INTO custom_field_value_events(event_id,field_id,owner_stage,owner_id,value_type,recorded_at) VALUES('evt-new','focus','session','owner-a','SINGLE_SELECT','2026-11-19T01:00:00Z')",[]).unwrap();
        c.execute("INSERT INTO custom_field_selection_snapshots(event_id,option_id,label_at_selection,ordinal) VALUES('evt-new','range','Range reversal UPDATED TEST',0)",[]).unwrap();
        c.execute("INSERT INTO custom_field_value_events(event_id,field_id,owner_stage,owner_id,value_type) VALUES('other','focus','session','owner-b','SINGLE_SELECT')",[]).unwrap();
        c.execute("INSERT INTO custom_field_selection_snapshots(event_id,option_id,label_at_selection,ordinal) VALUES('other','range','Other owner',0)",[]).unwrap();
        let history=read_selection_history(&c,"session","owner-a","focus").unwrap();
        assert_eq!(history.len(),2);
        assert_eq!(history[0].event_id,"evt-new");
        assert_eq!(history[0].options[0].label_at_selection,"Range reversal UPDATED TEST");
        assert_eq!(history[1].event_id,"evt-old");
        assert_eq!(history[1].options[0].label_at_selection,"Range reversal");
        assert!(read_selection_history(&c,"session","owner-b","focus").unwrap().iter().all(|e|e.event_id!="evt-old"));
        assert!(read_selection_history(&c,"session","owner-a","another-field").unwrap().is_empty());
        assert_eq!(crate::db::foreign_key_violation_count(&c).unwrap(),0);
    }
    #[test]
    fn invalid_custom_definition_reports_exact_prewrite_field_without_leaking_values() {
        let mut c=Connection::open_in_memory().unwrap();
        crate::db::migrate(&c).unwrap();
        let base=CustomFieldDefinitionInput {
            field_id:"diagnostic-select".into(),stage:"session".into(),
            field_type:"SINGLE_SELECT".into(),label:"Session Focus TEST".into(),
            help_text:"Select the main focus for this session".into(),
            required:false,display_order:0
        };
        let bad_type=CustomFieldDefinitionInput {field_type:"INVALID".into(),..base};
        let error=create_custom_field(&mut c,&bad_type).unwrap_err().to_string();
        assert!(error.contains("unsupported custom field type"));
        assert!(!error.contains("Session Focus TEST"));
        let bad_help=CustomFieldDefinitionInput {
            help_text:"x".repeat(241),field_type:"SINGLE_SELECT".into(),..bad_type
        };
        let error=create_custom_field(&mut c,&bad_help).unwrap_err().to_string();
        assert!(error.contains("help text"));
        assert!(!error.contains("x".repeat(241).as_str()));
        assert!(list_custom_fields(&c).unwrap().is_empty());
    }
    #[test]
    fn a_new_optional_single_select_can_be_created_before_any_choices() {
        let mut c=Connection::open_in_memory().unwrap();
        crate::db::migrate(&c).unwrap();
        create_custom_field(&mut c,&CustomFieldDefinitionInput {
            field_id:"6d6febf2-47d0-49e7-93ae-d102b02b4995".into(),
            stage:"session".into(),field_type:"SINGLE_SELECT".into(),
            label:"Session Focus TEST".into(),
            help_text:"Select the main focus for this session".into(),
            required:false,display_order:0
        }).unwrap();
        let stored=list_custom_fields(&c).unwrap();
        let created=stored.iter().find(|f|f.label=="Session Focus TEST").unwrap();
        assert_eq!(created.field_type,"SINGLE_SELECT");
        assert!(!created.required);
        assert!(list_options(&c,&created.field_id).unwrap().is_empty());
    }
    #[test]
    fn required_select_cannot_be_left_without_active_choices() {
        let mut c=Connection::open_in_memory().unwrap();
        crate::db::migrate(&c).unwrap();
        create_custom_field(&mut c,&CustomFieldDefinitionInput{
            field_id:"required-context".into(),stage:"session".into(),field_type:"SINGLE_SELECT".into(),
            label:"Context".into(),help_text:"".into(),required:false,display_order:0
        }).unwrap();
        assert!(edit_custom_field(&mut c,"required-context","Context","",true,true,0).is_err());
        create_option(&mut c,&OptionDefinitionInput{
            option_id:"choice".into(),field_id:"required-context".into(),label:"One".into(),display_order:0
        }).unwrap();
        edit_custom_field(&mut c,"required-context","Context","",true,true,0).unwrap();
        assert!(edit_option(&mut c,"required-context","choice","One",false,0).is_err());
        assert!(list_options(&c,"required-context").unwrap()[0].active);
    }
    #[test]
    fn select_field_new_package_a_lifecycle_on_in_memory_db() {
        // End-to-end regression for the previously failed T06 creation shape.
        // No user profile, migration of a real database, or installer is touched.
        let mut db=Connection::open_in_memory().unwrap();
        crate::db::migrate(&db).unwrap();
        db.execute("INSERT INTO workspaces(workspace_id,name,created_at) VALUES('qa-w','QA','2026-11-19')",[]).unwrap();
        db.execute("INSERT INTO instruments(instrument_id,workspace_id,symbol,tick_size,point_value) VALUES('qa-i','qa-w','ES',0.25,50)",[]).unwrap();
        db.execute("INSERT INTO sessions(session_id,workspace_id,instrument_id,session_date,environment,opened_at,status,created_at,updated_at) VALUES('qa-s','qa-w','qa-i','2026-11-19','DEMO','2026-11-19','DRAFT','2026-11-19','2026-11-19')",[]).unwrap();
        create_custom_field(&mut db,&CustomFieldDefinitionInput {
            field_id:"qa-focus".into(),stage:"session".into(),field_type:"SINGLE_SELECT".into(),
            label:"Session Focus TEST".into(),
            help_text:"Select the main focus for this session".into(),
            required:false,display_order:0
        }).unwrap();
        assert!(list_options(&db,"qa-focus").unwrap().is_empty());
        assert!(edit_custom_field(&mut db,"qa-focus","Session Focus TEST","Select the main focus for this session",true,true,0).is_err());
        create_option(&mut db,&OptionDefinitionInput {
            option_id:"qa-option".into(),field_id:"qa-focus".into(),label:"  Trading Plan  ".into(),display_order:0
        }).unwrap();
        assert_eq!(list_options(&db,"qa-focus").unwrap()[0].label,"Trading Plan");
        edit_custom_field(&mut db,"qa-focus","Session Focus TEST","Select the main focus for this session",true,true,0).unwrap();
        assert!(list_custom_fields(&db).unwrap().iter().any(|f|f.field_id=="qa-focus" && f.required));
        record_select(&mut db,&RecordSelectInput {
            event_id:"qa-event".into(),field_id:"qa-focus".into(),owner_stage:"session".into(),
            owner_id:"qa-s".into(),option_ids:vec!["qa-option".into()]
        }).unwrap();
        let before=read_current_selection(&db,"session","qa-s","qa-focus").unwrap().unwrap();
        assert_eq!(before.event_id,"qa-event");
        assert_eq!(before.options[0].label_at_selection,"Trading Plan");
        assert!(edit_option(&mut db,"qa-focus","qa-option","Trading Plan",false,0).is_err());
        create_option(&mut db,&OptionDefinitionInput {
            option_id:"qa-next".into(),field_id:"qa-focus".into(),label:"Other Focus".into(),display_order:1
        }).unwrap();
        edit_option(&mut db,"qa-focus","qa-option","Updated Label",false,0).unwrap();
        assert_eq!(read_current_selection(&db,"session","qa-s","qa-focus").unwrap().unwrap(),before);
        assert_eq!(crate::db::integrity_check(&db).unwrap(),"ok");
        assert_eq!(crate::db::foreign_key_violation_count(&db).unwrap(),0);
    }
    #[test]
    fn custom_field_end_to_end_runs_on_disposable_database_only() {
        let mut c=Connection::open_in_memory().unwrap();
        crate::db::migrate(&c).unwrap();
        c.execute("INSERT INTO workspaces(workspace_id,name,created_at) VALUES('demo-w','DEMO','2026-10-16')",[]).unwrap();
        c.execute("INSERT INTO instruments(instrument_id,workspace_id,symbol,tick_size,point_value) VALUES('demo-i','demo-w','ES',0.25,50)",[]).unwrap();
        c.execute("INSERT INTO sessions(session_id,workspace_id,instrument_id,session_date,environment,opened_at,status,created_at,updated_at) VALUES('demo-s','demo-w','demo-i','2026-10-16','DEMO','2026-10-16','DRAFT','2026-10-16','2026-10-16')",[]).unwrap();
        create_custom_field(&mut c,&CustomFieldDefinitionInput {
            field_id:"market-context".into(),stage:"session".into(),field_type:"SINGLE_SELECT".into(),
            label:"Market context".into(),help_text:"Only at session stage".into(),required:false,display_order:0
        }).unwrap();
        create_option(&mut c,&OptionDefinitionInput{
            option_id:"trend".into(),field_id:"market-context".into(),label:"Trending".into(),display_order:0
        }).unwrap();
        record_select(&mut c,&RecordSelectInput{
            event_id:"event-a".into(),field_id:"market-context".into(),owner_stage:"session".into(),
            owner_id:"demo-s".into(),option_ids:vec!["trend".into()]
        }).unwrap();
        edit_option(&mut c,"market-context","trend","Directional",false,1).unwrap();
        let before=read_current_selection(&c,"session","demo-s","market-context").unwrap().unwrap();
        assert_eq!(before.options[0].label_at_selection,"Trending");
        assert!(record_select(&mut c,&RecordSelectInput{
            event_id:"event-b".into(),field_id:"market-context".into(),owner_stage:"session".into(),
            owner_id:"demo-s".into(),option_ids:vec!["trend".into()]
        }).is_err());
        edit_custom_field(&mut c,"market-context","Context", "Preserve history",false,false,0).unwrap();
        assert_eq!(read_current_selection(&c,"session","demo-s","market-context").unwrap().unwrap(),before);
        assert_eq!(crate::db::integrity_check(&c).unwrap(),"ok");
        assert_eq!(crate::db::foreign_key_violation_count(&c).unwrap(),0);
    }
    #[test]
    fn typed_values_preserve_owner_integrity_and_reject_malformed_numbers() {
        let mut c=Connection::open_in_memory().unwrap();
        crate::db::migrate(&c).unwrap();
        c.execute("INSERT INTO workspaces(workspace_id,name,created_at) VALUES('w1','Demo','2026-10-15')",[]).unwrap();
        c.execute("INSERT INTO instruments(instrument_id,workspace_id,symbol,tick_size,point_value) VALUES('i1','w1','ES',0.25,50)",[]).unwrap();
        c.execute("INSERT INTO sessions(session_id,workspace_id,instrument_id,session_date,environment,opened_at,status,created_at,updated_at) VALUES('s1','w1','i1','2026-10-15','DEMO','2026-10-15','DRAFT','2026-10-15','2026-10-15')",[]).unwrap();
        c.execute("INSERT INTO custom_field_definitions(field_id,stage,field_type,label) VALUES('score','session','NUMBER','Score')",[]).unwrap();
        let mut input=TypedValueInput{event_id:"v1".into(),field_id:"score".into(),owner_stage:"session".into(),owner_id:"s1".into(),text_value:None,number_value:Some(1.5),boolean_value:None,date_value:None};
        record_typed_value(&mut c,&input).unwrap();
        input.event_id="v2".into();
        input.number_value=Some(f64::NAN);
        assert!(record_typed_value(&mut c,&input).is_err());
        input.number_value=Some(4.0);
        input.owner_id="missing".into();
        assert!(record_typed_value(&mut c,&input).is_err());
        let value:f64=c.query_row("SELECT number_value FROM custom_field_value_events WHERE event_id='v1'",[],|r|r.get(0)).unwrap();
        assert_eq!(value,1.5);
        let current=read_current_typed_value(&c,"session","s1","score").unwrap().unwrap();
        assert_eq!(current.number_value,Some(1.5));
        assert_eq!(current.event_id,"v1");
        assert!(read_current_typed_value(&c,"session","missing","score").unwrap().is_none());
        assert!(valid_calendar_date("2024-02-29"));
        assert!(!valid_calendar_date("2025-02-29"));
        assert!(!valid_calendar_date("2026-13-01"));
        assert!(!valid_calendar_date("2026-04-31"));

        let count:i64=c.query_row("SELECT count(*) FROM custom_field_value_events",[],|r|r.get(0)).unwrap();
        assert_eq!(count,1);
    }
    #[test]
    fn typed_history_is_scoped_bounded_and_keeps_retired_values() {
        let mut db=Connection::open_in_memory().unwrap();
        crate::db::migrate(&db).unwrap();
        db.execute_batch("
            INSERT INTO workspaces(workspace_id,name,created_at) VALUES('h-w','TEST','2026-11-20');
            INSERT INTO instruments(instrument_id,workspace_id,symbol,tick_size,point_value)
              VALUES('h-i','h-w','ES',0.25,50);
            INSERT INTO sessions(session_id,workspace_id,instrument_id,session_date,environment,opened_at,status,created_at,updated_at)
              VALUES('h-s','h-w','h-i','2026-11-20','DEMO','2026-11-20','DRAFT','2026-11-20','2026-11-20'),
                    ('h-other','h-w','h-i','2026-11-21','DEMO','2026-11-21','DRAFT','2026-11-21','2026-11-21');
            INSERT INTO custom_field_definitions(field_id,stage,field_type,label)
              VALUES('h-number','session','NUMBER','Score'),('h-bool','session','BOOLEAN','Ready');
        ").unwrap();
        let mut input=TypedValueInput{event_id:"".into(),field_id:"h-number".into(),
            owner_stage:"session".into(),owner_id:"h-s".into(),text_value:None,
            number_value:Some(0.0),boolean_value:None,date_value:None};
        for index in 0..101 {
            input.event_id=format!("hist-{index}");
            input.number_value=Some(index as f64);
            record_typed_value(&mut db,&input).unwrap();
        }
        input.event_id="other-owner".into();input.owner_id="h-other".into();
        record_typed_value(&mut db,&input).unwrap();
        let boolean=TypedValueInput{event_id:"bool-false".into(),field_id:"h-bool".into(),
            owner_stage:"session".into(),owner_id:"h-s".into(),text_value:None,
            number_value:None,boolean_value:Some(false),date_value:None};
        record_typed_value(&mut db,&boolean).unwrap();
        edit_custom_field(&mut db,"h-number","Renamed score","",false,false,0).unwrap();
        let events=read_typed_history(&db,"session","h-s","h-number").unwrap();
        assert_eq!(events.len(),100);
        assert_eq!(events[0].value.event_id,"hist-100");
        assert_eq!(events[99].value.event_id,"hist-1");
        assert_eq!(events[0].value.number_value,Some(100.0));
        assert!(!events[0].recorded_at.is_empty());
        assert_eq!(read_typed_history(&db,"session","h-other","h-number").unwrap().len(),1);
        assert!(read_typed_history(&db,"premarket-plan","h-s","h-number").unwrap().is_empty());
        assert_eq!(read_typed_history(&db,"session","h-s","h-bool").unwrap()[0].value.boolean_value,Some(false));
        assert!(read_typed_history(&db,"session","","h-number").is_err());
        let total:i64=db.query_row("SELECT count(*) FROM custom_field_value_events",[],|r|r.get(0)).unwrap();
        assert_eq!(total,103);
    }
    #[test]
    fn package_a_native_text_required_guard_matches_quick_detailed_on_real_schema() {
        // This uses an isolated, fully migrated in-memory SQLite database.
        // Before the fix, Rust accepted whitespace and empty TEXT as an
        // immutable event while Quick's Required validator rejected them.
        let mut db=Connection::open_in_memory().unwrap();
        crate::db::migrate(&db).unwrap();
        db.execute_batch("
            INSERT INTO workspaces(workspace_id,name,created_at) VALUES('test-w','TEST','2026-11-20');
            INSERT INTO instruments(instrument_id,workspace_id,symbol,tick_size,point_value)
              VALUES('test-i','test-w','ES',0.25,50);
            INSERT INTO sessions(session_id,workspace_id,instrument_id,session_date,environment,opened_at,status,created_at,updated_at)
              VALUES('test-s','test-w','test-i','2026-11-20','DEMO','2026-11-20','DRAFT','2026-11-20','2026-11-20');
        ").unwrap();
        create_custom_field(&mut db,&CustomFieldDefinitionInput{
            field_id:"required-text".into(),stage:"session".into(),
            field_type:"TEXT".into(),label:"Why today?".into(),help_text:"".into(),
            required:true,display_order:0
        }).unwrap();
        let mut input=TypedValueInput{
            event_id:"blank".into(),field_id:"required-text".into(),
            owner_stage:"session".into(),owner_id:"test-s".into(),
            text_value:Some("   ".into()),number_value:None,
            boolean_value:None,date_value:None,
        };
        assert!(record_typed_value(&mut db,&input).is_err());
        input.event_id="empty".into();input.text_value=Some("".into());
        assert!(record_typed_value(&mut db,&input).is_err());
        input.event_id="control".into();input.text_value=Some("a\u{0000}b".into());
        assert!(record_typed_value(&mut db,&input).is_err());
        assert!(read_current_typed_value(&db,"session","test-s","required-text").unwrap().is_none());
        let count:i64=db.query_row(
            "SELECT count(*) FROM custom_field_value_events WHERE field_id='required-text'",
            [],|row|row.get(0)).unwrap();
        assert_eq!(count,0,"invalid Required TEXT must never create history");
        input.event_id="valid".into();
        input.text_value=Some("Wait for confirmation".into());
        record_typed_value(&mut db,&input).unwrap();
        let persisted=read_current_typed_value(&db,"session","test-s","required-text")
            .unwrap().unwrap();
        assert_eq!(persisted.event_id,"valid");
        assert_eq!(persisted.text_value.as_deref(),Some("Wait for confirmation"));
        assert_eq!(crate::db::integrity_check(&db).unwrap(),"ok");
    }

    #[test]
    fn package_a_two_zone_custom_fields_roundtrip_preserves_stage_and_historical_snapshots() {
        // Full migrated SQLite in memory: same canonical Zone ID can own
        // Candidate and Zone fields, without either stage leaking to its peer.
        let mut db=Connection::open_in_memory().unwrap();
        crate::db::migrate(&db).unwrap();
        db.execute_batch("
            INSERT INTO workspaces(workspace_id,name,created_at) VALUES('wz','TEST','2026-11-20');
            INSERT INTO instruments(instrument_id,workspace_id,symbol,tick_size,point_value)
              VALUES('iz','wz','ES',0.25,50);
            INSERT INTO sessions(session_id,workspace_id,instrument_id,session_date,environment,opened_at,status,created_at,updated_at)
              VALUES('sz','wz','iz','2026-11-20','DEMO','2026-11-20','ACTIVE','2026-11-20','2026-11-20');
            INSERT INTO candidates(candidate_id,session_id,instrument_id,identified_when,created_at)
              VALUES('za','sz','iz','PRE_SESSION','2026-11-20'),
                    ('zb','sz','iz','DURING_SESSION','2026-11-20');
        ").unwrap();
        for (field,stage,kind,required) in [
            ("zone-source","zone","SINGLE_SELECT",false),
            ("candidate-thesis","candidate","TEXT",true),
            ("zone-delta","zone","NUMBER",true),
        ] {
            create_custom_field(&mut db,&CustomFieldDefinitionInput{
                field_id:field.into(),stage:stage.into(),field_type:kind.into(),
                label:field.into(),help_text:"".into(),required,display_order:0,
            }).unwrap();
        }
        create_option(&mut db,&OptionDefinitionInput{
            option_id:"prior-high".into(),field_id:"zone-source".into(),
            label:"Prior day high".into(),display_order:0,
        }).unwrap();
        for (event,owner) in [("source-a","za"),("source-b","zb")] {
            record_select(&mut db,&RecordSelectInput{
                event_id:event.into(),field_id:"zone-source".into(),
                owner_stage:"zone".into(),owner_id:owner.into(),
                option_ids:vec!["prior-high".into()],
            }).unwrap();
        }
        let text=|event:&str,owner:&str,value:&str|TypedValueInput{
            event_id:event.into(),field_id:"candidate-thesis".into(),
            owner_stage:"candidate".into(),owner_id:owner.into(),
            text_value:Some(value.into()),number_value:None,
            boolean_value:None,date_value:None,
        };
        record_typed_value(&mut db,&text("thesis-a","za","Rejection at value boundary")).unwrap();
        record_typed_value(&mut db,&text("thesis-b","zb","Breakout continuation")).unwrap();
        let number=|event:&str,owner:&str,value:f64|TypedValueInput{
            event_id:event.into(),field_id:"zone-delta".into(),
            owner_stage:"zone".into(),owner_id:owner.into(),
            text_value:None,number_value:Some(value),
            boolean_value:None,date_value:None,
        };
        record_typed_value(&mut db,&number("delta-a","za",0.0)).unwrap();
        record_typed_value(&mut db,&number("delta-b","zb",-17.25)).unwrap();

        // A different stage or nonexistent owner cannot satisfy another
        // field's Required value or append a mistaken event.
        // Wrong-stage writes must be rejected without changing original answers.
        let mut wrong=text("wrong-stage-event","za","Wrong stage");
        wrong.owner_stage="zone".into();
        assert!(record_typed_value(&mut db,&wrong).is_err());
        assert!(record_typed_value(&mut db,&number("missing-owner","unknown",2.0)).is_err());

        edit_option(&mut db,"zone-source","prior-high","Prior high (renamed)",true,0).unwrap();
        let before=read_current_selection(&db,"zone","za","zone-source").unwrap().unwrap();
        assert_eq!(before.options[0].label_at_selection,"Prior day high");
        record_select(&mut db,&RecordSelectInput{
            event_id:"source-a-new".into(),field_id:"zone-source".into(),
            owner_stage:"zone".into(),owner_id:"za".into(),
            option_ids:vec!["prior-high".into()],
        }).unwrap();
        let history=read_selection_history(&db,"zone","za","zone-source").unwrap();
        assert_eq!(history.len(),2);
        assert_eq!(history[0].options[0].label_at_selection,"Prior high (renamed)");
        assert_eq!(history[1].options[0].label_at_selection,"Prior day high");
        assert_eq!(read_current_selection(&db,"zone","zb","zone-source")
            .unwrap().unwrap().options[0].label_at_selection,"Prior day high");

        assert_eq!(read_current_typed_value(&db,"candidate","za","candidate-thesis")
            .unwrap().unwrap().text_value.as_deref(),Some("Rejection at value boundary"));
        assert_eq!(read_current_typed_value(&db,"candidate","zb","candidate-thesis")
            .unwrap().unwrap().text_value.as_deref(),Some("Breakout continuation"));
        assert!(read_current_typed_value(&db,"zone","za","candidate-thesis").unwrap().is_none());
        assert_eq!(read_current_typed_value(&db,"zone","za","zone-delta")
            .unwrap().unwrap().number_value,Some(0.0));
        assert_eq!(read_current_typed_value(&db,"zone","zb","zone-delta")
            .unwrap().unwrap().number_value,Some(-17.25));
        assert_eq!(crate::db::integrity_check(&db).unwrap(),"ok");
        assert_eq!(crate::db::foreign_key_violation_count(&db).unwrap(),0);
    }

    #[test]
    fn custom_field_definition_manager_guards_type_and_preserves_identity() {
        let mut c=Connection::open_in_memory().unwrap();
        crate::db::migrate(&c).unwrap();
        let input=CustomFieldDefinitionInput{
            field_id:"context".into(),stage:"session".into(),field_type:"SINGLE_SELECT".into(),
            label:"Context".into(),help_text:"Select context".into(),required:false,display_order:2
        };
        create_custom_field(&mut c,&input).unwrap();
        assert!(create_custom_field(&mut c,&input).is_err());
        assert_eq!(list_custom_fields(&c).unwrap()[0].field_type,"SINGLE_SELECT");
        edit_custom_field(&mut c,"context","Market context","Short help",true,false,1).unwrap();
        let field=&list_custom_fields(&c).unwrap()[0];
        assert_eq!(field.field_id,"context");
        assert_eq!(field.stage,"session");
        assert!(!field.active);
        assert!(field.required);
        let bad=CustomFieldDefinitionInput{field_id:"bad".into(),stage:"unknown".into(),..input};
        assert!(create_custom_field(&mut c,&bad).is_err());
    }
    #[test]
    fn option_manager_preserves_historic_labels_and_rejects_invalid_fields() {
        let mut c=Connection::open_in_memory().unwrap();
        crate::db::migrate(&c).unwrap();
        c.execute("INSERT INTO custom_field_definitions(field_id,stage,field_type,label) VALUES('state','session','SINGLE_SELECT','State')",[]).unwrap();
        let create=OptionDefinitionInput{option_id:"o1".into(),field_id:"state".into(),label:"Original".into(),display_order:0};
        create_option(&mut c,&create).unwrap();
        assert!(create_option(&mut c,&create).is_err());
        assert_eq!(list_options(&c,"state").unwrap()[0].label,"Original");
        c.execute("INSERT INTO custom_field_value_events(event_id,field_id,owner_stage,owner_id,value_type) VALUES('e1','state','session','historical','SINGLE_SELECT')",[]).unwrap();
        c.execute("INSERT INTO custom_field_selection_snapshots(event_id,option_id,label_at_selection,ordinal) VALUES('e1','o1','Original',0)",[]).unwrap();
        edit_option(&mut c,"state","o1","Renamed",false,1).unwrap();
        assert!(!list_options(&c,"state").unwrap()[0].active);
        assert_eq!(list_options(&c,"state").unwrap()[0].label,"Renamed");
        assert_eq!(read_snapshots(&c,"e1").unwrap()[0].label_at_selection,"Original");
        assert!(edit_option(&mut c,"wrong","o1","Wrong",true,0).is_err());
        assert_eq!(crate::db::foreign_key_violation_count(&c).unwrap(),0);
    }
    #[test]
    fn transactional_selection_retains_label_and_rejects_wrong_stage_and_inactive_options(){
        let mut c=Connection::open_in_memory().unwrap();
        crate::db::migrate(&c).unwrap();
        c.execute("INSERT INTO workspaces(workspace_id,name,created_at) VALUES('w1','Demo','2026-10-15')",[]).unwrap();
        c.execute("INSERT INTO instruments(instrument_id,workspace_id,symbol,tick_size,point_value) VALUES('i1','w1','ES',0.25,50)",[]).unwrap();
        c.execute("INSERT INTO sessions(session_id,workspace_id,instrument_id,session_date,environment,opened_at,status,created_at,updated_at) VALUES('s1','w1','i1','2026-10-15','DEMO','2026-10-15','DRAFT','2026-10-15','2026-10-15')",[]).unwrap();
        c.execute("INSERT INTO session_reviews(review_id,session_id,created_at) VALUES('demo1','s1','2026-10-15')",[]).unwrap();
        c.execute("INSERT INTO custom_field_definitions(field_id,stage,field_type,label) VALUES('context','session-review','SINGLE_SELECT','Context')",[]).unwrap();
        c.execute("INSERT INTO custom_field_options(option_id,field_id,label) VALUES('trending','context','Trending')",[]).unwrap();
        let mut input=RecordSelectInput{event_id:"evt1".into(),field_id:"context".into(),owner_stage:"session-review".into(),owner_id:"demo1".into(),option_ids:vec!["trending".into()]};
        input.owner_id="missing-owner".into();
        assert!(record_select(&mut c,&input).is_err());
        input.owner_id="demo1".into();
        input.owner_stage="unknown-future-stage".into();
        assert!(record_select(&mut c,&input).is_err());
        input.owner_stage="session-review".into();
        input.owner_id="s1".into(); // Real Session ID, but not a Session Review ID.
        assert!(record_select(&mut c,&input).is_err());
        input.owner_id="demo1".into();
        record_select(&mut c,&input).unwrap();
        c.execute("UPDATE custom_field_options SET label='Directional',is_active=0 WHERE option_id='trending'",[]).unwrap();
        assert_eq!(read_snapshots(&c,"evt1").unwrap()[0].label_at_selection,"Trending");
        let current=read_current_selection(&c,"session-review","demo1","context").unwrap().unwrap();
        assert_eq!(current.event_id,"evt1");
        assert_eq!(current.options[0].label_at_selection,"Trending");
        assert!(read_current_selection(&c,"session-review","missing-owner","context").unwrap().is_none());

        input.event_id="evt2".into();
        assert!(record_select(&mut c,&input).is_err());
        input.owner_stage="execution".into();
        assert!(record_select(&mut c,&input).is_err());
        // A failed selection must never create a partial event or snapshots.
        input.event_id="evt3".into();
        input.owner_stage="session-review".into();
        input.owner_id="demo1".into();
        input.option_ids=vec!["trending".into(),"trending".into()];
        assert!(record_select(&mut c,&input).is_err());
        input.option_ids=vec!["unknown-option".into()];
        assert!(record_select(&mut c,&input).is_err());
        let orphan_count:i64=c.query_row("SELECT count(*) FROM custom_field_selection_snapshots WHERE event_id='evt3'",[],|r|r.get(0)).unwrap();
        assert_eq!(orphan_count,0);
        assert_eq!(crate::db::foreign_key_violation_count(&c).unwrap(),0);
        let count:i64=c.query_row("SELECT count(*) FROM custom_field_value_events",[],|r|r.get(0)).unwrap();
        assert_eq!(count,1);
    }
}

#[cfg(test)]
mod cleanup_safety_tests {
    use super::*;
    fn fixture()->Connection {
        let c=Connection::open_in_memory().unwrap();
        c.execute_batch("PRAGMA foreign_keys=ON;").unwrap();
        crate::db::migrate(&c).unwrap();
        c.execute("INSERT INTO custom_field_definitions(field_id,stage,field_type,label) VALUES('cleanup-demo','zone','SINGLE_SELECT','Test Zone Context')",[]).unwrap();
        c.execute("INSERT INTO custom_field_options(option_id,field_id,label) VALUES('support','cleanup-demo','Support')",[]).unwrap();
        c
    }
    #[test]
    fn unused_field_cleanup_removes_only_definition_and_options() {
        let mut c=fixture();
        let p=cleanup_preflight(&c,"cleanup-demo").unwrap();
        assert_eq!((p.option_count,p.event_count,p.snapshot_count),(1,0,0));
        assert!(p.eligible_unused_definition);
        assert!(cleanup_unused_definition(&mut c,"cleanup-demo","wrong").is_err());
        cleanup_unused_definition(&mut c,"cleanup-demo","DELETE").unwrap();
        let remaining:i64=c.query_row("SELECT count(*) FROM custom_field_definitions WHERE field_id='cleanup-demo'",[],|r|r.get(0)).unwrap();
        let options:i64=c.query_row("SELECT count(*) FROM custom_field_options WHERE field_id='cleanup-demo'",[],|r|r.get(0)).unwrap();
        assert_eq!((remaining,options),(0,0));
        assert_eq!(crate::db::foreign_key_violation_count(&c).unwrap(),0);
    }
    #[test]
    fn saved_value_and_snapshot_block_cleanup_without_side_effects() {
        let mut c=fixture();
        c.execute("INSERT INTO custom_field_value_events(event_id,field_id,owner_stage,owner_id,value_type) VALUES('evt','cleanup-demo','zone','zone1','SINGLE_SELECT')",[]).unwrap();
        c.execute("INSERT INTO custom_field_selection_snapshots(event_id,option_id,label_at_selection,ordinal) VALUES('evt','support','Support',0)",[]).unwrap();
        let p=cleanup_preflight(&c,"cleanup-demo").unwrap();
        assert_eq!((p.event_count,p.snapshot_count),(1,1));
        assert!(!p.eligible_unused_definition);
        assert!(cleanup_unused_definition(&mut c,"cleanup-demo","DELETE").is_err());
        for table in ["custom_field_definitions","custom_field_options","custom_field_value_events","custom_field_selection_snapshots"] {
            let count:i64=c.query_row(&format!("SELECT count(*) FROM {table}"),[],|r|r.get(0)).unwrap();
            assert_eq!(count,1,"preserve {table}");
        }
        assert_eq!(crate::db::foreign_key_violation_count(&c).unwrap(),0);
    }
}

#[cfg(test)]
mod custom_review_lock_tests {
    use super::*;
    use rusqlite::Connection;

    #[test]
    fn post_trade_custom_values_are_writable_before_review_completion_but_locked_after() {
        let db=Connection::open_in_memory().unwrap();
        db.execute_batch("CREATE TABLE trade_reviews (trade_id TEXT PRIMARY KEY,status TEXT NOT NULL);
          INSERT INTO trade_reviews(trade_id,status) VALUES('trade-a','DRAFT'),('trade-b','COMPLETED');").unwrap();
        assert!(ensure_review_writable(&db,"post-trade-review","trade-a").is_ok());
        assert!(ensure_review_writable(&db,"post-trade-review","trade-new").is_ok());
        assert!(ensure_review_writable(&db,"post-trade-review","trade-b").is_err());
        assert!(ensure_review_writable(&db,"trade","trade-a").is_ok());
        assert!(ensure_review_writable(&db,"trade","trade-new").is_ok());
        assert!(ensure_review_writable(&db,"trade","trade-b").is_err());
        // Session Review custom events remain writable in draft, but are locked at completion.
        db.execute_batch("CREATE TABLE session_reviews (review_id TEXT PRIMARY KEY,status TEXT NOT NULL);
          INSERT INTO session_reviews(review_id,status) VALUES('review-draft','DRAFT'),('review-locked','COMPLETED');").unwrap();
        assert!(ensure_review_writable(&db,"session-review","review-draft").is_ok());
        assert!(ensure_review_writable(&db,"session-review","review-locked").is_err());
        // Existing Session, Pre-market, Zone and Execution semantics are not changed.
        assert!(ensure_review_writable(&db,"zone","trade-b").is_ok());
    }
}

#[cfg(test)]
mod custom_order_transaction_tests {
    use super::*;

    #[test]
    fn field_moves_within_stage_and_preserves_other_stages_and_value_events() {
        let mut db=Connection::open_in_memory().unwrap();
        db.execute_batch("
            CREATE TABLE custom_field_definitions(field_id TEXT PRIMARY KEY,stage TEXT,display_order INTEGER);
            CREATE TABLE custom_field_options(option_id TEXT PRIMARY KEY,field_id TEXT,display_order INTEGER);
            CREATE TABLE custom_field_value_events(event_id TEXT PRIMARY KEY,field_id TEXT);
            INSERT INTO custom_field_definitions VALUES('a','session',0),('b','session',1),('c','session-review',0);
            INSERT INTO custom_field_value_events VALUES('evt','a');
        ").unwrap();
        move_custom_field(&mut db,"b",-1).unwrap();
        let a:i64=db.query_row("SELECT display_order FROM custom_field_definitions WHERE field_id='a'",[],|r|r.get(0)).unwrap();
        let b:i64=db.query_row("SELECT display_order FROM custom_field_definitions WHERE field_id='b'",[],|r|r.get(0)).unwrap();
        let c:i64=db.query_row("SELECT display_order FROM custom_field_definitions WHERE field_id='c'",[],|r|r.get(0)).unwrap();
        assert_eq!((a,b,c),(1,0,0));
        assert!(move_custom_field(&mut db,"b",-1).is_err());
        let n:i64=db.query_row("SELECT COUNT(*) FROM custom_field_value_events",[],|r|r.get(0)).unwrap();
        assert_eq!(n,1);
    }

    #[test]
    fn option_moves_are_atomic_and_cannot_cross_field_ownership() {
        let mut db=Connection::open_in_memory().unwrap();
        db.execute_batch("
            CREATE TABLE custom_field_options(option_id TEXT PRIMARY KEY,field_id TEXT,display_order INTEGER);
            CREATE TABLE custom_field_selection_snapshots(event_id TEXT,option_id TEXT,label_at_selection TEXT);
            INSERT INTO custom_field_options VALUES('a','one',0),('b','one',1),('c','two',0);
            INSERT INTO custom_field_selection_snapshots VALUES('evt','a','Original historical label');
        ").unwrap();
        move_custom_field_option(&mut db,"one","b",-1).unwrap();
        let positions:Vec<(String,i64)>=db.prepare("SELECT option_id,display_order FROM custom_field_options WHERE field_id='one' ORDER BY display_order").unwrap()
            .query_map([],|r|Ok((r.get(0)?,r.get(1)?))).unwrap()
            .collect::<Result<Vec<_>,_>>().unwrap();
        assert_eq!(positions,vec![("b".into(),0),("a".into(),1)]);
        assert!(move_custom_field_option(&mut db,"two","a",1).is_err());
        let label:String=db.query_row("SELECT label_at_selection FROM custom_field_selection_snapshots WHERE event_id='evt'",[],|r|r.get(0)).unwrap();
        assert_eq!(label,"Original historical label");
    }
}

/// Validate persisted required answers at the lifecycle boundary, not draft inputs.
pub fn ensure_required_values(conn:&Connection,stage:&str,owner:Option<&str>)->Result<(),AppError>{
    let fields=list_custom_fields(conn)?;
    for f in fields.into_iter().filter(|f|f.active&&f.required&&f.stage==stage){
        let id=owner.ok_or_else(||invalid("save a session review draft before completing required custom fields"))?;
        let present=match f.field_type.as_str(){
            "SINGLE_SELECT"|"MULTI_SELECT"=>read_current_selection(conn,stage,id,&f.field_id)?.is_some_and(|v|{
                !v.event_id.is_empty()&&!v.options.is_empty()&&v.options.len()<=100
                &&(f.field_type!="SINGLE_SELECT"||v.options.len()==1)
                &&v.options.iter().enumerate().all(|(i,o)|!o.option_id.trim().is_empty()&&!o.label_at_selection.trim().is_empty()&&o.ordinal==i as i64)
                &&v.options.iter().map(|o|&o.option_id).collect::<std::collections::HashSet<_>>().len()==v.options.len()
            }),
            "TEXT"|"NUMBER"|"BOOLEAN"|"DATE"=>read_current_typed_value(conn,stage,id,&f.field_id)?.is_some_and(|v|{
                !v.event_id.is_empty()&&v.value_type==f.field_type&&match f.field_type.as_str(){
                    "TEXT"=>v.text_value.is_some_and(|s|!s.trim().is_empty()&&s.len()<=4000&&!s.chars().any(char::is_control)),
                    "NUMBER"=>v.number_value.is_some_and(|n|n.is_finite()),
                    "BOOLEAN"=>v.boolean_value.is_some(),
                    "DATE"=>v.date_value.is_some_and(|s|valid_calendar_date(&s)),
                    _=>false
                }
            }),
            _=>false
        };
        if !present{return Err(AppError::Validation(format!("required {stage} custom field missing: {}",f.label)));}
    }
    Ok(())
}

#[cfg(test)]
mod required_boundary_tests {
    use super::*;
    #[test]
    fn required_values_are_stage_and_owner_scoped_and_preserve_zero_false(){
        let db=Connection::open_in_memory().unwrap();
        crate::db::migrate(&db).unwrap();
        for stage in ["session","premarket-plan","candidate","zone","trade","post-trade-review","session-review"]{
            db.execute("INSERT INTO custom_field_definitions(field_id,stage,field_type,label,is_required) VALUES(?1,?1,'NUMBER',?1,1)",[stage]).unwrap();
            assert!(ensure_required_values(&db,stage,Some("owner")).is_err());
            db.execute("INSERT INTO custom_field_value_events(event_id,field_id,owner_stage,owner_id,value_type,number_value) VALUES(?1,?1,?1,'owner','NUMBER',0)",[stage]).unwrap();
            assert!(ensure_required_values(&db,stage,Some("owner")).is_ok());
            assert!(ensure_required_values(&db,stage,Some("other")).is_err());
        }
        db.execute("INSERT INTO custom_field_definitions(field_id,stage,field_type,label,is_required) VALUES('bool','session','BOOLEAN','Boolean',1)",[]).unwrap();
        db.execute("INSERT INTO custom_field_value_events(event_id,field_id,owner_stage,owner_id,value_type,boolean_value) VALUES('bool-event','bool','session','owner','BOOLEAN',0)",[]).unwrap();
        assert!(ensure_required_values(&db,"session",Some("owner")).is_ok());
        assert!(ensure_required_values(&db,"session-review",None).is_err());
    }
}

#[cfg(test)]
mod native_catalog_label_tests{
    use super::*;
    fn field(id:&str,stage:&str,label:&str,required:bool)->CustomFieldDefinitionInput{
        CustomFieldDefinitionInput{field_id:id.into(),stage:stage.into(),field_type:"SINGLE_SELECT".into(),label:label.into(),help_text:String::new(),required,display_order:0}
    }
    fn option(id:&str,field:&str,label:&str)->OptionDefinitionInput{
        OptionDefinitionInput{option_id:id.into(),field_id:field.into(),label:label.into(),display_order:0}
    }
    #[test]
    fn custom_label_unicode_normalization_matches_frontend_cases() {
        for (input, expected) in [
            ("\u{feff}ＣＡＦÉ\u{2003}Ⅰ ", "café i"),
            ("Cafe\u{0301}\u{00a0}\u{00a0}i", "café i"),
            ("Oﬃce ①", "office 1"),
            ("ΟΣ I İ", "ος i i\u{0307}"),
            ("\u{feff}\u{3000}", ""),
        ] {
            assert_eq!(normalized_label(input), expected, "{input:?}");
        }
        assert!(!valid_label("\u{feff}\u{3000}"));
    }

    #[test]
    fn native_catalog_rejects_duplicate_active_labels_and_impossible_required_select(){
        let mut db=Connection::open_in_memory().unwrap();
        crate::db::migrate(&db).unwrap();
        assert!(create_custom_field(&mut db,&field("bad","session","Bad",true)).is_err());
        create_custom_field(&mut db,&field("one","session","Market State",false)).unwrap();
        assert!(create_custom_field(&mut db,&field("dup","session"," market   STATE ",false)).is_err());
        assert!(create_custom_field(&mut db,&field("dup","session","Ｍａｒｋｅｔ\u{feff}Ｓｔａｔｅ",false)).is_err());
        create_custom_field(&mut db,&field("two","zone","Market State",false)).unwrap();
        create_custom_field(&mut db,&field("three","session","Other",false)).unwrap();
        assert!(edit_custom_field(&mut db,"three","market state","",false,true,0).is_err());
        create_option(&mut db,&option("a","one","Strong Buy")).unwrap();
        assert!(create_option(&mut db,&option("dup-a","one","Ｓｔｒｏｎｇ\u{3000}Ｂｕｙ")).is_err());
        assert!(create_option(&mut db,&option("dup-a","one"," strong  BUY ")).is_err());
        create_option(&mut db,&option("b","one","Other")).unwrap();
        assert!(edit_option(&mut db,"one","b","strong buy",true,0).is_err());
        edit_option(&mut db,"one","b","Strong Buy",false,0).unwrap();
        assert!(edit_option(&mut db,"one","b","Ｓｔｒｏｎｇ Ｂｕｙ",true,0).is_err());
        create_option(&mut db,&option("c","two","Strong Buy")).unwrap();
        edit_custom_field(&mut db,"one","Market State","",true,true,0).unwrap();
        assert!(edit_option(&mut db,"one","a","Strong Buy",false,0).is_err());
        assert_eq!(list_options(&db,"one").unwrap().len(),2);
        assert_eq!(crate::db::integrity_check(&db).unwrap(),"ok");
    }
}

#[cfg(test)]
mod custom_requirement_switch_tests {
    use super::*;
    #[test]
    fn custom_required_optional_switch_preserves_existing_answers_and_scopes(){
        let mut db=Connection::open_in_memory().unwrap();
        crate::db::migrate(&db).unwrap();
        db.execute_batch("INSERT INTO workspaces(workspace_id,name,created_at) VALUES('switch-w','Synthetic','now'); INSERT INTO instruments(instrument_id,workspace_id,symbol,tick_size,point_value) VALUES('switch-i','switch-w','ES',0.25,50); INSERT INTO sessions(session_id,workspace_id,instrument_id,session_date,environment,opened_at,status,created_at,updated_at) VALUES('switch-s','switch-w','switch-i','2026-11-23','DEMO','now','DRAFT','now','now');").unwrap();
        create_custom_field(&mut db,&CustomFieldDefinitionInput{field_id:"switch-number".into(),stage:"session".into(),field_type:"NUMBER".into(),label:"Number".into(),help_text:String::new(),required:false,display_order:0}).unwrap();
        assert!(ensure_required_values(&db,"session",Some("switch-s")).is_ok());
        edit_custom_field(&mut db,"switch-number","Number","",true,true,0).unwrap();
        assert!(ensure_required_values(&db,"session",Some("switch-s")).is_err());
        assert!(ensure_required_values(&db,"premarket-plan",Some("switch-s")).is_ok());
        edit_custom_field(&mut db,"switch-number","Number","",false,true,0).unwrap();
        assert!(ensure_required_values(&db,"session",Some("switch-s")).is_ok());
        record_typed_value(&mut db,&TypedValueInput{event_id:"switch-answer".into(),field_id:"switch-number".into(),owner_stage:"session".into(),owner_id:"switch-s".into(),text_value:None,number_value:Some(0.0),boolean_value:None,date_value:None}).unwrap();
        let before=read_typed_history(&db,"session","switch-s","switch-number").unwrap();
        edit_custom_field(&mut db,"switch-number","Number","",true,true,0).unwrap();
        assert!(ensure_required_values(&db,"session",Some("switch-s")).is_ok());
        edit_custom_field(&mut db,"switch-number","Number","",false,true,0).unwrap();
        assert_eq!(read_typed_history(&db,"session","switch-s","switch-number").unwrap(),before);
        assert_eq!(crate::db::integrity_check(&db).unwrap(),"ok");
    }
}
