use std::{fs::{self, File}, io::{Read, Write}, path::{Path, PathBuf}};
use chrono::Utc;
use sha2::{Digest, Sha256};
use walkdir::WalkDir;
use zip::{write::SimpleFileOptions, ZipWriter};
use crate::{db, error::AppError, paths::AppPaths};

fn sha256(path: &Path) -> Result<String, AppError> {
    let mut file = File::open(path)?;
    let mut hasher = Sha256::new();
    let mut buf = [0u8; 64 * 1024];
    loop {
        let n = file.read(&mut buf)?;
        if n == 0 { break; }
        hasher.update(&buf[..n]);
    }
    Ok(hex::encode(hasher.finalize()))
}

// SQLite returns a result row even when a checkpoint is blocked by a reader.
// A successful SQL call alone does not guarantee the main file contains all commits.
fn checkpoint_for_backup(conn: &rusqlite::Connection) -> Result<(), AppError> {
    let (busy, log, checkpointed): (i64, i64, i64) = conn.query_row(
        "PRAGMA wal_checkpoint(TRUNCATE)", [], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)))?;
    if busy != 0 || log != checkpointed {
        return Err(AppError::Validation("Backup blocked: SQLite WAL checkpoint incomplete; retry after other database activity finishes".into()));
    }
    Ok(())
}

pub fn create_backup(paths: &AppPaths) -> Result<PathBuf, AppError> {
    let conn = db::open_database(&paths.database())?;
    let integrity = db::integrity_check(&conn)?;
    if integrity != "ok" { return Err(AppError::Validation(format!("database integrity: {integrity}"))); }
    if db::foreign_key_violation_count(&conn)? > 0 {
        return Err(AppError::Validation("backup blocked: database foreign key violation".into()));
    }
    crate::fill_corrections::verify_all_correction_chains(&conn)?;
    crate::initial_risk_corrections::verify_all_initial_risk_correction_chains(&conn)?;
    crate::source_type_corrections::verify_all_source_correction_chains(&conn)?;
    crate::source_price_corrections::verify_all(&conn)?;
    crate::decision_reviews::verify_all(&conn)?;
    crate::market_context::verify_all(&conn)?;
    crate::decision_evidence::verify_all(&conn)?;
    crate::reentry::verify_all(&conn)?;
    // Force committed WAL pages into the main database before packaging the file.
    // The app uses a single local database; backups are serialized through this command.
    checkpoint_for_backup(&conn)?;
    drop(conn);

    // A staging file ensures failed ZIP creation never leaves a *.zip that appears valid.
    // Unique names avoid collisions even when two backups start in the same millisecond.
    let unique = uuid::Uuid::new_v4();
    let timestamp = Utc::now().format("%Y%m%d_%H%M%S_%3f");
    let stem = format!("TradingJournal_Backup_{timestamp}_{unique}");
    let output = paths.backups.join(format!("{stem}.zip"));
    let staging = paths.backups.join(format!(".{stem}.partial"));

    let result = (|| -> Result<(), AppError> {
        let file = std::fs::OpenOptions::new().write(true).create_new(true).open(&staging)?;
        let mut zip = ZipWriter::new(file);
        let options = SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated);

        // Hash the EXACT same immutable byte buffer that goes into the ZIP,
        // never two independent reads of a potentially changing database.
        let database_bytes = fs::read(paths.database())?;
        let db_hash = hex::encode(Sha256::digest(&database_bytes));
        zip.start_file("database.sqlite", options)?;
        zip.write_all(&database_bytes)?;

        let mut attachment_count = 0usize;
        if paths.attachments.exists() {
            // Never silently skip unreadable attachment directories or files.
            for item in WalkDir::new(&paths.attachments) {
                let entry = item.map_err(|err| AppError::Validation(format!("Cannot enumerate backup attachments: {err}")))?;
                if !entry.file_type().is_file() { continue; }
                let rel = entry.path().strip_prefix(&paths.root)
                    .map_err(|err| AppError::Validation(format!("Attachment is outside backup root: {err}")))?;
                zip.start_file(rel.to_string_lossy().replace('\\', "/"), options)?;
                zip.write_all(&fs::read(entry.path())?)?;
                attachment_count += 1;
            }
        }

        let info = serde_json::json!({
            "backup_version": 1,
            "created_at_utc": Utc::now().to_rfc3339(),
            "schema_version": db::CURRENT_SCHEMA_VERSION,
            "database_sha256": db_hash,
            "attachment_count": attachment_count
        });
        zip.start_file("backup_info.json", options)?;
        zip.write_all(serde_json::to_string_pretty(&info).unwrap().as_bytes())?;
        let completed = zip.finish()?;
        completed.sync_all()?;
        Ok(())
    })();

    if let Err(err) = result {
        // This is a new, uniquely named incomplete staging file, never an existing backup.
        let _ = fs::remove_file(&staging);
        return Err(err);
    }
    // Only publish a completed ZIP after re-opening it and validating the
    // archived SQLite, its declared schema, attachment CRC/count and DB hash.
    // A failed candidate remains a hidden .partial file and is removed.
    if let Err(err) = crate::restore::validate_backup(&staging) {
        let _ = fs::remove_file(&staging);
        return Err(err);
    }
    // Do not overwrite an existing backup even in the unlikely event of a name collision.
    if output.exists() {
        let _ = fs::remove_file(&staging);
        return Err(AppError::Validation("Backup filename already exists; no file was overwritten".into()));
    }
    if let Err(err) = fs::rename(&staging, &output) {
        let _ = fs::remove_file(&staging);
        return Err(AppError::Io(err));
    }
    Ok(output)
}


