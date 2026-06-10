# frank. — Phase 2: Directory MVP
## Project Scope & Technical Specification

---

## Overview

frank. is a nursing home credentialing and directory platform for the U.S. senior care market. Phase 2 builds the public-facing directory powered by the Frank Trust Index (FTI) — a proprietary scoring system that rates all 14,703 Medicare/Medicaid-certified nursing facilities using publicly available CMS government data.

**Goal:** Put FTI scores in front of families, discharge planners, and facilities themselves. No memberships, no paywalls — just the data, publicly accessible.

**Launch scope:** California facilities only (~1,161 facilities) as a quality validation gate before national rollout.

---

## Stack

- **Framework:** Next.js 14 (App Router)
- **Hosting:** Vercel
- **Database:** Supabase (PostgreSQL + PostGIS)
- **Auth:** Supabase anon key (public read-only, no login required for search)
- **Styling:** Tailwind CSS + shadcn/ui
- **Language:** TypeScript throughout

---

## Repository Structure

```
frank-directory/
├── app/
│   ├── page.tsx                    # Homepage — search entry point
│   ├── facility/
│   │   └── [ccn]/
│   │       └── page.tsx            # Individual facility page
│   ├── search/
│   │   └── page.tsx                # Search results page
│   ├── how-we-score/
│   │   └── page.tsx                # FTI methodology explainer
│   ├── claim/
│   │   └── page.tsx                # Facility claim flow
│   └── api/
│       ├── search/
│       │   └── route.ts            # Facility search endpoint
│       ├── facility/
│       │   └── [ccn]/
│       │       └── route.ts        # Individual facility data
│       └── claim/
│           └── route.ts            # Claim profile submission
├── components/
│   ├── search/
│   │   ├── SearchBar.tsx           # ZIP code + radius input
│   │   ├── SearchResults.tsx       # Facility list with scores
│   │   └── RadiusSelector.tsx      # 1 / 5 / 20 mile selector
│   ├── facility/
│   │   ├── FacilityCard.tsx        # Card in search results
│   │   ├── FacilityHeader.tsx      # Name, location, overall score
│   │   ├── FTIScoreBreakdown.tsx   # 6 factors with sub-scores
│   │   ├── FTIBadge.tsx            # Score band badge (Gold, Silver etc)
│   │   ├── RedFlags.tsx            # Enforcement flags display
│   │   ├── ViewCounter.tsx         # Profile view count display
│   │   └── ClaimBanner.tsx         # "Is this your facility?" CTA
│   ├── shared/
│   │   ├── Navigation.tsx
│   │   └── Footer.tsx
│   └── founding/
│       └── FoundingMemberCTA.tsx   # Founding member interest form
├── lib/
│   ├── supabase.ts                 # Supabase client (anon + service)
│   ├── geo.ts                      # ZIP code radius search helpers
│   └── fti.ts                      # FTI score helpers and band logic
├── types/
│   └── facility.ts                 # TypeScript types for facility data
└── supabase/
    ├── schema.sql                  # Full database schema
    ├── rls.sql                     # Row level security policies
    ├── functions.sql               # calculate_fti() + recalculate_all_fti()
    └── seed/
        └── import_csv.ts           # CSV import script
```

---

## Database Schema

### Table: `facilities`

Stores all CMS facility data. Primary key is `ccn` (CMS Certification Number).

```sql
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
  number_of_residents     integer,
  cms_overall_rating      integer,         -- 1-5 stars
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
```

### Table: `fti_scores`

Computed FTI scores per facility, refreshed monthly.

```sql
create table fti_scores (
  ccn                   text primary key references facilities(ccn),
  f1_tenure             numeric,    -- Sector Tenure & Track Record (max 20)
  f2_regulatory         numeric,    -- Regulatory Standing (max 25) CRITICAL
  f3_references         numeric,    -- Quality Measure Proxy (max 20, provisional)
  f4_financial          numeric,    -- Financial Transparency Proxy (max 15, provisional)
  f5_staffing           numeric,    -- Staffing Quality & Consistency (max 10)
  f6_flags              numeric,    -- Special Flags (max 10)
  fti_score             numeric,    -- Composite 0-100
  fti_band              text,       -- 'Platinum' | 'Gold' | 'Silver' | 'Needs Attention'
  enforcement_flag      boolean default false,  -- Auto-decline trigger
  f3_provisional        boolean default true,
  f4_provisional        boolean default true,
  calculated_at         timestamptz default now(),
  cms_data_date         date
);
```

### Table: `facility_views`

Tracks profile views for the view counter feature.

```sql
create table facility_views (
  id          uuid default gen_random_uuid() primary key,
  ccn         text references facilities(ccn),
  viewed_at   timestamptz default now(),
  zip_origin  text    -- ZIP code of the viewer when available
);
```

### Table: `facility_claims`

