use serde::Serialize;
use std::path::PathBuf;
use tauri::AppHandle;
use crate::{diagnostics, attachments, backup, db, error::AppError, exports, paths::AppPaths, repository::{self, AddCandidateStatusInput, AddLiveCandidateInput, AddLiveCandidateResult, AddTradeFillInput, CandidateDecisionDto, ConfirmInitialPlanInput, ConfirmPlanResult, CreateCandidateDecisionInput, CreatePlanRevisionInput, CreateSessionInput, UpdateDraftSessionInput, InstrumentDto, CreateInstrumentInput, UpdateInstrumentInput, ReorderInstrumentsInput, CreateTradeExecutionInput, CurrentPlanDto, EvidenceObservationDto, EvidenceObservationInput, EvidenceTypeDto, LevelSourceTypeDto, CreateLevelSourceInput, UpdateLevelSourceInput, ReorderLevelSourcesInput, MoveStopInput, PlanConsistencyDto, ReviseCandidateInput, SessionSummary, TimelineEventDto, TradeDetailDto, TradeMetricsDto, MistakeTypeDto, SaveTradeReviewInput, TradeReviewDto, RuleDto, SaveTradeRuleCheckInput, TradeRuleCheckDto, SessionReviewSummaryDto, SaveSessionReviewInput, SessionReviewDto, JournalFilterInput, JournalTradeRowDto, AnalyticsSummaryDto, MistakeSummaryDto, DecisionOnlyAnalyticsDto, DecisionReasonAnalyticsDto}, restore, runtime};

/// Gate 3 read-only discovery. Never opens or migrates an existing journal for writing.
fn open_custom_fields_readonly(app:&AppHandle)->Result<rusqlite::Connection,AppError>{
    use rusqlite::OpenFlags;
    let paths=AppPaths::from_app(app)?;
    let conn=rusqlite::Connection::open_with_flags(paths.database(),OpenFlags::SQLITE_OPEN_READ_ONLY)?;
    if db::schema_version(&conn)?!=db::CURRENT_SCHEMA_VERSION {
        return Err(AppError::Validation("custom fields require an explicitly validated schema v9; no automatic migration was attempted".into()));
    }
    Ok(conn)
}
#[tauri::command]
pub fn list_custom_field_definitions(app:AppHandle)->Result<Vec<crate::custom_fields::ManagedField>,AppError>{
    let conn=open_custom_fields_readonly(&app)?;
    crate::custom_fields::list_custom_fields(&conn)
}
#[tauri::command]
pub fn list_custom_field_options(app:AppHandle,field_id:String)->Result<Vec<crate::custom_fields::ManagedOption>,AppError>{
    let conn=open_custom_fields_readonly(&app)?;
    crate::custom_fields::list_options(&conn,&field_id)
}

/// Write only an existing validated v9 database; never trigger migrations through this route.
fn open_custom_fields_write(app:&AppHandle)->Result<rusqlite::Connection,AppError>{
    use rusqlite::OpenFlags;
    let paths=AppPaths::from_app(app)?;
    let conn=rusqlite::Connection::open_with_flags(paths.database(),OpenFlags::SQLITE_OPEN_READ_WRITE)?;
    conn.execute_batch("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;")?;
    if db::schema_version(&conn)?!=db::CURRENT_SCHEMA_VERSION {
        return Err(AppError::Validation("Custom-field editing requires schema v9; run only with an approved DEMO database.".into()));
    }
    Ok(conn)
}
#[tauri::command]
pub fn create_custom_field_definition(app:AppHandle,input:crate::custom_fields::CustomFieldDefinitionInput)->Result<(),AppError>{
    let mut conn=open_custom_fields_write(&app)?;
    crate::custom_fields::create_custom_field(&mut conn,&input)
}
#[tauri::command]
pub fn edit_custom_field_definition(app:AppHandle,field_id:String,label:String,help_text:String,required:bool,active:bool,order:i64)->Result<(),AppError>{
    let mut conn=open_custom_fields_write(&app)?;
    crate::custom_fields::edit_custom_field(&mut conn,&field_id,&label,&help_text,required,active,order)
}
#[tauri::command]
pub fn move_custom_field(app:AppHandle,field_id:String,direction:i64)->Result<(),AppError>{
    let mut conn=open_custom_fields_write(&app)?;
    crate::custom_fields::move_custom_field(&mut conn,&field_id,direction)
}
#[tauri::command]
pub fn move_custom_field_option(app:AppHandle,field_id:String,option_id:String,direction:i64)->Result<(),AppError>{
    let mut conn=open_custom_fields_write(&app)?;
    crate::custom_fields::move_custom_field_option(&mut conn,&field_id,&option_id,direction)
}

#[tauri::command]
pub fn create_custom_field_option(app:AppHandle,input:crate::custom_fields::OptionDefinitionInput)->Result<(),AppError>{
    let mut conn=open_custom_fields_write(&app)?;
    crate::custom_fields::create_option(&mut conn,&input)
}
#[tauri::command]
pub fn edit_custom_field_option(app:AppHandle,field_id:String,option_id:String,label:String,active:bool,order:i64)->Result<(),AppError>{
    let mut conn=open_custom_fields_write(&app)?;
    crate::custom_fields::edit_option(&mut conn,&field_id,&option_id,&label,active,order)
}

#[tauri::command]
pub fn custom_field_cleanup_preflight(app:AppHandle,field_id:String)->Result<crate::custom_fields::CleanupPreflight,AppError>{
    let conn=open_custom_fields_readonly(&app)?;
    crate::custom_fields::cleanup_preflight(&conn,&field_id)
}
#[tauri::command]
pub fn cleanup_unused_custom_field(app:AppHandle,field_id:String,confirmation:String)->Result<String,AppError>{
    if confirmation!="DELETE" {return Err(AppError::Validation("explicit DELETE confirmation required".into()));}
    // Physical cleanup is restricted to the isolated test profile. Production remains append-only.
    let paths=AppPaths::from_app(&app)?;
    if paths.root.file_name().and_then(|s|s.to_str())!=Some("com.personaltradingjournal.desktop.demo"){
        return Err(AppError::Validation("physical custom-field cleanup is restricted to the isolated DEMO profile".into()));
    }
    // A fresh, validated safety backup is required before the transaction.
    let backup_path=backup::create_backup(&paths)?;
    restore::validate_backup(&backup_path)?;
    let mut conn=open_custom_fields_write(&app)?;
    crate::custom_fields::cleanup_unused_definition(&mut conn,&field_id,&confirmation)?;
    Ok(backup_path.to_string_lossy().to_string())
}