/// Copy a validated internal backup to a user-selected directory without replacing existing files.
/// The internal copy is retained as a recovery fallback.
pub fn copy_backup_to_directory(source: &Path, directory: &Path) -> Result<PathBuf, AppError> {
    if !directory.is_dir() {
        return Err(AppError::Validation("Selected backup directory is unavailable".into()));
    }
    let filename = source.file_name().ok_or_else(|| AppError::Validation("Invalid backup filename".into()))?;
    if source.parent() == Some(directory) {
        return Ok(source.to_path_buf());
    }
    let destination = directory.join(filename);
    let mut input = File::open(source)?;
    let mut output = std::fs::OpenOptions::new().write(true).create_new(true).open(&destination)?;
    let copied = (|| -> Result<(), AppError> {
        std::io::copy(&mut input, &mut output)?;
        output.flush()?;
        output.sync_all()?;
        if sha256(source)? != sha256(&destination)? {
            return Err(AppError::Validation("Backup copy failed checksum verification".into()));
        }
        Ok(())
    })();
    if let Err(err) = copied {
        drop(output);
        // Only this newly created destination file may be removed after a failed copy.
        let _ = fs::remove_file(&destination);
        return Err(err);
    }
    Ok(destination)
}

#[cfg(test)]
mod destination_tests {
    use super::*;
    #[test]
    fn external_copy_is_verified_and_never_overwrites() {
        let root = std::env::temp_dir().join(format!("ptj-backup-destination-{}", uuid::Uuid::new_v4()));
        let internal = root.join("internal");
        let external = root.join("selected");
        fs::create_dir_all(&internal).unwrap();
        fs::create_dir_all(&external).unwrap();
        let source = internal.join("test-backup.zip");
        fs::write(&source, b"isolated-backup-test-bytes").unwrap();
        let result = copy_backup_to_directory(&source, &external).unwrap();
        assert_eq!(fs::read(&result).unwrap(), fs::read(&source).unwrap());
        // Reusing the filename must not replace the previous selected backup.
        assert!(copy_backup_to_directory(&source, &external).is_err());
        assert_eq!(fs::read(&result).unwrap(), b"isolated-backup-test-bytes");
        assert_eq!(copy_backup_to_directory(&source, &internal).unwrap(), source);
        fs::remove_dir_all(root).unwrap();
    }
    #[test]
    fn published_backup_is_validated_zip_with_exact_sqlite_bytes_and_attachments() {
        let root=std::env::temp_dir().join(format!("ptj-publish-verified-backup-{}",uuid::Uuid::new_v4()));
        let paths=AppPaths {
            data:root.join("data"),attachments:root.join("attachments"),
            backups:root.join("backups"),exports:root.join("exports"),
            logs:root.join("logs"),root,
        };
        for dir in [&paths.root,&paths.data,&paths.attachments,&paths.backups,&paths.exports,&paths.logs] {
            fs::create_dir_all(dir).unwrap();
        }
        let conn=db::open_database(&paths.database()).unwrap();
        conn.execute_batch("PRAGMA wal_checkpoint(TRUNCATE);").unwrap();
        drop(conn);
        fs::write(paths.attachments.join("synthetic.png"),b"synthetic attachment bytes").unwrap();
        let first=create_backup(&paths).unwrap();
        assert!(first.exists());
        assert_eq!(first.extension().and_then(|x|x.to_str()),Some("zip"));
        let info=crate::restore::validate_backup(&first).unwrap();
        assert_eq!(info.schema_version,db::CURRENT_SCHEMA_VERSION);
        assert_eq!(info.attachment_count,1);
        let first_bytes=fs::read(&first).unwrap();
        let second=create_backup(&paths).unwrap();
        assert_ne!(first,second,"new backup must never overwrite a previous archive");
        assert_eq!(fs::read(&first).unwrap(),first_bytes);
        assert_eq!(crate::restore::validate_backup(&second).unwrap().attachment_count,1);
        assert!(fs::read_dir(&paths.backups).unwrap().all(|e|{
            e.unwrap().path().extension().and_then(|x|x.to_str())==Some("zip")
        }),"only validated ZIPs may be published, no .partial candidate remains");
        fs::remove_dir_all(&paths.root).unwrap();
    }
    #[test]
    fn unavailable_destination_does_not_touch_source() {
        let root = std::env::temp_dir().join(format!("ptj-backup-invalid-{}", uuid::Uuid::new_v4()));
        fs::create_dir_all(&root).unwrap();
        let source = root.join("untouched.zip");
        fs::write(&source, b"original").unwrap();
        assert!(copy_backup_to_directory(&source, &root.join("missing")).is_err());
        assert_eq!(fs::read(&source).unwrap(), b"original");
        fs::remove_dir_all(root).unwrap();
    }
}

#[cfg(test)]
mod wal_release_tests {
    use super::*;
    #[test]
    fn pinned_reader_blocks_incomplete_checkpoint_until_released() {
        let dir=std::env::temp_dir().join(format!("ptj-wal-gate-{}",uuid::Uuid::new_v4()));
        fs::create_dir(&dir).unwrap();
        let path=dir.join("test.sqlite");
        let writer=rusqlite::Connection::open(&path).unwrap();
        writer.execute_batch("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=0;
            CREATE TABLE test(value INTEGER); INSERT INTO test VALUES(1);").unwrap();
        checkpoint_for_backup(&writer).unwrap();
        let reader=rusqlite::Connection::open(&path).unwrap();
        reader.execute_batch("BEGIN").unwrap();
        assert_eq!(reader.query_row("SELECT COUNT(*) FROM test",[],|r|r.get::<_,i64>(0)).unwrap(),1);
        writer.execute("INSERT INTO test VALUES(2)",[]).unwrap();
        assert!(checkpoint_for_backup(&writer).is_err());
        reader.execute_batch("ROLLBACK").unwrap();
        checkpoint_for_backup(&writer).unwrap();
        drop(reader);
        drop(writer);
        fs::remove_dir_all(dir).unwrap();
    }
}