Stores claim requests from facility operators.

```sql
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
```

### Table: `founding_member_interest`

Pipeline for founding member CTA.

```sql
create table founding_member_interest (
  id              uuid default gen_random_uuid() primary key,
  name            text not null,
  email           text not null,
  facility_name   text,
  role            text,  -- 'facility_owner' | 'administrator' | 'vendor' | 'other'
  submitted_at    timestamptz default now()
);
```

---

## FTI Scoring Engine

### Score Bands

| Score | Band |
|---|---|
| 85–100 | Platinum |
| 70–84 | Gold |
| 55–69 | Silver |
| Below 55 | Needs Attention |

### Factor Weights

| Factor | Max Points | Notes |
|---|---|---|
| F1 — Sector Tenure & Track Record | 20 | Years operating, rating trend, ownership changes |
| F2 — Regulatory Standing | 25 | CRITICAL — inspections, fines, OIG, SAM.gov |
| F3 — Quality Measure Proxy | 20 | Provisional in baseline |
| F4 — Financial Transparency Proxy | 15 | Provisional in baseline |
| F5 — Staffing Quality & Consistency | 10 | RN hours, aide hours, turnover |
| F6 — Special Flags | 10 | CMS Special Focus, abuse icon |

### Automatic Declines

A facility receives FTI score of 0 and enforcement_flag = true if:
- Active OIG LEIE exclusion on any owner or entity
- Active CMS payment suspension

### PostgreSQL Scoring Function

```sql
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

  -- Enforcement override
  if v_enforcement then
    v_f1 := 0; v_f2 := 0; v_f3 := 0; v_f4 := 0; v_f5 := 0; v_f6 := 0;
  end if;

  v_total := v_f1 + v_f2 + v_f3 + v_f4 + v_f5 + v_f6;

  -- Band assignment
  v_band := case
    when v_enforcement then 'Needs Attention'
    when v_total >= 85 then 'Platinum'
    when v_total >= 70 then 'Gold'
    when v_total >= 55 then 'Silver'
    else 'Needs Attention'
  end;

  insert into fti_scores (ccn, f1_tenure, f2_regulatory, f3_references, f4_financial, f5_staffing, f6_flags, fti_score, fti_band, enforcement_flag, calculated_at)
  values (p_ccn, v_f1, v_f2, v_f3, v_f4, v_f5, v_f6, v_total, v_band, v_enforcement, now())
  on conflict (ccn) do update set
    f1_tenure = excluded.f1_tenure,
    f2_regulatory = excluded.f2_regulatory,
    f3_references = excluded.f3_references,
    f4_financial = excluded.f4_financial,
    f5_staffing = excluded.f5_staffing,
    f6_flags = excluded.f6_flags,
    fti_score = excluded.fti_score,
    fti_band = excluded.fti_band,
    enforcement_flag = excluded.enforcement_flag,
    calculated_at = now();
end;
$$ language plpgsql;

-- Batch recalculation
create or replace function recalculate_all_fti()
returns void as $$
declare r record;
begin
  for r in select ccn from facilities loop
    perform calculate_fti(r.ccn);
  end loop;
end;
$$ language plpgsql;
```

---

## Geographic Search

CMS data includes `latitude` and `longitude` for all facilities. PostGIS is enabled on Supabase.

Search query by ZIP code + radius:

```sql
-- Enable PostGIS
create extension if not exists postgis;

-- Search facilities within radius
select
  f.*,
  s.fti_score,
  s.fti_band,
  ST_Distance(
    ST_MakePoint(f.longitude, f.latitude)::geography,
    ST_MakePoint($1, $2)::geography
  ) / 1609.34 as distance_miles
from facilities f
join fti_scores s on f.ccn = s.ccn
where ST_DWithin(
  ST_MakePoint(f.longitude, f.latitude)::geography,
  ST_MakePoint($1, $2)::geography,
  $3 * 1609.34  -- radius in meters (miles * 1609.34)
)
and f.state = 'CA'  -- California only for Phase 2
order by s.fti_score desc, distance_miles asc
limit 50;
```

Radius options: `1`, `5`, `20` miles. User enters ZIP code → frontend resolves to lat/lng using a public ZIP code dataset.

---

## Key Features

### 1. Search & Directory
- ZIP code input + radius selector (1, 5, 20 miles)
- Results sorted by FTI score descending
- Each result shows: facility name, city, overall FTI score, band badge, distance
- Filter by band (Platinum, Gold, Silver, Needs Attention)

### 2. Individual Facility Page (`/facility/[ccn]`)
- Full facility header: name, address, phone, ownership
- FTI composite score + band badge
- Sub-score breakdown for all 6 factors
- Enforcement flags displayed prominently if active
- View counter: "X families viewed this profile this month"
- Care Navigator CTA: link to purchase on whatsfrank.com
- Claim banner: "Is this your facility? Claim your profile."

