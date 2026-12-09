// Rental dates are stored as 'YYYY-MM-DD' (current form) or 'YYYY-MM'
// (older form). These helpers read either.

const YEAR_RE = /^(\d{4})/
const YEAR_MONTH_RE = /^(\d{4})-(\d{2})/

function yearOf(value) {
  const match = YEAR_RE.exec(String(value || ''))
  return match ? match[1] : null
}

// Public display: years only. Floor + apartment + exact months next to a
// review could single out the tenant; the year range is enough for readers.
// Returns null when there is nothing to show. The plain hyphen keeps
// "2023-2024" in reading order inside right-to-left text.
export function formatRentalYears(start, end) {
  const from = yearOf(start)
  const to = yearOf(end)
  if (!from && !to) return null
  if (from && to) return from === to ? from : `${from}-${to}`
  return from ? `מ-${from}` : `עד ${to}`
}

// Moderator display: month and year, for either stored form.
export function formatRentalMonth(value) {
  const match = YEAR_MONTH_RE.exec(String(value || ''))
  if (!match) return null
  const date = new Date(Number(match[1]), Number(match[2]) - 1, 1)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('he-IL', { year: 'numeric', month: 'long' })
}
