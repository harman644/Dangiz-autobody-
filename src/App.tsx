import React, { useCallback, useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { SiteDataProvider } from './context/SiteDataContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { GalleryPage } from './pages/GalleryPage';
import { InsuranceClaimPage } from './pages/InsuranceClaimPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { CustomerPortalPage } from './pages/CustomerPortalPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function AppRoutes() {
  const [locationUrl, setLocationUrl] = useState(
    () => window.location.pathname + window.location.search
  );
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onPopState = () => {
      setLocationUrl(window.location.pathname + window.location.search);
    };
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('popstate', onPopState);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('gmp-quota-exceeded', onQuota);
    };
  }, []);

  const navigate = useCallback((target: string) => {
    window.history.pushState({}, '', target);
    setLocationUrl(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const [pathname, searchString] = locationUrl.split('?');
  const searchParams = new URLSearchParams(searchString || '');
  const isCrmPortalRoute =
    pathname === '/crm' ||
    pathname.startsWith('/crm/') ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/');

  const renderPage = () => {
    if (pathname === '/' || pathname === '') {
      return <HomePage onNavigate={navigate} />;
    }
    if (pathname === '/about') {
      return <AboutPage onNavigate={navigate} />;
    }
    if (pathname === '/services') {
      return <ServicesPage onNavigate={navigate} />;
    }
    if (pathname.startsWith('/services/')) {
      const slug = pathname.replace('/services/', '').replace(/\/$/, '');
      return <ServiceDetailPage slug={slug} onNavigate={navigate} />;
    }
    if (pathname === '/gallery') {
      return <GalleryPage />;
    }
    if (pathname === '/insurance-claims') {
      return <InsuranceClaimPage onNavigate={navigate} />;
    }
    if (pathname === '/book') {
      return (
        <BookingPage
          initialServiceSlug={searchParams.get('service') || undefined}
          onNavigate={navigate}
        />
      );
    }
    if (pathname === '/contact') {
      return <ContactPage />;
    }
    if (pathname === '/my-account') {
      return <CustomerPortalPage onNavigate={navigate} />;
    }
    if (isCrmPortalRoute) {
      return <AdminDashboardPage onNavigate={navigate} />;
    }
    return <HomePage onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[#071D3B] text-white">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {!isCrmPortalRoute && <Header currentPath={pathname} onNavigate={navigate} />}
      <main className="flex-1 min-w-0 w-full">{renderPage()}</main>
      {!isCrmPortalRoute && <Footer onNavigate={navigate} />}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SiteDataProvider>
          <AppRoutes />
        </SiteDataProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
