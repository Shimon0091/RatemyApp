import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import InView from './InView'
import './motion.css'
import { useActiveStep } from '../../../hooks/useInView'
import { LineArrowLeft, LineCheck, LineWrench, LineChat, LineShekel, LineLock } from '../../icons/line'
import { CTA, HOW, WHY, REVIEW, WHO, QUESTIONS, TOP, CLOSING } from '../homeCopy'

// Option ב: a scroll story. A building drawn in lines stays in place while
// the text scrolls; each step lights its own windows. Full-width bands of
// type, divided by rules; questions open and close. No cards.

const CAT_ICONS = { maintenance: LineWrench, communication: LineChat, value: LineShekel, deposit: LineLock }

// windows lit per story step: [col,row] on a 4x5 facade
const LIT = [
  [[1, 4], [2, 4]],
  [[0, 2], [1, 2], [2, 2], [3, 2], [0, 3], [3, 3]],
  [[0, 0], [1, 0], [2, 0], [3, 0], [1, 1], [2, 1]],
]

function Building({ step }) {
  const lit = new Set(LIT[step].map(([c, r]) => `${c}-${r}`))
  return (
    <svg viewBox="0 0 260 340" className="hv-draw w-full max-w-[22rem] h-auto mx-auto" aria-hidden="true">
      <rect x="30" y="30" width="200" height="290" pathLength="1" fill="none" stroke="#15211F" strokeWidth="2" />
      <line x1="10" y1="320" x2="250" y2="320" pathLength="1" stroke="#15211F" strokeWidth="2" />
      <line x1="30" y1="30" x2="130" y2="8" pathLength="1" stroke="#15211F" strokeWidth="1.5" />
      <line x1="230" y1="30" x2="130" y2="8" pathLength="1" stroke="#15211F" strokeWidth="1.5" />
      {Array.from({ length: 5 }).map((_, r) =>
        Array.from({ length: 4 }).map((__, c) => {
          const on = lit.has(`${c}-${r}`)
          const isDoor = r === 4 && (c === 1 || c === 2)
          return (
            <rect
              key={`${c}-${r}`}
              className="hv-win"
              pathLength="1"
              x={46 + c * 44}
              y={isDoor ? 262 : 48 + r * 52}
              width="32"
              height={isDoor ? 58 : 34}
              fill={on ? '#0E5A54' : '#FAF8F4'}
              stroke="#15211F"
              strokeWidth="1.2"
              opacity={on ? 1 : 0.9}
            />
          )
        }),
      )}
    </svg>
  )
}

function Story() {
  const [setRef, active] = useActiveStep(WHY.boxes.length)
  return (
    <InView as="section" className="max-w-6xl mx-auto px-5 lg:px-8 py-20 lg:py-24">
      <h2 className="max-w-3xl font-heading font-extrabold text-3xl lg:text-[2.6rem] leading-tight text-ink">{WHY.heading}</h2>
      <p className="mt-4 max-w-2xl text-muted text-lg leading-relaxed">{WHY.intro}</p>
      <div className="mt-12 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] gap-10 lg:gap-16">
        <ol>
          {WHY.boxes.map((b, i) => (
            <li
              key={b.key}
              ref={setRef(i)}
              data-step={i}
              className={`py-10 lg:min-h-[55vh] lg:flex lg:flex-col lg:justify-center border-r-2 pr-6 transition-colors duration-500 ${active === i ? 'border-petrol' : 'border-ink/10'}`}
            >
              <span className="font-heading text-sm font-bold text-petrol" dir="ltr">{`0${i + 1}`}</span>
              <h3 className="mt-2 font-heading font-extrabold text-2xl lg:text-3xl text-ink">{b.title}</h3>
              <p className="mt-4 text-lg text-ink/65 leading-relaxed"><span className="font-bold">היום: </span>{b.today}</p>
              <p className="mt-2 text-lg text-ink leading-relaxed"><span className="font-bold text-petrol">בדירגון: </span>{b.withUs}</p>
            </li>
          ))}
        </ol>
        <div className="hidden lg:block">
          <div className="sticky top-28">
            <Building step={active} />
          </div>
        </div>
      </div>
    </InView>
  )
}

