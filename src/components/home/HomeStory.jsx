import { Link } from 'react-router-dom'
import {
  LineClock, LineWrench, LineLock, LineChat, LineShekel,
  LineUsers, LineArrowLeft, LineEdit,
} from '../icons/line'

// Home-page sections below "how it works": why, what a review tells you,
// who we are, short questions, closing band. Copy approved per facts.md rows.

const WHY = {
  heading: 'שנה בדירה היא החלטה גדולה. כדאי לדעת למה נכנסים.',
  intro: 'דירגון נבנה כדי ששוכרים יוכלו לשתף את מה שגילו רק אחרי שגרו בדירה.',
  boxes: [
    {
      Icon: LineClock,
      title: 'ביקור קצר, חוזה ארוך',
      today: 'מבקרים בדירה כמה דקות וחותמים על חוזה לשנה.',
      withUs: 'שוכרים שגרו בדירה כותבים מה למדו, כדי שהשוכר הבא יידע.',
    },
    {
      Icon: LineWrench,
      title: 'בעל דירה שעונה ומתקן',
      today: 'קשה לדעת אם בעל הדירה עונה ומטפל בתקלות, עד שמשהו מתקלקל.',
      withUs: 'שוכרים מדרגים תחזוקה ותקשורת עם בעל הדירה.',
    },
    {
      Icon: LineLock,
      title: 'הפיקדון חוזר?',
      today: 'הפיקדון נשאר אצל בעל הדירה, ורק בסוף מגלים אם יוחזר.',
      withUs: 'שוכרים מדרגים גם את החזרת הפיקדון.',
    },
  ],
}

const REVIEW = {
  heading: 'מה אפשר ללמוד מביקורת?',
  intro: 'כל ביקורת מדרגת ארבעה נושאים:',
  closing: 'ולצד הדירוג, אפשר לכתוב במילים שלכם איך היה לגור שם.',
  cats: [
    { Icon: LineWrench, name: 'תחזוקה', line: 'איך מטופלות תקלות ותיקונים בדירה.' },
    { Icon: LineChat, name: 'תקשורת עם בעל הדירה', line: 'האם קל לדבר איתו והאם הוא עונה.' },
    { Icon: LineShekel, name: 'תמורה למחיר', line: 'האם הדירה שווה את שכר הדירה.' },
    { Icon: LineLock, name: 'החזרת פיקדון', line: 'האם הפיקדון הוחזר בסוף השכירות.' },
  ],
}

const WHO = {
  heading: 'מי אנחנו',
  body: 'אנחנו מהנדסים שגרים בתל אביב, ושוכרים בעצמנו. לפני שמזמינים בעל מקצוע בודקים מה אחרים כתבו עליו. בנינו את דירגון כדי שאפשר יהיה לבדוק כך גם דירה. דירגון הוא פרויקט עצמאי, לא שייך למתווכים או לבעלי דירות.',
  link: 'עוד עלינו',
}

const QUESTIONS = {
  heading: 'שאלות קצרות',
  link: 'לכל השאלות הנפוצות',
  items: [
    { q: 'האם השם שלי יוצג ליד הביקורת?', a: 'לא. שמכם לא מוצג באתר.' },
    { q: 'כמה זה עולה?', a: 'כלום. קוראים וכותבים ביקורות בחינם, בלי כרטיס אשראי.' },
    { q: 'האם דירגון שייך למתווכים או לבעלי דירות?', a: 'לא. דירגון הוא פרויקט עצמאי שנבנה על ידי שוכרים.' },
    { q: 'מה קורה אחרי ששלחתי ביקורת?', a: 'כל ביקורת נבדקת לפני הפרסום, ועולה לאתר רק אחרי שאושרה.' },
  ],
}

const CLOSING = {
  heading: 'גרתם בדירה שכורה? יש לכם מה לספר.',
  line: 'ספרו על התחזוקה, על התקשורת עם בעל הדירה ועל הפיקדון, ועזרו למי שמחפש דירה אחריכם. בחינם, ושמכם לא מוצג באתר.',
  button: 'לכתיבת ביקורת',
}

function SectionHead({ heading, intro }) {
  return (
    <div className="reveal text-center max-w-2xl mx-auto">
      <h2 className="font-heading font-extrabold text-3xl lg:text-4xl text-ink">{heading}</h2>
      {intro && <p className="mt-3 text-muted text-lg leading-relaxed">{intro}</p>}
    </div>
  )
}