### 3. View Counter
- Every facility page visit logs to `facility_views` table
- Displays monthly view count on each facility page
- Captures viewer ZIP code when available (from search context)
- No PII collected — anonymous counting only

### 4. Claim Flow (`/claim`)
- Banner on every facility page: "Is this your facility?"
- Simple form: contact name, email, title, phone, message
- Saves to `facility_claims` table
- Sends notification email to Ron via Resend
- No authentication required — Ron reviews manually

### 5. Founding Member CTA
- Visible on homepage and facility pages
- "50 founding member slots available at $199/mo locked forever"
- Simple interest form saves to `founding_member_interest` table
- Sends notification to Ron via Resend

### 6. How We Score (`/how-we-score`)
- Explains FTI methodology in plain language
- Based on `frank_fti_complete.html` reference provided
- Static page, no database queries

### 7. Legal Disclaimer
- Footer on every page: all data sourced from publicly available CMS datasets
- Individual facility pages: data attribution note
- Exact legal copy to be provided by Ron's attorney before go-live

---

## RLS Policies

```sql
-- Public read access for facilities
create policy "Public can read facilities"
on facilities for select
using (true);

-- Public read access for FTI scores
create policy "Public can read fti_scores"
on fti_scores for select
using (true);

-- Public can insert facility views (anonymous tracking)
create policy "Public can insert views"
on facility_views for insert
with check (true);

-- Public can insert claims
create policy "Public can insert claims"
on facility_claims for insert
with check (true);

-- Public can insert founding member interest
create policy "Public can insert founding interest"
on founding_member_interest for insert
with check (true);

-- No public updates or deletes on any table
-- All writes beyond inserts via service role key only
```

---

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_GA_MEASUREMENT_ID=
RESEND_API_KEY=
RESEND_FROM_EMAIL=hello@whatsfrank.com
RESEND_NOTIFY_EMAIL=hello@whatsfrank.com
```

---

## Data Import

CSV provided by Ron contains pre-scored California facilities (~1,161 rows). Import script at `supabase/seed/import_csv.ts`.

**Important:** The scoring algorithm above must produce results consistent with the pre-scored CSV. After import, run QA spot-check on 20 facilities comparing CSV scores to `calculate_fti()` output.

---

## Monthly Refresh Pipeline (post-launch)

1. Download new CSV from `im h`
2. Import into `facilities_staging` table
3. `UPSERT` into `facilities` on conflict `(ccn) DO UPDATE`
4. Run `select recalculate_all_fti()`
5. Drop staging table

Provisional flags (`f3_provisional`, `f4_provisional`) are preserved across refreshes — only the credentialing team can clear them.

---

## QA Checklist (pre-launch)

- [ ] Spot-check 20 facilities: compare CSV FTI scores to `calculate_fti()` output
- [ ] Verify enforcement_flag triggers correctly on known penalized facilities
- [ ] Test geographic search at 1, 5, 20 mile radius from multiple California ZIP codes
- [ ] Confirm view counter increments on page load
- [ ] Confirm claim form saves to Supabase and triggers Resend notification
- [ ] Confirm founding member form saves and triggers notification
- [ ] Verify RLS — no public INSERT/UPDATE/DELETE on facilities or fti_scores
- [ ] Mobile responsiveness on all pages
- [ ] Legal disclaimer visible on all facility pages

---

## Out of Scope (Phase 3+)

The following are explicitly NOT part of Phase 2:

- Facility login or authentication
- Verified Badge (Tier 1) payment flow
- Frank. Credential (Tier 2) application process
- B2B portal or facility dashboard
- Vendor integration
- Discharge planner subscriptions
- Monitoring alerts
- frankAI assistant
- OIG LEIE or PACER integrations
- National rollout (California only for Phase 2)

---

## Possible Future Additions (not committed)

- **"What frank. thinks" Q&A library** — admin interface for Ron to publish Q&A content. Supabase table already structured to support this when ready.
- **Automated Claude API responses** — family submits question, Claude generates response using frank. context as system prompt. Ron reviews before publishing.
- **Discharge planner Pro** — professional search tool with comparison exports and alerts ($79/mo).
- **Monitoring alerts** — Supabase trigger emails facility when FTI score changes after CMS refresh ($99/mo).

---

## Reference Files Provided

- `frank_comparison_app.html` — search and comparison UI reference ✅
- `frank_facility_page.html` — individual facility page reference ✅
- `frank_fti_complete.html` — How We Score page reference ✅
- `frank_fti_b2b_portal.html` — B2B portal reference (Phase 3) ✅
- `frank_dev_spec_FTI_Supabase.docx` — FTI scoring specification v1.0 ✅
- `frank_FIT_CA_facilities.csv` — California facilities with pre-scored FTI ✅
