//! Package B cohesive SQLite acceptance: two independent decisions in one Zone,
//! chronological fills, partial exits, risk history, net R and deferred review.
//! Runs ONLY on a temporary in-memory database; never uses AppPaths/user files.
use super::*;
use crate::db;

fn fill(trade_id:&str, action:&str, price:f64, quantity:f64, total_cost:f64)->AddTradeFillInput {
    AddTradeFillInput {
        trade_id:trade_id.into(), action:action.into(), price, quantity,
        order_type:Some("MARKET".into()), commission:Some(total_cost-0.5),
        fees:Some(0.5), note:None,
    }
}

fn review(trade_id:&str, finalize:bool, emotion:Option<bool>)->SaveTradeReviewInput {
    SaveTradeReviewInput {
        trade_id:trade_id.into(), decision_quality:Some("A".into()),
        execution_quality:Some("GOOD".into()),
        management_quality:Some("ACCEPTABLE".into()), exit_reason_code:None,
        exit_reason_note:None, emotion_affected:emotion,
        psychology_state:if emotion==Some(true){Some("HESITATION".into())}else{None},
        psychology_intensity:None,
        psychology_stage:if emotion==Some(true){Some("ENTRY".into())}else{None},
        mistake_type_ids:vec![],note:None, finalize:Some(finalize),
    }
}

