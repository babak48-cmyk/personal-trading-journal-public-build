use std::{fs, io::Write, path::{Path, PathBuf}};
use uuid::Uuid;
use chrono::Utc;
use rusqlite::Connection;
use serde::Serialize;
use crate::{error::AppError, paths::AppPaths, repository::{self, JournalFilterInput}, fill_corrections::{self, CorrectionHistoryEvent}, initial_risk_corrections::{self,InitialRiskCorrectionEvent},source_type_corrections::{self,SourceTypeCorrectionEvent},source_price_corrections::{self,SourcePriceCorrectionEvent}};

#[derive(Debug, Serialize)]
pub struct ExportResult {
    pub path: String,
    pub row_count: usize,
    pub created_at: String,
}

fn esc_html(s:&str)->String { s.replace('&',"&amp;").replace('<',"&lt;").replace('>',"&gt;").replace('"',"&quot;") }
fn csv_cell(s:&str)->String { format!("\"{}\"",s.replace('"',"\"\"")) }
/// Protect editable text without modifying numeric values or stored data.
fn safe_text(s:&str)->String{
    if s.trim_start().starts_with(['=','+','-','@']) || s.starts_with(['\t','\r','\n']){
        csv_cell(&format!("'{}",s))
    }else{csv_cell(s)}
}
// Keep monetary values tied to the original Session currency. Missing costs
// cannot be inferred from gross alone; no cross-currency sum is produced.
fn known_costs(row:&repository::JournalTradeRowDto)->Option<f64>{
    if row.status!="CLOSED"{return None;}
    match(row.gross_realized_pnl,row.net_realized_pnl){
        (Some(g),Some(n)) if g.is_finite()&&n.is_finite()&&(g-n).is_finite()=>Some(g-n),
        _=>None
    }
}
fn report_money(value:Option<f64>,currency:Option<&str>)->String{
    match value.filter(|v|v.is_finite()){
      Some(v)=>format!("{:.2} {}",v,currency.filter(|c|c.len()==3&&c.bytes().all(|x|x.is_ascii_uppercase())).unwrap_or("(currency unknown)")),
      None=>"—".into()
    }
}
fn filter_snapshot(filter:&JournalFilterInput)->Result<String,AppError>{
    Ok(serde_json::to_string(&serde_json::json!({
        "date_from":filter.date_from,"date_to":filter.date_to,"instrument_symbol":filter.instrument_symbol,
        "direction":filter.direction,"decision_quality":filter.decision_quality,"rule_status":filter.rule_status,
        "level_source_type_id":filter.level_source_type_id,"evidence_type_id":filter.evidence_type_id,
        "evidence_timing":filter.evidence_timing,
        "session_id":filter.session_id,
        "setup_version_id":filter.setup_version_id,
        "setup_attribution":filter.setup_attribution,
        "mistake_type_id":filter.mistake_type_id,
        "context_structure":filter.context_structure,
        "context_volatility":filter.context_volatility,
        "context_phase":filter.context_phase,
        "context_news":filter.context_news,
        "decision_hour":filter.decision_hour,
        "session_trade_number":filter.session_trade_number,
        "evidence_presence":filter.evidence_presence
    }))?)
}

/// Reports are evidence: never silently replace an earlier export.
fn write_new_report(path:&Path,bytes:&[u8])->Result<(),AppError>{
    let mut file=fs::OpenOptions::new().write(true).create_new(true).open(path)?;
    if let Err(err)=file.write_all(bytes).and_then(|_|file.sync_all()){
        drop(file);
        let _=fs::remove_file(path);
        return Err(err.into());
    }
    Ok(())
}

/// An export is an evidentiary artifact. Do not write a success-looking CSV
/// or HTML if even one immutable correction chain in the local journal fails.
/// Every audit family is checked globally (including rows omitted by filters).
/// Restore and backup use the same native validators; no historical rewrite.
fn verify_export_audit_chains(conn:&Connection)->Result<(),AppError>{
    fill_corrections::verify_all_correction_chains(conn)?;
    initial_risk_corrections::verify_all_initial_risk_correction_chains(conn)?;
    source_type_corrections::verify_all_source_correction_chains(conn)?;
    source_price_corrections::verify_all(conn)?;
    crate::decision_reviews::verify_all(conn)?;
    crate::market_context::verify_all(conn)?;
    Ok(())
}


