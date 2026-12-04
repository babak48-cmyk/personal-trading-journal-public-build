use crate::{custom_fields, error::AppError, repository};
use rusqlite::{params, Connection};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Clone, Copy, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Catalog {
    Evidence,
    Mistake,
    Rule,
}

impl Catalog {
    fn storage(self) -> (&'static str, &'static str, &'static str, &'static str) {
        match self {
            Self::Evidence => ("evidence_types", "evidence_type_id", "family", "workspace_id=?1"),
            Self::Mistake => ("mistake_types", "mistake_type_id", "mistake_group", "?1 IS NOT NULL"),
            Self::Rule => ("rules", "rule_id", "scope", "workspace_id=?1"),
        }
    }
}

#[derive(Serialize)]
pub struct StandardOption {
    id: String,
    code: String,
    label: String,
    group: String,
    active: bool,
}

#[derive(Deserialize)]
#[serde(tag = "action", rename_all = "snake_case")]
pub enum Edit {
    Add { label: String, scope: Option<String>, definition: Option<String> },
    Rename { id: String, label: String },
    SetActive { id: String, active: bool },
    Move { id: String, earlier: bool },
}

fn invalid(message: &str) -> AppError {
    AppError::Validation(message.into())
}

fn read(conn: &Connection, catalog: Catalog, workspace: &str) -> Result<Vec<StandardOption>, AppError> {
    let (table, id, group, scope) = catalog.storage();
    let mut stmt = conn.prepare(&format!(
        "SELECT {id},code,label,{group},active FROM {table} WHERE {scope}
         ORDER BY display_order,{group},label,{id}"
    ))?;
    let rows = stmt.query_map([workspace], |row| Ok(StandardOption {
        id: row.get(0)?, code: row.get(1)?, label: row.get(2)?,
        group: row.get(3)?, active: row.get(4)?,
    }))?;
    Ok(rows.collect::<Result<_, _>>()?)
}

pub fn list(conn: &Connection, catalog: Catalog) -> Result<Vec<StandardOption>, AppError> {
    let workspace = repository::ensure_default_workspace(conn)?;
    match catalog {
        Catalog::Evidence => {}
        Catalog::Mistake => repository::seed_mistake_types(conn)?,
        Catalog::Rule => repository::seed_rules(conn)?,
    }
    read(conn, catalog, &workspace)
}

fn validate_label(label: &str, rows: &[StandardOption], own: Option<&str>) -> Result<(), AppError> {
    if !custom_fields::valid_label(label) {
        return Err(invalid("Enter a nonempty label of at most 240 UTF-8 bytes without control characters."));
    }
    let key = custom_fields::normalized_label(label);
    if rows.iter().any(|row| Some(row.id.as_str()) != own && custom_fields::normalized_label(&row.label) == key) {
        return Err(invalid("This catalog already contains an option with the same label."));
    }
    Ok(())
}

