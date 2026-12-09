-- Diragon, database batch B. APPLIED to the live database on 2026-12-09 with the owner's yes; checks passed before commit.
-- Runs in one transaction through sql-tx.mjs (dry = rollback, commit = commit).
-- Requires the site build that selects named review columns (branch fix/admin-hang-and-domain) to be live first.
--
-- 1. Ratings stay correct when a review is deleted, moved, or its sub-ratings change (finding F04).
-- 2. Helpful / not-helpful / report counters are kept by the database (F06; the browser could never write them).
-- 3. Server-managed review fields cannot be set from the browser (F14).
-- 4. Anonymous visitors can no longer read reviews.user_id or monthly_rent; broad unused grants removed (L1-L3).
-- 5. One report per user per review.

-- 1 ------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.recompute_property_ratings(target uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF target IS NULL THEN
    RETURN;
  END IF;
  -- Lock first (own statement) so a concurrent writer recomputes from a fresh snapshot.
  -- NO KEY UPDATE, not UPDATE: the foreign-key check of the triggering insert holds KEY SHARE on
  -- this row in each concurrent transaction, and FOR UPDATE would conflict with it (deadlock).
  PERFORM 1 FROM properties WHERE id = target FOR NO KEY UPDATE;

  UPDATE properties
  SET
    overall_rating = (
      SELECT ROUND(AVG(overall_rating)::numeric, 1)
      FROM reviews WHERE property_id = target AND status = 'approved'
    ),
    maintenance_rating = (
      SELECT ROUND(AVG(maintenance_rating)::numeric, 1)
      FROM reviews WHERE property_id = target AND status = 'approved' AND maintenance_rating IS NOT NULL
    ),
    communication_rating = (
      SELECT ROUND(AVG(communication_rating)::numeric, 1)
      FROM reviews WHERE property_id = target AND status = 'approved' AND communication_rating IS NOT NULL
    ),
    value_rating = (
      SELECT ROUND(AVG(value_rating)::numeric, 1)
      FROM reviews WHERE property_id = target AND status = 'approved' AND value_rating IS NOT NULL
    ),
    total_reviews = (
      SELECT COUNT(*) FROM reviews WHERE property_id = target AND status = 'approved'
    ),
    deposit_returned_count = (
      SELECT COUNT(*) FROM reviews
      WHERE property_id = target AND status = 'approved' AND tags->>'depositReturned' = 'true'
    ),
    contract_respected_count = (
      SELECT COUNT(*) FROM reviews
      WHERE property_id = target AND status = 'approved' AND tags->>'contractRespected' = 'true'
    ),
    maintenance_timely_count = (
      SELECT COUNT(*) FROM reviews
      WHERE property_id = target AND status = 'approved' AND tags->>'maintenanceTimely' = 'true'
    ),
    parking_available_count = (
      SELECT COUNT(*) FROM reviews
      WHERE property_id = target AND status = 'approved' AND tags->>'parkingAvailable' = 'true'
    ),
    nice_neighbors_count = (
      SELECT COUNT(*) FROM reviews
      WHERE property_id = target AND status = 'approved' AND tags->>'niceNeighbors' = 'true'
    ),
    nearby_amenities_count = (
      SELECT COUNT(*) FROM reviews
      WHERE property_id = target AND status = 'approved' AND tags->>'nearbyAmenities' = 'true'
    ),
    updated_at = NOW()
  WHERE id = target;
END;
$function$;

CREATE OR REPLACE FUNCTION public.update_property_ratings()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    PERFORM recompute_property_ratings(OLD.property_id);
  END IF;
  IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND NEW.property_id IS DISTINCT FROM OLD.property_id) THEN
    PERFORM recompute_property_ratings(NEW.property_id);
  END IF;
  RETURN NULL; -- AFTER trigger: return value ignored
END;
$function$;

DROP TRIGGER update_property_ratings_trigger ON public.reviews;
CREATE TRIGGER update_property_ratings_trigger
  AFTER INSERT OR DELETE
     OR UPDATE OF status, overall_rating, maintenance_rating, communication_rating, value_rating, tags, property_id
  ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_property_ratings();