export default function BelowHeroB({ topProperties = [] }) {
  const { t } = useTranslation()
  const chips = [t('trust.chipAnonymous'), t('trust.chipModerated'), t('trust.chipFree')]

  return (
    <div className="bg-canvas">
      {/* entry: actions as one band of type */}
      <section className="bg-white border-b border-ink/10">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 py-10 grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-8 md:items-center">
          {[CTA.write, CTA.read].map((c, i) => (
            <Link key={c.to} to={c.to} className="group block">
              <span className="font-heading font-bold text-xl text-ink group-hover:text-petrol">{c.title}</span>
              <span className="block mt-1 text-muted">{c.text}</span>
              <span className="mt-3 inline-flex items-center gap-1.5 font-bold text-petrol">
                {i === 0 ? t('hero.ctaWrite') : t('hero.ctaSearch')}
                <LineArrowLeft className="transition-transform group-hover:-translate-x-1" width="17" height="17" />
              </span>
            </Link>
          ))}
          <ul className="space-y-1.5 text-sm font-semibold text-ink/75">
            {chips.map((c) => (
              <li key={c} className="inline-flex md:flex items-center gap-1.5 ml-4 md:ml-0"><LineCheck className="text-petrol" width="15" height="15" />{c}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* how it works: one line of three steps joined by a drawn rule */}
      <InView as="section" className="max-w-6xl mx-auto px-5 lg:px-8 pt-20">
        <h2 className="font-heading font-extrabold text-2xl lg:text-3xl text-ink">{HOW.heading}</h2>
        <div className="relative mt-10">
          <span className="hv-rule hidden sm:block absolute top-4 right-0 left-0 h-px bg-petrol/40" />
          <ol className="relative grid sm:grid-cols-3 gap-8">
            {HOW.steps.map((s, i) => (
              <li key={s.title}>
                <span className={`hv-dot hv-d${i + 2} grid place-items-center w-8 h-8 rounded-full bg-petrol text-white text-sm font-bold`} dir="ltr">{i + 1}</span>
                <h3 className="mt-4 font-heading font-bold text-lg text-ink">{s.title}</h3>
                <p className="mt-1.5 text-muted leading-relaxed">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </InView>

      <Story />

      {/* what a review tells: four columns divided by vertical rules */}
      <InView as="section" className="border-y border-ink/10 bg-white">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 py-20">
          <div className="max-w-2xl">
            <h2 className="font-heading font-extrabold text-3xl lg:text-4xl text-ink">{REVIEW.heading}</h2>
            <p className="mt-3 text-muted text-lg">{REVIEW.intro}</p>
          </div>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4">
            {REVIEW.cats.map((c, i) => {
              const Icon = CAT_ICONS[c.key]
              return (
                <div key={c.key} className="relative py-6 sm:px-6 first:pr-0">
                  {i > 0 && <span className={`hv-rule-y hv-d${i} hidden lg:block absolute right-0 top-0 bottom-0 w-px bg-ink/15`} />}
                  <Icon className="text-petrol" width="30" height="30" />
                  <h3 className="mt-4 font-heading font-bold text-lg text-ink">{c.name}</h3>
                  <p className="mt-1.5 text-muted leading-relaxed">{c.line}</p>
                </div>
              )
            })}
          </div>
          <p className="mt-8 text-ink text-lg">{REVIEW.closing} <span className="text-muted text-base">({REVIEW.scale})</span></p>
        </div>
      </InView>

      {/* who: large statement */}
      <section className="max-w-4xl mx-auto px-5 lg:px-8 py-24 text-center">
        <h2 className="font-heading text-sm font-bold tracking-[0.15em] text-petrol">{WHO.heading}</h2>
        <p className="mt-6 font-heading font-bold text-2xl lg:text-[2rem] leading-snug text-ink">{WHO.body}</p>
        <Link to="/about" className="mt-8 inline-flex items-center gap-1.5 font-bold text-petrol border-b-2 border-petrol pb-0.5">
          {WHO.link}
          <LineArrowLeft width="16" height="16" />
        </Link>
      </section>

      {/* questions: open and close */}
      <section className="max-w-4xl mx-auto px-5 lg:px-8 pb-20">
        <h2 className="font-heading font-extrabold text-3xl text-ink">{QUESTIONS.heading}</h2>
        <div className="mt-8 border-t border-ink/20">
          {QUESTIONS.items.map(({ q, a }, i) => (
            <details key={q} className="group border-b border-ink/15" open={i === 0}>
              <summary className="cursor-pointer py-5 flex items-center justify-between gap-4 font-heading font-bold text-lg text-ink">
                {q}
                <span className="hv-plus text-2xl leading-none text-petrol" aria-hidden="true">+</span>
              </summary>
              <p className="pb-5 -mt-1 text-muted leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
        <Link to="/faq" className="mt-6 inline-flex items-center gap-1.5 font-bold text-petrol">
          {QUESTIONS.link}
          <LineArrowLeft width="16" height="16" />
        </Link>
      </section>

      {topProperties.length > 0 && (
        <section className="max-w-4xl mx-auto px-5 lg:px-8 pb-20">
          <h2 className="font-heading font-extrabold text-3xl text-ink">{TOP.heading}</h2>
          <p className="mt-2 text-muted">{TOP.intro}</p>
          <ul className="mt-6 border-t border-ink/20">
            {topProperties.map((p) => (
              <li key={p.id} className="border-b border-ink/15">
                <Link to={`/property/${p.id}`} className="py-4 flex items-center justify-between gap-4 group">
                  <span className="font-heading font-bold text-ink group-hover:text-petrol">{p.street} {p.building_number} <span className="font-body font-normal text-muted text-sm">· {p.city}</span></span>
                  <span className="font-bold text-petrol" dir="ltr">★ {(p.overall_rating || 0).toFixed(1)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* closing: dark ink band, one button */}
      <section className="bg-ink text-white">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 py-16 grid md:grid-cols-[minmax(0,1fr)_auto] gap-6 md:items-center">
          <div>
            <h2 className="font-heading font-black text-3xl lg:text-4xl">{CLOSING.heading}</h2>
            <p className="mt-3 max-w-2xl text-white/75 text-lg leading-relaxed">{CLOSING.line}</p>
          </div>
          <Link to="/write-review" className="inline-flex items-center justify-center gap-2 bg-white text-ink px-7 py-3.5 font-heading font-bold hover:bg-petrol-50">
            {CLOSING.button}
            <LineArrowLeft width="18" height="18" />
          </Link>
        </div>
      </section>
    </div>
  )
}