#[test]
fn one_zone_two_trades_partial_exit_cost_risk_and_deferred_reviews_remain_independent() {
    let mut conn=Connection::open_in_memory().unwrap();
    conn.execute_batch("PRAGMA foreign_keys=ON;").unwrap();
    db::migrate(&conn).unwrap();
    ensure_default_workspace(&conn).unwrap();
    // Two owner Sessions share the same ES instrument; all observed amounts here
    // are synthetic and defined in advance, not inferred trading results.
    conn.execute_batch("
      INSERT INTO sessions(session_id,workspace_id,instrument_id,session_date,environment,opened_at,status,created_at,updated_at)
      VALUES ('s1','default-workspace','instrument-ES','2026-11-15','DEMO','2026-11-15T08:00:00Z','ACTIVE','2026-11-15T08:00:00Z','2026-11-15T08:00:00Z'),
             ('s2','default-workspace','instrument-ES','2026-11-16','FORWARD_TEST','2026-11-16T08:00:00Z','ACTIVE','2026-11-16T08:00:00Z','2026-11-16T08:00:00Z');
      INSERT INTO session_plan_revisions(revision_id,session_id,revision_number,revision_type,created_at)
      VALUES ('p1','s1',1,'INITIAL','2026-11-15T08:01:00Z');
      INSERT INTO candidates(candidate_id,session_id,instrument_id,identified_when,created_at,created_from_plan_revision_id)
      VALUES ('zone-1','s1','instrument-ES','PRE_SESSION','2026-11-15T08:02:00Z','p1');
      INSERT INTO candidate_revisions(candidate_revision_id,candidate_id,revision_number,created_at,directional_intent,price_mode,change_type)
      VALUES ('zone-rev-1','zone-1',1,'2026-11-15T08:03:00Z','LONG','RANGE','INITIAL');
      INSERT INTO candidate_status_events(status_event_id,candidate_id,status,occurred_at)
      VALUES('zone-open','zone-1','WATCHING','2026-11-15T08:03:00Z');
      INSERT INTO candidates(candidate_id,session_id,instrument_id,identified_when,created_at)
      VALUES('zone-2','s1','instrument-ES','PRE_SESSION','2026-11-15T08:04:00Z'),
            ('zone-other','s2','instrument-ES','PRE_SESSION','2026-11-16T08:04:00Z');
      INSERT INTO candidate_revisions(candidate_revision_id,candidate_id,revision_number,created_at,directional_intent,price_mode,change_type)
      VALUES('rev-2','zone-2',1,'2026-11-15T08:04:00Z','LONG','RANGE','INITIAL'),
            ('rev-other','zone-other',1,'2026-11-16T08:04:00Z','LONG','RANGE','INITIAL');
    ").unwrap();

    let decision_a=create_candidate_decision(&conn,CreateCandidateDecisionInput{
      reentry_from_trade_id:None,
        evidence_ids:vec![],
      session_id:"s1".into(),candidate_id:Some("zone-1".into()),
      decision_type:"TRADE".into(),intended_direction:Some("LONG".into()),
      reason_code:None,reason_note:None,decision_quality:None,
      decision_quality_note:None,plan_mismatch_reason:None,
    }).unwrap();
    let attempt = |previous: &str, session: &str, zone: &str| CreateCandidateDecisionInput {
        reentry_from_trade_id:Some(previous.into()), evidence_ids:vec![],
        session_id:session.into(), candidate_id:Some(zone.into()),
        decision_type:"TRADE".into(), intended_direction:Some("LONG".into()),
        reason_code:None, reason_note:Some("Fresh independent attempt".into()),
        decision_quality:None, decision_quality_note:None, plan_mismatch_reason:None,
    };
    let first=create_trade_with_entry(&mut conn,CreateTradeExecutionInput{
      decision_id:decision_a.decision_id.clone(),entry_price:5000.0,
      stop_price:4996.0,quantity:2.0,order_type:Some("MARKET".into()),
      planned_target_price:None,commission:Some(2.0),fees:Some(0.5),
    }).unwrap();
    assert_eq!(first.metrics.initial_risk_dollars,Some(400.0));
    assert_eq!(first.maximum_stop_exposure,Some(400.0));
    assert_eq!(first.metrics.status,"OPEN");
    assert_eq!(first.risk_snapshots.len(),1);
    assert_eq!(first.fills[0].order_type.as_deref(),Some("MARKET"));
    assert!(create_trade_with_entry(&mut conn,CreateTradeExecutionInput{
      decision_id:decision_a.decision_id.clone(),entry_price:5000.0,
      stop_price:4996.0,quantity:2.0,order_type:None,
      planned_target_price:None,commission:Some(0.0),fees:Some(0.0),
    }).is_err(),"One Decision must never create two Trades");
    assert!(create_candidate_decision(&conn,attempt(&first.metrics.trade_id,"s1","zone-1")).is_err());
    let partial=add_trade_fill(&mut conn,fill(&first.metrics.trade_id,"EXIT",5004.0,1.0,2.5)).unwrap();
    assert_eq!(partial.metrics.status,"PARTIALLY_CLOSED");
    assert_eq!(partial.metrics.open_quantity,1.0);
    assert_eq!(partial.metrics.gross_realized_pnl,Some(200.0));
    assert_eq!(partial.metrics.net_realized_pnl,Some(195.0));
    assert!(add_trade_fill(&mut conn,fill(&first.metrics.trade_id,"EXIT",5008.0,2.0,2.5)).is_err(),
      "Excess exits must not write a fill");
    let changed=move_trade_stop(&mut conn,MoveStopInput{
      trade_id:first.metrics.trade_id.clone(),stop_price:4998.0,
      reason:Some("Risk reduced after partial exit".into()),was_rule_compliant:Some(true),
    }).unwrap();
    assert_eq!(changed.risk_snapshots.len(),2);
    assert_eq!(changed.risk_snapshots[1].quantity,Some(1.0));
    assert_eq!(changed.metrics.initial_risk_dollars,Some(400.0),
       "Changing stop must never rewrite original R denominator");
    let closed_a=add_trade_fill(&mut conn,fill(&first.metrics.trade_id,"EXIT",5008.0,1.0,2.5)).unwrap();
    assert_eq!(closed_a.metrics.status,"CLOSED");
    assert_eq!(closed_a.maximum_stop_exposure,Some(400.0));
    assert_eq!(closed_a.metrics.gross_realized_pnl,Some(600.0));
    assert_eq!(closed_a.metrics.net_realized_pnl,Some(592.5));
    assert_eq!(closed_a.metrics.realized_r,Some(592.5/400.0));
    assert_eq!(closed_a.fills.len(),3);
    assert!(add_trade_fill(&mut conn,fill(&first.metrics.trade_id,"EXIT",5010.0,1.0,2.5)).is_err());

    for (previous,session,zone) in [("missing","s1","zone-1"),
        (first.metrics.trade_id.as_str(),"s1","zone-2"),(first.metrics.trade_id.as_str(),"s2","zone-other")] {
        assert!(create_candidate_decision(&conn,attempt(previous,session,zone)).is_err());
    }
    conn.execute_batch("CREATE TRIGGER reject_test_reentry BEFORE INSERT ON candidate_decisions
        WHEN NEW.reentry_from_trade_id IS NOT NULL BEGIN SELECT RAISE(ABORT,'synthetic write failure'); END;").unwrap();
    assert!(create_candidate_decision(&conn,attempt(&first.metrics.trade_id,"s1","zone-1")).is_err());
    assert_eq!(list_candidate_decisions(&conn,"zone-1").unwrap().len(),1);
    conn.execute_batch("DROP TRIGGER reject_test_reentry;").unwrap();

    let fresh=add_evidence_observation(&conn,EvidenceObservationInput {
        session_id:"s1".into(),candidate_id:Some("zone-1".into()),evidence_type_id:"evidence-ATS".into(),
        role:"ENTRY_CONFIRMATION".into(),direction:Some("BUY".into()),price:None,
        numeric_value:None,strength:None,present:Some(true),note:None,
    }).unwrap();
    let mut input=attempt(&first.metrics.trade_id,"s1","zone-1");
    input.evidence_ids=vec![fresh.clone()];
    let decision_b=create_candidate_decision(&conn,input).unwrap();
    assert_eq!(decision_b.capture_evidence_ids,Some(vec![fresh]));
    assert_eq!(decision_a.capture_evidence_ids,Some(vec![]));
    let pending=list_unexecuted_trade_decisions(&conn,"s1").unwrap();
    assert_eq!(pending.len(),1);
    assert_eq!(pending[0].decision_id,decision_b.decision_id);
    assert_eq!(pending[0].reentry_from_trade_id.as_deref(),Some(first.metrics.trade_id.as_str()));
    assert_eq!(conn.query_row("SELECT COUNT(*) FROM trades",[],|r|r.get::<_,i64>(0)).unwrap(),1);
    assert_ne!(decision_a.decision_id,decision_b.decision_id);
    assert_eq!(decision_a.based_on_candidate_revision_id,decision_b.based_on_candidate_revision_id);
    let second=create_trade_with_entry(&mut conn,CreateTradeExecutionInput{
      decision_id:decision_b.decision_id.clone(),entry_price:5005.0,
      stop_price:5001.0,quantity:1.0,order_type:None,
      planned_target_price:None,commission:Some(2.0),fees:Some(0.5),
    }).unwrap();
    assert_ne!(first.metrics.trade_id,second.metrics.trade_id);
    assert!(second.fills[0].order_type.is_none());
    assert_eq!(second.metrics.identity.reentry_from_trade_id.as_deref(),Some(first.metrics.trade_id.as_str()));
    let closed_b=add_trade_fill(&mut conn,fill(&second.metrics.trade_id,"EXIT",5001.0,1.0,2.5)).unwrap();
    assert_eq!(closed_b.metrics.gross_realized_pnl,Some(-200.0));
    assert_eq!(closed_b.metrics.net_realized_pnl,Some(-205.0));
    assert_eq!(closed_b.metrics.realized_r,Some(-1.025));
    assert_eq!(closed_b.metrics.initial_risk_dollars,Some(200.0));

    // Quick review may be deferred. A saved draft is not a final judgment.
    let draft=save_trade_review(&mut conn,review(&first.metrics.trade_id,false,None)).unwrap();
    assert_eq!(draft.status,"DRAFT");
    let completed=save_trade_review(&mut conn,review(&second.metrics.trade_id,true,Some(true))).unwrap();
    assert_eq!(completed.status,"COMPLETED");
    assert_eq!(completed.psychology_stage.as_deref(),Some("ENTRY"));
    assert!(save_trade_review(&mut conn,review(&second.metrics.trade_id,false,Some(false))).is_err());

    let pending=list_cross_session_pending_reviews(&conn,250).unwrap();
    assert_eq!(pending.len(),1);
    assert_eq!(pending[0].trade_id,first.metrics.trade_id);
    assert_eq!(pending[0].review_status,"DRAFT");
    assert_eq!(pending[0].session.session_id,"s1");
    assert_eq!(pending[0].session.environment,"DEMO");

    // Finalizing one historical Review must not affect the other trade's
    // decision, fills, risk, metrics, or independent review history.
    save_trade_review(&mut conn,review(&first.metrics.trade_id,true,Some(false))).unwrap();
    assert!(list_cross_session_pending_reviews(&conn,250).unwrap().is_empty());
    assert_eq!(get_trade_detail(&conn,&second.metrics.trade_id).unwrap().metrics.realized_r,Some(-1.025));
    assert_eq!(db::integrity_check(&conn).unwrap(),"ok");
    assert_eq!(db::foreign_key_violation_count(&conn).unwrap(),0);
    let decisions:i64=conn.query_row(
      "SELECT COUNT(*) FROM candidate_decisions WHERE candidate_id='zone-1'",[],|r|r.get(0)
    ).unwrap();
    assert_eq!(decisions,2,"Original independent Decisions must remain immutable");
    let third=create_candidate_decision(&conn,attempt(&second.metrics.trade_id,"s1","zone-1")).unwrap();
    assert_ne!(third.decision_id,decision_b.decision_id);
    assert_eq!(third.reentry_from_trade_id.as_deref(),Some(second.metrics.trade_id.as_str()));
    assert_eq!(list_candidate_decisions(&conn,"zone-1").unwrap().len(),3);
    crate::reentry::verify_all(&conn).unwrap();
}

#[test]
fn gc_short_partial_exits_respect_real_contract_ticks_costs_and_original_risk() {
    let mut conn=Connection::open_in_memory().unwrap();
    conn.execute_batch("PRAGMA foreign_keys=ON;").unwrap();
    db::migrate(&conn).unwrap();
    ensure_default_workspace(&conn).unwrap();
    conn.execute_batch("
      INSERT INTO sessions(session_id,workspace_id,instrument_id,session_date,environment,opened_at,status,created_at,updated_at)
      VALUES ('gc-session','default-workspace','instrument-GC','2026-11-16','DEMO',
              '2026-11-16T08:00:00Z','ACTIVE','2026-11-16T08:00:00Z','2026-11-16T08:00:00Z');
    ").unwrap();
    // An intentionally unplanned decision must have its own explicit reason.
    let decision=create_candidate_decision(&conn,CreateCandidateDecisionInput{
      reentry_from_trade_id:None,
        evidence_ids:vec![],
        session_id:"gc-session".into(),candidate_id:None,
        decision_type:"TRADE".into(),intended_direction:Some("SHORT".into()),
        reason_code:None,reason_note:Some("Synthetic short".into()),
        decision_quality:None,decision_quality_note:None,
        plan_mismatch_reason:Some("Explicit DEMO-only unplanned attempt".into()),
    }).unwrap();
    let opened=create_trade_with_entry(&mut conn,CreateTradeExecutionInput{
        decision_id:decision.decision_id,entry_price:2350.0,
        stop_price:2352.0,quantity:2.0,order_type:None,
        planned_target_price:None,commission:Some(2.0),fees:Some(0.5),
    }).unwrap();
    assert_eq!(opened.metrics.initial_risk_dollars,Some(400.0));
    assert!(add_trade_fill(&mut conn,fill(&opened.metrics.trade_id,"EXIT",2348.05,1.0,2.5)).is_err(),
        "GC must reject prices not aligned to 0.10 ticks");
    let partial=add_trade_fill(&mut conn,fill(&opened.metrics.trade_id,"EXIT",2348.0,1.0,2.5)).unwrap();
    assert_eq!(partial.metrics.status,"PARTIALLY_CLOSED");
    assert_eq!(partial.metrics.gross_realized_pnl,Some(200.0));
    let closed=add_trade_fill(&mut conn,fill(&opened.metrics.trade_id,"EXIT",2346.0,1.0,2.5)).unwrap();
    assert_eq!(closed.metrics.status,"CLOSED");
    assert_eq!(closed.metrics.gross_realized_pnl,Some(600.0));
    assert_eq!(closed.metrics.net_realized_pnl,Some(592.5));
    assert_eq!(closed.metrics.realized_r,Some(592.5/400.0));
    assert_eq!(closed.fills.len(),3);
    let reviewed=save_trade_review(&mut conn,review(&opened.metrics.trade_id,true,Some(false))).unwrap();
    assert_eq!(reviewed.status,"COMPLETED");
    assert_eq!(reviewed.emotion_affected,Some(false));
    assert!(list_cross_session_pending_reviews(&conn,250).unwrap().is_empty());
    assert_eq!(db::integrity_check(&conn).unwrap(),"ok");
    assert_eq!(db::foreign_key_violation_count(&conn).unwrap(),0);
}
