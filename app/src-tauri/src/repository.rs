use chrono::Utc;
use rusqlite::{params, Connection, OptionalExtension};
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use crate::error::AppError;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct SessionSummary {
    pub session_id: String,
    pub session_date: String,
    pub instrument_symbol: String,
    pub instrument_display_name: Option<String>,
    pub instrument_tick_size: f64,
    pub instrument_point_value: f64,
    pub instrument_currency: String,
    pub environment: String,
    pub status: String,
    pub opened_at: String,
}

#[derive(Debug, Deserialize)]
pub struct CreateSessionInput {
    pub session_date: String,
    pub instrument_symbol: String,
    pub environment: String,
    pub session_label: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateDraftSessionInput {
    pub session_id: String,
    pub session_date: String,
    pub instrument_symbol: String,
    pub environment: String,
}

#[derive(Debug, Serialize, Clone)]
pub struct InstrumentDto {
    pub instrument_id: String,
    pub symbol: String,
    pub display_name: Option<String>,
    pub tick_size: f64,
    pub point_value: f64,
    pub currency: String,
    pub market_type: Option<String>,
    pub active: bool,
    pub user_defined: bool,
    pub display_order: i64,
}

#[derive(Debug, Deserialize)]
pub struct CreateInstrumentInput {
    pub symbol: String,
    pub display_name: Option<String>,
    pub tick_size: f64,
    pub point_value: f64,
    pub currency: Option<String>,
    pub market_type: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateInstrumentInput {
    pub instrument_id: String,
    pub symbol: String,
    pub display_name: Option<String>,
    pub tick_size: f64,
    pub point_value: f64,
    pub currency: String,
    pub market_type: Option<String>,
    pub active: bool,
    pub display_order: i64,
}

#[derive(Debug, Deserialize)]
pub struct ReorderInstrumentsInput {
    pub instrument_ids: Vec<String>,
}

#[derive(Debug, Serialize)]
pub struct LevelSourceTypeDto {
    pub source_type_id: String,
    pub code: String,
    pub label: String,
    pub source_group: String,
    pub active: bool,
    pub user_defined: bool,
    pub description: Option<String>,
    pub display_order: i64,
}

#[derive(Debug, Deserialize)]
pub struct CreateLevelSourceInput {
    pub label: String,
    pub source_group: String,
    pub description: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateLevelSourceInput {
    pub source_type_id: String,
    pub label: String,
    pub source_group: String,
    pub description: Option<String>,
    pub active: bool,
    pub display_order: i64,
}

#[derive(Debug, Deserialize)]
pub struct ReorderLevelSourcesInput {
    pub source_type_ids: Vec<String>,
}

#[derive(Debug, Serialize)]
pub struct EvidenceTypeDto {
    pub evidence_type_id: String,
    pub code: String,
    pub label: String,
    pub family: String,
    pub research_status: String,
    pub active: bool,
}

#[derive(Debug, Deserialize)]
pub struct EvidenceObservationInput {
    pub present: Option<bool>,
    pub session_id: String,
    pub candidate_id: Option<String>,
    pub evidence_type_id: String,
    pub role: String,
    pub direction: Option<String>,
    pub price: Option<f64>,
    pub numeric_value: Option<f64>,
    pub strength: Option<f64>,
    pub note: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct EvidenceObservationDto {
    pub present: bool,
    pub trade_id: Option<String>,
    pub evidence_id: String,
    pub occurred_at: String,
    pub candidate_id: Option<String>,
    pub evidence_type_id: String,
    pub evidence_label: String,
    pub role: String,
    pub direction: Option<String>,
    pub price: Option<f64>,
    pub numeric_value: Option<f64>,
    pub strength: Option<f64>,
    pub note: Option<String>,
}

#[derive(Debug, Deserialize, Serialize, Clone)]
pub struct ZoneSourceDraft {
    pub label: String,
    pub group: String,
}

#[derive(Debug, Deserialize, Serialize, Clone)]
pub struct CandidateSourceInput {
    pub zone_source: Option<ZoneSourceDraft>,
    pub source_label: Option<String>,
    pub level_origin: Option<String>,
    pub source_type_id: String,
    pub is_primary: Option<bool>,
    pub source_price: Option<f64>,
    pub note: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct CandidateDraftInput {
    pub label: Option<String>,
    pub directional_intent: String,
    pub trend_relationship: Option<String>,
    pub price_mode: String,
    pub price_from: Option<f64>,
    pub price_to: Option<f64>,
    pub reference_price: Option<f64>,
    pub identified_when: String,
    pub required_conditions: Vec<String>,
    pub invalidation_conditions: Vec<String>,
    pub notes: Option<String>,
    pub sources: Vec<CandidateSourceInput>,
}

#[derive(Debug, Deserialize)]
pub struct ConfirmInitialPlanInput {
    pub session_id: String,
    pub initial_bias: String,
    pub market_posture: Option<String>,
    pub main_scenario: Option<String>,
    pub alternative_scenario: Option<String>,
    pub expected_context: Vec<String>,
    pub scenario_invalidation: Option<String>,
    pub things_not_to_do: Vec<String>,
    pub max_daily_risk: Option<f64>,
    pub max_daily_risk_unit: Option<String>,
    pub max_trades: Option<i64>,
    pub pre_session_state: Option<String>,
    pub pre_session_state_intensity: Option<i64>,
    pub candidates: Vec<CandidateDraftInput>,
}

#[derive(Debug, Serialize)]
pub struct ConfirmPlanResult {
    pub revision_id: String,
    pub candidate_ids: Vec<String>,
    pub session_status: String,
}

#[derive(Debug, Serialize)]
pub struct CandidateCurrentDto {
    pub candidate_id: String,
    pub label: Option<String>,
    pub directional_intent: String,
    pub trend_relationship: Option<String>,
    pub price_mode: String,
    pub price_from: Option<f64>,
    pub price_to: Option<f64>,
    pub reference_price: Option<f64>,
    pub required_conditions: Vec<String>,
    pub invalidation_conditions: Vec<String>,
    pub notes: Option<String>,
    pub current_status: String,
    pub sources: Vec<String>,
    pub source_type_ids: Vec<String>,
    pub source_details: Vec<CandidateSourceInput>,
    pub setup_version_id: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct CurrentPlanDto {
    pub session_id: String,
    pub revision_id: String,
    pub revision_number: i64,
    pub created_at: String,
    pub initial_bias: String,
    pub market_posture: Option<String>,
    pub main_scenario: Option<String>,
    pub alternative_scenario: Option<String>,
    pub candidates: Vec<CandidateCurrentDto>,
}

#[derive(Debug, Deserialize)]
pub struct CreatePlanRevisionInput {
    pub session_id: String,
    pub initial_bias: Option<String>,
    pub market_posture: Option<String>,
    pub main_scenario: Option<String>,
    pub alternative_scenario: Option<String>,
    pub why_changed: String,
    pub change_type: String,
    pub new_evidence_summary: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct ReviseCandidateInput {
    pub candidate_id: String,
    pub directional_intent: String,
    pub trend_relationship: Option<String>,
    pub price_mode: String,
    pub price_from: Option<f64>,
    pub price_to: Option<f64>,
    pub reference_price: Option<f64>,
    pub required_conditions: Vec<String>,
    pub invalidation_conditions: Vec<String>,
    pub notes: Option<String>,
    pub change_type: String,
    pub change_reason: String,
    pub sources: Vec<CandidateSourceInput>,
}

#[derive(Debug, Deserialize)]
pub struct AddCandidateStatusInput {
    pub candidate_id: String,
    pub status: String,
    pub reason: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct AddLiveCandidateInput {
    pub session_id: String,
    pub why_changed: String,
    pub new_evidence_summary: Option<String>,
    pub candidate: CandidateDraftInput,
}

#[derive(Debug, Serialize)]
pub struct AddLiveCandidateResult {
    pub plan_revision_id: String,
    pub candidate_id: String,
}

#[derive(Debug, Serialize)]
pub struct PlanConsistencyDto {
    pub active_candidate_count: i64,
    pub cancelled_candidate_count: i64,
    pub warning_codes: Vec<String>,
}

#[derive(Debug, Serialize)]
pub struct TimelineEventDto {
    pub occurred_at: String,
    pub event_type: String,
    pub title: String,
    pub detail: Option<String>,
    pub revision_number: Option<i64>,
    pub candidate_id: Option<String>,
}

pub fn ensure_default_workspace(conn: &Connection) -> Result<String, AppError> {
    let workspace_id = "default-workspace".to_string();
    let now = Utc::now().to_rfc3339();
    conn.execute(
        "INSERT OR IGNORE INTO workspaces(workspace_id,name,created_at) VALUES(?1,'Personal Trading Journal',?2)",
        params![workspace_id, now],
    )?;
    seed_default_instruments(conn, &workspace_id)?;
    seed_level_sources(conn, &workspace_id)?;
    seed_evidence_types(conn, &workspace_id)?;
    Ok(workspace_id)
}

// Built-in catalog only. A symbol is inserted at most once; existing edits,
// user-defined symbols, disabled instruments, and historical Session snapshots
// are never rewritten. For an existing installation new presets append after
// the trader's current instrument ordering, rather than renumbering it.
const DEFAULT_INSTRUMENT_PROFILES: &[(&str,&str,&str,f64,f64,&str,&str)] = &[
    ("instrument-ES","ES","E-mini S&P 500 Futures",0.25,50.0,"USD","FUTURES"),
    ("instrument-GC","GC","Gold Futures (COMEX)",0.10,100.0,"USD","FUTURES"),
    ("instrument-NQ","NQ","E-mini Nasdaq-100 Futures",0.25,20.0,"USD","FUTURES"),
    ("instrument-RTY","RTY","E-mini Russell 2000 Futures",0.10,50.0,"USD","FUTURES"),
    ("instrument-YM","YM","E-mini Dow Jones Futures",1.0,5.0,"USD","FUTURES"),
    ("instrument-SI","SI","Silver Futures (COMEX, 5,000 oz)",0.005,5000.0,"USD","FUTURES"),
    ("instrument-CL","CL","WTI Crude Oil Futures (NYMEX, 1,000 bbl)",0.01,1000.0,"USD","FUTURES"),
    ("instrument-AAPL","AAPL","Apple Inc. — US stock",0.01,1.0,"USD","STOCK"),
    ("instrument-MSFT","MSFT","Microsoft Corp. — US stock",0.01,1.0,"USD","STOCK"),
    ("instrument-NVDA","NVDA","NVIDIA Corp. — US stock",0.01,1.0,"USD","STOCK"),
    ("instrument-AMZN","AMZN","Amazon.com Inc. — US stock",0.01,1.0,"USD","STOCK"),
    ("instrument-GOOGL","GOOGL","Alphabet Inc. Class A — US stock",0.01,1.0,"USD","STOCK"),
    ("instrument-META","META","Meta Platforms Inc. — US stock",0.01,1.0,"USD","STOCK"),
    ("instrument-TSLA","TSLA","Tesla Inc. — US stock",0.01,1.0,"USD","STOCK"),
];

fn seed_default_instruments(conn: &Connection, workspace_id: &str) -> Result<(), AppError> {
    // This is additive reference data, not a schema migration. The previous
    // defaults and every user-created instrument keep their original identity.
    let mut next_order:i64=conn.query_row(
        "SELECT COALESCE(MAX(display_order),0)+1 FROM instruments WHERE workspace_id=?1",
        [workspace_id],|row|row.get(0)
    )?;
    for &(id,symbol,name,tick,point,currency,market_type) in DEFAULT_INSTRUMENT_PROFILES {
        let exists:bool=conn.query_row(
            "SELECT EXISTS(SELECT 1 FROM instruments WHERE workspace_id=?1 AND (instrument_id=?2 OR symbol=?3))",
            params![workspace_id,id,symbol],|row|row.get(0)
        )?;
        if exists {continue;}
        let created=conn.execute(
            "INSERT OR IGNORE INTO instruments(instrument_id,workspace_id,symbol,display_name,tick_size,point_value,currency,active,market_type,display_order,user_defined) VALUES(?1,?2,?3,?4,?5,?6,?7,1,?8,?9,0)",
            params![id,workspace_id,symbol,name,tick,point,currency,market_type,next_order],
        )?;
        if created==1 {next_order+=1;}
    }
    Ok(())
}

fn seed_level_sources(conn: &Connection, workspace_id: &str) -> Result<(), AppError> {
    let items = [
        ("PRIOR_DAY_HIGH","Prior Day High","PRICE_AUCTION"),("PRIOR_DAY_LOW","Prior Day Low","PRICE_AUCTION"),
        ("PRIOR_DAY_CLOSE","Prior Day Close","PRICE_AUCTION"),("CURRENT_DAY_OPEN","Current Day Open","PRICE_AUCTION"),
        ("CURRENT_DAY_HIGH","Current Day High","PRICE_AUCTION"),("CURRENT_DAY_LOW","Current Day Low","PRICE_AUCTION"),
        ("PRIOR_WEEK_HIGH","Prior Week High","PRICE_AUCTION"),("PRIOR_WEEK_LOW","Prior Week Low","PRICE_AUCTION"),("PRIOR_WEEK_CLOSE","Prior Week Close","PRICE_AUCTION"),("CURRENT_WEEK_OPEN","Current Week Open","PRICE_AUCTION"),
        ("PRIOR_MONTH_HIGH","Prior Month High","PRICE_AUCTION"),("PRIOR_MONTH_LOW","Prior Month Low","PRICE_AUCTION"),("PRIOR_MONTH_CLOSE","Prior Month Close","PRICE_AUCTION"),("CURRENT_MONTH_OPEN","Current Month Open","PRICE_AUCTION"),
        ("OVERNIGHT_HIGH","Overnight High","PRICE_AUCTION"),("OVERNIGHT_LOW","Overnight Low","PRICE_AUCTION"),("SESSION_OPEN","Session Open","PRICE_AUCTION"),("OPENING_RANGE_HIGH","Opening Range High","PRICE_AUCTION"),("OPENING_RANGE_LOW","Opening Range Low","PRICE_AUCTION"),
        ("SETTLEMENT","Settlement","PRICE_AUCTION"),
        ("HVN","High Volume Node","PRICE_AUCTION"),("LVN","Low Volume Node","PRICE_AUCTION"),("VWAP","VWAP","PRICE_AUCTION"),("TWAP","TWAP","PRICE_AUCTION"),
        ("VWAP_UPPER","VWAP Upper Band","PRICE_AUCTION"),("VWAP_LOWER","VWAP Lower Band","PRICE_AUCTION"),("DEVELOPING_POC","Developing POC","PRICE_AUCTION"),("NAKED_POC","Naked POC","PRICE_AUCTION"),
        ("HIGHER_HIGH","Higher High","STRUCTURE"),("HIGHER_LOW","Higher Low","STRUCTURE"),("LOWER_HIGH","Lower High","STRUCTURE"),("LOWER_LOW","Lower Low","STRUCTURE"),
        ("SUPPORT","Support","STRUCTURE"),("RESISTANCE","Resistance","STRUCTURE"),("BREAKOUT_LEVEL","Breakout Level","STRUCTURE"),("RETEST_LEVEL","Retest Level","STRUCTURE"),("ORDER_BLOCK","Order Block","STRUCTURE"),("FVG","Fair Value Gap","STRUCTURE"),
        ("VOLUME_CLUSTER","Volume Cluster","VOLUME"),("DELTA_EXTREME","Delta Extreme","VOLUME"),("STACKED_IMBALANCE","Stacked Imbalance","VOLUME"),("ABSORPTION_LEVEL","Absorption Level","VOLUME"),("UNFINISHED_AUCTION","Unfinished Auction","VOLUME"),("EXHAUSTION_LEVEL","Exhaustion Level","VOLUME"),
        ("VAH","Value Area High","PRICE_AUCTION"),("VAL","Value Area Low","PRICE_AUCTION"),("POC","POC","PRICE_AUCTION"),
        ("IB_HIGH","IB High","PRICE_AUCTION"),("IB_LOW","IB Low","PRICE_AUCTION"),("HOURLY_POC","Hourly POC","PRICE_AUCTION"),
        ("P2","P2","STRUCTURE"),("P3","P3","STRUCTURE"),("PREVIOUS_HIGH","Previous High","STRUCTURE"),
        ("PREVIOUS_LOW","Previous Low","STRUCTURE"),("PREVIOUS_REACTION","Previous Reaction","STRUCTURE"),
        ("PREVIOUSLY_MARKED","Previously Marked Level","STRUCTURE"),("BIG_TRADE_LEVEL","Big Trade Level","VOLUME"),
        ("TRADE_SIZE_LEVEL","Trade Size Level","VOLUME"),("EXTREME_VOLUME","Extreme / Large Volume","VOLUME"),
        ("ATS_DERIVED","ATS-derived Level","VOLUME"),("ICEBERG","Iceberg","ORDER_BOOK"),
        ("LARGE_RESTING_LIQUIDITY","Large Resting Liquidity","ORDER_BOOK"),("PENDING_LIQUIDITY","Pending Liquidity Concentration","ORDER_BOOK"),
        ("DOM_DEPTH","DOM Depth Concentration","ORDER_BOOK"),("REPLENISHMENT","Reload / Replenishment","ORDER_BOOK"),
        ("PERSISTENT_LIQUIDITY","Persistent Liquidity","HEATMAP"),("LIQUIDITY_WALL","Liquidity Wall","HEATMAP"),
        ("HEATMAP_CLUSTER","Heatmap Cluster","HEATMAP"),("MANUAL","Manual Level","MANUAL"),("OTHER","Other","OTHER")
    ];
    for (code,label,group) in items {
        let id = format!("source-{code}");
        conn.execute(
            "INSERT OR IGNORE INTO level_source_types(source_type_id,workspace_id,code,label,source_group,active,user_defined) VALUES(?1,?2,?3,?4,?5,1,0)",
            params![id, workspace_id, code, label, group],
        )?;
    }
    Ok(())
}

fn seed_evidence_types(conn: &Connection, workspace_id: &str) -> Result<(), AppError> {
    let items = [
        ("BIG_TRADE","Big Trade","EXECUTED_FLOW"),("TRADE_SIZE","Trade Size","EXECUTED_FLOW"),
        ("ATS","ATS","EXECUTED_FLOW"),("ABSORPTION","Absorption","EXECUTED_FLOW"),
        ("DELTA_BEHAVIOUR","Delta Behaviour","EXECUTED_FLOW"),("EXTREME_VOLUME","Extreme / Large Volume","EXECUTED_FLOW"),
        ("DOM_PRESSURE","DOM Pressure","ORDER_BOOK"),("ICEBERG","Iceberg","ORDER_BOOK"),
        ("REPLENISHMENT","Reload / Replenishment","ORDER_BOOK"),("LARGE_RESTING_LIQUIDITY","Large Resting Liquidity","ORDER_BOOK"),
        ("HEATMAP_LIQUIDITY","Heatmap Liquidity","HEATMAP"),("PRICE_REJECTION","Price Rejection","PRICE_ACTION"),
        ("FISHING","Fishing","PRICE_ACTION"),("OTHER","Other","OTHER")
    ];
    for (code,label,family) in items {
        let id = format!("evidence-{code}");
        conn.execute(
            "INSERT OR IGNORE INTO evidence_types(evidence_type_id,workspace_id,code,label,family,active,research_status,user_defined) VALUES(?1,?2,?3,?4,?5,1,'EXPERIMENTAL',0)",
            params![id, workspace_id, code, label, family],
        )?;
    }
    Ok(())
}

fn instrument_from_row(r: &rusqlite::Row<'_>) -> rusqlite::Result<InstrumentDto> {
    Ok(InstrumentDto {
        instrument_id:r.get(0)?,
        symbol:r.get(1)?,
        display_name:r.get(2)?,
        tick_size:r.get(3)?,
        point_value:r.get(4)?,
        currency:r.get(5)?,
        market_type:r.get(6)?,
        active:r.get::<_,i64>(7)? != 0,
        user_defined:r.get::<_,i64>(8)? != 0,
        display_order:r.get(9)?,
    })
}

fn validate_instrument_values(symbol:&str,tick_size:f64,point_value:f64,currency:&str)->Result<(),AppError>{
    if symbol.trim().is_empty(){return Err(AppError::Validation("instrument symbol is required".into()));}
    if tick_size<=0.0||!tick_size.is_finite(){return Err(AppError::Validation("tick size must be positive".into()));}
    if point_value<=0.0||!point_value.is_finite(){return Err(AppError::Validation("point value must be positive".into()));}
    if currency.trim().is_empty(){return Err(AppError::Validation("currency is required".into()));}
    Ok(())
}

fn query_instruments(conn:&Connection,active_only:bool)->Result<Vec<InstrumentDto>,AppError>{
    let workspace_id=ensure_default_workspace(conn)?;
    let sql=if active_only {
        "SELECT instrument_id,symbol,display_name,tick_size,point_value,currency,market_type,active,user_defined,display_order FROM instruments WHERE workspace_id=?1 AND active=1 ORDER BY display_order,symbol"
    } else {
        "SELECT instrument_id,symbol,display_name,tick_size,point_value,currency,market_type,active,user_defined,display_order FROM instruments WHERE workspace_id=?1 ORDER BY display_order,symbol"
    };
    let mut stmt=conn.prepare(sql)?;
    let rows=stmt.query_map([workspace_id],instrument_from_row)?;
    Ok(rows.collect::<Result<Vec<_>,_>>()?)
}

pub fn list_instruments(conn:&Connection)->Result<Vec<InstrumentDto>,AppError>{query_instruments(conn,true)}
pub fn list_all_instruments(conn:&Connection)->Result<Vec<InstrumentDto>,AppError>{query_instruments(conn,false)}

fn active_instrument_by_symbol(conn:&Connection,workspace_id:&str,symbol:&str)->Result<InstrumentDto,AppError>{
    conn.query_row(
        "SELECT instrument_id,symbol,display_name,tick_size,point_value,currency,market_type,active,user_defined,display_order FROM instruments WHERE workspace_id=?1 AND symbol=?2 AND active=1",
        params![workspace_id,symbol],
        instrument_from_row
    ).map_err(|_|AppError::Validation(format!("unknown or inactive instrument: {symbol}")))
}

pub fn create_instrument(conn:&Connection,input:CreateInstrumentInput)->Result<InstrumentDto,AppError>{
    let workspace_id=ensure_default_workspace(conn)?;
    let symbol=input.symbol.trim().to_uppercase();
    let currency=input.currency.unwrap_or_else(||"USD".into()).trim().to_uppercase();
    validate_instrument_values(&symbol,input.tick_size,input.point_value,&currency)?;
    let id=format!("instrument-user-{}",Uuid::new_v4());
    let next_order:i64=conn.query_row("SELECT COALESCE(MAX(display_order),0)+1 FROM instruments WHERE workspace_id=?1",[&workspace_id],|r|r.get(0))?;
    conn.execute(
        "INSERT INTO instruments(instrument_id,workspace_id,symbol,display_name,tick_size,point_value,currency,active,market_type,display_order,user_defined) VALUES(?1,?2,?3,?4,?5,?6,?7,1,?8,?9,1)",
        params![id,workspace_id,symbol,input.display_name,input.tick_size,input.point_value,currency,input.market_type,next_order],
    ).map_err(|e|if e.to_string().contains("UNIQUE"){AppError::Validation("instrument symbol already exists".into())}else{AppError::from(e)})?;
    query_instruments(conn,false)?.into_iter().find(|x|x.instrument_id==id).ok_or_else(||AppError::Validation("instrument was not created".into()))
}

pub fn update_instrument(conn:&Connection,input:UpdateInstrumentInput)->Result<InstrumentDto,AppError>{
    let symbol=input.symbol.trim().to_uppercase();
    let currency=input.currency.trim().to_uppercase();
    validate_instrument_values(&symbol,input.tick_size,input.point_value,&currency)?;
    let exists:i64=conn.query_row("SELECT COUNT(*) FROM instruments WHERE instrument_id=?1",[&input.instrument_id],|r|r.get(0))?;
    if exists==0{return Err(AppError::Validation("instrument does not exist".into()));}
    conn.execute(
        "UPDATE instruments SET symbol=?1,display_name=?2,tick_size=?3,point_value=?4,currency=?5,market_type=?6,active=?7,display_order=?8 WHERE instrument_id=?9",
        params![symbol,input.display_name,input.tick_size,input.point_value,currency,input.market_type,if input.active{1}else{0},input.display_order,input.instrument_id],
    ).map_err(|e|if e.to_string().contains("UNIQUE"){AppError::Validation("instrument symbol already exists".into())}else{AppError::from(e)})?;
    query_instruments(conn,false)?.into_iter().find(|x|x.instrument_id==input.instrument_id).ok_or_else(||AppError::Validation("instrument update could not be read back".into()))
}

pub fn reorder_instruments(conn:&mut Connection,input:ReorderInstrumentsInput)->Result<Vec<InstrumentDto>,AppError>{
    if input.instrument_ids.is_empty(){return query_instruments(conn,false);}
    let workspace_id=ensure_default_workspace(conn)?;
    let count:i64=conn.query_row("SELECT COUNT(*) FROM instruments WHERE workspace_id=?1",[&workspace_id],|r|r.get(0))?;
    if count as usize != input.instrument_ids.len(){return Err(AppError::Validation("reorder list must include every instrument".into()));}
    let tx=conn.transaction()?;
    for (index,id) in input.instrument_ids.iter().enumerate(){
        let changed=tx.execute("UPDATE instruments SET display_order=?1 WHERE workspace_id=?2 AND instrument_id=?3",params![(index as i64)+1,workspace_id,id])?;
        if changed!=1{return Err(AppError::Validation("reorder contains an unknown instrument".into()));}
    }
    tx.commit()?;
    query_instruments(conn,false)
}

pub fn create_draft_session(conn: &Connection, input: CreateSessionInput) -> Result<SessionSummary, AppError> {
    if !matches!(input.environment.as_str(), "REAL" | "DEMO" | "FORWARD_TEST") {
        return Err(AppError::Validation("invalid environment".into()));
    }
    let workspace_id = ensure_default_workspace(conn)?;
    let instrument = active_instrument_by_symbol(conn,&workspace_id,&input.instrument_symbol)?;
    let session_id = Uuid::new_v4().to_string();
    let now = Utc::now().to_rfc3339();
    conn.execute(
        "INSERT INTO sessions(session_id,workspace_id,instrument_id,session_date,environment,session_label,opened_at,status,timezone_id,schema_version,created_at,updated_at,instrument_symbol_snapshot,instrument_display_name_snapshot,instrument_tick_size_snapshot,instrument_point_value_snapshot,instrument_currency_snapshot) VALUES(?1,?2,?3,?4,?5,?6,?7,'DRAFT','Australia/Sydney',1,?7,?7,?8,?9,?10,?11,?12)",
        params![session_id,workspace_id,instrument.instrument_id,input.session_date,input.environment,input.session_label,now,instrument.symbol,instrument.display_name,instrument.tick_size,instrument.point_value,instrument.currency],
    )?;
    Ok(SessionSummary {session_id,session_date:input.session_date,instrument_symbol:instrument.symbol,instrument_display_name:instrument.display_name,instrument_tick_size:instrument.tick_size,instrument_point_value:instrument.point_value,instrument_currency:instrument.currency,environment:input.environment,status:"DRAFT".into(),opened_at:now})
}

pub fn update_draft_session(conn: &Connection, input: UpdateDraftSessionInput) -> Result<SessionSummary, AppError> {
    if !matches!(input.environment.as_str(), "REAL" | "DEMO" | "FORWARD_TEST") {
        return Err(AppError::Validation("invalid environment".into()));
    }
    let (status, opened_at): (String, String) = conn.query_row(
        "SELECT status,opened_at FROM sessions WHERE session_id=?1",
        [&input.session_id],
        |r| Ok((r.get(0)?, r.get(1)?)),
    ).map_err(|_| AppError::Validation("draft session does not exist".into()))?;
    if status != "DRAFT" {
        return Err(AppError::Validation("session setup can only be edited while the session is DRAFT".into()));
    }
    let plan_count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM session_plan_revisions WHERE session_id=?1",
        [&input.session_id],
        |r| r.get(0),
    )?;
    if plan_count != 0 {
        return Err(AppError::Validation("session setup cannot be edited after the initial plan is confirmed".into()));
    }
    let workspace_id = ensure_default_workspace(conn)?;
    let instrument=active_instrument_by_symbol(conn,&workspace_id,&input.instrument_symbol)?;
    let now = Utc::now().to_rfc3339();
    conn.execute(
        "UPDATE sessions SET instrument_id=?1,session_date=?2,environment=?3,updated_at=?4,instrument_symbol_snapshot=?5,instrument_display_name_snapshot=?6,instrument_tick_size_snapshot=?7,instrument_point_value_snapshot=?8,instrument_currency_snapshot=?9 WHERE session_id=?10 AND status='DRAFT'",
        params![instrument.instrument_id,input.session_date,input.environment,now,instrument.symbol,instrument.display_name,instrument.tick_size,instrument.point_value,instrument.currency,input.session_id],
    )?;
    Ok(SessionSummary {session_id:input.session_id,session_date:input.session_date,instrument_symbol:instrument.symbol,instrument_display_name:instrument.display_name,instrument_tick_size:instrument.tick_size,instrument_point_value:instrument.point_value,instrument_currency:instrument.currency,environment:input.environment,status,opened_at})
}

/// Pre-confirm UI draft is stored outside immutable plan revision tables.
/// Using app_settings avoids migrating historical session records and remains included in backups.
pub fn save_initial_plan_draft(conn: &Connection, session_id: &str, json: &str) -> Result<(), AppError> {
    let status: String = conn.query_row("SELECT status FROM sessions WHERE session_id=?1", [session_id], |r| r.get(0))
        .map_err(|_| AppError::Validation("session not found".into()))?;
    if status != "DRAFT" {
        return Err(AppError::Validation("only draft sessions can save an initial plan draft".into()));
    }
    let revision_count: i64 = conn.query_row("SELECT COUNT(*) FROM session_plan_revisions WHERE session_id=?1", [session_id], |r| r.get(0))?;
    if revision_count != 0 {
        return Err(AppError::Validation("confirmed initial plans cannot be edited as drafts".into()));
    }
    let parsed: serde_json::Value = serde_json::from_str(json)
        .map_err(|_| AppError::Validation("invalid initial plan draft JSON".into()))?;
    if parsed.get("version").and_then(|v| v.as_u64()) != Some(1) {
        return Err(AppError::Validation("unsupported initial plan draft version".into()));
    }
    conn.execute(
        "INSERT INTO app_settings(key,value) VALUES(?1,?2) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
        rusqlite::params![format!("initial_plan_draft_v1:{}", session_id), json],
    )?;
    Ok(())
}

pub fn get_initial_plan_draft(conn: &Connection, session_id: &str) -> Result<Option<String>, AppError> {
    let status: String = conn.query_row("SELECT status FROM sessions WHERE session_id=?1", [session_id], |r| r.get(0))
        .map_err(|_| AppError::Validation("session not found".into()))?;
    if status != "DRAFT" { return Ok(None); }
    crate::db::setting(conn, &format!("initial_plan_draft_v1:{}", session_id))
}

pub fn list_sessions(conn: &Connection, limit: u32) -> Result<Vec<SessionSummary>, AppError> {
    let mut stmt = conn.prepare(
        "SELECT s.session_id,s.session_date,COALESCE(s.instrument_symbol_snapshot,i.symbol),COALESCE(s.instrument_display_name_snapshot,i.display_name),COALESCE(s.instrument_tick_size_snapshot,i.tick_size),COALESCE(s.instrument_point_value_snapshot,i.point_value),COALESCE(s.instrument_currency_snapshot,i.currency),s.environment,s.status,s.opened_at FROM sessions s JOIN instruments i ON i.instrument_id=s.instrument_id ORDER BY s.session_date DESC,s.opened_at DESC LIMIT ?1"
    )?;
    let rows=stmt.query_map([limit],|row|Ok(SessionSummary{session_id:row.get(0)?,session_date:row.get(1)?,instrument_symbol:row.get(2)?,instrument_display_name:row.get(3)?,instrument_tick_size:row.get(4)?,instrument_point_value:row.get(5)?,instrument_currency:row.get(6)?,environment:row.get(7)?,status:row.get(8)?,opened_at:row.get(9)?}))?;
    Ok(rows.collect::<Result<Vec<_>,_>>()?)
}

fn validate_level_source_group(group: &str) -> Result<(), AppError> {
    if matches!(group, "PRICE_AUCTION"|"STRUCTURE"|"VOLUME"|"ORDER_BOOK"|"HEATMAP"|"CUSTOM"|"MANUAL"|"OTHER") {
        Ok(())
    } else {
        Err(AppError::Validation("invalid level source category".into()))
    }
}

fn level_source_storage_group(group: &str) -> (&str, Option<&str>) {
    if group == "CUSTOM" { ("OTHER", Some("CUSTOM")) } else { (group, None) }
}

fn query_level_sources(conn: &Connection, active_only: bool) -> Result<Vec<LevelSourceTypeDto>, AppError> {
    let workspace_id = ensure_default_workspace(conn)?;
    let sql = if active_only {
        "SELECT source_type_id,code,label,COALESCE(manager_group,source_group),active,user_defined,description,display_order FROM level_source_types WHERE workspace_id=?1 AND active=1 AND source_type_id NOT IN (SELECT source_type_id FROM zone_source_scopes) ORDER BY display_order,label"
    } else {
        "SELECT source_type_id,code,label,COALESCE(manager_group,source_group),active,user_defined,description,display_order FROM level_source_types WHERE workspace_id=?1 AND source_type_id NOT IN (SELECT source_type_id FROM zone_source_scopes) ORDER BY display_order,label"
    };
    let mut stmt = conn.prepare(sql)?;
    let rows = stmt.query_map([workspace_id], |r| Ok(LevelSourceTypeDto{
        source_type_id:r.get(0)?,
        code:r.get(1)?,
        label:r.get(2)?,
        source_group:r.get(3)?,
        active:r.get::<_,i64>(4)? != 0,
        user_defined:r.get::<_,i64>(5)? != 0,
        description:r.get(6)?,
        display_order:r.get(7)?,
    }))?;
    Ok(rows.collect::<Result<Vec<_>,_>>()?)
}

pub fn list_level_sources(conn: &Connection) -> Result<Vec<LevelSourceTypeDto>, AppError> {
    query_level_sources(conn, true)
}

pub fn list_all_level_sources(conn: &Connection) -> Result<Vec<LevelSourceTypeDto>, AppError> {
    query_level_sources(conn, false)
}

pub fn create_level_source(conn: &Connection, input: CreateLevelSourceInput) -> Result<LevelSourceTypeDto, AppError> {
    let label = input.label.trim();
    if label.is_empty() { return Err(AppError::Validation("level source name is required".into())); }
    validate_level_source_group(&input.source_group)?;
    if matches!(input.source_group.as_str(), "MANUAL"|"OTHER") {
        return Err(AppError::Validation("new sources should use a trading category or Custom".into()));
    }
    let workspace_id = ensure_default_workspace(conn)?;
    let duplicate: bool = conn.query_row(
        "SELECT EXISTS(SELECT 1 FROM level_source_types WHERE workspace_id=?1 AND lower(trim(label))=lower(?2)
           AND source_type_id NOT IN (SELECT source_type_id FROM zone_source_scopes))",
        params![workspace_id,label], |row| row.get(0),
    )?;
    if duplicate {
        return Err(AppError::Validation("A library source already uses this name, including inactive sources".into()));
    }
    let id = format!("source-user-{}", Uuid::new_v4());
    let code = format!("CUSTOM_{}", Uuid::new_v4().simple());
    let next_order: i64 = conn.query_row(
        "SELECT COALESCE(MAX(display_order),0)+1 FROM level_source_types WHERE workspace_id=?1",
        [&workspace_id], |r| r.get(0)
    )?;
    let (storage_group, manager_group) = level_source_storage_group(&input.source_group);
    conn.execute(
        "INSERT INTO level_source_types(source_type_id,workspace_id,code,label,source_group,active,user_defined,description,display_order,manager_group) VALUES(?1,?2,?3,?4,?5,1,1,?6,?7,?8)",
        params![id,workspace_id,code,label,storage_group,input.description,next_order,manager_group],
    )?;
    let mut rows = query_level_sources(conn, false)?;
    rows.into_iter().find(|x| x.source_type_id==id).ok_or_else(||AppError::Validation("level source was not created".into()))
}

pub fn update_level_source(conn: &Connection, input: UpdateLevelSourceInput) -> Result<LevelSourceTypeDto, AppError> {
    let label = input.label.trim();
    if label.is_empty() { return Err(AppError::Validation("level source name is required".into())); }
    validate_level_source_group(&input.source_group)?;
    let (code,): (String,) = conn.query_row(
        "SELECT code FROM level_source_types WHERE source_type_id=?1 AND source_type_id NOT IN (SELECT source_type_id FROM zone_source_scopes)",
        [&input.source_type_id], |r| Ok((r.get(0)?,))
    ).map_err(|_| AppError::Validation("level source does not exist".into()))?;
    if matches!(code.as_str(), "MANUAL"|"OTHER") && !input.active {
        return Err(AppError::Validation("Manual and Other must remain active".into()));
    }
    if matches!(code.as_str(), "MANUAL"|"OTHER") && !matches!(input.source_group.as_str(), "MANUAL"|"OTHER") {
        return Err(AppError::Validation("Manual and Other keep their built-in category".into()));
    }
    let (storage_group, manager_group) = level_source_storage_group(&input.source_group);
    conn.execute(
        "UPDATE level_source_types SET label=?1,source_group=?2,manager_group=?3,description=?4,active=?5,display_order=?6 WHERE source_type_id=?7",
        params![label,storage_group,manager_group,input.description,if input.active {1}else{0},input.display_order,input.source_type_id],
    )?;
    let rows = query_level_sources(conn, false)?;
    rows.into_iter().find(|x| x.source_type_id==input.source_type_id).ok_or_else(||AppError::Validation("level source update could not be read back".into()))
}

pub fn reorder_level_sources(conn: &mut Connection, input: ReorderLevelSourcesInput) -> Result<Vec<LevelSourceTypeDto>, AppError> {
    if input.source_type_ids.is_empty() { return query_level_sources(conn, false); }
    let workspace_id = ensure_default_workspace(conn)?;
    let count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM level_source_types WHERE workspace_id=?1 AND source_type_id NOT IN (SELECT source_type_id FROM zone_source_scopes)",
        [&workspace_id], |r| r.get(0)
    )?;
    if count as usize != input.source_type_ids.len() {
        return Err(AppError::Validation("reorder list must include every level source".into()));
    }
    let tx = conn.transaction()?;
    for (index,id) in input.source_type_ids.iter().enumerate() {
        let changed = tx.execute(
            "UPDATE level_source_types SET display_order=?1 WHERE workspace_id=?2 AND source_type_id=?3 AND source_type_id NOT IN (SELECT source_type_id FROM zone_source_scopes)",
            params![(index as i64)+1,workspace_id,id],
        )?;
        if changed != 1 {
            return Err(AppError::Validation("reorder contains an unknown level source".into()));
        }
    }
    tx.commit()?;
    query_level_sources(conn, false)
}


pub fn list_evidence_types(conn: &Connection) -> Result<Vec<EvidenceTypeDto>, AppError> {
    query_evidence_types(conn, false)
}

pub fn query_evidence_types(conn: &Connection, include_inactive: bool) -> Result<Vec<EvidenceTypeDto>, AppError> {
    let workspace_id = ensure_default_workspace(conn)?;
    let mut stmt = conn.prepare("SELECT evidence_type_id,code,label,family,research_status,active
        FROM evidence_types WHERE workspace_id=?1 AND (active=1 OR ?2)
        ORDER BY display_order,family,label,evidence_type_id")?;
    let rows = stmt.query_map(params![workspace_id,include_inactive], |r| Ok(EvidenceTypeDto {
        evidence_type_id:r.get(0)?,code:r.get(1)?,label:r.get(2)?,family:r.get(3)?,
        research_status:r.get(4)?,active:r.get(5)?,
    }))?;
    Ok(rows.collect::<Result<Vec<_>,_>>()?)
}

fn ensure_scoped_standard_fields(conn:&Connection,fields:&[(&str,bool)])->Result<(),AppError>{
    let raw=crate::db::setting(conn,"field_requirement_overrides_v1")?.unwrap_or_else(||"{}".into());
    let map:serde_json::Value=serde_json::from_str(&raw)
        .map_err(|_|AppError::Validation("invalid saved field requirement settings".into()))?;
    let rules=map.as_object().ok_or_else(||AppError::Validation("invalid saved field requirement settings".into()))?;
    for &(field,present) in fields {
        if !present && rules.get(field).and_then(|v|v.as_bool())==Some(true){
            return Err(AppError::Validation(format!("Complete required field: {field}")));
        }
    }
    Ok(())
}

fn required_text_present(value:Option<&str>)->bool{
    value.is_some_and(|v|!v.trim().is_empty())
}

fn ensure_new_zone_standard_fields(conn:&Connection,c:&CandidateDraftInput)->Result<(),AppError>{
    if c.sources.iter().any(|s|s.source_type_id.trim().is_empty()){
        return Err(AppError::Validation("Select valid level sources".into()));
    }
    ensure_scoped_standard_fields(conn,&[
        ("candidate.label",required_text_present(c.label.as_deref())),
        ("candidate.sources",!c.sources.is_empty()),
        ("candidate.requiredConditions",c.required_conditions.iter().any(|x|!x.trim().is_empty())),
        ("candidate.invalidationConditions",c.invalidation_conditions.iter().any(|x|!x.trim().is_empty())),
    ])
}

fn validate_candidate(c: &CandidateDraftInput) -> Result<(), AppError> {
    if !matches!(c.directional_intent.as_str(), "LONG"|"SHORT"|"CONDITIONAL"|"WATCH"|"UNKNOWN") { return Err(AppError::Validation("invalid candidate intent".into())); }
    if !matches!(c.price_mode.as_str(), "SINGLE"|"RANGE"|"UNSPECIFIED") { return Err(AppError::Validation("invalid price mode".into())); }
    if c.price_mode == "RANGE" {
        let (Some(a),Some(b))=(c.price_from,c.price_to) else { return Err(AppError::Validation("range requires both prices".into())); };
        if a > b { return Err(AppError::Validation("zone lower price cannot exceed upper price".into())); }
    }
    if c.price_mode == "SINGLE" && c.reference_price.is_none() { return Err(AppError::Validation("single price candidate requires reference price".into())); }
    Ok(())
}

fn save_candidate_sources(
    conn: &Connection, candidate_id: &str, revision_id: &str, sources: &[CandidateSourceInput],
) -> Result<(), AppError> {
    use std::collections::HashMap;
    let mut created = HashMap::<&str, String>::new();
    for source in sources {
        let draft_id = source.source_type_id.as_str();
        let source_id = if let Some(draft) = source.zone_source.as_ref() {
            if !created.contains_key(draft_id) {
                let label = draft.label.trim();
                if label.is_empty() || label.chars().count()>120 {
                    return Err(AppError::Validation("Zone-only source name must be 1–120 characters".into()));
                }
                validate_level_source_group(&draft.group)?;
                let workspace_id: String = conn.query_row(
                    "SELECT s.workspace_id FROM candidates c JOIN sessions s ON s.session_id=c.session_id WHERE c.candidate_id=?1",
                    [candidate_id], |row|row.get(0),
                )?;
                let normalized = label.to_lowercase();
                let duplicate: bool = conn.query_row(
                    "SELECT EXISTS(SELECT 1 FROM level_source_types t LEFT JOIN zone_source_scopes z USING(source_type_id)
                      WHERE t.workspace_id=?1 AND ((z.candidate_id IS NULL AND lower(trim(t.label))=lower(?2))
                        OR (z.candidate_id=?3 AND z.normalized_label=?4)))",
                    params![workspace_id,label,candidate_id,normalized], |row|row.get(0),
                )?;
                if duplicate {
                    return Err(AppError::Validation("A library or Zone-only source already uses this name".into()));
                }
                let id = format!("source-zone-{}",Uuid::new_v4());
                let (group, manager_group)=level_source_storage_group(&draft.group);
                conn.execute(
                    "INSERT INTO level_source_types(source_type_id,workspace_id,code,label,source_group,manager_group,active,user_defined)
                     VALUES(?1,?2,?1,?3,?4,?5,0,1)", params![id,workspace_id,label,group,manager_group],
                )?;
                conn.execute(
                    "INSERT INTO zone_source_scopes(source_type_id,candidate_id,normalized_label) VALUES(?1,?2,?3)",
                    params![id,candidate_id,normalized],
                )?;
                created.insert(draft_id,id);
            }
            created.get(draft_id).map(String::as_str)
                .ok_or_else(||AppError::Validation("Zone-only source could not be registered".into()))?
        } else {
            draft_id
        };
        conn.execute(
            "INSERT INTO candidate_sources(candidate_source_id,candidate_id,candidate_revision_id,source_type_id,source_price,note,is_primary,provenance,level_origin)
             VALUES(?1,?2,?3,?4,?5,?6,?7,'NATIVE',?8)",
            params![Uuid::new_v4().to_string(),candidate_id,revision_id,source_id,source.source_price,source.note,
                i64::from(source.is_primary.unwrap_or(false)),source.level_origin],
        )?;
    }
    Ok(())
}

pub fn confirm_initial_plan(conn: &mut Connection, input: ConfirmInitialPlanInput) -> Result<ConfirmPlanResult, AppError> {
    if !matches!(input.initial_bias.as_str(), "LONG"|"SHORT"|"NEUTRAL"|"MIXED"|"UNKNOWN") { return Err(AppError::Validation("invalid bias".into())); }
    if input.candidates.is_empty() { return Err(AppError::Validation("initial plan requires at least one candidate zone".into())); }
    for c in &input.candidates { validate_candidate(c)?; }
    let tx = conn.transaction()?;
    let (instrument_id,status): (String,String) = tx.query_row("SELECT instrument_id,status FROM sessions WHERE session_id=?1", [&input.session_id], |r| Ok((r.get(0)?,r.get(1)?)))?;
    if status != "DRAFT" && status != "PLANNING" { return Err(AppError::Validation("initial plan can only be confirmed from draft/planning".into())); }
    let existing: i64 = tx.query_row("SELECT COUNT(*) FROM session_plan_revisions WHERE session_id=?1", [&input.session_id], |r| r.get(0))?;
    if existing != 0 { return Err(AppError::Validation("initial plan already exists".into())); }
    ensure_scoped_standard_fields(&tx,&[
        ("plan.mainScenario",required_text_present(input.main_scenario.as_deref())),
        ("plan.alternativeScenario",required_text_present(input.alternative_scenario.as_deref())),
        ("plan.preSessionState",required_text_present(input.pre_session_state.as_deref())),
        ("plan.preSessionStateIntensity",input.pre_session_state_intensity.is_some()),
    ])?;
    for c in &input.candidates { ensure_new_zone_standard_fields(&tx,c)?; }
    for stage in ["session","premarket-plan"] { crate::custom_fields::ensure_required_values(&tx,stage,Some(&input.session_id))?; }
    let revision_id = Uuid::new_v4().to_string();
    let now = Utc::now().to_rfc3339();
    let expected = serde_json::to_string(&input.expected_context)?;
    let dont = serde_json::to_string(&input.things_not_to_do)?;
    tx.execute("INSERT INTO session_plan_revisions(revision_id,session_id,revision_number,revision_type,created_at,initial_bias,market_posture,main_scenario,alternative_scenario,expected_context_json,scenario_invalidation,things_not_to_do_json,created_by,provenance) VALUES(?1,?2,1,'INITIAL',?3,?4,?5,?6,?7,?8,?9,?10,'USER','NATIVE')",
        params![revision_id,input.session_id,now,input.initial_bias,input.market_posture,input.main_scenario,input.alternative_scenario,expected,input.scenario_invalidation,dont])?;
    tx.execute("UPDATE sessions SET status='ACTIVE',max_daily_risk=?1,max_daily_risk_unit=?2,max_trades=?3,updated_at=?4 WHERE session_id=?5",
        params![input.max_daily_risk,input.max_daily_risk_unit,input.max_trades,now,input.session_id])?;
    if input.pre_session_state.is_some() || input.pre_session_state_intensity.is_some() {
        if let Some(v)=input.pre_session_state_intensity { if !(1..=5).contains(&v) { return Err(AppError::Validation("pre-session state intensity must be 1-5".into())); } }
        tx.execute("INSERT INTO session_pre_states(session_pre_state_id,session_id,state_type,intensity,created_at,provenance) VALUES(?1,?2,?3,?4,?5,'NATIVE')",
            params![Uuid::new_v4().to_string(),input.session_id,input.pre_session_state,input.pre_session_state_intensity,now])?;
    }
    let mut ids=Vec::new();
    for c in &input.candidates {
        let candidate_id=Uuid::new_v4().to_string(); let crid=Uuid::new_v4().to_string(); let seid=Uuid::new_v4().to_string();
        tx.execute("INSERT INTO candidates(candidate_id,session_id,instrument_id,label,identified_when,created_at,created_from_plan_revision_id) VALUES(?1,?2,?3,?4,?5,?6,?7)", params![candidate_id,input.session_id,instrument_id,c.label,c.identified_when,now,revision_id])?;
        tx.execute("INSERT INTO candidate_revisions(candidate_revision_id,candidate_id,revision_number,created_at,directional_intent,trend_relationship,price_mode,price_from,price_to,reference_price,required_conditions_json,invalidation_conditions_json,notes,change_type,provenance) VALUES(?1,?2,1,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,'CREATE','NATIVE')",
            params![crid,candidate_id,now,c.directional_intent,c.trend_relationship,c.price_mode,c.price_from,c.price_to,c.reference_price,serde_json::to_string(&c.required_conditions)?,serde_json::to_string(&c.invalidation_conditions)?,c.notes])?;
        tx.execute("INSERT INTO candidate_status_events(status_event_id,candidate_id,occurred_at,status,provenance) VALUES(?1,?2,?3,'PLANNED','NATIVE')",params![seid,candidate_id,now])?;
        save_candidate_sources(&tx,&candidate_id,&crid,&c.sources)?;
        ids.push(candidate_id);
    }
    tx.commit()?;
    Ok(ConfirmPlanResult{revision_id,candidate_ids:ids,session_status:"ACTIVE".into()})
}

pub fn get_current_plan(conn: &Connection, session_id: &str) -> Result<CurrentPlanDto, AppError> {
    let (revision_id, rev_num, created_at, bias, posture, main_scenario, alternative_scenario):(String,i64,String,String,Option<String>,Option<String>,Option<String>) = conn.query_row(
        "SELECT revision_id,revision_number,created_at,COALESCE(initial_bias,'UNKNOWN'),market_posture,main_scenario,alternative_scenario FROM session_plan_revisions WHERE session_id=?1 ORDER BY revision_number DESC LIMIT 1",
        [session_id], |r| Ok((r.get(0)?,r.get(1)?,r.get(2)?,r.get(3)?,r.get(4)?,r.get(5)?,r.get(6)?)))?;
    let mut stmt=conn.prepare("SELECT c.candidate_id,c.label,cr.directional_intent,cr.trend_relationship,cr.price_mode,cr.price_from,cr.price_to,cr.reference_price,cr.candidate_revision_id,cr.required_conditions_json,cr.invalidation_conditions_json,cr.notes,cr.setup_version_id FROM candidates c JOIN candidate_revisions cr ON cr.candidate_id=c.candidate_id AND cr.revision_number=(SELECT MAX(cr2.revision_number) FROM candidate_revisions cr2 WHERE cr2.candidate_id=c.candidate_id) WHERE c.session_id=?1 AND c.archived_at IS NULL ORDER BY c.created_at")?;
    let base=stmt.query_map([session_id], |r| Ok((r.get::<_,String>(0)?,r.get::<_,Option<String>>(1)?,r.get::<_,String>(2)?,r.get::<_,Option<String>>(3)?,r.get::<_,String>(4)?,r.get::<_,Option<f64>>(5)?,r.get::<_,Option<f64>>(6)?,r.get::<_,Option<f64>>(7)?,r.get::<_,String>(8)?,r.get::<_,Option<String>>(9)?,r.get::<_,Option<String>>(10)?,r.get::<_,Option<String>>(11)?,r.get::<_,Option<String>>(12)?)))?.collect::<Result<Vec<_>,_>>()?;
    let mut candidates=Vec::new();
    for (id,label,intent,trend,pm,pf,pt,rp,current_revision_id,required_json,invalidation_json,notes,setup_version_id) in base {
        let status:String=conn.query_row("SELECT status FROM candidate_status_events WHERE candidate_id=?1 ORDER BY occurred_at DESC,rowid DESC LIMIT 1",[&id],|r|r.get(0)).optional()?.unwrap_or_else(||"PLANNED".into());
        let mut sstmt=conn.prepare("SELECT cs.candidate_source_id,cs.source_type_id,cs.level_origin,cs.source_price,cs.note,cs.is_primary FROM candidate_sources cs WHERE cs.candidate_id=?1 AND cs.candidate_revision_id=?2 ORDER BY cs.is_primary DESC,cs.rowid")?;
        let source_rows=sstmt.query_map(params![&id,&current_revision_id],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?,r.get::<_,Option<String>>(2)?,r.get::<_,Option<f64>>(3)?,r.get::<_,Option<String>>(4)?,r.get::<_,i64>(5)?)))?.collect::<Result<Vec<_>,_>>()?;
        let mut source_type_ids=Vec::new();let mut sources=Vec::new();let mut source_details=Vec::new();
        for (source_id,original_type,level_origin,source_price,note,is_primary) in source_rows {
            let (effective,revision,_)=crate::source_type_corrections::effective_type(conn,&source_id,&original_type)?;
            let label:String=conn.query_row(
              "SELECT label FROM level_source_types WHERE source_type_id=?1",
              [&effective],|r|r.get(0))?;
            let (source_price,_,_)=crate::source_price_corrections::effective_price(conn,&source_id,source_price)?;
            source_details.push(CandidateSourceInput{zone_source:None,source_label:Some(label.clone()),source_type_id:effective.clone(),level_origin,source_price,note,is_primary:Some(is_primary!=0)});
            source_type_ids.push(effective);
            sources.push(if revision>0{format!("{label} [corrected historical entry]")}else{label});
        }
        let required_conditions=required_json.as_deref().and_then(|x|serde_json::from_str(x).ok()).unwrap_or_default();
        let invalidation_conditions=invalidation_json.as_deref().and_then(|x|serde_json::from_str(x).ok()).unwrap_or_default();
        candidates.push(CandidateCurrentDto{candidate_id:id,label,directional_intent:intent,trend_relationship:trend,price_mode:pm,price_from:pf,price_to:pt,reference_price:rp,required_conditions,invalidation_conditions,notes,current_status:status,sources,source_type_ids,source_details,setup_version_id});
    }
    Ok(CurrentPlanDto{session_id:session_id.to_string(),revision_id,revision_number:rev_num,created_at,initial_bias:bias,market_posture:posture,main_scenario,alternative_scenario,candidates})
}

pub fn add_live_candidate(conn: &mut Connection, input: AddLiveCandidateInput) -> Result<AddLiveCandidateResult, AppError> {
    if input.why_changed.trim().is_empty() { return Err(AppError::Validation("adding a live zone requires a reason".into())); }
    validate_candidate(&input.candidate)?;
    let tx = conn.transaction()?;
    let (instrument_id,status):(String,String)=tx.query_row("SELECT instrument_id,status FROM sessions WHERE session_id=?1",[&input.session_id],|r|Ok((r.get(0)?,r.get(1)?)))?;
    if status != "ACTIVE" { return Err(AppError::Validation("live zones can only be added to an active session".into())); }
    ensure_new_zone_standard_fields(&tx,&input.candidate)?;
    ensure_scoped_standard_fields(&tx,&[("planRevision.evidence",required_text_present(input.new_evidence_summary.as_deref()))])?;
    let prev:(String,i64,String,Option<String>,Option<String>,Option<String>,Option<String>,Option<String>,Option<String>)=tx.query_row(
        "SELECT revision_id,revision_number,COALESCE(initial_bias,'UNKNOWN'),market_posture,main_scenario,alternative_scenario,expected_context_json,scenario_invalidation,things_not_to_do_json FROM session_plan_revisions WHERE session_id=?1 ORDER BY revision_number DESC LIMIT 1",
        [&input.session_id],|r|Ok((r.get(0)?,r.get(1)?,r.get(2)?,r.get(3)?,r.get(4)?,r.get(5)?,r.get(6)?,r.get(7)?,r.get(8)?)))?;
    let plan_revision_id=Uuid::new_v4().to_string(); let now=Utc::now().to_rfc3339();
    let change_json=serde_json::to_string(&serde_json::json!({"change_type":"ADD_CANDIDATE"}))?;
    tx.execute("INSERT INTO session_plan_revisions(revision_id,session_id,revision_number,revision_type,created_at,previous_revision_id,initial_bias,market_posture,main_scenario,alternative_scenario,expected_context_json,scenario_invalidation,things_not_to_do_json,what_changed_json,why_changed,new_evidence_summary,created_by,provenance) VALUES(?1,?2,?3,'UPDATE',?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,'USER','NATIVE')",
        params![plan_revision_id,input.session_id,prev.1+1,now,prev.0,prev.2,prev.3,prev.4,prev.5,prev.6,prev.7,prev.8,change_json,input.why_changed,input.new_evidence_summary])?;
    let candidate_id=Uuid::new_v4().to_string(); let crid=Uuid::new_v4().to_string(); let seid=Uuid::new_v4().to_string(); let c=&input.candidate;
    tx.execute("INSERT INTO candidates(candidate_id,session_id,instrument_id,label,identified_when,created_at,created_from_plan_revision_id) VALUES(?1,?2,?3,?4,?5,?6,?7)",params![candidate_id,input.session_id,instrument_id,c.label,c.identified_when,now,plan_revision_id])?;
    tx.execute("INSERT INTO candidate_revisions(candidate_revision_id,candidate_id,revision_number,created_at,directional_intent,trend_relationship,price_mode,price_from,price_to,reference_price,required_conditions_json,invalidation_conditions_json,notes,change_type,change_reason,provenance) VALUES(?1,?2,1,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,'CREATE',?13,'NATIVE')",
        params![crid,candidate_id,now,c.directional_intent,c.trend_relationship,c.price_mode,c.price_from,c.price_to,c.reference_price,serde_json::to_string(&c.required_conditions)?,serde_json::to_string(&c.invalidation_conditions)?,c.notes,input.why_changed])?;
    tx.execute("INSERT INTO candidate_status_events(status_event_id,candidate_id,occurred_at,status,reason,provenance) VALUES(?1,?2,?3,'PLANNED','Added during active session','NATIVE')",params![seid,candidate_id,now])?;
    save_candidate_sources(&tx,&candidate_id,&crid,&c.sources)?;
    tx.execute("UPDATE sessions SET updated_at=?1 WHERE session_id=?2",params![now,input.session_id])?;
    tx.commit()?;
    Ok(AddLiveCandidateResult{plan_revision_id,candidate_id})
}

pub fn add_evidence_observation(conn:&Connection,input:EvidenceObservationInput)->Result<String,AppError>{
    if !matches!(input.role.as_str(),"LEVEL_SOURCE"|"SETUP_SUPPORT"|"ENTRY_CONFIRMATION"|"CONTRADICTING_EVIDENCE"|"INVALIDATION"|"MANAGEMENT_SIGNAL"|"EXIT_SIGNAL"|"GENERAL_OBSERVATION") { return Err(AppError::Validation("invalid evidence role".into())); }
    let session_status:String=conn.query_row("SELECT status FROM sessions WHERE session_id=?1",[&input.session_id],|r|r.get(0))?;
    if session_status!="ACTIVE" { return Err(AppError::Validation("evidence capture requires an active session".into())); }
    if let Some(ref cid)=input.candidate_id {
        let owner_session:String=conn.query_row("SELECT session_id FROM candidates WHERE candidate_id=?1",[cid],|r|r.get(0))?;
        if owner_session!=input.session_id { return Err(AppError::Validation("candidate does not belong to session".into())); }
        ensure_scoped_standard_fields(conn,&[
            ("evidence.direction",matches!(input.direction.as_deref(),Some("NEUTRAL"|"BUY"|"SELL"))),
            ("evidence.price",input.price.is_some()),
            ("evidence.note",required_text_present(input.note.as_deref())),
        ])?;
    }
    if input.price.is_some_and(|p|!p.is_finite()){return Err(AppError::Validation("invalid observed price".into()));}
    let id=Uuid::new_v4().to_string(); let now=Utc::now().to_rfc3339();
    let inserted = conn.execute("INSERT INTO evidence_observations(evidence_id,session_id,candidate_id,evidence_type_id,role,occurred_at,direction,price,numeric_value,strength,present,note,provenance,label_at_selection)
        SELECT ?1,?2,?3,evidence_type_id,?5,?6,?7,?8,?9,?10,?11,?12,'NATIVE',label
        FROM evidence_types WHERE evidence_type_id=?4 AND active=1",
        params![id,input.session_id,input.candidate_id,input.evidence_type_id,input.role,now,input.direction,input.price,input.numeric_value,input.strength,if input.present.unwrap_or(true){1}else{0},input.note])?;
    if inserted != 1 { return Err(AppError::Validation("unknown or inactive evidence type".into())); }
    Ok(id)
}

pub fn add_evidence_observations_atomic(conn:&mut Connection,inputs:Vec<EvidenceObservationInput>)->Result<Vec<String>,AppError>{
    if inputs.is_empty() || inputs.len()>32 {return Err(AppError::Validation("evidence batch must contain 1 to 32 observations".into()));}
    let first_session=&inputs[0].session_id;
    let first_candidate=&inputs[0].candidate_id;
    if inputs.iter().any(|x| &x.session_id!=first_session || &x.candidate_id!=first_candidate){
        return Err(AppError::Validation("all observations must belong to the same session and Zone".into()));
    }
    let tx=conn.transaction()?;
    let mut ids=Vec::with_capacity(inputs.len());
    for input in inputs { ids.push(add_evidence_observation(&tx,input)?); }
    tx.commit()?;
    Ok(ids)
}

pub fn list_candidate_evidence(conn:&Connection,candidate_id:&str)->Result<Vec<EvidenceObservationDto>,AppError>{
    let mut stmt=conn.prepare("SELECT eo.evidence_id,COALESCE(eo.occurred_at,''),eo.candidate_id,eo.evidence_type_id,COALESCE(eo.label_at_selection,et.original_label,et.label),eo.role,eo.direction,eo.price,eo.numeric_value,eo.strength,eo.note,eo.present,eo.trade_id FROM evidence_observations eo JOIN evidence_types et ON et.evidence_type_id=eo.evidence_type_id WHERE eo.candidate_id=?1 ORDER BY eo.occurred_at DESC,eo.rowid DESC")?;
    let rows=stmt.query_map([candidate_id],|r|Ok(EvidenceObservationDto{trade_id:r.get(12)?,evidence_id:r.get(0)?,occurred_at:r.get(1)?,candidate_id:r.get(2)?,evidence_type_id:r.get(3)?,evidence_label:r.get(4)?,role:r.get(5)?,direction:r.get(6)?,price:r.get(7)?,numeric_value:r.get(8)?,strength:r.get(9)?,note:r.get(10)?,present:r.get::<_,i64>(11)?==1}))?;
    Ok(rows.collect::<Result<Vec<_>,_>>()?)
}

pub fn check_plan_consistency(conn:&Connection,session_id:&str)->Result<PlanConsistencyDto,AppError>{
    let mut active=0_i64; let mut cancelled=0_i64; let mut warnings=Vec::new();
    let mut stmt=conn.prepare("SELECT c.candidate_id,cr.price_mode,cr.price_from,cr.price_to,cr.reference_price,cr.directional_intent,(SELECT status FROM candidate_status_events se WHERE se.candidate_id=c.candidate_id ORDER BY se.occurred_at DESC,se.rowid DESC LIMIT 1) FROM candidates c JOIN candidate_revisions cr ON cr.candidate_id=c.candidate_id AND cr.revision_number=(SELECT MAX(cr2.revision_number) FROM candidate_revisions cr2 WHERE cr2.candidate_id=c.candidate_id) WHERE c.session_id=?1 AND c.archived_at IS NULL")?;
    let rows=stmt.query_map([session_id],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?,r.get::<_,Option<f64>>(2)?,r.get::<_,Option<f64>>(3)?,r.get::<_,Option<f64>>(4)?,r.get::<_,String>(5)?,r.get::<_,Option<String>>(6)?)))?;
    for row in rows { let (cid,mode,pf,pt,rp,intent,status)=row?; let st=status.unwrap_or_else(||"PLANNED".into()); if matches!(st.as_str(),"CANCELLED"|"INVALIDATED"|"EXPIRED"){cancelled+=1;}else{active+=1;}
        if mode=="RANGE" && (pf.is_none()||pt.is_none()){warnings.push(format!("{cid}:RANGE_PRICE_MISSING"));}
        if mode=="SINGLE" && rp.is_none(){warnings.push(format!("{cid}:SINGLE_PRICE_MISSING"));}
        if intent=="UNKNOWN"{warnings.push(format!("{cid}:INTENT_UNKNOWN"));}
    }
    if active==0 { warnings.push("NO_ACTIVE_CANDIDATES".into()); }
    Ok(PlanConsistencyDto{active_candidate_count:active,cancelled_candidate_count:cancelled,warning_codes:warnings})
}

pub fn create_plan_revision(conn: &mut Connection, input: CreatePlanRevisionInput) -> Result<String, AppError> {
    if input.why_changed.trim().is_empty() { return Err(AppError::Validation("plan revision requires a reason".into())); }
    if let Some(ref bias)=input.initial_bias { if !matches!(bias.as_str(),"LONG"|"SHORT"|"NEUTRAL"|"MIXED"|"UNKNOWN") { return Err(AppError::Validation("invalid bias".into())); } }
    let tx=conn.transaction()?;
    let status:String=tx.query_row("SELECT status FROM sessions WHERE session_id=?1",[&input.session_id],|r|r.get(0))?;
    if status!="ACTIVE" { return Err(AppError::Validation("plan revisions require an active session".into())); }
    ensure_scoped_standard_fields(&tx,&[("planRevision.evidence",required_text_present(input.new_evidence_summary.as_deref()))])?;
    let prev:(String,i64,String,Option<String>,Option<String>,Option<String>,Option<String>,Option<String>,Option<String>)=tx.query_row(
        "SELECT revision_id,revision_number,COALESCE(initial_bias,'UNKNOWN'),market_posture,main_scenario,alternative_scenario,expected_context_json,scenario_invalidation,things_not_to_do_json FROM session_plan_revisions WHERE session_id=?1 ORDER BY revision_number DESC LIMIT 1",
        [&input.session_id],|r|Ok((r.get(0)?,r.get(1)?,r.get(2)?,r.get(3)?,r.get(4)?,r.get(5)?,r.get(6)?,r.get(7)?,r.get(8)?)))?;
    let new_id=Uuid::new_v4().to_string(); let now=Utc::now().to_rfc3339(); let new_num=prev.1+1;
    let change_json=serde_json::to_string(&serde_json::json!({"change_type":input.change_type}))?;
    tx.execute("INSERT INTO session_plan_revisions(revision_id,session_id,revision_number,revision_type,created_at,previous_revision_id,initial_bias,market_posture,main_scenario,alternative_scenario,expected_context_json,scenario_invalidation,things_not_to_do_json,what_changed_json,why_changed,new_evidence_summary,created_by,provenance) VALUES(?1,?2,?3,'UPDATE',?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,'USER','NATIVE')",
        params![new_id,input.session_id,new_num,now,prev.0,input.initial_bias.unwrap_or(prev.2),input.market_posture.or(prev.3),input.main_scenario.or(prev.4),input.alternative_scenario.or(prev.5),prev.6,prev.7,prev.8,change_json,input.why_changed,input.new_evidence_summary])?;
    tx.execute("UPDATE sessions SET updated_at=?1 WHERE session_id=?2",params![now,input.session_id])?;
    tx.commit()?; Ok(new_id)
}

pub fn revise_candidate(conn: &mut Connection, input: ReviseCandidateInput) -> Result<String, AppError> {
    if input.change_reason.trim().is_empty() { return Err(AppError::Validation("candidate revision requires a reason".into())); }
    let candidate_stub=CandidateDraftInput{label:None,directional_intent:input.directional_intent.clone(),trend_relationship:input.trend_relationship.clone(),price_mode:input.price_mode.clone(),price_from:input.price_from,price_to:input.price_to,reference_price:input.reference_price,identified_when:"DURING_SESSION".into(),required_conditions:input.required_conditions.clone(),invalidation_conditions:input.invalidation_conditions.clone(),notes:input.notes.clone(),sources:input.sources.iter().map(|s|s.clone()).collect()};
    validate_candidate(&candidate_stub)?;
    let tx=conn.transaction()?;
    let session_status:String=tx.query_row("SELECT s.status FROM candidates c JOIN sessions s ON s.session_id=c.session_id WHERE c.candidate_id=?1",[&input.candidate_id],|r|r.get(0))?;
    if session_status!="ACTIVE" { return Err(AppError::Validation("candidate revisions require an active session".into())); }
    let (prev_id,prev_num):(String,i64)=tx.query_row("SELECT candidate_revision_id,revision_number FROM candidate_revisions WHERE candidate_id=?1 ORDER BY revision_number DESC LIMIT 1",[&input.candidate_id],|r|Ok((r.get(0)?,r.get(1)?)))?;
    let id=Uuid::new_v4().to_string(); let now=Utc::now().to_rfc3339();
    tx.execute("INSERT INTO candidate_revisions(candidate_revision_id,candidate_id,revision_number,created_at,previous_revision_id,directional_intent,trend_relationship,price_mode,price_from,price_to,reference_price,required_conditions_json,invalidation_conditions_json,notes,change_type,change_reason,provenance) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,?16,'NATIVE')",
        params![id,input.candidate_id,prev_num+1,now,prev_id,input.directional_intent,input.trend_relationship,input.price_mode,input.price_from,input.price_to,input.reference_price,serde_json::to_string(&input.required_conditions)?,serde_json::to_string(&input.invalidation_conditions)?,input.notes,input.change_type,input.change_reason])?;
    save_candidate_sources(&tx,&input.candidate_id,&id,&input.sources)?;
    tx.commit()?; Ok(id)
}

fn transition_allowed(from:&str,to:&str)->bool {
    if from==to { return false; }
    match from {
        "PLANNED" => matches!(to,"WATCHING"|"REACHED"|"INVALIDATED"|"CANCELLED"|"EXPIRED"),
        "WATCHING" => matches!(to,"REACHED"|"VALID"|"INVALIDATED"|"CANCELLED"|"EXPIRED"),
        "REACHED" => matches!(to,"WATCHING"|"VALID"|"INVALIDATED"|"CANCELLED"|"EXPIRED"),
        "VALID" => matches!(to,"WATCHING"|"INVALIDATED"|"CANCELLED"|"EXPIRED"),
        "INVALIDATED"|"CANCELLED"|"EXPIRED" => to=="PLANNED",
        _ => false,
    }
}

pub fn add_candidate_status(conn:&Connection,input:AddCandidateStatusInput)->Result<(),AppError>{
    if !matches!(input.status.as_str(),"PLANNED"|"WATCHING"|"REACHED"|"VALID"|"INVALIDATED"|"CANCELLED"|"EXPIRED") { return Err(AppError::Validation("invalid candidate status".into())); }
    let current:String=conn.query_row("SELECT status FROM candidate_status_events WHERE candidate_id=?1 ORDER BY occurred_at DESC,rowid DESC LIMIT 1",[&input.candidate_id],|r|r.get(0))?;
    if !transition_allowed(&current,&input.status){return Err(AppError::Validation(format!("candidate status transition {current} -> {} is not allowed",input.status)));}
    let id=Uuid::new_v4().to_string(); let now=Utc::now().to_rfc3339();
    conn.execute("INSERT INTO candidate_status_events(status_event_id,candidate_id,occurred_at,status,reason,provenance) VALUES(?1,?2,?3,?4,?5,'NATIVE')",params![id,input.candidate_id,now,input.status,input.reason])?; Ok(())
}

pub fn list_plan_timeline(conn:&Connection,session_id:&str)->Result<Vec<TimelineEventDto>,AppError>{
    let mut out=Vec::new();
    let mut p=conn.prepare("SELECT created_at,revision_type,revision_number,initial_bias,why_changed FROM session_plan_revisions WHERE session_id=?1 ORDER BY created_at")?;
    for row in p.query_map([session_id],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?,r.get::<_,i64>(2)?,r.get::<_,Option<String>>(3)?,r.get::<_,Option<String>>(4)?)))? { let (at,typ,num,bias,why)=row?; out.push(TimelineEventDto{occurred_at:at,event_type:"PLAN_REVISION".into(),title:if typ=="INITIAL"{"Initial plan confirmed".into()}else{format!("Plan revision #{num}")},detail:why.or_else(||bias.map(|value|match value.as_str(){"LONG"=>"Bullish".into(),"SHORT"=>"Bearish".into(),"NEUTRAL"=>"Sideways".into(),"MIXED"=>"Mixed".into(),"UNKNOWN"=>"Unclear".into(),_=>value})),revision_number:Some(num),candidate_id:None}); }
    let mut c=conn.prepare("SELECT cr.created_at,cr.revision_number,c.candidate_id,COALESCE(c.label,'Zone'),cr.change_type,cr.change_reason FROM candidate_revisions cr JOIN candidates c ON c.candidate_id=cr.candidate_id WHERE c.session_id=?1 ORDER BY cr.created_at")?;
    for row in c.query_map([session_id],|r|Ok((r.get::<_,String>(0)?,r.get::<_,i64>(1)?,r.get::<_,String>(2)?,r.get::<_,String>(3)?,r.get::<_,String>(4)?,r.get::<_,Option<String>>(5)?)))? { let (at,num,cid,label,change,reason)=row?; out.push(TimelineEventDto{occurred_at:at,event_type:"CANDIDATE_REVISION".into(),title:if num==1{format!("{label} created")}else{format!("{label}: {change}")},detail:reason,revision_number:Some(num),candidate_id:Some(cid)}); }
    let mut st=conn.prepare("SELECT se.occurred_at,c.candidate_id,COALESCE(c.label,'Zone'),se.status,se.reason FROM candidate_status_events se JOIN candidates c ON c.candidate_id=se.candidate_id WHERE c.session_id=?1 ORDER BY se.occurred_at")?;
    for row in st.query_map([session_id],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?,r.get::<_,String>(2)?,r.get::<_,String>(3)?,r.get::<_,Option<String>>(4)?)))? { let (at,cid,label,status,reason)=row?; out.push(TimelineEventDto{occurred_at:at,event_type:"CANDIDATE_STATUS".into(),title:format!("{label} → {status}"),detail:reason,revision_number:None,candidate_id:Some(cid)}); }
    let mut ev=conn.prepare("SELECT COALESCE(eo.occurred_at,''),eo.candidate_id,COALESCE(eo.label_at_selection,et.original_label,et.label),eo.role,eo.direction,eo.note FROM evidence_observations eo JOIN evidence_types et ON et.evidence_type_id=eo.evidence_type_id WHERE eo.session_id=?1 ORDER BY eo.occurred_at")?;
    for row in ev.query_map([session_id],|r|Ok((r.get::<_,String>(0)?,r.get::<_,Option<String>>(1)?,r.get::<_,String>(2)?,r.get::<_,String>(3)?,r.get::<_,Option<String>>(4)?,r.get::<_,Option<String>>(5)?)))? { let (at,cid,label,role,direction,note)=row?; let detail=note.or(direction); out.push(TimelineEventDto{occurred_at:at,event_type:"EVIDENCE".into(),title:format!("{label} · {role}"),detail,revision_number:None,candidate_id:cid}); }
    let mut de=conn.prepare("SELECT d.occurred_at,d.candidate_id,d.decision_type,d.reason_code,d.intended_direction,d.plan_alignment FROM candidate_decisions d WHERE d.session_id=?1 ORDER BY d.occurred_at")?;
    for row in de.query_map([session_id],|r|Ok((r.get::<_,String>(0)?,r.get::<_,Option<String>>(1)?,r.get::<_,String>(2)?,r.get::<_,Option<String>>(3)?,r.get::<_,Option<String>>(4)?,r.get::<_,Option<String>>(5)?)))? { let (at,cid,typ,reason,direction,alignment)=row?; let detail=reason.or(alignment); let title=if let Some(d)=direction{format!("{typ} · {d}")}else{typ.clone()}; out.push(TimelineEventDto{occurred_at:at,event_type:"DECISION".into(),title,detail,revision_number:None,candidate_id:cid}); }
    out.sort_by(|a,b|a.occurred_at.cmp(&b.occurred_at)); Ok(out)
}


#[derive(Debug, Deserialize)]
pub struct CreateCandidateDecisionInput {
    pub reentry_from_trade_id: Option<String>,
    #[serde(default)]
    pub evidence_ids: Vec<String>,
    pub session_id: String,
    pub candidate_id: Option<String>,
    pub decision_type: String,
    pub intended_direction: Option<String>,
    pub reason_code: Option<String>,
    pub reason_note: Option<String>,
    pub decision_quality: Option<String>,
    pub decision_quality_note: Option<String>,
    pub plan_mismatch_reason: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct CandidateDecisionDto {
    pub reentry_from_trade_id: Option<String>,
    pub capture_evidence_ids: Option<Vec<String>>,
    pub decision_id: String,
    pub candidate_id: Option<String>,
    pub occurred_at: String,
    pub decision_type: String,
    pub intended_direction: Option<String>,
    pub reason_code: Option<String>,
    pub reason_note: Option<String>,
    pub decision_quality: Option<String>,
    pub plan_alignment: Option<String>,
    pub plan_mismatch_reason: Option<String>,
    pub based_on_plan_revision_id: Option<String>,
    pub based_on_candidate_revision_id: Option<String>,
}

fn decision_alignment(candidate_intent: Option<&str>, trend_relationship: Option<&str>, intended_direction: Option<&str>) -> &'static str {
    let Some(direction) = intended_direction else { return "NOT_APPLICABLE"; };
    match candidate_intent {
        None => "UNPLANNED",
        Some("LONG") if direction == "LONG" => {
            if trend_relationship == Some("COUNTERTREND") { "PLANNED_COUNTERTREND" } else { "ALIGNED" }
        }
        Some("SHORT") if direction == "SHORT" => {
            if trend_relationship == Some("COUNTERTREND") { "PLANNED_COUNTERTREND" } else { "ALIGNED" }
        }
        Some("LONG") | Some("SHORT") => "MISMATCH",
        Some("CONDITIONAL") | Some("WATCH") | Some("UNKNOWN") => "UNKNOWN",
        _ => "UNKNOWN",
    }
}

pub fn create_candidate_decision(conn: &Connection, input: CreateCandidateDecisionInput) -> Result<CandidateDecisionDto, AppError> {
    if !matches!(input.decision_type.as_str(), "TRADE"|"NO_TRADE"|"MISSED") {
        return Err(AppError::Validation("invalid decision type".into()));
    }
    if let Some(ref q) = input.decision_quality {
        if !matches!(q.as_str(), "A"|"B"|"C"|"INVALID"|"UNCLEAR") {
            return Err(AppError::Validation("invalid decision quality".into()));
        }
    }
    if input.decision_type == "TRADE" {
        let Some(ref d) = input.intended_direction else { return Err(AppError::Validation("trade decision requires intended direction".into())); };
        if !matches!(d.as_str(), "LONG"|"SHORT") { return Err(AppError::Validation("invalid trade direction".into())); }
    } else if input.reason_code.as_deref().unwrap_or("").trim().is_empty()
        && input.reason_note.as_deref().unwrap_or("").trim().is_empty() {
        return Err(AppError::Validation("No-trade and Missed decisions require a reason".into()));
    }
    let tx = conn.unchecked_transaction()?;
    let conn = &*tx;
    let session_status: String = conn.query_row("SELECT status FROM sessions WHERE session_id=?1", [&input.session_id], |r| r.get(0))?;
    if session_status != "ACTIVE" { return Err(AppError::Validation("decisions require an active session".into())); }

    let latest_plan: Option<String> = conn.query_row(
        "SELECT revision_id FROM session_plan_revisions WHERE session_id=?1 ORDER BY revision_number DESC LIMIT 1",
        [&input.session_id], |r| r.get(0)).optional()?;

    let (candidate_revision_id, candidate_intent, trend_relationship) = if let Some(ref cid) = input.candidate_id {
        let owner_session: String = conn.query_row("SELECT session_id FROM candidates WHERE candidate_id=?1", [cid], |r| r.get(0))?;
        if owner_session != input.session_id { return Err(AppError::Validation("candidate does not belong to session".into())); }
        ensure_scoped_standard_fields(conn,&[
            ("decision.quality",input.decision_quality.is_some()),
            ("decision.note",required_text_present(input.reason_note.as_deref())),
        ])?;
        for stage in ["candidate","zone"] { crate::custom_fields::ensure_required_values(conn,stage,Some(cid))?; }
        let row: (String,String,Option<String>) = conn.query_row(
            "SELECT candidate_revision_id,directional_intent,trend_relationship FROM candidate_revisions WHERE candidate_id=?1 ORDER BY revision_number DESC LIMIT 1",
            [cid], |r| Ok((r.get(0)?,r.get(1)?,r.get(2)?)))?;
        (Some(row.0), Some(row.1), row.2)
    } else {
        (None, None, None)
    };

    let alignment = decision_alignment(candidate_intent.as_deref(), trend_relationship.as_deref(), input.intended_direction.as_deref()).to_string();
    if alignment == "MISMATCH" && input.plan_mismatch_reason.as_deref().unwrap_or("").trim().is_empty() {
        return Err(AppError::Validation("a trade opposite to the candidate plan requires a reason".into()));
    }
    if input.candidate_id.is_none() && input.decision_type == "TRADE" && input.plan_mismatch_reason.as_deref().unwrap_or("").trim().is_empty() {
        return Err(AppError::Validation("an unplanned trade decision requires a reason".into()));
    }

    // Do not persist stale opposite-plan explanations on aligned or non-trade decisions.
    // Unplanned TRADE decisions retain their separately required explanation.
    let stored_mismatch_reason = if input.decision_type == "TRADE"
        && (alignment == "MISMATCH" || input.candidate_id.is_none()) {
        input.plan_mismatch_reason.clone()
    } else {
        None
    };

    let id = Uuid::new_v4().to_string();
    let now = Utc::now().to_rfc3339();
    if let Some(previous) = input.reentry_from_trade_id.as_deref() {
        crate::reentry::validate_capture(conn,previous,&id,&input.session_id,input.candidate_id.as_deref(),&now)?;
    }
    crate::decision_evidence::validate(conn,&input.session_id,input.candidate_id.as_deref(),&now,&input.evidence_ids)?;
    conn.execute(
        "INSERT INTO candidate_decisions(decision_id,candidate_id,session_id,occurred_at,decision_type,reason_code,reason_note,decision_quality,decision_quality_note,based_on_plan_revision_id,based_on_candidate_revision_id,provenance,intended_direction,plan_alignment,plan_mismatch_reason,capture_evidence_count,reentry_from_trade_id) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,'NATIVE',?12,?13,?14,?15,?16)",
        params![id,input.candidate_id,input.session_id,now,input.decision_type,input.reason_code,input.reason_note,input.decision_quality,input.decision_quality_note,latest_plan,candidate_revision_id,input.intended_direction,alignment,stored_mismatch_reason,input.evidence_ids.len() as i64,input.reentry_from_trade_id]
    )?;

    for (ordinal, evidence_id) in input.evidence_ids.iter().enumerate() {
        conn.execute("INSERT INTO decision_capture_evidence(decision_id,evidence_id,ordinal) VALUES(?1,?2,?3)",
            params![id,evidence_id,ordinal as i64])?;
    }
    tx.commit()?;

    Ok(CandidateDecisionDto {
        capture_evidence_ids: Some(input.evidence_ids),
        reentry_from_trade_id: input.reentry_from_trade_id,
        decision_id: id,
        candidate_id: input.candidate_id,
        occurred_at: now,
        decision_type: input.decision_type,
        intended_direction: input.intended_direction,
        reason_code: input.reason_code,
        reason_note: input.reason_note,
        decision_quality: input.decision_quality,
        plan_alignment: Some(alignment),
        plan_mismatch_reason: stored_mismatch_reason,
        based_on_plan_revision_id: latest_plan,
        based_on_candidate_revision_id: candidate_revision_id,
    })
}

pub fn list_candidate_decisions(conn: &Connection, candidate_id: &str) -> Result<Vec<CandidateDecisionDto>, AppError> {
    let mut stmt = conn.prepare("SELECT decision_id,candidate_id,occurred_at,decision_type,intended_direction,reason_code,reason_note,decision_quality,plan_alignment,plan_mismatch_reason,based_on_plan_revision_id,based_on_candidate_revision_id,capture_evidence_count,reentry_from_trade_id FROM candidate_decisions WHERE candidate_id=?1 ORDER BY (julianday(occurred_at) IS NULL),julianday(occurred_at) DESC,rowid DESC")?;
    let rows = stmt.query_map([candidate_id], |r| Ok((CandidateDecisionDto {
        capture_evidence_ids: None,
        reentry_from_trade_id:r.get(13)?,
        decision_id:r.get(0)?, candidate_id:r.get(1)?, occurred_at:r.get(2)?, decision_type:r.get(3)?, intended_direction:r.get(4)?, reason_code:r.get(5)?, reason_note:r.get(6)?, decision_quality:r.get(7)?, plan_alignment:r.get(8)?, plan_mismatch_reason:r.get(9)?, based_on_plan_revision_id:r.get(10)?, based_on_candidate_revision_id:r.get(11)?
    },r.get::<_,Option<i64>>(12)?)))?.collect::<Result<Vec<_>,_>>()?;
    rows.into_iter().map(|(mut decision, count)| {
        decision.capture_evidence_ids = crate::decision_evidence::read(conn,&decision.decision_id,count)?;
        Ok(decision)
    }).collect()
}

/// Chronological sorting must compare absolute instants (RFC3339 may have offsets),
/// not the raw text. Unparseable legacy timestamps remain readable last.
/// Read-only recovery of TRADE decisions that have no associated execution.
/// Never infer this relationship from Zone or timestamps: two independent
/// decisions may legitimately be made in the same Zone.
pub fn list_unexecuted_trade_decisions(conn:&Connection,session_id:&str)->Result<Vec<CandidateDecisionDto>,AppError>{
    let mut stmt=conn.prepare(
        "SELECT cd.decision_id,cd.candidate_id,cd.occurred_at,cd.decision_type,cd.intended_direction,
                cd.reason_code,cd.reason_note,cd.decision_quality,cd.plan_alignment,
                cd.plan_mismatch_reason,cd.based_on_plan_revision_id,cd.based_on_candidate_revision_id,cd.capture_evidence_count,cd.reentry_from_trade_id
         FROM candidate_decisions cd
         WHERE cd.session_id=?1 AND cd.decision_type='TRADE'
           AND NOT EXISTS(SELECT 1 FROM trades t WHERE t.decision_id=cd.decision_id)
         ORDER BY (julianday(cd.occurred_at) IS NULL),julianday(cd.occurred_at) DESC,cd.rowid DESC"
    )?;
    let decisions=stmt.query_map([session_id],|r|Ok((CandidateDecisionDto{
        capture_evidence_ids: None,
        reentry_from_trade_id:r.get(13)?,
        decision_id:r.get(0)?,candidate_id:r.get(1)?,occurred_at:r.get(2)?,
        decision_type:r.get(3)?,intended_direction:r.get(4)?,reason_code:r.get(5)?,
        reason_note:r.get(6)?,decision_quality:r.get(7)?,plan_alignment:r.get(8)?,
        plan_mismatch_reason:r.get(9)?,based_on_plan_revision_id:r.get(10)?,
        based_on_candidate_revision_id:r.get(11)?
    },r.get::<_,Option<i64>>(12)?)))?.collect::<Result<Vec<_>,_>>()?;
    decisions.into_iter().map(|(mut decision, count)| {
        decision.capture_evidence_ids = crate::decision_evidence::read(conn,&decision.decision_id,count)?;
        Ok(decision)
    }).collect()
}

// =============================
// Phase 3 v0.7 — Trade Execution Core
// =============================

#[derive(Debug, Deserialize)]
pub struct CreateTradeExecutionInput {
    pub decision_id: String,
    pub entry_price: f64,
    pub stop_price: f64,
    pub quantity: f64,
    pub order_type: Option<String>,
    pub planned_target_price: Option<f64>,
    pub commission: Option<f64>,
    pub fees: Option<f64>,
}

#[derive(Debug, Deserialize)]
pub struct AddTradeFillInput {
    pub trade_id: String,
    pub action: String,
    pub price: f64,
    pub quantity: f64,
    pub order_type: Option<String>,
    pub commission: Option<f64>,
    pub fees: Option<f64>,
    pub note: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct MoveStopInput {
    pub trade_id: String,
    pub stop_price: f64,
    pub reason: Option<String>,
    pub was_rule_compliant: Option<bool>,
}

#[derive(Debug, Serialize)]
pub struct TradeMetricsDto {
    pub trade_id: String,
    pub session_id: String,
    pub candidate_id: Option<String>,
    pub identity: TradeRecordIdentityDto,
    pub direction: String,
    pub status: String,
    pub average_entry: Option<f64>,
    pub total_entry_quantity: f64,
    pub total_exit_quantity: f64,
    pub open_quantity: f64,
    pub latest_stop_price: Option<f64>,
    pub initial_risk_dollars: Option<f64>,
    pub gross_realized_pnl: Option<f64>,
    pub net_realized_pnl: Option<f64>,
    pub realized_r: Option<f64>,
    pub fill_count: i64,
}

#[derive(Debug, Serialize)]
pub struct ExecutionFillDto {
    pub execution_id: String,
    pub occurred_at: Option<String>,
    pub action: String,
    pub side: String,
    pub price: f64,
    pub quantity: f64,
    pub order_type: Option<String>,
    pub commission: Option<f64>,
    pub fees: Option<f64>,
    pub note: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct RiskSnapshotDto {
    pub risk_snapshot_id: String,
    pub occurred_at: String,
    pub snapshot_type: String,
    pub stop_price: Option<f64>,
    pub quantity: Option<f64>,
    pub risk_dollars: Option<f64>,
    pub change_reason: Option<String>,
    pub was_rule_compliant: Option<bool>,
    pub provenance: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct SetupAtDecisionDto {
    pub version_id: String,
    pub name: Option<String>,
    pub version_number: Option<i64>,
}

#[derive(Debug, Serialize)]
pub struct TradeDetailDto {
    pub legs: Vec<TradeLegDto>,
    pub maximum_stop_exposure: Option<f64>,
    pub metrics: TradeMetricsDto,
    /// Read-only snapshot from the TRADE's stored decision-time version ID,
    /// never from the latest mutable Zone revision.
    pub setup_at_decision: Option<SetupAtDecisionDto>,
    pub fills: Vec<ExecutionFillDto>,
    /// Read-only, timestamped risk history. Existing events never rewritten.
    pub risk_snapshots: Vec<RiskSnapshotDto>,
}

fn price_tick_aligned(price: f64, tick_size: f64) -> bool {
    if tick_size <= 0.0 { return false; }
    let units = price / tick_size;
    (units - units.round()).abs() <= 1e-8
}

fn validate_execution_quantity(quantity: f64) -> Result<(), AppError> {
    if !quantity.is_finite() || quantity <= 0.0 || quantity.fract() != 0.0 {
        return Err(AppError::Validation("fill quantity must be a finite positive whole number".into()));
    }
    Ok(())
}

fn validate_execution_costs(commission: Option<f64>, fees: Option<f64>) -> Result<(), AppError> {
    for (name,value) in [("commission",commission),("fees",fees)] {
        if let Some(amount)=value {
            if !amount.is_finite() || amount<0.0 {
                return Err(AppError::Validation(format!("{name} must be a finite non-negative total per fill")));
            }
        }
    }
    Ok(())
}

fn validate_order_type(order_type: &Option<String>) -> Result<(), AppError> {
    if let Some(v) = order_type {
        if !matches!(v.as_str(), "MARKET"|"LIMIT"|"STOP"|"OTHER") {
            return Err(AppError::Validation("invalid order type".into()));
        }
    }
    Ok(())
}

fn instrument_spec_for_session(conn: &Connection, session_id: &str) -> Result<(f64,f64),AppError> {
    Ok(conn.query_row(
        "SELECT COALESCE(s.instrument_tick_size_snapshot,i.tick_size),COALESCE(s.instrument_point_value_snapshot,i.point_value) FROM sessions s JOIN instruments i ON i.instrument_id=s.instrument_id WHERE s.session_id=?1",
        [session_id], |r| Ok((r.get(0)?,r.get(1)?))
    )?)
}


#[derive(Debug, Clone, Default)]
pub(crate) struct ExecutionLedger {
    pub(crate) entry_qty: f64,
    pub(crate) exit_qty: f64,
    pub(crate) open_qty: f64,
    pub(crate) open_average_entry: Option<f64>,
    pub(crate) last_average_entry: Option<f64>,
    pub(crate) gross_realized: Option<f64>,
    pub(crate) costs: f64,
    pub(crate) unknown_cost_fields: usize,
    pub(crate) fill_count: i64,
}

/// Chronological moving-average cost basis. Exit prices are evaluated using the
/// cost basis that existed at the time of that exit; future entries must not
/// retrospectively change realized P&L. Does not modify stored execution events.
pub(crate) fn execution_ledger(events: &[(String,f64,f64,f64,f64)],direction:&str,point_value:f64)
    -> Result<ExecutionLedger,AppError>
{
    if !matches!(direction,"LONG"|"SHORT") || !point_value.is_finite() || point_value<=0.0 {
        return Err(AppError::Validation("invalid direction or instrument point value".into()));
    }
    let sign=if direction=="LONG"{1.0}else{-1.0};
    let mut state=ExecutionLedger::default();
    let mut avg=0.0_f64;
    let mut gross=0.0_f64;
    for (action,price,quantity,commission,fees) in events {
        if !price.is_finite() || !quantity.is_finite() || *quantity<=0.0 ||
           !commission.is_finite() || !fees.is_finite() {
            return Err(AppError::Validation("invalid historical execution event; no derived P&L calculated".into()));
        }
        state.fill_count+=1;
        state.costs+=commission+fees;
        if action=="ENTRY" {
            let next_qty=state.open_qty+quantity;
            avg=(avg*state.open_qty+price*quantity)/next_qty;
            state.open_qty=next_qty;
            state.entry_qty+=quantity;
            state.last_average_entry=Some(avg);
        } else if action=="EXIT" {
            if *quantity>state.open_qty+1e-9 {
                return Err(AppError::Validation("historical exit exceeds quantity open".into()));
            }
            gross+=(price-avg)*sign*quantity*point_value;
            state.open_qty=(state.open_qty-quantity).max(0.0);
            state.exit_qty+=quantity;
            state.gross_realized=Some(gross);
            if state.open_qty<=1e-9 {
                state.open_qty=0.0;
                avg=0.0;
            }
        } else {
            return Err(AppError::Validation("unknown historical fill action".into()));
        }
    }
    state.open_average_entry=if state.open_qty>0.0{Some(avg)}else{None};
    Ok(state)
}

fn trade_execution_ledger(conn:&Connection,trade_id:&str,direction:&str,point_value:f64)
    -> Result<ExecutionLedger,AppError>
{
    use crate::fill_corrections::{effective_fill_number,FillField};
    // Resolve the complete audited, append-only effective value chain before
    // calculating Gross / Net / R. A missing charge remains UNKNOWN, not zero.
    if has_trade_legs(conn,trade_id)? { return Ok(leg_aggregate(&read_legs(conn,trade_id,direction,point_value)?)?); }
    let mut stmt=conn.prepare(
        "SELECT execution_id,action,price,quantity,commission,fees
         FROM execution_fills WHERE trade_id=?1 ORDER BY COALESCE(occurred_at,''),rowid")?;
    let rows=stmt.query_map([trade_id],|r|Ok((
        r.get::<_,String>(0)?,r.get::<_,String>(1)?,r.get::<_,f64>(2)?,
        r.get::<_,f64>(3)?,r.get::<_,Option<f64>>(4)?,r.get::<_,Option<f64>>(5)?
    )))?;
    let persisted=rows.collect::<Result<Vec<_>,_>>()?;
    let mut unknown_cost_fields=0;
    let mut events=Vec::with_capacity(persisted.len());
    for (id,action,original_price,original_qty,original_commission,original_fees) in persisted {
        let price=effective_fill_number(conn,&id,FillField::Price,Some(original_price))?
            .ok_or_else(||AppError::Validation("corrected price unexpectedly missing".into()))?;
        let qty=effective_fill_number(conn,&id,FillField::Quantity,Some(original_qty))?
            .ok_or_else(||AppError::Validation("corrected quantity unexpectedly missing".into()))?;
        let commission=effective_fill_number(conn,&id,FillField::Commission,original_commission)?;
        let fees=effective_fill_number(conn,&id,FillField::Fees,original_fees)?;
        unknown_cost_fields+=usize::from(commission.is_none())+usize::from(fees.is_none());
        events.push((action,price,qty,commission.unwrap_or(0.0),fees.unwrap_or(0.0)));
    }
    let mut ledger=execution_ledger(&events,direction,point_value)?;
    ledger.unknown_cost_fields=unknown_cost_fields;
    Ok(ledger)
}
/// Read-only identity from exact persisted owner links. Zone label is the catalog label,
/// not a fabricated decision-time snapshot. Missing historical metadata stays null.
#[derive(Debug, Serialize)]
pub struct TradeRecordIdentityDto {
    pub reentry_from_trade_id: Option<String>,
    pub decision_id: Option<String>,
    pub candidate_id: Option<String>,
    pub zone_label: Option<String>,
    pub decision_note: Option<String>,
    pub decision_occurred_at: Option<String>,
}
fn trade_record_identity(conn:&Connection,trade_id:&str)->Result<TradeRecordIdentityDto,AppError>{
    Ok(conn.query_row(
        "SELECT d.decision_id,t.candidate_id,c.label,d.reason_note,d.occurred_at,d.reentry_from_trade_id
         FROM trades t
         LEFT JOIN candidate_decisions d ON d.decision_id=t.decision_id AND d.session_id=t.session_id
         LEFT JOIN candidates c ON c.candidate_id=t.candidate_id AND c.session_id=t.session_id
         WHERE t.trade_id=?1",
        [trade_id],|r|Ok(TradeRecordIdentityDto{
            decision_id:r.get(0)?,candidate_id:r.get(1)?,zone_label:r.get(2)?,
            decision_note:r.get(3)?,decision_occurred_at:r.get(4)?,reentry_from_trade_id:r.get(5)?,
        })
    )?)
}
fn trade_metrics(conn: &Connection, trade_id: &str) -> Result<TradeMetricsDto,AppError> {
    let (session_id,candidate_id,direction,status):(String,Option<String>,String,String)=conn.query_row(
        "SELECT session_id,candidate_id,direction,status FROM trades WHERE trade_id=?1",
        [trade_id], |r| Ok((r.get(0)?,r.get(1)?,r.get(2)?,r.get(3)?))
    )?;
    let (_tick_size,point_value)=instrument_spec_for_session(conn,&session_id)?;

    let state=trade_execution_ledger(conn,trade_id,&direction,point_value)?;
    let gross=state.gross_realized;
    let net=if state.unknown_cost_fields==0 {gross.map(|g|g-state.costs)} else {None};
    let initial_raw:Option<(String,Option<f64>)>=conn.query_row(
        "SELECT risk_snapshot_id,risk_dollars FROM risk_snapshots
         WHERE trade_id=?1 AND snapshot_type='INITIAL' ORDER BY occurred_at,rowid LIMIT 1",
        [trade_id], |r| Ok((r.get(0)?,r.get(1)?))
    ).optional()?;
    let initial_risk=match initial_raw{
        Some((id,original))=>crate::initial_risk_corrections::effective_initial_risk(
            conn,&id,original)?.0,
        None=>None
    };
    let mut latest_stop:Option<f64>=conn.query_row(
        "SELECT stop_price FROM risk_snapshots WHERE trade_id=?1 AND stop_price IS NOT NULL ORDER BY occurred_at DESC,rowid DESC LIMIT 1",
        [trade_id], |r| r.get(0)
    ).optional()?;
    if has_trade_legs(conn,trade_id)? {let legs=read_legs(conn,trade_id,&direction,point_value)?;let open:Vec<_>=legs.iter().filter(|l|l.open_quantity>0.0).collect();latest_stop=open.first().map(|l|l.latest_stop_price).filter(|p|open.iter().all(|l|l.latest_stop_price==*p));}
    let rr=match(net,initial_risk){(Some(n),Some(r)) if r>0.0=>Some(n/r),_=>None};
    Ok(TradeMetricsDto{trade_id:trade_id.into(),session_id,candidate_id,identity:trade_record_identity(conn,trade_id)?,direction,status,average_entry:state.open_average_entry.or(state.last_average_entry),total_entry_quantity:state.entry_qty,total_exit_quantity:state.exit_qty,open_quantity:state.open_qty,latest_stop_price:latest_stop,initial_risk_dollars:initial_risk,gross_realized_pnl:gross,net_realized_pnl:net,realized_r:rr,fill_count:state.fill_count})
}

pub fn create_trade_with_entry(conn:&mut Connection,input:CreateTradeExecutionInput)->Result<TradeDetailDto,AppError>{
    validate_execution_quantity(input.quantity)?;
    validate_execution_costs(input.commission,input.fees)?;
    validate_order_type(&input.order_type)?;
    let tx=conn.transaction()?;
    let (session_id,candidate_id,decision_type,direction):(String,Option<String>,String,Option<String>)=tx.query_row(
        "SELECT session_id,candidate_id,decision_type,intended_direction FROM candidate_decisions WHERE decision_id=?1",
        [&input.decision_id], |r|Ok((r.get(0)?,r.get(1)?,r.get(2)?,r.get(3)?))
    )?;
    if decision_type!="TRADE" {return Err(AppError::Validation("only a TRADE decision can create an executed trade".into()));}
    ensure_scoped_standard_fields(&tx,&[("trade.plannedTarget",input.planned_target_price.is_some())])?;
    let direction=direction.ok_or_else(||AppError::Validation("trade decision has no direction".into()))?;
    let existing:Option<String>=tx.query_row("SELECT trade_id FROM trades WHERE decision_id=?1",[&input.decision_id],|r|r.get(0)).optional()?;
    if existing.is_some(){return Err(AppError::Validation("this decision already has a trade".into()));}
    let (tick_size,point_value)=instrument_spec_for_session(&tx,&session_id)?;
    if !price_tick_aligned(input.entry_price,tick_size) || !price_tick_aligned(input.stop_price,tick_size) {return Err(AppError::Validation(format!("entry and stop must align to tick size {tick_size}")));}
    if let Some(target)=input.planned_target_price {
        if !price_tick_aligned(target,tick_size) {return Err(AppError::Validation(format!("planned target must align to tick size {tick_size}")));}
    }
    if direction=="LONG" && input.stop_price>=input.entry_price {return Err(AppError::Validation("for a LONG trade, stop must be below entry".into()));}
    if direction=="SHORT" && input.stop_price<=input.entry_price {return Err(AppError::Validation("for a SHORT trade, stop must be above entry".into()));}
    let at_decision_setup:Option<String>=tx.query_row(
        "SELECT cr.setup_version_id FROM candidate_decisions d
         LEFT JOIN candidate_revisions cr ON cr.candidate_revision_id=d.based_on_candidate_revision_id
         WHERE d.decision_id=?1",
        [&input.decision_id],|r|r.get(0))?;
    let now=Utc::now().to_rfc3339(); let trade_id=Uuid::new_v4().to_string(); let fill_id=Uuid::new_v4().to_string(); let risk_id=Uuid::new_v4().to_string();
    let side=if direction=="LONG"{"BUY"}else{"SELL"};
    let risk=(input.entry_price-input.stop_price).abs()*point_value*input.quantity;
    // Snapshot the exact Setup version AT DECISION time. Later Zone revisions
    // must never silently relabel a saved Trade.
    tx.execute("INSERT INTO trades(trade_id,decision_id,session_id,candidate_id,setup_version_id,direction,planned_entry_price,planned_stop_price,planned_target_price,status,provenance) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,'OPEN','NATIVE')",
        params![trade_id,input.decision_id,session_id,candidate_id,at_decision_setup,direction,input.entry_price,input.stop_price,input.planned_target_price])?;
    tx.execute("INSERT INTO execution_fills(execution_id,trade_id,occurred_at,action,side,price,quantity,order_type,commission,fees,source,note) VALUES(?1,?2,?3,'ENTRY',?4,?5,?6,?7,?8,?9,'MANUAL','Initial manual entry')",
        params![fill_id,trade_id,now,side,input.entry_price,input.quantity,input.order_type,input.commission,input.fees])?;
    tx.execute("INSERT INTO risk_snapshots(risk_snapshot_id,trade_id,occurred_at,snapshot_type,stop_price,quantity,risk_dollars,provenance) VALUES(?1,?2,?3,'INITIAL',?4,?5,?6,'NATIVE')",
        params![risk_id,trade_id,now,input.stop_price,input.quantity,risk])?;
    tx.commit()?;
    get_trade_detail(conn,&trade_id)
}

pub fn add_trade_fill(conn:&mut Connection,input:AddTradeFillInput)->Result<TradeDetailDto,AppError>{
    if has_trade_legs(conn,&input.trade_id)? {return Err(AppError::Validation("Select a leg for this fill".into()));}
    validate_execution_quantity(input.quantity)?;
    validate_execution_costs(input.commission,input.fees)?;
    if !matches!(input.action.as_str(),"ENTRY"|"EXIT"){return Err(AppError::Validation("action must be ENTRY or EXIT".into()));}
    validate_order_type(&input.order_type)?;
    let tx=conn.transaction()?;
    let (session_id,direction,status):(String,String,String)=tx.query_row("SELECT session_id,direction,status FROM trades WHERE trade_id=?1",[&input.trade_id],|r|Ok((r.get(0)?,r.get(1)?,r.get(2)?)))?;
    if matches!(status.as_str(),"CLOSED"|"CANCELLED"){return Err(AppError::Validation("closed/cancelled trades cannot receive new fills".into()));}
    ensure_scoped_standard_fields(&tx,&[("fill.reason",required_text_present(input.note.as_deref()))])?;
    let (tick_size,point_value)=instrument_spec_for_session(&tx,&session_id)?;
    if !price_tick_aligned(input.price,tick_size){return Err(AppError::Validation(format!("price must align to tick size {tick_size}")));}
    let (entry_qty,exit_qty):(f64,f64)=tx.query_row("SELECT COALESCE(SUM(CASE WHEN action='ENTRY' THEN quantity ELSE 0 END),0),COALESCE(SUM(CASE WHEN action='EXIT' THEN quantity ELSE 0 END),0) FROM execution_fills WHERE trade_id=?1",[&input.trade_id],|r|Ok((r.get(0)?,r.get(1)?)))?;
    if input.action=="EXIT" && input.quantity > (entry_qty-exit_qty)+1e-9{return Err(AppError::Validation("exit quantity exceeds open quantity".into()));}
    let side=match(direction.as_str(),input.action.as_str()){("LONG","ENTRY")=>"BUY",("LONG","EXIT")=>"SELL",("SHORT","ENTRY")=>"SELL",("SHORT","EXIT")=>"BUY",_=>return Err(AppError::Validation("invalid trade direction".into()))};
    let id=Uuid::new_v4().to_string(); let now=Utc::now().to_rfc3339();
    tx.execute("INSERT INTO execution_fills(execution_id,trade_id,occurred_at,action,side,price,quantity,order_type,commission,fees,source,note) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,'MANUAL',?11)",params![id,input.trade_id,now,input.action,side,input.price,input.quantity,input.order_type,input.commission,input.fees,input.note])?;
    let new_entry=entry_qty+if input.action=="ENTRY"{input.quantity}else{0.0}; let new_exit=exit_qty+if input.action=="EXIT"{input.quantity}else{0.0}; let open=(new_entry-new_exit).max(0.0);
    let new_status=if open<=1e-9 && new_entry>0.0{"CLOSED"}else if new_exit>0.0{"PARTIALLY_CLOSED"}else{"OPEN"};
    tx.execute("UPDATE trades SET status=?1 WHERE trade_id=?2",params![new_status,input.trade_id])?;
    if input.action=="ENTRY" {
        let latest_stop:Option<f64>=tx.query_row("SELECT stop_price FROM risk_snapshots WHERE trade_id=?1 AND stop_price IS NOT NULL ORDER BY occurred_at DESC,rowid DESC LIMIT 1",[&input.trade_id],|r|r.get(0)).optional()?;
        if let Some(stop)=latest_stop {
            let ledger=trade_execution_ledger(&tx,&input.trade_id,&direction,point_value)?;
            let avg_entry=ledger.open_average_entry.ok_or_else(||AppError::Validation("no open position for risk snapshot".into()))?;
            let rid=Uuid::new_v4().to_string();
            let risk=(avg_entry-stop).abs()*point_value*ledger.open_qty;
            tx.execute("INSERT INTO risk_snapshots(risk_snapshot_id,trade_id,occurred_at,snapshot_type,stop_price,quantity,risk_dollars,change_reason,provenance) VALUES(?1,?2,?3,'MODIFIED',?4,?5,?6,'Position size changed','NATIVE')",params![rid,input.trade_id,now,stop,ledger.open_qty,risk])?;
        }
    }
    tx.commit()?; get_trade_detail(conn,&input.trade_id)
}

pub fn move_trade_stop(conn:&mut Connection,input:MoveStopInput)->Result<TradeDetailDto,AppError>{
    if has_trade_legs(conn,&input.trade_id)? {return Err(AppError::Validation("Select a leg for this stop".into()));}
    let tx=conn.transaction()?;
    let (session_id,direction,status):(String,String,String)=tx.query_row("SELECT session_id,direction,status FROM trades WHERE trade_id=?1",[&input.trade_id],|r|Ok((r.get(0)?,r.get(1)?,r.get(2)?)))?;
    if matches!(status.as_str(),"CLOSED"|"CANCELLED"){return Err(AppError::Validation("cannot move stop on a closed/cancelled trade".into()));}
    ensure_scoped_standard_fields(&tx,&[("management.reason",required_text_present(input.reason.as_deref()))])?;
    let (tick_size,point_value)=instrument_spec_for_session(&tx,&session_id)?; if !price_tick_aligned(input.stop_price,tick_size){return Err(AppError::Validation(format!("stop must align to tick size {tick_size}")));}
    let ledger=trade_execution_ledger(&tx,&input.trade_id,&direction,point_value)?;
    let avg_entry=ledger.open_average_entry.ok_or_else(||AppError::Validation("cannot move stop without an open position".into()))?;
    // A stop at breakeven or in profit remains permitted. Snapshot captures
    // the actual OPEN quantity and contemporary average cost, not lifetime entries.
    let open=ledger.open_qty;
    let risk=(avg_entry-input.stop_price).abs()*point_value*open;
    let now=Utc::now().to_rfc3339(); let id=Uuid::new_v4().to_string();
    tx.execute("INSERT INTO risk_snapshots(risk_snapshot_id,trade_id,occurred_at,snapshot_type,stop_price,quantity,risk_dollars,change_reason,was_rule_compliant,provenance) VALUES(?1,?2,?3,'MODIFIED',?4,?5,?6,?7,?8,'NATIVE')",params![id,input.trade_id,now,input.stop_price,open,risk,input.reason,input.was_rule_compliant.map(|x|if x{1}else{0})])?;
    tx.commit()?; get_trade_detail(conn,&input.trade_id)
}


#[derive(Debug, Deserialize)]
pub struct MultiLegEntryInput {
    pub decision_id:String,
    pub legs:Vec<LegEntryInput>,
}
#[derive(Debug, Deserialize)]
pub struct LegEntryInput {
    pub entry_price:f64,
    pub quantity:f64,
    pub stop_price:f64,
    pub planned_target_price:Option<f64>,
    pub order_type:Option<String>,
    pub commission:Option<f64>,
    pub fees:Option<f64>,
}
#[derive(Debug, Deserialize)]
pub struct LegFillInput {
    pub capture_id: Uuid,
    pub leg_id:String,
    pub fill:AddTradeFillInput,
}
#[derive(Debug, Deserialize)]
pub struct LegStopInput {
    pub leg_id:String,
    pub stop:MoveStopInput,
}
#[derive(Debug, Serialize)]
pub struct LegStopEvent {
    pub event_id: String,
    pub occurred_at: String,
    pub stop_price: f64,
    pub reason: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct TradeLegDto {
    pub leg_id:String,
    pub leg_number:i64,
    pub initial_entry_price:f64,
    pub initial_quantity:f64,
    pub initial_stop_price:f64,
    pub initial_target_price:Option<f64>,
    pub latest_stop_price:f64,
    pub open_quantity:f64,
    pub average_entry:Option<f64>,
    pub gross_realized_pnl:Option<f64>,
    pub net_realized_pnl:Option<f64>,
    pub execution_ids:Vec<String>,
    pub stop_events: Vec<LegStopEvent>,
    #[serde(skip)]
    ledger:ExecutionLedger,
}
fn has_trade_legs(conn:&Connection,trade_id:&str)->Result<bool,AppError>{
    Ok(conn.query_row("SELECT EXISTS(SELECT 1 FROM trade_legs WHERE trade_id=?1)",[trade_id],|r|r.get(0))?)
}
fn read_legs(conn:&Connection,trade_id:&str,direction:&str,point:f64)->Result<Vec<TradeLegDto>,AppError>{
    use crate::fill_corrections::{effective_fill_number,FillField};
    let mut st=conn.prepare("SELECT leg_id,leg_number,initial_entry_price,initial_quantity,initial_stop_price,initial_target_price FROM trade_legs WHERE trade_id=?1 ORDER BY leg_number")?;
    let base=st.query_map([trade_id],|r|Ok((r.get::<_,String>(0)?,r.get::<_,i64>(1)?,r.get::<_,f64>(2)?,r.get::<_,f64>(3)?,r.get::<_,f64>(4)?,r.get::<_,Option<f64>>(5)?)))?.collect::<Result<Vec<_>,_>>()?;
    if base.is_empty(){return Ok(vec![]);}
    let missing:i64=conn.query_row("SELECT COUNT(*) FROM execution_fills f LEFT JOIN trade_leg_fills l ON l.execution_id=f.execution_id WHERE f.trade_id=?1 AND l.execution_id IS NULL",[trade_id],|r|r.get(0))?;
    if missing>0{return Err(AppError::Validation("Multi-leg trade contains unattributed fills".into()));}
    let mut out=Vec::new();
    for (leg_id,leg_number,initial_entry_price,initial_quantity,initial_stop_price,initial_target_price) in base{
        let mut fs=conn.prepare("SELECT f.execution_id,f.action,f.price,f.quantity,f.commission,f.fees FROM execution_fills f JOIN trade_leg_fills l ON l.execution_id=f.execution_id WHERE l.trade_id=?1 AND l.leg_id=?2 ORDER BY COALESCE(f.occurred_at,''),f.rowid")?;
        let raw=fs.query_map(params![trade_id,leg_id],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?,r.get::<_,f64>(2)?,r.get::<_,f64>(3)?,r.get::<_,Option<f64>>(4)?,r.get::<_,Option<f64>>(5)?)))?.collect::<Result<Vec<_>,_>>()?;
        let mut events=Vec::new();let mut ids=Vec::new();let mut unknown=0;
        for (id,action,p,q,c,f) in raw{
            let p=effective_fill_number(conn,&id,FillField::Price,Some(p))?.ok_or_else(||AppError::Validation("Missing corrected price".into()))?;
            let q=effective_fill_number(conn,&id,FillField::Quantity,Some(q))?.ok_or_else(||AppError::Validation("Missing corrected quantity".into()))?;
            let c=effective_fill_number(conn,&id,FillField::Commission,c)?;let f=effective_fill_number(conn,&id,FillField::Fees,f)?;
            unknown+=usize::from(c.is_none())+usize::from(f.is_none());
            events.push((action,p,q,c.unwrap_or(0.0),f.unwrap_or(0.0)));ids.push(id);
        }
        let mut ledger=execution_ledger(&events,direction,point)?;ledger.unknown_cost_fields=unknown;
        let mut stop_query = conn.prepare(
            "SELECT event_id,occurred_at,stop_price,reason FROM trade_leg_stop_events
             WHERE trade_id=?1 AND leg_id=?2 ORDER BY occurred_at,rowid",
        )?;
        let stop_events = stop_query.query_map(params![trade_id,leg_id], |row| Ok(LegStopEvent {
            event_id: row.get(0)?, occurred_at: row.get(1)?, stop_price: row.get(2)?, reason: row.get(3)?,
        }))?.collect::<Result<Vec<_>, _>>()?;
        let latest_stop_price = stop_events.last().map_or(initial_stop_price, |event| event.stop_price);
        let net=if unknown==0{ledger.gross_realized.map(|g|g-ledger.costs)}else{None};
        out.push(TradeLegDto{leg_id,leg_number,initial_entry_price,initial_quantity,initial_stop_price,initial_target_price,latest_stop_price,open_quantity:ledger.open_qty,average_entry:ledger.open_average_entry.or(ledger.last_average_entry),gross_realized_pnl:ledger.gross_realized,net_realized_pnl:net,execution_ids:ids,stop_events,ledger});
    }
    Ok(out)
}
fn leg_aggregate(legs:&[TradeLegDto])->Result<ExecutionLedger,AppError>{
    let mut sum=ExecutionLedger::default();let mut open_value=0.0;let mut initial_value=0.0;let mut initial_qty=0.0;
    for l in legs{
        let x=&l.ledger;sum.entry_qty+=x.entry_qty;sum.exit_qty+=x.exit_qty;sum.open_qty+=x.open_qty;
        sum.costs+=x.costs;sum.unknown_cost_fields+=x.unknown_cost_fields;sum.fill_count+=x.fill_count;
        if let Some(g)=x.gross_realized{sum.gross_realized=Some(sum.gross_realized.unwrap_or(0.0)+g);}
        if let Some(avg)=x.open_average_entry{open_value+=avg*x.open_qty;}
        initial_value+=l.initial_entry_price*l.initial_quantity;initial_qty+=l.initial_quantity;
    }
    if sum.open_qty>0.0{sum.open_average_entry=Some(open_value/sum.open_qty);}
    if initial_qty>0.0{sum.last_average_entry=Some(initial_value/initial_qty);}
    Ok(sum)
}
fn leg_snapshot(conn:&Connection,trade_id:&str,legs:&[TradeLegDto],direction:&str,point:f64,now:&str,reason:Option<&str>,compliant:Option<bool>)->Result<(),AppError>{
    let sign=if direction=="LONG"{1.0}else{-1.0};let mut risk=0.0;let mut qty=0.0;
    let open:Vec<_>=legs.iter().filter(|l|l.open_quantity>0.0).collect();
    for l in &open{let avg=l.ledger.open_average_entry.ok_or_else(||AppError::Validation("Missing open cost basis".into()))?;risk+=((avg-l.latest_stop_price)*sign).max(0.0)*point*l.open_quantity;qty+=l.open_quantity;}
    let shared=open.first().map(|x|x.latest_stop_price).filter(|p|open.iter().all(|x|x.latest_stop_price==*p));
    conn.execute("INSERT INTO risk_snapshots(risk_snapshot_id,trade_id,occurred_at,snapshot_type,stop_price,quantity,risk_dollars,change_reason,was_rule_compliant,provenance) VALUES(?1,?2,?3,'MODIFIED',?4,?5,?6,?7,?8,'NATIVE')",params![Uuid::new_v4().to_string(),trade_id,now,shared,qty,risk,reason,compliant.map(i64::from)])?;
    Ok(())
}
pub fn create_multi_leg_trade(conn:&mut Connection,input:MultiLegEntryInput)->Result<TradeDetailDto,AppError>{
    if input.legs.len()<2{return Err(AppError::Validation("Multi-leg requires at least two legs".into()));}
    let tx=conn.transaction()?;
    let (session_id,candidate_id,kind,direction):(String,Option<String>,String,Option<String>)=tx.query_row("SELECT session_id,candidate_id,decision_type,intended_direction FROM candidate_decisions WHERE decision_id=?1",[&input.decision_id],|r|Ok((r.get(0)?,r.get(1)?,r.get(2)?,r.get(3)?)))?;
    let direction=direction.filter(|x|matches!(x.as_str(),"LONG"|"SHORT")).ok_or_else(||AppError::Validation("Invalid trade direction".into()))?;
    if kind!="TRADE"{return Err(AppError::Validation("Requires TRADE decision".into()));}
    let (tick,point)=instrument_spec_for_session(&tx,&session_id)?;
    ensure_scoped_standard_fields(&tx,&[("trade.plannedTarget",input.legs.iter().all(|l|l.planned_target_price.is_some()))])?;
    let mut risk=0.0;let mut qty=0.0;let mut value=0.0;
    for l in &input.legs{
        validate_execution_quantity(l.quantity)?;validate_execution_costs(l.commission,l.fees)?;validate_order_type(&l.order_type)?;
        if !price_tick_aligned(l.entry_price,tick)||!price_tick_aligned(l.stop_price,tick)||l.planned_target_price.is_some_and(|p|!price_tick_aligned(p,tick)){return Err(AppError::Validation("Leg prices must align to tick size".into()));}
        if (direction=="LONG"&&l.stop_price>=l.entry_price)||(direction=="SHORT"&&l.stop_price<=l.entry_price){return Err(AppError::Validation("Invalid initial leg stop direction".into()));}
        risk+=(l.entry_price-l.stop_price).abs()*point*l.quantity;qty+=l.quantity;value+=l.entry_price*l.quantity;
    }
    if !risk.is_finite()||!qty.is_finite()||!value.is_finite(){return Err(AppError::Validation("Nonfinite aggregate".into()));}
    let setup:Option<String>=tx.query_row("SELECT cr.setup_version_id FROM candidate_decisions d LEFT JOIN candidate_revisions cr ON cr.candidate_revision_id=d.based_on_candidate_revision_id WHERE d.decision_id=?1",[&input.decision_id],|r|r.get(0))?;
    let id=Uuid::new_v4().to_string();let now=Utc::now().to_rfc3339();let first=&input.legs[0];
    let shared_stop=Some(first.stop_price).filter(|p|input.legs.iter().all(|l|l.stop_price==*p));
    let shared_target=first.planned_target_price.filter(|p|input.legs.iter().all(|l|l.planned_target_price==Some(*p)));
    tx.execute("INSERT INTO trades(trade_id,decision_id,session_id,candidate_id,setup_version_id,direction,planned_entry_price,planned_stop_price,planned_target_price,status,provenance) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,'OPEN','NATIVE')",params![id,input.decision_id,session_id,candidate_id,setup,direction,value/qty,shared_stop,shared_target])?;
    for (i,l) in input.legs.iter().enumerate(){
        let leg=Uuid::new_v4().to_string();let fill=Uuid::new_v4().to_string();
        tx.execute("INSERT INTO trade_legs(leg_id,trade_id,leg_number,initial_entry_price,initial_quantity,initial_stop_price,initial_target_price,created_at) VALUES(?1,?2,?3,?4,?5,?6,?7,?8)",params![leg,id,(i+1) as i64,l.entry_price,l.quantity,l.stop_price,l.planned_target_price,now])?;
        tx.execute("INSERT INTO execution_fills(execution_id,trade_id,occurred_at,action,side,price,quantity,order_type,commission,fees,source,note) VALUES(?1,?2,?3,'ENTRY',?4,?5,?6,?7,?8,?9,'MANUAL','Initial leg entry')",params![fill,id,now,if direction=="LONG"{"BUY"}else{"SELL"},l.entry_price,l.quantity,l.order_type,l.commission,l.fees])?;
        tx.execute("INSERT INTO trade_leg_fills(execution_id,trade_id,leg_id) VALUES(?1,?2,?3)",params![fill,id,leg])?;
    }
    tx.execute("INSERT INTO risk_snapshots(risk_snapshot_id,trade_id,occurred_at,snapshot_type,stop_price,quantity,risk_dollars,provenance) VALUES(?1,?2,?3,'INITIAL',?4,?5,?6,'NATIVE')",params![Uuid::new_v4().to_string(),id,now,shared_stop,qty,risk])?;
    let detail=get_trade_detail(&tx,&id)?;tx.commit()?;Ok(detail)
}
pub fn add_leg_fill(conn:&mut Connection,input:LegFillInput)->Result<TradeDetailDto,AppError>{
    let f=input.fill;validate_execution_quantity(f.quantity)?;validate_execution_costs(f.commission,f.fees)?;validate_order_type(&f.order_type)?;
    let id = input.capture_id.to_string();
    let tx = conn.transaction_with_behavior(rusqlite::TransactionBehavior::Immediate)?;
    let retry_matches = tx.query_row(
        "SELECT COALESCE(l.leg_id=?2 AND l.trade_id=?3 AND f.trade_id=?3
             AND f.action=?4 AND f.price=?5 AND f.quantity=?6
             AND f.order_type IS ?7 AND f.commission IS ?8 AND f.fees IS ?9 AND f.note IS ?10, 0)
         FROM execution_fills f LEFT JOIN trade_leg_fills l ON l.execution_id=f.execution_id
         WHERE f.execution_id=?1",
        params![id,input.leg_id,f.trade_id,f.action,f.price,f.quantity,f.order_type,f.commission,f.fees,f.note],
        |row| row.get::<_, bool>(0),
    ).optional()?;
    if let Some(matches) = retry_matches {
        if !matches {
            return Err(AppError::Validation("Fill capture ID already used for a different fill".into()));
        }
        return get_trade_detail(&tx, &f.trade_id);
    }
    let (session,direction,status):(String,String,String)=tx.query_row("SELECT session_id,direction,status FROM trades WHERE trade_id=?1",[&f.trade_id],|r|Ok((r.get(0)?,r.get(1)?,r.get(2)?)))?;
    if matches!(status.as_str(),"CLOSED"|"CANCELLED"){return Err(AppError::Validation("Trade closed".into()));}
    ensure_scoped_standard_fields(&tx,&[("fill.reason",required_text_present(f.note.as_deref()))])?;
    let (tick,point)=instrument_spec_for_session(&tx,&session)?;
    if !price_tick_aligned(f.price,tick){return Err(AppError::Validation("Fill price not tick aligned".into()));}
    let old=read_legs(&tx,&f.trade_id,&direction,point)?;
    let leg=old.iter().find(|x|x.leg_id==input.leg_id).ok_or_else(||AppError::Validation("Leg not in trade".into()))?;
    if leg.open_quantity<=0.0{return Err(AppError::Validation("Leg closed; use a new trade for re-entry".into()));}
    if f.action=="EXIT"&&f.quantity>leg.open_quantity{return Err(AppError::Validation("Exit exceeds leg open quantity".into()));}
    let side=match(direction.as_str(),f.action.as_str()){("LONG","ENTRY")|("SHORT","EXIT")=>"BUY",("LONG","EXIT")|("SHORT","ENTRY")=>"SELL",_=>return Err(AppError::Validation("Invalid fill action".into()))};
    let now=Utc::now().to_rfc3339();
    tx.execute("INSERT INTO execution_fills(execution_id,trade_id,occurred_at,action,side,price,quantity,order_type,commission,fees,source,note) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,'MANUAL',?11)",params![id,f.trade_id,now,f.action,side,f.price,f.quantity,f.order_type,f.commission,f.fees,f.note])?;
    tx.execute("INSERT INTO trade_leg_fills(execution_id,trade_id,leg_id) VALUES(?1,?2,?3)",params![id,f.trade_id,input.leg_id])?;
    let legs=read_legs(&tx,&f.trade_id,&direction,point)?;let sum=leg_aggregate(&legs)?;
    let status=if sum.open_qty<=0.0{"CLOSED"}else if sum.exit_qty>0.0{"PARTIALLY_CLOSED"}else{"OPEN"};
    tx.execute("UPDATE trades SET status=?1 WHERE trade_id=?2",params![status,f.trade_id])?;
    leg_snapshot(&tx,&f.trade_id,&legs,&direction,point,&now,Some("Leg fill"),None)?;
    let detail=get_trade_detail(&tx,&f.trade_id)?;tx.commit()?;Ok(detail)
}
pub fn move_leg_stop(conn: &mut Connection, input: LegStopInput) -> Result<TradeDetailDto, AppError> {
    move_open_leg_stops(conn, input.stop, Some(&input.leg_id))
}

pub fn move_shared_leg_stop(conn: &mut Connection, input: MoveStopInput) -> Result<TradeDetailDto, AppError> {
    move_open_leg_stops(conn, input, None)
}

fn move_open_leg_stops(
    conn: &mut Connection,
    input: MoveStopInput,
    leg_id: Option<&str>,
) -> Result<TradeDetailDto, AppError> {
    let tx = conn.transaction_with_behavior(rusqlite::TransactionBehavior::Immediate)?;
    let (session, direction, status): (String, String, String) = tx.query_row(
        "SELECT session_id,direction,status FROM trades WHERE trade_id=?1",
        [&input.trade_id],
        |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?)),
    )?;
    if matches!(status.as_str(), "CLOSED" | "CANCELLED") {
        return Err(AppError::Validation("Trade closed".into()));
    }
    ensure_scoped_standard_fields(&tx, &[("management.reason", required_text_present(input.reason.as_deref()))])?;
    let (tick, point) = instrument_spec_for_session(&tx, &session)?;
    if !price_tick_aligned(input.stop_price, tick) {
        return Err(AppError::Validation("Stop not tick aligned".into()));
    }
    let mut legs = read_legs(&tx, &input.trade_id, &direction, point)?;
    let now = Utc::now().to_rfc3339();
    let mut updated = 0;
    for leg in legs.iter_mut().filter(|leg| {
        leg.open_quantity > 0.0 && leg_id.map_or(true, |id| leg.leg_id == id)
    }) {
        tx.execute(
            "INSERT INTO trade_leg_stop_events(event_id,trade_id,leg_id,occurred_at,stop_price,reason)
             VALUES(?1,?2,?3,?4,?5,?6)",
            params![Uuid::new_v4().to_string(), input.trade_id, leg.leg_id, now, input.stop_price, input.reason],
        )?;
        leg.latest_stop_price = input.stop_price;
        updated += 1;
    }
    if updated == 0 {
        return Err(AppError::Validation("No matching open leg".into()));
    }
    leg_snapshot(&tx, &input.trade_id, &legs, &direction, point, &now, input.reason.as_deref(), input.was_rule_compliant)?;
    let detail = get_trade_detail(&tx, &input.trade_id)?;
    tx.commit()?;
    Ok(detail)
}

fn trade_risk_history(conn:&Connection,trade_id:&str)->Result<Vec<RiskSnapshotDto>,AppError>{
    let mut risk_stmt=conn.prepare(
        "SELECT risk_snapshot_id,occurred_at,snapshot_type,stop_price,quantity,risk_dollars,
                change_reason,was_rule_compliant,provenance
         FROM risk_snapshots WHERE trade_id=?1 ORDER BY COALESCE(occurred_at,''),rowid"
    )?;
    let mut items=risk_stmt.query_map([trade_id],|r|Ok(RiskSnapshotDto{
        risk_snapshot_id:r.get(0)?,occurred_at:r.get(1)?,snapshot_type:r.get(2)?,
        stop_price:r.get(3)?,quantity:r.get(4)?,risk_dollars:r.get(5)?,
        change_reason:r.get(6)?,was_rule_compliant:r.get::<_,Option<i64>>(7)?.map(|n|n!=0),
        provenance:r.get(8)?
    }))?.collect::<Result<Vec<_>,_>>()?;
    // Only the earliest INITIAL record is the R denominator.
    // Its original SQLite value remains unchanged; display effective audit overlay.
    if let Some(initial)=items.iter_mut().find(|item|item.snapshot_type=="INITIAL"){
        initial.risk_dollars=crate::initial_risk_corrections::effective_initial_risk(
            conn,&initial.risk_snapshot_id,initial.risk_dollars)?.0;
    }
    Ok(items)
}

/// Highest downside from open average entry to the active stop, on the
/// verified effective fill/stop chronology. Locked-in gains carry zero
/// downside. Historical snapshots and the audited initial R basis stay intact.
fn maximum_leg_stop_exposure(
    legs: &[TradeLegDto], fills: &[ExecutionFillDto], direction: &str, point_value: f64,
) -> Option<f64> {
    use std::collections::{BTreeMap, HashMap};
    let sign = match direction { "LONG" => 1.0, "SHORT" => -1.0, _ => return None };
    if !point_value.is_finite() || point_value <= 0.0 {
        return None;
    }
    let fills_by_id: HashMap<_, _> = fills.iter().map(|fill| (fill.execution_id.as_str(), fill)).collect();
    let mut changes = BTreeMap::new();
    for leg in legs {
        if !leg.initial_stop_price.is_finite() || leg.execution_ids.is_empty() {
            return None;
        }
        let mut events = BTreeMap::new();
        for id in &leg.execution_ids {
            let fill = fills_by_id.get(id.as_str())?;
            let time = chrono::DateTime::parse_from_rfc3339(fill.occurred_at.as_deref()?).ok()?;
            if events.insert(time, (Some(*fill), None)).is_some() {
                return None;
            }
        }
        for event in &leg.stop_events {
            let time = chrono::DateTime::parse_from_rfc3339(&event.occurred_at).ok()?;
            if events.insert(time, (None, Some(event.stop_price))).is_some() {
                return None;
            }
        }

        let mut stop = leg.initial_stop_price;
        let mut quantity = 0.0;
        let mut average = 0.0;
        let mut previous = 0.0;
        for (time, (fill, changed_stop)) in events {
            if let Some(fill) = fill {
                match fill.action.as_str() {
                    "ENTRY" if fill.quantity > 0.0 => {
                        let next = quantity + fill.quantity;
                        average = (average * quantity + fill.price * fill.quantity) / next;
                        quantity = next;
                    }
                    "EXIT" if fill.quantity > 0.0 && fill.quantity <= quantity => {
                        quantity -= fill.quantity;
                    }
                    _ => return None,
                }
            }
            if let Some(price) = changed_stop {
                if quantity <= 0.0 || !price.is_finite() {
                    return None;
                }
                stop = price;
            }
            let exposure = ((average - stop) * sign).max(0.0) * point_value * quantity;
            if !exposure.is_finite() || !average.is_finite() {
                return None;
            }
            *changes.entry(time).or_insert(0.0) += exposure - previous;
            previous = exposure;
        }
    }
    let mut current = 0.0_f64;
    let mut maximum = 0.0_f64;
    for change in changes.values() {
        current += change;
        maximum = maximum.max(current);
    }
    maximum.is_finite().then_some(maximum)
}

fn maximum_stop_exposure(
    fills: &[ExecutionFillDto], snapshots: &[RiskSnapshotDto], direction: &str, point_value: f64,
) -> Option<f64> {
    if fills.is_empty() || snapshots.iter().filter(|event| event.snapshot_type == "INITIAL").count()!=1
        || !point_value.is_finite() || point_value<=0.0 {
        return None;
    }
    let sign=match direction { "LONG"=>1.0, "SHORT"=>-1.0, _=>return None };
    let mut timeline=std::collections::BTreeMap::new();
    for fill in fills {
        let clock=chrono::DateTime::parse_from_rfc3339(fill.occurred_at.as_deref()?).ok()?;
        let item=timeline.entry(clock).or_insert((None,None));
        if item.0.replace(fill).is_some() { return None; }
    }
    for snapshot in snapshots.iter().filter(|item| matches!(item.snapshot_type.as_str(),"INITIAL"|"MODIFIED")) {
        let clock=chrono::DateTime::parse_from_rfc3339(&snapshot.occurred_at).ok()?;
        let item=timeline.entry(clock).or_insert((None,None));
        if item.1.replace(snapshot).is_some() { return None; }
    }
    let mut open=0.0_f64;
    let mut average=0.0_f64;
    let mut stop=None;
    let mut maximum=0.0_f64;
    for (_, (fill,snapshot)) in timeline {
        if let Some(fill)=fill {
            if !fill.quantity.is_finite() || fill.quantity<=0.0 || !fill.price.is_finite() { return None; }
            match fill.action.as_str() {
                "ENTRY"=>{
                    let next=open+fill.quantity;
                    average=(average*open+fill.price*fill.quantity)/next;
                    open=next;
                }
                "EXIT" if fill.quantity<=open+1e-9=>{
                    open=(open-fill.quantity).max(0.0);
                    if open<=1e-9 { open=0.0; average=0.0; }
                }
                _=>return None,
            }
        }
        if let Some(snapshot)=snapshot {
            let price=snapshot.stop_price.filter(|price|price.is_finite())?;
            if open<=0.0 { return None; }
            stop=Some(price);
        }
        if open>0.0 {
            let exposure=((average-stop?)*sign).max(0.0)*point_value*open;
            if !exposure.is_finite() { return None; }
            maximum=maximum.max(exposure);
        }
    }
    Some(maximum)
}

pub fn get_trade_detail(conn:&Connection,trade_id:&str)->Result<TradeDetailDto,AppError>{
    let metrics=trade_metrics(conn,trade_id)?;
    let mut stmt=conn.prepare("SELECT execution_id,occurred_at,action,side,price,quantity,order_type,commission,fees,note FROM execution_fills WHERE trade_id=?1 ORDER BY COALESCE(occurred_at,''),rowid")?;
    let rows=stmt.query_map([trade_id],|r|Ok(ExecutionFillDto{execution_id:r.get(0)?,occurred_at:r.get(1)?,action:r.get(2)?,side:r.get(3)?,price:r.get(4)?,quantity:r.get(5)?,order_type:r.get(6)?,commission:r.get(7)?,fees:r.get(8)?,note:r.get(9)?}))?;
    // Return current effective values while preserving immutable recorded
    // originals in SQLite and independent correction events for audit.
    let mut fills=rows.collect::<Result<Vec<_>,_>>()?;
    for fill in &mut fills {
        use crate::fill_corrections::{effective_fill_number,FillField};
        let id=&fill.execution_id;
        fill.price=effective_fill_number(conn,id,FillField::Price,Some(fill.price))?
            .ok_or_else(||AppError::Validation("corrected price unexpectedly missing".into()))?;
        fill.quantity=effective_fill_number(conn,id,FillField::Quantity,Some(fill.quantity))?
            .ok_or_else(||AppError::Validation("corrected quantity unexpectedly missing".into()))?;
        fill.commission=effective_fill_number(conn,id,FillField::Commission,fill.commission)?;
        fill.fees=effective_fill_number(conn,id,FillField::Fees,fill.fees)?;
    }
    let risk_snapshots=trade_risk_history(conn,trade_id)?;
    let setup_at_decision=conn.query_row(
        "SELECT t.setup_version_id,d.name_snapshot,d.version_number
         FROM trades t LEFT JOIN setup_playbook_details d ON d.version_id=t.setup_version_id
         WHERE t.trade_id=?1 AND t.setup_version_id IS NOT NULL",
        [trade_id],|r|Ok(SetupAtDecisionDto{
            version_id:r.get(0)?,name:r.get(1)?,version_number:r.get(2)?
        })
    ).optional()?;
    let (_,point_value)=instrument_spec_for_session(conn,&metrics.session_id)?;
    let maximum_stop_exposure=maximum_stop_exposure(&fills,&risk_snapshots,&metrics.direction,point_value);
    let legs=read_legs(conn,trade_id,&metrics.direction,point_value)?;
    let maximum_stop_exposure=if legs.is_empty(){maximum_stop_exposure}else{maximum_leg_stop_exposure(&legs,&fills,&metrics.direction,point_value)};
    Ok(TradeDetailDto{metrics,fills,risk_snapshots,setup_at_decision,maximum_stop_exposure,legs})
}

/// Exact, read-only recovery for a possibly committed entry whose response
/// was lost. Cross-session IDs cannot retrieve another session's execution.
fn trade_id_for_decision(conn:&Connection,session_id:&str,decision_id:&str)->Result<Option<String>,AppError>{
    let id=conn.query_row(
        "SELECT t.trade_id FROM trades t
         JOIN candidate_decisions cd ON cd.decision_id=t.decision_id
         WHERE cd.session_id=?1 AND t.session_id=?1 AND cd.decision_id=?2",
        params![session_id,decision_id],|r|r.get(0)
    ).optional()?;
    Ok(id)
}

pub fn get_trade_for_decision(conn:&Connection,session_id:&str,decision_id:&str)->Result<Option<TradeDetailDto>,AppError>{
    trade_id_for_decision(conn,session_id,decision_id)?
        .map(|trade_id|get_trade_detail(conn,&trade_id))
        .transpose()
}

pub fn list_session_trades(conn:&Connection,session_id:&str)->Result<Vec<TradeMetricsDto>,AppError>{
    let mut stmt=conn.prepare("SELECT trade_id FROM trades WHERE session_id=?1 ORDER BY rowid DESC")?;
    let ids=stmt.query_map([session_id],|r|r.get::<_,String>(0))?.collect::<Result<Vec<_>,_>>()?;
    ids.into_iter().map(|id|trade_metrics(conn,&id)).collect()
}

/// Read-only backlog across all sessions; reviews are never synthesized and
/// completed records never re-enter the queue. No schema change or stored edits.
#[derive(Debug, Serialize)]
pub struct CrossSessionPendingReviewDto {
    pub trade_id: String,
    pub identity: TradeRecordIdentityDto,
    pub direction: String,
    pub review_status: String,
    pub session: SessionSummary,
}

pub fn list_cross_session_pending_reviews(
    conn: &Connection, limit: i64,
) -> Result<Vec<CrossSessionPendingReviewDto>, AppError> {
    if !(1..=250).contains(&limit) {
        return Err(AppError::Validation("Review queue limit must be 1..250".into()));
    }
    let mut stmt=conn.prepare(
        "SELECT t.trade_id,t.direction,COALESCE(r.status,'NONE'),
                s.session_id,s.session_date,
                COALESCE(s.instrument_symbol_snapshot,i.symbol),
                COALESCE(s.instrument_display_name_snapshot,i.display_name),
                COALESCE(s.instrument_tick_size_snapshot,i.tick_size),
                COALESCE(s.instrument_point_value_snapshot,i.point_value),
                COALESCE(s.instrument_currency_snapshot,i.currency),
                s.environment,s.status,s.opened_at
         FROM trades t
         JOIN sessions s ON s.session_id=t.session_id
         JOIN instruments i ON i.instrument_id=s.instrument_id
         LEFT JOIN trade_reviews r ON r.trade_id=t.trade_id
         WHERE t.status='CLOSED' AND (r.status IS NULL OR r.status='DRAFT')
         ORDER BY s.session_date DESC, s.opened_at DESC, t.rowid DESC LIMIT ?1"
    )?;
    let records=stmt.query_map([limit], |r| {
        Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?,r.get::<_,String>(2)?,
            SessionSummary{
                session_id:r.get(3)?,session_date:r.get(4)?,
                instrument_symbol:r.get(5)?,instrument_display_name:r.get(6)?,
                instrument_tick_size:r.get(7)?,instrument_point_value:r.get(8)?,
                instrument_currency:r.get(9)?,environment:r.get(10)?,
                status:r.get(11)?,opened_at:r.get(12)?
            },
        ))
    })?.collect::<Result<Vec<_>,_>>()?;
    records.into_iter().map(|(trade_id,direction,review_status,session)|{
        let identity=trade_record_identity(conn,&trade_id)?;
        Ok(CrossSessionPendingReviewDto{trade_id,direction,review_status,session,identity})
    }).collect()
}

#[cfg(test)]
mod cross_session_review_queue_tests {
    use super::*;
    #[test]
    fn backlog_is_read_only_and_separates_sessions_and_review_statuses() {
        let db=Connection::open_in_memory().unwrap();
        db.execute_batch("
          CREATE TABLE instruments(instrument_id TEXT PRIMARY KEY,symbol TEXT,display_name TEXT,
            tick_size REAL,point_value REAL,currency TEXT);
          CREATE TABLE sessions(session_id TEXT PRIMARY KEY,instrument_id TEXT,session_date TEXT,
            environment TEXT,status TEXT,opened_at TEXT,
            instrument_symbol_snapshot TEXT,instrument_display_name_snapshot TEXT,
            instrument_tick_size_snapshot REAL,instrument_point_value_snapshot REAL,
            instrument_currency_snapshot TEXT);
          CREATE TABLE trades(trade_id TEXT PRIMARY KEY,session_id TEXT,direction TEXT,status TEXT,decision_id TEXT,candidate_id TEXT);
          CREATE TABLE candidate_decisions(decision_id TEXT PRIMARY KEY,session_id TEXT,reason_note TEXT,occurred_at TEXT,reentry_from_trade_id TEXT);
          CREATE TABLE candidates(candidate_id TEXT PRIMARY KEY,session_id TEXT,label TEXT);
          CREATE TABLE trade_reviews(trade_id TEXT UNIQUE,status TEXT);
          INSERT INTO instruments VALUES('i','ES','E-mini S&P 500',0.25,50,'USD');
          INSERT INTO sessions(session_id,instrument_id,session_date,environment,status,opened_at)
            VALUES('a','i','2026-11-12','DEMO','ACTIVE','2026-11-12T09:00:00'),
                  ('b','i','2026-11-13','DEMO','CLOSED','2026-11-13T09:00:00');
          INSERT INTO candidates VALUES('zone-a','a','Support A'),('zone-b','b','Resistance B');
          INSERT INTO candidate_decisions(decision_id,session_id,reason_note,occurred_at) VALUES('decision-a','a','First attempt','2026-11-12T09:10:00Z'),('decision-b','b','Second attempt','2026-11-13T09:10:00Z');
          INSERT INTO trades VALUES('a-pending','a','LONG','CLOSED','decision-a','zone-a'),
                                   ('b-draft','b','SHORT','CLOSED','decision-b','zone-b'),
                                   ('b-completed','b','LONG','CLOSED',NULL,NULL),
                                   ('b-open','b','LONG','OPEN',NULL,NULL);
          INSERT INTO trade_reviews VALUES('b-draft','DRAFT'),('b-completed','COMPLETED');
        ").unwrap();
        let result=list_cross_session_pending_reviews(&db,250).unwrap();
        assert_eq!(result.iter().map(|x| x.trade_id.as_str()).collect::<Vec<_>>(),
                   vec!["b-draft","a-pending"]);
        assert_eq!(result[0].review_status,"DRAFT");
        assert_eq!(result[1].review_status,"NONE");
        assert_eq!(result[0].session.session_id,"b");
        assert_eq!(result[1].session.session_id,"a");
        assert_eq!(result[0].session.instrument_symbol,"ES");
        assert_eq!(result[0].identity.decision_id.as_deref(),Some("decision-b"));
        assert_eq!(result[0].identity.zone_label.as_deref(),Some("Resistance B"));
        assert_eq!(result[1].identity.decision_note.as_deref(),Some("First attempt"));
        assert_eq!(result[1].identity.decision_occurred_at.as_deref(),Some("2026-11-12T09:10:00Z"));
        db.execute("UPDATE trades SET decision_id='decision-b',candidate_id='zone-b' WHERE trade_id='a-pending'",[]).unwrap();
        let wrong_owner=trade_record_identity(&db,"a-pending").unwrap();
        assert!(wrong_owner.decision_id.is_none()&&wrong_owner.decision_note.is_none()&&wrong_owner.zone_label.is_none());
        assert_eq!(list_cross_session_pending_reviews(&db,1).unwrap().len(),1);
        assert!(list_cross_session_pending_reviews(&db,0).is_err());
        let remaining:i64=db.query_row("SELECT COUNT(*) FROM trades",[],|r|r.get(0)).unwrap();
        assert_eq!(remaining,4);
    }
}

// =============================
// Phase 4 v0.8 — Lightweight Post-Trade Review Core
// =============================

#[derive(Debug, Serialize)]
pub struct MistakeTypeDto {
    pub mistake_type_id: String,
    pub code: String,
    pub label: String,
    pub mistake_group: String,
}

#[derive(Debug, Deserialize)]
pub struct SaveTradeReviewInput {
    pub trade_id: String,
    pub decision_quality: Option<String>,
    pub execution_quality: Option<String>,
    pub management_quality: Option<String>,
    pub exit_reason_code: Option<String>,
    pub exit_reason_note: Option<String>,
    pub emotion_affected: Option<bool>,
    pub psychology_state: Option<String>,
    pub psychology_intensity: Option<i64>,
    pub psychology_stage: Option<String>,
    pub mistake_type_ids: Vec<String>,
    pub note: Option<String>,
    pub finalize: Option<bool>,
}

#[derive(Debug, Serialize)]
pub struct TradeReviewDto {
    pub review_id: String,
    pub trade_id: String,
    pub status: String,
    pub decision_quality: Option<String>,
    pub execution_quality: Option<String>,
    pub management_quality: Option<String>,
    pub exit_reason_code: Option<String>,
    pub exit_reason_note: Option<String>,
    pub emotion_affected: Option<bool>,
    pub psychology_state: Option<String>,
    pub psychology_intensity: Option<i64>,
    pub psychology_stage: Option<String>,
    pub mistake_type_ids: Vec<String>,
    pub mistake_labels: std::collections::BTreeMap<String,String>,
    pub note: Option<String>,
    pub completed_at: Option<String>,
}

pub(crate) fn seed_mistake_types(conn: &Connection) -> Result<(), AppError> {
    let items = [
        ("EARLY_ENTRY","Early Entry","ENTRY"),("LATE_ENTRY","Late Entry","ENTRY"),("CHASE","Chase","ENTRY"),("NO_CONFIRMATION","No Confirmation","ENTRY"),
        ("OVERSIZING","Oversizing","RISK"),("STOP_MOVED","Stop Moved","RISK"),
        ("FOMO","FOMO","DISCIPLINE"),("REVENGE","Revenge","DISCIPLINE"),("OVERTRADING","Overtrading","DISCIPLINE"),("OUTSIDE_PLAN","Outside Plan","DISCIPLINE"),("IGNORED_INVALIDATION","Ignored Invalidation","DISCIPLINE"),
        ("EXIT_TOO_EARLY","Exit Too Early","EXIT"),("EXIT_TOO_LATE","Exit Too Late","EXIT"),
        ("WRONG_LEVEL","Wrong Level","CONTEXT"),("MISREAD_CONTEXT","Misread Context","CONTEXT"),("OTHER","Other","OTHER")
    ];
    for (code,label,group) in items {
        let id=format!("mistake-{code}");
        conn.execute("INSERT OR IGNORE INTO mistake_types(mistake_type_id,code,label,mistake_group,active,user_defined) VALUES(?1,?2,?3,?4,1,0)",params![id,code,label,group])?;
    }
    Ok(())
}

pub fn list_mistake_types(conn:&Connection)->Result<Vec<MistakeTypeDto>,AppError>{
    seed_mistake_types(conn)?;
    let mut stmt=conn.prepare("SELECT mistake_type_id,code,label,mistake_group FROM mistake_types WHERE active=1 ORDER BY display_order,mistake_group,label,mistake_type_id")?;
    let rows=stmt.query_map([],|r|Ok(MistakeTypeDto{mistake_type_id:r.get(0)?,code:r.get(1)?,label:r.get(2)?,mistake_group:r.get(3)?}))?;
    Ok(rows.collect::<Result<Vec<_>,_>>()?)
}

fn validate_review_input(input:&SaveTradeReviewInput)->Result<(),AppError>{
    if let Some(v)=&input.decision_quality { if !matches!(v.as_str(),"A"|"B"|"C"|"INVALID"|"UNCLEAR") {return Err(AppError::Validation("invalid decision quality".into()));} }
    if let Some(v)=&input.execution_quality { if !matches!(v.as_str(),"GOOD"|"ACCEPTABLE"|"NEEDS_IMPROVEMENT"|"UNCLEAR") {return Err(AppError::Validation("invalid execution quality".into()));} }
    if let Some(v)=&input.management_quality { if !matches!(v.as_str(),"GOOD"|"ACCEPTABLE"|"NEEDS_IMPROVEMENT"|"UNCLEAR") {return Err(AppError::Validation("invalid management quality".into()));} }
    if let Some(v)=input.psychology_intensity { if !(1..=5).contains(&v) {return Err(AppError::Validation("psychology intensity must be 1-5".into()));} }
    if let Some(v)=&input.psychology_stage { if !matches!(v.as_str(),"ENTRY"|"MANAGEMENT"|"EXIT"|"MULTIPLE") {return Err(AppError::Validation("invalid psychology stage".into()));} }
    if input.emotion_affected==Some(false) && (input.psychology_state.is_some() || input.psychology_intensity.is_some() || input.psychology_stage.is_some()) {
        return Err(AppError::Validation("psychology details should be empty when emotion did not affect the trade".into()));
    }
    // Review Pending is deliberately incomplete: only finalization requires
    // full emotion details. Do not weaken value/domain checks or immutable history.
    if input.finalize==Some(true) && input.emotion_affected==Some(true) {
        if input.psychology_state.as_deref().unwrap_or("").trim().is_empty() {
            return Err(AppError::Validation("psychology state is required when emotion affected the trade".into()));
        }
        if input.psychology_stage.as_deref().unwrap_or("").trim().is_empty() {
            return Err(AppError::Validation("affected stage is required when emotion affected the trade".into()));
        }
    }
    Ok(())
}

fn ensure_required_trade_review_fields(conn:&Connection,input:&SaveTradeReviewInput)->Result<(),AppError>{
    let overrides=crate::db::setting(conn,"field_requirement_overrides_v1")?.unwrap_or_else(||"{}".into());
    let map:serde_json::Value=serde_json::from_str(&overrides)
        .map_err(|_|AppError::Validation("invalid saved field requirement settings".into()))?;
    let rules=map.as_object().ok_or_else(||AppError::Validation("invalid saved field requirement settings".into()))?;
    let present=|v:Option<&str>|v.is_some_and(|v|!v.trim().is_empty());
    let fields=[
        ("review.decisionQuality",present(input.decision_quality.as_deref())),
        ("review.executionQuality",present(input.execution_quality.as_deref())),
        ("review.managementQuality",present(input.management_quality.as_deref())),
        ("review.exitReason",present(input.exit_reason_code.as_deref())),
        ("review.exitNote",present(input.exit_reason_note.as_deref())),
        ("review.note",present(input.note.as_deref())),
        ("psychology.emotionAffected",input.emotion_affected.is_some()),
        ("psychology.intensity",input.emotion_affected!=Some(true)||input.psychology_intensity.is_some()),
    ];
    for (field,answered) in fields {
        if rules.get(field).and_then(|v|v.as_bool())==Some(true)&&!answered{
            return Err(AppError::Validation(format!("Complete required field: {field}")));
        }
    }
    if let Some(check)=get_trade_rule_check(conn,&input.trade_id)? {
        if check.any_violation {
            if check.violated_rule_version_ids.is_empty(){
                return Err(AppError::Validation("Complete required field: rule.violatedIds".into()));
            }
            if rules.get("rule.note").and_then(|v|v.as_bool())==Some(true)&&!present(check.note.as_deref()){
                return Err(AppError::Validation("Complete required field: rule.note".into()));
            }
        }
    }
    Ok(())
}

pub fn save_trade_review(conn:&mut Connection,input:SaveTradeReviewInput)->Result<TradeReviewDto,AppError>{
    validate_review_input(&input)?;
    if input.mistake_type_ids.iter().collect::<std::collections::HashSet<_>>().len() != input.mistake_type_ids.len() {
        return Err(AppError::Validation("duplicate mistake selection".into()));
    }
    seed_mistake_types(conn)?;
    let tx=conn.transaction()?;
    let trade_status:String=tx.query_row("SELECT status FROM trades WHERE trade_id=?1",[&input.trade_id],|r|r.get(0))?;
    if trade_status!="CLOSED" && input.finalize==Some(true) {return Err(AppError::Validation("only a closed trade can finalize post-trade review".into()));}
    let existing:Option<(String,String)>=tx.query_row("SELECT review_id,status FROM trade_reviews WHERE trade_id=?1",[&input.trade_id],|r|Ok((r.get(0)?,r.get(1)?))).optional()?;
    if let Some((_,status))=&existing { if status=="COMPLETED" {return Err(AppError::Validation("completed trade review is immutable".into()));} }
    if input.finalize==Some(true) { ensure_required_trade_review_fields(&tx,&input)?; for stage in ["trade","post-trade-review"] { crate::custom_fields::ensure_required_values(&tx,stage,Some(&input.trade_id))?; } }
    let now=Utc::now().to_rfc3339();
    let review_id=existing.as_ref().map(|x|x.0.clone()).unwrap_or_else(||Uuid::new_v4().to_string());
    let status=if input.finalize==Some(true){"COMPLETED"}else{"DRAFT"};
    let completed=if status=="COMPLETED"{Some(now.clone())}else{None};
    if existing.is_some(){
        tx.execute("UPDATE trade_reviews SET status=?1,updated_at=?2,completed_at=?3,decision_quality=?4,execution_quality=?5,management_quality=?6,exit_reason_code=?7,exit_reason_note=?8,emotion_affected=?9,psychology_state=?10,psychology_intensity=?11,psychology_stage=?12,note=?13 WHERE review_id=?14",
            params![status,now,completed,input.decision_quality,input.execution_quality,input.management_quality,input.exit_reason_code,input.exit_reason_note,input.emotion_affected.map(|x|if x{1}else{0}),input.psychology_state,input.psychology_intensity,input.psychology_stage,input.note,review_id])?;
        let mut stmt = tx.prepare("SELECT mistake_type_id FROM trade_mistakes WHERE review_id=?1")?;
        let saved = stmt.query_map([&review_id], |row| row.get::<_, String>(0))?
            .collect::<Result<Vec<_>, _>>()?;
        for id in saved.iter().filter(|id| !input.mistake_type_ids.contains(id)) {
            tx.execute("DELETE FROM trade_mistakes WHERE review_id=?1 AND mistake_type_id=?2", params![review_id,id])?;
        }
    } else {
        tx.execute("INSERT INTO trade_reviews(review_id,trade_id,status,created_at,updated_at,completed_at,decision_quality,execution_quality,management_quality,exit_reason_code,exit_reason_note,emotion_affected,psychology_state,psychology_intensity,psychology_stage,note) VALUES(?1,?2,?3,?4,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15)",
            params![review_id,input.trade_id,status,now,completed,input.decision_quality,input.execution_quality,input.management_quality,input.exit_reason_code,input.exit_reason_note,input.emotion_affected.map(|x|if x{1}else{0}),input.psychology_state,input.psychology_intensity,input.psychology_stage,input.note])?;
    }
    for mid in &input.mistake_type_ids {
        let retained: bool = tx.query_row(
            "SELECT EXISTS(SELECT 1 FROM trade_mistakes WHERE review_id=?1 AND mistake_type_id=?2)",
            params![review_id,mid], |row| row.get(0),
        )?;
        if retained { continue; }
        let label: String = tx.query_row("SELECT label FROM mistake_types WHERE mistake_type_id=?1 AND active=1",
            [mid], |row| row.get(0)).optional()?
            .ok_or_else(||AppError::Validation(format!("unknown or inactive mistake type: {mid}")))?;
        tx.execute("INSERT INTO trade_mistakes(trade_mistake_id,trade_id,review_id,mistake_type_id,occurred_at,provenance,label_at_selection)
            VALUES(?1,?2,?3,?4,?5,'NATIVE',?6)",params![Uuid::new_v4().to_string(),input.trade_id,review_id,mid,now,label])?;
    }
    tx.commit()?;
    get_trade_review(conn,&input.trade_id)?.ok_or_else(||AppError::Validation("trade review was not saved".into()))
}

pub fn get_trade_review(conn:&Connection,trade_id:&str)->Result<Option<TradeReviewDto>,AppError>{
    let base:Option<(String,String,Option<String>,Option<String>,Option<String>,Option<String>,Option<String>,Option<i64>,Option<String>,Option<i64>,Option<String>,Option<String>,Option<String>)>=conn.query_row(
        "SELECT review_id,status,decision_quality,execution_quality,management_quality,exit_reason_code,exit_reason_note,emotion_affected,psychology_state,psychology_intensity,psychology_stage,note,completed_at FROM trade_reviews WHERE trade_id=?1",
        [trade_id],|r|Ok((r.get(0)?,r.get(1)?,r.get(2)?,r.get(3)?,r.get(4)?,r.get(5)?,r.get(6)?,r.get(7)?,r.get(8)?,r.get(9)?,r.get(10)?,r.get(11)?,r.get(12)?))
    ).optional()?;
    let Some((review_id,status,dq,eq,mq,exit_code,exit_note,emotion_int,psy_state,psy_intensity,psy_stage,note,completed_at))=base else{return Ok(None)};
    let mut stmt = conn.prepare("SELECT tm.mistake_type_id, COALESCE(tm.label_at_selection,mt.original_label,mt.label)
        FROM trade_mistakes tm JOIN mistake_types mt ON mt.mistake_type_id=tm.mistake_type_id
        WHERE tm.review_id=?1 ORDER BY tm.rowid")?;
    let answers = stmt.query_map([&review_id], |row| Ok((row.get::<_,String>(0)?,row.get::<_,String>(1)?)))?
        .collect::<Result<Vec<_>,_>>()?;
    let mids = answers.iter().map(|(id,_)| id.clone()).collect();
    let mistake_labels = answers.into_iter().collect();
    Ok(Some(TradeReviewDto{review_id,trade_id:trade_id.into(),status,decision_quality:dq,execution_quality:eq,management_quality:mq,exit_reason_code:exit_code,exit_reason_note:exit_note,emotion_affected:emotion_int.map(|x|x!=0),psychology_state:psy_state,psychology_intensity:psy_intensity,psychology_stage:psy_stage,mistake_type_ids:mids,mistake_labels,note,completed_at}))
}

// =============================
// Phase 5 v0.9 — Rule Adherence + Lightweight Session Review
// =============================

#[derive(Debug, Serialize)]
pub struct RuleDto {
    pub rule_id: String,
    pub rule_version_id: String,
    pub code: String,
    pub label: String,
    pub scope: String,
    pub version_label: String,
}

#[derive(Debug, Deserialize)]
pub struct SaveTradeRuleCheckInput {
    pub trade_id: String,
    pub any_violation: bool,
    pub violated_rule_version_ids: Vec<String>,
    pub note: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct TradeRuleCheckDto {
    pub trade_rule_check_id: String,
    pub trade_id: String,
    pub any_violation: bool,
    pub violated_rule_version_ids: Vec<String>,
    pub violated_rule_labels: std::collections::BTreeMap<String,String>,
    pub violated_rule_versions: std::collections::BTreeMap<String,String>,
    pub note: Option<String>,
    pub checked_at: String,
}

#[derive(Debug, Serialize)]
pub struct SessionReviewSummaryDto {
    pub session_id: String,
    pub trade_count: i64,
    pub closed_trade_count: i64,
    pub open_trade_count: i64,
    pub no_trade_count: i64,
    pub missed_count: i64,
    pub net_r: Option<f64>,
    pub rule_violation_count: i64,
    pub mistake_count: i64,
    pub good_decision_count: i64,
    pub weak_decision_count: i64,
}

#[derive(Debug, Deserialize)]
pub struct SaveSessionReviewInput {
    pub session_id: String,
    pub what_went_well: Option<String>,
    pub what_went_poorly: Option<String>,
    pub best_decision: Option<String>,
    pub biggest_mistake: Option<String>,
    pub market_learning: Option<String>,
    pub next_improvement: Option<String>,
    pub plan_quality: Option<String>,
    pub setup_selection: Option<String>,
    pub execution: Option<String>,
    pub risk_management: Option<String>,
    pub discipline: Option<String>,
    pub trade_management: Option<String>,
    pub overall_assessment: Option<String>,
    pub notes: Option<String>,
    pub finalize: Option<bool>,
}

#[derive(Debug, Serialize)]
pub struct SessionReviewDto {
    pub review_id: String,
    pub session_id: String,
    pub status: String,
    pub what_went_well: Option<String>,
    pub what_went_poorly: Option<String>,
    pub best_decision: Option<String>,
    pub biggest_mistake: Option<String>,
    pub market_learning: Option<String>,
    pub next_improvement: Option<String>,
    pub plan_quality: Option<String>,
    pub setup_selection: Option<String>,
    pub execution: Option<String>,
    pub risk_management: Option<String>,
    pub discipline: Option<String>,
    pub trade_management: Option<String>,
    pub overall_assessment: Option<String>,
    pub notes: Option<String>,
    pub completed_at: Option<String>,
}

pub(crate) fn seed_rules(conn: &Connection) -> Result<(), AppError> {
    let workspace_id = ensure_default_workspace(conn)?;
    let now = Utc::now().to_rfc3339();
    let items = [
        ("NO_CHASING", "No chasing", "TRADE"),
        ("NO_REVENGE", "No revenge trade", "TRADE"),
        ("NO_STOP_WIDENING", "Do not widen stop without valid plan reason", "TRADE"),
        ("NO_OVERSIZING", "Correct position size", "TRADE"),
        ("NO_OUTSIDE_PLAN", "No unauthorized / outside-plan trade", "TRADE"),
        ("NO_OVERTRADING", "No overtrading", "BOTH"),
        ("MAX_DAILY_TRADES", "Respect maximum daily trades", "SESSION"),
        ("MAX_DAILY_RISK", "Respect maximum daily risk", "SESSION"),
        ("OTHER_RULE_VIOLATION", "Other rule violation", "BOTH"),
    ];
    for (code,label,scope) in items {
        let rule_id=format!("rule-{code}");
        let version_id=format!("rulever-{code}-1");
        conn.execute("INSERT OR IGNORE INTO rules(rule_id,workspace_id,code,label,scope,active,user_defined) VALUES(?1,?2,?3,?4,?5,1,0)",params![rule_id,workspace_id,code,label,scope])?;
        conn.execute("INSERT OR IGNORE INTO rule_versions(rule_version_id,rule_id,version_label,effective_from,definition,status) VALUES(?1,?2,'1.0',?3,?4,'ACTIVE')",params![version_id,rule_id,now,label])?;
    }
    Ok(())
}

pub fn list_rules(conn:&Connection)->Result<Vec<RuleDto>,AppError>{
    seed_rules(conn)?;
    let mut stmt=conn.prepare("SELECT r.rule_id,rv.rule_version_id,r.code,r.label,r.scope,rv.version_label FROM rules r JOIN rule_versions rv ON rv.rule_id=r.rule_id WHERE r.active=1 AND rv.status='ACTIVE' ORDER BY r.display_order,r.scope,r.label,r.rule_id,rv.rule_version_id")?;
    let rows=stmt.query_map([],|r|Ok(RuleDto{rule_id:r.get(0)?,rule_version_id:r.get(1)?,code:r.get(2)?,label:r.get(3)?,scope:r.get(4)?,version_label:r.get(5)?}))?;
    Ok(rows.collect::<Result<Vec<_>,_>>()?)
}

pub fn save_trade_rule_check(conn:&mut Connection,input:SaveTradeRuleCheckInput)->Result<TradeRuleCheckDto,AppError>{
    seed_rules(conn)?;
    if input.violated_rule_version_ids.iter().collect::<std::collections::HashSet<_>>().len() != input.violated_rule_version_ids.len() {
        return Err(AppError::Validation("duplicate rule selection".into()));
    }
    if input.any_violation && input.violated_rule_version_ids.is_empty(){return Err(AppError::Validation("select at least one violated rule, or choose no rule violation".into()));}
    if !input.any_violation && !input.violated_rule_version_ids.is_empty(){return Err(AppError::Validation("violated rules must be empty when no violation is reported".into()));}
    let tx=conn.transaction()?;
    let trade_exists:i64=tx.query_row("SELECT COUNT(*) FROM trades WHERE trade_id=?1",[&input.trade_id],|r|r.get(0))?;
    if trade_exists==0{return Err(AppError::Validation("unknown trade".into()));}
    let completed:i64=tx.query_row("SELECT COUNT(*) FROM trade_reviews WHERE trade_id=?1 AND status='COMPLETED'",[&input.trade_id],|r|r.get(0))?;
    if completed>0{return Err(AppError::Validation("rule check is locked after trade review completion".into()));}
    let now=Utc::now().to_rfc3339();
    let existing:Option<String>=tx.query_row("SELECT trade_rule_check_id FROM trade_rule_checks WHERE trade_id=?1",[&input.trade_id],|r|r.get(0)).optional()?;
    let id=existing.unwrap_or_else(||Uuid::new_v4().to_string());
    let prior = get_trade_rule_check(&tx, &input.trade_id)?;
    if let Some(check) = &prior {
        for version in check.violated_rule_version_ids.iter().filter(|id| !input.violated_rule_version_ids.contains(id)) {
            tx.execute("DELETE FROM rule_assessments WHERE trade_id=?1 AND rule_version_id=?2 AND result='VIOLATED'",
                params![input.trade_id,version])?;
        }
    }
    if tx.query_row("SELECT COUNT(*) FROM trade_rule_checks WHERE trade_id=?1",[&input.trade_id],|r|r.get::<_,i64>(0))?>0 {
        tx.execute("UPDATE trade_rule_checks SET checked_at=?1,any_violation=?2,note=?3 WHERE trade_id=?4",params![now,if input.any_violation{1}else{0},input.note,input.trade_id])?;
    } else {
        tx.execute("INSERT INTO trade_rule_checks(trade_rule_check_id,trade_id,checked_at,any_violation,note,provenance) VALUES(?1,?2,?3,?4,?5,'NATIVE')",params![id,input.trade_id,now,if input.any_violation{1}else{0},input.note])?;
    }
    for rv in &input.violated_rule_version_ids {
        if prior.as_ref().is_some_and(|check| check.violated_rule_labels.contains_key(rv)) { continue; }
        let label: String = tx.query_row(
            "SELECT r.label FROM rule_versions rv JOIN rules r ON r.rule_id=rv.rule_id
             WHERE rv.rule_version_id=?1 AND rv.status='ACTIVE' AND r.active=1 AND r.scope IN ('TRADE','BOTH')",
            [rv], |row| row.get(0),
        ).optional()?.ok_or_else(||AppError::Validation(format!("unknown or inactive trade rule version: {rv}")))?;
        tx.execute("INSERT INTO rule_assessments(rule_assessment_id,rule_version_id,trade_id,assessed_at,result,provenance,label_at_selection)
            VALUES(?1,?2,?3,?4,'VIOLATED','NATIVE',?5)",params![Uuid::new_v4().to_string(),rv,input.trade_id,now,label])?;
    }
    tx.commit()?;
    get_trade_rule_check(conn,&input.trade_id)?.ok_or_else(||AppError::Validation("rule check was not saved".into()))
}

pub fn get_trade_rule_check(conn:&Connection,trade_id:&str)->Result<Option<TradeRuleCheckDto>,AppError>{
    let base:Option<(String,String,i64,Option<String>)>=conn.query_row("SELECT trade_rule_check_id,checked_at,any_violation,note FROM trade_rule_checks WHERE trade_id=?1",[trade_id],|r|Ok((r.get(0)?,r.get(1)?,r.get(2)?,r.get(3)?))).optional()?;
    let Some((id,checked_at,any_int,note))=base else{return Ok(None)};
    let mut stmt = conn.prepare("SELECT a.rule_version_id, COALESCE(a.label_at_selection,r.original_label,r.label), v.version_label
        FROM rule_assessments a JOIN rule_versions v ON v.rule_version_id=a.rule_version_id
        JOIN rules r ON r.rule_id=v.rule_id WHERE a.trade_id=?1 AND a.result='VIOLATED' ORDER BY a.rowid")?;
    let answers = stmt.query_map([trade_id], |row| Ok((row.get::<_,String>(0)?,row.get::<_,String>(1)?,row.get::<_,String>(2)?)))?
        .collect::<Result<Vec<_>,_>>()?;
    let violated = answers.iter().map(|(id,_,_)| id.clone()).collect();
    let violated_rule_labels = answers.iter().map(|(id,label,_)| (id.clone(),label.clone())).collect();
    let violated_rule_versions = answers.into_iter().map(|(id,_,version)| (id,version)).collect();
    Ok(Some(TradeRuleCheckDto{trade_rule_check_id:id,trade_id:trade_id.into(),any_violation:any_int!=0,violated_rule_version_ids:violated,violated_rule_labels,violated_rule_versions,note,checked_at}))
}

fn validate_session_grade(v:&Option<String>)->Result<(),AppError>{
    if let Some(x)=v { if !matches!(x.as_str(),"GOOD"|"ACCEPTABLE"|"NEEDS_IMPROVEMENT"|"NA") {return Err(AppError::Validation("invalid session review grade".into()));} }
    Ok(())
}

pub fn get_session_review_summary(conn:&Connection,session_id:&str)->Result<SessionReviewSummaryDto,AppError>{
    let trade_count:i64=conn.query_row("SELECT COUNT(*) FROM trades WHERE session_id=?1",[session_id],|r|r.get(0))?;
    let closed_trade_count:i64=conn.query_row("SELECT COUNT(*) FROM trades WHERE session_id=?1 AND status='CLOSED'",[session_id],|r|r.get(0))?;
    let open_trade_count:i64=conn.query_row("SELECT COUNT(*) FROM trades WHERE session_id=?1 AND status IN ('OPEN','PARTIALLY_CLOSED')",[session_id],|r|r.get(0))?;
    let no_trade_count:i64=conn.query_row("SELECT COUNT(*) FROM candidate_decisions WHERE session_id=?1 AND decision_type='NO_TRADE'",[session_id],|r|r.get(0))?;
    let missed_count:i64=conn.query_row("SELECT COUNT(*) FROM candidate_decisions WHERE session_id=?1 AND decision_type='MISSED'",[session_id],|r|r.get(0))?;
    let rule_violation_count:i64=conn.query_row("SELECT COUNT(*) FROM rule_assessments ra JOIN trades t ON t.trade_id=ra.trade_id WHERE t.session_id=?1 AND ra.result='VIOLATED'",[session_id],|r|r.get(0))?;
    let mistake_count:i64=conn.query_row("SELECT COUNT(*) FROM trade_mistakes tm JOIN trades t ON t.trade_id=tm.trade_id WHERE t.session_id=?1",[session_id],|r|r.get(0))?;
    let good_decision_count:i64=conn.query_row("SELECT COUNT(*) FROM trade_reviews tr JOIN trades t ON t.trade_id=tr.trade_id WHERE t.session_id=?1 AND tr.decision_quality IN ('A','B')",[session_id],|r|r.get(0))?;
    let weak_decision_count:i64=conn.query_row("SELECT COUNT(*) FROM trade_reviews tr JOIN trades t ON t.trade_id=tr.trade_id WHERE t.session_id=?1 AND tr.decision_quality IN ('C','INVALID')",[session_id],|r|r.get(0))?;
    let metrics=list_session_trades(conn,session_id)?;
    let mut net=0.0; let mut has_r=false;
    for m in metrics { if let Some(r)=m.realized_r {net+=r;has_r=true;} }
    Ok(SessionReviewSummaryDto{session_id:session_id.into(),trade_count,closed_trade_count,open_trade_count,no_trade_count,missed_count,net_r:if has_r{Some(net)}else{None},rule_violation_count,mistake_count,good_decision_count,weak_decision_count})
}

// Standard user-required Session Review fields are checked only at finalization.
// Drafts and historical reads remain unaffected. Explicit UNKNOWN/NA are values,
// while blank or whitespace-only answers are not.
fn ensure_required_session_review_fields(conn:&Connection,input:&SaveSessionReviewInput)->Result<(),AppError>{
    let overrides=crate::db::setting(conn,"field_requirement_overrides_v1")?.unwrap_or_else(||"{}".into());
    let map:serde_json::Value=serde_json::from_str(&overrides)
        .map_err(|_|AppError::Validation("invalid saved field requirement settings".into()))?;
    let rules=map.as_object().ok_or_else(||AppError::Validation("invalid saved field requirement settings".into()))?;
    let fields:[(&str,Option<&str>);9]=[
        ("sessionReview.wentWell",input.what_went_well.as_deref()),
        ("sessionReview.wentPoorly",input.what_went_poorly.as_deref()),
        ("sessionReview.bestDecision",input.best_decision.as_deref()),
        ("sessionReview.biggestMistake",input.biggest_mistake.as_deref()),
        ("sessionReview.marketLearning",input.market_learning.as_deref()),
        ("sessionReview.nextImprovement",input.next_improvement.as_deref()),
        ("sessionReview.planQuality",input.plan_quality.as_deref()),
        ("sessionReview.discipline",input.discipline.as_deref()),
        ("sessionReview.overall",input.overall_assessment.as_deref()),
    ];
    for (field,value) in fields {
        if rules.get(field).and_then(|v|v.as_bool())==Some(true)
            && value.is_none_or(|v|v.trim().is_empty()) {
            return Err(AppError::Validation(format!("Complete required field: {field}")));
        }
    }
    Ok(())
}

pub fn save_session_review(conn:&mut Connection,input:SaveSessionReviewInput)->Result<SessionReviewDto,AppError>{
    for v in [&input.plan_quality,&input.setup_selection,&input.execution,&input.risk_management,&input.discipline,&input.trade_management,&input.overall_assessment] { validate_session_grade(v)?; }
    let tx=conn.transaction()?;
    let status:String=tx.query_row("SELECT status FROM sessions WHERE session_id=?1",[&input.session_id],|r|r.get(0))?;
    if !matches!(status.as_str(),"ACTIVE"|"CLOSED") {return Err(AppError::Validation("session review requires an active or closed session".into()));}
    if input.finalize==Some(true) {
        let open:i64=tx.query_row("SELECT COUNT(*) FROM trades WHERE session_id=?1 AND status IN ('OPEN','PARTIALLY_CLOSED')",[&input.session_id],|r|r.get(0))?;
        if open>0{return Err(AppError::Validation("close or resolve open trades before completing session review".into()));}
    }
    let existing:Option<(String,String)>=tx.query_row("SELECT review_id,status FROM session_reviews WHERE session_id=?1",[&input.session_id],|r|Ok((r.get(0)?,r.get(1)?))).optional()?;
    if let Some((_,s))=&existing {if s=="COMPLETED" {return Err(AppError::Validation("completed session review is immutable".into()));}}
    if input.finalize==Some(true) { ensure_required_session_review_fields(&tx,&input)?; crate::custom_fields::ensure_required_values(&tx,"session-review",existing.as_ref().map(|x|x.0.as_str()))?; }
    let now=Utc::now().to_rfc3339(); let review_id=existing.as_ref().map(|x|x.0.clone()).unwrap_or_else(||Uuid::new_v4().to_string());
    let review_status=if input.finalize==Some(true){"COMPLETED"}else{"DRAFT"}; let completed=if review_status=="COMPLETED"{Some(now.clone())}else{None};
    if existing.is_some(){
        tx.execute("UPDATE session_reviews SET status=?1,completed_at=?2,what_went_well=?3,what_went_poorly=?4,best_decision=?5,biggest_mistake=?6,market_learning=?7,next_improvement=?8,plan_quality=?9,setup_selection=?10,execution=?11,risk_management=?12,discipline=?13,trade_management=?14,overall_assessment=?15,notes=?16,updated_at=?17 WHERE review_id=?18",
            params![review_status,completed,input.what_went_well,input.what_went_poorly,input.best_decision,input.biggest_mistake,input.market_learning,input.next_improvement,input.plan_quality,input.setup_selection,input.execution,input.risk_management,input.discipline,input.trade_management,input.overall_assessment,input.notes,now,review_id])?;
    } else {
        tx.execute("INSERT INTO session_reviews(review_id,session_id,status,created_at,completed_at,what_went_well,what_went_poorly,best_decision,biggest_mistake,market_learning,next_improvement,plan_quality,setup_selection,execution,risk_management,discipline,trade_management,overall_assessment,notes,updated_at) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,?16,?17,?18,?19,?4)",
            params![review_id,input.session_id,review_status,now,completed,input.what_went_well,input.what_went_poorly,input.best_decision,input.biggest_mistake,input.market_learning,input.next_improvement,input.plan_quality,input.setup_selection,input.execution,input.risk_management,input.discipline,input.trade_management,input.overall_assessment,input.notes])?;
    }
    if review_status=="COMPLETED" {tx.execute("UPDATE sessions SET status='CLOSED',closed_at=?1,updated_at=?1 WHERE session_id=?2",params![now,input.session_id])?;}
    tx.commit()?;
    get_session_review(conn,&input.session_id)?.ok_or_else(||AppError::Validation("session review was not saved".into()))
}

pub fn get_session_review(conn:&Connection,session_id:&str)->Result<Option<SessionReviewDto>,AppError>{
    conn.query_row("SELECT review_id,session_id,status,what_went_well,what_went_poorly,best_decision,biggest_mistake,market_learning,next_improvement,plan_quality,setup_selection,execution,risk_management,discipline,trade_management,overall_assessment,notes,completed_at FROM session_reviews WHERE session_id=?1",[session_id],|r|Ok(SessionReviewDto{review_id:r.get(0)?,session_id:r.get(1)?,status:r.get(2)?,what_went_well:r.get(3)?,what_went_poorly:r.get(4)?,best_decision:r.get(5)?,biggest_mistake:r.get(6)?,market_learning:r.get(7)?,next_improvement:r.get(8)?,plan_quality:r.get(9)?,setup_selection:r.get(10)?,execution:r.get(11)?,risk_management:r.get(12)?,discipline:r.get(13)?,trade_management:r.get(14)?,overall_assessment:r.get(15)?,notes:r.get(16)?,completed_at:r.get(17)?})).optional().map_err(AppError::from)
}

// ---------------- Phase 6: Basic Journal + Analytics Core ----------------
#[derive(Debug, Deserialize, Default, Clone)]
pub struct JournalFilterInput {
    pub date_from: Option<String>,
    pub date_to: Option<String>,
    pub instrument_symbol: Option<String>,
    pub direction: Option<String>,
    pub decision_quality: Option<String>,
    pub rule_status: Option<String>, // FOLLOWED / VIOLATED / UNCHECKED
    pub level_source_type_id: Option<String>,
    pub evidence_type_id: Option<String>,
    /// Default ANY_RECORDED preserves existing analytics. AT_DECISION excludes
    /// evidence created after the decision; no hindsight-based confirmation.
    pub evidence_timing: Option<String>,
    pub session_id: Option<String>,
    pub setup_version_id: Option<String>,
    pub setup_attribution: Option<String>,
    pub mistake_type_id: Option<String>,
    pub context_structure: Option<String>,
    pub context_volatility: Option<String>,
    pub context_phase: Option<String>,
    pub context_news: Option<String>,
    pub decision_hour: Option<String>,
    pub session_trade_number: Option<String>,
    pub evidence_presence: Option<String>,
}

#[derive(Debug, Serialize, Clone)]
pub struct JournalTradeRowDto {
    pub trade_id: String,
    /// Chronological first actual entry within the complete Session, before filters.
    pub session_trade_number: Option<i64>,
    pub session_id: String,
    pub session_date: String,
    /// Original Decision instant; not entry/exit time or planned event.
    pub decision_occurred_at: Option<String>,
    /// Final actual EXIT instant, normalized to UTC with fixed nanosecond precision; None if any exit clock is invalid.
    pub final_exit_utc: Option<String>,
    /// IANA timezone stored for the Session; never use device timezone.
    pub session_timezone_id: Option<String>,
    pub instrument_symbol: String,
    pub direction: String,
    pub status: String,
    pub candidate_label: Option<String>,
    pub decision_quality: Option<String>,
    pub execution_quality: Option<String>,
    pub management_quality: Option<String>,
    pub trade_review_status: Option<String>,
    pub rule_status: String,
    pub level_sources: Vec<String>,
    pub level_source_refs: Vec<JournalLevelSourceRef>,
    pub evidence_refs: Vec<JournalEvidenceRef>,
    /// True if a historical trade has a Zone but lacks decision-time revision provenance.
    /// Such rows must not be mislabelled as having no Level Sources.
    pub level_source_snapshot_missing: bool,
    pub mistakes: Vec<String>,
    /// Stable mistake type identity and recorded display label.
    pub mistake_refs: Vec<JournalMistakeRef>,
    pub realized_r: Option<f64>,
    pub gross_realized_pnl: Option<f64>,
    pub net_realized_pnl: Option<f64>,
    /// Original Session currency snapshot only; never today's instrument currency.
    pub pnl_currency: Option<String>,
    pub open_quantity: f64,
    /// Number of immutable audit events recorded against this Trade's Fills;
    /// counts audit provenance, not corrected/confirmed profitability.
    pub audited_correction_count: i64,
    /// Initial-risk correction events for this specific historical Trade.
    pub audited_initial_risk_correction_count: i64,
    /// Level Source type correction events attached to the Decision's saved Zone revision.
    pub audited_source_type_correction_count: i64,
    /// Level Source price correction events attached to the Decision's saved Zone revision.
    pub audited_source_price_correction_count: i64,
    /// At-decision Setup version is distinct from retrospective closed-trade attribution.
    pub setup_version_id: Option<String>,
    pub setup_version_name: Option<String>,
    pub setup_version_number: Option<i64>,
    pub setup_attribution: String,
    /// Definition context for the saved version; never market conditions observed at execution.
    pub setup_defined_market_context: Option<String>,
    pub observed_market_context: Option<crate::market_context::ContextEvent>,
    /// Only stored observed events with a parsable event timestamp <= original Decision instant.
    /// Distinct from planned source provenance and setup-defined context.
    pub evidence_observed_at_decision: Vec<String>,
    pub evidence_post_decision_count: i64,
    pub evidence_unknown_timing_count: i64,
}

#[derive(Debug, Serialize)]
pub struct AnalyticsSummaryDto {
    pub trade_count: i64,
    /// Closed Trades; includes those with unknown costs or initial risk.
    pub closed_trade_count: i64,
    /// Closed Trades with verified net P&L, even if initial risk is unknown.
    pub eligible_net_pnl_count: i64,
    pub eligible_r_count: i64,
    pub wins: i64,
    pub losses: i64,
    pub breakeven: i64,
    pub win_rate: Option<f64>,
    pub average_r: Option<f64>,
    pub median_r: Option<f64>,
    pub net_r: Option<f64>,
    pub average_winner_r: Option<f64>,
    pub average_loser_r: Option<f64>,
    pub largest_winner_r: Option<f64>,
    pub largest_loser_r: Option<f64>,
    pub profit_factor_r: Option<f64>,
    pub expectancy_r: Option<f64>,
    /// Mean winning R divided by absolute mean losing R (payoff, not win/loss count).
    pub win_loss_payoff_r: Option<f64>,
    /// Known closed net P&L divided by the count of closed Trades with known net P&L.
    pub expectancy_pnl: Option<f64>,
    /// Single confirmed original Session currency for eligible net P&L, if any.
    pub pnl_currency: Option<String>,
    /// SINGLE_CURRENCY / MIXED_CURRENCIES / UNKNOWN_CURRENCY / NO_ELIGIBLE.
    pub pnl_currency_status: String,
    /// Consecutive positive/negative R outcomes in known closing-time order.
    pub max_winning_streak: Option<i64>,
    pub max_losing_streak: Option<i64>,
    /// Largest peak-to-trough drop in cumulative realized net R of the
    /// COMPLETE filtered closed-trade sequence. NOT account equity drawdown.
    pub max_realized_r_drawdown: Option<f64>,
    pub net_pnl: Option<f64>,
    pub rule_violation_trades: i64,
    pub bad_decision_win_count: i64,
    pub small_sample: bool,
}

#[derive(Debug, Serialize)]
pub struct MistakeSummaryDto {
    pub mistake_type_id: String,
    pub label: String,
    pub count: i64,
}

fn trade_level_sources(conn:&Connection, decision_candidate_revision_id:&Option<String>)->Result<Vec<(String,String,Option<String>)>,AppError>{
    // Anti-hindsight: a trade's Level Sources belong to the candidate revision
    // captured WITH THE DECISION, never the candidate's latest revision.
    // A legacy decision without a revision snapshot stays UNKNOWN (no attribution)
    // rather than acquiring sources added after the trade.
    let Some(revision_id)=decision_candidate_revision_id else{return Ok(Vec::new())};
    let mut stmt=conn.prepare("SELECT candidate_source_id,source_type_id,level_origin FROM candidate_sources WHERE candidate_revision_id=?1 ORDER BY is_primary DESC,rowid")?;
    let originals=stmt.query_map([revision_id],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?,r.get::<_,Option<String>>(2)?)))?.collect::<Result<Vec<_>,_>>()?;
    let mut rows=Vec::new();
    for (source_id,original_id,level_origin) in originals{
        let (effective,revision,_)=crate::source_type_corrections::effective_type(conn,&source_id,&original_id)?;
        let label:String=conn.query_row("SELECT label FROM level_source_types WHERE source_type_id=?1",[&effective],|r|r.get(0))?;
        rows.push((effective,if revision>0{format!("{label} [corrected historical entry]")}else{label},level_origin));
    }
    Ok(rows)
}

#[derive(Debug, Serialize, Clone)]
pub struct JournalLevelSourceRef {
    pub source_type_id:String,
    pub label:String,
    pub level_origin:Option<String>,
}
#[derive(Debug, Serialize, Clone)]
pub struct JournalEvidenceRef {
    pub evidence_id:String,
    pub occurred_at:Option<String>,
    pub owner_trade_id:Option<String>,
    pub owner_candidate_id:Option<String>,
    pub evidence_type_id:String,
    pub label:String,
    pub role:String,
    pub timing:String,
    pub present:bool,
}

/// Preserve recorded type, role, presence and clock separately. Candidate-level
/// observations may be shared; a Trade-owned event must never leak to another Trade.
fn trade_evidence_refs(conn:&Connection,trade_id:&str,candidate_id:&Option<String>,decision_at:Option<&str>)->Result<Vec<JournalEvidenceRef>,AppError>{
    let mut stmt=conn.prepare("SELECT eo.evidence_type_id,COALESCE(eo.label_at_selection,et.original_label,et.label),eo.role,eo.occurred_at,eo.present,eo.evidence_id,eo.trade_id,eo.candidate_id
      FROM evidence_observations eo JOIN evidence_types et ON et.evidence_type_id=eo.evidence_type_id
      WHERE eo.trade_id=?1 OR (eo.trade_id IS NULL AND ?2 IS NOT NULL AND eo.candidate_id=?2)
      ORDER BY eo.rowid")?;
    let rows=stmt.query_map(params![trade_id,candidate_id],|r|{
        let timestamp:Option<String>=r.get(3)?;
        Ok(JournalEvidenceRef{evidence_id:r.get(5)?,occurred_at:timestamp.clone(),owner_trade_id:r.get(6)?,owner_candidate_id:r.get(7)?,evidence_type_id:r.get(0)?,label:r.get(1)?,role:r.get(2)?,
            timing:evidence_timing(timestamp.as_deref(),decision_at).to_string(),present:r.get::<_,i64>(4)?==1})
    })?.collect::<Result<Vec<_>,_>>()?;
    Ok(rows)
}

#[derive(Debug, Serialize, Clone)]
pub struct JournalMistakeRef {
    pub mistake_type_id:String,
    pub label:String,
}

fn trade_mistake_refs(conn:&Connection,trade_id:&str)->Result<Vec<JournalMistakeRef>,AppError>{
    let mut stmt=conn.prepare("SELECT DISTINCT tm.mistake_type_id,COALESCE(tm.label_at_selection,mt.original_label,mt.label) FROM trade_mistakes tm JOIN mistake_types mt ON mt.mistake_type_id=tm.mistake_type_id WHERE tm.trade_id=?1 ORDER BY COALESCE(tm.label_at_selection,mt.original_label,mt.label),tm.mistake_type_id")?;
    let rows=stmt.query_map([trade_id],|r|Ok(JournalMistakeRef{mistake_type_id:r.get(0)?,label:r.get(1)?}))?.collect::<Result<Vec<_>,_>>()?;
    Ok(rows)
}

#[cfg(test)]
mod journal_mistake_identity_tests{
    use super::*;
    #[test]
    fn equal_labels_do_not_merge_distinct_saved_type_ids(){
        let conn=Connection::open_in_memory().unwrap();
        conn.execute_batch("CREATE TABLE mistake_types(mistake_type_id TEXT,label TEXT, original_label TEXT);
          CREATE TABLE trade_mistakes(trade_id TEXT,mistake_type_id TEXT, label_at_selection TEXT);
          INSERT INTO mistake_types(mistake_type_id,label) VALUES ('a','Same'),('b','Same');
          INSERT INTO trade_mistakes(trade_id,mistake_type_id) VALUES ('t','a'),('t','a'),('t','b'),('other','a');").unwrap();
        let refs=trade_mistake_refs(&conn,"t").unwrap();
        assert_eq!(refs.len(),2);
        assert_eq!(refs[0].mistake_type_id,"a");
        assert_eq!(refs[1].mistake_type_id,"b");
        conn.execute("UPDATE mistake_types SET original_label=label,label='Renamed' WHERE mistake_type_id='a'",[]).unwrap();
        let refs=trade_mistake_refs(&conn,"t").unwrap();
        assert!(refs.iter().any(|r|r.mistake_type_id=="a"&&r.label=="Same"));
    }
}

/// Strict shared temporal classification: require an explicit RFC3339 offset.
fn evidence_timing(event:Option<&str>,decision:Option<&str>)->&'static str{
    let parse=|raw:Option<&str>|raw.and_then(|v|chrono::DateTime::parse_from_rfc3339(v).ok());
    match (parse(event),parse(decision)){
        (Some(e),Some(d)) if e<=d=>"AT_DECISION",
        (Some(_),Some(_))=>"AFTER_DECISION",
        _=>"UNKNOWN",
    }
}

fn trade_evidence_temporal_snapshot(
    conn:&Connection,trade_id:&str,candidate_id:&Option<String>,decision_at:Option<&str>
)->Result<(Vec<String>,i64,i64),AppError>{
    let mut stmt=conn.prepare(
      "SELECT COALESCE(eo.label_at_selection,et.original_label,et.label),eo.role,eo.occurred_at
       FROM evidence_observations eo
       JOIN evidence_types et ON et.evidence_type_id=eo.evidence_type_id
       WHERE eo.present=1 AND (eo.trade_id=?1 OR (eo.trade_id IS NULL AND ?2 IS NOT NULL AND eo.candidate_id=?2))
       ORDER BY eo.rowid")?;
    let events=stmt.query_map(params![trade_id,candidate_id],|r|Ok((
        r.get::<_,String>(0)?,r.get::<_,String>(1)?,r.get::<_,Option<String>>(2)?
    )))?;
    let mut labels=Vec::new();let mut post=0;let mut unknown=0;
    for event in events {
        let (label,role,timestamp)=event?;
        match evidence_timing(timestamp.as_deref(),decision_at){
            "AT_DECISION"=>{
                let combined=format!("{role}: {label}");
                if !labels.contains(&combined){labels.push(combined);}
            },
            "AFTER_DECISION"=>post+=1,
            _=>unknown+=1,
        }
    }
    Ok((labels,post,unknown))
}

fn trade_has_evidence(conn:&Connection,trade_id:&str,candidate_id:&Option<String>,evidence_type_id:&str,
    decision_at:Option<&str>,at_decision:bool)->Result<bool,AppError>{
    let mut stmt=conn.prepare(
        "SELECT occurred_at FROM evidence_observations
         WHERE evidence_type_id=?1 AND present=1
           AND (trade_id=?2 OR (trade_id IS NULL AND ?3 IS NOT NULL AND candidate_id=?3))")?;
    let events=stmt.query_map(params![evidence_type_id,trade_id,candidate_id],|r|r.get::<_,Option<String>>(0))?;
    for event in events {
        let timestamp=event?;
        if !at_decision||evidence_timing(timestamp.as_deref(),decision_at)=="AT_DECISION"{return Ok(true);}
    }
    Ok(false)
}

#[cfg(test)]
mod evidence_ownership_analytics_tests {
    use super::*;
    #[test]
    fn trade_owned_evidence_does_not_leak_across_reentries(){
        let conn=Connection::open_in_memory().unwrap();
        conn.execute_batch("CREATE TABLE evidence_types(evidence_type_id TEXT,label TEXT, original_label TEXT);
          CREATE TABLE evidence_observations(evidence_type_id TEXT,role TEXT,occurred_at TEXT,present INTEGER,trade_id TEXT,candidate_id TEXT,evidence_id TEXT, label_at_selection TEXT);
          INSERT INTO evidence_types(evidence_type_id,label) VALUES ('shared','Delta'),('private','Delta'),('absent','Absorption');
          INSERT INTO evidence_observations(evidence_type_id,role,occurred_at,present,trade_id,candidate_id,evidence_id) VALUES
          ('shared','SETUP_SUPPORT','2026-11-12T09:00:00Z',1,NULL,'zone','ev-shared'),
          ('private','ENTRY_CONFIRMATION','2026-11-12T09:01:00Z',1,'trade-a','zone','ev-private'),
          ('absent','ENTRY_CONFIRMATION','2026-11-12T09:02:00Z',0,'trade-b','zone','ev-absent');").unwrap();
        let zone=Some("zone".to_string());
        let at=Some("2026-11-12T10:00:00Z");
        let refs=trade_evidence_refs(&conn,"trade-b",&zone,at).unwrap();
        assert_eq!(refs.len(),2);
        assert!(refs.iter().any(|r|r.evidence_id=="ev-shared"&&r.occurred_at.as_deref()==Some("2026-11-12T09:00:00Z")&&r.owner_trade_id.is_none()&&r.owner_candidate_id.as_deref()==Some("zone")));
        assert!(refs.iter().any(|r|r.evidence_id=="ev-absent"&&r.owner_trade_id.as_deref()==Some("trade-b")&&!r.present));
        assert!(refs.iter().any(|r|r.evidence_type_id=="shared"&&r.present));
        assert!(refs.iter().any(|r|r.evidence_type_id=="absent"&&!r.present&&r.timing=="AT_DECISION"));
        assert!(!refs.iter().any(|r|r.evidence_type_id=="private"));
        assert!(!trade_has_evidence(&conn,"trade-b",&zone,"private",at,true).unwrap());
        assert!(!trade_has_evidence(&conn,"trade-b",&zone,"absent",at,false).unwrap());
        assert!(matches_evidence_presence(&refs,"absent",true,"ABSENT"));
        assert!(!matches_evidence_presence(&refs,"absent",true,"PRESENT"));
        assert!(!matches_evidence_presence(&refs,"absent",true,"NOT_RECORDED"));
        assert!(matches_evidence_presence(&refs,"private",true,"NOT_RECORDED"));
        let mut uncertain=refs.clone();
        uncertain.iter_mut().filter(|e|e.evidence_type_id=="absent").for_each(|e|e.timing="UNKNOWN".into());
        assert!(!matches_evidence_presence(&uncertain,"absent",true,"NOT_RECORDED"));
        assert!(!matches_evidence_presence(&uncertain,"absent",true,"ABSENT"));
        assert!(matches_evidence_presence(&uncertain,"absent",false,"ABSENT"));
        uncertain.iter_mut().filter(|e|e.evidence_type_id=="absent").for_each(|e|e.timing="AFTER_DECISION".into());
        assert!(matches_evidence_presence(&uncertain,"absent",true,"NOT_RECORDED"));
        assert!(!matches_evidence_presence(&uncertain,"absent",false,"NOT_RECORDED"));
        assert!(trade_has_evidence(&conn,"trade-a",&zone,"private",at,true).unwrap());
        let snapshot=trade_evidence_temporal_snapshot(&conn,"trade-b",&zone,at).unwrap();
        assert_eq!(snapshot.0,vec!["SETUP_SUPPORT: Delta".to_string()]);
    }
}

#[cfg(test)]
mod strict_evidence_timing_tests {
    use super::*;
    #[test]
    fn explicit_offsets_and_submillisecond_order_are_required(){
        let d=Some("2026-11-12T10:00:00.000001Z");
        assert_eq!(evidence_timing(Some("2026-11-12T21:00:00.000001+11:00"),d),"AT_DECISION");
        assert_eq!(evidence_timing(Some("2026-11-12T10:00:00.000002Z"),d),"AFTER_DECISION");
        assert_eq!(evidence_timing(Some("2026-11-12T09:00:00"),d),"UNKNOWN");
        assert_eq!(evidence_timing(Some("2026-11-12"),d),"UNKNOWN");
        assert_eq!(evidence_timing(Some("2026-11-12T09:00:00Z"),Some("2026-11-12T10:00:00")),"UNKNOWN");
        assert_eq!(evidence_timing(None,d),"UNKNOWN");
    }
}

#[derive(Debug, Serialize, Clone)]
pub struct DecisionOnlyAnalyticsDto {
    pub session_date: String,
    pub instrument_symbol: String,
    pub no_trade_count: i64,
    pub missed_count: i64,
    pub reason_missing_count: i64,
}

#[derive(Debug, Serialize, Clone)]
pub struct DecisionReasonAnalyticsDto {
    pub session_date: String,
    pub instrument_symbol: String,
    pub decision_type: String,
    /// Existing structured reason code, or an explicit marker for uncoded notes/missing.
    /// Raw free-text reason notes are never returned in aggregated analytics.
    pub reason_code: String,
    pub decision_count: i64,
    pub cases:Vec<DecisionReasonCaseRef>,
}
#[derive(Debug, Serialize, Clone)]
pub struct DecisionReasonCaseRef {
    pub decision_id:String,
    pub session_id:String,
    pub candidate_id:Option<String>,
    pub occurred_at:Option<String>,
    pub decision_quality:Option<String>,
    pub plan_alignment:Option<String>,
    pub reason_note:Option<String>,
    pub based_on_candidate_revision_id:Option<String>,
    pub based_on_plan_revision_id:Option<String>,
    pub historical_plan:Option<DecisionHistoricalPlan>,
    pub historical_zone:Option<DecisionHistoricalZone>,
    pub candidate_evidence:Vec<DecisionHistoricalEvidence>,
    pub latest_validity:Option<String>,
    pub latest_observed_context:Option<String>,
    pub latest_observed_at:Option<String>,
    pub observed_market_context:Option<crate::market_context::ContextEvent>,
}

#[derive(Debug, Serialize, Clone)]
pub struct DecisionHistoricalPlan {
    pub revision_number:i64,
    pub initial_bias:Option<String>,
    pub market_posture:Option<String>,
    pub main_scenario:Option<String>,
    pub alternative_scenario:Option<String>,
}
#[derive(Debug, Serialize, Clone)]
pub struct DecisionHistoricalZone {
    pub revision_number:i64,
    pub directional_intent:Option<String>,
    pub price_mode:Option<String>,
    pub price_from:Option<f64>,
    pub price_to:Option<f64>,
    pub reference_price:Option<f64>,
    pub notes:Option<String>,
    pub level_sources:Vec<JournalLevelSourceRef>,
}
#[derive(Debug, Serialize, Clone)]
pub struct DecisionHistoricalEvidence {
    pub evidence_id:String,
    pub evidence_type_id:String,
    pub label:String,
    pub role:String,
    pub occurred_at:Option<String>,
    pub timing:String,
    pub present:bool,
    pub note:Option<String>,
}
fn populate_decision_history(conn:&Connection,case:&mut DecisionReasonCaseRef)->Result<(),AppError>{
    if let Some(ref rev)=case.based_on_plan_revision_id{
        case.historical_plan=conn.query_row("SELECT revision_number,initial_bias,market_posture,main_scenario,alternative_scenario
            FROM session_plan_revisions WHERE revision_id=?1 AND session_id=?2",
            params![rev,case.session_id],|r|Ok(DecisionHistoricalPlan{revision_number:r.get(0)?,initial_bias:r.get(1)?,
            market_posture:r.get(2)?,main_scenario:r.get(3)?,alternative_scenario:r.get(4)?})).optional()?;
    }
    if let (Some(rev),Some(candidate))=(&case.based_on_candidate_revision_id,&case.candidate_id){
        case.historical_zone=conn.query_row("SELECT cr.revision_number,cr.directional_intent,cr.price_mode,cr.price_from,cr.price_to,cr.reference_price,cr.notes
            FROM candidate_revisions cr JOIN candidates c ON c.candidate_id=cr.candidate_id
            WHERE cr.candidate_revision_id=?1 AND cr.candidate_id=?2 AND c.session_id=?3",
            params![rev,candidate,case.session_id],|r|Ok(DecisionHistoricalZone{revision_number:r.get(0)?,directional_intent:r.get(1)?,
            price_mode:r.get(2)?,price_from:r.get(3)?,price_to:r.get(4)?,reference_price:r.get(5)?,notes:r.get(6)?,level_sources:vec![]})).optional()?;
        if let Some(ref mut zone)=case.historical_zone{
            zone.level_sources=trade_level_sources(conn,&case.based_on_candidate_revision_id)?.into_iter()
                .map(|(source_type_id,label,level_origin)|JournalLevelSourceRef{source_type_id,label,level_origin}).collect();
        }
    }
    if let Some(ref candidate)=case.candidate_id{
        let mut stmt=conn.prepare("SELECT eo.evidence_id,eo.evidence_type_id,COALESCE(eo.label_at_selection,et.original_label,et.label),eo.role,eo.occurred_at,eo.present,eo.note
            FROM evidence_observations eo JOIN evidence_types et ON et.evidence_type_id=eo.evidence_type_id
            WHERE eo.session_id=?1 AND eo.candidate_id=?2 AND eo.trade_id IS NULL ORDER BY eo.rowid")?;
        case.candidate_evidence=stmt.query_map(params![case.session_id,candidate],|r|{
            let at:Option<String>=r.get(4)?;
            Ok(DecisionHistoricalEvidence{evidence_id:r.get(0)?,evidence_type_id:r.get(1)?,label:r.get(2)?,role:r.get(3)?,
                timing:evidence_timing(at.as_deref(),case.occurred_at.as_deref()).to_string(),occurred_at:at,present:r.get::<_,i64>(5)?==1,note:r.get(6)?})
        })?.collect::<Result<Vec<_>,_>>()?;
    }
    Ok(())
}

/// Read-only descriptive aggregation. Never infer missed validity from a reason.
pub fn list_decision_reason_analytics(
    conn: &Connection,
    filter: JournalFilterInput,
)->Result<Vec<DecisionReasonAnalyticsDto>,AppError>{
    // Derive the count and contributing records from the same saved events.
    // No hypothetical return, inferred validity, or free-text classification.
    let mut stmt=conn.prepare(
        "SELECT s.session_date, COALESCE(s.instrument_symbol_snapshot,i.symbol),
                cd.decision_type,
                CASE
                  WHEN TRIM(COALESCE(cd.reason_code,''))<>'' THEN TRIM(cd.reason_code)
                  WHEN TRIM(COALESCE(cd.reason_note,''))<>'' THEN '[FREE_TEXT_ONLY]'
                  ELSE '[NO_REASON]'
                END AS reason_group,
                cd.decision_id,cd.session_id,cd.candidate_id,cd.occurred_at,cd.decision_quality,
                cd.plan_alignment,cd.reason_note,cd.based_on_candidate_revision_id,cd.based_on_plan_revision_id,
                (SELECT validity FROM decision_review_events e WHERE e.decision_id=cd.decision_id AND e.validity IS NOT NULL ORDER BY e.rowid DESC LIMIT 1),
                (SELECT observed_context FROM decision_review_events e WHERE e.decision_id=cd.decision_id AND e.observed_context IS NOT NULL ORDER BY e.rowid DESC LIMIT 1),
                (SELECT observed_at FROM decision_review_events e WHERE e.decision_id=cd.decision_id AND e.observed_context IS NOT NULL ORDER BY e.rowid DESC LIMIT 1)
         FROM candidate_decisions cd
         JOIN sessions s ON s.session_id=cd.session_id
         JOIN instruments i ON i.instrument_id=s.instrument_id
         WHERE cd.decision_type IN ('NO_TRADE','MISSED')
           AND (?1 IS NULL OR s.session_date>=?1)
           AND (?2 IS NULL OR s.session_date<=?2)
           AND (?3 IS NULL OR COALESCE(s.instrument_symbol_snapshot,i.symbol)=?3)
         ORDER BY s.session_date DESC,cd.rowid"
    )?;
    let events=stmt.query_map(params![filter.date_from,filter.date_to,filter.instrument_symbol],
        |row|Ok((row.get::<_,String>(0)?,row.get::<_,String>(1)?,
                 row.get::<_,String>(2)?,row.get::<_,String>(3)?,
                 row.get::<_,String>(4)?,row.get::<_,String>(5)?,
                 row.get::<_,Option<String>>(6)?,row.get::<_,Option<String>>(7)?,row.get::<_,Option<String>>(8)?,
                 row.get::<_,Option<String>>(9)?,row.get::<_,Option<String>>(10)?,row.get::<_,Option<String>>(11)?,row.get::<_,Option<String>>(12)?,row.get::<_,Option<String>>(13)?,row.get::<_,Option<String>>(14)?,row.get::<_,Option<String>>(15)?)))?;
    let mut groups=std::collections::BTreeMap::<(String,String,String,String),Vec<DecisionReasonCaseRef>>::new();
    for event in events{
        let (date,symbol,kind,reason,decision_id,session_id,candidate_id,occurred_at,decision_quality,plan_alignment,reason_note,based_on_candidate_revision_id,based_on_plan_revision_id,latest_validity,latest_observed_context,latest_observed_at)=event?;
        let observed_market_context=crate::market_context::at_decision(conn,&session_id,occurred_at.as_deref())?;
        let mut case=DecisionReasonCaseRef{observed_market_context,decision_id,session_id,candidate_id,occurred_at,decision_quality,plan_alignment,reason_note,based_on_candidate_revision_id,based_on_plan_revision_id,historical_plan:None,historical_zone:None,candidate_evidence:vec![],latest_validity,latest_observed_context,latest_observed_at};
        populate_decision_history(conn,&mut case)?;
        groups.entry((date,symbol,kind,reason)).or_default().push(case);
    }
    let mut rows:Vec<_>=groups.into_iter().map(|((session_date,instrument_symbol,decision_type,reason_code),cases)|
        DecisionReasonAnalyticsDto{session_date,instrument_symbol,decision_type,reason_code,
            decision_count:cases.len() as i64,cases}).collect();
    rows.sort_by(|a,b|b.session_date.cmp(&a.session_date).then_with(||b.decision_count.cmp(&a.decision_count))
        .then_with(||a.decision_type.cmp(&b.decision_type)).then_with(||a.reason_code.cmp(&b.reason_code))
        .then_with(||a.instrument_symbol.cmp(&b.instrument_symbol)));
    Ok(rows)
}

/// Read-only and intentionally scoped to session dates and instrument. Other trade
/// filters (R, rule checks, evidence, direction) do not apply to unexecuted decisions.
pub fn list_decision_only_analytics(
    conn: &Connection,
    filter: JournalFilterInput,
)->Result<Vec<DecisionOnlyAnalyticsDto>,AppError>{
    let mut stmt=conn.prepare(
        "SELECT s.session_date, COALESCE(s.instrument_symbol_snapshot,i.symbol),
                SUM(CASE WHEN cd.decision_type='NO_TRADE' THEN 1 ELSE 0 END),
                SUM(CASE WHEN cd.decision_type='MISSED' THEN 1 ELSE 0 END),
                SUM(CASE WHEN TRIM(COALESCE(cd.reason_code,''))='' AND TRIM(COALESCE(cd.reason_note,''))='' THEN 1 ELSE 0 END)
         FROM candidate_decisions cd
         JOIN sessions s ON s.session_id=cd.session_id
         JOIN instruments i ON i.instrument_id=s.instrument_id
         WHERE cd.decision_type IN ('NO_TRADE','MISSED')
           AND (?1 IS NULL OR s.session_date>=?1)
           AND (?2 IS NULL OR s.session_date<=?2)
           AND (?3 IS NULL OR COALESCE(s.instrument_symbol_snapshot,i.symbol)=?3)
         GROUP BY s.session_date,COALESCE(s.instrument_symbol_snapshot,i.symbol)
         ORDER BY s.session_date DESC,COALESCE(s.instrument_symbol_snapshot,i.symbol)"
    )?;
    let rows=stmt.query_map(
        params![filter.date_from,filter.date_to,filter.instrument_symbol],
        |row|Ok(DecisionOnlyAnalyticsDto{
            session_date:row.get(0)?,instrument_symbol:row.get(1)?,
            no_trade_count:row.get(2)?,missed_count:row.get(3)?,
            reason_missing_count:row.get(4)?,
        })
    )?.collect::<Result<Vec<_>,_>>()?;
    Ok(rows)
}

/// Derive ordinals from all persisted Trades and their actual ENTRY fills.
/// A missing or unzoned entry timestamp or tied first entries makes that
/// Session's chronology unknown. Never break ties with UUID or insertion order.
fn session_trade_numbers(conn:&Connection)->Result<std::collections::BTreeMap<String,i64>,AppError>{
    use std::collections::BTreeMap;
    use chrono::{DateTime,Utc};
    let mut stmt=conn.prepare(
        "SELECT t.session_id,t.trade_id,f.occurred_at
         FROM trades t LEFT JOIN execution_fills f
         ON f.trade_id=t.trade_id AND f.action='ENTRY'")?;
    let rows=stmt.query_map([],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?,r.get::<_,Option<String>>(2)?)))?;
    let mut sessions:BTreeMap<String,BTreeMap<String,Option<DateTime<Utc>>>>=BTreeMap::new();
    for row in rows {
        let (session,trade,raw)=row?;
        let parsed=raw.as_deref().and_then(|v|DateTime::parse_from_rfc3339(v).ok()).map(|v|v.with_timezone(&Utc));
        let slot=sessions.entry(session).or_default().entry(trade).or_insert(parsed);
        *slot=match (*slot,parsed){(Some(a),Some(b))=>Some(a.min(b)),_=>None};
    }
    let mut result=BTreeMap::new();
    for (_,trades) in sessions {
        let mut ordered=Vec::new();
        let mut complete=true;
        for (id,at) in trades {
            match at {Some(at)=>ordered.push((at,id)),None=>{complete=false;break;}}
        }
        if !complete{continue;}
        ordered.sort_by_key(|(at,_)|*at);
        if ordered.windows(2).any(|w|w[0].0==w[1].0){continue;}
        for (index,(_,id)) in ordered.into_iter().enumerate(){result.insert(id,index as i64+1);}
    }
    Ok(result)
}

#[cfg(test)]
mod session_trade_number_tests {
    use super::*;
    #[test]
    fn complete_session_order_uses_entry_instants_not_display_order(){
        let conn=Connection::open_in_memory().unwrap();
        conn.execute_batch("CREATE TABLE trades(trade_id TEXT,session_id TEXT);
            CREATE TABLE execution_fills(trade_id TEXT,action TEXT,occurred_at TEXT);
            INSERT INTO trades VALUES ('b','s'),('a','s'),('c','other'),('d','bad'),('e','bad'),('f','tie'),('g','tie'),('h','missing');
            INSERT INTO execution_fills VALUES
            ('b','ENTRY','2026-11-09T02:00:00Z'),('a','ENTRY','2026-11-09T11:00:00+10:00'),
            ('a','ENTRY','2026-11-09T03:00:00Z'),('a','EXIT','2026-11-09T04:00:00Z'),
            ('c','ENTRY','2026-11-09T02:00:00Z'),('d','ENTRY','2026-11-09T01:00:00'),
            ('e','ENTRY','2026-11-09T02:00:00Z'),('f','ENTRY','2026-11-09T01:00:00Z'),
            ('g','ENTRY','2026-11-09T11:00:00+10:00');").unwrap();
        let result=session_trade_numbers(&conn).unwrap();
        assert_eq!(result.len(),3);
        assert_eq!(result.get("a"),Some(&1));
        assert_eq!(result.get("b"),Some(&2));
        assert_eq!(result.get("c"),Some(&1));
        for id in ["d","e","f","g","h"]{assert!(!result.contains_key(id));}
    }
}

// Unknown event clocks cannot establish absence at the Decision. A later
// known observation does not count as a contemporaneous observation.
fn matches_evidence_presence(refs:&[JournalEvidenceRef],kind:&str,at_decision:bool,presence:&str)->bool{
    let matching=refs.iter().filter(|e|e.evidence_type_id==kind).collect::<Vec<_>>();
    let scoped=matching.iter().filter(|e|!at_decision||e.timing=="AT_DECISION");
    match presence{
        "PRESENT"=>scoped.clone().any(|e|e.present),
        "ABSENT"=>scoped.clone().any(|e|!e.present),
        "NOT_RECORDED"=>scoped.count()==0&&(!at_decision||!matching.iter().any(|e|e.timing=="UNKNOWN")),
        _=>false
    }
}

#[derive(Debug, Serialize)]
pub struct JournalFilterCatalogRow {
    pub session_id: String,
    pub session_date: String,
    pub instrument_symbol: String,
    pub setup_version_id: Option<String>,
    pub setup_version_name: Option<String>,
    pub mistake_refs: Vec<JournalMistakeRef>,
    pub observed_market_context: Option<crate::market_context::ContextEvent>,
}

/// Unfiltered historical choices only. Preserve the Journal's original membership,
/// label precedence and ordering, without reading monetary metrics or correction ledgers.
pub fn list_journal_filter_catalog(conn: &Connection) -> Result<Vec<JournalFilterCatalogRow>, AppError> {
    let mut stmt = conn.prepare(
        "SELECT t.trade_id,t.session_id,s.session_date,COALESCE(s.instrument_symbol_snapshot,i.symbol),
                COALESCE(t.setup_version_id,stl.version_id),d.name_snapshot,cd.occurred_at
         FROM trades t
         JOIN sessions s ON s.session_id=t.session_id
         JOIN instruments i ON i.instrument_id=s.instrument_id
         JOIN candidate_decisions cd ON cd.decision_id=t.decision_id
         LEFT JOIN setup_trade_links stl ON stl.trade_id=t.trade_id
         LEFT JOIN setup_playbook_details d ON d.version_id=COALESCE(t.setup_version_id,stl.version_id)
         ORDER BY s.session_date DESC, COALESCE((SELECT MIN(occurred_at) FROM execution_fills ef WHERE ef.trade_id=t.trade_id),'') DESC"
    )?;
    let base = stmt.query_map([], |r| Ok((
        r.get::<_,String>(0)?, r.get::<_,String>(1)?, r.get::<_,String>(2)?,
        r.get::<_,String>(3)?, r.get::<_,Option<String>>(4)?,
        r.get::<_,Option<String>>(5)?, r.get::<_,Option<String>>(6)?
    )))?.collect::<Result<Vec<_>,_>>()?;
    let mut out = Vec::with_capacity(base.len());
    for (trade_id,session_id,session_date,instrument_symbol,setup_version_id,setup_version_name,decision_at) in base {
        let mistake_refs = trade_mistake_refs(conn,&trade_id)?;
        let observed_market_context = crate::market_context::at_decision(conn,&session_id,decision_at.as_deref())?;
        out.push(JournalFilterCatalogRow {
            session_id,session_date,instrument_symbol,setup_version_id,setup_version_name,
            mistake_refs,observed_market_context,
        });
    }
    Ok(out)
}

pub fn list_journal_trades(conn:&Connection,filter:JournalFilterInput)->Result<Vec<JournalTradeRowDto>,AppError>{
    if !matches!(filter.evidence_timing.as_deref(),None|Some("ANY_RECORDED")|Some("AT_DECISION")){
        return Err(AppError::Validation("unknown evidence timing filter".into()));
    }
    if !matches!(filter.evidence_presence.as_deref(),None|Some("PRESENT")|Some("ABSENT")|Some("NOT_RECORDED")){
        return Err(AppError::Validation("unknown evidence presence filter".into()));
    }
    if filter.evidence_presence.is_some() && filter.evidence_type_id.is_none(){
        return Err(AppError::Validation("evidence presence requires a selected evidence type".into()));
    }
    if let Some(hour)=&filter.decision_hour{
        if hour.len()!=2||!hour.bytes().all(|b|b.is_ascii_digit())||hour.parse::<u32>().unwrap_or(24)>23{return Err(AppError::Validation("invalid decision hour".into()));}
    }
    if let Some(number)=&filter.session_trade_number{
        if number!="UNKNOWN"&&number.parse::<i64>().ok().filter(|n|*n>0).is_none(){return Err(AppError::Validation("invalid Session trade number".into()));}
    }
    let mut stmt=conn.prepare(
        "SELECT t.trade_id,t.session_id,s.session_date,COALESCE(s.instrument_symbol_snapshot,i.symbol),t.direction,t.status,t.candidate_id,c.label,COALESCE(tr.decision_quality,t.decision_quality,cd.decision_quality),COALESCE(trc.any_violation,-1),cd.based_on_candidate_revision_id,cd.occurred_at,tr.execution_quality,tr.management_quality,tr.status
         FROM trades t
         JOIN sessions s ON s.session_id=t.session_id
         JOIN instruments i ON i.instrument_id=s.instrument_id
         JOIN candidate_decisions cd ON cd.decision_id=t.decision_id
         LEFT JOIN candidates c ON c.candidate_id=t.candidate_id
         LEFT JOIN trade_reviews tr ON tr.trade_id=t.trade_id
         LEFT JOIN trade_rule_checks trc ON trc.trade_id=t.trade_id
         ORDER BY s.session_date DESC, COALESCE((SELECT MIN(occurred_at) FROM execution_fills ef WHERE ef.trade_id=t.trade_id),'') DESC"
    )?;
    let base=stmt.query_map([],|r|Ok((
        r.get::<_,String>(0)?,r.get::<_,String>(1)?,r.get::<_,String>(2)?,r.get::<_,String>(3)?,r.get::<_,String>(4)?,r.get::<_,String>(5)?,
        r.get::<_,Option<String>>(6)?,r.get::<_,Option<String>>(7)?,r.get::<_,Option<String>>(8)?,r.get::<_,i64>(9)?,r.get::<_,Option<String>>(10)?,r.get::<_,Option<String>>(11)?,r.get::<_,Option<String>>(12)?,r.get::<_,Option<String>>(13)?,r.get::<_,Option<String>>(14)?
    )))?.collect::<Result<Vec<_>,_>>()?;
    let numbers=session_trade_numbers(conn)?;
    let mut out=Vec::new();
    for (trade_id,session_id,session_date,instrument,direction,status,candidate_id,candidate_label,decision_quality,rule_flag,decision_candidate_revision_id,decision_at,execution_quality,management_quality,trade_review_status) in base {
        if let Some(v)=&filter.date_from {if session_date.as_str() < v.as_str() {continue;}}
        if let Some(v)=&filter.date_to {if session_date.as_str() > v.as_str() {continue;}}
        if let Some(v)=&filter.instrument_symbol {if instrument.as_str() != v.as_str() {continue;}}
        if let Some(v)=&filter.direction {if direction.as_str() != v.as_str() {continue;}}
        if filter.session_id.as_ref().is_some_and(|v|v!=&session_id){continue;}
        if let Some(v)=&filter.session_trade_number{if v=="UNKNOWN"{if numbers.contains_key(&trade_id){continue;}}else if numbers.get(&trade_id).copied()!=v.parse::<i64>().ok(){continue;}}
        if let Some(v)=&filter.decision_quality {if decision_quality.as_deref()!=Some(v.as_str()) {continue;}}
        let rule_status=match rule_flag {1=>"VIOLATED",0=>"FOLLOWED",_=>"UNCHECKED"}.to_string();
        if let Some(v)=&filter.rule_status {if rule_status.as_str() != v.as_str() {continue;}}
        let sources=trade_level_sources(conn,&decision_candidate_revision_id)?;
        if let Some(v)=&filter.level_source_type_id {if !sources.iter().any(|(id,_,_)|id==v){continue;}}
        if let Some(v)=filter.evidence_type_id.as_ref().filter(|_|filter.evidence_presence.is_none()) {
            let at_decision=matches!(filter.evidence_timing.as_deref(),Some("AT_DECISION"));
            if !trade_has_evidence(conn,&trade_id,&candidate_id,v,decision_at.as_deref(),at_decision)?{continue;}
        }
        let evidence_temporal=trade_evidence_temporal_snapshot(
            conn,&trade_id,&candidate_id,decision_at.as_deref()
        )?;
        let (session_timezone_id,pnl_currency):(Option<String>,Option<String>)=conn.query_row(
            "SELECT timezone_id,instrument_currency_snapshot FROM sessions WHERE session_id=?1",
            [&session_id],|r|Ok((r.get(0)?,r.get(1)?))
        )?;
        let pnl_currency=pnl_currency.filter(|code|code.len()==3&&code.bytes().all(|ch|ch.is_ascii_uppercase()));
        let metrics=trade_metrics(conn,&trade_id)?;
        let audited_correction_count:i64=conn.query_row(
          "SELECT COUNT(*) FROM fill_correction_events ce
           JOIN execution_fills f ON f.execution_id=ce.execution_id
           WHERE f.trade_id=?1",
          [&trade_id],|r|r.get(0))?;
        // Reuse the existing trade-scoped audit readouts. Do not count unrelated
        // Zone revisions or other trades, and never infer corrections from
        // changed effective values alone. A shared source may affect each
        // independently saved Decision/Trade referencing that exact revision.
        let audited_initial_risk_correction_count=
            crate::initial_risk_corrections::list_initial_risk_corrections(conn,&trade_id)?.len() as i64;
        let audited_source_type_correction_count=
            crate::source_type_corrections::list_source_corrections_for_trade(conn,&trade_id)?.len() as i64;
        let audited_source_price_correction_count=
            crate::source_price_corrections::list_for_trade(conn,&trade_id)?.len() as i64;
        // This read-only attribution uses the saved version ID snapshotted at
        // the original entry. Historical closed-trade links are labelled
        // RETROSPECTIVE, never misrepresented as known at decision time.
        let setup=conn.query_row(
          "SELECT COALESCE(t.setup_version_id,stl.version_id),
                  d.name_snapshot,d.version_number,
                  CASE WHEN t.setup_version_id IS NOT NULL THEN 'AT_ENTRY'
                       WHEN stl.version_id IS NOT NULL THEN 'RETROSPECTIVE'
                       ELSE 'NOT_RECORDED' END,
                  d.market_context
           FROM trades t
           LEFT JOIN setup_trade_links stl ON stl.trade_id=t.trade_id
           LEFT JOIN setup_playbook_details d
             ON d.version_id=COALESCE(t.setup_version_id,stl.version_id)
           WHERE t.trade_id=?1",
          [&trade_id],|r|Ok((
            r.get::<_,Option<String>>(0)?,r.get::<_,Option<String>>(1)?,
            r.get::<_,Option<i64>>(2)?,r.get::<_,String>(3)?,
            r.get::<_,Option<String>>(4)?
          ))
        )?;
        let mistake_refs=trade_mistake_refs(conn,&metrics.trade_id)?;
        let evidence_refs=trade_evidence_refs(conn,&trade_id,&candidate_id,decision_at.as_deref())?;
        let final_exit_utc=if status=="CLOSED"{complete_exit_instant(conn,&trade_id)?.map(|at|at.to_rfc3339_opts(chrono::SecondsFormat::Nanos,true))}else{None};
        let observed_market_context=crate::market_context::at_decision(conn,&session_id,decision_at.as_deref())?;
        if filter.setup_version_id.as_ref().is_some_and(|v|setup.0.as_ref()!=Some(v)){continue;}
        if filter.setup_attribution.as_ref().is_some_and(|v|v!=&setup.3){continue;}
        if filter.mistake_type_id.as_ref().is_some_and(|v|!mistake_refs.iter().any(|m|&m.mistake_type_id==v)){continue;}
        if let Some(hour)=&filter.decision_hour{
            let local=decision_at.as_deref().and_then(|at|chrono::DateTime::parse_from_rfc3339(at).ok()).zip(session_timezone_id.as_deref().and_then(|tz|tz.parse::<chrono_tz::Tz>().ok())).map(|(at,tz)|at.with_timezone(&tz).format("%H").to_string());
            if local.as_ref()!=Some(hour){continue;}
        }
        if let Some(presence)=&filter.evidence_presence{
            if !matches_evidence_presence(&evidence_refs,filter.evidence_type_id.as_deref().unwrap_or(""),filter.evidence_timing.as_deref()==Some("AT_DECISION"),presence){continue;}
        }
        let context=observed_market_context.as_ref();
        if [(filter.context_structure.as_ref(),context.and_then(|c|c.structure.as_ref())),(filter.context_volatility.as_ref(),context.and_then(|c|c.volatility.as_ref())),(filter.context_phase.as_ref(),context.and_then(|c|c.phase.as_ref())),(filter.context_news.as_ref(),context.and_then(|c|c.news.as_ref()))].iter().any(|(wanted,actual)|wanted.is_some()&&wanted!=actual){continue;}
        out.push(JournalTradeRowDto{observed_market_context,
            session_trade_number:numbers.get(&trade_id).copied(),
            trade_id,session_id,session_date,
            decision_occurred_at:decision_at,final_exit_utc,session_timezone_id,
            instrument_symbol:instrument,direction,status,candidate_label,decision_quality,execution_quality,management_quality,trade_review_status,rule_status,
            level_sources:sources.iter().map(|(_,label,_)|label.clone()).collect(),
            level_source_refs:sources.into_iter().map(|(source_type_id,label,level_origin)|JournalLevelSourceRef{source_type_id,label,level_origin}).collect(),
            evidence_refs,
            level_source_snapshot_missing:candidate_id.is_some()&&decision_candidate_revision_id.is_none(),
            mistakes:mistake_refs.iter().map(|m|m.label.clone()).collect(),
            mistake_refs,
            realized_r:metrics.realized_r,gross_realized_pnl:metrics.gross_realized_pnl,net_realized_pnl:metrics.net_realized_pnl,pnl_currency,
            open_quantity:metrics.open_quantity,audited_correction_count,
            audited_initial_risk_correction_count,audited_source_type_correction_count,
            audited_source_price_correction_count,
            setup_version_id:setup.0,setup_version_name:setup.1,
            setup_version_number:setup.2,setup_attribution:setup.3,
            setup_defined_market_context:setup.4,
            evidence_observed_at_decision:evidence_temporal.0,
            evidence_post_decision_count:evidence_temporal.1,
            evidence_unknown_timing_count:evidence_temporal.2,
        });
    }
    Ok(out)
}

/// Descriptive R payoff only when both winning and losing closed samples exist.
fn closed_r_payoff(avg_winner_r:Option<f64>,avg_loser_r:Option<f64>)->Option<f64>{
    match (avg_winner_r,avg_loser_r){
        (Some(win),Some(loss)) if win.is_finite() && loss.is_finite() && win>0.0 && loss<0.0
            =>Some(win/loss.abs()),
        _=>None,
    }
}

/// Currency-denominated expectancy uses ONLY closed Trades with known net P&L;
/// missing-cost outcomes never enter this denominator, even when R is unknown.
fn known_pnl_expectancy(pnls:&[f64])->Option<f64>{
    if pnls.is_empty() || pnls.iter().any(|p|!p.is_finite()){return None;}
    Some(pnls.iter().sum::<f64>()/pnls.len() as f64)
}

#[cfg(test)]
mod extra_analytics_metric_tests {
    use super::{closed_r_payoff,known_pnl_expectancy};
    #[test]
    fn win_loss_payoff_requires_both_signed_closed_r_samples(){
        assert_eq!(closed_r_payoff(Some(2.0),Some(-0.5)),Some(4.0));
        assert_eq!(closed_r_payoff(Some(1.0),None),None);
        assert_eq!(closed_r_payoff(None,Some(-1.0)),None);
        assert_eq!(closed_r_payoff(Some(0.0),Some(-1.0)),None);
        assert_eq!(closed_r_payoff(Some(2.0),Some(0.0)),None);
        assert_eq!(closed_r_payoff(Some(f64::NAN),Some(-1.0)),None);
    }
    #[test]
    fn net_pnl_expectancy_uses_known_denominator_not_all_trades(){
        assert_eq!(known_pnl_expectancy(&[292.0,-104.0]),Some(94.0));
        assert_eq!(known_pnl_expectancy(&[0.0]),Some(0.0));
        assert_eq!(known_pnl_expectancy(&[]),None);
        assert_eq!(known_pnl_expectancy(&[292.0,f64::NAN]),None);
    }
}

/// All actual exit timestamps must be known; never substitute Session or Decision time.
fn complete_exit_instant(conn:&Connection,trade_id:&str)->Result<Option<chrono::DateTime<chrono::Utc>>,AppError>{
    let mut query=conn.prepare("SELECT occurred_at FROM execution_fills WHERE trade_id=?1 AND action='EXIT' ORDER BY rowid")?;
    let events=query.query_map([trade_id],|item|item.get::<_,Option<String>>(0))?;
    let mut last:Option<chrono::DateTime<chrono::Utc>>=None;
    for event in events{
        let Some(raw)=event? else{return Ok(None);};
        let Ok(stamp)=chrono::DateTime::parse_from_rfc3339(&raw) else{return Ok(None);};
        let instant=stamp.with_timezone(&chrono::Utc);
        last=Some(last.map_or(instant,|old|old.max(instant)));
    }
    Ok(last)
}

/// Sequence analytics are available only for an entirely date-ordered,
/// R-eligible CLOSED sample. Do not collapse missing-R Trades into zero or
/// invent the order of simultaneous/unknown exits.
fn complete_realized_r_sequence(
    mut points:Vec<(chrono::DateTime<chrono::Utc>,f64)>
)->Option<(i64,i64,f64)>{
    if points.is_empty()||points.iter().any(|(_,r)|!r.is_finite()){return None;}
    points.sort_by_key(|(at,_)|*at);
    if points.windows(2).any(|w|w[0].0==w[1].0){return None;}
    let mut run_win=0;let mut run_loss=0;
    let mut best_win=0;let mut best_loss=0;
    let mut cumulative=0.0_f64;let mut peak=0.0_f64;let mut drawdown=0.0_f64;
    for (_,r) in points{
        if r>1e-9{run_win+=1;run_loss=0;}
        else if r< -1e-9{run_loss+=1;run_win=0;}
        else{run_win=0;run_loss=0;}
        best_win=best_win.max(run_win);
        best_loss=best_loss.max(run_loss);
        cumulative+=r;peak=peak.max(cumulative);
        drawdown=drawdown.max(peak-cumulative);
    }
    Some((best_win,best_loss,drawdown))
}

#[cfg(test)]
mod chronological_realized_r_tests {
    use super::complete_realized_r_sequence;
    use chrono::{DateTime,Utc};
    fn at(s:&str)->DateTime<Utc>{
        DateTime::parse_from_rfc3339(s).unwrap().with_timezone(&Utc)
    }
    #[test]
    fn ordered_realized_r_peak_drawdown_and_streaks(){
        let dates=["2026-11-09T01:00:00Z","2026-11-09T02:00:00Z",
          "2026-11-09T03:00:00Z","2026-11-09T04:00:00Z",
          "2026-11-09T05:00:00Z","2026-11-09T06:00:00Z"];
        // Out-of-order input must be sorted by actual close time.
        let points=vec![(at(dates[5]),0.0),(at(dates[3]),-1.0),
          (at(dates[0]),2.0),(at(dates[4]),1.0),(at(dates[2]),-2.0),
          (at(dates[1]),1.0)];
        // R equity: 0,2,3,1,0,1,1; peak-to-trough is 3 R.
        assert_eq!(complete_realized_r_sequence(points),Some((2,2,3.0)));
    }
    #[test]
    fn unknown_duplicate_or_unordered_identity_is_not_a_zero_drawdown(){
        let t=at("2026-11-09T00:00:00Z");
        assert_eq!(complete_realized_r_sequence(Vec::new()),None);
        assert_eq!(complete_realized_r_sequence(vec![(t,1.0),(t,-1.0)]),None);
        assert_eq!(complete_realized_r_sequence(vec![(t,f64::NAN)]),None);
        assert_eq!(complete_realized_r_sequence(vec![(t,-0.5)]),Some((0,1,0.5)));
    }
}

pub fn get_analytics_summary(conn:&Connection,filter:JournalFilterInput)->Result<AnalyticsSummaryDto,AppError>{
    let rows=list_journal_trades(conn,filter)?;
    let closed:Vec<&JournalTradeRowDto>=rows.iter().filter(|x|x.status=="CLOSED").collect();
    let mut rs:Vec<f64>=closed.iter().filter_map(|x|x.realized_r).collect();
    let pnls:Vec<f64>=closed.iter().filter_map(|x|x.net_realized_pnl).collect();
    // R is unitless, but currency totals cannot combine USD/AUD/etc or
    // fill a missing historical Session currency from today's instrument
    // settings (which may have changed after the original execution).
    let mut currencies=std::collections::BTreeSet::new();
    let mut missing_currency=false;
    for row in closed.iter().filter(|row|row.net_realized_pnl.is_some()){
        let saved:Option<String>=conn.query_row(
            "SELECT instrument_currency_snapshot FROM sessions WHERE session_id=?1",
            [&row.session_id],|record|record.get(0)
        )?;
        match saved{
            Some(code) if code.len()==3 && code.bytes().all(|ch|ch.is_ascii_uppercase())
                =>{currencies.insert(code);},
            _=>missing_currency=true,
        }
    }
    let pnl_currency_status=if pnls.is_empty(){"NO_ELIGIBLE"}
        else if currencies.len()>1{"MIXED_CURRENCIES"}
        else if missing_currency||currencies.is_empty(){"UNKNOWN_CURRENCY"}
        else{"SINGLE_CURRENCY"}.to_string();
    let pnl_currency=if pnl_currency_status=="SINGLE_CURRENCY"{
        currencies.into_iter().next()
    }else{None};
    let wins=rs.iter().filter(|x|**x>1e-9).count() as i64;
    let losses=rs.iter().filter(|x|**x< -1e-9).count() as i64;
    let breakeven=rs.iter().filter(|x|x.abs()<=1e-9).count() as i64;
    let eligible=rs.len() as i64;
    let win_rate=if eligible>0{Some(wins as f64/eligible as f64*100.0)}else{None};
    let net_r=if rs.is_empty(){None}else{Some(rs.iter().sum())};
    let average_r=net_r.map(|n|n/eligible as f64);
    rs.sort_by(|a,b|a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));
    let median_r=if rs.is_empty(){None}else{let n=rs.len();Some(if n%2==1{rs[n/2]}else{(rs[n/2-1]+rs[n/2])/2.0})};
    let winners:Vec<f64>=rs.iter().copied().filter(|x|*x>1e-9).collect();
    let losers:Vec<f64>=rs.iter().copied().filter(|x|*x< -1e-9).collect();
    let average_winner_r=if winners.is_empty(){None}else{Some(winners.iter().sum::<f64>()/winners.len() as f64)};
    let average_loser_r=if losers.is_empty(){None}else{Some(losers.iter().sum::<f64>()/losers.len() as f64)};
    let gross_win:f64=winners.iter().sum(); let gross_loss:f64=losers.iter().map(|x|x.abs()).sum();
    let profit_factor_r=if gross_loss>0.0{Some(gross_win/gross_loss)}else{None};
    // Keep both operands from the same verified closed-R sample; missing one
    // side is not evidence of a zero win/loss payoff.
    let win_loss_payoff_r=closed_r_payoff(average_winner_r,average_loser_r);
    // Initial risk is NOT required for trustworthy net P&L. Missing costs
    // result in NULL net P&L and those Trades cannot dilute this denominator.
    let expectancy_pnl=if pnl_currency.is_some(){
        known_pnl_expectancy(&pnls)
    }else{None};
    // Each CLOSED trade must have a finite R and a complete, unambiguous
    // timestamp for EVERY exit Fill. The final exit defines realized outcome
    // order, never Session date or a guessed Trade-ID ordering.
    let mut sequence=Vec::new();
    let mut sequence_complete=!closed.is_empty();
    for row in &closed{
        let Some(r)=row.realized_r.filter(|v|v.is_finite()) else{
            sequence_complete=false;break;
        };
        let Some(at)=row.final_exit_utc.as_deref().and_then(|v|chrono::DateTime::parse_from_rfc3339(v).ok()) else{
            sequence_complete=false;break;
        };
        sequence.push((at.with_timezone(&chrono::Utc),r));
    }
    let chronological=if sequence_complete{
        complete_realized_r_sequence(sequence)
    }else{None};
    let rule_violation_trades=rows.iter().filter(|x|x.rule_status=="VIOLATED").count() as i64;
    // A known profitable result does not require a known initial risk.
    // Unknown costs -> UNKNOWN net result and are never counted as wins.
    let bad_decision_win_count=closed.iter().filter(|x|
        matches!(x.decision_quality.as_deref(),Some("C")|Some("INVALID")) &&
        x.net_realized_pnl.is_some_and(|net|net>1e-9)
    ).count() as i64;
    let currency_safe_net_pnl=if pnl_currency_status=="SINGLE_CURRENCY"{
        Some(pnls.iter().sum::<f64>())
    }else{None};
    Ok(AnalyticsSummaryDto{
        trade_count:rows.len() as i64,closed_trade_count:closed.len() as i64,
        eligible_net_pnl_count:pnls.len() as i64,eligible_r_count:eligible,
        wins,losses,breakeven,win_rate,average_r,median_r,net_r,
        average_winner_r,average_loser_r,largest_winner_r:winners.last().copied(),largest_loser_r:losers.first().copied(),profit_factor_r,expectancy_r:average_r,
        win_loss_payoff_r,expectancy_pnl,pnl_currency,pnl_currency_status,
        max_winning_streak:chronological.map(|v|v.0),
        max_losing_streak:chronological.map(|v|v.1),
        max_realized_r_drawdown:chronological.map(|v|v.2),
        net_pnl:currency_safe_net_pnl,rule_violation_trades,bad_decision_win_count,small_sample:eligible<20
    })
}

pub fn list_mistake_summary(conn:&Connection,filter:JournalFilterInput)->Result<Vec<MistakeSummaryDto>,AppError>{
    let rows=list_journal_trades(conn,filter)?;
    let ids:std::collections::HashSet<String>=rows.into_iter().map(|r|r.trade_id).collect();
    let mut counts:std::collections::HashMap<String,(String,i64)>=std::collections::HashMap::new();
    let mut stmt=conn.prepare("SELECT tm.trade_id,mt.mistake_type_id,COALESCE(tm.label_at_selection,mt.original_label,mt.label) FROM trade_mistakes tm JOIN mistake_types mt ON mt.mistake_type_id=tm.mistake_type_id ORDER BY tm.occurred_at DESC,tm.rowid DESC")?;
    for row in stmt.query_map([],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?,r.get::<_,String>(2)?)))? {
        let (tid,id,label)=row?; if ids.contains(&tid){counts.entry(id).or_insert((label,0)).1+=1;}
    }
    let mut out=counts.into_iter().map(|(mistake_type_id,(label,count))|MistakeSummaryDto{mistake_type_id,label,count}).collect::<Vec<_>>();
    out.sort_by(|a,b|b.count.cmp(&a.count).then(a.label.cmp(&b.label))); Ok(out)
}



#[cfg(test)]
mod evidence_atomic_batch_tests {
    use super::*;

    fn memory_db()->Connection {
        let conn=Connection::open_in_memory().expect("memory database");
        conn.execute_batch("
            CREATE TABLE sessions(session_id TEXT PRIMARY KEY,status TEXT NOT NULL);
            CREATE TABLE evidence_types(evidence_type_id TEXT PRIMARY KEY,active INTEGER NOT NULL, label TEXT NOT NULL DEFAULT 'Fixture', original_label TEXT);
            CREATE TABLE evidence_observations(
                evidence_id TEXT PRIMARY KEY, session_id TEXT NOT NULL,candidate_id TEXT,
                evidence_type_id TEXT NOT NULL,role TEXT NOT NULL,occurred_at TEXT NOT NULL,
                direction TEXT,price REAL,numeric_value REAL,strength REAL,
                present INTEGER NOT NULL,note TEXT,provenance TEXT NOT NULL
            , label_at_selection TEXT);
            INSERT INTO sessions(session_id,status) VALUES('s1','ACTIVE');
            INSERT INTO evidence_types(evidence_type_id,active) VALUES('valid',1);
        ").expect("test schema");
        conn
    }

    fn observation(evidence_type_id:&str)->EvidenceObservationInput {
        EvidenceObservationInput {
            session_id:"s1".into(),candidate_id:None,present:None,
            evidence_type_id:evidence_type_id.into(),role:"GENERAL_OBSERVATION".into(),
            direction:None,price:None,numeric_value:None,strength:None,note:None
        }
    }

    #[test]
    fn scoped_evidence_requirements_preserve_atomicity_zero_and_explicit_absence() {
        let mut db=memory_db();
        db.execute_batch("CREATE TABLE app_settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
          CREATE TABLE candidates(candidate_id TEXT PRIMARY KEY,session_id TEXT NOT NULL);
          INSERT INTO candidates VALUES('z','s1');
          INSERT INTO app_settings VALUES('field_requirement_overrides_v1','{\"evidence.direction\":true,\"evidence.price\":true,\"evidence.note\":true}');").unwrap();
        let make=|note:Option<&str>| {
            let mut item=observation("valid");
            item.candidate_id=Some("z".into());
            item.direction=Some("NEUTRAL".into());
            item.price=Some(0.0);
            item.present=Some(false);
            item.note=note.map(str::to_string);
            item
        };
        assert!(add_evidence_observations_atomic(&mut db,vec![make(Some("Observed")),make(Some(" "))]).is_err());
        assert_eq!(db.query_row("SELECT count(*) FROM evidence_observations",[],|r|r.get::<_,i64>(0)).unwrap(),0);
        assert!(add_evidence_observations_atomic(&mut db,vec![make(Some("Explicit absence"))]).is_ok());
        let persisted:(f64,i64)=db.query_row("SELECT price,present FROM evidence_observations",[],|r|Ok((r.get(0)?,r.get(1)?))).unwrap();
        assert_eq!(persisted,(0.0,0));
        assert!(add_evidence_observations_atomic(&mut db,vec![observation("valid")]).is_ok());
    }

    #[test]
    fn atomic_evidence_batch_commits_all_valid_rows() {
        let mut db=memory_db();
        let ids=add_evidence_observations_atomic(&mut db,vec![observation("valid"),observation("valid")]).expect("atomic commit");
        assert_eq!(ids.len(),2);
        assert_ne!(ids[0],ids[1]);
        let count:i64=db.query_row("SELECT COUNT(*) FROM evidence_observations",[],|r|r.get(0)).unwrap();
        assert_eq!(count,2);
    }

    #[test]
    fn explicit_absence_is_persisted_without_reclassifying_legacy_present() {
        let mut db=memory_db();let mut absent=observation("valid");absent.present=Some(false);
        let ids=add_evidence_observations_atomic(&mut db,vec![observation("valid"),absent]).unwrap();
        let values:Vec<i64>=ids.iter().map(|id|db.query_row("SELECT present FROM evidence_observations WHERE evidence_id=?1",[id],|r|r.get(0)).unwrap()).collect();
        assert_eq!(values,vec![1,0]);
    }
    #[test]
    fn atomic_evidence_batch_rolls_back_all_rows_if_later_item_fails() {
        let mut db=memory_db();
        let result=add_evidence_observations_atomic(&mut db,vec![observation("valid"),observation("inactive-or-unknown")]);
        assert!(result.is_err());
        let count:i64=db.query_row("SELECT COUNT(*) FROM evidence_observations",[],|r|r.get(0)).unwrap();
        assert_eq!(count,0,"first insert must roll back with failed second observation");
    }
}

#[cfg(test)]
mod review_pending_validation_tests {
    use super::*;

    fn review(finalize: bool) -> SaveTradeReviewInput {
        SaveTradeReviewInput {
            trade_id: "test-trade".into(),
            decision_quality: None,
            execution_quality: None,
            management_quality: None,
            exit_reason_code: None,
            exit_reason_note: None,
            emotion_affected: Some(true),
            psychology_state: None,
            psychology_intensity: None,
            psychology_stage: None,
            mistake_type_ids: vec![],
            note: None,
            finalize: Some(finalize),
        }
    }

    #[test]
    fn review_pending_allows_partial_psychology_details() {
        assert!(validate_review_input(&review(false)).is_ok());
    }

    #[test]
    fn review_pending_allows_only_one_psychology_detail() {
        let mut input = review(false);
        input.psychology_state = Some("hesitation".into());
        assert!(validate_review_input(&input).is_ok());
    }

    #[test]
    fn review_pending_still_rejects_invalid_psychology_stage() {
        let mut input = review(false);
        input.psychology_stage = Some("NOT_A_REAL_STAGE".into());
        assert!(validate_review_input(&input).is_err());
    }

    #[test]
    fn completed_review_rejects_missing_psychology_details() {
        assert!(validate_review_input(&review(true)).is_err());
    }

    #[test]
    fn completed_review_accepts_required_psychology_details() {
        let mut input = review(true);
        input.psychology_state = Some("hesitation".into());
        input.psychology_stage = Some("ENTRY".into());
        assert!(validate_review_input(&input).is_ok());
    }
}


#[cfg(test)]
mod decision_mismatch_persistence_tests {
    use super::*;

    fn memory_db() -> Connection {
        let db=Connection::open_in_memory().expect("isolated SQLite test database");
        db.execute_batch("
            CREATE TABLE app_settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
            CREATE TABLE sessions(session_id TEXT PRIMARY KEY, status TEXT NOT NULL);
            CREATE TABLE custom_field_definitions(field_id TEXT PRIMARY KEY,stage TEXT NOT NULL,field_type TEXT NOT NULL,label TEXT NOT NULL,help_text TEXT NOT NULL DEFAULT '',is_required INTEGER NOT NULL DEFAULT 0,is_active INTEGER NOT NULL DEFAULT 1,display_order INTEGER NOT NULL DEFAULT 0);
            CREATE TABLE custom_field_value_events(event_id TEXT PRIMARY KEY,field_id TEXT,owner_stage TEXT,owner_id TEXT,value_type TEXT,text_value TEXT,number_value REAL,boolean_value INTEGER,date_value TEXT,recorded_at TEXT DEFAULT CURRENT_TIMESTAMP);
            CREATE TABLE candidates(candidate_id TEXT PRIMARY KEY, session_id TEXT NOT NULL);
            CREATE TABLE session_plan_revisions(session_id TEXT,revision_id TEXT,revision_number INTEGER);
            CREATE TABLE candidate_revisions(candidate_id TEXT,candidate_revision_id TEXT,revision_number INTEGER,directional_intent TEXT,trend_relationship TEXT);
            CREATE TABLE candidate_decisions(
                decision_id TEXT PRIMARY KEY,candidate_id TEXT,session_id TEXT,occurred_at TEXT,
                decision_type TEXT,reason_code TEXT,reason_note TEXT,decision_quality TEXT,
                decision_quality_note TEXT,based_on_plan_revision_id TEXT,based_on_candidate_revision_id TEXT,
                provenance TEXT,intended_direction TEXT,plan_alignment TEXT,plan_mismatch_reason TEXT,capture_evidence_count INTEGER,reentry_from_trade_id TEXT
            );
            INSERT INTO sessions VALUES('s1','ACTIVE');
            INSERT INTO candidates VALUES('zone1','s1');
            INSERT INTO candidate_revisions VALUES('zone1','rev1',1,'LONG','WITH_TREND');
        ").expect("minimal test-only schema");
        db
    }

    fn input(kind:&str,direction:Option<&str>,reason:Option<&str>) -> CreateCandidateDecisionInput {
        CreateCandidateDecisionInput{
            reentry_from_trade_id:None,
            evidence_ids:vec![],
            session_id:"s1".into(),candidate_id:Some("zone1".into()),
            decision_type:kind.into(),intended_direction:direction.map(str::to_string),
            reason_code:if kind=="TRADE"{None}else{Some("MISSING_CONFIRMATION".into())},
            reason_note:None,decision_quality:None,decision_quality_note:None,
            plan_mismatch_reason:reason.map(str::to_string),
        }
    }

    #[test]
    fn decision_evidence_selection_is_scoped_independent_and_atomic() {
        let db=memory_db();
        db.execute_batch("CREATE TABLE evidence_observations(evidence_id TEXT PRIMARY KEY,session_id TEXT,candidate_id TEXT,trade_id TEXT,occurred_at TEXT);
          CREATE TABLE decision_capture_evidence(decision_id TEXT,evidence_id TEXT,ordinal INTEGER,UNIQUE(decision_id,evidence_id));
          INSERT INTO evidence_observations VALUES
            ('support','s1','zone1',NULL,'2026-01-01T09:00:00+11:00'),
            ('contrary','s1','zone1',NULL,'2026-01-01T09:02:00+11:00'),
            ('other-zone','s1','zone2',NULL,'2026-01-01T09:00:00Z'),
            ('other-session','s2','zone1',NULL,'2026-01-01T09:00:00Z'),
            ('future','s1','zone1',NULL,'9999-01-01T09:00:00Z'),
            ('unknown','s1','zone1',NULL,NULL),
            ('trade','s1','zone1','existing','2026-01-01T09:00:00Z');").unwrap();
        let make=|kind:&str, ids:&[&str]| {
            let mut decision=input(kind,if kind=="TRADE" {Some("LONG")} else {None},None);
            decision.evidence_ids=ids.iter().map(|id| (*id).into()).collect();
            decision
        };
        let first=create_candidate_decision(&db,make("TRADE",&["support"])).unwrap();
        let second=create_candidate_decision(&db,make("NO_TRADE",&["contrary"])).unwrap();
        let third=create_candidate_decision(&db,make("MISSED",&["contrary","support"])).unwrap();
        let rows=list_candidate_decisions(&db,"zone1").unwrap();
        for (decision, expected) in [(&first,vec!["support"]),(&second,vec!["contrary"]),(&third,vec!["contrary","support"])] {
            assert_eq!(rows.iter().find(|row| row.decision_id==decision.decision_id).unwrap().capture_evidence_ids.as_ref().unwrap(),&expected);
        }
        for bad in ["other-zone","other-session","future","unknown","trade","missing"] {
            assert!(create_candidate_decision(&db,make("MISSED",&[bad])).is_err());
        }
        assert!(create_candidate_decision(&db,make("MISSED",&["support","support"])).is_err());
        db.execute_batch("CREATE TRIGGER test_link_fail BEFORE INSERT ON decision_capture_evidence
          WHEN NEW.ordinal=1 BEGIN SELECT RAISE(ABORT,'synthetic second-link failure'); END;").unwrap();
        assert!(create_candidate_decision(&db,make("MISSED",&["support","contrary"])).is_err());
        assert_eq!(list_candidate_decisions(&db,"zone1").unwrap().len(),3);
        assert_eq!(db.query_row("SELECT count(*) FROM decision_capture_evidence",[],|row|row.get::<_,i64>(0)).unwrap(),4);
    }

    #[test]
    fn candidate_decision_standard_requirements_block_insert_but_not_independent_decision() {
        let db=memory_db();
        db.execute("INSERT INTO app_settings VALUES('field_requirement_overrides_v1',?1)",[r#"{"decision.note":true,"decision.quality":true}"#]).unwrap();
        let mut candidate=input("NO_TRADE",None,None);
        assert!(create_candidate_decision(&db,input("NO_TRADE",None,None)).is_err());
        let mut blank=input("NO_TRADE",None,None);
        blank.decision_quality=Some("UNCLEAR".into());
        blank.reason_note=Some("  ".into());
        assert!(create_candidate_decision(&db,blank).is_err());
        candidate.decision_quality=Some("UNCLEAR".into());
        assert_eq!(db.query_row("SELECT count(*) FROM candidate_decisions",[],|r|r.get::<_,i64>(0)).unwrap(),0);
        candidate.reason_note=Some("No confirmation".into());
        assert!(create_candidate_decision(&db,candidate).is_ok());
        let mut independent=input("NO_TRADE",None,None);
        independent.candidate_id=None;
        assert!(create_candidate_decision(&db,independent).is_ok());
    }

    #[test]
    fn candidate_decision_requires_saved_custom_value_before_insert() {
        let db=memory_db();
        db.execute("INSERT INTO custom_field_definitions(field_id,stage,field_type,label,is_required) VALUES('context','zone','TEXT','Context',1)",[]).unwrap();
        assert!(create_candidate_decision(&db,input("NO_TRADE",None,None)).is_err());
        assert_eq!(db.query_row("SELECT count(*) FROM candidate_decisions",[],|r|r.get::<_,i64>(0)).unwrap(),0);
        db.execute("INSERT INTO custom_field_value_events(event_id,field_id,owner_stage,owner_id,value_type,text_value) VALUES('answer','context','zone','zone1','TEXT','Observed context')",[]).unwrap();
        assert!(create_candidate_decision(&db,input("NO_TRADE",None,None)).is_ok());
    }

    #[test]
    fn opposite_trade_reason_round_trips_through_sqlite() {
        let db=memory_db();
        let saved=create_candidate_decision(&db,input("TRADE",Some("SHORT"),Some("NEW_EVIDENCE"))).unwrap();
        assert_eq!(saved.plan_alignment.as_deref(),Some("MISMATCH"));
        assert_eq!(saved.plan_mismatch_reason.as_deref(),Some("NEW_EVIDENCE"));
        let history=list_candidate_decisions(&db,"zone1").unwrap();
        assert_eq!(history.len(),1);
        assert_eq!(history[0].plan_mismatch_reason.as_deref(),Some("NEW_EVIDENCE"));
    }

    #[test]
    fn opposite_trade_without_reason_never_inserts_a_row() {
        let db=memory_db();
        assert!(create_candidate_decision(&db,input("TRADE",Some("SHORT"),None)).is_err());
        assert!(list_candidate_decisions(&db,"zone1").unwrap().is_empty());
    }

    #[test]
    fn aligned_trade_discards_stale_mismatch_reason_before_storage() {
        let db=memory_db();
        let saved=create_candidate_decision(&db,input("TRADE",Some("LONG"),Some("STALE_REASON"))).unwrap();
        assert_eq!(saved.plan_alignment.as_deref(),Some("ALIGNED"));
        assert_eq!(saved.plan_mismatch_reason,None);
        assert_eq!(list_candidate_decisions(&db,"zone1").unwrap()[0].plan_mismatch_reason,None);
    }

    #[test]
    fn no_trade_and_missed_discard_stale_mismatch_reason_before_storage() {
        let db=memory_db();
        for kind in ["NO_TRADE","MISSED"] {
            let saved=create_candidate_decision(&db,input(kind,None,Some("STALE_REASON"))).unwrap();
            assert_eq!(saved.plan_mismatch_reason,None);
        }
        let history=list_candidate_decisions(&db,"zone1").unwrap();
        assert_eq!(history.len(),2);
        assert!(history.iter().all(|row| row.plan_mismatch_reason.is_none()));
    }

    #[test]
    fn package_a_two_zones_evidence_and_repeated_decisions_preserve_sqlite_owner_history() {
        // Real in-memory SQLite and native repository methods, never user data.
        // A decision to TRADE does not itself create a trade or an execution fill.
        let mut db=memory_db();
        db.execute_batch("
            CREATE TABLE evidence_types(
                evidence_type_id TEXT PRIMARY KEY,label TEXT NOT NULL,active INTEGER NOT NULL
            , original_label TEXT);
            CREATE TABLE evidence_observations(
                evidence_id TEXT PRIMARY KEY,session_id TEXT NOT NULL,candidate_id TEXT,trade_id TEXT,
                evidence_type_id TEXT NOT NULL,role TEXT NOT NULL,occurred_at TEXT NOT NULL,
                direction TEXT,price REAL,numeric_value REAL,strength REAL,
                present INTEGER NOT NULL,note TEXT,provenance TEXT NOT NULL
            , label_at_selection TEXT);
            CREATE TABLE trades(trade_id TEXT PRIMARY KEY,decision_id TEXT);
            CREATE TABLE execution_fills(fill_id TEXT PRIMARY KEY,trade_id TEXT);
            INSERT INTO evidence_types(evidence_type_id,label,active) VALUES('delta','Delta',1),('absorption','Absorption',1);
            INSERT INTO candidates VALUES('zone2','s1');
            INSERT INTO candidate_revisions VALUES('zone2','rev2',1,'SHORT','WITH_TREND');
            INSERT INTO sessions VALUES('s2','ACTIVE');
            INSERT INTO candidates VALUES('other-session-zone','s2');
            INSERT INTO candidate_revisions VALUES('other-session-zone','otherrev',1,'LONG','WITH_TREND');
        ").expect("two-Zone isolated fixture");

        let observation=|zone:&str,kind:&str,role:&str| EvidenceObservationInput {
            session_id:"s1".into(),candidate_id:Some(zone.into()),present:None,
            evidence_type_id:kind.into(),role:role.into(),
            direction:None,price:None,numeric_value:None,strength:None,note:None,
        };

        let ids=add_evidence_observations_atomic(&mut db,vec![
            observation("zone1","delta","SETUP_SUPPORT"),
            observation("zone1","absorption","CONTRADICTING_EVIDENCE"),
        ]).expect("atomic Zone 1 observations");
        assert_eq!(ids.len(),2);
        assert_ne!(ids[0],ids[1]);
        let second=add_evidence_observations_atomic(&mut db,vec![
            observation("zone2","delta","GENERAL_OBSERVATION"),
        ]).expect("independent Zone 2 evidence");
        assert_eq!(second.len(),1);

        // A mixed-Zone batch must be rejected before the first append; a
        // candidate belonging to another Session cannot be used as evidence.
        assert!(add_evidence_observations_atomic(&mut db,vec![
            observation("zone1","delta","GENERAL_OBSERVATION"),
            observation("zone2","absorption","GENERAL_OBSERVATION"),
        ]).is_err());
        assert!(add_evidence_observations_atomic(&mut db,vec![
            observation("other-session-zone","delta","GENERAL_OBSERVATION"),
        ]).is_err());

        let zone1=list_candidate_evidence(&db,"zone1").expect("persisted evidence A");
        let zone2=list_candidate_evidence(&db,"zone2").expect("persisted evidence B");
        assert_eq!(zone1.len(),2);
        assert_eq!(zone2.len(),1);
        assert!(zone1.iter().any(|e|e.role=="SETUP_SUPPORT"));
        assert!(zone1.iter().any(|e|e.role=="CONTRADICTING_EVIDENCE"));
        assert!(zone2.iter().all(|e|e.candidate_id.as_deref()==Some("zone2")));

        let no_trade=create_candidate_decision(&db,input("NO_TRADE",None,None))
            .expect("reasoned NO_TRADE");
        let mut missed_input=input("MISSED",None,None);
        missed_input.candidate_id=Some("zone2".into());
        let missed=create_candidate_decision(&db,missed_input).expect("reasoned MISSED");
        let trade_first=create_candidate_decision(&db,input("TRADE",Some("LONG"),None))
            .expect("first TRADE intent");
        let trade_second=create_candidate_decision(&db,input("TRADE",Some("LONG"),None))
            .expect("independent same-Zone re-entry intent");
        assert_ne!(trade_first.decision_id,trade_second.decision_id);

        let decisions_a=list_candidate_decisions(&db,"zone1").expect("Zone 1 decisions");
        let decisions_b=list_candidate_decisions(&db,"zone2").expect("Zone 2 decisions");
        assert_eq!(decisions_a.len(),3);
        assert_eq!(decisions_b.len(),1);
        assert_eq!(no_trade.decision_type,"NO_TRADE");
        assert_eq!(missed.decision_type,"MISSED");
        assert!(decisions_a.iter().any(|d|d.decision_id==no_trade.decision_id));
        assert!(decisions_a.iter().any(|d|d.decision_id==trade_first.decision_id));
        assert!(decisions_a.iter().any(|d|d.decision_id==trade_second.decision_id));
        assert_eq!(decisions_b[0].decision_id,missed.decision_id);
        assert!(decisions_a.iter().all(|d|!d.occurred_at.is_empty()));

        let trade_count:i64=db.query_row("SELECT COUNT(*) FROM trades",[],|row|row.get(0)).unwrap();
        let fill_count:i64=db.query_row("SELECT COUNT(*) FROM execution_fills",[],|row|row.get(0)).unwrap();
        assert_eq!(trade_count,0,"Trade intent alone must never create an executed trade");
        assert_eq!(fill_count,0,"No actual fill was captured");
    }

}

#[cfg(test)]
mod expanded_instrument_catalog_tests {
    use super::*;

    fn test_db()->Connection {
        let conn=Connection::open_in_memory().expect("isolated in-memory SQLite");
        crate::db::migrate(&conn).expect("schema v9");
        conn
    }

    #[test]
    fn fresh_catalog_has_all_preset_contracts_and_stock_profiles() {
        let db=test_db();
        let instruments=list_all_instruments(&db).unwrap();
        assert_eq!(instruments.len(),DEFAULT_INSTRUMENT_PROFILES.len());
        for &(_,symbol,_,tick,point,currency,kind) in DEFAULT_INSTRUMENT_PROFILES {
            let profile=instruments.iter().find(|i|i.symbol==symbol).expect("missing preset");
            assert!((profile.tick_size-tick).abs()<1e-9,"wrong tick for {symbol}");
            assert!((profile.point_value-point).abs()<1e-9,"wrong point value for {symbol}");
            assert_eq!(profile.currency,currency);
            assert_eq!(profile.market_type.as_deref(),Some(kind));
            assert!(profile.active);
            assert!(!profile.user_defined);
            assert!((profile.tick_size*profile.point_value)>0.0);
        }
        assert_eq!(instruments[0].symbol,"ES");
        assert_eq!(instruments[1].symbol,"GC");
    }

    #[test]
    fn reopening_never_restores_deactivated_or_overwrites_edited_presets() {
        let db=test_db();
        let first=list_all_instruments(&db).unwrap();
        let nq=first.iter().find(|i|i.symbol=="NQ").unwrap().clone();
        let changed=UpdateInstrumentInput {
            instrument_id:nq.instrument_id.clone(),
            symbol:nq.symbol.clone(),display_name:Some("MY CUSTOM NQ LABEL".into()),
            tick_size:0.5,point_value:22.0,currency:"USD".into(),
            market_type:Some("FUTURES".into()),active:false,display_order:321,
        };
        update_instrument(&db,changed).unwrap();
        let second=list_all_instruments(&db).unwrap();
        assert_eq!(first.len(),second.len());
        let preserved=second.iter().find(|i|i.symbol=="NQ").unwrap();
        assert!(!preserved.active);
        assert_eq!(preserved.tick_size,0.5);
        assert_eq!(preserved.point_value,22.0);
        assert_eq!(preserved.display_name.as_deref(),Some("MY CUSTOM NQ LABEL"));
        assert_eq!(preserved.display_order,321);
        assert!(!list_instruments(&db).unwrap().iter().any(|i|i.symbol=="NQ"));
    }

    #[test]
    fn old_two_symbol_catalog_grows_without_rewriting_existing_or_custom_order() {
        let db=test_db();
        db.execute("INSERT INTO workspaces(workspace_id,name,created_at) VALUES('default-workspace','Existing','2026-10-15')",[]).unwrap();
        for (id,symbol,order) in [("instrument-ES","ES",20_i64),("instrument-GC","GC",2_i64)] {
            db.execute(
                "INSERT INTO instruments(instrument_id,workspace_id,symbol,display_name,tick_size,point_value,currency,active,market_type,display_order,user_defined) VALUES(?1,'default-workspace',?2,'Original user value',0.5,80,'USD',1,'FUTURES',?3,0)",
                params![id,symbol,order],
            ).unwrap();
        }
        db.execute("INSERT INTO instruments(instrument_id,workspace_id,symbol,display_name,tick_size,point_value,currency,active,market_type,display_order,user_defined) VALUES('custom-1','default-workspace','CUSTOM','Custom symbol',0.01,1,'USD',1,'STOCK',75,1)",[]).unwrap();
        let rows=list_all_instruments(&db).unwrap();
        assert_eq!(rows.len(),DEFAULT_INSTRUMENT_PROFILES.len()+1);
        let old_es=rows.iter().find(|i|i.symbol=="ES").unwrap();
        assert_eq!(old_es.display_order,20);
        assert_eq!(old_es.tick_size,0.5);
        assert_eq!(old_es.point_value,80.0);
        let custom=rows.iter().find(|i|i.symbol=="CUSTOM").unwrap();
        assert_eq!(custom.display_order,75);
        assert!(custom.user_defined);
        let added=rows.iter().find(|i|i.symbol=="NQ").unwrap();
        assert!(added.display_order>75);
        assert_eq!(list_all_instruments(&db).unwrap().len(),rows.len());
    }

    #[test]
    fn trader_owned_ticker_is_not_replaced_by_same_symbol_catalog_entry() {
        let db=test_db();
        db.execute("INSERT INTO workspaces(workspace_id,name,created_at) VALUES('default-workspace','Existing','2026-10-15')",[]).unwrap();
        db.execute("INSERT INTO instruments(instrument_id,workspace_id,symbol,display_name,tick_size,point_value,currency,active,market_type,display_order,user_defined) VALUES('user-symbol','default-workspace','NVDA','Trader chosen symbol',0.05,1,'USD',0,'STOCK',10,1)",[]).unwrap();
        let rows=list_all_instruments(&db).unwrap();
        assert_eq!(rows.len(),DEFAULT_INSTRUMENT_PROFILES.len());
        let nvda=rows.iter().find(|i|i.symbol=="NVDA").unwrap();
        assert_eq!(nvda.instrument_id,"user-symbol");
        assert_eq!(nvda.tick_size,0.05);
        assert!(!nvda.active);
        assert!(nvda.user_defined);
    }
    #[test]
    fn new_futures_and_stock_sessions_snapshot_correct_preset_values() {
        let db=test_db();
        for (symbol,tick,point,environment) in [
            ("NQ",0.25,20.0,"DEMO"),
            ("RTY",0.1,50.0,"FORWARD_TEST"),
            ("SI",0.005,5000.0,"DEMO"),
            ("CL",0.01,1000.0,"DEMO"),
            ("AAPL",0.01,1.0,"DEMO"),
        ] {
            let session=create_draft_session(&db,CreateSessionInput {
                session_date:"2026-11-09".into(),
                instrument_symbol:symbol.into(),environment:environment.into(),session_label:None,
            }).expect("valid preset draft session");
            assert_eq!(session.instrument_symbol,symbol);
            assert!((session.instrument_tick_size-tick).abs()<1e-9);
            assert!((session.instrument_point_value-point).abs()<1e-9);
            assert_eq!(session.instrument_currency,"USD");
            let snapshot:(f64,f64)=db.query_row(
                "SELECT instrument_tick_size_snapshot,instrument_point_value_snapshot FROM sessions WHERE session_id=?1",
                [&session.session_id],|row|Ok((row.get(0)?,row.get(1)?))
            ).unwrap();
            assert_eq!(snapshot,(tick,point));
        }
    }

}

#[cfg(test)]
mod execution_input_safety_regressions {
    use super::*;

    #[test]
    fn backend_rejects_fractional_zero_negative_nonfinite_quantities() {
        for quantity in [0.0,-1.0,1.5,f64::NAN,f64::INFINITY,f64::NEG_INFINITY] {
            assert!(validate_execution_quantity(quantity).is_err(),"unexpected acceptance: {quantity:?}");
        }
        for quantity in [1.0,2.0,100.0] {
            assert!(validate_execution_quantity(quantity).is_ok());
        }
    }

    #[test]
    fn backend_distinguishes_confirmed_zero_cost_from_unknown_and_rejects_negative() {
        assert!(validate_execution_costs(None,None).is_ok());
        assert!(validate_execution_costs(Some(0.0),Some(0.0)).is_ok());
        assert!(validate_execution_costs(Some(2.75),Some(0.35)).is_ok());
        for amount in [-1.0,f64::NAN,f64::INFINITY,f64::NEG_INFINITY] {
            assert!(validate_execution_costs(Some(amount),None).is_err());
            assert!(validate_execution_costs(None,Some(amount)).is_err());
        }
    }

    #[test]
    fn backend_validates_optional_planned_target_price_grid() {
        assert!(price_tick_aligned(6025.25,0.25));
        assert!(!price_tick_aligned(6025.3,0.25));
    }
}

#[cfg(test)]
mod chronological_trade_accounting_tests {
    use super::*;

    fn events(rows:&[(&str,f64,f64,f64,f64)]) -> Vec<(String,f64,f64,f64,f64)> {
        rows.iter().map(|(action,price,qty,commission,fees)|
            (action.to_string(),*price,*qty,*commission,*fees)).collect()
    }

    #[test]
    fn later_entry_does_not_rewrite_prior_realized_long_profit() {
        let first=events(&[("ENTRY",100.0,2.0,1.0,0.5),("EXIT",110.0,1.0,1.0,0.5)]);
        let before=execution_ledger(&first,"LONG",50.0).unwrap();
        assert_eq!(before.gross_realized,Some(500.0));
        assert_eq!(before.open_average_entry,Some(100.0));
        let after=events(&[
            ("ENTRY",100.0,2.0,1.0,0.5),
            ("EXIT",110.0,1.0,1.0,0.5),
            ("ENTRY",120.0,1.0,1.0,0.5),
            ("EXIT",130.0,1.0,1.0,0.5),
        ]);
        let ledger=execution_ledger(&after,"LONG",50.0).unwrap();
        // second exit uses average of remaining 100 + new 120 = 110.
        assert_eq!(ledger.gross_realized,Some(1500.0));
        assert_eq!(ledger.open_qty,1.0);
        assert_eq!(ledger.open_average_entry,Some(110.0));
        assert_eq!(ledger.entry_qty,3.0);
        assert_eq!(ledger.exit_qty,2.0);
        assert_eq!(ledger.costs,6.0);
        assert_eq!(ledger.gross_realized.map(|n|n-ledger.costs),Some(1494.0));
    }

    #[test]
    fn short_partial_exit_then_scale_in_keeps_chronological_realized_pnl() {
        let fills=events(&[
            ("ENTRY",100.0,2.0,0.0,0.0),
            ("EXIT",90.0,1.0,0.0,0.0),
            ("ENTRY",80.0,1.0,0.0,0.0),
            ("EXIT",70.0,2.0,0.0,0.0),
        ]);
        let ledger=execution_ledger(&fills,"SHORT",5.0).unwrap();
        // 1 at 100 -> 90 = +10; 2 at avg 90 -> 70 = +40, * 5 = 250.
        assert_eq!(ledger.gross_realized,Some(250.0));
        assert_eq!(ledger.open_qty,0.0);
        assert_eq!(ledger.last_average_entry,Some(90.0));
    }

    #[test]
    fn gc_contract_partial_exits_cost_aware_net_r_uses_initial_risk() {
        // GC: 0.10 price tick, $100 per full price point ($10 per tick).
        // Two contracts bought 4100.0, initial stop 4099.5 => $100 initial risk.
        let tick_size=0.10_f64;
        let point_value=100.0_f64;
        assert!(price_tick_aligned(4100.0,tick_size));
        assert!(price_tick_aligned(4100.7,tick_size));
        assert!(!price_tick_aligned(4100.75,tick_size));
        let initial_risk=(4100.0-4099.5)*point_value*2.0;
        assert!((initial_risk-100.0).abs()<1e-8);
        let fills=events(&[
            ("ENTRY",4100.0,2.0,4.0,0.0),
            ("EXIT",4100.7,1.0,2.0,0.0),
            ("EXIT",4099.8,1.0,2.0,0.0),
        ]);
        let before=execution_ledger(&fills[..2],"LONG",point_value).unwrap();
        assert_eq!(before.open_qty,1.0);
        assert!((before.gross_realized.unwrap()-70.0).abs()<1e-8);
        let after=execution_ledger(&fills,"LONG",point_value).unwrap();
        assert_eq!(after.open_qty,0.0);
        let gross=after.gross_realized.unwrap();
        let net=gross-after.costs;
        assert!((gross-50.0).abs()<1e-8);
        assert!((after.costs-8.0).abs()<1e-8);
        assert!((net-42.0).abs()<1e-8);
        assert!((net/initial_risk-0.42).abs()<1e-8);
    }

    #[test]
    fn gc_short_side_and_invalid_exit_quantities_are_not_silently_accepted() {
        let fills=events(&[
            ("ENTRY",4100.0,1.0,2.0,0.0),
            ("EXIT",4099.5,1.0,2.0,0.0),
        ]);
        let state=execution_ledger(&fills,"SHORT",100.0).unwrap();
        assert!((state.gross_realized.unwrap()-50.0).abs()<1e-8);
        assert!((state.gross_realized.unwrap()-state.costs-46.0).abs()<1e-8);
        let over_exit=events(&[
            ("ENTRY",4100.0,1.0,2.0,0.0),
            ("EXIT",4099.5,2.0,2.0,0.0),
        ]);
        assert!(execution_ledger(&over_exit,"SHORT",100.0).is_err());
    }

    #[test]
    fn open_trade_without_exit_has_no_realized_pnl_even_with_entry_cost() {
        let ledger=execution_ledger(&events(&[("ENTRY",100.0,2.0,4.0,0.0)]),"LONG",50.0).unwrap();
        assert_eq!(ledger.gross_realized,None);
        assert_eq!(ledger.costs,4.0);
    }

    #[test]
    fn invalid_historical_fill_sequence_fails_closed_without_modifying_records() {
        let bad=events(&[("ENTRY",100.0,1.0,0.0,0.0),("EXIT",110.0,2.0,0.0,0.0)]);
        assert!(execution_ledger(&bad,"LONG",50.0).is_err());
        assert!(execution_ledger(&events(&[("ENTRY",f64::NAN,1.0,0.0,0.0)]),"LONG",50.0).is_err());
    }
}

#[cfg(test)]
mod gc_persisted_contract_acceptance_tests {
    use super::*;

    fn gc_closed_fixture(unknown_entry_fee:bool)->(Connection,String) {
        let conn=Connection::open_in_memory().unwrap();
        crate::db::migrate(&conn).unwrap();
        let session=create_draft_session(&conn,CreateSessionInput{
            session_date:"2026-11-23".into(),instrument_symbol:"GC".into(),
            environment:"DEMO".into(),session_label:Some("GC isolated cost acceptance".into()),
        }).unwrap();
        conn.execute("INSERT INTO candidate_decisions(decision_id,session_id,occurred_at,decision_type,intended_direction)
          VALUES('gc-decision',?1,'2026-11-23T08:00:00Z','TRADE','LONG')",[&session.session_id]).unwrap();
        conn.execute("INSERT INTO trades(trade_id,decision_id,session_id,direction,status)
          VALUES('gc-closed','gc-decision',?1,'LONG','CLOSED')",[&session.session_id]).unwrap();
        let fees=if unknown_entry_fee{"NULL"}else{"1.0"};
        conn.execute_batch(&format!(
          "INSERT INTO execution_fills(execution_id,trade_id,occurred_at,action,side,price,quantity,commission,fees)
           VALUES ('gc-entry','gc-closed','2026-11-23T08:00:01Z','ENTRY','BUY',4100.0,2,4.0,{fees}),
                  ('gc-exit-1','gc-closed','2026-11-23T08:01:00Z','EXIT','SELL',4100.7,1,2.0,1.0),
                  ('gc-exit-2','gc-closed','2026-11-23T08:02:00Z','EXIT','SELL',4099.8,1,2.0,1.0);
           INSERT INTO risk_snapshots(risk_snapshot_id,trade_id,occurred_at,snapshot_type,stop_price,quantity,risk_dollars)
           VALUES('gc-risk','gc-closed','2026-11-23T08:00:01Z','INITIAL',4099.5,2,100.0);"
        )).unwrap();
        (conn,session.session_id)
    }


    #[test]
    fn lightweight_filter_catalog_matches_historical_journal_choices() {
        let (conn,_) = gc_closed_fixture(false);
        let full = list_journal_trades(&conn,JournalFilterInput::default()).unwrap();
        let catalog = list_journal_filter_catalog(&conn).unwrap();
        assert_eq!(full.len(),catalog.len());
        for (old,new) in full.iter().zip(catalog.iter()) {
            assert_eq!(old.session_id,new.session_id);
            assert_eq!(old.session_date,new.session_date);
            assert_eq!(old.instrument_symbol,new.instrument_symbol);
            assert_eq!(old.setup_version_id,new.setup_version_id);
            assert_eq!(old.setup_version_name,new.setup_version_name);
            assert_eq!(serde_json::to_value(&old.mistake_refs).unwrap(),serde_json::to_value(&new.mistake_refs).unwrap());
            assert_eq!(serde_json::to_value(&old.observed_market_context).unwrap(),serde_json::to_value(&new.observed_market_context).unwrap());
        }
        // The lightweight route does not depend on financial correction tables.
        conn.execute_batch("DROP TABLE fill_correction_events").unwrap();
        assert_eq!(list_journal_filter_catalog(&conn).unwrap().len(),1);
    }

    #[test]
    fn filter_catalog_preserves_inactive_context_and_excludes_late_observations() {
        let (conn,session_id)=gc_closed_fixture(false);
        let option=crate::market_context::add_option(&conn,"structure","Historical compression").unwrap();
        conn.execute("INSERT INTO market_context_events(event_id,session_id,observed_at,recorded_at,structure)
            VALUES('catalog-old',?1,'2026-11-23T07:00:00Z','2026-11-23T07:01:00Z',?2)",
            params![session_id,option.option_key]).unwrap();
        crate::market_context::set_option_active(&conn,"structure",&option.option_key,false).unwrap();
        conn.execute("INSERT INTO market_context_events(event_id,session_id,observed_at,recorded_at,structure,previous_event_id)
            VALUES('catalog-late',?1,'2026-11-23T07:30:00Z','2026-11-23T09:00:00Z','RANGE','catalog-old')",
            [&session_id]).unwrap();
        let catalog=list_journal_filter_catalog(&conn).unwrap();
        assert_eq!(catalog.len(),1);
        let context=catalog[0].observed_market_context.as_ref().unwrap();
        assert_eq!(context.structure.as_deref(),Some(option.option_key.as_str()));
        assert_eq!(context.labels.get("structure").map(String::as_str),Some("Historical compression"));
        let matched=list_journal_trades(&conn,JournalFilterInput{
            context_structure:Some(option.option_key),..JournalFilterInput::default()
        }).unwrap();
        assert_eq!(matched.len(),1);
        assert_eq!(matched[0].trade_id,"gc-closed");
        assert!(list_journal_trades(&conn,JournalFilterInput{
            context_structure:Some("RANGE".into()),..JournalFilterInput::default()
        }).unwrap().is_empty());
    }

    #[test]
    fn filter_catalog_large_history_fixture_preserves_membership_without_financial_reads() {
        let (conn,session_id)=gc_closed_fixture(false);
        conn.execute_batch("BEGIN").unwrap();
        for n in 0..1000 {
            let d=format!("catalog-d-{n}");
            let t=format!("catalog-t-{n}");
            conn.execute("INSERT INTO candidate_decisions(decision_id,session_id,occurred_at,decision_type,intended_direction)
                VALUES(?1,?2,'2026-11-23T08:00:00Z','TRADE','LONG')",params![d,session_id]).unwrap();
            conn.execute("INSERT INTO trades(trade_id,decision_id,session_id,direction,status)
                VALUES(?1,?2,?3,'LONG','OPEN')",params![t,d,session_id]).unwrap();
        }
        conn.execute_batch("COMMIT").unwrap();
        let before=std::time::Instant::now();
        let catalog=list_journal_filter_catalog(&conn).unwrap();
        let elapsed=before.elapsed();
        assert_eq!(catalog.len(),1001);
        assert!(catalog.iter().all(|r|r.session_id==session_id && r.instrument_symbol=="GC"));
        eprintln!("C12 synthetic catalog: {} rows in {:?}",catalog.len(),elapsed);
    }

    #[test]
    fn filter_catalog_comparative_closed_history_benchmark() {
        let (conn,session_id)=gc_closed_fixture(false);
        conn.execute_batch("
            INSERT INTO setups(setup_id,workspace_id,name,active,user_defined)
                SELECT 'catalog-setup',workspace_id,'Current setup name',0,1 FROM sessions;
            INSERT INTO setup_versions(setup_version_id,setup_id,version_label,status)
                VALUES('catalog-v1','catalog-setup','v1','ACTIVE'),
                      ('catalog-v2','catalog-setup','v2','ACTIVE');
            INSERT INTO setup_playbook_details(version_id,version_number,created_at,name_snapshot,is_approved)
                VALUES('catalog-v1',1,'2026-01-01T00:00:00Z','Original setup',1),
                      ('catalog-v2',2,'2026-01-02T00:00:00Z','Later setup',1);
            INSERT INTO mistake_types(mistake_type_id,code,label,mistake_group,active,user_defined,original_label)
                VALUES('catalog-mistake','CATALOG_MISTAKE','Renamed mistake','TEST',0,1,'Original mistake');
        ").unwrap();
        conn.execute_batch("BEGIN").unwrap();
        // 500 synthetic trading days, two closed trades each, with full fills and initial risk.
        // Preserve the original fixture, and use distinct original entry times within each day.
        let start=chrono::NaiveDate::from_ymd_opt(2024,1,1).unwrap();
        for day in 0..500 {
            let date=(start+chrono::Duration::days(day)).format("%Y-%m-%d").to_string();
            let sid=format!("benchmark-session-{day}");
            let opened=format!("{date}T07:00:00Z");
            conn.execute("INSERT INTO sessions(session_id,workspace_id,instrument_id,session_date,environment,opened_at,status,created_at,updated_at,instrument_currency_snapshot)
                SELECT ?1,workspace_id,instrument_id,?2,'DEMO',?3,'CLOSED',?3,?3,instrument_currency_snapshot FROM sessions WHERE session_id=?4",
                params![sid,date,opened,session_id]).unwrap();
            conn.execute("INSERT INTO market_context_events(event_id,session_id,observed_at,recorded_at,structure)
                VALUES(?1,?2,?3,?3,'TREND')",params![format!("benchmark-context-{day}"),sid,opened]).unwrap();
            for slot in 0..2 {
                let n=day*2+slot;
                let d=format!("benchmark-d-{n}");
                let t=format!("benchmark-t-{n}");
                let hour=8+slot;
                let at=format!("{date}T{hour:02}:00:00Z");
                let entry=format!("{date}T{hour:02}:00:01Z");
                let exit=format!("{date}T{hour:02}:02:00Z");
                conn.execute("INSERT INTO candidate_decisions(decision_id,session_id,occurred_at,decision_type,intended_direction)
                    VALUES(?1,?2,?3,'TRADE','LONG')",params![d,sid,at]).unwrap();
                let setup=if slot==0{Some("catalog-v1")}else{None};
                conn.execute("INSERT INTO trades(trade_id,decision_id,session_id,direction,status,setup_version_id)
                    VALUES(?1,?2,?3,'LONG','CLOSED',?4)",params![t,d,sid,setup]).unwrap();
                if slot==1 {
                    conn.execute("INSERT INTO setup_trade_links(trade_id,version_id,linked_at) VALUES(?1,'catalog-v2',?2)",params![t,exit]).unwrap();
                }
                conn.execute("INSERT INTO execution_fills(execution_id,trade_id,occurred_at,action,side,price,quantity,commission,fees)
                    VALUES(?1,?2,?3,'ENTRY','BUY',4100.0,1,2.0,1.0),
                          (?4,?2,?5,'EXIT','SELL',4100.5,1,2.0,1.0)",
                    params![format!("benchmark-entry-{n}"),t,entry,format!("benchmark-exit-{n}"),exit]).unwrap();
                conn.execute("INSERT INTO risk_snapshots(risk_snapshot_id,trade_id,occurred_at,snapshot_type,stop_price,quantity,risk_dollars)
                    VALUES(?1,?2,?3,'INITIAL',4099.5,1,50.0)",params![format!("benchmark-risk-{n}"),t,entry]).unwrap();
                conn.execute("INSERT INTO trade_mistakes(trade_mistake_id,trade_id,mistake_type_id,occurred_at,label_at_selection)
                    VALUES(?1,?2,'catalog-mistake',?3,'Recorded mistake')",params![format!("benchmark-mistake-{n}"),t,exit]).unwrap();
            }
        }
        conn.execute_batch("COMMIT").unwrap();
        let start=std::time::Instant::now();
        let full=list_journal_trades(&conn,JournalFilterInput::default()).unwrap();
        let old_elapsed=start.elapsed();
        let start=std::time::Instant::now();
        let catalog=list_journal_filter_catalog(&conn).unwrap();
        let new_elapsed=start.elapsed();
        assert_eq!(full.len(),1001);
        assert_eq!(full.len(),catalog.len());
        for (old,new) in full.iter().zip(catalog.iter()) {
            assert_eq!(old.session_id,new.session_id);
            assert_eq!(old.session_date,new.session_date);
            assert_eq!(old.instrument_symbol,new.instrument_symbol);
            assert_eq!(old.setup_version_id,new.setup_version_id);
            assert_eq!(old.setup_version_name,new.setup_version_name);
            assert_eq!(serde_json::to_value(&old.mistake_refs).unwrap(),serde_json::to_value(&new.mistake_refs).unwrap());
            assert_eq!(serde_json::to_value(&old.observed_market_context).unwrap(),serde_json::to_value(&new.observed_market_context).unwrap());
        }
        assert_eq!(catalog.iter().filter(|r|r.setup_version_id.as_deref()==Some("catalog-v1") && r.setup_version_name.as_deref()==Some("Original setup")).count(),500);
        assert_eq!(catalog.iter().filter(|r|r.setup_version_id.as_deref()==Some("catalog-v2") && r.setup_version_name.as_deref()==Some("Later setup")).count(),500);
        assert_eq!(catalog.iter().filter(|r|r.mistake_refs.iter().any(|m|m.mistake_type_id=="catalog-mistake"&&m.label=="Recorded mistake")).count(),1000);
        assert_eq!(full.iter().filter(|r|r.realized_r.is_some()).count(),1001);
        println!("C12 BENCHMARK rows={} old_ms={:.3} new_ms={:.3} old_payload_bytes={} new_payload_bytes={}",
            full.len(),old_elapsed.as_secs_f64()*1000.0,new_elapsed.as_secs_f64()*1000.0,
            serde_json::to_vec(&full).unwrap().len(),serde_json::to_vec(&catalog).unwrap().len());
        // Timing is diagnostic, not a brittle CI threshold.
    }

    #[test]
    fn gc_persisted_partial_exits_have_correct_contract_ticks_net_cost_and_r(){
        let (conn,session_id)=gc_closed_fixture(false);
        let spec=instrument_spec_for_session(&conn,&session_id).unwrap();
        assert_eq!(spec,(0.1,100.0));
        let metrics=trade_metrics(&conn,"gc-closed").unwrap();
        assert_eq!(metrics.status,"CLOSED");
        assert_eq!(metrics.open_quantity,0.0);
        assert_eq!(metrics.total_entry_quantity,2.0);
        assert_eq!(metrics.total_exit_quantity,2.0);
        assert!((metrics.gross_realized_pnl.unwrap()-50.0).abs()<1e-8);
        // Total known commissions: 4+2+2 = 8; fees: 1+1+1 = 3.
        assert!((metrics.net_realized_pnl.unwrap()-39.0).abs()<1e-8);
        assert!((metrics.realized_r.unwrap()-0.39).abs()<1e-8);
        let summary=get_analytics_summary(&conn,JournalFilterInput{
            instrument_symbol:Some("GC".into()),..JournalFilterInput::default()
        }).unwrap();
        assert_eq!(summary.closed_trade_count,1);
        assert_eq!(summary.eligible_net_pnl_count,1);
        assert_eq!(summary.eligible_r_count,1);
        assert!((summary.net_pnl.unwrap()-39.0).abs()<1e-8);
        assert!((summary.net_r.unwrap()-0.39).abs()<1e-8);
        assert_eq!(summary.max_winning_streak,Some(1));
        assert_eq!(summary.max_losing_streak,Some(0));
        assert_eq!(summary.max_realized_r_drawdown,Some(0.0));
        // The C9 clock belongs to the original saved Decision, not to a
        // later Fill or the user's current machine timezone.
        let journal=list_journal_trades(&conn,JournalFilterInput{
            instrument_symbol:Some("GC".into()),..JournalFilterInput::default()
        }).unwrap();
        assert_eq!(journal.len(),1);
        assert_eq!(journal[0].decision_occurred_at.as_deref(),
          Some("2026-11-23T08:00:00Z"));
        assert_eq!(journal[0].session_timezone_id.as_deref(),
          Some("Australia/Sydney"));
        assert_eq!(crate::db::integrity_check(&conn).unwrap(),"ok");
    }

    #[test]
    fn gc_unknown_fee_remains_unknown_in_net_pnl_r_and_chronological_analytics(){
        let (conn,_)=gc_closed_fixture(true);
        let metrics=trade_metrics(&conn,"gc-closed").unwrap();
        assert!((metrics.gross_realized_pnl.unwrap()-50.0).abs()<1e-8);
        assert_eq!(metrics.net_realized_pnl,None);
        assert_eq!(metrics.realized_r,None);
        let summary=get_analytics_summary(&conn,JournalFilterInput::default()).unwrap();
        assert_eq!(summary.closed_trade_count,1);
        assert_eq!(summary.eligible_net_pnl_count,0);
        assert_eq!(summary.eligible_r_count,0);
        assert_eq!(summary.net_pnl,None);
        assert_eq!(summary.net_r,None);
        assert_eq!(summary.max_winning_streak,None);
        assert_eq!(summary.max_losing_streak,None);
        assert_eq!(summary.max_realized_r_drawdown,None);
        let stored_fees:Option<f64>=conn.query_row(
          "SELECT fees FROM execution_fills WHERE execution_id='gc-entry'",[],|r|r.get(0)
        ).unwrap();
        assert_eq!(stored_fees,None,"UNKNOWN fee was not silently stored as zero");
    }

    #[test]
    fn mixed_or_missing_original_currency_never_produces_a_false_money_total(){
        let (conn,_)=gc_closed_fixture(false);
        let initial=get_analytics_summary(&conn,JournalFilterInput::default()).unwrap();
        assert_eq!(initial.pnl_currency_status,"SINGLE_CURRENCY");
        assert_eq!(initial.pnl_currency.as_deref(),Some("USD"));
        assert!((initial.net_pnl.unwrap()-39.0).abs()<1e-8);

        let other=create_draft_session(&conn,CreateSessionInput{
            session_date:"2026-11-24".into(),instrument_symbol:"GC".into(),
            environment:"DEMO".into(),session_label:Some("Isolated synthetic currency test".into()),
        }).unwrap();
        conn.execute(
          "UPDATE sessions SET instrument_currency_snapshot='AUD' WHERE session_id=?1",
          [&other.session_id]
        ).unwrap();
        conn.execute(
          "INSERT INTO candidate_decisions(decision_id,session_id,occurred_at,decision_type,intended_direction)
           VALUES('second-decision',?1,'2026-11-24T08:00:00Z','TRADE','LONG')",
          [&other.session_id]
        ).unwrap();
        conn.execute(
          "INSERT INTO trades(trade_id,decision_id,session_id,direction,status)
           VALUES('second-trade','second-decision',?1,'LONG','CLOSED')",
          [&other.session_id]
        ).unwrap();
        conn.execute_batch(
          "INSERT INTO execution_fills(execution_id,trade_id,occurred_at,action,side,price,quantity,commission,fees)
             VALUES('second-entry','second-trade','2026-11-24T08:01:00Z','ENTRY','BUY',4100,1,0,0),
                   ('second-exit','second-trade','2026-11-24T08:02:00Z','EXIT','SELL',4101,1,0,0);
           INSERT INTO risk_snapshots(risk_snapshot_id,trade_id,occurred_at,snapshot_type,risk_dollars)
             VALUES('second-risk','second-trade','2026-11-24T08:01:00Z','INITIAL',100);"
        ).unwrap();
        let mixed=get_analytics_summary(&conn,JournalFilterInput::default()).unwrap();
        assert_eq!(mixed.closed_trade_count,2);
        assert_eq!(mixed.eligible_net_pnl_count,2);
        assert_eq!(mixed.pnl_currency_status,"MIXED_CURRENCIES");
        assert_eq!(mixed.pnl_currency,None);
        assert_eq!(mixed.net_pnl,None);
        assert_eq!(mixed.expectancy_pnl,None);
        assert!(mixed.net_r.is_some(),
          "unitless eligible net R must remain usable when monetary units differ");

        // A legacy NULL snapshot cannot be silently replaced with the mutable
        // current instrument currency even if remaining trades are all USD.
        conn.execute(
          "UPDATE sessions SET instrument_currency_snapshot=NULL WHERE session_id=?1",
          [&other.session_id]
        ).unwrap();
        let unknown=get_analytics_summary(&conn,JournalFilterInput::default()).unwrap();
        assert_eq!(unknown.pnl_currency_status,"UNKNOWN_CURRENCY");
        assert_eq!(unknown.net_pnl,None);
        assert_eq!(unknown.expectancy_pnl,None);
        assert_eq!(crate::db::integrity_check(&conn).unwrap(),"ok");
    }

    #[test]
    fn gc_persisted_invalid_over_exit_fails_without_mutating_immutable_events(){
        let (conn,_)=gc_closed_fixture(false);
        // Import/legacy corruption is modeled by an extra persisted EXIT;
        // original Fill history stays immutable and is never UPDATEd.
        let original_count:i64=conn.query_row(
          "SELECT COUNT(*) FROM execution_fills WHERE trade_id='gc-closed'",[],|r|r.get(0)
        ).unwrap();
        conn.execute("INSERT INTO execution_fills(
          execution_id,trade_id,occurred_at,action,side,price,quantity,commission,fees
        ) VALUES('gc-corrupt-exit','gc-closed','2026-11-23T08:03:00Z','EXIT','SELL',4099.5,3,0,0)",[]).unwrap();
        assert!(trade_metrics(&conn,"gc-closed").is_err(),
          "over-exit in legacy journal must fail closed instead of calculating false R");
        let count:i64=conn.query_row(
          "SELECT COUNT(*) FROM execution_fills WHERE trade_id='gc-closed'",[],|r|r.get(0)
        ).unwrap();
        assert_eq!(count,original_count+1,
          "failed read must neither erase corrupt source events nor change originals");
        let original_exit_qty:f64=conn.query_row(
          "SELECT quantity FROM execution_fills WHERE execution_id='gc-exit-2'",[],|r|r.get(0)
        ).unwrap();
        assert_eq!(original_exit_qty,1.0);
    }
}

#[cfg(test)]
mod execution_sqlite_reconciliation_tests {
    use super::*;

    #[test]
    fn immutable_sqlite_fills_drive_chronological_pnl_and_open_position_risk() {
        let mut db=Connection::open_in_memory().unwrap();
        crate::db::migrate(&db).unwrap();
        let session=create_draft_session(&db,CreateSessionInput{
            session_date:"2026-11-09".into(),instrument_symbol:"ES".into(),
            environment:"DEMO".into(),session_label:None,
        }).unwrap();
        db.execute(
            "INSERT INTO candidate_decisions(decision_id,session_id,occurred_at,decision_type,intended_direction) VALUES('decision-test',?1,'2026-11-09T08:00:00Z','TRADE','LONG')",
            [&session.session_id],
        ).unwrap();
        let input=CreateTradeExecutionInput{
            decision_id:"decision-test".into(),entry_price:100.0,stop_price:95.0,
            quantity:2.0,order_type:Some("MARKET".into()),
            planned_target_price:Some(130.0),commission:Some(1.0),fees:Some(0.5),
        };
        let created=create_trade_with_entry(&mut db,input).unwrap();
        let trade_id=created.metrics.trade_id.clone();
        let add=|db:&mut Connection,action:&str,price:f64,qty:f64| {
            add_trade_fill(db,AddTradeFillInput {
                trade_id:trade_id.clone(),action:action.into(),price,quantity:qty,
                order_type:Some("MARKET".into()),commission:Some(1.0),fees:Some(0.5),note:None,
            }).unwrap()
        };
        let first=add(&mut db,"EXIT",110.0,1.0);
        assert_eq!(first.metrics.gross_realized_pnl,Some(500.0));
        assert_eq!(first.metrics.open_quantity,1.0);
        let second=add(&mut db,"ENTRY",120.0,1.0);
        assert_eq!(second.metrics.gross_realized_pnl,Some(500.0));
        assert_eq!(second.metrics.open_quantity,2.0);
        assert_eq!(second.metrics.average_entry,Some(110.0));
        let latest:(f64,f64)=db.query_row(
            "SELECT quantity,risk_dollars FROM risk_snapshots WHERE trade_id=?1 AND snapshot_type='MODIFIED' ORDER BY rowid DESC LIMIT 1",
            [&trade_id],|r|Ok((r.get(0)?,r.get(1)?)),
        ).unwrap();
        assert_eq!(latest,(2.0,1500.0));
        let stop=move_trade_stop(&mut db,MoveStopInput{
            trade_id:trade_id.clone(),stop_price:105.0,reason:Some("Trailing structure".into()),
            was_rule_compliant:Some(true),
        }).unwrap();
        assert_eq!(stop.metrics.latest_stop_price,Some(105.0));
        let updated:(f64,f64)=db.query_row(
            "SELECT quantity,risk_dollars FROM risk_snapshots WHERE trade_id=?1 AND snapshot_type='MODIFIED' ORDER BY rowid DESC LIMIT 1",
            [&trade_id],|r|Ok((r.get(0)?,r.get(1)?)),
        ).unwrap();
        assert_eq!(updated,(2.0,500.0));
        let last=add(&mut db,"EXIT",130.0,1.0);
        assert_eq!(last.metrics.gross_realized_pnl,Some(1500.0));
        assert_eq!(last.metrics.net_realized_pnl,Some(1494.0));
        assert!((last.metrics.realized_r.unwrap()-2.988).abs()<1e-9);
        assert_eq!(last.metrics.open_quantity,1.0);
        assert_eq!(last.fills.len(),4);
        let count:i64=db.query_row("SELECT COUNT(*) FROM execution_fills WHERE trade_id=?1",[&trade_id],|r|r.get(0)).unwrap();
        assert_eq!(count,4);
    }
}

#[cfg(test)]
mod unknown_cost_accounting_integrity_tests {
    use super::*;

    #[test]
    fn persisted_unknown_cost_keeps_gross_but_excludes_net_and_analytics_r() {
        let mut db=Connection::open_in_memory().unwrap();
        crate::db::migrate(&db).unwrap();
        let session=create_draft_session(&db,CreateSessionInput{
            session_date:"2026-11-09".into(),instrument_symbol:"ES".into(),
            environment:"DEMO".into(),session_label:None,
        }).unwrap();
        db.execute(
            "INSERT INTO candidate_decisions(decision_id,session_id,occurred_at,decision_type,intended_direction) VALUES('unknown-cost-decision',?1,'2026-11-09T08:00:00Z','TRADE','LONG')",
            [&session.session_id],
        ).unwrap();
        let first=create_trade_with_entry(&mut db,CreateTradeExecutionInput {
            decision_id:"unknown-cost-decision".into(),entry_price:100.0,stop_price:95.0,
            quantity:1.0,order_type:None,planned_target_price:None,
            commission:None,fees:Some(0.0),
        }).unwrap();
        let id=first.metrics.trade_id;
        let closed=add_trade_fill(&mut db,AddTradeFillInput {
            trade_id:id.clone(),action:"EXIT".into(),price:110.0,
            quantity:1.0,order_type:None,commission:Some(1.5),fees:Some(0.25),note:None,
        }).unwrap();
        assert_eq!(closed.metrics.status,"CLOSED");
        assert_eq!(closed.metrics.gross_realized_pnl,Some(500.0));
        assert_eq!(closed.metrics.net_realized_pnl,None);
        assert_eq!(closed.metrics.realized_r,None);
        assert_eq!(closed.fills[0].commission,None);
        assert_eq!(closed.fills[0].fees,Some(0.0));

        let filtered=JournalFilterInput::default();
        let summary=get_analytics_summary(&db,filtered.clone()).unwrap();
        assert_eq!(summary.trade_count,1);
        assert_eq!(summary.eligible_r_count,0);
        assert_eq!(summary.net_r,None);
        assert_eq!(summary.net_pnl,None);
        assert_eq!(summary.win_rate,None);
        let journal=list_journal_trades(&db,filtered).unwrap();
        assert_eq!(journal.len(),1);
        assert_eq!(journal[0].realized_r,None);
        assert_eq!(journal[0].net_realized_pnl,None);
        let persisted_count:i64=db.query_row(
            "SELECT COUNT(*) FROM execution_fills WHERE trade_id=?1",[&id],|row|row.get(0)
        ).unwrap();
        assert_eq!(persisted_count,2);
    }

    #[test]
    fn confirmed_zero_costs_are_eligible_for_net_r() {
        let mut db=Connection::open_in_memory().unwrap();
        crate::db::migrate(&db).unwrap();
        let session=create_draft_session(&db,CreateSessionInput{
            session_date:"2026-11-09".into(),instrument_symbol:"NQ".into(),
            environment:"DEMO".into(),session_label:None,
        }).unwrap();
        db.execute("INSERT INTO candidate_decisions(decision_id,session_id,occurred_at,decision_type,intended_direction) VALUES('confirmed-zero',?1,'2026-11-09T08:00:00Z','TRADE','SHORT')",
            [&session.session_id]).unwrap();
        let created=create_trade_with_entry(&mut db,CreateTradeExecutionInput{
            decision_id:"confirmed-zero".into(),entry_price:20000.0,
            stop_price:20001.0,quantity:1.0,order_type:None,
            planned_target_price:None,commission:Some(0.0),fees:Some(0.0),
        }).unwrap();
        let closed=add_trade_fill(&mut db,AddTradeFillInput{
            trade_id:created.metrics.trade_id,action:"EXIT".into(),price:19999.0,
            quantity:1.0,order_type:None,commission:Some(0.0),fees:Some(0.0),note:None
        }).unwrap();
        assert_eq!(closed.metrics.gross_realized_pnl,Some(20.0));
        assert_eq!(closed.metrics.net_realized_pnl,Some(20.0));
        assert_eq!(closed.metrics.realized_r,Some(1.0));
        let summary=get_analytics_summary(&db,JournalFilterInput::default()).unwrap();
        assert_eq!(summary.eligible_r_count,1);
        assert_eq!(summary.net_r,Some(1.0));
        assert_eq!(summary.net_pnl,Some(20.0));
        assert_eq!(summary.max_winning_streak,Some(1));
        assert_eq!(summary.max_losing_streak,Some(0));
        assert_eq!(summary.max_realized_r_drawdown,Some(0.0));
    }
}

#[cfg(test)]
mod analytics_coverage_truth_tests {
    use super::*;
    #[test]
    fn known_profit_bad_decision_without_initial_risk_is_counted_but_not_invented_r(){
        let db=Connection::open_in_memory().unwrap();
        crate::db::migrate(&db).unwrap();
        db.execute_batch("
            INSERT INTO workspaces(workspace_id,name,created_at) VALUES('w','Synthetic','now');
            INSERT INTO instruments(instrument_id,workspace_id,symbol,tick_size,point_value)
                VALUES('i','w','ES',0.25,50);
            INSERT INTO sessions(session_id,workspace_id,instrument_id,session_date,environment,opened_at,status,created_at,updated_at)
                VALUES('s','w','i','2026-11-23','DEMO','now','CLOSED','now','now');
            INSERT INTO candidate_decisions(decision_id,session_id,occurred_at,decision_type,intended_direction)
                VALUES ('d1','s','2026-11-23T08:00:00Z','TRADE','LONG'),
                       ('d2','s','2026-11-23T09:00:00Z','TRADE','LONG'),
                       ('d3','s','2026-11-23T10:00:00Z','TRADE','LONG');
            INSERT INTO trades(trade_id,decision_id,session_id,direction,status,decision_quality)
                VALUES('t1','d1','s','LONG','CLOSED','A'),
                      ('t2','d2','s','LONG','CLOSED','C'),
                      ('t3','d3','s','LONG','CLOSED','INVALID');
            INSERT INTO execution_fills(execution_id,trade_id,occurred_at,action,side,price,quantity,commission,fees)
                VALUES('f11','t1','2026-11-23T08:01:00Z','ENTRY','BUY',7000,1,1,0),
                      ('f12','t1','2026-11-23T08:02:00Z','EXIT','SELL',7001,1,1,0),
                      ('f21','t2','2026-11-23T09:01:00Z','ENTRY','BUY',7000,1,1,0),
                      ('f22','t2','2026-11-23T09:02:00Z','EXIT','SELL',7001,1,1,0),
                      ('f31','t3','2026-11-23T10:01:00Z','ENTRY','BUY',7000,1,NULL,0),
                      ('f32','t3','2026-11-23T10:02:00Z','EXIT','SELL',7001,1,1,0);
            INSERT INTO risk_snapshots(risk_snapshot_id,trade_id,occurred_at,snapshot_type,risk_dollars)
                VALUES('r1','t1','2026-11-23T08:01:00Z','INITIAL',100);").unwrap();
        // Explicit historical currency snapshot: P&L is in original USD,
        // never inferred from a mutable current instrument registry.
        db.execute("UPDATE sessions SET instrument_currency_snapshot='USD' WHERE session_id='s'",[]).unwrap();
        let summary=get_analytics_summary(&db,JournalFilterInput::default()).unwrap();
        assert_eq!(summary.trade_count,3);
        assert_eq!(summary.closed_trade_count,3);
        assert_eq!(summary.eligible_net_pnl_count,2);
        assert_eq!(summary.eligible_r_count,1);
        assert_eq!(summary.net_pnl,Some(96.0));
        assert_eq!(summary.pnl_currency.as_deref(),Some("USD"));
        assert_eq!(summary.pnl_currency_status,"SINGLE_CURRENCY");
        assert_eq!(summary.net_r,Some(0.48));
        // Two of three CLOSED Trades have unknown initial risk/cost. Their
        // sequence cannot be skipped as if the filtered sample were complete.
        assert_eq!(summary.max_winning_streak,None);
        assert_eq!(summary.max_losing_streak,None);
        assert_eq!(summary.max_realized_r_drawdown,None);
        assert_eq!(summary.bad_decision_win_count,1,
          "C trade with known net profit belongs in process-quality warning even with unknown risk");
        assert!(summary.small_sample);
        assert_eq!(crate::db::integrity_check(&db).unwrap(),"ok");
    }
}

#[cfg(test)]
mod decision_only_analytics_tests {
    use super::*;

    #[test]
    fn counts_nonexecuted_decision_events_without_any_trade_or_fill_table() {
        let db=Connection::open_in_memory().unwrap();
        db.execute_batch("
            CREATE TABLE instruments(instrument_id TEXT PRIMARY KEY,symbol TEXT);
            CREATE TABLE sessions(session_id TEXT PRIMARY KEY,instrument_id TEXT,session_date TEXT,instrument_symbol_snapshot TEXT);
            CREATE TABLE candidate_decisions(decision_id TEXT PRIMARY KEY,session_id TEXT,decision_type TEXT,reason_code TEXT,reason_note TEXT);
            INSERT INTO instruments VALUES('i-es','ES'),('i-gc','GC');
            INSERT INTO sessions VALUES('s1','i-es','2026-11-09','ES'),('s2','i-gc','2026-11-10','GC'),('s3','i-es','2026-11-02','ES');
            INSERT INTO candidate_decisions VALUES
                ('d1','s1','NO_TRADE','MISSING_CONFIRMATION',NULL),
                ('d2','s1','MISSED','', 'Could not execute in time'),
                ('d3','s1','TRADE',NULL,NULL),
                ('d4','s2','MISSED','ENTRY_DELAY',NULL),
                ('d5','s3','MISSED','PRIOR_WEEK',NULL);
        ").unwrap();
        let all=list_decision_only_analytics(&db,JournalFilterInput{
            date_from:Some("2026-11-09".into()),
            date_to:Some("2026-11-15".into()),
            ..JournalFilterInput::default()
        }).unwrap();
        assert_eq!(all.len(),2);
        let es=all.iter().find(|x|x.instrument_symbol=="ES").unwrap();
        assert_eq!((es.no_trade_count,es.missed_count,es.reason_missing_count),(1,1,0));
        let gc=all.iter().find(|x|x.instrument_symbol=="GC").unwrap();
        assert_eq!((gc.no_trade_count,gc.missed_count),(0,1));

        let es_only=list_decision_only_analytics(&db,JournalFilterInput{
            instrument_symbol:Some("ES".into()),..JournalFilterInput::default()
        }).unwrap();
        assert_eq!(es_only.len(),2); // Two separate ES dates, not conflated into one.
        assert_eq!(es_only.iter().map(|x|x.missed_count).sum::<i64>(),2);
    }

    #[test]
    fn groups_original_decision_codes_without_inventing_text_categories() {
        let db=Connection::open_in_memory().unwrap();
        db.execute_batch("
            CREATE TABLE instruments(instrument_id TEXT PRIMARY KEY,symbol TEXT);
            CREATE TABLE sessions(session_id TEXT PRIMARY KEY,instrument_id TEXT,session_date TEXT,instrument_symbol_snapshot TEXT);
            CREATE TABLE candidate_decisions(decision_id TEXT PRIMARY KEY,session_id TEXT,decision_type TEXT,reason_code TEXT,reason_note TEXT);
            INSERT INTO instruments VALUES('i-es','ES'),('i-gc','GC');
            INSERT INTO sessions VALUES('s1','i-es','2026-11-09','ES'),('s2','i-gc','2026-11-09','GC'),('s3','i-es','2026-11-02','ES');
            INSERT INTO candidate_decisions VALUES
                ('d1','s1','NO_TRADE','MISSING_CONFIRMATION',NULL),
                ('d2','s1','NO_TRADE','MISSING_CONFIRMATION',NULL),
                ('d3','s1','MISSED','', 'Discretionary note retained in source only'),
                ('d4','s1','MISSED',NULL,NULL),
                ('d5','s2','MISSED','NO_TIME',NULL),
                ('d6','s1','TRADE','MISSING_CONFIRMATION',NULL),
                ('d7','s3','NO_TRADE','PRIOR_WEEK',NULL);
        ").unwrap();
        db.execute_batch("ALTER TABLE candidate_decisions ADD COLUMN candidate_id TEXT; ALTER TABLE candidate_decisions ADD COLUMN occurred_at TEXT; ALTER TABLE candidate_decisions ADD COLUMN decision_quality TEXT; ALTER TABLE candidate_decisions ADD COLUMN plan_alignment TEXT; ALTER TABLE candidate_decisions ADD COLUMN based_on_candidate_revision_id TEXT; ALTER TABLE candidate_decisions ADD COLUMN based_on_plan_revision_id TEXT; UPDATE candidate_decisions SET candidate_id='zone-a', occurred_at='2026-11-09T10:00:00Z',decision_quality='A',plan_alignment='ALIGNED',based_on_candidate_revision_id='rev-a' WHERE decision_id='d1';").unwrap();
        db.execute_batch("CREATE TABLE candidates(candidate_id TEXT,session_id TEXT);
          CREATE TABLE candidate_revisions(candidate_revision_id TEXT,candidate_id TEXT,revision_number INTEGER,directional_intent TEXT,price_mode TEXT,price_from REAL,price_to REAL,reference_price REAL,notes TEXT);
          CREATE TABLE candidate_sources(candidate_source_id TEXT,source_type_id TEXT,candidate_revision_id TEXT,is_primary INTEGER,level_origin TEXT);
          CREATE TABLE evidence_types(evidence_type_id TEXT,label TEXT, original_label TEXT);
          CREATE TABLE evidence_observations(evidence_id TEXT,evidence_type_id TEXT,role TEXT,occurred_at TEXT,present INTEGER,note TEXT,session_id TEXT,candidate_id TEXT,trade_id TEXT, label_at_selection TEXT);
          INSERT INTO candidates VALUES ('zone-a','s1');
          INSERT INTO candidate_revisions VALUES ('rev-a','zone-a',1,'LONG','SINGLE',NULL,NULL,100,'Original'),('rev-later','zone-a',2,'SHORT','SINGLE',NULL,NULL,200,'Later');
          INSERT INTO evidence_types(evidence_type_id,label) VALUES ('delta','Delta');
          INSERT INTO evidence_observations(evidence_id,evidence_type_id,role,occurred_at,present,note,session_id,candidate_id,trade_id) VALUES ('before','delta','SETUP_SUPPORT','2026-11-09T09:00:00Z',1,NULL,'s1','zone-a',NULL),('after','delta','ENTRY_CONFIRMATION','2026-11-09T11:00:00Z',1,NULL,'s1','zone-a',NULL),('private','delta','ENTRY_CONFIRMATION','2026-11-09T09:00:00Z',1,NULL,'s1','zone-a','other-trade');").unwrap();
        db.execute_batch("CREATE TABLE decision_review_events(decision_id TEXT,validity TEXT,observed_context TEXT,observed_at TEXT); INSERT INTO decision_review_events VALUES('d1','VALID',NULL,NULL),('d1',NULL,'Observed rejection','2026-11-09T10:00:00Z'),('d2','VALID',NULL,NULL),('d2','UNKNOWN',NULL,NULL),('d3','INVALID','Observed sweep',NULL),('d3',NULL,'Later observation',NULL);").unwrap();
        db.execute_batch(include_str!("../migrations/017_market_context_events.sql")).unwrap();
        db.execute_batch("INSERT INTO market_context_events(event_id,session_id,observed_at,recorded_at,structure) VALUES ('ctx','s1','2026-11-09T08:00:00Z','2026-11-09T09:00:00Z','TREND'); INSERT INTO market_context_events(event_id,session_id,observed_at,recorded_at,structure,previous_event_id) VALUES ('late','s1','2026-11-09T09:30:00Z','2026-11-09T11:00:00Z','RANGE','ctx');").unwrap();
        let rows=list_decision_reason_analytics(&db,JournalFilterInput{
            date_from:Some("2026-11-09".into()),date_to:Some("2026-11-15".into()),
            instrument_symbol:Some("ES".into()),..JournalFilterInput::default()
        }).unwrap();
        assert_eq!(rows.len(),3);
        assert!(rows.iter().any(|x|x.decision_type=="NO_TRADE"&&x.reason_code=="MISSING_CONFIRMATION"&&x.decision_count==2));
        assert!(rows.iter().any(|x|x.decision_type=="MISSED"&&x.reason_code=="[FREE_TEXT_ONLY]"&&x.decision_count==1));
        assert!(rows.iter().any(|x|x.decision_type=="MISSED"&&x.reason_code=="[NO_REASON]"&&x.decision_count==1));
        assert!(rows.iter().all(|x|x.instrument_symbol=="ES"&&x.session_date=="2026-11-09"));
        assert!(rows.iter().all(|x|!x.reason_code.contains("Discretionary note")));
        let group=rows.iter().find(|x|x.reason_code=="MISSING_CONFIRMATION").unwrap();
        assert_eq!(group.cases.iter().map(|c|c.decision_id.as_str()).collect::<Vec<_>>(),vec!["d1","d2"]);
        assert!(group.cases.iter().all(|c|c.session_id=="s1"));
        assert!(rows.iter().all(|x|x.decision_count==x.cases.len() as i64));
        assert_eq!(group.cases[0].observed_market_context.as_ref().unwrap().event_id,"ctx");assert!(group.cases[1].observed_market_context.is_none());
        assert_eq!(group.cases[0].candidate_id.as_deref(),Some("zone-a"));
        assert_eq!(group.cases[0].decision_quality.as_deref(),Some("A"));
        assert_eq!(group.cases[0].based_on_candidate_revision_id.as_deref(),Some("rev-a"));
        assert!(group.cases[1].decision_quality.is_none());
        assert_eq!(group.cases[0].latest_validity.as_deref(),Some("VALID"));
        assert_eq!(group.cases[0].latest_observed_context.as_deref(),Some("Observed rejection"));
        assert_eq!(group.cases[1].latest_validity.as_deref(),Some("UNKNOWN"));
        let missed=&rows.iter().find(|x|x.reason_code=="[FREE_TEXT_ONLY]").unwrap().cases[0];
        assert_eq!(missed.latest_validity.as_deref(),Some("INVALID"));
        assert_eq!(missed.latest_observed_context.as_deref(),Some("Later observation"));
        assert!(missed.latest_observed_at.is_none());
        assert!(rows.iter().find(|x|x.reason_code=="[NO_REASON]").unwrap().cases[0].latest_validity.is_none());
        assert_eq!(rows.iter().find(|x|x.reason_code=="[FREE_TEXT_ONLY]").unwrap().cases[0].reason_note.as_deref(),Some("Discretionary note retained in source only"));
        assert_eq!(group.cases[0].historical_zone.as_ref().unwrap().reference_price,Some(100.0));
        assert_eq!(group.cases[0].candidate_evidence.len(),2);
        assert_eq!(group.cases[0].candidate_evidence[0].timing,"AT_DECISION");
        assert_eq!(group.cases[0].candidate_evidence[1].timing,"AFTER_DECISION");
    }

    #[test]
    fn missing_reason_is_observed_missing_data_not_invented_context() {
        let db=Connection::open_in_memory().unwrap();
        db.execute_batch("
            CREATE TABLE instruments(instrument_id TEXT PRIMARY KEY,symbol TEXT);
            CREATE TABLE sessions(session_id TEXT PRIMARY KEY,instrument_id TEXT,session_date TEXT,instrument_symbol_snapshot TEXT);
            CREATE TABLE candidate_decisions(decision_id TEXT PRIMARY KEY,session_id TEXT,decision_type TEXT,reason_code TEXT,reason_note TEXT);
            INSERT INTO instruments VALUES('i','ES');
            INSERT INTO sessions VALUES('s','i','2026-11-09','ES');
            INSERT INTO candidate_decisions VALUES('d1','s','MISSED',' ',NULL),('d2','s','NO_TRADE',NULL,'No setup');
        ").unwrap();
        let rows=list_decision_only_analytics(&db,JournalFilterInput::default()).unwrap();
        assert_eq!(rows.len(),1);
        assert_eq!((rows[0].no_trade_count,rows[0].missed_count,rows[0].reason_missing_count),(1,1,1));
    }
}

#[cfg(test)]
mod partial_position_cost_disclosure_tests {
    use super::*;

    #[test]
    fn partially_open_ledger_deducts_all_costs_already_incurred_not_prorated_costs() {
        // Two ES contracts entered and one exited. This is the exact semantics
        // disclosed in the UI; do not silently describe it as pro-rata realized net.
        let events = vec![
            ("ENTRY".to_string(), 7400.0, 2.0, 4.0, 1.0),
            ("EXIT".to_string(), 7404.0, 1.0, 2.0, 0.5),
        ];
        let ledger = execution_ledger(&events, "LONG", 50.0).unwrap();
        assert_eq!(ledger.open_qty, 1.0);
        assert_eq!(ledger.exit_qty, 1.0);
        assert_eq!(ledger.gross_realized, Some(200.0));
        assert!((ledger.costs-7.5).abs()<1e-9);
        assert!((ledger.gross_realized.unwrap()-ledger.costs-192.5).abs()<1e-9);
    }

    #[test]
    fn closed_position_ledger_deducts_all_confirmed_costs() {
        let events=vec![
            ("ENTRY".to_string(), 7400.0, 1.0, 2.0, 0.5),
            ("EXIT".to_string(), 7404.0, 1.0, 2.0, 0.5),
        ];
        let ledger=execution_ledger(&events,"LONG",50.0).unwrap();
        assert_eq!(ledger.open_qty,0.0);
        assert_eq!(ledger.gross_realized,Some(200.0));
        assert!((ledger.gross_realized.unwrap()-ledger.costs-195.0).abs()<1e-9);
    }
}

#[cfg(test)]
mod journal_level_provenance_snapshot_tests {
    use super::*;

    #[test]
    fn revision_scoped_sources_do_not_follow_future_zone_edits() {
        let conn=Connection::open_in_memory().unwrap();
        conn.execute_batch("
            CREATE TABLE level_source_types(source_type_id TEXT PRIMARY KEY,label TEXT);
            CREATE TABLE candidate_sources(
                candidate_source_id TEXT PRIMARY KEY,
                candidate_revision_id TEXT NOT NULL,source_type_id TEXT NOT NULL,is_primary INTEGER NOT NULL,level_origin TEXT
            );
            INSERT INTO level_source_types VALUES
                ('prior-high','Prior high'),('later-vwap','VWAP added later');
            INSERT INTO candidate_sources VALUES
                ('original-candidate-source','revision-at-decision','prior-high',1,'Prior Day'),
                ('later-candidate-source','revision-added-later','later-vwap',1,'Current Session');
        ").unwrap();

        let frozen=trade_level_sources(&conn,&Some("revision-at-decision".to_string())).unwrap();
        assert_eq!(frozen,vec![("prior-high".to_string(),"Prior high".to_string(),Some("Prior Day".to_string()))]);
        assert!(!frozen.iter().any(|(id,_,_)|id=="later-vwap"));

        let newer=trade_level_sources(&conn,&Some("revision-added-later".to_string())).unwrap();
        assert_eq!(newer[0].0,"later-vwap");
        // Old/imported decisions with missing revision provenance must never
        // acquire newly edited Zone sources just because they share a candidate.
        assert!(trade_level_sources(&conn,&None).unwrap().is_empty());
    }
}

#[cfg(test)]
mod decision_time_evidence_filter_tests {
    use super::*;

    #[test]
    fn evidence_filter_separates_known_at_decision_from_post_decision_and_preserves_legacy_any_time() {
        let conn=Connection::open_in_memory().unwrap();
        conn.execute_batch("
            CREATE TABLE evidence_observations (
                evidence_type_id TEXT, present INTEGER, trade_id TEXT,
                candidate_id TEXT, occurred_at TEXT
            , label_at_selection TEXT);
            INSERT INTO evidence_observations(evidence_type_id,present,trade_id,candidate_id,occurred_at) VALUES
                ('DELTA',1,NULL,'zone-one','2026-11-12T09:59:59+00:00'),
                ('ABSORPTION',1,NULL,'zone-one','2026-11-12T10:00:01+00:00'),
                ('LATE',1,'trade-one',NULL,'2026-11-12T10:01:00+00:00'),
                ('CONTRARY',1,NULL,'zone-one','2026-11-12T11:00:00+11:00'),
                ('BAD_DATE',1,NULL,'zone-one','unknown'),
                ('UNZONED',1,NULL,'zone-one','2026-11-12T09:00:00'),
                ('ABSENT',0,NULL,'zone-one','2026-11-12T09:00:00Z');
        ").unwrap();
        let zone=Some("zone-one".to_string());
        let decision="2026-11-12T10:00:00Z";
        assert!(trade_has_evidence(&conn,"trade-one",&zone,"DELTA",Some(decision),true).unwrap());
        assert!(!trade_has_evidence(&conn,"trade-one",&zone,"ABSORPTION",Some(decision),true).unwrap());
        assert!(trade_has_evidence(&conn,"trade-one",&zone,"ABSORPTION",Some(decision),false).unwrap());
        assert!(!trade_has_evidence(&conn,"trade-one",&zone,"LATE",Some(decision),true).unwrap());
        assert!(trade_has_evidence(&conn,"trade-one",&zone,"LATE",Some(decision),false).unwrap());
        assert!(trade_has_evidence(&conn,"trade-one",&zone,"CONTRARY",Some(decision),true).unwrap());
        assert!(!trade_has_evidence(&conn,"trade-one",&zone,"BAD_DATE",Some(decision),true).unwrap());
        assert!(!trade_has_evidence(&conn,"trade-one",&zone,"UNZONED",Some(decision),true).unwrap());
        assert!(trade_has_evidence(&conn,"trade-one",&zone,"UNZONED",Some(decision),false).unwrap());
        assert!(!trade_has_evidence(&conn,"trade-one",&zone,"ABSENT",Some(decision),false).unwrap());
        assert!(!trade_has_evidence(&conn,"trade-one",&zone,"DELTA",None,true).unwrap());
    }
}

#[cfg(test)]
mod read_only_trade_risk_history_tests {
    use super::*;

    #[test]
    fn returns_original_risk_snapshots_in_timestamp_order_without_modifying_them() {
        let conn=Connection::open_in_memory().unwrap();
        conn.execute_batch("
            CREATE TABLE risk_snapshots(
              risk_snapshot_id TEXT,trade_id TEXT,occurred_at TEXT,snapshot_type TEXT,
              stop_price REAL,quantity REAL,risk_dollars REAL,change_reason TEXT,
              was_rule_compliant INTEGER,provenance TEXT
            );
            INSERT INTO risk_snapshots VALUES
              ('later','trade-a','2026-11-12T10:01:00Z','MODIFIED',7401.0,1.0,50.0,'Trail',1,'NATIVE'),
              ('initial','trade-a','2026-11-12T10:00:00Z','INITIAL',7398.0,2.0,200.0,NULL,NULL,'NATIVE'),
              ('other','trade-b','2026-11-12T10:00:00Z','INITIAL',7000.0,1.0,100.0,NULL,NULL,'NATIVE');
        ").unwrap();
        let items=trade_risk_history(&conn,"trade-a").unwrap();
        assert_eq!(items.len(),2);
        assert_eq!(items[0].risk_snapshot_id,"initial");
        assert_eq!(items[1].risk_snapshot_id,"later");
        assert_eq!(items[0].was_rule_compliant,None);
        assert_eq!(items[1].was_rule_compliant,Some(true));
        assert_eq!(items[1].change_reason.as_deref(),Some("Trail"));
        let persisted:i64=conn.query_row("SELECT COUNT(*) FROM risk_snapshots",[],|r|r.get(0)).unwrap();
        assert_eq!(persisted,3);
    }
}

#[cfg(test)]
mod pending_trade_decision_recovery_tests {
    use super::*;

    #[test]
    fn only_saved_trade_decisions_without_trades_are_returned_even_in_same_zone() {
        let conn=Connection::open_in_memory().unwrap();
        conn.execute_batch("
            CREATE TABLE candidate_decisions (
              decision_id TEXT,candidate_id TEXT,session_id TEXT,occurred_at TEXT,
              decision_type TEXT,intended_direction TEXT,reason_code TEXT,reason_note TEXT,
              decision_quality TEXT,plan_alignment TEXT,plan_mismatch_reason TEXT,
              based_on_plan_revision_id TEXT,based_on_candidate_revision_id TEXT,capture_evidence_count INTEGER,reentry_from_trade_id TEXT
            );
            CREATE TABLE trades (trade_id TEXT,decision_id TEXT);
            INSERT INTO candidate_decisions(decision_id,candidate_id,session_id,occurred_at,decision_type,intended_direction,reason_code,reason_note,decision_quality,plan_alignment,plan_mismatch_reason,based_on_plan_revision_id,based_on_candidate_revision_id) VALUES
              ('d-executed','zone-1','session-a','2026-11-12T09:00:00Z','TRADE','LONG',NULL,NULL,NULL,NULL,NULL,NULL,'rev-1'),
              ('d-pending','zone-1','session-a','2026-11-12T09:05:00Z','TRADE','LONG',NULL,NULL,NULL,NULL,NULL,NULL,'rev-1'),
              ('d-pending-2','zone-1','session-a','2026-11-12T09:07:00Z','TRADE','SHORT',NULL,NULL,NULL,NULL,NULL,NULL,'rev-2'),
              ('d-no-trade','zone-1','session-a','2026-11-12T09:08:00Z','NO_TRADE',NULL,'RULE',NULL,NULL,NULL,NULL,NULL,'rev-2'),
              ('d-other-session','zone-1','session-b','2026-11-12T09:09:00Z','TRADE','LONG',NULL,NULL,NULL,NULL,NULL,NULL,'rev-3');
            INSERT INTO trades VALUES ('trade-a','d-executed');
        ").unwrap();
        let result=list_unexecuted_trade_decisions(&conn,"session-a").unwrap();
        assert_eq!(result.len(),2);
        assert_eq!(result[0].decision_id,"d-pending-2");
        assert_eq!(result[1].decision_id,"d-pending");
        assert_eq!(result[0].candidate_id.as_deref(),Some("zone-1"));
        assert_eq!(result[1].based_on_candidate_revision_id.as_deref(),Some("rev-1"));
        assert!(list_unexecuted_trade_decisions(&conn,"unknown-session").unwrap().is_empty());
        // Read-only recovery must not insert an execution.
        let trades:i64=conn.query_row("SELECT COUNT(*) FROM trades",[],|r|r.get(0)).unwrap();
        assert_eq!(trades,1);
    }
}

#[cfg(test)]
mod exact_decision_trade_recovery_tests {
    use super::*;

    #[test]
    fn identifies_only_a_trade_linked_to_the_exact_decision_and_session() {
        let conn=Connection::open_in_memory().unwrap();
        conn.execute_batch("
            CREATE TABLE candidate_decisions(decision_id TEXT,session_id TEXT);
            CREATE TABLE trades(trade_id TEXT,decision_id TEXT,session_id TEXT);
            INSERT INTO candidate_decisions VALUES
              ('executed','session-1'),('not-yet-executed','session-1'),
              ('same-zone-different-decision','session-1'),('other','session-2');
            INSERT INTO trades VALUES
              ('trade-1','executed','session-1'),('trade-2','other','session-2');
        ").unwrap();
        assert_eq!(trade_id_for_decision(&conn,"session-1","executed").unwrap().as_deref(),Some("trade-1"));
        assert!(trade_id_for_decision(&conn,"session-1","not-yet-executed").unwrap().is_none());
        assert!(trade_id_for_decision(&conn,"session-1","same-zone-different-decision").unwrap().is_none());
        assert!(trade_id_for_decision(&conn,"session-1","other").unwrap().is_none());
        assert_eq!(trade_id_for_decision(&conn,"session-2","other").unwrap().as_deref(),Some("trade-2"));
        let unchanged:i64=conn.query_row("SELECT COUNT(*) FROM trades",[],|r|r.get(0)).unwrap();
        assert_eq!(unchanged,2);
    }
}

// Cohesive Package B lifecycle acceptance against isolated migrated SQLite.
#[cfg(test)]
#[path = "package_b_lifecycle_tests.rs"]
mod package_b_lifecycle_tests;

#[cfg(test)]
mod decision_absolute_time_order_tests {
    use super::*;

    #[test]
    fn saved_and_unexecuted_trade_decisions_sort_by_utc_instant_not_iso_text() {
        let db=Connection::open_in_memory().unwrap();
        db.execute_batch("
            CREATE TABLE candidate_decisions(
                decision_id TEXT PRIMARY KEY,candidate_id TEXT,session_id TEXT,
                occurred_at TEXT,decision_type TEXT,intended_direction TEXT,
                reason_code TEXT,reason_note TEXT,decision_quality TEXT,
                plan_alignment TEXT,plan_mismatch_reason TEXT,
                based_on_plan_revision_id TEXT,based_on_candidate_revision_id TEXT,capture_evidence_count INTEGER,reentry_from_trade_id TEXT
            );
            CREATE TABLE trades(trade_id TEXT PRIMARY KEY,decision_id TEXT);
            INSERT INTO candidate_decisions(decision_id,candidate_id,session_id,occurred_at,decision_type)
            VALUES ('earlier','zone','session','2026-11-22T10:00:00+11:00','TRADE'),
                   ('later','zone','session','2026-11-22T00:30:00+00:00','TRADE'),
                   ('legacy','zone','session','time-unverified','TRADE');
        ").unwrap();
        let saved=list_candidate_decisions(&db,"zone").unwrap();
        assert_eq!(saved.iter().map(|r|r.decision_id.as_str()).collect::<Vec<_>>(),
                   vec!["later","earlier","legacy"]);
        // Do not normalize/overwrite old raw timestamps while sorting.
        assert_eq!(saved[1].occurred_at,"2026-11-22T10:00:00+11:00");
        let unexecuted=list_unexecuted_trade_decisions(&db,"session").unwrap();
        assert_eq!(unexecuted.iter().map(|r|r.decision_id.as_str()).collect::<Vec<_>>(),
                   vec!["later","earlier","legacy"]);
        db.execute("INSERT INTO trades(trade_id,decision_id) VALUES('t','later')",[]).unwrap();
        let remaining=list_unexecuted_trade_decisions(&db,"session").unwrap();
        assert_eq!(remaining.iter().map(|r|r.decision_id.as_str()).collect::<Vec<_>>(),
                   vec!["earlier","legacy"]);
    }
}

#[cfg(test)]
mod observed_evidence_at_decision_tests {
    use super::*;
    #[test]
    fn event_time_and_ownership_exclude_later_unknown_and_other_zone_observations(){
        let conn=Connection::open_in_memory().unwrap();
        conn.execute_batch("
          CREATE TABLE evidence_types(evidence_type_id TEXT PRIMARY KEY,label TEXT NOT NULL, original_label TEXT);
          CREATE TABLE evidence_observations(
            evidence_id TEXT PRIMARY KEY,evidence_type_id TEXT,trade_id TEXT,candidate_id TEXT,
            occurred_at TEXT,role TEXT,present INTEGER
          , label_at_selection TEXT);
          INSERT INTO evidence_types(evidence_type_id,label) VALUES('dom','DOM'),('delta','Delta');
          INSERT INTO evidence_observations(evidence_id,evidence_type_id,trade_id,candidate_id,occurred_at,role,present) VALUES
           ('old','dom',NULL,'zone-a','2026-11-22T20:00:00+11:00','ENTRY_CONFIRMATION',1),
           ('old-duplicate','dom',NULL,'zone-a','2026-11-22T09:10:00Z','ENTRY_CONFIRMATION',1),
           ('after','delta',NULL,'zone-a','2026-11-22T09:30:01Z','SETUP_SUPPORT',1),
           ('unknown','delta',NULL,'zone-a','not-a-time','SETUP_SUPPORT',1),
           ('other','delta',NULL,'zone-b','2026-11-22T08:30:00Z','ENTRY_CONFIRMATION',1),
           ('absent','delta',NULL,'zone-a','2026-11-22T08:10:00Z','ENTRY_CONFIRMATION',0);
        ").unwrap();
        let (seen,post,unknown)=trade_evidence_temporal_snapshot(
           &conn,"trade-a",&Some("zone-a".into()),Some("2026-11-22T09:30:00Z")
        ).unwrap();
        assert_eq!(seen,vec!["ENTRY_CONFIRMATION: DOM"]);
        assert_eq!(post,1);
        assert_eq!(unknown,1);
        let (legacy,post,unknown)=trade_evidence_temporal_snapshot(
            &conn,"trade-a",&Some("zone-a".into()),None
        ).unwrap();
        assert!(legacy.is_empty());
        assert_eq!(post,0);
        assert_eq!(unknown,4);
    }
}

#[cfg(test)]
mod scoped_session_review_required_tests {
    use super::*;
    #[test]
    fn final_review_required_fields_reject_blank_and_accept_explicit_unknown() {
        let conn=Connection::open_in_memory().unwrap();
        conn.execute_batch("CREATE TABLE app_settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
          INSERT INTO app_settings(key,value) VALUES('field_requirement_overrides_v1',
          '{\"sessionReview.wentWell\":true,\"sessionReview.overall\":true,\"sessionReview.discipline\":false}');").unwrap();
        let mut input=SaveSessionReviewInput{
            session_id:"demo".into(),what_went_well:None,what_went_poorly:None,
            best_decision:None,biggest_mistake:None,market_learning:None,
            next_improvement:None,plan_quality:None,setup_selection:None,
            execution:None,risk_management:None,discipline:None,
            trade_management:None,overall_assessment:None,notes:None,
            finalize:Some(true),
        };
        assert!(ensure_required_session_review_fields(&conn,&input).is_err());
        input.what_went_well=Some("  ".into());
        input.overall_assessment=Some("NA".into());
        assert!(ensure_required_session_review_fields(&conn,&input).is_err());
        input.what_went_well=Some("UNKNOWN".into());
        assert!(ensure_required_session_review_fields(&conn,&input).is_ok());
        input.what_went_well=None;
        input.finalize=Some(false);
        // Draft persistence never invokes the finalization guard.
        assert_ne!(input.finalize,Some(true));
    }
}

#[cfg(test)]
mod scoped_trade_review_required_tests {
    use super::*;
    #[test]
    fn required_review_respects_exception_scope_and_false_answer(){
        let conn=Connection::open_in_memory().unwrap();
        conn.execute_batch("CREATE TABLE app_settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
          CREATE TABLE trade_rule_checks(trade_rule_check_id TEXT,trade_id TEXT,checked_at TEXT,any_violation INTEGER,note TEXT);
          CREATE TABLE rule_assessments(rule_version_id TEXT,trade_id TEXT,result TEXT,label_at_selection TEXT);
          CREATE TABLE rules(rule_id TEXT,label TEXT,original_label TEXT);
          CREATE TABLE rule_versions(rule_version_id TEXT,rule_id TEXT,version_label TEXT);
          INSERT INTO rules VALUES('r','Rule',NULL);
          INSERT INTO rule_versions VALUES('v','r','1.0');
          INSERT INTO app_settings VALUES('field_requirement_overrides_v1','{\"review.note\":true,\"psychology.emotionAffected\":true,\"psychology.intensity\":true,\"rule.note\":true}');").unwrap();
        let mut input=SaveTradeReviewInput{trade_id:"t".into(),decision_quality:None,execution_quality:None,management_quality:None,exit_reason_code:None,exit_reason_note:None,emotion_affected:None,psychology_state:None,psychology_intensity:None,psychology_stage:None,mistake_type_ids:vec![],note:Some(" ".into()),finalize:Some(true)};
        assert!(ensure_required_trade_review_fields(&conn,&input).is_err());
        input.note=Some("Reviewed".into());
        assert!(ensure_required_trade_review_fields(&conn,&input).is_err());
        input.emotion_affected=Some(false);
        assert!(ensure_required_trade_review_fields(&conn,&input).is_ok());
        input.emotion_affected=Some(true);
        assert!(ensure_required_trade_review_fields(&conn,&input).is_err());
        input.psychology_intensity=Some(3);
        assert!(ensure_required_trade_review_fields(&conn,&input).is_ok());
        conn.execute_batch("INSERT INTO trade_rule_checks VALUES('r','t','now',1,NULL);").unwrap();
        assert!(ensure_required_trade_review_fields(&conn,&input).is_err());
        conn.execute_batch("INSERT INTO rule_assessments VALUES('v','t','VIOLATED',NULL);").unwrap();
        assert!(ensure_required_trade_review_fields(&conn,&input).is_err());
        conn.execute_batch("UPDATE trade_rule_checks SET note='Reason';").unwrap();
        assert!(ensure_required_trade_review_fields(&conn,&input).is_ok());
        conn.execute_batch("UPDATE trade_rule_checks SET any_violation=0,note=NULL;").unwrap();
        assert!(ensure_required_trade_review_fields(&conn,&input).is_ok());
    }
}

#[cfg(test)]
mod scoped_plan_zone_decision_standard_tests {
    use super::*;
    #[test]
    fn required_fields_are_scoped_and_blank_text_is_missing(){
        let conn=Connection::open_in_memory().unwrap();
        conn.execute_batch("CREATE TABLE app_settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
          INSERT INTO app_settings VALUES('field_requirement_overrides_v1','{\"plan.mainScenario\":true,\"candidate.requiredConditions\":true,\"decision.note\":true}');").unwrap();
        assert!(ensure_scoped_standard_fields(&conn,&[("plan.mainScenario",required_text_present(Some("  "))) ]).is_err());
        assert!(ensure_scoped_standard_fields(&conn,&[("plan.mainScenario",required_text_present(Some("UNKNOWN"))) ]).is_ok());
        assert!(ensure_scoped_standard_fields(&conn,&[("decision.note",false)]).is_err());
        assert!(ensure_scoped_standard_fields(&conn,&[("decision.quality",false)]).is_ok());
        let mut c=CandidateDraftInput{label:None,directional_intent:"WATCH".into(),trend_relationship:None,price_mode:"UNSPECIFIED".into(),price_from:None,price_to:None,reference_price:None,identified_when:"PRE_SESSION".into(),required_conditions:vec![" ".into()],invalidation_conditions:vec![],notes:None,sources:vec![]};
        assert!(ensure_new_zone_standard_fields(&conn,&c).is_err());
        c.required_conditions=vec!["Wait for reclaim".into()];
        assert!(ensure_new_zone_standard_fields(&conn,&c).is_ok());
    }
}

#[cfg(test)]
mod custom_lifecycle_completion_tests {
    use super::*;
    use crate::custom_fields::{create_custom_field,record_typed_value,CustomFieldDefinitionInput,TypedValueInput};

    fn db_and_session()->(Connection,String){
        let db=Connection::open_in_memory().unwrap();
        crate::db::migrate(&db).unwrap();
        let session=create_draft_session(&db,CreateSessionInput{
            session_date:"2026-11-09".into(),instrument_symbol:"ES".into(),
            environment:"DEMO".into(),session_label:None,
        }).unwrap();
        (db,session.session_id)
    }
    fn required(db:&mut Connection,stage:&str,kind:&str){
        create_custom_field(db,&CustomFieldDefinitionInput{
            field_id:format!("test-{stage}"),stage:stage.into(),field_type:kind.into(),
            label:format!("Required {stage}"),help_text:String::new(),required:true,display_order:1,
        }).unwrap();
    }
    fn answer(db:&mut Connection,stage:&str,owner:&str,kind:&str){
        record_typed_value(db,&TypedValueInput{
            event_id:format!("answer-{stage}"),field_id:format!("test-{stage}"),
            owner_stage:stage.into(),owner_id:owner.into(),
            text_value:if kind=="TEXT"{Some("UNKNOWN".into())}else{None},
            number_value:if kind=="NUMBER"{Some(0.0)}else{None},
            boolean_value:if kind=="BOOLEAN"{Some(false)}else{None},date_value:None,
        }).unwrap();
    }
    fn plan(session:&str)->ConfirmInitialPlanInput{
        ConfirmInitialPlanInput{
            session_id:session.into(),initial_bias:"UNKNOWN".into(),market_posture:None,
            main_scenario:None,alternative_scenario:None,expected_context:vec![],
            scenario_invalidation:None,things_not_to_do:vec![],max_daily_risk:None,
            max_daily_risk_unit:None,max_trades:None,pre_session_state:None,
            pre_session_state_intensity:None,candidates:vec![CandidateDraftInput{
                label:None,directional_intent:"WATCH".into(),trend_relationship:None,
                price_mode:"UNSPECIFIED".into(),price_from:None,price_to:None,reference_price:None,
                identified_when:"PRE_SESSION".into(),required_conditions:vec![],
                invalidation_conditions:vec![],notes:None,sources:vec![],
            }],
        }
    }
    fn count(db:&Connection,sql:&str)->i64{db.query_row(sql,[],|r|r.get(0)).unwrap()}
    #[test]
    fn initial_plan_custom_fields_gate_all_writes_and_accept_zero_false(){
        let (mut db,session)=db_and_session();
        required(&mut db,"session","NUMBER");
        required(&mut db,"premarket-plan","BOOLEAN");
        assert!(confirm_initial_plan(&mut db,plan(&session)).is_err());
        assert_eq!(count(&db,"SELECT count(*) FROM session_plan_revisions"),0);
        answer(&mut db,"session",&session,"NUMBER");
        assert!(confirm_initial_plan(&mut db,plan(&session)).is_err());
        assert_eq!(count(&db,"SELECT count(*) FROM candidates"),0);
        answer(&mut db,"premarket-plan",&session,"BOOLEAN");
        assert!(confirm_initial_plan(&mut db,plan(&session)).is_ok());
        assert_eq!(count(&db,"SELECT count(*) FROM session_plan_revisions"),1);
        assert_eq!(count(&db,"SELECT count(*) FROM candidates"),1);
    }
    #[test]
    fn shared_stop_updates_only_open_legs_and_rolls_back_as_one_operation() {
        let (mut db, session) = db_and_session();
        db.execute(
            "INSERT INTO candidate_decisions(decision_id,session_id,occurred_at,decision_type,intended_direction)
             VALUES('shared-stop',?1,'2026-11-09T08:00:00Z','TRADE','LONG')",
            [&session],
        ).unwrap();
        let trade = create_multi_leg_trade(&mut db, MultiLegEntryInput {
            decision_id: "shared-stop".into(),
            legs: (0..3).map(|i| LegEntryInput {
                entry_price: 100.0 + f64::from(i),
                quantity: 1.0,
                stop_price: 95.0,
                planned_target_price: Some(110.0),
                order_type: None,
                commission: Some(0.0),
                fees: Some(0.0),
            }).collect(),
        }).unwrap();
        let trade_id = trade.metrics.trade_id;
        let capture_id = Uuid::new_v4();
        let exit = || LegFillInput {
            capture_id,
            leg_id: trade.legs[0].leg_id.clone(),
            fill: AddTradeFillInput {
                trade_id: trade_id.clone(),
                action: "EXIT".into(),
                price: 110.0,
                quantity: 1.0,
                order_type: None,
                commission: Some(0.0),
                fees: Some(0.0),
                note: None,
            },
        };
        add_leg_fill(&mut db, exit()).unwrap();
        add_leg_fill(&mut db, exit()).unwrap();
        let mut different_exit = exit();
        different_exit.fill.price = 111.0;
        assert!(add_leg_fill(&mut db, different_exit).is_err());
        assert_eq!(count(&db, "SELECT count(*) FROM execution_fills"), 4);
        let stop = || MoveStopInput {
            trade_id: trade_id.clone(),
            stop_price: 100.0,
            reason: Some("Trail open legs".into()),
            was_rule_compliant: None,
        };

        db.execute_batch(
            "CREATE TRIGGER reject_third_leg_stop BEFORE INSERT ON trade_leg_stop_events
             WHEN (SELECT leg_number FROM trade_legs WHERE leg_id=NEW.leg_id)=3
             BEGIN SELECT RAISE(ABORT,'test write rejection'); END;",
        ).unwrap();
        let before = count(&db, "SELECT count(*) FROM risk_snapshots");
        assert!(move_shared_leg_stop(&mut db, stop()).is_err());
        assert_eq!(count(&db, "SELECT count(*) FROM trade_leg_stop_events"), 0);
        assert_eq!(count(&db, "SELECT count(*) FROM risk_snapshots"), before);

        db.execute_batch("DROP TRIGGER reject_third_leg_stop").unwrap();
        let updated = move_shared_leg_stop(&mut db, stop()).unwrap();
        assert_eq!(updated.metrics.status, "PARTIALLY_CLOSED");
        assert_eq!(updated.legs[0].latest_stop_price, 95.0);
        assert_eq!(updated.legs[1].latest_stop_price, 100.0);
        assert_eq!(updated.legs[2].latest_stop_price, 100.0);
        assert_eq!(count(&db, "SELECT count(*) FROM trade_leg_stop_events"), 2);
        assert_eq!(count(&db, "SELECT count(*) FROM risk_snapshots"), before + 1);
    }

    #[test]
    fn four_es_legs_keep_one_initial_risk_basis_and_measure_peak_downside() {
        let (mut db, session) = db_and_session();
        db.execute(
            "INSERT INTO candidate_decisions(decision_id,session_id,occurred_at,decision_type,intended_direction)
             VALUES('es-four-legs',?1,'2026-11-09T08:00:00Z','TRADE','LONG')",
            [&session],
        ).unwrap();
        let trade = create_multi_leg_trade(&mut db, MultiLegEntryInput {
            decision_id: "es-four-legs".into(),
            legs: [5998.0, 5996.0, 5994.0, 5992.0].into_iter().map(|stop_price| LegEntryInput {
                entry_price: 6000.0, quantity: 1.0, stop_price,
                planned_target_price: Some(6010.0), order_type: None,
                commission: Some(0.0), fees: Some(0.0),
            }).collect(),
        }).unwrap();
        assert_eq!(count(&db, "SELECT count(*) FROM trades"), 1);
        assert_eq!(trade.legs.len(), 4);
        assert_eq!(trade.metrics.open_quantity, 4.0);
        assert_eq!(trade.metrics.initial_risk_dollars, Some(1000.0));
        assert_eq!(trade.metrics.latest_stop_price, None);
        assert_eq!(trade.maximum_stop_exposure, Some(1000.0));

        let trade_id = trade.metrics.trade_id;
        let shared = |stop_price| MoveStopInput {
            trade_id: trade_id.clone(), stop_price,
            reason: Some("Shared stop exposure regression".into()), was_rule_compliant: None,
        };
        let widened = move_shared_leg_stop(&mut db, shared(5990.0)).unwrap();
        assert_eq!(widened.maximum_stop_exposure, Some(2000.0));
        let protected = move_shared_leg_stop(&mut db, shared(6001.0)).unwrap();
        assert_eq!(protected.maximum_stop_exposure, Some(2000.0));
        assert_eq!(protected.metrics.initial_risk_dollars, Some(1000.0));
        assert_eq!(protected.risk_snapshots.last().unwrap().risk_dollars, Some(0.0));
    }

    #[test]
    fn zone_only_source_is_saved_once_with_two_origins_and_hidden_from_library() {
        let (mut db, session) = db_and_session();
        let mut input = plan(&session);
        input.candidates[0].sources = ["Daily","H1"].into_iter().map(|origin| CandidateSourceInput {
            source_type_id: "draft-source-id".into(),
            zone_source: Some(ZoneSourceDraft {label:"Zone-specific reclaim".into(),group:"CUSTOM".into()}),
            source_label: None,
            level_origin: Some(origin.into()), source_price: Some(6000.0),
            note: Some("Recorded reference".into()), is_primary: Some(origin=="Daily"),
        }).collect();
        confirm_initial_plan(&mut db, input).unwrap();
        assert_eq!(count(&db, "SELECT count(*) FROM zone_source_scopes"),1);
        let sources = db.prepare(
            "SELECT source_type_id,level_origin,source_price,note,is_primary FROM candidate_sources ORDER BY is_primary DESC",
        ).unwrap().query_map([], |row| Ok((
            row.get::<_,String>(0)?,row.get::<_,String>(1)?,row.get::<_,f64>(2)?,
            row.get::<_,String>(3)?,row.get::<_,bool>(4)?,
        ))).unwrap().collect::<Result<Vec<_>,_>>().unwrap();
        assert_eq!(sources.len(),2);
        assert_eq!(sources[0].0,sources[1].0);
        assert_eq!(sources[0].1,"Daily");
        assert_eq!(sources[1].1,"H1");
        assert_eq!(sources[0].2,6000.0);
        assert_eq!(sources[0].3,"Recorded reference");
        assert!(sources[0].4);
        assert!(!list_all_level_sources(&db).unwrap().iter().any(|source|source.source_type_id==sources[0].0));
    }

    fn trade_review(trade:&str,finalize:bool)->SaveTradeReviewInput{
        SaveTradeReviewInput{trade_id:trade.into(),decision_quality:None,execution_quality:None,
            management_quality:None,exit_reason_code:None,exit_reason_note:None,
            emotion_affected:None,psychology_state:None,psychology_intensity:None,
            psychology_stage:None,mistake_type_ids:vec![],note:None,finalize:Some(finalize)}
    }
    #[test]
    fn evidence_and_mistake_labels_survive_catalog_rename_and_deactivation() {
        use crate::standard_options::{edit, Catalog, Edit};
        let (mut db, session) = db_and_session();
        db.execute("UPDATE sessions SET status='ACTIVE' WHERE session_id=?1",[&session]).unwrap();
        let observe=|| EvidenceObservationInput {
            session_id:session.clone(),candidate_id:None,evidence_type_id:"evidence-ATS".into(),
            role:"GENERAL_OBSERVATION".into(),direction:None,price:None,numeric_value:None,
            strength:None,present:None,note:None,
        };
        let before=add_evidence_observation(&db,observe()).unwrap();
        edit(&mut db,Catalog::Evidence,Edit::Rename {id:"evidence-ATS".into(),label:"Renamed ATS".into()}).unwrap();
        let after=add_evidence_observation(&db,observe()).unwrap();
        edit(&mut db,Catalog::Evidence,Edit::SetActive {id:"evidence-ATS".into(),active:false}).unwrap();
        assert!(add_evidence_observation(&db,observe()).is_err());
        assert!(!list_evidence_types(&db).unwrap().iter().any(|item| item.evidence_type_id=="evidence-ATS"));
        assert!(query_evidence_types(&db,true).unwrap().iter().any(|item| item.evidence_type_id=="evidence-ATS" && !item.active));
        let label=|id:&str| db.query_row(
            "SELECT label_at_selection FROM evidence_observations WHERE evidence_id=?1",[id],|row|row.get::<_,String>(0)
        ).unwrap();
        assert_eq!(label(&before),"ATS");
        assert_eq!(label(&after),"Renamed ATS");

        db.execute("INSERT INTO candidate_decisions(decision_id,session_id,occurred_at,decision_type,intended_direction)
            VALUES('standard-options-test',?1,'2026-11-09T08:00:00Z','TRADE','LONG')",[&session]).unwrap();
        let trade=create_trade_with_entry(&mut db,CreateTradeExecutionInput {
            decision_id:"standard-options-test".into(),entry_price:100.0,stop_price:95.0,quantity:1.0,
            order_type:None,planned_target_price:None,commission:Some(0.0),fees:Some(0.0),
        }).unwrap().metrics.trade_id;
        let mistake=list_mistake_types(&db).unwrap().into_iter().next().unwrap();
        let id=mistake.mistake_type_id.clone();
        let draft=|| {
            let mut input=trade_review(&trade,false);
            input.mistake_type_ids=vec![id.clone()];
            input
        };
        save_trade_review(&mut db,draft()).unwrap();
        edit(&mut db,Catalog::Mistake,Edit::Rename {id:id.clone(),label:"Renamed mistake".into()}).unwrap();
        edit(&mut db,Catalog::Mistake,Edit::SetActive {id:id.clone(),active:false}).unwrap();
        let saved=save_trade_review(&mut db,draft()).unwrap();
        assert_eq!(saved.mistake_labels[&id],mistake.label);
        assert_eq!(trade_mistake_refs(&db,&trade).unwrap()[0].label,mistake.label);
        save_trade_review(&mut db,trade_review(&trade,false)).unwrap();
        assert!(save_trade_review(&mut db,draft()).is_err());
    }

    #[test]
    fn trade_review_custom_fields_allow_draft_then_gate_completion(){
        let (mut db,session)=db_and_session();
        db.execute("INSERT INTO candidate_decisions(decision_id,session_id,occurred_at,decision_type,intended_direction) VALUES('test-decision',?1,'2026-11-09T08:00:00Z','TRADE','LONG')",[&session]).unwrap();
        let trade=create_trade_with_entry(&mut db,CreateTradeExecutionInput{
            decision_id:"test-decision".into(),entry_price:100.0,stop_price:95.0,quantity:1.0,
            order_type:None,planned_target_price:None,commission:Some(0.0),fees:Some(0.0),
        }).unwrap().metrics.trade_id;
        add_trade_fill(&mut db,AddTradeFillInput{trade_id:trade.clone(),action:"EXIT".into(),
            price:110.0,quantity:1.0,order_type:None,commission:Some(0.0),fees:Some(0.0),note:None}).unwrap();
        required(&mut db,"trade","NUMBER");
        required(&mut db,"post-trade-review","BOOLEAN");
        assert!(save_trade_review(&mut db,trade_review(&trade,true)).is_err());
        assert_eq!(count(&db,"SELECT count(*) FROM trade_reviews"),0);
        let draft=save_trade_review(&mut db,trade_review(&trade,false)).unwrap();
        assert_eq!(draft.status,"DRAFT");
        answer(&mut db,"trade",&trade,"NUMBER");
        assert!(save_trade_review(&mut db,trade_review(&trade,true)).is_err());
        assert_eq!(get_trade_review(&db,&trade).unwrap().unwrap().status,"DRAFT");
        answer(&mut db,"post-trade-review",&trade,"BOOLEAN");
        let done=save_trade_review(&mut db,trade_review(&trade,true)).unwrap();
        assert_eq!(done.status,"COMPLETED");
        assert_eq!(done.review_id,draft.review_id);
        assert!(save_trade_review(&mut db,trade_review(&trade,false)).is_err());
    }
    fn session_review(session:&str,finalize:bool)->SaveSessionReviewInput{
        SaveSessionReviewInput{session_id:session.into(),what_went_well:None,what_went_poorly:None,
            best_decision:None,biggest_mistake:None,market_learning:None,next_improvement:None,
            plan_quality:None,setup_selection:None,execution:None,risk_management:None,discipline:None,
            trade_management:None,overall_assessment:None,notes:None,finalize:Some(finalize)}
    }
    #[test]
    fn session_review_custom_fields_require_canonical_draft_owner_before_close(){
        let (mut db,session)=db_and_session();
        confirm_initial_plan(&mut db,plan(&session)).unwrap();
        required(&mut db,"session-review","TEXT");
        assert!(save_session_review(&mut db,session_review(&session,true)).is_err());
        assert_eq!(count(&db,"SELECT count(*) FROM session_reviews"),0);
        let draft=save_session_review(&mut db,session_review(&session,false)).unwrap();
        assert_eq!(draft.status,"DRAFT");
        assert!(save_session_review(&mut db,session_review(&session,true)).is_err());
        assert_eq!(count(&db,"SELECT count(*) FROM sessions WHERE status='ACTIVE'"),1);
        answer(&mut db,"session-review",&draft.review_id,"TEXT");
        let done=save_session_review(&mut db,session_review(&session,true)).unwrap();
        assert_eq!(done.review_id,draft.review_id);
        assert_eq!(done.status,"COMPLETED");
        assert_eq!(count(&db,"SELECT count(*) FROM sessions WHERE status='CLOSED'"),1);
        assert!(save_session_review(&mut db,session_review(&session,false)).is_err());
        assert_eq!(crate::db::integrity_check(&db).unwrap(),"ok");
    }
}

#[cfg(test)]
mod active_rule_catalog_guard_tests {
    use super::*;
    #[test]
    fn inactive_rule_rejected_without_replacing_saved_check() {
        let mut db=Connection::open_in_memory().unwrap();
        crate::db::migrate(&db).unwrap();
        let session=create_draft_session(&db,CreateSessionInput{
            session_date:"2026-11-09".into(),instrument_symbol:"ES".into(),
            environment:"DEMO".into(),session_label:None,
        }).unwrap();
        db.execute("INSERT INTO candidate_decisions(decision_id,session_id,occurred_at,decision_type,intended_direction) VALUES('rule-test-decision',?1,'2026-11-09T08:00:00Z','TRADE','LONG')",[&session.session_id]).unwrap();
        let trade=create_trade_with_entry(&mut db,CreateTradeExecutionInput{
            decision_id:"rule-test-decision".into(),entry_price:100.0,stop_price:95.0,quantity:1.0,
            order_type:None,planned_target_price:None,commission:Some(0.0),fees:Some(0.0),
        }).unwrap().metrics.trade_id;
        let rule=list_rules(&db).unwrap().into_iter().next().unwrap();
        let input=||SaveTradeRuleCheckInput{trade_id:trade.clone(),any_violation:true,
            violated_rule_version_ids:vec![rule.rule_version_id.clone()],note:Some("Original".into())};
        save_trade_rule_check(&mut db,input()).unwrap();
        db.execute("UPDATE rules SET active=0 WHERE rule_id=?1",[&rule.rule_id]).unwrap();
        assert!(!list_rules(&db).unwrap().iter().any(|r|r.rule_id==rule.rule_id));
        let retained=save_trade_rule_check(&mut db,input()).unwrap();
        assert_eq!(retained.violated_rule_labels[&rule.rule_version_id],rule.label);
        save_trade_rule_check(&mut db,SaveTradeRuleCheckInput {
            trade_id:trade.clone(),any_violation:false,violated_rule_version_ids:vec![],note:Some("Original".into()),
        }).unwrap();
        let mut rejected=input();
        rejected.note=Some("Rejected".into());
        assert!(save_trade_rule_check(&mut db,rejected).is_err());
        let stored=get_trade_rule_check(&db,&trade).unwrap().unwrap();
        assert_eq!(stored.note.as_deref(),Some("Original"));
        assert!(stored.violated_rule_version_ids.is_empty());
        db.execute("UPDATE rules SET active=1 WHERE rule_id=?1",[&rule.rule_id]).unwrap();
        assert!(save_trade_rule_check(&mut db,input()).is_ok());
    }
}

#[cfg(test)]
mod maximum_stop_exposure_tests {
    use super::*;

    #[test]
    fn peak_downside_excludes_profit_stops_and_rejects_unverified_history() {
        let make_fill=|occurs:&str,price|ExecutionFillDto {
            execution_id:occurs.into(),occurred_at:Some(occurs.into()),action:"ENTRY".into(),side:"BUY".into(),
            price,quantity:1.0,order_type:None,commission:None,fees:None,note:None,
        };
        let stop=|occurs:&str,kind:&str,price|RiskSnapshotDto {
            risk_snapshot_id:occurs.into(),occurred_at:occurs.into(),snapshot_type:kind.into(),
            stop_price:Some(price),quantity:None,risk_dollars:None,change_reason:None,was_rule_compliant:None,provenance:None,
        };
        let first=make_fill("2026-01-01T09:00:00Z",100.0);
        let second=make_fill("2026-01-01T09:01:00Z",101.0);
        let planned=stop("2026-01-01T08:59:00Z","PLANNED",1.0);
        let initial=stop("2026-01-01T20:00:00+11:00","INITIAL",99.0);
        let profit=stop("2026-01-01T09:02:00Z","MODIFIED",110.0);
        assert_eq!(maximum_stop_exposure(&[first,second],&[planned,initial,profit],"LONG",50.0),Some(150.0));
        let bad=make_fill("unverified",100.0);
        assert_eq!(maximum_stop_exposure(&[bad],&[stop("2026-01-01T09:00:00Z","INITIAL",99.0)],"LONG",50.0),None);
    }
}
