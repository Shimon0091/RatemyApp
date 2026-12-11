import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import InView from './InView'
import './motion.css'
import { LineArrowLeft, LineCheck } from '../../icons/line'
import { CTA, HOW, WHY, REVIEW, WHO, QUESTIONS, TOP, CLOSING } from '../homeCopy'

// Option א: a drafting sheet. Grid paper background, hairline rules that draw
// across, a numbered index per section, a floor plan that draws itself.
// No cards, no tinted icon tiles, no glow.

const ACTION =
  'inline-flex items-center gap-2 border-b-2 border-petrol pb-1 font-heading font-bold text-petrol hover:text-petrol-700 hover:border-petrol-700'

function Sheet({ index, heading, intro, children, wide = false }) {
  return (
    <InView as="section" className="max-w-6xl mx-auto px-5 lg:px-8 pt-14 pb-16 lg:pt-16 lg:pb-20">
      <div className="hv-rule h-px bg-ink/25" />
      <div className={`mt-8 grid gap-8 ${wide ? '' : 'lg:grid-cols-12'}`}>
        <header className={wide ? 'max-w-3xl' : 'lg:col-span-4'}>
          <span className="font-heading text-sm font-bold tracking-[0.2em] text-petrol" dir="ltr">{index}</span>
          <h2 className="mt-2 font-heading font-extrabold text-2xl lg:text-[2rem] leading-tight text-ink">{heading}</h2>
          {intro && <p className="mt-3 text-muted text-lg leading-relaxed">{intro}</p>}
        </header>
        <div className={wide ? '' : 'lg:col-span-8'}>{children}</div>
      </div>
    </InView>
  )
}

function FloorPlan() {
  const stroke = { stroke: 'currentColor', fill: 'none', vectorEffect: 'non-scaling-stroke' }
  return (
    <svg viewBox="0 0 400 280" className="hv-draw w-full h-auto text-ink/70" aria-hidden="true">
      <rect x="8" y="8" width="384" height="264" pathLength="1" strokeWidth="2.5" {...stroke} />
      <line x1="210" y1="8" x2="210" y2="150" pathLength="1" strokeWidth="1.5" {...stroke} />
      <line x1="8" y1="170" x2="150" y2="170" pathLength="1" strokeWidth="1.5" {...stroke} />
      <line x1="190" y1="170" x2="300" y2="170" pathLength="1" strokeWidth="1.5" {...stroke} />
      <line x1="300" y1="170" x2="300" y2="272" pathLength="1" strokeWidth="1.5" {...stroke} />
      <path d="M150 170 A40 40 0 0 1 190 130" pathLength="1" strokeWidth="1" {...stroke} />
      <path d="M340 272 A36 36 0 0 1 376 236" pathLength="1" strokeWidth="1" {...stroke} />
      <line x1="60" y1="8" x2="140" y2="8" pathLength="1" strokeWidth="5" stroke="#FAF8F4" fill="none" />
      <line x1="60" y1="14" x2="140" y2="14" pathLength="1" strokeWidth="1" {...stroke} />
      <line x1="260" y1="8" x2="340" y2="8" pathLength="1" strokeWidth="5" stroke="#FAF8F4" fill="none" />
      <line x1="260" y1="14" x2="340" y2="14" pathLength="1" strokeWidth="1" {...stroke} />
      {[
        { x: 352, y: 228, n: 1, d: 'hv-d5' },
        { x: 250, y: 222, n: 2, d: 'hv-d6' },
        { x: 100, y: 90, n: 3, d: 'hv-d7' },
      ].map((m) => (
        <g key={m.n} className={`hv-dot ${m.d}`} style={{ transformOrigin: `${m.x}px ${m.y}px` }}>
          <circle cx={m.x} cy={m.y} r="15" fill="#0E5A54" />
          <text x={m.x} y={m.y + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">{m.n}</text>
        </g>
      ))}
    </svg>
  )
}

function Scale({ fill, delay }) {
  return (
    <div className="flex gap-1" dir="ltr" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className="relative h-2 w-7 bg-ink/10 overflow-hidden">
          {n <= fill && <span className={`hv-bar absolute inset-0 bg-petrol ${delay}`} />}
        </span>
      ))}
    </div>
  )
}

