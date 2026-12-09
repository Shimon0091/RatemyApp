-- Diragon, 2026-12-09. Approved by the owner the same day: «1. כן 2. כן 3. לא».
-- 1. Lock the nine alex_* tables (another app, not in use). Data is kept; only the public roles lose access.
ALTER TABLE public.alex_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alex_habit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alex_habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alex_memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alex_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alex_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alex_subtasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alex_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alex_user_profiles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE
  public.alex_conversations, public.alex_habit_logs, public.alex_habits, public.alex_memories,
  public.alex_notes, public.alex_reminders, public.alex_subtasks, public.alex_tasks, public.alex_user_profiles
FROM anon, authenticated;

-- 2. User profiles readable only by their owner (closes the public name/photo/role listing).
--    Admin checks elsewhere read only the caller's own row, so they keep working.
DROP POLICY "Profiles are viewable by everyone" ON public.user_profiles;
CREATE POLICY "Users can view own profile" ON public.user_profiles
  FOR SELECT USING (auth.uid() = id);

-- 3. Hide the seed reviews (approved, no author). Reversible:
--    UPDATE public.reviews SET status = 'approved', moderation_notes = NULL
--    WHERE status = 'flagged' AND moderation_notes = 'seed-hidden-2026-12-09';
--    The ratings trigger (AFTER UPDATE OF status) recomputes each property's aggregates.
UPDATE public.reviews
SET status = 'flagged', moderation_notes = 'seed-hidden-2026-12-09'
WHERE status = 'approved' AND user_id IS NULL;

-- 4. Demo properties inserted with ratings but no review at all (2 rows on 2026-12-09) keep seed ratings,
--    because the trigger only runs when a review changes. Clear aggregates on every property that has no
--    approved review, exactly as the trigger would compute them (AVG of nothing = NULL, counts 0).
UPDATE public.properties p
SET overall_rating = NULL, maintenance_rating = NULL, communication_rating = NULL, value_rating = NULL,
    total_reviews = 0, deposit_returned_count = 0, contract_respected_count = 0, maintenance_timely_count = 0,
    parking_available_count = 0, nice_neighbors_count = 0, nearby_amenities_count = 0, updated_at = NOW()
WHERE NOT EXISTS (SELECT 1 FROM public.reviews r WHERE r.property_id = p.id AND r.status = 'approved')
  AND (p.total_reviews <> 0 OR p.overall_rating IS NOT NULL);
