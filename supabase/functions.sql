-- Run this second, after schema.sql.

-- Beta column: stores display band using the temporary beta Platinum threshold (81+).
-- fti_band uses the official threshold (90+). Drop beta_fti_band when official thresholds go live.
alter table fti_scores add column if not exists beta_fti_band text;

create or replace function calculate_fti(p_ccn text)
returns void as $$
declare
  f record;
  v_f1 numeric := 0;
  v_f2 numeric := 0;
  v_f3 numeric := 0;
  v_f4 numeric := 7;   -- provisional: requires HCRIS data (Phase 3)
  v_f5 numeric := 0;
  v_f6 numeric := 10;  -- always full credit for non-credentialed facilities
  v_enforcement boolean := false;
  v_total numeric := 0;
  v_band text;
  v_beta_band text;
begin
  select * into f from facilities where ccn = p_ccn;
  if not found then return; end if;

  -- F1: Sector Tenure & Track Record (max 20)
  v_f1 := case
    when coalesce(f.years_in_operation, 0) >= 15 then 18
    when coalesce(f.years_in_operation, 0) >= 10 then 14
    when coalesce(f.years_in_operation, 0) >= 5  then 10
    else 3
  end;
  if coalesce(f.cms_overall_rating, 0) >= 4 then v_f1 := v_f1 + 2; end if;
  v_f1 := greatest(0, least(20, v_f1));

  -- F2: Regulatory Standing (max 25) — CRITICAL
  -- Auto decline: SFF (Special Focus Facility) designation.
  -- payment_denials is kept as a visible data field on the facility page but does not affect scoring.
  if f.special_focus_status is not null then v_enforcement := true; end if;

  v_f2 := case
    when coalesce(f.total_penalty_count, 0) = 0 and coalesce(f.total_fines_amount, 0) = 0 then 23
    when coalesce(f.total_penalty_count, 0) <= 3 then 18
    when coalesce(f.total_penalty_count, 0) <= 6 then 13
    else 7
  end;
  if coalesce(f.total_fines_amount, 0) > 100000 then v_f2 := v_f2 - 4; end if;
  v_f2 := greatest(0, least(25, v_f2));

  -- F3: Human-Verified References (max 20) — provisional proxy from CMS data
  -- Full scoring requires 8+ reference interviews (credentialing process).
  -- Baseline proxy uses QM star rating as public sentiment signal.
  v_f3 := case
    when coalesce(f.cms_qm_rating, 0) >= 4 then 13
    when coalesce(f.cms_qm_rating, 0) = 3  then 10
    when coalesce(f.cms_qm_rating, 0) = 2  then 7
    else 5
  end;
  -- Downgrade if recent deficiencies suggest care quality issues
  if coalesce(f.recent_deficiency_count, 0) > 10 then v_f3 := v_f3 - 2; end if;
  v_f3 := greatest(0, least(20, v_f3));

  -- F5: Engagement Recency (max 10)
  -- Measures how current the facility's CMS activity is (survey recency, active cert, PBJ).
  v_f5 := case
    when f.most_recent_survey_date >= current_date - interval '15 months' then 9
    when f.most_recent_survey_date >= current_date - interval '24 months' then 6
    when f.most_recent_survey_date >= current_date - interval '36 months' then 3
    else 1
  end;
  v_f5 := greatest(0, least(10, v_f5));

  -- Enforcement override — auto decline, no score assigned
  if v_enforcement then
    v_f1 := 0; v_f2 := 0; v_f3 := 0; v_f4 := 0; v_f5 := 0; v_f6 := 0;
  end if;

  v_total := v_f1 + v_f2 + v_f3 + v_f4 + v_f5 + v_f6;

  -- Official band: real thresholds confirmed by Ron (Board-approved, not yet public)
  v_band := case
    when v_enforcement then 'Needs Attention'
    when v_total >= 90  then 'Platinum'
    when v_total >= 75  then 'Gold'
    when v_total >= 55  then 'Silver'
    else 'Needs Attention'
  end;

  -- Beta band: temporary lower Platinum threshold so Ron has facilities to show during beta.
  -- Remove this column and use fti_band once HCRIS data (F4) is imported and formula is final.
  v_beta_band := case
    when v_enforcement then 'Needs Attention'
    when v_total >= 81  then 'Platinum'
    when v_total >= 75  then 'Gold'
    when v_total >= 55  then 'Silver'
    else 'Needs Attention'
  end;

  insert into fti_scores (
    ccn, f1_tenure, f2_regulatory, f3_references, f4_financial,
    f5_staffing, f6_flags, fti_score, fti_band, beta_fti_band, enforcement_flag, calculated_at
  )
  values (
    p_ccn, v_f1, v_f2, v_f3, v_f4, v_f5, v_f6,
    v_total, v_band, v_beta_band, v_enforcement, now()
  )
  on conflict (ccn) do update set
    f1_tenure      = excluded.f1_tenure,
    f2_regulatory  = excluded.f2_regulatory,
    f3_references  = excluded.f3_references,
    f4_financial   = excluded.f4_financial,
    f5_staffing    = excluded.f5_staffing,
    f6_flags       = excluded.f6_flags,
    fti_score      = excluded.fti_score,
    fti_band       = excluded.fti_band,
    beta_fti_band  = excluded.beta_fti_band,
    enforcement_flag = excluded.enforcement_flag,
    calculated_at  = now();
