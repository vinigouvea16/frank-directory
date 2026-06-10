-- Run this third, after functions.sql.
-- Enable RLS on all tables first.

alter table facilities             enable row level security;
alter table fti_scores             enable row level security;
alter table facility_views         enable row level security;
alter table facility_claims        enable row level security;
alter table founding_member_interest enable row level security;

-- ─────────────────────────────────────────
-- Public read: facilities + scores
-- ─────────────────────────────────────────
create policy "Public can read facilities"
  on facilities for select
  using (true);

create policy "Public can read fti_scores"
  on fti_scores for select
  using (true);

-- ─────────────────────────────────────────
-- Public insert: views, claims, founding interest
-- ─────────────────────────────────────────
create policy "Public can insert views"
  on facility_views for insert
  with check (true);

create policy "Public can insert claims"
  on facility_claims for insert
  with check (true);

create policy "Public can insert founding interest"
  on founding_member_interest for insert
  with check (true);

-- No public UPDATE or DELETE on any table.
-- All writes beyond inserts are via the service role key only.
