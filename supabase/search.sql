-- Run this in the Supabase SQL editor after functions.sql.
-- Requires PostGIS (already enabled in schema.sql).

-- Search by ZIP/radius with optional band filter.
-- When p_band is provided, returns top 50 of that band within the radius.
-- When p_band is null, returns top 50 overall sorted by FTI desc.
drop function if exists search_facilities(numeric, numeric, numeric, text);
create or replace function search_facilities(
  p_lat numeric,
  p_lng numeric,
  p_radius_miles numeric,
  p_band text default null
)
returns table (
  ccn                     text,
  facility_name           text,
  address                 text,
  city                    text,
  state                   text,
  zip                     text,
  phone                   text,
  ownership_type          text,
  number_of_certified_beds integer,
  number_of_residents     numeric,
  special_focus_status    text,
  abuse_icon              boolean,
  latitude                numeric,
  longitude               numeric,
  fti_score               numeric,
  fti_band                text,
  beta_fti_band           text,
  enforcement_flag        boolean,
  distance_miles          numeric
) as $$
begin
  return query
  select
    f.ccn,
    f.facility_name,
    f.address,
    f.city,
    f.state,
    f.zip,
    f.phone,
    f.ownership_type,
    f.number_of_certified_beds,
    f.number_of_residents,
    f.special_focus_status,
    f.abuse_icon,
    f.latitude,
    f.longitude,
    s.fti_score,
    s.fti_band,
    s.beta_fti_band,
    s.enforcement_flag,
    round(
      (ST_Distance(
        ST_MakePoint(f.longitude, f.latitude)::geography,
        ST_MakePoint(p_lng, p_lat)::geography
      ) / 1609.34)::numeric,
      1
    ) as distance_miles
  from facilities f
  join fti_scores s on f.ccn = s.ccn
  where ST_DWithin(
    ST_MakePoint(f.longitude, f.latitude)::geography,
    ST_MakePoint(p_lng, p_lat)::geography,
    p_radius_miles * 1609.34
  )
  and (p_band is null or s.beta_fti_band = p_band)
  order by s.fti_score desc, distance_miles asc
  limit 50;
end;
$$ language plpgsql;

-- Returns exact facility counts per band within a radius — no 50-result cap.
-- Used to populate filter tab counts accurately.
drop function if exists count_facilities_by_band(numeric, numeric, numeric);
create or replace function count_facilities_by_band(
  p_lat numeric,
  p_lng numeric,
  p_radius_miles numeric
)
returns table (
  band  text,
  count bigint
) as $$
begin
  return query
  select s.beta_fti_band as band, count(*) as count
  from facilities f
  join fti_scores s on f.ccn = s.ccn
  where ST_DWithin(
    ST_MakePoint(f.longitude, f.latitude)::geography,
    ST_MakePoint(p_lng, p_lat)::geography,
    p_radius_miles * 1609.34
  )
  and s.beta_fti_band is not null
  group by s.beta_fti_band;
end;
$$ language plpgsql;

-- Search by facility name (case-insensitive partial match).
-- Returns up to 50 facilities sorted by FTI score desc.
drop function if exists search_facilities_by_name(text);
create or replace function search_facilities_by_name(
  p_name text
)
returns table (
  ccn                     text,
  facility_name           text,
  address                 text,
  city                    text,
  state                   text,
  zip                     text,
  phone                   text,
  ownership_type          text,
  number_of_certified_beds integer,
  number_of_residents     numeric,
  special_focus_status    text,
  abuse_icon              boolean,
  latitude                numeric,
  longitude               numeric,
  fti_score               numeric,
  fti_band                text,
  beta_fti_band           text,
  enforcement_flag        boolean,
  distance_miles          numeric
) as $$
begin
  return query
  select
    f.ccn,
    f.facility_name,
    f.address,
    f.city,
    f.state,
    f.zip,
    f.phone,
    f.ownership_type,
    f.number_of_certified_beds,
    f.number_of_residents,
    f.special_focus_status,
    f.abuse_icon,
    f.latitude,
    f.longitude,
    s.fti_score,
    s.fti_band,
    s.beta_fti_band,
    s.enforcement_flag,
    null::numeric as distance_miles
  from facilities f
  join fti_scores s on f.ccn = s.ccn
  where f.facility_name ilike '%' || p_name || '%'
  order by s.fti_score desc
  limit 50;
end;
$$ language plpgsql;
