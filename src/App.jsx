import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { LoadingSpinner } from './components/ui/LoadingSpinner'
import ErrorBoundary from './components/ErrorBoundary'
import CookieBanner from './components/CookieBanner'
import { Analytics } from '@vercel/analytics/react'
import { addressForCounter } from './lib/formStepTracking'
import ReturnAfterLogin from './components/ReturnAfterLogin'
import { useAnalytics } from './hooks/useAnalytics'
import Seo from './components/Seo'

// Account and form pages: a real title, and kept out of search results.
function PrivatePage({ title, children }) {
  return (
    <>
      <Seo title={`${title} - דירגון`} noindex />
      {children}
    </>
  )
}

// Lazy load pages for code splitting
const HomePage = lazy(() => import('./pages/HomePage'))
const PropertyPage = lazy(() => import('./pages/PropertyPage'))
const BuildingPage = lazy(() => import('./pages/BuildingPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const WriteReviewPage = lazy(() => import('./pages/WriteReviewPage'))
const EditReviewPage = lazy(() => import('./pages/EditReviewPage'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const SearchResultsPage = lazy(() => import('./pages/SearchResultsPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const MyReviewsPage = lazy(() => import('./pages/MyReviewsPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const TermsPage = lazy(() => import('./pages/TermsPage'))
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const FaqPage = lazy(() => import('./pages/FaqPage'))
const AccessibilityPage = lazy(() => import('./pages/AccessibilityPage'))

// Loading fallback component
function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      <div className="text-center">
        <LoadingSpinner size="xl" />
        <p className="text-gray-600 mt-4">Loading...</p>
      </div>
    </div>
  )
}

function App() {
  // GA4 page-view tracking + consent-gated load (no-op until user accepts cookies).
  useAnalytics()

  return (
    <ErrorBoundary>
      <AuthProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/property/:id" element={<PropertyPage />} />
            <Route path="/building/:city/:street/:number" element={<BuildingPage />} />
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/login" element={<PrivatePage title="התחברות"><LoginPage /></PrivatePage>} />
            <Route path="/write-review" element={<PrivatePage title="כתיבת ביקורת"><WriteReviewPage /></PrivatePage>} />
            <Route path="/edit-review/:id" element={<PrivatePage title="עריכת ביקורת"><EditReviewPage /></PrivatePage>} />
            <Route path="/profile" element={<PrivatePage title="הפרופיל שלי"><ProfilePage /></PrivatePage>} />
            <Route path="/my-reviews" element={<PrivatePage title="הביקורות שלי"><MyReviewsPage /></PrivatePage>} />
            <Route path="/admin" element={<PrivatePage title="ניהול"><AdminDashboard /></PrivatePage>} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/accessibility" element={<AccessibilityPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
        <ReturnAfterLogin />
        <CookieBanner />
        {/* Cookieless aggregate visit counting (Vercel Web Analytics); runs for every visitor, no consent gate. */}
        <Analytics beforeSend={addressForCounter} />
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App


