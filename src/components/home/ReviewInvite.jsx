import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { COOKIE_CONSENT_KEY, CONSENT_EVENT } from '../../lib/analytics'
import { LineArrowLeft, LineEdit, LineX } from '../icons/line'
import './motion.css'

// A small side card that invites a first review, while the site is young.
// Waits for the cookie notice to be answered, then for a short delay or some
// scrolling. Closing it keeps it away for DISMISS_DAYS. Never steals focus.

const DISMISS_KEY = 'diragon_review_invite_dismissed_at'
const DISMISS_DAYS = 14
const SHOW_AFTER_MS = 9000
const SHOW_AFTER_SCROLL = 0.3
const DAY_MS = 24 * 60 * 60 * 1000
const INVITE_BUTTON = 'כתבו ביקורת'

function readStorage(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // storage disabled: the card simply comes back next visit
  }
}

function wasDismissedRecently() {
  const at = Number(readStorage(DISMISS_KEY))
  return Number.isFinite(at) && at > 0 && Date.now() - at < DISMISS_DAYS * DAY_MS
}

export default function ReviewInvite() {
  const { t } = useTranslation()
  const [isConsentAnswered, setIsConsentAnswered] = useState(() => readStorage(COOKIE_CONSENT_KEY) !== null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (isConsentAnswered) return undefined
    const onConsent = () => setIsConsentAnswered(true)
    window.addEventListener(CONSENT_EVENT, onConsent)
    return () => window.removeEventListener(CONSENT_EVENT, onConsent)
  }, [isConsentAnswered])

  useEffect(() => {
    if (!isConsentAnswered || wasDismissedRecently()) return undefined
    const show = () => setIsVisible(true)
    const timer = window.setTimeout(show, SHOW_AFTER_MS)
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (max > 0 && window.scrollY / max >= SHOW_AFTER_SCROLL) show()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
    }
  }, [isConsentAnswered])

  const dismiss = () => {
    writeStorage(DISMISS_KEY, String(Date.now()))
    setIsVisible(false)
  }

  if (!isVisible) return null

  return (
    <aside
      aria-label={t('coldStart.headline')}
      className="review-invite fixed z-40 bottom-4 left-4 right-4 sm:right-auto sm:w-[22rem] bg-white border-t-4 border-amber shadow-[0_18px_50px_-12px_rgba(21,33,31,0.35)]"
      dir="rtl"
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="סגירה"
        className="absolute top-2 left-2 grid place-items-center w-9 h-9 text-muted hover:text-ink"
      >
        <LineX width="18" height="18" />
      </button>
      <div className="p-5 pl-12">
        <p className="font-heading font-extrabold text-lg leading-snug text-ink">{t('coldStart.headline')}</p>
        <p className="mt-2 text-sm text-muted leading-relaxed">{t('coldStart.subline')}</p>
        <Link
          to="/write-review"
          onClick={dismiss}
          className="mt-4 inline-flex items-center gap-2 bg-amber-cta text-white px-5 py-2.5 font-heading font-bold hover:bg-amber-600"
        >
          <LineEdit width="17" height="17" />
          {INVITE_BUTTON}
          <LineArrowLeft width="17" height="17" />
        </Link>
      </div>
    </aside>
  )
}