export default function BelowHeroA({ topProperties = [] }) {
  const { t } = useTranslation()
  const chips = [t('trust.chipAnonymous'), t('trust.chipModerated'), t('trust.chipFree')]

  return (
    <div className="hv-grid-bg">
      {/* entry: two actions, side by side, divided by a rule */}
      <InView as="section" className="max-w-6xl mx-auto px-5 lg:px-8 pt-14">
        <div className="grid md:grid-cols-2 border-y border-ink/20">
          {[CTA.write, CTA.read].map((c, i) => (
            <div key={c.to} className={`py-8 md:px-8 ${i === 0 ? 'md:pr-0' : 'md:pl-0 border-t md:border-t-0 md:border-r border-ink/20'}`}>
              <h3 className="font-heading font-bold text-xl text-ink">{c.title}</h3>
              <p className="mt-1.5 text-muted leading-relaxed">{c.text}</p>
              <Link to={c.to} className={`mt-4 ${ACTION}`}>
                {i === 0 ? t('hero.ctaWrite') : t('hero.ctaSearch')}
                <LineArrowLeft width="18" height="18" />
              </Link>
            </div>
          ))}
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-ink/80">
          {chips.map((c) => (
            <li key={c} className="inline-flex items-center gap-1.5"><LineCheck className="text-petrol" width="15" height="15" />{c}</li>
          ))}
        </ul>
        <p className="mt-12 max-w-3xl border-r-4 border-petrol pr-5 text-xl lg:text-2xl leading-relaxed text-ink">
          <strong className="font-heading font-extrabold">{t('coldStart.headline')}.</strong>{' '}
          <span className="text-ink/75">{t('coldStart.subline')}</span>{' '}
          <Link to="/write-review" className="font-heading font-bold text-petrol underline underline-offset-4">{t('coldStart.cta')}</Link>
        </p>
      </InView>

      <Sheet index="01" heading={HOW.heading} intro={HOW.intro}>
        <ol className="grid sm:grid-cols-3 gap-8 sm:gap-6">
          {HOW.steps.map((s, i) => (
            <li key={s.title} className="relative">
              <span className="font-heading font-black text-5xl text-petrol/25" dir="ltr">{i + 1}</span>
              <span className={`hv-rule hv-d${i + 1} block h-0.5 bg-petrol mt-2 w-16`} />
              <h3 className="mt-4 font-heading font-bold text-lg text-ink">{s.title}</h3>
              <p className="mt-1.5 text-muted leading-relaxed">{s.text}</p>
            </li>
          ))}
        </ol>
      </Sheet>

      <Sheet index="02" heading={WHY.heading} intro={WHY.intro}>
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] gap-10 items-start">
          <ol className="divide-y divide-ink/15 border-y border-ink/15">
            {WHY.boxes.map((b, i) => (
              <li key={b.key} className="py-6 grid grid-cols-[2.25rem_minmax(0,1fr)] gap-4">
                <span className="grid place-items-center w-8 h-8 rounded-full bg-petrol text-white font-bold text-sm" dir="ltr">{i + 1}</span>
                <div>
                  <h3 className="font-heading font-bold text-lg text-ink">{b.title}</h3>
                  <p className="mt-2 text-ink/70 leading-relaxed"><span className="font-bold text-muted">היום. </span>{b.today}</p>
                  <p className="mt-1.5 text-ink leading-relaxed"><span className="font-bold text-petrol">בדירגון. </span>{b.withUs}</p>
                </div>
              </li>
            ))}
          </ol>
          <figure className="lg:sticky lg:top-28">
            <FloorPlan />
          </figure>
        </div>
      </Sheet>

      <Sheet index="03" heading={REVIEW.heading} intro={REVIEW.intro}>
        <dl className="border-t border-ink/20">
          {REVIEW.cats.map((c, i) => (
            <div key={c.key} className="py-5 border-b border-ink/15 grid sm:grid-cols-[minmax(0,1fr)_auto] gap-3 sm:gap-8 items-center">
              <div>
                <dt className="font-heading font-bold text-lg text-ink">{c.name}</dt>
                <dd className="mt-1 text-muted leading-relaxed">{c.line}</dd>
              </div>
              <Scale fill={5} delay={`hv-d${i + 1}`} />
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-muted">{REVIEW.scale}</p>
        <p className="mt-5 text-ink text-lg leading-relaxed">{REVIEW.closing}</p>
      </Sheet>

      <Sheet index="04" heading={WHO.heading}>
        <p className="text-xl lg:text-2xl leading-relaxed text-ink">{WHO.body}</p>
        <Link to="/about" className={`mt-6 ${ACTION}`}>
          {WHO.link}
          <LineArrowLeft width="18" height="18" />
        </Link>
      </Sheet>

      <Sheet index="05" heading={QUESTIONS.heading}>
        <dl className="grid md:grid-cols-2 gap-x-10">
          {QUESTIONS.items.map(({ q, a }) => (
            <div key={q} className="py-5 border-t border-ink/15">
              <dt className="font-heading font-bold text-lg text-ink">{q}</dt>
              <dd className="mt-1.5 text-muted leading-relaxed">{a}</dd>
            </div>
          ))}
        </dl>
        <Link to="/faq" className={`mt-6 ${ACTION}`}>
          {QUESTIONS.link}
          <LineArrowLeft width="18" height="18" />
        </Link>
      </Sheet>

      {topProperties.length > 0 && (
        <Sheet index="06" heading={TOP.heading} intro={TOP.intro}>
          <ul className="border-t border-ink/20">
            {topProperties.map((p) => (
              <li key={p.id} className="border-b border-ink/15">
                <Link to={`/property/${p.id}`} className="py-4 flex items-center justify-between gap-4 hover:bg-white/60">
                  <span>
                    <span className="font-heading font-bold text-ink">{p.street} {p.building_number}</span>
                    <span className="text-muted text-sm"> · {p.city}</span>
                  </span>
                  <span className="font-heading font-bold text-petrol" dir="ltr">★ {(p.overall_rating || 0).toFixed(1)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Sheet>
      )}

      <InView as="section" className="max-w-6xl mx-auto px-5 lg:px-8 pt-6 pb-24">
        <div className="hv-rule h-0.5 bg-petrol" />
        <div className="mt-10 grid md:grid-cols-[minmax(0,1fr)_auto] gap-6 md:items-end">
          <div>
            <h2 className="font-heading font-black text-3xl lg:text-4xl text-ink">{CLOSING.heading}</h2>
            <p className="mt-3 max-w-2xl text-muted text-lg leading-relaxed">{CLOSING.line}</p>
          </div>
          <Link to="/write-review" className="inline-flex items-center justify-center gap-2 bg-petrol text-white px-7 py-3.5 font-heading font-bold hover:bg-petrol-700">
            {CLOSING.button}
            <LineArrowLeft width="18" height="18" />
          </Link>
        </div>
      </InView>
    </div>
  )
}