pub fn edit(conn: &mut Connection, catalog: Catalog, edit: Edit) -> Result<Vec<StandardOption>, AppError> {
    let tx = conn.transaction_with_behavior(rusqlite::TransactionBehavior::Immediate)?;
    let mut rows = list(&tx, catalog)?;
    let workspace = repository::ensure_default_workspace(&tx)?;
    let (table, key, _, _) = catalog.storage();
    let has_unranked: bool = tx.query_row(
        &format!("SELECT EXISTS(SELECT 1 FROM {table} WHERE {} AND display_order=0)", catalog.storage().3),
        [&workspace], |row| row.get(0),
    )?;
    if has_unranked {
        let mut stmt = tx.prepare(&format!("UPDATE {table} SET display_order=?1 WHERE {key}=?2"))?;
        for (rank, row) in rows.iter().enumerate() {
            stmt.execute(params![rank as i64 + 1, row.id])?;
        }
    }
    let find = |id: &str| rows.iter().position(|row| row.id == id)
        .ok_or_else(|| invalid("This option no longer belongs to the selected catalog."));
    match edit {
        Edit::Add { label, scope, definition } => {
            validate_label(&label, &rows, None)?;
            let label = label.trim_matches(custom_fields::label_whitespace);
            let id = Uuid::new_v4().to_string();
            let code = format!("CUSTOM_{id}");
            match catalog {
                Catalog::Evidence => tx.execute(
                    "INSERT INTO evidence_types(evidence_type_id,workspace_id,code,label,family,user_defined,original_label)
                     VALUES(?1,?2,?3,?4,'Custom',1,?4)", params![id,workspace,code,label])?,
                Catalog::Mistake => tx.execute(
                    "INSERT INTO mistake_types(mistake_type_id,code,label,mistake_group,user_defined,original_label)
                     VALUES(?1,?2,?3,'Custom',1,?3)", params![id,code,label])?,
                Catalog::Rule => {
                    let scope = scope.as_deref().filter(|scope| matches!(*scope, "TRADE" | "SESSION" | "BOTH"))
                        .ok_or_else(|| invalid("Choose a valid rule scope."))?;
                    let definition = definition.as_deref().map(str::trim)
                        .filter(|text| !text.is_empty() && text.len() <= 2000)
                        .ok_or_else(|| invalid("Enter a rule definition of at most 2,000 UTF-8 bytes."))?;
                    tx.execute("INSERT INTO rules(rule_id,workspace_id,code,label,scope,user_defined,original_label)
                        VALUES(?1,?2,?3,?4,?5,1,?4)", params![id,workspace,code,label,scope])?;
                    tx.execute("INSERT INTO rule_versions(rule_version_id,rule_id,version_label,effective_from,definition,status)
                        VALUES(?1,?2,'1.0',?3,?4,'ACTIVE')",
                        params![Uuid::new_v4().to_string(),id,chrono::Utc::now().to_rfc3339(),definition])?
                }
            };
            let rank = rows.len() + 1;
            tx.execute(&format!("UPDATE {table} SET display_order=?1 WHERE {key}=?2"), params![rank as i64,id])?;
        }
        Edit::Rename { id, label } => {
            find(&id)?;
            validate_label(&label, &rows, Some(&id))?;
            tx.execute(&format!("UPDATE {table} SET original_label=COALESCE(original_label,label), label=?1 WHERE {key}=?2"),
                params![label.trim_matches(custom_fields::label_whitespace),id])?;
        }
        Edit::SetActive { id, active } => {
            let index = find(&id)?;
            if active {
                validate_label(&rows[index].label, &rows, Some(&id))?;
            }
            tx.execute(&format!("UPDATE {table} SET active=?1 WHERE {key}=?2"), params![active,id])?;
            if matches!(catalog, Catalog::Rule) && !active {
                let available: bool = tx.query_row(
                    "SELECT EXISTS(SELECT 1 FROM rules r JOIN rule_versions v ON v.rule_id=r.rule_id
                     WHERE r.workspace_id=?1 AND r.active=1 AND r.scope IN ('TRADE','BOTH') AND v.status='ACTIVE')",
                    [&workspace], |row| row.get(0))?;
                if !available { return Err(invalid("Keep at least one active trade rule for the review workflow.")); }
            }
        }
        Edit::Move { id, earlier } => {
            let index = find(&id)?;
            let next = if earlier { index.checked_sub(1) } else { index.checked_add(1) };
            if let Some(next) = next.filter(|next| *next < rows.len()) {
                rows.swap(index, next);
                let mut stmt = tx.prepare(&format!("UPDATE {table} SET display_order=?1 WHERE {key}=?2"))?;
                for (rank, row) in rows.iter().enumerate() {
                    stmt.execute(params![rank as i64 + 1, row.id])?;
                }
            }
        }
    }
    let saved = read(&tx, catalog, &workspace)?;
    tx.commit()?;
    Ok(saved)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn catalogs_support_crud_order_and_preserve_rule_version() {
        let mut conn = Connection::open_in_memory().unwrap();
        crate::db::migrate(&conn).unwrap();
        for catalog in [Catalog::Evidence, Catalog::Mistake, Catalog::Rule] {
            let add = |label: &str| Edit::Add {
                label: label.into(), scope: Some("TRADE".into()), definition: Some("Keep original stop".into()),
            };
            let rows = edit(&mut conn, catalog, add("Café 1")).unwrap();
            let new = rows.last().unwrap();
            let id = new.id.clone();
            let code = new.code.clone();
            assert!(edit(&mut conn, catalog, add("Ｃａｆｅ́ ①")).is_err());
            let rows = edit(&mut conn, catalog, Edit::Move { id: id.clone(), earlier: true }).unwrap();
            assert_eq!(rows[rows.len()-2].id, id);
            edit(&mut conn, catalog, Edit::Rename { id: id.clone(), label: "Renamed".into() }).unwrap();
            edit(&mut conn, catalog, Edit::SetActive { id: id.clone(), active: false }).unwrap();
            let item = list(&conn, catalog).unwrap().into_iter().find(|item| item.id == id).unwrap();
            assert!(!item.active);
            assert_eq!(item.code, code);
            assert_eq!(item.label, "Renamed");
            assert!(edit(&mut conn, catalog, add("Renamed")).is_err());
            edit(&mut conn, catalog, Edit::SetActive { id: id.clone(), active: true }).unwrap();
            if matches!(catalog, Catalog::Rule) {
                let (version,definition): (String,String) = conn.query_row(
                    "SELECT version_label,definition FROM rule_versions WHERE rule_id=?1", [&id],
                    |row| Ok((row.get(0)?,row.get(1)?)),
                ).unwrap();
                assert_eq!(version, "1.0");
                assert_eq!(definition, "Keep original stop");
            }
        }
        assert_eq!(crate::db::integrity_check(&conn).unwrap(), "ok");
        assert_eq!(crate::db::foreign_key_violation_count(&conn).unwrap(), 0);
    }
}