#[tauri::command]
pub fn record_custom_field_selection(app:AppHandle,input:crate::custom_fields::RecordSelectInput)->Result<(),AppError>{
    let mut conn=open_custom_fields_write(&app)?;
    crate::custom_fields::record_select(&mut conn,&input)
}
#[tauri::command]
pub fn current_custom_field_selection(app:AppHandle,owner_stage:String,owner_id:String,field_id:String)->Result<Option<crate::custom_fields::CurrentSelection>,AppError>{
    let conn=open_custom_fields_readonly(&app)?;
    crate::custom_fields::read_current_selection(&conn,&owner_stage,&owner_id,&field_id)
}
#[tauri::command]
pub fn list_custom_field_selection_history(app:AppHandle,owner_stage:String,owner_id:String,field_id:String)->Result<Vec<crate::custom_fields::HistoricalSelection>,AppError>{
    let conn=open_custom_fields_readonly(&app)?;
    crate::custom_fields::read_selection_history(&conn,&owner_stage,&owner_id,&field_id)
}
#[tauri::command]
pub fn record_custom_field_typed_value(app:AppHandle,input:crate::custom_fields::TypedValueInput)->Result<(),AppError>{
    let mut conn=open_custom_fields_write(&app)?;
    crate::custom_fields::record_typed_value(&mut conn,&input)
}
#[tauri::command]
pub fn current_custom_field_typed_value(app:AppHandle,owner_stage:String,owner_id:String,field_id:String)->Result<Option<crate::custom_fields::CurrentTypedValue>,AppError>{
    let conn=open_custom_fields_readonly(&app)?;
    crate::custom_fields::read_current_typed_value(&conn,&owner_stage,&owner_id,&field_id)
}
#[tauri::command]
pub fn list_custom_field_typed_history(app:AppHandle,owner_stage:String,owner_id:String,field_id:String)->Result<Vec<crate::custom_fields::HistoricalTypedValue>,AppError>{
    let conn=open_custom_fields_readonly(&app)?;
    crate::custom_fields::read_typed_history(&conn,&owner_stage,&owner_id,&field_id)
}
#[tauri::command]
pub fn analyze_custom_trade_field(app:AppHandle,filter:JournalFilterInput,field_id:String)->Result<crate::custom_analytics::CustomTradeAnalysis,AppError>{
    let mut conn=open_custom_fields_readonly(&app)?;
    let tx=conn.transaction()?;
    let result=crate::custom_analytics::analyze(&tx,filter,&field_id)?;
    tx.commit()?;
    Ok(result)
}
#[tauri::command]
pub fn analyze_custom_decision_field(app:AppHandle,filter:JournalFilterInput,field_id:String)->Result<crate::custom_analytics::CustomDecisionAnalysis,AppError>{
    let mut conn=open_custom_fields_readonly(&app)?;
    let tx=conn.transaction()?;
    let result=crate::custom_analytics::analyze_decisions(&tx,filter,&field_id)?;
    tx.commit()?;
    Ok(result)
}
#[derive(Serialize)]
pub struct DatabaseHealth {
    schema_version: u32,
    integrity: String,
    database_path: String,
}

#[tauri::command]
pub fn database_health(app: AppHandle) -> Result<DatabaseHealth, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    Ok(DatabaseHealth { schema_version: db::schema_version(&conn)?, integrity: db::integrity_check(&conn)?, database_path: paths.database().to_string_lossy().to_string() })
}


#[tauri::command]
pub fn runtime_readiness(app: AppHandle) -> Result<runtime::RuntimeReadiness, AppError> {
    let paths = AppPaths::from_app(&app)?;
    runtime::readiness(&paths)
}

#[tauri::command]
pub fn run_beta_self_test() -> Result<diagnostics::BetaSelfTestResult, AppError> {
    diagnostics::run()
}

#[tauri::command]
pub fn get_field_requirement_overrides(app: AppHandle) -> Result<String, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    Ok(db::setting(&conn, "field_requirement_overrides_v1")?.unwrap_or_else(|| "{}".into()))
}

#[tauri::command]
pub fn get_field_visibility_preferences(app: AppHandle) -> Result<String, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    Ok(db::setting(&conn, "field_visibility_preferences_v1")?.unwrap_or_else(|| "{}".into()))
}

#[tauri::command]
pub fn save_field_visibility_preferences(app: AppHandle, json: String) -> Result<(), AppError> {
    let parsed: serde_json::Value = serde_json::from_str(&json)
        .map_err(|_| AppError::Validation("invalid field visibility settings".into()))?;
    let object = parsed.as_object().ok_or_else(|| AppError::Validation("field visibility settings must be an object".into()))?;
    if object.len() > 200 || object.iter().any(|(k,v)| k.len() > 128 || !v.is_boolean()) {
        return Err(AppError::Validation("field visibility settings must contain at most 200 boolean entries".into()));
    }
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    conn.execute(
        "INSERT INTO app_settings(key,value) VALUES('field_visibility_preferences_v1',?1) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
        [json],
    )?;
    Ok(())
}


#[tauri::command]
pub fn get_custom_field_presentation(app: AppHandle) -> Result<String, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    crate::custom_presentation::get(&conn)
}

#[tauri::command]
pub fn save_custom_field_presentation(app: AppHandle, json: String) -> Result<(), AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    crate::custom_presentation::save(&conn, &json)
}

#[tauri::command]
pub fn get_field_placement_preferences(app: AppHandle) -> Result<String, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    Ok(db::setting(&conn, "field_placement_preferences_v1")?.unwrap_or_else(|| "{}".into()))
}

#[tauri::command]
pub fn save_field_placement_preferences(app: AppHandle, json: String) -> Result<(), AppError> {
    let parsed: serde_json::Value = serde_json::from_str(&json)
        .map_err(|_| AppError::Validation("invalid field placement settings".into()))?;
    let object = parsed.as_object().ok_or_else(|| AppError::Validation("field placement settings must be an object".into()))?;
    if object.len() > 200 || object.iter().any(|(k,v)| k.len() > 128 || !matches!(v.as_str(), Some("QUICK_AND_DETAILED" | "DETAILED_ONLY"))) {
        return Err(AppError::Validation("field placement settings must contain at most 200 valid field placements".into()));
    }
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    conn.execute(
        "INSERT INTO app_settings(key,value) VALUES('field_placement_preferences_v1',?1) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
        [json],
    )?;
    Ok(())
}

#[tauri::command]
pub fn get_field_order_preferences(app: AppHandle) -> Result<String, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    Ok(db::setting(&conn, "field_order_preferences_v1")?.unwrap_or_else(|| "{}".into()))
}

#[tauri::command]
pub fn save_field_order_preferences(app: AppHandle, json: String) -> Result<(), AppError> {
    let parsed: serde_json::Value = serde_json::from_str(&json)
        .map_err(|_| AppError::Validation("invalid field order settings".into()))?;
    let object = parsed.as_object()
        .ok_or_else(|| AppError::Validation("field order settings must be an object".into()))?;
    if object.len() > 200 || object.iter().any(|(k,v)| k.len() > 128 || v.as_u64().is_none_or(|rank| rank > 199)) {
        return Err(AppError::Validation("field order settings must contain at most 200 valid ranks".into()));
    }
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    conn.execute(
        "INSERT INTO app_settings(key,value) VALUES('field_order_preferences_v1',?1) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
        [json],
    )?;
    Ok(())
}

#[tauri::command]
pub fn get_field_text_preferences(app: AppHandle) -> Result<String, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    Ok(db::setting(&conn, "field_text_preferences_v1")?.unwrap_or_else(|| "{}".into()))
}

#[tauri::command]
pub fn save_field_text_preferences(app: AppHandle, json: String) -> Result<(), AppError> {
    let parsed: serde_json::Value = serde_json::from_str(&json)
        .map_err(|_| AppError::Validation("invalid field text preferences".into()))?;
    let object = parsed.as_object()
        .ok_or_else(|| AppError::Validation("field text preferences must be an object".into()))?;
    if object.len() > 200 || object.iter().any(|(k,v)| {
        k.len() > 128 || v.as_object().is_none_or(|fields| {
            fields.len() > 2 || fields.iter().any(|(name,value)|
                !matches!(name.as_str(), "label" | "help") ||
                value.as_str().is_none_or(|text| text.len() > 240))
        })
    }) {
        return Err(AppError::Validation("field text preferences exceed allowed labels/help limits".into()));
    }
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    conn.execute(
        "INSERT INTO app_settings(key,value) VALUES('field_text_preferences_v1',?1) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
        [json],
    )?;
    Ok(())
}

