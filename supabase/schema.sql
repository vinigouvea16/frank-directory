-- Run this first in the Supabase SQL editor.
-- Enable PostGIS for geographic search.
create extension if not exists postgis;

-- ─────────────────────────────────────────
-- facilities
-- ─────────────────────────────────────────
create table facilities (
  ccn                     text primary key,
  facility_name           text not null,
  address                 text,
  city                    text,
  state                   text,
  zip                     text,
  phone                   text,
  county                  text,
  ownership_type          text,
  ownership_type_detail   text,
  number_of_certified_beds integer,
  number_of_residents     numeric,
  cms_overall_rating      integer,
  cms_health_rating       integer,
  cms_staffing_rating     integer,
  cms_qm_rating           integer,
  rn_hours_per_resident   numeric,
  total_nurse_hours       numeric,
  aide_hours_per_resident numeric,
  reported_staffing_hours numeric,
  expected_staffing_hours numeric,
  adjusted_nurse_hours    numeric,
  total_penalty_count     integer default 0,
  total_fines_amount      numeric default 0,
  payment_denials         integer default 0,
  special_focus_status    text,
  abuse_icon              boolean default false,
  ownership_changes       integer default 0,
  chain_name              text,
  years_in_operation      integer,
  staff_turnover_rate     numeric,    -- Total nursing staff turnover (%)
  rn_turnover_rate        numeric,    -- Registered Nurse turnover (%)
  most_recent_survey_date date,       -- Date of most recent standard health survey
  recent_deficiency_count integer,    -- Total deficiencies from most recent survey cycle
  infection_citation_count integer,   -- Citations from infection control inspections
  latitude                numeric,
  longitude               numeric,
  last_cms_update         date,
  created_at              timestamptz default now(),
  updated_at              timestamptz default now()
);

-- ─────────────────────────────────────────
-- fti_scores
-- ─────────────────────────────────────────
create table fti_scores (
  ccn               text primary key references facilities(ccn),
  f1_tenure         numeric,
  f2_regulatory     numeric,
  f3_references     numeric,
  f4_financial      numeric,
  f5_staffing       numeric,
  f6_flags          numeric,
  fti_score         numeric,
  fti_band          text,       -- 'Platinum' | 'Gold' | 'Silver' | 'Needs Attention'
  enforcement_flag  boolean default false,
  f3_provisional    boolean default true,
  f4_provisional    boolean default true,
  calculated_at     timestamptz default now(),
  cms_data_date     date
);

-- ─────────────────────────────────────────
-- facility_views
-- ─────────────────────────────────────────
create table facility_views (
  id          uuid default gen_random_uuid() primary key,
  ccn         text references facilities(ccn),
  ip_hash     text not null,   -- hashed IP — never store raw IPs
  viewed_date date not null,   -- calendar day, used for IP+day deduplication
  viewed_at   timestamptz default now(),
  zip_origin  text
);

-- One view per IP per facility per day
create unique index facility_views_dedup
  on facility_views (ccn, ip_hash, viewed_date);

-- ─────────────────────────────────────────
-- facility_claims
-- ─────────────────────────────────────────
create table facility_claims (
  id              uuid default gen_random_uuid() primary key,
  ccn             text references facilities(ccn),
  contact_name    text not null,
  contact_email   text not null,
  contact_title   text,
  phone           text,
  message         text,
  status          text default 'pending',  -- 'pending' | 'approved' | 'rejected'
  submitted_at    timestamptz default now()
);

-- ─────────────────────────────────────────
-- facility_inspections (Phase 3 — inspection narrative layer)
-- Schema placeholder. Population via CMS Form 2567 ingestion pipeline
-- and LLM summarization is deferred to Phase 3.
-- ─────────────────────────────────────────
create table facility_inspections (
  id                 uuid primary key default gen_random_uuid(),
  ccn                text not null references facilities(ccn),
  survey_date        date,
  deficiency_count   integer,
  scope_severity     text,         -- CMS scope/severity grid value (A–L)
  narrative_raw      text,         -- raw Form 2567 text
  narrative_summary  text,         -- LLM-generated plain-language summary (Phase 3)
  narrative_flags    jsonb,        -- structured flags: abuse, neglect, falls, staffing (Phase 3)
  processed_at       timestamptz,
  created_at         timestamptz default now()
);

create index facility_inspections_ccn_idx on facility_inspections (ccn);
create index facility_inspections_survey_date_idx on facility_inspections (survey_date desc);

-- ─────────────────────────────────────────
-- facility_fti_history
-- Snapshot of fti_scores taken before each monthly recalculation.
-- Powers the monthly change report sent to Ron.
-- ─────────────────────────────────────────
create table facility_fti_history (
  ccn               text not null references facilities(ccn),
  fti_score         numeric,
  fti_band          text,
  f1_tenure         numeric,
  f2_regulatory     numeric,
  f3_references     numeric,
  f4_financial      numeric,
  f5_staffing       numeric,
  f6_flags          numeric,
  enforcement_flag  boolean,
  recorded_at       date not null default current_date,
  primary key (ccn, recorded_at)
);

create index facility_fti_history_date_idx on facility_fti_history (recorded_at desc);

-- ─────────────────────────────────────────
-- founding_member_interest
-- ─────────────────────────────────────────
create table founding_member_interest (
  id            uuid default gen_random_uuid() primary key,
  name          text not null,
  email         text not null,
  facility_name text,
  role          text,  -- 'facility_owner' | 'administrator' | 'vendor' | 'other'
  submitted_at  timestamptz default now()
);
