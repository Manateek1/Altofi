import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';

// Page imports
import Home from './pages/Home';
import PersonalBanking from './pages/PersonalBanking';
import BusinessBanking from './pages/BusinessBanking';
import Checking from './pages/Checking';
import Savings from './pages/Savings';
import Cards from './pages/Cards';
import Payments from './pages/Payments';
import Security from './pages/Security';
import SecurityPractices from './pages/SecurityPractices';
import Pricing from './pages/Pricing';
import About from './pages/About';
import Contact from './pages/Contact';
import HelpCenter from './pages/HelpCenter';
import Careers from './pages/Careers';
import Accessibility from './pages/Accessibility';
import Waitlist from './pages/Waitlist';
import DashboardPreview from './pages/DashboardPreview';
import Legal from './pages/Legal';
import LegalPage from './pages/LegalPage';
import NotFound from './pages/NotFound';

/**
 * AltoFi Main Application
 * 
 * TODO: Add authentication routes (login, register, forgot password)
 * TODO: Add protected dashboard routes behind auth
 * TODO: Add Google Analytics / Plausible analytics
 * TODO: Add error boundary component
 * TODO: Add loading/suspense fallback for code-split routes
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          {/* Public Pages */}
          <Route path="/" element={<Home />} />
          <Route path="/personal" element={<PersonalBanking />} />
          <Route path="/business" element={<BusinessBanking />} />
          <Route path="/checking" element={<Checking />} />
          <Route path="/savings" element={<Savings />} />
          <Route path="/cards" element={<Cards />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/security" element={<Security />} />
          <Route path="/security-practices" element={<SecurityPractices />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/help" element={<HelpCenter />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/accessibility" element={<Accessibility />} />
          <Route path="/waitlist" element={<Waitlist />} />
          <Route path="/dashboard" element={<DashboardPreview />} />

          {/* Legal Pages */}
          <Route path="/legal" element={<Legal />} />
          <Route path="/legal/terms" element={<LegalPage pageKey="terms" />} />
          <Route path="/legal/privacy" element={<LegalPage pageKey="privacy" />} />
          <Route path="/legal/electronic-communications" element={<LegalPage pageKey="electronicCommunications" />} />
          <Route path="/legal/deposit-agreement" element={<LegalPage pageKey="depositAgreement" />} />
          <Route path="/legal/cardholder-agreement" element={<LegalPage pageKey="cardholderAgreement" />} />
          <Route path="/legal/funds-availability" element={<LegalPage pageKey="fundsAvailability" />} />
          <Route path="/legal/bsa-aml-kyc" element={<LegalPage pageKey="bsaAmlKyc" />} />

          {/* TODO: Add authenticated dashboard routes */}
          {/* <Route path="/app" element={<ProtectedRoute />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="accounts" element={<Accounts />} />
            <Route path="transfers" element={<Transfers />} />
            <Route path="settings" element={<Settings />} />
          </Route> */}

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