#[tauri::command]
/// All-Inputs Field Manager requirement overrides are booleans only.
 /// Validate at the native persistence boundary as well as the React editor:
 /// malformed IPC/old integrations must not store unrenderable requirement rules.
 fn validate_field_requirement_overrides_json(json: &str) -> Result<(), AppError> {
    let parsed: serde_json::Value = serde_json::from_str(json)
        .map_err(|_| AppError::Validation("invalid field requirement settings".into()))?;
    let map = parsed.as_object().ok_or_else(|| AppError::Validation(
        "field requirement settings must be a JSON object".into()
    ))?;
    if map.len() > 200 || map.iter().any(|(id, value)|
        id.trim().is_empty() || id.len() > 128 || !value.is_boolean()
    ) {
        return Err(AppError::Validation(
            "field requirement settings must contain at most 200 non-empty field IDs with boolean values".into()
        ));
    }
    Ok(())
}

// Scope these checks to explicit capture operations, never historical reads or unrelated saves.
fn ensure_capture_requirements(conn: &rusqlite::Connection, fields: &[(&str, Option<&str>)]) -> Result<(), AppError> {
    let json = db::setting(conn, "field_requirement_overrides_v1")?.unwrap_or_else(|| "{}".into());
    validate_field_requirement_overrides_json(&json)?;
    let map: serde_json::Value = serde_json::from_str(&json)?;
    for (id, value) in fields {
        if map.get(*id).and_then(|v| v.as_bool()) == Some(true)
            && value.is_none_or(|v| v.trim().is_empty()) {
            return Err(AppError::Validation(format!("Complete required field: {id}")));
        }
    }
    Ok(())
}

fn store_field_requirement_overrides(conn: &rusqlite::Connection, json: &str) -> Result<(), AppError> {
    // Validate before the SQLite upsert; an invalid update must preserve the
    // last good Required/Optional preferences exactly as they were.
    validate_field_requirement_overrides_json(json)?;
    conn.execute(
        "INSERT INTO app_settings(key,value) VALUES('field_requirement_overrides_v1',?1) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
        [json],
    )?;
    Ok(())
}

#[tauri::command]
pub fn save_field_requirement_overrides(app: AppHandle, json: String) -> Result<(), AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    store_field_requirement_overrides(&conn, &json)
}

#[tauri::command]
pub fn get_appearance_preferences(app: AppHandle) -> Result<String, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    Ok(db::setting(&conn, "appearance_preferences_v1")?.unwrap_or_else(|| "{}".into()))
}

#[tauri::command]
pub fn save_appearance_preferences(app: AppHandle, json: String) -> Result<(), AppError> {
    let parsed: serde_json::Value = serde_json::from_str(&json)
        .map_err(|_| AppError::Validation("invalid appearance settings".into()))?;
    let obj = parsed
        .as_object()
        .ok_or_else(|| AppError::Validation("appearance settings must be a JSON object".into()))?;

    let valid = |key: &str, allowed: &[&str]| -> Result<(), AppError> {
        if let Some(value) = obj.get(key) {
            let value = value
                .as_str()
                .ok_or_else(|| AppError::Validation(format!("appearance setting {key} must be a string")))?;
            if !allowed.contains(&value) {
                return Err(AppError::Validation(format!("invalid appearance setting {key}")));
            }
        }
        Ok(())
    };

    valid("theme", &["SYSTEM", "LIGHT", "DARK"])?;
    valid("fontSize", &["COMPACT", "DEFAULT", "LARGE"])?;
    valid("fontFamily", &["SYSTEM", "SEGOE", "SERIF"])?;
    valid("backgroundTone", &["NEUTRAL", "COOL", "WARM"])?;
    valid("accent", &["DEFAULT", "BLUE", "TEAL", "PURPLE", "AMBER"])?;

    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    conn.execute(
        "INSERT INTO app_settings(key,value) VALUES('appearance_preferences_v1',?1) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
        [json],
    )?;
    Ok(())
}

#[tauri::command]
pub fn get_backup_destination(app: AppHandle) -> Result<Option<String>, AppError> {
    use rusqlite::OptionalExtension;
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    Ok(conn.query_row(
        "SELECT value FROM app_settings WHERE key='backup_destination_v1'",
        [], |r| r.get::<_, String>(0),
    ).optional()?)
}

#[tauri::command]
pub fn set_backup_destination(app: AppHandle, destination: Option<String>) -> Result<(), AppError> {
    let normalized = destination.map(|s| s.trim().to_string()).filter(|s| !s.is_empty());
    let paths = AppPaths::from_app(&app)?;
    if let Some(ref dir) = normalized {
        let chosen = PathBuf::from(dir);
        if !chosen.is_dir() {
            return Err(AppError::Validation("Backup destination is not an accessible directory".into()));
        }
        // Do not place external backups inside the live database/attachment tree.
        let selected = std::fs::canonicalize(&chosen)?;
        let app_root = std::fs::canonicalize(&paths.root)?;
        if selected.starts_with(&app_root) && selected != std::fs::canonicalize(&paths.backups)? {
            return Err(AppError::Validation("Choose a folder outside the app data directory".into()));
        }
    }
    let conn = db::open_database(&paths.database())?;
    if let Some(dir) = normalized {
        conn.execute(
            "INSERT INTO app_settings(key,value) VALUES('backup_destination_v1',?1) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
            [dir],
        )?;
    } else {
        conn.execute("DELETE FROM app_settings WHERE key='backup_destination_v1'", [])?;
    }
    Ok(())
}

#[tauri::command]
pub fn create_backup(app: AppHandle) -> Result<String, AppError> {
    let paths = AppPaths::from_app(&app)?;
    // Always make the app-managed verified backup first; the user folder is a second recoverable copy.
    let internal_path = backup::create_backup(&paths)?;
    restore::validate_backup(&internal_path)?;
    if let Some(dir) = get_backup_destination(app)? {
        // A previously selected directory can be renamed or replaced after it was saved.
        // Resolve it again at backup time instead of trusting stale preference state.
        let selected = std::fs::canonicalize(&dir)
            .map_err(|err| AppError::Validation(format!(
                "External backup directory is unavailable: {err}. Verified internal backup: {}",
                internal_path.display()
            )))?;
        let app_root = std::fs::canonicalize(&paths.root)?;
        let internal_dir = std::fs::canonicalize(&paths.backups)?;
        if selected.starts_with(&app_root) && selected != internal_dir {
            return Err(AppError::Validation(format!(
                "External backup directory moved inside live app data. Verified internal backup: {}",
                internal_path.display()
            )));
        }
        let copied = backup::copy_backup_to_directory(&internal_path, &selected)
            .map_err(|err| AppError::Validation(format!(
                "External backup failed: {err}. A verified internal backup remains at {}",
                internal_path.display()
            )))?;
        restore::validate_backup(&copied).map_err(|err| AppError::Validation(format!(
            "External backup validation failed: {err}. A verified internal backup remains at {}",
            internal_path.display()
        )))?;
        Ok(copied.to_string_lossy().to_string())
    } else {
        Ok(internal_path.to_string_lossy().to_string())
    }
}

