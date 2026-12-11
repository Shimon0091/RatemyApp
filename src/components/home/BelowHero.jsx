import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import InView from './InView'
import './motion.css'
import { LineArrowLeft, LineCheck, LineEdit, LineSearch } from '../icons/line'
import { CTA, HOW, WHY, REVIEW, WHO, QUESTIONS, TOP, CLOSING } from './homeCopy'

// Everything below the hero: a renter's year as a timeline, large type, and
// one colour band per section so each part reads on its own. Writing a review
// is the lead action. No rounded cards.

const PHASES = ['לפני החתימה', 'בזמן השכירות', 'בסוף השכירות']
const OUTLINE_NUM = { WebkitTextStroke: '1.5px #B9761C', color: 'transparent' }
const WRAP = 'max-w-6xl mx-auto px-5 lg:px-8'

function EntryActions() {
  const { t } = useTranslation()
  const chips = [t('trust.chipAnonymous'), t('trust.chipModerated'), t('trust.chipFree')]
  return (
    <section className="grid md:grid-cols-2">
      <div className="bg-amber-100 px-5 lg:px-10 py-12 md:py-14 flex justify-start md:justify-end">
        <div className="w-full max-w-[34rem]">
          <h2 className="font-heading font-black text-3xl lg:text-4xl text-ink">{CTA.write.title}</h2>
          <p className="mt-2 text-ink/75 text-lg">{CTA.write.text}</p>
          <Link
            to={CTA.write.to}
            className="mt-6 inline-flex items-center gap-2 bg-amber-cta text-white px-7 py-3.5 text-lg font-heading font-bold shadow-[0_12px_28px_-14px_rgba(143,82,0,0.9)] hover:bg-amber-600"
          >
            <LineEdit width="19" height="19" />
            {t('hero.ctaWrite')}
            <LineArrowLeft width="19" height="19" />
          </Link>
        </div>
      </div>
      <div className="bg-white px-5 lg:px-10 py-12 md:py-14 flex justify-start">
        <div className="w-full max-w-[34rem]">
          <h2 className="font-heading font-black text-3xl lg:text-4xl text-ink">{CTA.read.title}</h2>
          <p className="mt-2 text-muted text-lg">{CTA.read.text}</p>
          <Link
            to={CTA.read.to}
            className="mt-6 inline-flex items-center gap-2 border-2 border-petrol text-petrol px-6 py-3 font-heading font-bold hover:bg-petrol-50"
          >
            <LineSearch width="18" height="18" />
            {t('hero.ctaSearch')}
            <LineArrowLeft width="18" height="18" />
          </Link>
          <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-ink/75">
            {chips.map((c) => (
              <span key={c} className="inline-flex items-center gap-1.5"><LineCheck className="text-petrol" width="15" height="15" />{c}</span>
            ))}
          </p>
        </div>
      </div>
    </section>
  )
}

function Timeline() {
  return (
    <InView as="div" className="relative mt-14">
      <span className="hv-rule hidden md:block absolute top-[0.9rem] right-0 left-0 h-0.5 bg-petrol" />
      <span className="hv-rule-y md:hidden absolute top-2 bottom-2 right-[0.9rem] w-0.5 bg-petrol" />
      <ol className="relative grid md:grid-cols-3 gap-10 md:gap-8">
        {WHY.boxes.map((b, i) => (
          <li key={b.key} className="relative pr-12 md:pr-0">
            <span className={`hv-dot hv-d${i * 2 + 2} absolute md:static right-0 grid place-items-center w-[1.8rem] h-[1.8rem] rounded-full bg-white border-2 border-petrol`}>
              <span className="w-2.5 h-2.5 rounded-full bg-amber" />
            </span>
            <p className="md:mt-5 text-sm font-bold text-amber-600">{PHASES[i]}</p>
            <h3 className="mt-1 font-heading font-extrabold text-2xl text-ink">{b.title}</h3>
            <p className="mt-3 text-ink/65 leading-relaxed">{b.today}</p>
            <p className="mt-3 pt-3 border-t border-petrol/20 text-ink leading-relaxed">
              <span className="font-bold text-petrol">בדירגון: </span>{b.withUs}
            </p>
          </li>
        ))}
      </ol>
    </InView>
  )
}

