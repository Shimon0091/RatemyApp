-- 2026-12-11 (a): keep the apartment number out of the public API — additive part.
-- Apply BEFORE deploying the frontend that calls these functions. Safe for the
-- currently deployed frontend: nothing here removes access.
--
-- 1. get_or_create_property: the review form matches or creates the property row
--    by full address and receives only its id. Values are stored exactly as sent,
--    as the old direct upsert did, so existing rows keep matching.
-- 2. admin_property_apartments: the moderation screen still sees the apartment
--    number; the function checks the admin role itself (same check as the
--    review policies) and returns no rows for anyone else.
-- 3. buildings_summary counts distinct (floor, apartment) per building. Once anon
--    loses SELECT on properties.apartment (part b), a security_invoker view could
--    no longer read that column. The view reads only `properties`, which is
--    readable by everyone under RLS (policy USING true), so owner rights expose
--    nothing new: the view's own column list has no apartment.

CREATE OR REPLACE FUNCTION public.get_or_create_property(
  p_street text,
  p_building_number text,
  p_floor text,
  p_apartment text,
  p_city text
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_id uuid;
  v_street text := coalesce(p_street, '');
  v_building text := coalesce(p_building_number, '');
  v_floor text := coalesce(p_floor, '');
  v_apartment text := coalesce(p_apartment, '');
  v_city text := coalesce(p_city, '');
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'sign in required' USING ERRCODE = '42501';
  END IF;
  IF btrim(v_street) = '' OR btrim(v_building) = '' OR btrim(v_city) = '' THEN
    RAISE EXCEPTION 'street, building number and city are required' USING ERRCODE = '22023';
  END IF;
  IF length(v_street) > 200 OR length(v_building) > 20 OR length(v_floor) > 20
     OR length(v_apartment) > 20 OR length(v_city) > 100 THEN
    RAISE EXCEPTION 'address field too long' USING ERRCODE = '22001';
  END IF;

  INSERT INTO public.properties (street, building_number, floor, apartment, city)
  VALUES (v_street, v_building, v_floor, v_apartment, v_city)
  ON CONFLICT (street, building_number, floor, apartment, city) DO NOTHING
  RETURNING id INTO v_id;

  IF v_id IS NULL THEN
    SELECT id INTO v_id
    FROM public.properties
    WHERE street = v_street AND building_number = v_building AND floor = v_floor
      AND apartment = v_apartment AND city = v_city;
  END IF;

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.get_or_create_property(text, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_or_create_property(text, text, text, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_property_apartments(p_ids uuid[])
RETURNS TABLE (id uuid, apartment text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT p.id, p.apartment
  FROM public.properties p
  WHERE p.id = ANY (p_ids)
    AND EXISTS (
      SELECT 1 FROM public.user_profiles up
      WHERE up.id = auth.uid() AND up.role = 'admin'
    );
$$;

REVOKE ALL ON FUNCTION public.admin_property_apartments(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_property_apartments(uuid[]) TO authenticated;

ALTER VIEW public.buildings_summary SET (security_invoker = off);
