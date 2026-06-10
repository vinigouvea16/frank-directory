-- Run this second, after schema.sql.

create or replace function calculate_fti(p_ccn text)
returns void as $$
declare
  f record;
  v_f1 numeric := 0;
  v_f2 numeric := 0;
  v_f3 numeric := 10;  -- provisional baseline
  v_f4 numeric := 7;   -- provisional baseline
  v_f5 numeric := 0;
  v_f6 numeric := 0;
  v_enforcement boolean := false;
  v_total numeric := 0;
  v_band text;
begin
  select * into f from facilities where ccn = p_ccn;
  if not found then return; end if;

  -- F1: Sector Tenure & Track Record (max 20)
  v_f1 := least(20, coalesce(f.years_in_operation, 0) * 0.8);
  if f.ownership_changes > 2 then v_f1 := v_f1 - 5; end if;
  if f.cms_overall_rating >= 4 then v_f1 := v_f1 + 4; end if;
  v_f1 := greatest(0, least(20, v_f1));

  -- F2: Regulatory Standing (max 25) — CRITICAL
  v_f2 := 25;
  if f.total_penalty_count > 0 then
    v_f2 := v_f2 - least(10, f.total_penalty_count * 2);
  end if;
  if f.total_fines_amount > 100000 then v_f2 := v_f2 - 5; end if;
  if f.payment_denials > 0 then v_enforcement := true; end if;
  if f.special_focus_status is not null then v_f2 := v_f2 - 8; end if;
  v_f2 := greatest(0, least(25, v_f2));

  -- F5: Staffing Quality (max 10)
  if f.rn_hours_per_resident >= 0.8 then v_f5 := 10;
  elsif f.rn_hours_per_resident >= 0.5 then v_f5 := 6;
  else v_f5 := 2; end if;

  -- F6: Special Flags (max 10)
  v_f6 := 10;
  if f.abuse_icon then v_f6 := 0; end if;
  if f.special_focus_status is not null then v_f6 := v_f6 - 5; end if;
  v_f6 := greatest(0, v_f6);

  -- Enforcement override — sets all factors to 0
  if v_enforcement then
    v_f1 := 0; v_f2 := 0; v_f3 := 0; v_f4 := 0; v_f5 := 0; v_f6 := 0;
  end if;

  v_total := v_f1 + v_f2 + v_f3 + v_f4 + v_f5 + v_f6;

  -- Band thresholds are provisional — Bronze lower bound pending Board confirmation.
  v_band := case
    when v_enforcement then 'Needs Attention'
    when v_total >= 85  then 'Platinum'
    when v_total >= 70  then 'Gold'
    when v_total >= 55  then 'Silver'
    when v_total >= 45  then 'Bronze'
    else 'Needs Attention'
  end;

  insert into fti_scores (
    ccn, f1_tenure, f2_regulatory, f3_references, f4_financial,
    f5_staffing, f6_flags, fti_score, fti_band, enforcement_flag, calculated_at
  )
  values (
    p_ccn, v_f1, v_f2, v_f3, v_f4, v_f5, v_f6,
    v_total, v_band, v_enforcement, now()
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
    enforcement_flag = excluded.enforcement_flag,
    calculated_at  = now();
end;
$$ language plpgsql;

-- Batch recalculation — run after every CMS data refresh
create or replace function recalculate_all_fti()
returns void as $$
declare r record;
begin
  for r in select ccn from facilities loop
    perform calculate_fti(r.ccn);
  end loop;
end;
$$ language plpgsql;
