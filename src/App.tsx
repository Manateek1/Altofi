import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { RouteMain } from './components/RouteMain'
import { AboutPage } from './pages/About'
import { AccessibilityPage } from './pages/Accessibility'
import { CareersPage } from './pages/Careers'
import { ContactPage } from './pages/Contact'
import { DashboardPreviewPage } from './pages/DashboardPreview'
import { HelpCenterPage } from './pages/HelpCenter'
import { HomePage } from './pages/Home'
import { LegalArticlePage, LegalIndexPage } from './pages/Legal'
import { NotFoundPage } from './pages/NotFound'
import { PricingPage } from './pages/Pricing'
import { ProductPage } from './pages/ProductPage'
import { SecurityPage } from './pages/Security'
import { WaitlistPage } from './pages/Waitlist'

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Header />
      <RouteMain>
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
      </RouteMain>
      <Footer />
    </BrowserRouter>
  )
}

export default App