-- 2 ------------------------------------------------------------------------
-- Each recount first locks the review row in its own statement, so a second
-- concurrent writer recounts from a fresh snapshot (no lost votes).
CREATE OR REPLACE FUNCTION public.recount_review_votes(rid uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF rid IS NULL THEN
    RETURN;
  END IF;
  PERFORM 1 FROM reviews WHERE id = rid FOR NO KEY UPDATE;
  UPDATE reviews r
  SET helpful_count = (SELECT COUNT(*) FROM review_helpfulness h WHERE h.review_id = rid AND h.is_helpful),
      not_helpful_count = (SELECT COUNT(*) FROM review_helpfulness h WHERE h.review_id = rid AND NOT h.is_helpful)
  WHERE r.id = rid;
END;
$function$;

CREATE OR REPLACE FUNCTION public.sync_review_vote_counts()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    PERFORM recount_review_votes(OLD.review_id);
  END IF;
  IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND NEW.review_id IS DISTINCT FROM OLD.review_id) THEN
    PERFORM recount_review_votes(NEW.review_id);
  END IF;
  RETURN NULL;
END;
$function$;

CREATE TRIGGER sync_review_vote_counts_trigger
  AFTER INSERT OR UPDATE OF is_helpful, review_id OR DELETE ON public.review_helpfulness
  FOR EACH ROW EXECUTE FUNCTION public.sync_review_vote_counts();

CREATE OR REPLACE FUNCTION public.recount_review_reports(rid uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF rid IS NULL THEN
    RETURN;
  END IF;
  PERFORM 1 FROM reviews WHERE id = rid FOR NO KEY UPDATE;
  UPDATE reviews r
  SET report_count = (SELECT COUNT(*) FROM review_reports x WHERE x.review_id = rid)
  WHERE r.id = rid;
END;
$function$;

CREATE OR REPLACE FUNCTION public.sync_review_report_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    PERFORM recount_review_reports(OLD.review_id);
  END IF;
  IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND NEW.review_id IS DISTINCT FROM OLD.review_id) THEN
    PERFORM recount_review_reports(NEW.review_id);
  END IF;
  RETURN NULL;
END;
$function$;

CREATE TRIGGER sync_review_report_count_trigger
  AFTER INSERT OR UPDATE OF review_id OR DELETE ON public.review_reports
  FOR EACH ROW EXECUTE FUNCTION public.sync_review_report_count();

-- Backfill the counters from the stored votes and reports.
UPDATE public.reviews r
SET helpful_count = (SELECT COUNT(*) FROM public.review_helpfulness h WHERE h.review_id = r.id AND h.is_helpful),
    not_helpful_count = (SELECT COUNT(*) FROM public.review_helpfulness h WHERE h.review_id = r.id AND NOT h.is_helpful),
    report_count = (SELECT COUNT(*) FROM public.review_reports x WHERE x.review_id = r.id)
WHERE r.helpful_count IS DISTINCT FROM (SELECT COUNT(*) FROM public.review_helpfulness h WHERE h.review_id = r.id AND h.is_helpful)
   OR r.not_helpful_count IS DISTINCT FROM (SELECT COUNT(*) FROM public.review_helpfulness h WHERE h.review_id = r.id AND NOT h.is_helpful)
   OR r.report_count IS DISTINCT FROM (SELECT COUNT(*) FROM public.review_reports x WHERE x.review_id = r.id);

-- Recompute every apartment once: stored values may be stale from past deletes or sub-rating edits.
SELECT public.recompute_property_ratings(id) FROM public.properties;

-- 3 ------------------------------------------------------------------------
-- Fires only for requests from the site's two API roles. The SECURITY DEFINER
-- counter functions above run as the table owner, so their updates pass.
CREATE OR REPLACE FUNCTION public.guard_review_server_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
DECLARE
  is_admin boolean;
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.helpful_count := 0;
    NEW.not_helpful_count := 0;
    NEW.report_count := 0;
    NEW.moderation_notes := NULL;
    NEW.created_at := NOW();
    NEW.updated_at := NOW();
    RETURN NEW;
  END IF;

  -- UPDATE
  NEW.helpful_count := OLD.helpful_count;
  NEW.not_helpful_count := OLD.not_helpful_count;
  NEW.report_count := OLD.report_count;
  NEW.created_at := OLD.created_at;
  NEW.user_id := OLD.user_id;
  NEW.updated_at := NOW();

  SELECT EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin') INTO is_admin;
  IF NOT is_admin THEN
    NEW.moderation_notes := OLD.moderation_notes;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER guard_review_server_fields_trigger
  BEFORE INSERT OR UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.guard_review_server_fields();