#[derive(Serialize)]
struct ExportCustomAnswer {
    field_id:String,
    current_label:String,
    stage:String,
    active:bool,
    timing:String,
    owner_id:Option<String>,
    answer:Option<crate::custom_analytics::SavedAnswer>,
}
fn custom_trade_answers(conn:&Connection,fields:&[crate::custom_fields::ManagedField],trade_id:&str,decision_at:Option<&str>)->Result<Vec<ExportCustomAnswer>,AppError>{
    let mut out=Vec::new();
    for field in fields{
        if !matches!(field.stage.as_str(),"session"|"premarket-plan"|"candidate"|"zone"|"trade"|"execution"|"post-trade-review"|"session-review"){continue;}
        let owner_id=crate::custom_analytics::canonical_owner(conn,&field.stage,trade_id)?;
        let answer=match owner_id.as_deref(){
            Some(owner)=>crate::custom_analytics::read_answer(conn,field,owner,decision_at)?,
            None=>None,
        };
        out.push(ExportCustomAnswer{field_id:field.field_id.clone(),current_label:field.label.clone(),stage:field.stage.clone(),active:field.active,
            timing:if crate::custom_analytics::decision_stage(&field.stage){"AT_OR_BEFORE_DECISION"}else{"LATEST_RECORDED_RETROSPECTIVE"}.into(),owner_id,answer});
    }
    Ok(out)
}
fn answer_display(answer:Option<&crate::custom_analytics::SavedAnswer>)->String{
    let Some(a)=answer else{return "Not recorded / unavailable".into()};
    match a.value_type.as_str(){
        "TEXT"=>a.text_value.clone(),
        "NUMBER"=>a.number_value.map(|v|v.to_string()),
        "BOOLEAN"=>a.boolean_value.map(|v|if v{"Yes"}else{"No"}.into()),
        "DATE"=>a.date_value.clone(),
        "SINGLE_SELECT"|"MULTI_SELECT" if !a.options.is_empty()=>Some(a.options.iter().map(|o|format!("{} [{}]",o.label_at_selection,o.option_id)).collect::<Vec<_>>().join(" + ")),
        _=>None,
    }.unwrap_or_else(||"Not recorded / unavailable".into())
}
fn append_custom_html_row(html:&mut String,kind:&str,id:&str,field_id:&str,label:&str,stage:&str,timing:&str,owner:Option<&str>,answer:Option<&crate::custom_analytics::SavedAnswer>){
    let cells=[kind,id,field_id,label,stage,timing,owner.unwrap_or("Unavailable"),answer.map(|a|a.event_id.as_str()).unwrap_or(""),answer.map(|a|a.recorded_at.as_str()).unwrap_or("")];
    html.push_str("<tr>");
    for cell in cells{html.push_str(&format!("<td>{}</td>",esc_html(cell)));}
    html.push_str(&format!("<td>{}</td></tr>",esc_html(&answer_display(answer))));
}
pub fn export_html(conn:&Connection, paths:&AppPaths, filter:JournalFilterInput)->Result<ExportResult,AppError>{
    verify_export_audit_chains(conn)?;
    let rows=repository::list_journal_trades(conn,filter.clone())?;
    let a=repository::get_analytics_summary(conn,filter.clone())?;
    // Decision-only records cannot be inferred from the Trade table.
    // Reuse the same source and approved filter semantics as Analytics:
    // only date/instrument apply to NO_TRADE/MISSED, never trade-only
    // direction, quality, evidence or level source filters.
    let decision_rows=repository::list_decision_only_analytics(conn,filter.clone())?;
    let reason_rows=repository::list_decision_reason_analytics(conn,filter.clone())?;
    let custom_fields=crate::custom_fields::list_custom_fields(conn)?;
    // Compute and validate all audit chains before a report is written.
    // No correction history may be silently dropped from effective-value reports.
    let mut audits:Vec<(String,Vec<CorrectionHistoryEvent>)>=Vec::new();
    let mut risk_audits:Vec<(String,Vec<InitialRiskCorrectionEvent>)>=Vec::new();
    let mut source_audits:Vec<(String,Vec<SourceTypeCorrectionEvent>)>=Vec::new();
    let mut price_audits:Vec<(String,Vec<SourcePriceCorrectionEvent>)>=Vec::new();
    for row in &rows {
        audits.push((row.trade_id.clone(),fill_corrections::list_trade_correction_history(conn,&row.trade_id)?));
        risk_audits.push((row.trade_id.clone(),initial_risk_corrections::list_initial_risk_corrections(conn,&row.trade_id)?));
        source_audits.push((row.trade_id.clone(),source_type_corrections::list_source_corrections_for_trade(conn,&row.trade_id)?));
        price_audits.push((row.trade_id.clone(),source_price_corrections::list_for_trade(conn,&row.trade_id)?));
    }
    fs::create_dir_all(&paths.exports)?;
    let created=Utc::now();
    let path:PathBuf=paths.exports.join(format!("TradingJournal_Report_{}_{}.html",created.format("%Y%m%d_%H%M%S"),Uuid::new_v4()));
    let metric=|label:&str,value:String|format!("<div class='m'><span>{}</span><b>{}</b></div>",esc_html(label),esc_html(&value));
    let mut html=String::from("<!doctype html><html><head><meta charset='utf-8'><title>Trading Journal Report</title><style>body{font-family:Arial,sans-serif;margin:32px;color:#1f2937}h1{margin-bottom:4px}.sub{color:#64748b}.metrics{display:flex;flex-wrap:wrap;gap:10px;margin:20px 0}.m{border:1px solid #ddd;border-radius:10px;padding:10px 14px;min-width:120px}.m span{display:block;color:#64748b;font-size:12px}.m b{font-size:20px}table{width:100%;border-collapse:collapse;font-size:13px}th,td{border-bottom:1px solid #e5e7eb;text-align:left;padding:8px;vertical-align:top}th{background:#f8fafc}.warn{padding:10px;background:#fff7ed;border:1px solid #fdba74;border-radius:8px}</style></head><body>");
    html.push_str("<h1>Personal Trading Journal</h1><div class='sub'>Readable local export</div>");
    html.push_str(&format!("<p>Applied filter snapshot: <code>{}</code></p><p>Trade filters apply to Trade rows; independent Decisions use date/instrument only.</p><div class='metrics'>",esc_html(&filter_snapshot(&filter)?)));
    html.push_str(&metric("Trades",a.trade_count.to_string()));
    html.push_str(&metric("Closed trades",a.closed_trade_count.to_string()));
    html.push_str(&metric("Known Net P&L / closed",format!("{}/{}",a.eligible_net_pnl_count,a.closed_trade_count)));
    html.push_str(&metric("R sample / closed",format!("{}/{}",a.eligible_r_count,a.closed_trade_count)));
    html.push_str(&metric("Win rate",a.win_rate.map(|v|format!("{:.1}%",v)).unwrap_or("—".into())));
    html.push_str(&metric("Average R",a.average_r.map(|v|format!("{:.2}R",v)).unwrap_or("—".into())));
    html.push_str(&metric("Net R of known-R trades",a.net_r.map(|v|format!("{:.2}R",v)).unwrap_or("—".into())));
    html.push_str(&metric("Expectancy",a.expectancy_r.map(|v|format!("{:.2}R",v)).unwrap_or("—".into())));
    html.push_str(&metric("Bad decision + known net profit",a.bad_decision_win_count.to_string()));
    let r_value=|v:Option<f64>|v.map(|n|format!("{:.2}R",n)).unwrap_or("—".into());
    html.push_str(&metric("Wins / losses / breakeven",format!("{} / {} / {}",a.wins,a.losses,a.breakeven)));
    html.push_str(&metric("Median R",r_value(a.median_r)));
    html.push_str(&metric("Average winner R",r_value(a.average_winner_r)));
    html.push_str(&metric("Average loser R",r_value(a.average_loser_r)));
    html.push_str(&metric("Largest winner R",r_value(a.largest_winner_r)));
    html.push_str(&metric("Largest loser R",r_value(a.largest_loser_r)));
    html.push_str(&metric("Win/loss payoff (R)",a.win_loss_payoff_r.map(|n|format!("{:.2}",n)).unwrap_or("—".into())));
    html.push_str(&metric("Profit factor (R)",a.profit_factor_r.map(|n|format!("{:.2}",n)).unwrap_or("—".into())));
    html.push_str(&metric("Net P&L (known outcomes)",report_money(a.net_pnl,a.pnl_currency.as_deref())));
    html.push_str(&metric("P&L expectancy",report_money(a.expectancy_pnl,a.pnl_currency.as_deref())));
    html.push_str(&metric("Currency status",a.pnl_currency_status.clone()));
    html.push_str(&metric("Largest realized R drawdown",r_value(a.max_realized_r_drawdown)));
    html.push_str(&metric("Longest winning streak",a.max_winning_streak.map(|n|n.to_string()).unwrap_or("—".into())));
    html.push_str(&metric("Longest losing streak",a.max_losing_streak.map(|n|n.to_string()).unwrap_or("—".into())));
    html.push_str(&metric("Trades with recorded rule violation",a.rule_violation_trades.to_string()));
    html.push_str("</div>");
    if a.small_sample {html.push_str("<p class='warn'>Small sample — interpret performance metrics cautiously.</p>");}
    if a.eligible_net_pnl_count<a.closed_trade_count{
      html.push_str("<p class='warn'>Net P&amp;L sums only verified net outcomes; missing costs are UNKNOWN, not zero.</p>");
    }
    if a.eligible_r_count<a.closed_trade_count{
      html.push_str("<p class='warn'>R and expectancy are restricted to closed trades with known net result and valid initial risk.</p>");
    }
    html.push_str("<h2>Trade outcomes and recorded context</h2><p>Original Session trade number is established before filtering. Costs are gross minus known net for closed Trades only. Amounts retain original Session currency; unknown currency is explicitly labelled.</p>");
    html.push_str("<table><thead><tr><th>Date</th><th>Instrument</th><th>Direction</th><th>Status</th><th>Candidate</th><th>Decision-time level sources and origins</th><th>Decision quality</th><th>Rules</th><th>Mistakes</th><th>R</th><th>Net P&amp;L</th><th>Observed context at original Decision (verified)</th><th>Original Session trade number</th><th>Gross P&amp;L</th><th>Known costs</th><th>Setup version</th><th>Setup attribution</th><th>Trade ID</th><th>Execution quality</th><th>Management quality</th><th>Trade Review status</th></tr></thead><tbody>");
    for r in &rows {
        let setup=match (&r.setup_version_name,r.setup_version_number){
            (Some(name),Some(version))=>format!("{} v{}",name,version),
            (Some(name),None)=>name.clone(),
            _=>"—".into()
        };
        let cells=[r.session_date.clone(),r.instrument_symbol.clone(),r.direction.clone(),r.status.clone(),r.candidate_label.clone().unwrap_or("—".into()),
            origin_display(&r.level_source_refs,r.level_source_snapshot_missing),r.decision_quality.clone().unwrap_or("—".into()),r.rule_status.clone(),r.mistakes.join(" · "),
            r_value(r.realized_r),report_money(r.net_realized_pnl,r.pnl_currency.as_deref()),crate::market_context::display_context(r.observed_market_context.as_ref()),
            r.session_trade_number.map(|n|n.to_string()).unwrap_or("—".into()),report_money(r.gross_realized_pnl,r.pnl_currency.as_deref()),report_money(known_costs(r),r.pnl_currency.as_deref()),setup,r.setup_attribution.clone(),r.trade_id.clone(),r.execution_quality.clone().unwrap_or("—".into()),r.management_quality.clone().unwrap_or("—".into()),r.trade_review_status.clone().unwrap_or("—".into())];
        html.push_str("<tr>");
        for cell in cells{html.push_str(&format!("<td>{}</td>",esc_html(&cell)));}
        html.push_str("</tr>");
    }
    html.push_str("</tbody></table>");
    html.push_str("<h2>Recorded Trade evidence and timing coverage</h2><p>Same evidence membership as Analytics. Candidate-level observations may be shared; Trade-owned observations belong only to their Trade. Explicit absence is not missing evidence. AFTER_DECISION and UNKNOWN timing do not establish entry confirmation.</p><table><thead><tr><th>Trade ID</th><th>Evidence ID</th><th>Evidence type ID</th><th>Label</th><th>Role</th><th>Original observation clock</th><th>Timing relative to original Decision</th><th>Observation</th><th>Owner Trade ID</th><th>Owner Candidate ID</th></tr></thead><tbody>");
    for row in &rows {
        if row.evidence_refs.is_empty(){html.push_str(&format!("<tr><td>{}</td><td colspan='9'>No linked recorded evidence</td></tr>",esc_html(&row.trade_id)));}
        for e in &row.evidence_refs{
            html.push_str(&format!("<tr><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td></tr>",esc_html(&row.trade_id),esc_html(&e.evidence_id),esc_html(&e.evidence_type_id),esc_html(&e.label),esc_html(&e.role),esc_html(e.occurred_at.as_deref().unwrap_or("UNKNOWN")),esc_html(&e.timing),if e.present{"Present"}else{"Explicitly absent"},esc_html(e.owner_trade_id.as_deref().unwrap_or("Not Trade-owned")),esc_html(e.owner_candidate_id.as_deref().unwrap_or("Not recorded"))));
        }
    }
    html.push_str("</tbody></table>");
    // Decision-only events are NOT Trades: no fabricated fills, P&L, R or
    // validity classification. Preserve separate sample and filter scope.
    let no_trade_total:i64=decision_rows.iter().map(|d|d.no_trade_count).sum();
    let missed_total:i64=decision_rows.iter().map(|d|d.missed_count).sum();
    let reason_unknown_total:i64=decision_rows.iter().map(|d|d.reason_missing_count).sum();
    html.push_str("<h2>Recorded NO_TRADE / MISSED decisions (not executed trades)</h2>");
    html.push_str("<p>Counts are original saved Decision events, not hypothetical fills, missed profits or proof of a valid opportunity. Only session date and instrument filters apply here; trade-only filters do not narrow these independent counts. No R or P&amp;L is assigned.</p>");
    html.push_str("<div class='metrics'>");
    html.push_str(&metric("NO_TRADE decisions",no_trade_total.to_string()));
    html.push_str(&metric("MISSED decisions",missed_total.to_string()));
    html.push_str(&metric("Decision reason not recorded",reason_unknown_total.to_string()));
    html.push_str("</div>");
    html.push_str("<table><thead><tr><th>Session date</th><th>Instrument</th><th>NO_TRADE</th><th>MISSED</th><th>Reasons not recorded</th></tr></thead><tbody>");
    for d in &decision_rows{
      html.push_str(&format!("<tr><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td></tr>",
        esc_html(&d.session_date),esc_html(&d.instrument_symbol),
        d.no_trade_count,d.missed_count,d.reason_missing_count));
    }
    if decision_rows.is_empty(){
      html.push_str("<tr><td colspan='5'>No recorded NO_TRADE/MISSED decisions under the date/instrument filters.</td></tr>");
    }
    html.push_str("</tbody></table>");
    html.push_str("<h3>Original decision reason categories</h3>");
    html.push_str("<p>Structured codes are preserved as recorded. Free-text-only explanations are not inferred or assigned a fabricated code.</p>");
    html.push_str("<table><thead><tr><th>Date</th><th>Instrument</th><th>Decision</th><th>Recorded reason category</th><th>Count</th></tr></thead><tbody>");
    for d in &reason_rows{
      let category=match d.reason_code.as_str(){
        "[FREE_TEXT_ONLY]"=>"Free-text reason (not classified)",
        "[NO_REASON]"=>"Reason not recorded",
        other=>other
      };
      html.push_str(&format!("<tr><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td></tr>",
        esc_html(&d.session_date),esc_html(&d.instrument_symbol),
        esc_html(&d.decision_type),esc_html(category),d.decision_count));
    }
    if reason_rows.is_empty(){
      html.push_str("<tr><td colspan='5'>No recorded decision reason groups for the selected date/instrument filters.</td></tr>");
    }
    html.push_str("</tbody></table>");
    html.push_str("<h3>Independent opportunity assessments and observed market context</h3><p>Latest recorded assessment and latest recorded context are selected independently per original decision. UNKNOWN is an explicit assessment; UNASSESSED means no validity assessment was recorded. Context is retrospective text, not a classified market regime. Date/instrument scope only; no hypothetical profit.</p>");
    let cases:Vec<_>=reason_rows.iter().flat_map(|g|g.cases.iter().map(move |c|(g,c))).collect();
    let unique:std::collections::HashSet<_>=cases.iter().map(|(_,c)|c.decision_id.as_str()).collect();
    if cases.len()!=unique.len() || cases.len() as i64!=no_trade_total+missed_total {
        return Err(AppError::Validation("Independent assessment export membership mismatch".into()));
    }
    html.push_str("<table><thead><tr><th>Decision type</th><th>VALID</th><th>INVALID</th><th>UNKNOWN</th><th>UNASSESSED</th><th>Context recorded</th><th>Total</th></tr></thead><tbody>");
    for kind in ["NO_TRADE","MISSED"] {
        let members:Vec<_>=cases.iter().filter(|(g,_)|g.decision_type==kind).collect();
        let count=|state:&str|members.iter().filter(|(_,c)|c.latest_validity.as_deref().unwrap_or("UNASSESSED")==state).count();
        html.push_str(&format!("<tr><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}/{}</td><td>{}</td></tr>",kind,count("VALID"),count("INVALID"),count("UNKNOWN"),count("UNASSESSED"),members.iter().filter(|(_,c)|c.latest_observed_context.is_some()).count(),members.len(),members.len()));
    }
    html.push_str("</tbody></table><table><thead><tr><th>Date</th><th>Instrument</th><th>Decision</th><th>Decision ID</th><th>Latest assessment</th><th>Latest observed context</th><th>Observation time</th><th>Observed structured context at original Decision</th></tr></thead><tbody>");
    for (g,c) in &cases {
        html.push_str(&format!("<tr><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td></tr>",esc_html(&g.session_date),esc_html(&g.instrument_symbol),esc_html(&g.decision_type),esc_html(&c.decision_id),esc_html(c.latest_validity.as_deref().unwrap_or("UNASSESSED")),esc_html(c.latest_observed_context.as_deref().unwrap_or("Not recorded")),esc_html(c.latest_observed_at.as_deref().unwrap_or("UNKNOWN")),esc_html(&crate::market_context::display_context(c.observed_market_context.as_ref()))));
    }
    html.push_str("</tbody></table>");
    html.push_str("<h2>Original Decision candidate evidence</h2><p>Candidate-scoped only; no Trade-owned observations. Later or unknown timing is not entry confirmation.</p><table><thead><tr><th>Decision ID</th><th>Evidence ID</th><th>Type ID</th><th>Label</th><th>Role</th><th>Recorded observation clock</th><th>Timing</th><th>Presence</th><th>Note</th></tr></thead><tbody>");
    for (_,c) in &cases {for e in &c.candidate_evidence{html.push_str(&format!("<tr><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td></tr>",esc_html(&c.decision_id),esc_html(&e.evidence_id),esc_html(&e.evidence_type_id),esc_html(&e.label),esc_html(&e.role),esc_html(e.occurred_at.as_deref().unwrap_or("UNKNOWN")),esc_html(&e.timing),if e.present{"Present"}else{"Explicitly absent"},esc_html(e.note.as_deref().unwrap_or(""))));}}
    html.push_str("</tbody></table>");
    html.push_str("<h2>Custom field answers</h2><p>Current field titles, including inactive definitions. Planning/Zone values are as recorded by Decision time; execution and review values are retrospective. Missing answers are unavailable, not zero. Decision-only rows use date/instrument filters only.</p><table><thead><tr><th>Record type</th><th>Record ID</th><th>Field ID</th><th>Current label</th><th>Stage</th><th>Timing</th><th>Owner ID</th><th>Answer event ID</th><th>Recorded at</th><th>Answer</th></tr></thead><tbody>");
    for row in &rows{
        for value in custom_trade_answers(conn,&custom_fields,&row.trade_id,row.decision_occurred_at.as_deref())?{
            append_custom_html_row(&mut html,"TRADE",&row.trade_id,&value.field_id,&value.current_label,&value.stage,&value.timing,value.owner_id.as_deref(),value.answer.as_ref());
        }
    }
    for field in &custom_fields{
        if !crate::custom_analytics::decision_stage(&field.stage){continue;}
        let analysis=crate::custom_analytics::analyze_decisions(conn,filter.clone(),&field.field_id)?;
        for row in analysis.rows{
            append_custom_html_row(&mut html,&row.decision_type,&row.decision_id,&field.field_id,&field.label,&field.stage,"AT_OR_BEFORE_DECISION",row.owner_id.as_deref(),row.answer.as_ref());
        }
    }
    html.push_str("</tbody></table>");
    html.push_str("<h2>Audited corrections</h2><p>Trade results above use effective recorded values. Every correction retains the original immutable execution event, the previous and replacement values, reason and timestamp. Original values are never rewritten.</p>");
    html.push_str("<table><thead><tr><th>Trade ID</th><th>Execution ID</th><th>Field</th><th>Revision</th><th>Previous</th><th>Replacement</th><th>Reason</th><th>Timestamp (UTC)</th><th>Operator</th><th>Correction ID</th><th>Prior correction ID</th></tr></thead><tbody>");
    let mut any=false;
    for (trade_id,events) in &audits {
        for event in events {
            any=true;
            let old=event.previous.map(|v|v.to_string()).unwrap_or("UNKNOWN".into());
            let new=event.replacement.map(|v|v.to_string()).unwrap_or("UNKNOWN".into());
            html.push_str(&format!("<tr><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td></tr>",
                esc_html(trade_id),esc_html(&event.execution_id),esc_html(&event.field),
                event.revision,esc_html(&old),esc_html(&new),esc_html(&event.reason),
                esc_html(&event.recorded_at_utc),esc_html(&event.actor),esc_html(&event.correction_id),esc_html(event.expected_prior_correction_id.as_deref().unwrap_or("First revision"))));
        }
    }
    if !any {html.push_str("<tr><td colspan='11'>No audited corrections in this report.</td></tr>");}
    html.push_str("</tbody></table>");
    html.push_str("<h2>Audited INITIAL risk-dollar corrections</h2><p>These are corrections of original recorded risk, not actual Stop Moves. Trade R is calculated from the effective initial-risk denominator; original SQLite risk snapshot remains preserved. Null means unknown, not zero.</p>");
    html.push_str("<table><thead><tr><th>Trade ID</th><th>Risk snapshot</th><th>Revision</th><th>Original</th><th>Previous</th><th>Replacement</th><th>Reason</th><th>UTC timestamp</th><th>Actor</th><th>Correction ID</th><th>Prior correction ID</th></tr></thead><tbody>");
    let mut any_risk=false;
    for (trade_id,events) in &risk_audits {
      for event in events {
        any_risk=true;
        html.push_str(&format!("<tr><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td></tr>",
          esc_html(trade_id),esc_html(&event.risk_snapshot_id),event.revision,
          event.original_risk_dollars.map(|v|v.to_string()).unwrap_or("UNKNOWN".into()),
          event.previous_risk_dollars.map(|v|v.to_string()).unwrap_or("UNKNOWN".into()),
          event.replacement_risk_dollars,esc_html(&event.reason),
          esc_html(&event.recorded_at_utc),esc_html(&event.actor),esc_html(&event.correction_id),esc_html(event.expected_prior_correction_id.as_deref().unwrap_or("First revision"))));
      }
    }
    if !any_risk {html.push_str("<tr><td colspan='11'>No initial-risk corrections for selected Trades.</td></tr>");}
    html.push_str("</tbody></table>");
    html.push_str("<h2>Audited historical Level Source type corrections</h2><p>The original Zone revision and candidate source ID are preserved. Effective historical classification is shown with a correction flag in the level-source summary; this is not an observed confirmation or actual later market revision.</p>");
    html.push_str("<table><thead><tr><th>Trade ID</th><th>Candidate source ID</th><th>Revision</th><th>Original source type ID</th><th>Previous source type ID</th><th>Replacement source type ID</th><th>Reason</th><th>UTC timestamp</th><th>Actor</th><th>Audit ID</th><th>Prior correction ID</th></tr></thead><tbody>");
    let mut any_source=false;
    for (trade_id,events) in &source_audits {
      for event in events {
        any_source=true;
        html.push_str(&format!("<tr><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td></tr>",
          esc_html(trade_id),esc_html(&event.candidate_source_id),event.revision,
          esc_html(&event.original_source_type_id),esc_html(&event.previous_source_type_id),
          esc_html(&event.replacement_source_type_id),esc_html(&event.reason),
          esc_html(&event.recorded_at_utc),esc_html(&event.actor),esc_html(&event.correction_id),esc_html(event.expected_prior_correction_id.as_deref().unwrap_or("First revision"))));
      }
    }
    if !any_source{html.push_str("<tr><td colspan='11'>No source type correction events for these Trades.</td></tr>");}
    html.push_str("</tbody></table>");
    html.push_str("<h2>Audited historical Level Source price corrections</h2><p>Original candidate_sources.source_price and Zone geometry are preserved. This correction changes only the effective historical source price, not fills or financial results.</p>");
    html.push_str("<table><thead><tr><th>Trade ID</th><th>Source ID</th><th>Revision</th><th>Original price</th><th>Previous price</th><th>Effective price</th><th>Reason</th><th>UTC timestamp</th><th>Actor</th><th>Audit ID</th><th>Prior correction ID</th></tr></thead><tbody>");
    let mut any_source_price=false;
    for (trade_id,events) in &price_audits {
      for event in events {
        any_source_price=true;
        html.push_str(&format!("<tr><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td><td>{}</td></tr>",
          esc_html(trade_id),esc_html(&event.candidate_source_id),event.revision,
          event.original_source_price.map(|p|p.to_string()).unwrap_or("Unknown".into()),
          event.previous_source_price.map(|p|p.to_string()).unwrap_or("Unknown".into()),
          event.replacement_source_price,esc_html(&event.reason),
          esc_html(&event.recorded_at_utc),esc_html(&event.actor),esc_html(&event.correction_id),esc_html(event.expected_prior_correction_id.as_deref().unwrap_or("First revision"))));
      }
    }
    if !any_source_price{html.push_str("<tr><td colspan='11'>No historical source price correction events for these Trades.</td></tr>");}
    html.push_str("</tbody></table></body></html>");
    write_new_report(&path,html.as_bytes())?;
    Ok(ExportResult{path:path.to_string_lossy().to_string(),row_count:rows.len(),created_at:created.to_rfc3339()})
}