#[tauri::command]
pub fn validate_backup(backup_path: String) -> Result<restore::BackupInfo, AppError> { restore::validate_backup(&PathBuf::from(backup_path)) }

#[tauri::command]
pub fn restore_backup_to_staging(app: AppHandle, backup_path: String) -> Result<String, AppError> {
    let paths = AppPaths::from_app(&app)?;
    Ok(restore::restore_to_staging(&paths, &PathBuf::from(backup_path))?.to_string_lossy().to_string())
}

#[tauri::command]
pub fn replace_live_from_backup(app: AppHandle, backup_path: String) -> Result<restore::RestoreResult, AppError> {
    let paths = AppPaths::from_app(&app)?;
    restore::replace_live_from_backup(&paths, &PathBuf::from(backup_path))
}

#[tauri::command]
pub fn create_draft_session(app: AppHandle, input: CreateSessionInput) -> Result<SessionSummary, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::create_draft_session(&conn, input)
}

#[tauri::command]
pub fn update_draft_session(app: AppHandle, input: UpdateDraftSessionInput) -> Result<SessionSummary, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::update_draft_session(&conn, input)
}

#[tauri::command]
pub fn save_initial_plan_draft(app: AppHandle, session_id: String, json: String) -> Result<(), AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::save_initial_plan_draft(&conn, &session_id, &json)
}

#[tauri::command]
pub fn get_initial_plan_draft(app: AppHandle, session_id: String) -> Result<Option<String>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::get_initial_plan_draft(&conn, &session_id)
}

#[tauri::command]
pub fn list_sessions(app: AppHandle, limit: Option<u32>) -> Result<Vec<SessionSummary>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::list_sessions(&conn, limit.unwrap_or(20).min(200))
}

#[tauri::command]
pub fn list_instruments(app: AppHandle) -> Result<Vec<InstrumentDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::list_instruments(&conn)
}

#[tauri::command]
pub fn list_all_instruments(app: AppHandle) -> Result<Vec<InstrumentDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::list_all_instruments(&conn)
}

#[tauri::command]
pub fn create_instrument(app: AppHandle, input: CreateInstrumentInput) -> Result<InstrumentDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::create_instrument(&conn, input)
}

#[tauri::command]
pub fn update_instrument(app: AppHandle, input: UpdateInstrumentInput) -> Result<InstrumentDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::update_instrument(&conn, input)
}

#[tauri::command]
pub fn reorder_instruments(app: AppHandle, input: ReorderInstrumentsInput) -> Result<Vec<InstrumentDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let mut conn = db::open_database(&paths.database())?;
    repository::reorder_instruments(&mut conn, input)
}

#[tauri::command]
pub fn level_source_favorites(
    app: AppHandle, legacy_ids: Vec<String>, toggle_id: Option<String>,
) -> Result<Vec<String>, AppError> {
    use rusqlite::{OptionalExtension, TransactionBehavior};
    let paths = AppPaths::from_app(&app)?;
    let mut conn = db::open_database(&paths.database())?;
    let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
    let stored: Option<String> = tx.query_row(
        "SELECT value FROM app_settings WHERE key='level_source_favorites_v1'",
        [], |row| row.get(0),
    ).optional()?;
    let mut ids: std::collections::BTreeSet<String> = match stored.as_ref() {
        Some(raw) => serde_json::from_str(raw).map_err(|_| AppError::Validation("Invalid saved level source favorites".into()))?,
        None => legacy_ids.into_iter().filter(|id|!id.trim().is_empty()).collect(),
    };
    if let Some(id) = toggle_id.as_ref() {
        let known: bool = tx.query_row(
            "SELECT EXISTS(SELECT 1 FROM level_source_types WHERE source_type_id=?1)", [id], |r|r.get(0),
        )?;
        if !known {
            return Err(AppError::Validation("Level source is unavailable".into()));
        }
        if !ids.remove(id) {
            ids.insert(id.clone());
        }
    }
    if stored.is_none() || toggle_id.is_some() {
        let value = serde_json::to_string(&ids).map_err(|_| AppError::Validation("Could not serialize favorites".into()))?;
        tx.execute(
            "INSERT INTO app_settings(key,value) VALUES('level_source_favorites_v1',?1)
             ON CONFLICT(key) DO UPDATE SET value=excluded.value",
            [value],
        )?;
    }
    tx.commit()?;
    Ok(ids.into_iter().collect())
}

#[tauri::command]
pub fn list_level_sources(app: AppHandle) -> Result<Vec<LevelSourceTypeDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::list_level_sources(&conn)
}

#[tauri::command]
pub fn list_all_level_sources(app: AppHandle) -> Result<Vec<LevelSourceTypeDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::list_all_level_sources(&conn)
}

#[tauri::command]
pub fn create_level_source(app: AppHandle, input: CreateLevelSourceInput) -> Result<LevelSourceTypeDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::create_level_source(&conn, input)
}

#[tauri::command]
pub fn update_level_source(app: AppHandle, input: UpdateLevelSourceInput) -> Result<LevelSourceTypeDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::update_level_source(&conn, input)
}

#[tauri::command]
pub fn reorder_level_sources(app: AppHandle, input: ReorderLevelSourcesInput) -> Result<Vec<LevelSourceTypeDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let mut conn = db::open_database(&paths.database())?;
    repository::reorder_level_sources(&mut conn, input)
}

#[tauri::command]
pub fn confirm_initial_plan(app: AppHandle, input: ConfirmInitialPlanInput) -> Result<ConfirmPlanResult, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let mut conn = db::open_database(&paths.database())?;
    repository::confirm_initial_plan(&mut conn, input)
}

#[tauri::command]
pub fn get_current_plan(app: AppHandle, session_id: String) -> Result<CurrentPlanDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::get_current_plan(&conn, &session_id)
}

#[tauri::command]
pub fn create_plan_revision(app: AppHandle, input: CreatePlanRevisionInput) -> Result<String, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let mut conn = db::open_database(&paths.database())?;
    repository::create_plan_revision(&mut conn, input)
}

#[tauri::command]
pub fn revise_candidate(app: AppHandle, input: ReviseCandidateInput) -> Result<String, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let mut conn = db::open_database(&paths.database())?;
    repository::revise_candidate(&mut conn, input)
}

#[tauri::command]
pub fn add_candidate_status(app: AppHandle, input: AddCandidateStatusInput) -> Result<(), AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::add_candidate_status(&conn, input)
}

#[tauri::command]
pub fn list_plan_timeline(app: AppHandle, session_id: String) -> Result<Vec<TimelineEventDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::list_plan_timeline(&conn, &session_id)
}

#[tauri::command]
pub fn list_evidence_types(app: AppHandle, include_inactive: Option<bool>) -> Result<Vec<EvidenceTypeDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::query_evidence_types(&conn, include_inactive.unwrap_or(false))
}

#[tauri::command]
pub fn add_live_candidate(app: AppHandle, input: AddLiveCandidateInput) -> Result<AddLiveCandidateResult, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let mut conn = db::open_database(&paths.database())?;
    repository::add_live_candidate(&mut conn, input)
}

#[tauri::command]
pub fn add_evidence_observation(app: AppHandle, input: EvidenceObservationInput) -> Result<String, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::add_evidence_observation(&conn, input)
}

#[tauri::command]
pub fn add_evidence_observations_atomic(app: AppHandle, inputs: Vec<EvidenceObservationInput>) -> Result<Vec<String>, AppError> {
    let paths=AppPaths::from_app(&app)?;
    let mut conn=db::open_database(&paths.database())?;
    repository::add_evidence_observations_atomic(&mut conn,inputs)
}

