use crate::{custom_fields, db, error::AppError};
use rusqlite::{params, Connection, OptionalExtension};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, HashSet};

const KEY: &str = "field_guidance_v1";

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(untagged)]
pub enum SuggestedValue {
    Typed(String),
    Options(Vec<String>),
}

#[derive(Default, Deserialize, Serialize)]
pub struct Guidance {
    prompts: BTreeMap<String, String>,
    defaults: BTreeMap<String, SuggestedValue>,
}

#[derive(Deserialize)]
#[serde(tag = "action", rename_all = "snake_case")]
pub enum Edit {
    Prompt { stage: String, text: String },
    Default { field_id: String, value: Option<SuggestedValue> },
}

fn invalid(message: &str) -> AppError {
    AppError::Validation(message.into())
}

pub fn get(conn: &Connection) -> Result<Guidance, AppError> {
    db::setting(conn, KEY)?.map(|raw| serde_json::from_str(&raw)
        .map_err(|_| invalid("Saved field guidance could not be read.")))
        .transpose().map(Option::unwrap_or_default)
}

fn valid_default(conn: &Connection, kind: &str, field_id: &str, value: &SuggestedValue) -> Result<bool, AppError> {
    Ok(match (kind, value) {
        ("TEXT", SuggestedValue::Typed(raw)) => !raw.trim().is_empty() && raw.len() <= 4000 && !raw.chars().any(char::is_control),
        ("NUMBER", SuggestedValue::Typed(raw)) => raw.trim().parse::<f64>().is_ok_and(f64::is_finite),
        ("BOOLEAN", SuggestedValue::Typed(raw)) => matches!(raw.as_str(), "true" | "false"),
        ("DATE", SuggestedValue::Typed(raw)) => custom_fields::valid_calendar_date(raw),
        ("SINGLE_SELECT" | "MULTI_SELECT", SuggestedValue::Options(ids)) => {
            if ids.is_empty() || (kind == "SINGLE_SELECT" && ids.len() != 1) || ids.len() > 64
                || ids.iter().collect::<HashSet<_>>().len() != ids.len() { return Ok(false); }
            for id in ids {
                let active: bool = conn.query_row(
                    "SELECT EXISTS(SELECT 1 FROM custom_field_options WHERE field_id=?1 AND option_id=?2 AND is_active=1)",
                    params![field_id,id], |row| row.get(0),
                )?;
                if !active { return Ok(false); }
            }
            true
        }
        _ => false,
    })
}

pub fn save(conn: &mut Connection, edit: Edit) -> Result<Guidance, AppError> {
    let tx = conn.transaction_with_behavior(rusqlite::TransactionBehavior::Immediate)?;
    let mut guidance = get(&tx)?;
    match edit {
        Edit::Prompt { stage, text } => {
            if stage == "execution" || !custom_fields::supported_stage(&stage) && !matches!(stage.as_str(), "evidence" | "decision") {
                return Err(invalid("Unsupported stage prompt."));
            }
            let text = text.trim();
            if text.len() > 1000 || text.chars().any(|c| c.is_control() && c != '\n' && c != '\r') {
                return Err(invalid("A stage prompt must be at most 1,000 UTF-8 bytes."));
            }
            if text.is_empty() { guidance.prompts.remove(&stage); }
            else { guidance.prompts.insert(stage, text.into()); }
        }
        Edit::Default { field_id, value } => {
            if let Some(value) = value {
                let field: Option<(String, String)> = tx.query_row(
                    "SELECT field_type,stage FROM custom_field_definitions WHERE field_id=?1 AND is_active=1",
                    [&field_id], |row| Ok((row.get(0)?, row.get(1)?)),
                ).optional()?;
                let (kind, stage) = field.ok_or_else(|| invalid("Choose an active custom field."))?;
                if stage == "execution" || !custom_fields::supported_stage(&stage) || !valid_default(&tx, &kind, &field_id, &value)? {
                    return Err(invalid("Default does not match this field or its active options."));
                }
                guidance.defaults.insert(field_id, value);
            } else {
                guidance.defaults.remove(&field_id);
            }
        }
    }
    let raw = serde_json::to_string(&guidance).map_err(|_| invalid("Could not encode field guidance."))?;
    tx.execute("INSERT INTO app_settings(key,value) VALUES(?1,?2) ON CONFLICT(key) DO UPDATE SET value=excluded.value", params![KEY,raw])?;
    tx.commit()?;
    Ok(guidance)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn guidance_validates_types_and_never_writes_answers() {
        let mut conn = Connection::open_in_memory().unwrap();
        crate::db::migrate(&conn).unwrap();
        conn.execute_batch(
            "INSERT INTO custom_field_definitions(field_id,stage,field_type,label)
             VALUES('n','session','NUMBER','Number'),('d','session','DATE','Date'),
                   ('b','session','BOOLEAN','Boolean'),('t','session','TEXT','Text'),
                   ('s','session','SINGLE_SELECT','Select'),('m','session','MULTI_SELECT','Multi');
             INSERT INTO custom_field_options(option_id,field_id,label)
             VALUES('s1','s','One'),('m1','m','One'),('m2','m','Two');",
        ).unwrap();
        for (id, raw) in [("n", "0"), ("b", "false"), ("d", "2028-02-29"), ("t", "text")] {
            save(&mut conn, Edit::Default { field_id:id.into(), value:Some(SuggestedValue::Typed(raw.into())) }).unwrap();
        }
        for (id, raw) in [("n", "NaN"), ("d", "2027-02-29"), ("b", "0"), ("t", "\u{0000}")] {
            assert!(save(&mut conn, Edit::Default { field_id:id.into(), value:Some(SuggestedValue::Typed(raw.into())) }).is_err());
        }
        let options = |id:&str, choices:&[&str]| Edit::Default {
            field_id:id.into(),value:Some(SuggestedValue::Options(choices.iter().map(|value| (*value).into()).collect())),
        };
        save(&mut conn, options("s", &["s1"])).unwrap();
        save(&mut conn, options("m", &["m1","m2"])).unwrap();
        assert!(save(&mut conn, options("s", &["m1"])).is_err());
        assert!(save(&mut conn, options("m", &["m1","m1"])).is_err());
        conn.execute("UPDATE custom_field_options SET is_active=0 WHERE option_id='s1'", []).unwrap();
        assert!(save(&mut conn, options("s", &["s1"])).is_err());
        assert!(get(&conn).unwrap().defaults.contains_key("s"));
        save(&mut conn, Edit::Default {field_id:"s".into(),value:None}).unwrap();
        assert!(!get(&conn).unwrap().defaults.contains_key("s"));
        save(&mut conn, Edit::Prompt {stage:"evidence".into(),text:"   Observe first   ".into()}).unwrap();
        assert_eq!(get(&conn).unwrap().prompts["evidence"],"Observe first");
        assert!(save(&mut conn, Edit::Prompt {stage:"execution".into(),text:"Legacy".into()}).is_err());
        assert_eq!(conn.query_row("SELECT count(*) FROM custom_field_value_events", [], |row| row.get::<_,i64>(0)).unwrap(),0);
    }
}