end;
$$ language plpgsql;

-- Batch recalculation — run after every CMS data refresh.
-- Snapshots current scores to history before recalculating so changes can be compared.
create or replace function recalculate_all_fti()
returns void as $$
declare r record;
begin
  -- Snapshot current scores before overwriting
  insert into facility_fti_history (
    ccn, fti_score, fti_band,
    f1_tenure, f2_regulatory, f3_references, f4_financial,
    f5_staffing, f6_flags, enforcement_flag, recorded_at
  )
  select
    ccn, fti_score, fti_band,
    f1_tenure, f2_regulatory, f3_references, f4_financial,
    f5_staffing, f6_flags, enforcement_flag, current_date
  from fti_scores
  on conflict (ccn, recorded_at) do nothing;

  -- Recalculate all facilities
  for r in select ccn from facilities loop
    perform calculate_fti(r.ccn);
  end loop;
end;
$$ language plpgsql;

-- Returns facilities with significant score changes between the two most recent snapshots.
-- Used by the monthly report endpoint to populate the email to Ron.
create or replace function get_fti_changes(p_min_delta numeric default 5)
returns table (
  ccn           text,
  facility_name text,
  city          text,
  prev_score    numeric,
  new_score     numeric,
  delta         numeric,
  prev_band     text,
  new_band      text,
  band_changed  boolean
) as $$
begin
  return query
  with ranked as (
    select
      h.ccn,
      h.fti_score,
      h.fti_band,
      h.recorded_at,
      row_number() over (partition by h.ccn order by h.recorded_at desc) as rn
    from facility_fti_history h
  ),
  prev as (select r.ccn, r.fti_score, r.fti_band from ranked r where r.rn = 1),
  curr as (select s.ccn, s.fti_score, s.fti_band from fti_scores s)
  select
    curr.ccn,
    f.facility_name,
    f.city,
    prev.fti_score                          as prev_score,
    curr.fti_score                          as new_score,
    round(curr.fti_score - prev.fti_score, 1) as delta,
    prev.fti_band                           as prev_band,
    curr.fti_band                           as new_band,
    prev.fti_band <> curr.fti_band          as band_changed
  from curr
  join prev on curr.ccn = prev.ccn
  join facilities f on curr.ccn = f.ccn
  where abs(curr.fti_score - prev.fti_score) >= p_min_delta
     or prev.fti_band <> curr.fti_band
  order by abs(curr.fti_score - prev.fti_score) desc;
end;
$$ language plpgsql;
