import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { RouteMain } from './components/RouteMain'
import { RouteFallback } from './components/RouteFallback'
import { AboutPage } from './pages/About'
import { AccessibilityPage } from './pages/Accessibility'
import { CareersPage } from './pages/Careers'
import { DashboardPreviewPage } from './pages/DashboardPreview'
import { HomePage } from './pages/Home'
import { NotFoundPage } from './pages/NotFound'
import { ProductPage } from './pages/ProductPage'

const ContactPage = lazy(() => import('./pages/Contact').then((page) => ({ default: page.ContactPage })))
const HelpCenterPage = lazy(() => import('./pages/HelpCenter').then((page) => ({ default: page.HelpCenterPage })))
const PricingPage = lazy(() => import('./pages/Pricing').then((page) => ({ default: page.PricingPage })))
const SecurityPage = lazy(() => import('./pages/Security').then((page) => ({ default: page.SecurityPage })))
const WaitlistPage = lazy(() => import('./pages/Waitlist').then((page) => ({ default: page.WaitlistPage })))
const LegalArticlePage = lazy(() => import('./pages/Legal').then((page) => ({ default: page.LegalArticlePage })))
const LegalIndexPage = lazy(() => import('./pages/Legal').then((page) => ({ default: page.LegalIndexPage })))

function AppContent() {
  const { pathname } = useLocation()
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Header />
      <RouteMain>
        <RouteFallback key={pathname}>
          <Suspense fallback={<p className="container" role="status">Loading pageâ€¦</p>}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/personal" element={<ProductPage productId="personal" />} />
              <Route path="/business" element={<ProductPage productId="business" />} />
              <Route path="/checking" element={<ProductPage productId="checking" />} />
              <Route path="/savings" element={<ProductPage productId="savings" />} />
              <Route path="/cards" element={<ProductPage productId="cards" />} />
              <Route path="/payments" element={<ProductPage productId="payments" />} />
              <Route path="/security" element={<SecurityPage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/help" element={<HelpCenterPage />} />
              <Route path="/careers" element={<CareersPage />} />
              <Route path="/legal" element={<LegalIndexPage />} />
              <Route path="/legal/:slug" element={<LegalArticlePage />} />
              <Route path="/accessibility" element={<AccessibilityPage />} />
              <Route path="/waitlist" element={<WaitlistPage />} />
              <Route path="/dashboard-preview" element={<DashboardPreviewPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </RouteFallback>
      </RouteMain>
      <Footer />
    </>
  )
}

function App() {
  return <BrowserRouter basename={import.meta.env.BASE_URL}><AppContent /></BrowserRouter>
}

export default App
