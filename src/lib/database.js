import { supabase } from './supabase'

// Columns a public visitor may see on an approved review. Deliberately no
// user_id (links one author's reviews together), no monthly_rent, no
// moderation fields and no profile embed. Public feeds name their columns
// so a later column-level revoke on `reviews` cannot break the site.
const PUBLIC_REVIEW_COLUMNS = `
  id,
  property_id,
  overall_rating,
  maintenance_rating,
  communication_rating,
  value_rating,
  review_text,
  rental_start,
  rental_end,
  tags,
  helpful_count,
  not_helpful_count,
  created_at
`

// PostgREST filter syntax treats , ( ) as separators and " \ as quoting.
// User search text goes inside an .or() filter, so drop those characters
// instead of letting them break (or reshape) the filter.
function stripFilterSyntax(text) {
  return text.replace(/[,()"\\]/g, ' ').replace(/\s+/g, ' ').trim()
}

// Postgres error code for a malformed uuid (e.g. /property/not-a-uuid).
const PG_INVALID_TEXT_REPRESENTATION = '22P02'
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// ======================
// PROPERTIES
// ======================

// Columns a visitor may read on `properties`. The apartment number is stored
// but never readable through the public API (column grant, migration
// 2026-12-11): name the columns, never select('*').
const PUBLIC_PROPERTY_COLUMNS = `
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
  parking_available_count,
  nice_neighbors_count,
  nearby_amenities_count,
  building_key,
  created_at,
  updated_at
`

// Get or create a property and return { data: { id } }.
// A review started from an existing apartment page already knows its id.
// Otherwise the database function get_or_create_property matches or creates
// the row by full address (apartment included) and returns only the id, so the
// apartment number never comes back to the browser.
export async function getOrCreateProperty(addressData) {
  if (addressData.propertyId && UUID_RE.test(String(addressData.propertyId))) {
    return { data: { id: addressData.propertyId }, error: null }
  }

  const { data, error } = await supabase.rpc('get_or_create_property', {
    p_street: addressData.street || '',
    p_building_number: addressData.buildingNumber || '',
    // Optional in the form; the columns are NOT NULL and part of the unique key.
    p_floor: addressData.floor || '',
    p_apartment: addressData.apartment || '',
    p_city: addressData.city || ''
  })

  if (error) return { data: null, error }
  if (!data) return { data: null, error: new Error('property was not created') }
  return { data: { id: data }, error: null }
}

// Admin only: apartment numbers for the given property ids, merged into
// review rows that embed `properties`. The database function checks the
// admin role itself; for anyone else it returns no rows.
async function withAdminApartments(rows, getProperty) {
  const list = rows || []
  const ids = [...new Set(list.map(getProperty).filter(Boolean).map((p) => p.id).filter(Boolean))]
  if (ids.length === 0) return list

  const { data, error } = await supabase.rpc('admin_property_apartments', { p_ids: ids })
  if (error) {
    console.error('admin_property_apartments failed:', error)
    return list
  }
  const byId = new Map((data || []).map((r) => [r.id, r.apartment]))
  return list.map((row) => {
    const property = getProperty(row)
    if (!property) return row
    return { ...row, properties: { ...property, apartment: byId.get(property.id) || '' } }
  })
}

// Get property by ID. An unknown or malformed id is "not found"
// ({ data: null, error: null }), not a database error.
export async function getProperty(propertyId) {
  if (!UUID_RE.test(String(propertyId || ''))) {
    return { data: null, error: null }
  }

  const { data, error } = await supabase
    .from('properties')
    .select(PUBLIC_PROPERTY_COLUMNS)
    .eq('id', propertyId)
    .maybeSingle()

  if (error?.code === PG_INVALID_TEXT_REPRESENTATION) {
    return { data: null, error: null }
  }
  return { data, error }
}

// Normalize Hebrew geresh/apostrophe variants to % wildcard for flexible ilike matching
function normalizeSearchText(text) {
  return stripFilterSyntax(text).replace(/[\u05F3\u05F4'`\u0060]/g, '%')
}

// Search properties with filters and pagination
export async function searchProperties(query, options = {}) {
  const {
    minRating = null,
    neighborhood = null,
    minReviews = null,
    sortBy = 'overall_rating',
    ascending = false,
    page = 1,
    pageSize = 20
  } = options

  try {
    let dbQuery = supabase
      .from('properties')
      .select(PUBLIC_PROPERTY_COLUMNS, { count: 'exact' })

    // Search by street or city (and optionally building number)
    if (query) {
      const firstPart = query.split(',')[0].trim()
      // Check if query contains a street name followed by a building number (e.g. "שינקין 22")
      const match = firstPart.match(/^(.+?)\s+(\d+)$/)
      if (match) {
        const [, street, buildingNum] = match
        const normalizedStreet = normalizeSearchText(street)
        dbQuery = dbQuery.or(`street.ilike.%${normalizedStreet}%,city.ilike.%${normalizedStreet}%`)
        dbQuery = dbQuery.ilike('building_number', `%${buildingNum}%`)
      } else if (firstPart) {
        const normalized = normalizeSearchText(firstPart)
        dbQuery = dbQuery.or(`street.ilike.%${normalized}%,city.ilike.%${normalized}%`)
      }
    }

    // Filter by minimum rating
    if (minRating) {
      dbQuery = dbQuery.gte('overall_rating', minRating)
    }

    // Filter by neighborhood
    if (neighborhood) {
      dbQuery = dbQuery.eq('neighborhood', neighborhood)
    }

    // Filter by minimum review count
    if (minReviews) {
      dbQuery = dbQuery.gte('total_reviews', minReviews)
    }

    // Pagination
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    dbQuery = dbQuery
      .order(sortBy, { ascending })
      .range(from, to)

    const { data, error, count } = await dbQuery

    return {
      data,
      error,
      count,
      page,
      pageSize,
      totalPages: count ? Math.ceil(count / pageSize) : 0
    }
  } catch (err) {
    console.error('searchProperties exception:', err)
    return { data: [], error: err, count: 0, page, pageSize, totalPages: 0 }
  }
}

// Get top rated properties
export async function getTopRatedProperties(limit = 10) {
  const { data, error } = await supabase
    .from('properties')
    .select(PUBLIC_PROPERTY_COLUMNS)
    .gte('total_reviews', 3) // At least 3 reviews
    .order('overall_rating', { ascending: false })
    .limit(limit)

  return { data, error }
}

// Get unique neighborhoods (for filter dropdown)
export async function getNeighborhoods() {
  const { data, error } = await supabase
    .from('properties')
    .select('neighborhood')
    .not('neighborhood', 'is', null)
    .order('neighborhood')

  if (error) return { data: [], error }

  // Get unique neighborhoods
  const unique = [...new Set(data.map(p => p.neighborhood))].filter(Boolean)
  return { data: unique, error: null }
}

// ======================
// BUILDINGS (aggregated read layer over `properties`, via buildings_summary VIEW)
// ======================
// Requires migration_add_building_key.sql to be applied (adds properties.building_key
// + the buildings_summary VIEW). All three functions are read-only and respect RLS:
// the VIEW is security_invoker, and getBuildingReviews reads `reviews` with an
// explicit status='approved' filter (no RPC / SECURITY DEFINER — pending never leaks).

// Search buildings (deduped across apartments) with filters and pagination.
// Mirrors searchProperties, but queries the buildings_summary VIEW so one physical
// building returns as ONE row (with count/pagination intact) instead of one row per
// apartment. select('*') also returns reviewed_apartment_count (apartments that
// actually have reviews). overall_rating is NULL for buildings below the k-anonymity
// headline gate (total_reviews < 3 OR reviewed_apartment_count < 2) — including all
// zero-review buildings — since the VIEW gates it fail-secure.
export async function searchBuildings(query, options = {}) {
  const {
    minRating = null,
    neighborhood = null,
    minReviews = null,
    sortBy = 'total_reviews',
    ascending = false,
    page = 1,
    pageSize = 20
  } = options

  try {
    let dbQuery = supabase
      .from('buildings_summary')
      .select('*', { count: 'exact' })

    // Search by street or city (and optionally building number) — same parsing
    // and geresh handling as searchProperties.
    if (query) {
      const firstPart = query.split(',')[0].trim()
      const match = firstPart.match(/^(.+?)\s+(\d+)$/)
      if (match) {
        const [, street, buildingNum] = match
        const normalizedStreet = normalizeSearchText(street)
        dbQuery = dbQuery.or(`street.ilike.%${normalizedStreet}%,city.ilike.%${normalizedStreet}%`)
        dbQuery = dbQuery.ilike('building_number', `%${buildingNum}%`)
      } else if (firstPart) {
        const normalized = normalizeSearchText(firstPart)
        dbQuery = dbQuery.or(`street.ilike.%${normalized}%,city.ilike.%${normalized}%`)
      }
    }

    if (minRating) {
      dbQuery = dbQuery.gte('overall_rating', minRating)
    }
    if (neighborhood) {
      dbQuery = dbQuery.eq('neighborhood', neighborhood)
    }
    if (minReviews) {
      dbQuery = dbQuery.gte('total_reviews', minReviews)
    }

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    dbQuery = dbQuery
      .order(sortBy, { ascending, nullsFirst: false })
      .range(from, to)

    const { data, error, count } = await dbQuery

    return {
      data,
      error,
      count,
      page,
      pageSize,
      totalPages: count ? Math.ceil(count / pageSize) : 0
    }
  } catch (err) {
    console.error('searchBuildings exception:', err)
    return { data: [], error: err, count: 0, page, pageSize, totalPages: 0 }
  }
}

// Get a single building summary by its building_key (canonical building page).
// Returns { data: null, error: null } when no building matches (bad/stale URL).
export async function getBuildingByKey(key) {
  const { data, error } = await supabase
    .from('buildings_summary')
    .select('*')
    .eq('building_key', key)
    .maybeSingle()

  return { data, error }
}

// Unified, approved-only review feed for a whole building, with pagination.
// `buildingKeyOrIds` may be either:
//   - a building_key string  -> property ids are resolved from `properties`, or
//   - an array of property ids (e.g. building.property_ids from getBuildingByKey).
// Each review is joined to its property so the UI can tag it with its apartment.
export async function getBuildingReviews(buildingKeyOrIds, options = {}) {
  const {
    status = 'approved',
    sortBy = 'created_at',
    ascending = false,
    page = 1,
    pageSize = 20
  } = options

  try {
    let propertyIds = Array.isArray(buildingKeyOrIds) ? buildingKeyOrIds : null

    // Resolve property ids from the building_key when a string was passed.
    if (propertyIds === null) {
      const { data: props, error: propsError } = await supabase
        .from('properties')
        .select('id')
        .eq('building_key', buildingKeyOrIds)

      if (propsError) {
        return { data: [], error: propsError, count: 0, page, pageSize, totalPages: 0 }
      }
      propertyIds = (props || []).map((p) => p.id)
    }

    if (!propertyIds || propertyIds.length === 0) {
      return { data: [], error: null, count: 0, page, pageSize, totalPages: 0 }
    }

    let dbQuery = supabase
      .from('reviews')
      .select(`
        ${PUBLIC_REVIEW_COLUMNS},
        properties (
          id,
          street,
          building_number,
          floor,
          city
        )
      `, { count: 'exact' })
      .in('property_id', propertyIds)

    // Approved-only by default (RLS also enforces this for anon). Passing
    // status=null removes the explicit filter but RLS still applies.
    if (status) {
      dbQuery = dbQuery.eq('status', status)
    }

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    dbQuery = dbQuery
      .order(sortBy, { ascending })
      .range(from, to)

    const { data, error, count } = await dbQuery

    return {
      data,
      error,
      count,
      page,
      pageSize,
      totalPages: count ? Math.ceil(count / pageSize) : 0
    }
  } catch (err) {
    console.error('getBuildingReviews exception:', err)
    return { data: [], error: err, count: 0, page, pageSize, totalPages: 0 }
  }
}

// ======================
// REVIEWS
// ======================

// Create review
export async function createReview(reviewData) {
  const {
    addressData,
    userId,
    ratings,
    reviewText,
    rentalPeriod,
    monthlyRent,
    tags
  } = reviewData

  // First, get or create the property
  const { data: property, error: propertyError } = await getOrCreateProperty(addressData)
  
  if (propertyError) {
    return { data: null, error: propertyError }
  }

  // Create the review
  const { data: review, error: reviewError } = await supabase
    .from('reviews')
    .insert([{
      property_id: property.id,
      user_id: userId,
      overall_rating: ratings.overall,
      maintenance_rating: ratings.maintenance || null,
      communication_rating: ratings.communication || null,
      value_rating: ratings.value || null,
      review_text: reviewText,
      rental_start: rentalPeriod?.start || null,
      rental_end: rentalPeriod?.end || null,
      monthly_rent: monthlyRent || null,
      tags: tags,
      status: 'pending' // Will be approved by admin
    }])
    .select()
    .single()

  return { data: review, error: reviewError }
}

// Get reviews for a property with pagination
export async function getPropertyReviews(propertyId, options = {}) {
  const {
    status = 'approved',
    sortBy = 'created_at',
    ascending = false,
    page = 1,
    pageSize = 20
  } = options

  let query = supabase
    .from('reviews')
    .select(PUBLIC_REVIEW_COLUMNS, { count: 'exact' })
    .eq('property_id', propertyId)

  if (status) {
    query = query.eq('status', status)
  }

  // Pagination
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  query = query
    .order(sortBy, { ascending })
    .range(from, to)

  const { data, error, count } = await query

  return {
    data,
    error,
    count,
    page,
    pageSize,
    totalPages: count ? Math.ceil(count / pageSize) : 0
  }
}

// Get user's reviews
export async function getUserReviews(userId) {
  const { data, error } = await supabase
    .from('reviews')
    .select(`
      *,
      properties (
        id,
        street,
        building_number,
        floor,
        city
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  return { data, error }
}

// Get a single review by ID (for editing)
export async function getReviewById(reviewId, userId) {
  const { data, error } = await supabase
    .from('reviews')
    .select(`
      *,
      properties (
        street,
        building_number,
        floor,
        city
      )
    `)
    .eq('id', reviewId)
    .eq('user_id', userId)
    .single()

  return { data, error }
}

// Update review (allowlisted fields only - prevents mass assignment)
export async function updateReview(reviewId, updates) {
  const allowedFields = [
    'review_text', 'overall_rating', 'maintenance_rating',
    'communication_rating', 'value_rating', 'tags',
    'rental_start', 'rental_end', 'monthly_rent'
  ]
  const safeUpdates = { status: 'pending' }
  for (const field of allowedFields) {
    if (field in updates) {
      safeUpdates[field] = updates[field]
    }
  }

  const { data, error } = await supabase
    .from('reviews')
    .update(safeUpdates)
    .eq('id', reviewId)
    .select()
    .single()

  return { data, error }
}

// Delete review
export async function deleteReview(reviewId) {
  const { error } = await supabase
    .from('reviews')
    .delete()
    .eq('id', reviewId)

  return { error }
}

// ======================
// REVIEW HELPFULNESS
// ======================

// Vote on review helpfulness
export async function voteReviewHelpfulness(reviewId, userId, isHelpful) {
  // First, check if user already voted
  const { data: existing } = await supabase
    .from('review_helpfulness')
    .select('*')
    .eq('review_id', reviewId)
    .eq('user_id', userId)
    .single()

  if (existing) {
    // If same vote, do nothing
    if (existing.is_helpful === isHelpful) {
      return { error: null }
    }

    // Update existing vote
    const { error } = await supabase
      .from('review_helpfulness')
      .update({ is_helpful: isHelpful })
      .eq('id', existing.id)

    // Swap counts: decrement old, increment new
    if (!error) {
      const { data: review } = await supabase
        .from('reviews')
        .select('helpful_count, not_helpful_count')
        .eq('id', reviewId)
        .single()

      if (review) {
        const updates = isHelpful
          ? { helpful_count: (review.helpful_count || 0) + 1, not_helpful_count: Math.max(0, (review.not_helpful_count || 0) - 1) }
          : { not_helpful_count: (review.not_helpful_count || 0) + 1, helpful_count: Math.max(0, (review.helpful_count || 0) - 1) }

        await supabase.from('reviews').update(updates).eq('id', reviewId)
      }
    }

    return { error }
  }

  // Create new vote
  const { error } = await supabase
    .from('review_helpfulness')
    .insert([{
      review_id: reviewId,
      user_id: userId,
      is_helpful: isHelpful
    }])

  // Update helpful count on review
  if (!error) {
    const { data: review } = await supabase
      .from('reviews')
      .select('helpful_count, not_helpful_count')
      .eq('id', reviewId)
      .single()

    if (review) {
      const field = isHelpful ? 'helpful_count' : 'not_helpful_count'
      await supabase
        .from('reviews')
        .update({ [field]: (review[field] || 0) + 1 })
        .eq('id', reviewId)
    }
  }

  return { error }
}

// ======================
// REVIEW REPORTS
// ======================

// Report a review
export async function reportReview(reviewId, userId, reason, details) {
  const { data, error } = await supabase
    .from('review_reports')
    .insert([{
      review_id: reviewId,
      reported_by: userId,
      reason,
      details
    }])
    .select()
    .single()

  // Increment report count on review
  if (!error) {
    const { data: current } = await supabase
      .from('reviews')
      .select('report_count')
      .eq('id', reviewId)
      .single()

    await supabase
      .from('reviews')
      .update({ report_count: (current?.report_count || 0) + 1 })
      .eq('id', reviewId)
  }

  return { data, error }
}

// ======================
// USER PROFILE FUNCTIONS
// ======================

// Get user profile
export async function getUserProfile(userId) {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .single()

  return { data, error }
}

// Check if user is admin
// Throws when the lookup itself fails, so callers can tell "could not check"
// apart from "not an admin". A missing profile row is simply "not an admin".
const PGRST_NO_ROWS = 'PGRST116'

export async function isUserAdmin(userId) {
  const { data, error } = await getUserProfile(userId)

  if (error && error.code !== PGRST_NO_ROWS) throw error
  if (!data) return false

  return data.role === 'admin'
}

// ======================
// ADMIN FUNCTIONS
// ======================

// Get pending reviews (for admin)
export async function getPendingReviews() {
  const { data, error } = await supabase
    .from('reviews')
    .select(`
      *,
      properties (
        id,
        street,
        building_number,
        floor,
        city
      ),
      user_profiles (
        display_name,
        avatar_url
      )
    `)
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  if (error) return { data, error }
  return { data: await withAdminApartments(data, (row) => row.properties), error: null }
}

// Approve/Reject review (admin)
export async function moderateReview(reviewId, status, notes = null) {
  const { data, error } = await supabase
    .from('reviews')
    .update({
      status,
      moderation_notes: notes
    })
    .eq('id', reviewId)
    .select()
    .single()

  return { data, error }
}

// Get all reports (admin)
export async function getReports(status = 'pending') {
  const { data, error } = await supabase
    .from('review_reports')
    .select(`
      *,
      reviews (
        *,
        properties (id, street, building_number, floor, city),
        user_profiles (display_name, avatar_url)
      )
    `)
    .eq('status', status)
    .order('created_at', { ascending: false })

  return { data, error }
}