#[tauri::command]
pub fn list_candidate_evidence(app: AppHandle, candidate_id: String) -> Result<Vec<EvidenceObservationDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::list_candidate_evidence(&conn, &candidate_id)
}

#[tauri::command]
pub fn check_plan_consistency(app: AppHandle, session_id: String) -> Result<PlanConsistencyDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::check_plan_consistency(&conn, &session_id)
}


#[tauri::command]
pub fn create_candidate_decision(app: AppHandle, input: CreateCandidateDecisionInput) -> Result<CandidateDecisionDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::create_candidate_decision(&conn, input)
}

#[tauri::command]
pub fn list_candidate_decisions(app: AppHandle, candidate_id: String) -> Result<Vec<CandidateDecisionDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::list_candidate_decisions(&conn, &candidate_id)
}

#[tauri::command]
pub fn create_trade_with_entry(app: AppHandle, input: CreateTradeExecutionInput) -> Result<TradeDetailDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let mut conn = db::open_database(&paths.database())?;
    repository::create_trade_with_entry(&mut conn, input)
}

#[tauri::command]
pub fn add_trade_fill(app: AppHandle, input: AddTradeFillInput) -> Result<TradeDetailDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let mut conn = db::open_database(&paths.database())?;
    repository::add_trade_fill(&mut conn, input)
}

#[tauri::command]
pub fn move_trade_stop(app: AppHandle, input: MoveStopInput) -> Result<TradeDetailDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let mut conn = db::open_database(&paths.database())?;
    repository::move_trade_stop(&mut conn, input)
}

#[tauri::command]
pub fn create_multi_leg_trade(app: AppHandle,input:repository::MultiLegEntryInput)->Result<TradeDetailDto,AppError>{
    let paths=AppPaths::from_app(&app)?;let mut conn=db::open_database(&paths.database())?;repository::create_multi_leg_trade(&mut conn,input)
}
#[tauri::command]
pub fn add_leg_fill(app: AppHandle,input:repository::LegFillInput)->Result<TradeDetailDto,AppError>{
    let paths=AppPaths::from_app(&app)?;let mut conn=db::open_database(&paths.database())?;repository::add_leg_fill(&mut conn,input)
}
#[tauri::command]
pub fn move_leg_stop(app: AppHandle,input:repository::LegStopInput)->Result<TradeDetailDto,AppError>{
    let paths=AppPaths::from_app(&app)?;let mut conn=db::open_database(&paths.database())?;repository::move_leg_stop(&mut conn,input)
}
#[tauri::command]
pub fn move_shared_leg_stop(app: AppHandle, input: MoveStopInput) -> Result<TradeDetailDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let mut conn = db::open_database(&paths.database())?;
    repository::move_shared_leg_stop(&mut conn, input)
}

#[tauri::command]
pub fn list_unexecuted_trade_decisions(app: AppHandle, session_id: String) -> Result<Vec<CandidateDecisionDto>, AppError> {
    let paths=AppPaths::from_app(&app)?;
    let conn=db::open_database(&paths.database())?;
    repository::list_unexecuted_trade_decisions(&conn,&session_id)
}

#[tauri::command]
pub fn get_trade_for_decision(app: AppHandle, session_id: String, decision_id: String) -> Result<Option<TradeDetailDto>, AppError> {
    let paths=AppPaths::from_app(&app)?;
    let conn=db::open_database(&paths.database())?;
    repository::get_trade_for_decision(&conn,&session_id,&decision_id)
}

#[tauri::command]
pub fn get_trade_detail(app: AppHandle, trade_id: String) -> Result<TradeDetailDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::get_trade_detail(&conn, &trade_id)
}

// Correction commands use the isolated application's SQLite path, not a
// caller-supplied path. Values are validated transactionally in Rust.
#[tauri::command]
pub fn list_trade_correction_history(app:AppHandle,trade_id:String)
    ->Result<Vec<crate::fill_corrections::CorrectionHistoryEvent>,AppError>{
    let paths=AppPaths::from_app(&app)?;
    let conn=db::open_database(&paths.database())?;
    crate::fill_corrections::list_trade_correction_history(&conn,&trade_id)
}

#[tauri::command]
pub fn preview_fill_correction(app:AppHandle,input:crate::fill_corrections::FillCorrectionRequest)
    ->Result<crate::fill_corrections::FillCorrectionPreview,AppError>{
    let paths=AppPaths::from_app(&app)?;
    let conn=db::open_database(&paths.database())?;
    crate::fill_corrections::preview_fill_correction(&conn,&input)
}

#[tauri::command]
pub fn record_fill_correction(app:AppHandle,input:crate::fill_corrections::FillCorrectionRequest,expected_revision:i64)
    ->Result<crate::fill_corrections::FillCorrectionReceipt,AppError>{
    let paths=AppPaths::from_app(&app)?;
    let mut conn=db::open_database(&paths.database())?;
    crate::fill_corrections::record_fill_correction(&mut conn,input,expected_revision)
}

/// Header-only, user-selected CSV introspection. No journal writes and no
/// implied NinjaTrader mapping; this is NOT an import command.
#[tauri::command]
pub fn inspect_ninjatrader_csv_headers(path:String)
    ->Result<crate::import_readiness::CsvReadinessReport,AppError>{
    crate::import_readiness::inspect_execution_csv(std::path::Path::new(&path))
}

#[tauri::command]
pub fn assign_setup_to_zone(app:AppHandle,candidate_id:String,version_id:String,reason:String)
 -> Result<String,AppError>{
 let paths=AppPaths::from_app(&app)?;
 let mut c=db::open_database(&paths.database())?;
 crate::setup_playbook::assign_setup_to_zone(&mut c,&candidate_id,&version_id,&reason)
}
#[tauri::command]
pub fn list_setup_versions(app:AppHandle)
 -> Result<Vec<crate::setup_playbook::SetupVersion>,AppError>{
 let paths=AppPaths::from_app(&app)?;
 let c=db::open_database(&paths.database())?;
 crate::setup_playbook::list_versions(&c)
}
#[tauri::command]
pub fn save_setup_version(app:AppHandle,input:crate::setup_playbook::SaveSetupVersionInput)
 -> Result<crate::setup_playbook::SetupVersion,AppError>{
 let paths=AppPaths::from_app(&app)?;
 let mut c=db::open_database(&paths.database())?;
 crate::setup_playbook::save_version(&mut c,input)
}
#[tauri::command]
pub fn deactivate_setup(app:AppHandle,setup_id:String)->Result<(),AppError>{
 let paths=AppPaths::from_app(&app)?;
 let c=db::open_database(&paths.database())?;
 crate::setup_playbook::deactivate(&c,&setup_id)
}
#[tauri::command]
pub fn link_setup_trade(app:AppHandle,trade_id:String,version_id:String,link_note:Option<String>)
 -> Result<(),AppError>{
 let paths=AppPaths::from_app(&app)?;
 let c=db::open_database(&paths.database())?;
 crate::setup_playbook::link_closed_trade(&c,&trade_id,&version_id,link_note)
}
#[tauri::command]
pub fn setup_playbook_performance(app:AppHandle)
 -> Result<Vec<crate::setup_playbook::SetupPerformance>,AppError>{
 let paths=AppPaths::from_app(&app)?;
 let c=db::open_database(&paths.database())?;
 crate::setup_playbook::setup_performance(&c)
}

