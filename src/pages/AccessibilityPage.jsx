import Seo from '../components/Seo'
import Header from '../components/Header'
import Footer from '../components/Footer'
import PageHero from '../components/PageHero'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { LineUsers } from '../components/icons/line'

// Same contact channel as the contact page.
const CONTACT_EMAIL = 'shimon@frame-5.com'

function Section({ title, children }) {
  return (
    <section className="mt-8 first:mt-0">
      <h2 className="font-heading font-bold text-xl text-ink mb-3">{title}</h2>
      <div className="space-y-3 text-muted leading-relaxed">{children}</div>
    </section>
  )
}

// Accessibility statement. Every line under "what the site has" was checked
// on the site itself before publishing; do not add a claim that was not.
export default function AccessibilityPage() {
  useScrollReveal([])

  return (
    <div className="bg-canvas text-ink font-body min-h-screen flex flex-col overflow-x-hidden">
      <Seo
        title="הצהרת נגישות - דירגון"
        description="הצהרת הנגישות של דירגון: מה כבר נגיש באתר, מה עוד לא נבדק, ואיך פונים אלינו."
      />
      <Header />

      <PageHero
        icon={LineUsers}
        title="הצהרת נגישות"
        subtitle="אנחנו רוצים שכל אחד יוכל להשתמש בדירגון."
        meta="עדכון אחרון: דצמבר 2026"
      />

      <main id="main-content" className="flex-1">
        <div className="max-w-4xl mx-auto px-5 lg:px-8 -mt-8 lg:-mt-12 pb-20">
          <div className="reveal bg-white rounded-2xl shadow-card border border-black/5 p-8 lg:p-12" dir="rtl">
            <Section title="1. כללי">
              <p>
                דירגון הוא אתר שבו שוכרים כותבים ביקורת על דירה שגרו בה. חשוב לנו שגם אנשים עם מוגבלות
                יוכלו לקרוא ולכתוב בו. אנחנו פועלים להתאים את האתר לתקן הישראלי 5568, שמבוסס על הנחיות
                WCAG 2.0 ברמה AA.
              </p>
            </Section>

            <Section title="2. מה כבר יש באתר">
              <ul className="list-disc pr-6 space-y-2">
                <li>האתר כתוב בעברית, מימין לשמאל, והשפה מוגדרת בדף, כדי שקורא מסך יקרא אותו נכון.</li>
                <li>בראש כל דף יש קישור «דלג לתוכן הראשי», שמופיע כשמנווטים במקלדת.</li>
                <li>אפשר לעבור בין הקישורים והכפתורים במקלדת, בעזרת המקש Tab.</li>
                <li>האתר מתאים את עצמו למסך של טלפון ושל מחשב.</li>
              </ul>
            </Section>

            <Section title="3. מה עוד לא נבדק">
              <p>
                עוד לא נעשתה לאתר בדיקת נגישות מלאה. ייתכן שיש בו חלקים שעדיין לא נגישים במלואם.
                אנחנו ממשיכים לשפר את האתר, ומטפלים בכל בעיה שמגיעה אלינו.
              </p>
            </Section>

            <Section title="4. נתקלתם בבעיה?">
              <p>
                כתבו לנו באיזה דף זה קרה ומה לא עבד, ונטפל בזה. רכז הנגישות: שמעון.
              </p>
              <p>
                אימייל:{' '}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  dir="ltr"
                  className="text-petrol hover:text-petrol-700 font-semibold hover:underline"
                >
                  {CONTACT_EMAIL}
                </a>
              </p>
            </Section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
