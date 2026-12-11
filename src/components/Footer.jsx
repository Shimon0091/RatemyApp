import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Icon from './icons'
import { CONSENT_OPEN_EVENT } from '../lib/analytics'

export default function Footer() {
  const { t } = useTranslation()
  const currentYear = new Date().getFullYear()

  // Re-open the cookie banner so a user can review or withdraw consent at any
  // time — as easily as it was given (Amendment 13 §8C symmetry).
  const openCookieConsent = () => {
    window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))
  }

  return (
    <footer className="bg-petrol-700 text-white mt-auto font-body">
      <div className="max-w-6xl mx-auto px-5 lg:px-8 py-16">
        <div className="grid md:grid-cols-4 gap-10">
          {/* Brand & Description */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5">
              <span className="grid place-items-center w-9 h-9 rounded-xl bg-white/10">
                <Icon.Home className="w-[18px] h-[18px]" />
              </span>
              <span className="text-2xl font-heading font-extrabold">{t('app.name')}</span>
            </div>
            <p className="mt-4 text-white/70 leading-relaxed text-sm">
              {t('footer.description')}
            </p>
            {/* Social links return when the real Diragon pages exist; until then
                no icon points at a generic network home page. */}
          </div>

          {/* Product / Quick links */}
          <div>
            <h4 className="font-heading font-bold mb-4">{t('footer.quickLinks')}</h4>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li><Link to="/" className="hover:text-white transition-colors">{t('nav.home')}</Link></li>
              <li><Link to="/search" className="hover:text-white transition-colors">{t('footer.searchProperties')}</Link></li>
              <li><Link to="/write-review" className="hover:text-white transition-colors">{t('nav.writeReview')}</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">{t('nav.login')}</Link></li>
            </ul>
          </div>

          {/* Company / About */}
          <div>
            <h4 className="font-heading font-bold mb-4">{t('nav.about')}</h4>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li><Link to="/about" className="hover:text-white transition-colors">{t('nav.about')}</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">{t('footer.faq')}</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">{t('footer.contact')}</Link></li>
            </ul>
          </div>

          {/* Legal / Information */}
          <div>
            <h4 className="font-heading font-bold mb-4">{t('footer.information')}</h4>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li><Link to="/terms" className="hover:text-white transition-colors">{t('footer.terms')}</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition-colors">{t('footer.privacy')}</Link></li>
              <li><Link to="/accessibility" className="hover:text-white transition-colors">{t('footer.accessibility')}</Link></li>
              <li>
                <button
                  type="button"
                  onClick={openCookieConsent}
                  className="text-right hover:text-white transition-colors"
                >
                  {t('footer.manageCookies')}
                </button>
              </li>
              <li><Link to="/contact" className="hover:text-white transition-colors">{t('footer.contact')}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 text-white/60 text-sm text-center">
          © {currentYear} {t('app.name')}. {t('footer.allRights')}
        </div>
      </div>
    </footer>
  )
}
