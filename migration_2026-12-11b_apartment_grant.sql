-- 2026-12-11 (b): keep the apartment number out of the public API — the lock.
-- Apply ONLY AFTER the frontend that names its property columns and creates
-- properties through get_or_create_property is live (part a applied first).
--
-- A column-level REVOKE does nothing while a table-level SELECT stands, so the
-- table grant is replaced by a grant on every column except `apartment`.
-- Direct INSERT is removed too: properties are created only through
-- get_or_create_property, which returns the id and nothing else.
-- When a column is added to `properties`, add it to the grant below if visitors
-- may read it.

REVOKE SELECT ON public.properties FROM PUBLIC, anon, authenticated;

GRANT SELECT (
  id,
  street,
  building_number,
  floor,
  city,
  neighborhood,
  overall_rating,
  maintenance_rating,
  communication_rating,
  value_rating,
  total_reviews,
  deposit_returned_count,
  contract_respected_count,
  maintenance_timely_count,
  created_at,
  updated_at,
  parking_available_count,
  nice_neighbors_count,
  nearby_amenities_count,
  building_key
) ON public.properties TO anon, authenticated;

REVOKE INSERT ON public.properties FROM PUBLIC, anon, authenticated;