export default function BelowHero({ topProperties = [] }) {
  return (
    <div className="bg-canvas">
      <EntryActions />

      {/* why: the renter's year, on a light petrol band */}
      <section className="bg-petrol-50 border-t border-petrol/10">
        <div className={`${WRAP} py-20 lg:py-24`}>
          <h2 className="max-w-3xl font-heading font-black text-3xl lg:text-5xl leading-[1.15] text-ink">{WHY.heading}</h2>
          <p className="mt-5 max-w-2xl text-ink/70 text-lg leading-relaxed">{WHY.intro}</p>
          <Timeline />
        </div>
      </section>

      {/* how it works */}
      <section className="hv-field-bg">
        <div className={`${WRAP} py-20`}>
          <h2 className="font-heading font-extrabold text-2xl lg:text-3xl text-ink">{HOW.heading}</h2>
          <ol className="mt-8 grid sm:grid-cols-3 gap-8">
            {HOW.steps.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="font-heading font-black text-6xl leading-none" style={OUTLINE_NUM} dir="ltr">{i + 1}</span>
                <span>
                  <span className="block font-heading font-bold text-lg text-ink">{s.title}</span>
                  <span className="block mt-1 text-muted leading-relaxed">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* what a review tells: big type rows on sand */}
      <section className="bg-sand">
        <div className={`${WRAP} py-20 lg:py-24 grid lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-8`}>
          <div>
            <h2 className="font-heading font-extrabold text-3xl lg:text-4xl text-ink">{REVIEW.heading}</h2>
            <p className="mt-3 text-muted text-lg">{REVIEW.intro}</p>
            <p className="mt-6 text-ink leading-relaxed">{REVIEW.closing}</p>
            <p className="mt-2 text-sm text-muted">{REVIEW.scale}</p>
          </div>
          <ul>
            {REVIEW.cats.map((c, i) => (
              <InView as="li" key={c.key} className="py-5">
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-6">
                  <span className="font-heading font-black text-2xl lg:text-[2rem] text-ink">{c.name}</span>
                  <span className="text-muted sm:text-left">{c.line}</span>
                </div>
                <span className={`hv-rule hv-d${i + 1} block mt-4 h-0.5 bg-amber/60`} />
              </InView>
            ))}
          </ul>
        </div>
      </section>

      {/* who: deep petrol band */}
      <section className="bg-petrol text-white">
        <div className="max-w-4xl mx-auto px-5 lg:px-8 py-20 lg:py-24">
          <InView as="figure" className="relative pr-8">
            <span className="hv-rule-y absolute right-0 top-0 bottom-0 w-1 bg-amber" />
            <h2 className="font-heading font-extrabold text-2xl">{WHO.heading}</h2>
            <blockquote className="mt-4 text-xl lg:text-[1.65rem] leading-relaxed text-white/95">{WHO.body}</blockquote>
            <Link to="/about" className="mt-6 inline-flex items-center gap-1.5 font-bold text-amber-100 hover:text-white">
              {WHO.link}
              <LineArrowLeft width="16" height="16" />
            </Link>
          </InView>
        </div>
      </section>

      {/* questions */}
      <section className="bg-white">
        <div className={`${WRAP} py-20`}>
          <h2 className="font-heading font-extrabold text-3xl text-ink">{QUESTIONS.heading}</h2>
          <dl className="mt-8 grid md:grid-cols-2 gap-x-14 gap-y-8">
            {QUESTIONS.items.map(({ q, a }) => (
              <div key={q} className="border-r-2 border-petrol/30 pr-5">
                <dt className="font-heading font-bold text-xl text-ink">{q}</dt>
                <dd className="mt-2 text-muted text-lg leading-relaxed">{a}</dd>
              </div>
            ))}
          </dl>
          <Link to="/faq" className="mt-8 inline-flex items-center gap-1.5 font-bold text-petrol">
            {QUESTIONS.link}
            <LineArrowLeft width="16" height="16" />
          </Link>
        </div>
      </section>

      {topProperties.length > 0 && (
        <section className="bg-canvas border-t border-black/5">
          <div className={`${WRAP} py-16`}>
            <h2 className="font-heading font-extrabold text-3xl text-ink">{TOP.heading}</h2>
            <p className="mt-2 text-muted">{TOP.intro}</p>
            <div className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
              {topProperties.map((p) => (
                <Link key={p.id} to={`/property/${p.id}`} className="group">
                  <span className="font-heading font-bold text-lg text-ink group-hover:text-petrol">{p.street} {p.building_number}</span>
                  <span className="text-muted text-sm"> · {p.city} · </span>
                  <span className="font-bold text-amber-600" dir="ltr">★ {(p.overall_rating || 0).toFixed(1)}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* closing: warm band, the lead action again */}
      <InView as="section" className="bg-amber-100">
        <div className="max-w-4xl mx-auto px-5 lg:px-8 py-20 lg:py-24 text-center">
          <h2 className="font-heading font-black text-3xl lg:text-5xl leading-tight text-ink">{CLOSING.heading}</h2>
          <p className="mt-4 text-ink/75 text-lg leading-relaxed">{CLOSING.line}</p>
          <Link
            to="/write-review"
            className="mt-8 inline-flex items-center gap-2 bg-amber-cta text-white px-8 py-4 text-lg font-heading font-bold shadow-[0_12px_28px_-14px_rgba(143,82,0,0.9)] hover:bg-amber-600"
          >
            <LineEdit width="19" height="19" />
            {CLOSING.button}
            <LineArrowLeft width="19" height="19" />
          </Link>
        </div>
      </InView>
    </div>
  )
}
