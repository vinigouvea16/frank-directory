-- Run this in the Supabase SQL editor after functions.sql.
-- Requires PostGIS (already enabled in schema.sql).

create or replace function search_facilities(
  p_lat numeric,
  p_lng numeric,
  p_radius_miles numeric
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
  order by s.fti_score desc, distance_miles asc
  limit 50;
end;
$$ language plpgsql;