-- 4 ------------------------------------------------------------------------
-- Anonymous visitors: read-only, and only the public review columns.
REVOKE ALL ON public.reviews, public.review_helpfulness, public.review_reports,
              public.user_profiles, public.buildings_summary FROM anon;
REVOKE TRIGGER, REFERENCES ON public.properties FROM anon;
GRANT SELECT (id, property_id, overall_rating, maintenance_rating, communication_rating, value_rating,
              review_text, rental_start, rental_end, tags, helpful_count, not_helpful_count, created_at, status)
  ON public.reviews TO anon;
GRANT SELECT ON public.buildings_summary TO anon;
-- The reviews read policy has a subquery on user_profiles, evaluated as the caller, so anon keeps
-- SELECT there; the owner-only policy on user_profiles still returns no rows to anon.
GRANT SELECT ON public.user_profiles TO anon;

-- Signed-in users: keep what the site uses (row-level security still decides which rows);
-- drop TRUNCATE (not covered by row-level security), TRIGGER, REFERENCES, and writes to the view.
REVOKE TRUNCATE, TRIGGER, REFERENCES ON public.reviews, public.review_helpfulness, public.review_reports,
              public.user_profiles, public.buildings_summary, public.properties FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.buildings_summary FROM authenticated;

-- Functions are for triggers only, not for the API.
REVOKE EXECUTE ON FUNCTION public.recompute_property_ratings(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_property_ratings() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.recount_review_votes(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.recount_review_reports(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.sync_review_vote_counts() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.sync_review_report_count() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.guard_review_server_fields() FROM PUBLIC, anon, authenticated;

-- 5 ------------------------------------------------------------------------
ALTER TABLE public.review_reports
  ADD CONSTRAINT review_reports_review_id_reported_by_key UNIQUE (review_id, reported_by);

-- Revert, in order (not part of the change):
-- 1. DROP TRIGGER update_property_ratings_trigger ON public.reviews;
-- 2. Restore the old function body from fn_update_property_ratings.sql (CREATE OR REPLACE), then
--    CREATE TRIGGER update_property_ratings_trigger AFTER INSERT OR UPDATE OF status, overall_rating, tags
--      ON public.reviews FOR EACH ROW EXECUTE FUNCTION public.update_property_ratings();
-- 3. DROP TRIGGER sync_review_vote_counts_trigger ON public.review_helpfulness;
--    DROP TRIGGER sync_review_report_count_trigger ON public.review_reports;
--    DROP TRIGGER guard_review_server_fields_trigger ON public.reviews;
-- 4. DROP FUNCTION public.sync_review_vote_counts(), public.sync_review_report_count(),
--      public.recount_review_votes(uuid), public.recount_review_reports(uuid),
--      public.guard_review_server_fields(), public.recompute_property_ratings(uuid);
-- 5. ALTER TABLE public.review_reports DROP CONSTRAINT review_reports_review_id_reported_by_key;
-- 6. REVOKE SELECT (id, property_id, overall_rating, maintenance_rating, communication_rating, value_rating,
--      review_text, rental_start, rental_end, tags, helpful_count, not_helpful_count, created_at, status)
--      ON public.reviews FROM anon;
--    GRANT ALL ON public.reviews, public.review_helpfulness, public.review_reports, public.user_profiles,
--      public.buildings_summary TO anon, authenticated;
--    GRANT TRIGGER, REFERENCES ON public.properties TO anon, authenticated;
--    GRANT EXECUTE ON FUNCTION public.update_property_ratings() TO PUBLIC, anon, authenticated;
-- 7. The counter backfill and the recompute are not undone (the numbers they wrote are correct).