fn origin_display(refs:&[repository::JournalLevelSourceRef], missing:bool)->String {
    if missing { return "Decision-time provenance unknown".into(); }
    if refs.is_empty() { return "No source recorded at decision".into(); }
    refs.iter().map(|item|format!("{} ({})",item.label,item.level_origin.as_deref().unwrap_or("Origin unknown")))
        .collect::<Vec<_>>().join(" · ")
}

pub fn export_csv(conn:&Connection, paths:&AppPaths, filter:JournalFilterInput)->Result<ExportResult,AppError>{
    verify_export_audit_chains(conn)?;
    let snapshot=filter_snapshot(&filter)?;
    let rows=repository::list_journal_trades(conn,filter)?;
    let custom_fields=crate::custom_fields::list_custom_fields(conn)?;
    fs::create_dir_all(&paths.exports)?;
    let created=Utc::now();
    let path=paths.exports.join(format!("TradingJournal_Trades_{}_{}.csv",created.format("%Y%m%d_%H%M%S"),Uuid::new_v4()));
    let mut out=String::from("session_date,instrument,direction,status,candidate,level_sources,decision_quality,rule_status,mistakes,realized_r_effective,net_pnl_effective,trade_id,audited_correction_count,audited_corrections_json,audited_initial_risk_correction_count,audited_initial_risk_corrections_json,audited_source_type_correction_count,audited_source_type_corrections_json,audited_source_price_correction_count,audited_source_price_corrections_json,custom_field_answers_json,observed_market_context_at_original_decision,evidence_refs_json,evidence_post_decision_count,evidence_unknown_timing_count,pnl_currency,applied_filter_json,session_trade_number,gross_pnl_effective,known_costs_effective,setup_version_id,setup_version_name,setup_version_number,setup_attribution,setup_defined_market_context,session_id,decision_occurred_at,final_exit_utc,session_timezone_id,execution_quality,management_quality,trade_review_status,decision_level_sources_json,decision_source_snapshot_missing,execution_legs_json\n");
    for r in &rows {
        let events=fill_corrections::list_trade_correction_history(conn,&r.trade_id)?;
        let history_json=serde_json::to_string(&events)?;
        let risk_events=initial_risk_corrections::list_initial_risk_corrections(conn,&r.trade_id)?;
        let risk_history_json=serde_json::to_string(&risk_events)?;
        let source_events=source_type_corrections::list_source_corrections_for_trade(conn,&r.trade_id)?;
        let source_history_json=serde_json::to_string(&source_events)?;
        let source_price_events=source_price_corrections::list_for_trade(conn,&r.trade_id)?;
        let source_price_history_json=serde_json::to_string(&source_price_events)?;
        let detail=repository::get_trade_detail(conn,&r.trade_id)?;
        let vals=[safe_text(&r.session_date),safe_text(&r.instrument_symbol),safe_text(&r.direction),safe_text(&r.status),safe_text(r.candidate_label.as_deref().unwrap_or("")),safe_text(&r.level_sources.join(" | ")),safe_text(r.decision_quality.as_deref().unwrap_or("")),safe_text(&r.rule_status),safe_text(&r.mistakes.join(" | ")),r.realized_r.map(|v|v.to_string()).unwrap_or_default(),r.net_realized_pnl.map(|v|v.to_string()).unwrap_or_default(),safe_text(&r.trade_id),events.len().to_string(),csv_cell(&history_json),risk_events.len().to_string(),csv_cell(&risk_history_json),source_events.len().to_string(),csv_cell(&source_history_json),source_price_events.len().to_string(),csv_cell(&source_price_history_json),csv_cell(&serde_json::to_string(&custom_trade_answers(conn,&custom_fields,&r.trade_id,r.decision_occurred_at.as_deref())?)?),csv_cell(&crate::market_context::display_context(r.observed_market_context.as_ref())),csv_cell(&serde_json::to_string(&r.evidence_refs)?),r.evidence_post_decision_count.to_string(),r.evidence_unknown_timing_count.to_string(),safe_text(r.pnl_currency.as_deref().unwrap_or("")),csv_cell(&snapshot),r.session_trade_number.map(|v|v.to_string()).unwrap_or_default(),r.gross_realized_pnl.map(|v|v.to_string()).unwrap_or_default(),known_costs(r).map(|v|v.to_string()).unwrap_or_default(),safe_text(r.setup_version_id.as_deref().unwrap_or("")),safe_text(r.setup_version_name.as_deref().unwrap_or("")),r.setup_version_number.map(|v|v.to_string()).unwrap_or_default(),safe_text(&r.setup_attribution),safe_text(r.setup_defined_market_context.as_deref().unwrap_or("")),safe_text(&r.session_id),safe_text(r.decision_occurred_at.as_deref().unwrap_or("")),safe_text(r.final_exit_utc.as_deref().unwrap_or("")),safe_text(r.session_timezone_id.as_deref().unwrap_or("")),safe_text(r.execution_quality.as_deref().unwrap_or("")),safe_text(r.management_quality.as_deref().unwrap_or("")),safe_text(r.trade_review_status.as_deref().unwrap_or("")),csv_cell(&serde_json::to_string(&r.level_source_refs)?),r.level_source_snapshot_missing.to_string(),csv_cell(&serde_json::to_string(&detail.legs)?)];
        out.push_str(&vals.join(","));out.push('\n');
    }
    write_new_report(&path,out.as_bytes())?;
    Ok(ExportResult{path:path.to_string_lossy().to_string(),row_count:rows.len(),created_at:created.to_rfc3339()})
}

 
/// One row per saved decision, independent of trades. Preserve the existing
/// trade CSV schema and filter scope; never create artificial financial results.
pub fn export_decision_csv(conn:&Connection,paths:&AppPaths,filter:JournalFilterInput)->Result<ExportResult,AppError>{
    verify_export_audit_chains(conn)?;
    let fields=crate::custom_fields::list_custom_fields(conn)?;
    let snapshot=filter_snapshot(&filter)?;
    let reason_groups=repository::list_decision_reason_analytics(conn,filter.clone())?;
    let mut stmt=conn.prepare(
        "SELECT cd.decision_id,cd.session_id,cd.candidate_id,cd.decision_type,cd.occurred_at,cd.reason_code,cd.reason_note,s.session_date,COALESCE(s.instrument_symbol_snapshot,i.symbol)
         FROM candidate_decisions cd JOIN sessions s ON s.session_id=cd.session_id
         JOIN instruments i ON i.instrument_id=s.instrument_id
         WHERE cd.decision_type IN ('NO_TRADE','MISSED')
           AND (?1 IS NULL OR s.session_date>=?1)
           AND (?2 IS NULL OR s.session_date<=?2)
           AND (?3 IS NULL OR COALESCE(s.instrument_symbol_snapshot,i.symbol)=?3)
         ORDER BY cd.occurred_at DESC,cd.decision_id"
    )?;
    let rows=stmt.query_map(rusqlite::params![filter.date_from,filter.date_to,filter.instrument_symbol],|r|Ok((
        r.get::<_,String>(0)?,r.get::<_,String>(1)?,r.get::<_,Option<String>>(2)?,r.get::<_,String>(3)?,r.get::<_,String>(4)?,
        r.get::<_,Option<String>>(5)?,r.get::<_,Option<String>>(6)?,r.get::<_,String>(7)?,r.get::<_,String>(8)?
    )))?.collect::<Result<Vec<_>,_>>()?;
    let mut out=String::from("decision_id,session_id,candidate_id,decision_type,occurred_at,session_date,instrument,reason_code,reason_note,custom_field_answers_json,latest_independent_validity,latest_observed_context,latest_observed_at,independent_review_history_json,observed_market_context_at_original_decision,candidate_evidence_json,applied_filter_json,decision_level_sources_json\n");
    for (id,session,candidate,kind,at,code,note,date,instrument) in &rows{
        let mut answers=Vec::new();
        for field in &fields{
            if !crate::custom_analytics::decision_stage(&field.stage){continue;}
            let owner_id=if matches!(field.stage.as_str(),"session"|"premarket-plan"){Some(session.clone())}else{candidate.clone()};
            let answer=match owner_id.as_deref(){
                Some(owner)=>crate::custom_analytics::read_answer(conn,field,owner,Some(at))?,
                None=>None,
            };
            answers.push(ExportCustomAnswer{field_id:field.field_id.clone(),current_label:field.label.clone(),stage:field.stage.clone(),active:field.active,
                timing:"AT_OR_BEFORE_DECISION".into(),owner_id,answer});
        }
        let review_history=crate::decision_reviews::list(conn,id)?;
        let latest_validity=review_history.iter().rev().find_map(|e|e.validity.as_deref()).unwrap_or("UNASSESSED");
        let latest_context=review_history.iter().rev().find(|e|e.observed_context.is_some());
        let case=reason_groups.iter().flat_map(|g|g.cases.iter()).find(|c|c.decision_id==*id).ok_or_else(||AppError::Validation("Decision evidence export membership mismatch".into()))?;
        let vals=[safe_text(id),safe_text(session),safe_text(candidate.as_deref().unwrap_or("")),csv_cell(kind),safe_text(at),safe_text(date),safe_text(instrument),safe_text(code.as_deref().unwrap_or("")),safe_text(note.as_deref().unwrap_or("")),csv_cell(&serde_json::to_string(&answers)?),csv_cell(latest_validity),safe_text(latest_context.and_then(|e|e.observed_context.as_deref()).unwrap_or("")),safe_text(latest_context.and_then(|e|e.observed_at.as_deref()).unwrap_or("")),csv_cell(&serde_json::to_string(&review_history)?),csv_cell(&crate::market_context::display_context(crate::market_context::at_decision(conn,session,Some(at))?.as_ref())),csv_cell(&serde_json::to_string(&case.candidate_evidence)?),csv_cell(&snapshot),csv_cell(&serde_json::to_string(&case.historical_zone.as_ref().map(|zone| &zone.level_sources))?)];
        out.push_str(&vals.join(","));out.push('\n');
    }
    fs::create_dir_all(&paths.exports)?;
    let created=Utc::now();
    let path=paths.exports.join(format!("TradingJournal_Decisions_{}_{}.csv",created.format("%Y%m%d_%H%M%S"),Uuid::new_v4()));
    write_new_report(&path,out.as_bytes())?;
    Ok(ExportResult{path:path.to_string_lossy().to_string(),row_count:rows.len(),created_at:created.to_rfc3339()})
}