#[tauri::command]
pub fn list_cross_session_pending_reviews(app: AppHandle) -> Result<Vec<repository::CrossSessionPendingReviewDto>, AppError> {
    let paths=AppPaths::from_app(&app)?;
    let conn=db::open_database(&paths.database())?;
    repository::list_cross_session_pending_reviews(&conn,250)
}

#[tauri::command]
pub fn list_session_trades(app: AppHandle, session_id: String) -> Result<Vec<TradeMetricsDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::list_session_trades(&conn, &session_id)
}


#[tauri::command]
pub fn list_mistake_types(app: AppHandle) -> Result<Vec<MistakeTypeDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::list_mistake_types(&conn)
}

#[tauri::command]
pub fn save_trade_review(app: AppHandle, input: SaveTradeReviewInput) -> Result<TradeReviewDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let mut conn = db::open_database(&paths.database())?;
    repository::save_trade_review(&mut conn, input)
}

#[tauri::command]
pub fn get_trade_review(app: AppHandle, trade_id: String) -> Result<Option<TradeReviewDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::get_trade_review(&conn, &trade_id)
}


#[tauri::command]
pub fn list_rules(app: AppHandle) -> Result<Vec<RuleDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::list_rules(&conn)
}

#[tauri::command]
pub fn save_trade_rule_check(app: AppHandle, input: SaveTradeRuleCheckInput) -> Result<TradeRuleCheckDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let mut conn = db::open_database(&paths.database())?;
    repository::save_trade_rule_check(&mut conn, input)
}

#[tauri::command]
pub fn get_trade_rule_check(app: AppHandle, trade_id: String) -> Result<Option<TradeRuleCheckDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::get_trade_rule_check(&conn, &trade_id)
}

#[tauri::command]
pub fn get_session_review_summary(app: AppHandle, session_id: String) -> Result<SessionReviewSummaryDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::get_session_review_summary(&conn, &session_id)
}

#[tauri::command]
pub fn save_session_review(app: AppHandle, input: SaveSessionReviewInput) -> Result<SessionReviewDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let mut conn = db::open_database(&paths.database())?;
    repository::save_session_review(&mut conn, input)
}

#[tauri::command]
pub fn get_session_review(app: AppHandle, session_id: String) -> Result<Option<SessionReviewDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::get_session_review(&conn, &session_id)
}


#[tauri::command]
pub fn list_journal_filter_catalog(app: AppHandle) -> Result<Vec<repository::JournalFilterCatalogRow>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::list_journal_filter_catalog(&conn)
}

#[tauri::command]
pub fn list_journal_trades(app: AppHandle, filter: JournalFilterInput) -> Result<Vec<JournalTradeRowDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::list_journal_trades(&conn, filter)
}

#[tauri::command]
pub fn list_decision_only_analytics(app: AppHandle, filter: JournalFilterInput) -> Result<Vec<DecisionOnlyAnalyticsDto>, AppError> {
    let paths=AppPaths::from_app(&app)?;
    let conn=db::open_database(&paths.database())?;
    repository::list_decision_only_analytics(&conn,filter)
}

#[tauri::command]
pub fn list_decision_reviews(app:AppHandle,decision_id:String)->Result<Vec<crate::decision_reviews::DecisionReviewEvent>,AppError>{
 let paths=AppPaths::from_app(&app)?;let conn=db::open_database(&paths.database())?;
 crate::decision_reviews::list(&conn,&decision_id)
}
#[tauri::command]
pub fn save_decision_review(app:AppHandle,input:crate::decision_reviews::SaveDecisionReviewInput)->Result<crate::decision_reviews::DecisionReviewEvent,AppError>{
 let paths=AppPaths::from_app(&app)?;let mut conn=db::open_database(&paths.database())?;
 ensure_capture_requirements(&conn,&[("independent.context",input.observed_context.as_deref())])?;
 crate::decision_reviews::save(&mut conn,input)
}
#[tauri::command]
pub fn list_decision_reason_analytics(app: AppHandle, filter: JournalFilterInput) -> Result<Vec<DecisionReasonAnalyticsDto>, AppError> {
    let paths=AppPaths::from_app(&app)?;
    let conn=db::open_database(&paths.database())?;
    repository::list_decision_reason_analytics(&conn,filter)
}

#[tauri::command]
pub fn get_analytics_summary(app: AppHandle, filter: JournalFilterInput) -> Result<AnalyticsSummaryDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::get_analytics_summary(&conn, filter)
}

#[tauri::command]
pub fn list_mistake_summary(app: AppHandle, filter: JournalFilterInput) -> Result<Vec<MistakeSummaryDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::list_mistake_summary(&conn, filter)
}


#[tauri::command]
pub fn import_attachment(app: AppHandle, input: attachments::ImportAttachmentInput) -> Result<attachments::AttachmentDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    repository::ensure_default_workspace(&conn)?;
    attachments::import_attachment(&conn, &paths, input)
}

#[tauri::command]
pub fn list_attachments(app: AppHandle, owner_type: String, owner_id: String) -> Result<Vec<attachments::AttachmentDto>, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    attachments::list_attachments(&conn, &owner_type, &owner_id)
}

#[tauri::command]
pub fn attachment_data_url(app: AppHandle, attachment_id: String) -> Result<String, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    attachments::attachment_data_url(&conn, &paths, &attachment_id)
}

#[tauri::command]
pub fn update_attachment(app: AppHandle, input: attachments::UpdateAttachmentInput) -> Result<attachments::AttachmentDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    attachments::update_attachment(&conn, input)
}

#[tauri::command]
pub fn replace_attachment_file(app: AppHandle, input: attachments::ReplaceAttachmentFileInput) -> Result<attachments::AttachmentDto, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    attachments::replace_attachment_file(&conn, &paths, input)
}

#[tauri::command]
pub fn delete_attachment(app: AppHandle, attachment_id: String) -> Result<(), AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    attachments::delete_attachment(&conn, &paths, &attachment_id)
}

#[tauri::command]
pub fn export_journal_html(app: AppHandle, filter: JournalFilterInput) -> Result<exports::ExportResult, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    exports::export_html(&conn, &paths, filter)
}

#[tauri::command]
pub fn export_journal_csv(app: AppHandle, filter: JournalFilterInput) -> Result<exports::ExportResult, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    exports::export_csv(&conn, &paths, filter)
}

#[tauri::command]
pub fn export_journal_decisions_csv(app: AppHandle, filter: JournalFilterInput) -> Result<exports::ExportResult, AppError> {
    let paths = AppPaths::from_app(&app)?;
    let conn = db::open_database(&paths.database())?;
    exports::export_decision_csv(&conn, &paths, filter)
}

#[tauri::command]
pub fn open_export_folder(app: AppHandle) -> Result<(), AppError> {
    // Only the application-owned export directory may be opened; no caller-supplied path.
    let paths = AppPaths::from_app(&app)?;
    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("explorer.exe")
            .arg(&paths.exports)
            .spawn()?;
        Ok(())
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = paths;
        Err(AppError::Validation("Open export folder is supported on Windows only".into()))
    }
}

#[cfg(test)]
mod field_requirement_override_guard_tests {
    use super::validate_field_requirement_overrides_json as valid;