export function WhySection() {
  return (
    <section id="why" className="py-20 lg:py-24 bg-white border-y border-black/5">
      <div className="max-w-6xl mx-auto px-5 lg:px-8">
        <SectionHead heading={WHY.heading} intro={WHY.intro} />
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {WHY.boxes.map(({ Icon, title, today, withUs }) => (
            <article key={title} className="reveal lift bg-canvas rounded-2xl border border-black/5 p-7">
              <span className="grid place-items-center w-12 h-12 rounded-xl bg-petrol-50 text-petrol">
                <Icon width="24" height="24" />
              </span>
              <h3 className="mt-5 font-heading font-bold text-xl text-ink">{title}</h3>
              <dl className="mt-4 space-y-3">
                <div>
                  <dt className="text-sm font-bold text-muted">היום</dt>
                  <dd className="mt-0.5 text-ink/80 leading-relaxed">{today}</dd>
                </div>
                <div className="border-t border-black/10 pt-3">
                  <dt className="text-sm font-bold text-petrol">בדירגון</dt>
                  <dd className="mt-0.5 text-ink leading-relaxed font-medium">{withUs}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function ReviewContentsSection() {
  return (
    <section id="what-a-review-tells" className="py-20 lg:py-24">
      <div className="max-w-6xl mx-auto px-5 lg:px-8 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-14 items-center">
        <div className="reveal text-right">
          <h2 className="font-heading font-extrabold text-3xl lg:text-4xl text-ink">{REVIEW.heading}</h2>
          <p className="mt-3 text-muted text-lg leading-relaxed">{REVIEW.intro}</p>
          <p className="mt-4 text-ink leading-relaxed">{REVIEW.closing}</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {REVIEW.cats.map(({ Icon, name, line }) => (
            <div key={name} className="reveal bg-white rounded-2xl shadow-card border border-black/5 p-6 flex gap-4">
              <span className="grid place-items-center shrink-0 w-11 h-11 rounded-xl bg-amber-100 text-amber-600">
                <Icon width="22" height="22" />
              </span>
              <div>
                <h3 className="font-heading font-bold text-lg text-ink">{name}</h3>
                <p className="mt-1 text-muted leading-relaxed">{line}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function WhoSection() {
  return (
    <section id="who" className="pb-20 lg:pb-24">
      <div className="max-w-4xl mx-auto px-5 lg:px-8">
        <div className="reveal bg-white rounded-2xl shadow-card border border-black/5 p-8 lg:p-10 flex flex-col sm:flex-row gap-6 items-start">
          <span className="grid place-items-center shrink-0 w-14 h-14 rounded-2xl bg-petrol text-white">
            <LineUsers width="28" height="28" />
          </span>
          <div>
            <h2 className="font-heading font-extrabold text-2xl lg:text-3xl text-ink">{WHO.heading}</h2>
            <p className="mt-3 text-ink/85 text-lg leading-relaxed">{WHO.body}</p>
            <Link to="/about" className="mt-4 inline-flex items-center gap-1.5 font-bold text-petrol hover:underline">
              {WHO.link}
              <LineArrowLeft width="16" height="16" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export function ShortQuestionsSection() {
  return (
    <section id="questions" className="py-20 lg:py-24 bg-white border-y border-black/5">
      <div className="max-w-5xl mx-auto px-5 lg:px-8">
        <SectionHead heading={QUESTIONS.heading} />
        <div className="mt-10 grid md:grid-cols-2 gap-5">
          {QUESTIONS.items.map(({ q, a }) => (
            <div key={q} className="reveal bg-canvas rounded-2xl border border-black/5 p-6">
              <h3 className="font-heading font-bold text-lg text-ink">{q}</h3>
              <p className="mt-2 text-muted leading-relaxed">{a}</p>
            </div>
          ))}
        </div>
        <div className="reveal mt-8 text-center">
          <Link to="/faq" className="inline-flex items-center gap-1.5 font-bold text-petrol hover:underline">
            {QUESTIONS.link}
            <LineArrowLeft width="16" height="16" />
          </Link>
        </div>
      </div>
    </section>
  )
}

export function ClosingBand() {
  return (
    <section className="py-16 lg:py-20 bg-sand">
      <div className="max-w-5xl mx-auto px-5 lg:px-8">
        <div className="reveal flex flex-col md:flex-row md:items-center justify-between gap-6 text-right">
          <div className="max-w-2xl">
            <h2 className="font-heading font-black text-2xl lg:text-3xl text-ink">{CLOSING.heading}</h2>
            <p className="mt-3 text-muted text-lg leading-relaxed">{CLOSING.line}</p>
          </div>
          <Link
            to="/write-review"
            className="btn shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-cta text-white px-7 py-3.5 font-bold shadow-[0_10px_24px_-8px_rgba(224,152,46,0.8)] hover:bg-amber-600"
          >
            <LineEdit width="18" height="18" />
            {CLOSING.button}
            <LineArrowLeft width="18" height="18" />
          </Link>
        </div>
      </div>
    </section>
  )
}