#[cfg(test)]
mod decision_only_html_export_tests{
    use super::*;
    use rusqlite::Connection;

    #[test]
    fn export_scope_and_spreadsheet_text_are_explicit(){
        let filter=JournalFilterInput{instrument_symbol:Some("ES".into()),evidence_timing:Some("AT_DECISION".into()),..JournalFilterInput::default()};
        let snapshot:serde_json::Value=serde_json::from_str(&filter_snapshot(&filter).unwrap()).unwrap();
        assert_eq!(snapshot["instrument_symbol"],"ES");
        assert_eq!(snapshot["evidence_timing"],"AT_DECISION");
        assert!(snapshot["date_from"].is_null());
        for raw in ["=1+1"," +SUM(A1)","@test","-cmd","\ttext"]{
            assert_eq!(safe_text(raw),csv_cell(&format!("'{}",raw)));
        }
        assert_eq!(safe_text("ATS"),csv_cell("ATS"));
    }

    #[test]
    fn positive_trade_export_preserves_original_ordinal_currency_costs_and_extremes(){
        let conn=Connection::open_in_memory().unwrap();
        crate::db::migrate(&conn).unwrap();
        conn.execute_batch("
          INSERT INTO workspaces(workspace_id,name,created_at) VALUES('w','Synthetic','now');
          INSERT INTO instruments(instrument_id,workspace_id,symbol,tick_size,point_value) VALUES('i','w','ES',0.25,50);
          INSERT INTO sessions(session_id,workspace_id,instrument_id,session_date,environment,opened_at,status,created_at,updated_at,instrument_currency_snapshot) VALUES('s','w','i','2026-12-03','DEMO','now','CLOSED','now','now','USD');
          INSERT INTO candidate_decisions(decision_id,session_id,occurred_at,decision_type,intended_direction) VALUES('d1','s','2026-12-03T08:00:00Z','TRADE','LONG'),('d2','s','2026-12-03T09:00:00Z','TRADE','SHORT');
          INSERT INTO trades(trade_id,decision_id,session_id,direction,status) VALUES('t1','d1','s','LONG','CLOSED'),('t2','d2','s','SHORT','CLOSED');
          INSERT INTO execution_fills(execution_id,trade_id,occurred_at,action,side,price,quantity,commission,fees) VALUES
          ('a','t1','2026-12-03T08:01:00Z','ENTRY','BUY',5000,1,2,0),('b','t1','2026-12-03T08:02:00Z','EXIT','SELL',5002,1,2,0),
          ('c','t2','2026-12-03T09:01:00Z','ENTRY','SELL',5000,1,0,0),('d','t2','2026-12-03T09:02:00Z','EXIT','BUY',5001,1,0,0);
          INSERT INTO risk_snapshots(risk_snapshot_id,trade_id,occurred_at,snapshot_type,stop_price,quantity,risk_dollars) VALUES
          ('r1','t1','2026-12-03T08:01:00Z','INITIAL',4998,1,100),('r2','t2','2026-12-03T09:01:00Z','INITIAL',5002,1,100);
        ").unwrap();
        conn.execute("UPDATE sessions SET timezone_id='Australia/Sydney' WHERE session_id='s'",[]).unwrap();
        conn.execute_batch("INSERT INTO market_context_events(event_id,session_id,observed_at,recorded_at,structure) VALUES('ctx1','s','2026-12-03T07:00:00Z','2026-12-03T07:00:00Z','TREND');
          INSERT INTO market_context_events(event_id,session_id,observed_at,recorded_at,structure,previous_event_id) VALUES('ctx2','s','2026-12-03T08:30:00Z','2026-12-03T08:30:00Z','RANGE','ctx1');").unwrap();
        let all=repository::get_analytics_summary(&conn,JournalFilterInput::default()).unwrap();
        assert_eq!(all.largest_winner_r,Some(0.96));
        assert_eq!(all.largest_loser_r,Some(-0.5));
        let filter=JournalFilterInput{direction:Some("SHORT".into()),session_id:Some("s".into()),session_trade_number:Some("2".into()),setup_attribution:Some("NOT_RECORDED".into()),decision_hour:Some("20".into()),context_structure:Some("RANGE".into()),..JournalFilterInput::default()};
        let rows=repository::list_journal_trades(&conn,filter.clone()).unwrap();
        assert_eq!(rows.len(),1);
        assert_eq!(rows[0].session_trade_number,Some(2));
        assert!(repository::list_journal_trades(&conn,JournalFilterInput{decision_hour:Some("19".into()),..filter.clone()}).unwrap().is_empty());
        assert!(repository::list_journal_trades(&conn,JournalFilterInput{context_structure:Some("TREND".into()),..filter.clone()}).unwrap().is_empty());
        assert!(repository::list_journal_trades(&conn,JournalFilterInput{session_trade_number:Some("1".into()),..filter.clone()}).unwrap().is_empty());
        assert_eq!(serde_json::from_str::<serde_json::Value>(&filter_snapshot(&filter).unwrap()).unwrap()["session_trade_number"],"2");
        assert_eq!(known_costs(&rows[0]),Some(0.0));
        let only=repository::get_analytics_summary(&conn,filter.clone()).unwrap();
        assert_eq!(only.largest_winner_r,None);
        assert_eq!(only.largest_loser_r,Some(-0.5));
        let root=std::env::temp_dir().join(format!("ptj-positive-export-{}",Uuid::new_v4()));
        let paths=AppPaths{data:root.join("data"),attachments:root.join("attachments"),backups:root.join("backups"),exports:root.join("exports"),logs:root.join("logs"),root:root.clone()};
        let csv=export_csv(&conn,&paths,filter.clone()).unwrap();
        let html=export_html(&conn,&paths,filter).unwrap();
        assert_eq!(csv.row_count,1);
        assert_eq!(html.row_count,1);
        let report=fs::read_to_string(html.path).unwrap();
        assert!(report.contains("-50.00 USD"));
        assert!(report.contains("0.00 USD"));
        assert!(report.contains("<span>Largest loser R</span><b>-0.50R</b>"));
        assert!(report.contains("<span>Largest winner R</span><b>—</b>"));
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn monetary_report_keeps_currency_and_missing_values_explicit(){
        assert_eq!(report_money(Some(0.0),Some("USD")),"0.00 USD");
        assert_eq!(report_money(Some(12.5),Some("AUD")),"12.50 AUD");
        assert_eq!(report_money(Some(12.5),None),"12.50 (currency unknown)");
        assert_eq!(report_money(None,Some("USD")),"—");
        assert_eq!(report_money(Some(f64::NAN),Some("USD")),"—");
    }
    #[test]
    fn rapid_exports_preserve_prior_report_contents_and_never_replace_existing_files(){
        let conn=Connection::open_in_memory().unwrap();
        crate::db::migrate(&conn).unwrap();
        let root=std::env::temp_dir().join(format!("ptj-evidence-unique-{}",uuid::Uuid::new_v4()));
        let paths=AppPaths{
          root:root.clone(),data:root.join("data"),attachments:root.join("attachments"),
          backups:root.join("backups"),exports:root.join("exports"),logs:root.join("logs")
        };
        let filter=JournalFilterInput::default();
        let first_html=export_html(&conn,&paths,filter.clone()).unwrap();
        let first_csv=export_csv(&conn,&paths,filter.clone()).unwrap();
        let html_before=std::fs::read(&first_html.path).unwrap();
        let csv_before=std::fs::read(&first_csv.path).unwrap();
        let second_html=export_html(&conn,&paths,filter.clone()).unwrap();
        let second_csv=export_csv(&conn,&paths,filter).unwrap();
        assert_ne!(first_html.path,second_html.path);
        assert_ne!(first_csv.path,second_csv.path);
        assert_eq!(std::fs::read(&first_html.path).unwrap(),html_before);
        assert_eq!(std::fs::read(&first_csv.path).unwrap(),csv_before);
        assert_eq!(std::fs::read_dir(&paths.exports).unwrap().count(),4);
        let preserved=paths.exports.join("protected.html");
        std::fs::write(&preserved,b"ORIGINAL").unwrap();
        assert!(write_new_report(&preserved,b"REPLACEMENT").is_err(),
          "create_new must reject any preexisting file");
        assert_eq!(std::fs::read(&preserved).unwrap(),b"ORIGINAL");
        std::fs::remove_dir_all(root).unwrap();
    }
    #[test]
    fn html_exports_original_missed_and_no_trade_without_fabricating_trades_r_or_reasons(){
        let conn=Connection::open_in_memory().unwrap();
        crate::db::migrate(&conn).unwrap();
        conn.execute_batch("
          INSERT INTO workspaces(workspace_id,name,created_at) VALUES('w','Synthetic','now');
          INSERT INTO instruments(instrument_id,workspace_id,symbol,tick_size,point_value)
            VALUES('i-es','w','ES',0.25,50),('i-gc','w','GC',0.1,100);
          INSERT INTO sessions(session_id,workspace_id,instrument_id,session_date,environment,opened_at,status,created_at,updated_at)
            VALUES('s-es','w','i-es','2026-11-23','DEMO','now','CLOSED','now','now'),
                  ('s-gc','w','i-gc','2026-11-23','DEMO','now','CLOSED','now','now');
          INSERT INTO candidate_decisions(decision_id,session_id,occurred_at,decision_type,reason_code,reason_note)
            VALUES('no','s-es','2099-01-01T00:00:00Z','NO_TRADE','NO_CONFIRMATION',NULL),
                  ('missed','s-es','2026-11-23T10:01:00Z','MISSED',NULL,'Opportunity needs review'),
                  ('other','s-gc','2026-11-23T10:02:00Z','MISSED',NULL,NULL);
        ").unwrap();
        let option=crate::market_context::add_option(&conn,"structure","Compression <custom>").unwrap();
        conn.execute("INSERT INTO market_context_events(event_id,session_id,observed_at,recorded_at,structure) VALUES('context-export','s-es','2026-11-23T10:30:00Z','2026-11-23T10:30:00Z',?1)",[&option.option_key]).unwrap();
        crate::market_context::set_option_active(&conn,"structure",&option.option_key,false).unwrap();
        // Native writes establish typed history. Decisions use future/past
        // synthetic instants relative to the saved event, without editing it.
        let mut conn=conn;
        crate::custom_fields::create_custom_field(&mut conn,&crate::custom_fields::CustomFieldDefinitionInput{
          field_id:"custom-export-zero".into(),stage:"session".into(),field_type:"NUMBER".into(),
          label:"Readiness <test>".into(),help_text:"".into(),required:false,display_order:0
        }).unwrap();
        crate::custom_fields::record_typed_value(&mut conn,&crate::custom_fields::TypedValueInput{
          event_id:"answer-zero".into(),field_id:"custom-export-zero".into(),owner_stage:"session".into(),owner_id:"s-es".into(),
          text_value:None,number_value:Some(0.0),boolean_value:None,date_value:None
        }).unwrap();
        let root=std::env::temp_dir().join(format!("ptj-decision-export-{}",uuid::Uuid::new_v4()));
        let paths=AppPaths{
          data:root.join("data"),attachments:root.join("attachments"),
          backups:root.join("backups"),exports:root.join("exports"),
          logs:root.join("logs"),root:root.clone()
        };
        crate::decision_reviews::save(&mut conn,crate::decision_reviews::SaveDecisionReviewInput{decision_id:"missed".into(),validity:Some("UNKNOWN".into()),validity_reason:None,observed_context:Some("<Observed sweep>".into()),observed_at:None,evidence_ids:vec![],based_on_event_id:None}).unwrap();
        let report=export_html(&conn,&paths,JournalFilterInput{
          instrument_symbol:Some("ES".into()),..JournalFilterInput::default()
        }).unwrap();
        assert_eq!(report.row_count,0,"decisions cannot inflate executed trade count");
        let html=std::fs::read_to_string(&report.path).unwrap();
        assert!(html.contains("Recorded NO_TRADE / MISSED decisions"));
        assert!(html.contains("<span>NO_TRADE decisions</span><b>1</b>"));
        assert!(html.contains("<span>MISSED decisions</span><b>1</b>"));
        assert!(html.contains("<span>Decision reason not recorded</span><b>0</b>"));
        assert!(html.contains("NO_CONFIRMATION"));
        assert!(html.contains("Free-text reason (not classified)"));
        assert!(!html.contains("Opportunity needs review"),
          "free-text decision notes must not be rendered as invented structured reason");
        assert!(!html.contains("<span>MISSED decisions</span><b>2</b>"),
          "GC decisions cannot enter an ES-only report");
        assert!(html.contains("<span>R sample / closed</span><b>0/0</b>"));
        assert!(html.contains("<span>Win rate</span><b>—</b>"));
        let decisions=export_decision_csv(&conn,&paths,JournalFilterInput{instrument_symbol:Some("ES".into()),..JournalFilterInput::default()}).unwrap();
        assert_eq!(decisions.row_count,2);
        let csv=std::fs::read_to_string(&decisions.path).unwrap();
        assert!(csv.contains("NO_TRADE")&&csv.contains("MISSED"));
        assert!(csv.contains("Opportunity needs review"));
        assert!(!csv.contains("s-gc"));
        assert!(!csv.lines().next().unwrap().contains("realized_r"));
        assert!(csv.lines().next().unwrap().contains("custom_field_answers_json"));
        assert!(csv.lines().next().unwrap().contains("candidate_evidence_json,applied_filter_json"));
        assert!(html.contains("Applied filter snapshot:"));
        assert!(html.contains("Recorded Trade evidence and timing coverage"));
        assert!(html.contains("Original Decision candidate evidence"));
        assert!(csv.lines().next().unwrap().contains("observed_market_context_at_original_decision"));
        assert!(html.contains("Observed structured context at original Decision"));
        assert!(html.contains("Observed context at original Decision (verified)"));
        let trade_export=export_csv(&conn,&paths,JournalFilterInput{instrument_symbol:Some("ES".into()),..JournalFilterInput::default()}).unwrap();
        let trade_csv=std::fs::read_to_string(&trade_export.path).unwrap();
        assert!(trade_csv.lines().next().unwrap().contains("observed_market_context_at_original_decision"));
        assert!(trade_csv.lines().next().unwrap().contains("evidence_refs_json,evidence_post_decision_count,evidence_unknown_timing_count,pnl_currency,applied_filter_json"));
        assert!(trade_csv.lines().next().unwrap().contains("session_trade_number,gross_pnl_effective,known_costs_effective,setup_version_id"));
        assert!(html.contains("Original Session trade number")&&html.contains("Known costs")&&html.contains("Profit factor (R)"));
        assert_eq!(trade_csv.lines().count(),1,"decision-only records must not generate Trade CSV rows");
        assert!(html.contains("Readiness &lt;test&gt;"));
        assert!(html.contains("answer-zero"));
        assert!(html.contains("Not recorded / unavailable"));
        assert!(csv.contains("answer-zero"));
        assert!(html.contains("&lt;Observed sweep&gt;"));
        assert!(html.contains("UNASSESSED"));
        assert!(csv.contains("independent_review_history_json"));
        assert!(csv.contains("<Observed sweep>"));
        assert!(csv.contains("UNKNOWN")&&csv.contains("UNASSESSED"));
        let no_line=csv.lines().find(|line|line.starts_with("\"no\",")).unwrap();
        let missed_line=csv.lines().find(|line|line.starts_with("\"missed\",")).unwrap();
        assert!(no_line.contains("answer-zero"));
        assert!(no_line.contains("\"\"number_value\"\":0.0"));
        assert!(!missed_line.contains("answer-zero"),"later answers must not appear on historical missed decisions");
        assert!(html.contains("Compression &lt;custom&gt;"));
        assert!(no_line.contains("Compression <custom>"));
        assert!(!missed_line.contains("Compression"),"later context must not retrofit historical decisions");
        assert!(!html.contains(&option.option_key)&&!csv.contains(&option.option_key),"user-facing context must not expose technical option keys");


        std::fs::remove_dir_all(root).unwrap();
    }
}
