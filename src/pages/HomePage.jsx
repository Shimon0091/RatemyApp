import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import Seo, { BASE_URL, SITE_NAME } from '../components/Seo'
import Header from '../components/Header'
import Footer from '../components/Footer'
import SearchBar from '../components/SearchBar'
import BelowHero from '../components/home/BelowHero'
import ReviewInvite from '../components/home/ReviewInvite'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { getTopRatedProperties } from '../lib/database'
import { logger } from '../utils/logger'

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1600&q=80'

// ── small inline icons (match mockup F line-art exactly) ──
const IconPin = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M21 10c0 6-9 12-9 12s-9-6-9-12a9 9 0 0 1 18 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
)
export default function HomePage() {
  const { t } = useTranslation()
  const [topProperties, setTopProperties] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  // Re-scan reveal targets once async data has rendered.
  useScrollReveal([loading, topProperties.length])

  const loadData = async () => {
    try {
      const { data: properties } = await getTopRatedProperties(6)
      setTopProperties(properties || [])
    } catch (err) {
      logger.error('Error loading data:', err)
    } finally {
      setLoading(false)
    }
  }

  const chips = topProperties.slice(0, 3)
  const chipPos = [
    { top: '22%', left: '7%', dur: '6.5s', delay: '.2s' },
    { top: '46%', left: '13%', dur: '7.5s', delay: '1.1s' },
    { top: '30%', left: '30%', dur: '8s', delay: '.6s' },
  ]

  const homeJsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE_NAME,
      alternateName: 'Diragon',
      url: BASE_URL,
      logo: `${BASE_URL}/og-image.png`,
      description: 'דירוג דירות להשכרה בישראל, על ידי שוכרים.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: BASE_URL,
      inLanguage: 'he-IL',
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${BASE_URL}/search?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
  ]

  return (
    <div className="bg-canvas text-ink font-body min-h-screen overflow-x-hidden">
      <Seo
        title="דירגון - דירוג דירות להשכרה וביקורות של שוכרים בישראל"
        description="דירוג דירות להשכרה בישראל. בדקו ביקורות של שוכרים לפני שאתם חותמים על חוזה שכירות."
        canonicalPath="/"
        jsonLd={homeJsonLd}
      />
      <Header />

      <main id="main-content">
        {/* ============ HERO ============ */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <img
              src={HERO_IMAGE}
              alt="דירה מודרנית ומוארת בישראל"
              className="kenburns w-full h-full object-cover"
              width="1600"
              height="900"
              fetchpriority="high"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-black/70 via-black/45 to-black/25" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
          </div>

          {/* floating rating chips — real top-rated properties */}
          {chips.length > 0 && (
            <div className="hidden md:block pointer-events-none absolute inset-0 z-10">
              {chips.map((p, i) => (
                <div
                  key={p.id}
                  className="float-chip absolute bg-white rounded-2xl shadow-lift px-4 py-2.5 flex items-center gap-2.5"
                  style={{ top: chipPos[i].top, left: chipPos[i].left, '--dur': chipPos[i].dur, '--delay': chipPos[i].delay }}
                >
                  <span className="grid place-items-center w-8 h-8 rounded-lg bg-petrol-50 text-petrol">
                    <IconPin width="16" height="16" />
                  </span>
                  <span className="text-sm">
                    <span className="font-heading font-bold text-ink">{p.street} {p.building_number}</span>{' '}
                    <span className="text-amber font-bold">★ {(p.overall_rating || 0).toFixed(1)}</span>
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="relative z-20 max-w-7xl mx-auto px-5 lg:px-8 pt-24 pb-24 lg:pt-32 lg:pb-32">
            <div className="max-w-full sm:max-w-2xl mr-0 text-right reveal">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur text-white/95 border border-white/25 px-4 py-1.5 text-sm font-semibold mb-6">
                <span className="w-2 h-2 rounded-full bg-amber" /> {t('hero.badgeModerated')}
              </span>
              <h1 className="text-white font-heading font-black leading-[1.08] text-[2rem] sm:text-5xl lg:text-[3.5rem] break-words">
                דירגון: המקום שלך למצוא<br className="hidden sm:block" /> ולדרג דירות להשכרה.
              </h1>
              <p className="mt-5 text-lg lg:text-xl text-white/85 leading-relaxed max-w-xl mr-0">
                קהילת השוכרים של ישראל משתפת ביקורות — כדי שתמצאו את הבית הבא בביטחון.
              </p>
            </div>

            {/* search bar — shared component with Google Places autocomplete */}
            <SearchBar variant="hero" className="reveal mt-9 max-w-3xl" />
            <p className="reveal mt-4 text-white/80 text-sm">
              בדוק ביקורות לפני שאתה שוכר.
            </p>
          </div>
        </section>

        <BelowHero topProperties={topProperties} />
      </main>

      <ReviewInvite />

      <Footer />
    </div>
  )
}