    #[test]
    fn scoped_capture_requirements_preserve_unknown_and_unrelated_operations() {
        let conn=rusqlite::Connection::open_in_memory().unwrap();
        conn.execute_batch("CREATE TABLE app_settings(key TEXT PRIMARY KEY,value TEXT NOT NULL)").unwrap();
        let check=|fields:&[(&str,Option<&str>)]|super::ensure_capture_requirements(&conn,fields);
        assert!(check(&[("context.structure",None)]).is_ok());
        super::store_field_requirement_overrides(&conn,r#"{"context.structure":true,"weekly.note":true,"independent.context":true,"context.note":false}"#).unwrap();
        assert!(check(&[("context.structure",None)]).is_err());
        assert!(check(&[("context.structure",Some("UNKNOWN")),("context.note",None)]).is_ok());
        assert!(check(&[("weekly.note",Some("  "))]).is_err());
        assert!(check(&[("weekly.note",Some("Reviewed"))]).is_ok());
        assert!(check(&[("independent.context",None)]).is_err());
        assert!(check(&[("independent.context",Some("Observed rejection"))]).is_ok());
        assert!(check(&[]).is_ok());
    }

    #[test]
    fn valid_optional_and_user_required_map_passes() {
        assert!(valid("{}").is_ok());
        assert!(valid(r#"{"plan.mainScenario":true,"decision.note":false}"#).is_ok());
        assert!(valid(r#"{"candidate.sources":true,"review.note":true}"#).is_ok());
    }

    #[test]
    fn sqlite_roundtrip_and_invalid_update_leave_original_requirements_untouched() {
        let conn=rusqlite::Connection::open_in_memory().expect("disposable SQLite");
        conn.execute_batch("CREATE TABLE app_settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);")
            .expect("minimal settings schema");
        let initial=r#"{"plan.mainScenario":true,"decision.note":false}"#;
        super::store_field_requirement_overrides(&conn,initial).unwrap();
        let persisted=|| -> String {
            conn.query_row("SELECT value FROM app_settings WHERE key='field_requirement_overrides_v1'",
                [],|row|row.get(0)).unwrap()
        };
        assert_eq!(persisted(),initial);
        assert!(super::store_field_requirement_overrides(&conn,r#"{"plan.mainScenario":"yes"}"#).is_err());
        assert!(super::store_field_requirement_overrides(&conn,r#"{"decision.note":null}"#).is_err());
        assert_eq!(persisted(),initial,"invalid IPC must not overwrite good settings");
        let updated=r#"{"plan.mainScenario":false,"decision.note":true}"#;
        super::store_field_requirement_overrides(&conn,updated).unwrap();
        assert_eq!(persisted(),updated);
    }

    #[test]
    fn required_optional_switch_applies_to_next_capture_without_rewriting_history() {
        let conn=rusqlite::Connection::open_in_memory().unwrap();
        crate::db::migrate(&conn).unwrap();
        conn.execute_batch("INSERT INTO workspaces(workspace_id,name,created_at) VALUES('toggle-w','Synthetic','now'); INSERT INTO instruments(instrument_id,workspace_id,symbol,tick_size,point_value) VALUES('toggle-i','toggle-w','ES',0.25,50); INSERT INTO sessions(session_id,workspace_id,instrument_id,session_date,environment,opened_at,status,created_at,updated_at) VALUES('toggle-s','toggle-w','toggle-i','2026-11-23','DEMO','now','DRAFT','now','now');").unwrap();
        conn.execute("INSERT INTO market_context_events(event_id,session_id,observed_at,recorded_at,structure,note) VALUES('toggle-old','toggle-s','2026-11-23T07:00:00Z','2026-11-23T07:01:00Z',NULL,'Historical observation')",[]).unwrap();
        let before=serde_json::to_value(crate::market_context::list(&conn,"toggle-s").unwrap()).unwrap();
        let check=|value|super::ensure_capture_requirements(&conn,&[("context.structure",value)]);
        super::store_field_requirement_overrides(&conn,r#"{"context.structure":false}"#).unwrap();
        assert!(check(None).is_ok());
        super::store_field_requirement_overrides(&conn,r#"{"context.structure":true}"#).unwrap();
        assert!(check(None).is_err());
        assert!(check(Some("   ")).is_err());
        assert!(check(Some("UNKNOWN")).is_ok());
        assert!(super::ensure_capture_requirements(&conn,&[("context.note",None)]).is_ok());
        super::store_field_requirement_overrides(&conn,r#"{"context.structure":false}"#).unwrap();
        assert!(check(None).is_ok());
        assert!(check(Some("")).is_ok());
        assert_eq!(serde_json::to_value(crate::market_context::list(&conn,"toggle-s").unwrap()).unwrap(),before);
        assert_eq!(crate::db::integrity_check(&conn).unwrap(),"ok");
    }

    #[test]
    fn malformed_requirement_maps_are_rejected_before_persistence() {
        for input in [
            "null", "[]", "true", r#"{"plan.mainScenario":"true"}"#,
            r#"{"decision.note":1}"#, r#"{"decision.note":null}"#,
            r#"{"":true}"#, r#"{" ":false}"#, "{malformed}",
        ] {
            assert!(valid(input).is_err(), "unexpectedly accepted: {input}");
        }
        let long_key = "x".repeat(129);
        assert!(valid(&format!(r#"{{"{long_key}":true}}"#)).is_err());
        let oversized = (0..201).map(|i|format!(r#""field.{i}":true"#))
            .collect::<Vec<_>>().join(",");
        assert!(valid(&format!("{{{oversized}}}")).is_err());
    }
}

#[tauri::command]
pub fn list_weekly_actions(app:AppHandle,week_start:String,filter_snapshot_json:String)
  ->Result<Vec<crate::weekly_actions::WeeklyActionEvent>,AppError>{
    let paths=AppPaths::from_app(&app)?;
    let conn=db::open_database(&paths.database())?;
    crate::weekly_actions::list_weekly_actions(&conn,&week_start,&filter_snapshot_json)
}

#[tauri::command]
pub fn list_weekly_history(app:AppHandle,week_start:String)
  ->Result<Vec<crate::weekly_actions::WeeklyActionEvent>,AppError>{
    let paths=AppPaths::from_app(&app)?;
    let conn=db::open_database(&paths.database())?;
    crate::weekly_actions::list_weekly_history(&conn,&week_start)
}

#[tauri::command]
pub fn save_weekly_action(app:AppHandle,input:crate::weekly_actions::SaveWeeklyActionInput)
  ->Result<crate::weekly_actions::WeeklyActionEvent,AppError>{
    let paths=AppPaths::from_app(&app)?;
    let mut conn=db::open_database(&paths.database())?;
    ensure_capture_requirements(&conn,&[("weekly.note",input.note.as_deref())])?;
    crate::weekly_actions::save_weekly_action(&mut conn,input)
}

#[tauri::command]
pub fn list_trade_historical_sources(app:AppHandle,trade_id:String)
 ->Result<Vec<crate::source_type_corrections::HistoricalSourceReadout>,AppError>{
    let paths=AppPaths::from_app(&app)?;
    let conn=db::open_database(&paths.database())?;
    crate::source_type_corrections::sources_at_decision(&conn,&trade_id)
}
#[tauri::command]
pub fn preview_source_type_correction(app:AppHandle,input:crate::source_type_corrections::SourceTypeCorrectionRequest)
 ->Result<crate::source_type_corrections::SourceTypeCorrectionPreview,AppError>{
    let paths=AppPaths::from_app(&app)?;
    let conn=db::open_database(&paths.database())?;
    crate::source_type_corrections::preview(&conn,&input)
}
#[tauri::command]
pub fn record_source_type_correction(app:AppHandle,input:crate::source_type_corrections::SourceTypeCorrectionRequest)
 ->Result<crate::source_type_corrections::SourceTypeCorrectionEvent,AppError>{
    let paths=AppPaths::from_app(&app)?;
    let mut conn=db::open_database(&paths.database())?;
    crate::source_type_corrections::record(&mut conn,input)
}
#[tauri::command]
pub fn list_trade_source_type_corrections(app:AppHandle,trade_id:String)
 ->Result<Vec<crate::source_type_corrections::SourceTypeCorrectionEvent>,AppError>{
    let paths=AppPaths::from_app(&app)?;
    let conn=db::open_database(&paths.database())?;
    crate::source_type_corrections::list_source_corrections_for_trade(&conn,&trade_id)
}

#[tauri::command]
pub fn preview_source_price_correction(app:AppHandle,input:crate::source_price_corrections::SourcePriceCorrectionRequest)
 ->Result<crate::source_price_corrections::SourcePriceCorrectionPreview,AppError>{
 let paths=AppPaths::from_app(&app)?;
 let conn=db::open_database(&paths.database())?;
 crate::source_price_corrections::preview(&conn,&input)
}
#[tauri::command]
pub fn record_source_price_correction(app:AppHandle,input:crate::source_price_corrections::SourcePriceCorrectionRequest)
 ->Result<crate::source_price_corrections::SourcePriceCorrectionEvent,AppError>{
 let paths=AppPaths::from_app(&app)?;
 let mut conn=db::open_database(&paths.database())?;
 crate::source_price_corrections::record(&mut conn,input)
}
#[tauri::command]
pub fn list_trade_source_price_corrections(app:AppHandle,trade_id:String)
 ->Result<Vec<crate::source_price_corrections::SourcePriceCorrectionEvent>,AppError>{
 let paths=AppPaths::from_app(&app)?;
 let conn=db::open_database(&paths.database())?;
 crate::source_price_corrections::list_for_trade(&conn,&trade_id)
}
#[tauri::command]
pub fn preview_initial_risk_correction(app:AppHandle,input:crate::initial_risk_corrections::InitialRiskCorrectionRequest)
 ->Result<crate::initial_risk_corrections::InitialRiskCorrectionPreview,AppError>{
    let paths=AppPaths::from_app(&app)?;
    let conn=db::open_database(&paths.database())?;
    crate::initial_risk_corrections::preview(&conn,&input)
}
#[tauri::command]
pub fn record_initial_risk_correction(app:AppHandle,input:crate::initial_risk_corrections::InitialRiskCorrectionRequest)
 ->Result<crate::initial_risk_corrections::InitialRiskCorrectionEvent,AppError>{
    let paths=AppPaths::from_app(&app)?;
    let mut conn=db::open_database(&paths.database())?;
    crate::initial_risk_corrections::record(&mut conn,input)
}
#[tauri::command]
pub fn list_initial_risk_corrections(app:AppHandle,trade_id:String)
 ->Result<Vec<crate::initial_risk_corrections::InitialRiskCorrectionEvent>,AppError>{
    let paths=AppPaths::from_app(&app)?;
    let conn=db::open_database(&paths.database())?;
    crate::initial_risk_corrections::list_initial_risk_corrections(&conn,&trade_id)
}

#[tauri::command]
pub fn is_package_c_demo(app:AppHandle)->bool{
    app.config().identifier=="com.personaltradingjournal.desktop.demo.packagec"
}

fn require_isolated_package_c_demo(app:&AppHandle)->Result<(),AppError>{
    if app.config().identifier!="com.personaltradingjournal.desktop.demo.packagec"{
        return Err(AppError::Validation("Import is permitted only inside the separately identified Package C DEMO app".into()));
    }
    Ok(())
}

#[tauri::command]
pub fn preview_package_c_demo_import(app:AppHandle,backup_path:String)
 ->Result<crate::demo_transfer::DemoTransferPreview,AppError>{
    require_isolated_package_c_demo(&app)?;
    let paths=AppPaths::from_app(&app)?;
    crate::demo_transfer::preview(&paths,&PathBuf::from(backup_path))
}

#[tauri::command]
pub fn import_package_b_demo_backup(app:AppHandle,backup_path:String,expected_archive_sha256:String)
 ->Result<restore::RestoreResult,AppError>{
    require_isolated_package_c_demo(&app)?;
    let paths=AppPaths::from_app(&app)?;
    crate::demo_transfer::import_into_empty(&paths,&PathBuf::from(backup_path),&expected_archive_sha256)
}

#[tauri::command]
pub fn list_market_context(app:AppHandle,session_id:String)->Result<Vec<crate::market_context::ContextEvent>,AppError>{let paths=AppPaths::from_app(&app)?;let conn=db::open_database(&paths.database())?;crate::market_context::list(&conn,&session_id)}
#[tauri::command]
pub fn save_market_context(app:AppHandle,input:crate::market_context::ContextInput)->Result<crate::market_context::ContextEvent,AppError>{let paths=AppPaths::from_app(&app)?;let mut conn=db::open_database(&paths.database())?;ensure_capture_requirements(&conn,&[("context.structure",input.structure.as_deref()),("context.volatility",input.volatility.as_deref()),("context.phase",input.phase.as_deref()),("context.news",input.news.as_deref()),("context.note",input.note.as_deref())])?;crate::market_context::save(&mut conn,input)}

#[tauri::command]
pub fn list_market_context_options(app:AppHandle)->Result<Vec<crate::market_context::ContextOption>,AppError>{let paths=AppPaths::from_app(&app)?;let conn=db::open_database(&paths.database())?;crate::market_context::options(&conn)}
#[tauri::command]
pub fn add_market_context_option(app:AppHandle,dimension:String,label:String)->Result<crate::market_context::ContextOption,AppError>{let paths=AppPaths::from_app(&app)?;let conn=db::open_database(&paths.database())?;crate::market_context::add_option(&conn,&dimension,&label)}
#[tauri::command]
pub fn set_market_context_option_active(app:AppHandle,dimension:String,key:String,active:bool)->Result<(),AppError>{let paths=AppPaths::from_app(&app)?;let conn=db::open_database(&paths.database())?;crate::market_context::set_option_active(&conn,&dimension,&key,active)}

#[tauri::command]
pub fn list_standard_options(app: AppHandle, catalog: crate::standard_options::Catalog)
    -> Result<Vec<crate::standard_options::StandardOption>, AppError>
{
    let conn = open_custom_fields_write(&app)?;
    crate::standard_options::list(&conn, catalog)
}

#[tauri::command]
pub fn edit_standard_option(app: AppHandle, catalog: crate::standard_options::Catalog, edit: crate::standard_options::Edit)
    -> Result<Vec<crate::standard_options::StandardOption>, AppError>
{
    let mut conn = open_custom_fields_write(&app)?;
    crate::standard_options::edit(&mut conn, catalog, edit)
}

#[tauri::command]
pub fn get_field_guidance(app: AppHandle) -> Result<crate::field_guidance::Guidance, AppError> {
    crate::field_guidance::get(&open_custom_fields_readonly(&app)?)
}

#[tauri::command]
pub fn save_field_guidance(app: AppHandle, edit: crate::field_guidance::Edit) -> Result<crate::field_guidance::Guidance, AppError> {
    crate::field_guidance::save(&mut open_custom_fields_write(&app)?, edit)
}
