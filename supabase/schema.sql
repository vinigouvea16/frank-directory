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
