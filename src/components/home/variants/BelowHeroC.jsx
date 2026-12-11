import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import InView from './InView'
import './motion.css'
import { LineArrowLeft, LineCheck } from '../../icons/line'
import { CTA, HOW, WHY, REVIEW, WHO, QUESTIONS, TOP, CLOSING } from '../homeCopy'

// Option ג: a renter's year as a timeline. One line runs through the
// rental, from the visit to the deposit; points appear along it. Large
// type carries the rest. Soft colour field behind, no boxes.

const PHASES = ['לפני החתימה', 'בזמן השכירות', 'בסוף השכירות']

const OUTLINE_NUM = { WebkitTextStroke: '1.5px #0E5A54', color: 'transparent' }

function Timeline() {
  return (
    <InView as="div" className="relative mt-14">
      {/* desktop: horizontal line */}
      <span className="hv-rule hidden md:block absolute top-[0.9rem] right-0 left-0 h-0.5 bg-petrol" />
      {/* phone: vertical line */}
      <span className="hv-rule-y md:hidden absolute top-2 bottom-2 right-[0.9rem] w-0.5 bg-petrol" />
      <ol className="relative grid md:grid-cols-3 gap-10 md:gap-8">
        {WHY.boxes.map((b, i) => (
          <li key={b.key} className="relative pr-12 md:pr-0">
            <span className={`hv-dot hv-d${i * 2 + 2} absolute md:static right-0 grid place-items-center w-[1.8rem] h-[1.8rem] rounded-full bg-canvas border-2 border-petrol`}>
              <span className="w-2.5 h-2.5 rounded-full bg-petrol" />
            </span>
            <p className="md:mt-5 text-sm font-bold text-petrol">{PHASES[i]}</p>
            <h3 className="mt-1 font-heading font-extrabold text-2xl text-ink">{b.title}</h3>
            <p className="mt-3 text-ink/65 leading-relaxed">{b.today}</p>
            <p className="mt-3 pt-3 border-t border-ink/15 text-ink leading-relaxed">
              <span className="font-bold text-petrol">בדירגון: </span>{b.withUs}
            </p>
          </li>
        ))}
      </ol>
    </InView>
  )
}

export default function BelowHeroC({ topProperties = [] }) {
  const { t } = useTranslation()
  const chips = [t('trust.chipAnonymous'), t('trust.chipModerated'), t('trust.chipFree')]

  return (
    <div className="hv-field-bg">
      {/* entry: two big text links */}
      <section className="max-w-6xl mx-auto px-5 lg:px-8 pt-16">
        <div className="grid md:grid-cols-2 gap-10">
          {[CTA.write, CTA.read].map((c, i) => (
            <Link key={c.to} to={c.to} className="group">
              <span className="flex items-center gap-3 font-heading font-black text-3xl lg:text-4xl text-ink group-hover:text-petrol">
                {c.title}
                <LineArrowLeft className="shrink-0 transition-transform group-hover:-translate-x-2" width="30" height="30" />
              </span>
              <span className="mt-2 block text-muted text-lg">{c.text}</span>
              <span className="mt-2 block text-sm font-bold text-petrol">{i === 0 ? t('hero.ctaWrite') : t('hero.ctaSearch')}</span>
            </Link>
          ))}
        </div>
        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-ink/75">
          {chips.map((c) => (
            <span key={c} className="inline-flex items-center gap-1.5"><LineCheck className="text-petrol" width="15" height="15" />{c}</span>
          ))}
        </p>
      </section>

      {/* why: the renter's year */}
      <section className="max-w-6xl mx-auto px-5 lg:px-8 pt-24">
        <h2 className="max-w-3xl font-heading font-black text-3xl lg:text-5xl leading-[1.15] text-ink">{WHY.heading}</h2>
        <p className="mt-5 max-w-2xl text-muted text-lg leading-relaxed">{WHY.intro}</p>
        <Timeline />
      </section>

      {/* how it works: outlined numerals */}
      <section className="max-w-6xl mx-auto px-5 lg:px-8 pt-24">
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
      </section>

      {/* what a review tells: big type rows */}
      <section className="max-w-6xl mx-auto px-5 lg:px-8 pt-24">
        <div className="grid lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-8">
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
                <span className={`hv-rule hv-d${i + 1} block mt-4 h-px bg-ink/25`} />
              </InView>
            ))}
          </ul>
        </div>
      </section>

      {/* who: a quote with a rule */}
      <section className="max-w-4xl mx-auto px-5 lg:px-8 pt-24">
        <InView as="figure" className="relative pr-8">
          <span className="hv-rule-y absolute right-0 top-0 bottom-0 w-1 bg-petrol" />
          <h2 className="font-heading font-extrabold text-2xl text-ink">{WHO.heading}</h2>
          <blockquote className="mt-4 text-xl lg:text-[1.65rem] leading-relaxed text-ink">{WHO.body}</blockquote>
          <Link to="/about" className="mt-6 inline-flex items-center gap-1.5 font-bold text-petrol">
            {WHO.link}
            <LineArrowLeft width="16" height="16" />
          </Link>
        </InView>
      </section>

      {/* questions: two columns of plain text */}
      <section className="max-w-6xl mx-auto px-5 lg:px-8 pt-24">
        <h2 className="font-heading font-extrabold text-3xl text-ink">{QUESTIONS.heading}</h2>
        <dl className="mt-8 grid md:grid-cols-2 gap-x-14 gap-y-8">
          {QUESTIONS.items.map(({ q, a }) => (
            <div key={q}>
              <dt className="font-heading font-bold text-xl text-ink">{q}</dt>
              <dd className="mt-2 text-muted text-lg leading-relaxed">{a}</dd>
            </div>
          ))}
        </dl>
        <Link to="/faq" className="mt-8 inline-flex items-center gap-1.5 font-bold text-petrol">
          {QUESTIONS.link}
          <LineArrowLeft width="16" height="16" />
        </Link>
      </section>

      {topProperties.length > 0 && (
        <section className="max-w-6xl mx-auto px-5 lg:px-8 pt-24">
          <h2 className="font-heading font-extrabold text-3xl text-ink">{TOP.heading}</h2>
          <p className="mt-2 text-muted">{TOP.intro}</p>
          <div className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
            {topProperties.map((p) => (
              <Link key={p.id} to={`/property/${p.id}`} className="group">
                <span className="font-heading font-bold text-lg text-ink group-hover:text-petrol">{p.street} {p.building_number}</span>
                <span className="text-muted text-sm"> · {p.city} · </span>
                <span className="font-bold text-petrol" dir="ltr">★ {(p.overall_rating || 0).toFixed(1)}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* closing: centred big type */}
      <InView as="section" className="max-w-4xl mx-auto px-5 lg:px-8 py-28 text-center">
        <h2 className="font-heading font-black text-3xl lg:text-5xl leading-tight text-ink">{CLOSING.heading}</h2>
        <p className="mt-4 text-muted text-lg leading-relaxed">{CLOSING.line}</p>
        <Link to="/write-review" className="mt-8 inline-flex flex-col items-center font-heading font-bold text-xl text-petrol">
          <span className="inline-flex items-center gap-2">
            {CLOSING.button}
            <LineArrowLeft width="20" height="20" />
          </span>
          <span className="hv-rule hv-d2 mt-1 h-0.5 w-full bg-petrol" />
        </Link>
      </InView>
    </div>
  )
}
