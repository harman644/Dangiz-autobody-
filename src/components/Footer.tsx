import React, { useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { services, siteContent } = useSiteData();
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <footer className="w-full overflow-x-clip bg-[#06152B] border-t border-[#123B72]/70 text-[#C8D0DA]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-14 border-b border-[#123B72]/60">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="text-left focus:outline-none max-w-full"
            >
              <BrandMark compact />
            </button>
            <p className="text-sm leading-relaxed text-[#C8D0DA]/90 max-w-sm">
              Dedicated to luxury auto detailing, advanced surface protection, precision collision repair, and comprehensive bodywork restoration.
            </p>
            <p className="font-garamond text-sm tracking-[0.18em] uppercase text-white pt-2">
              PRECISION IN CRAFTSMANSHIP. EXCELLENCE IN EVERY DETAIL.
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-garamond text-lg text-white tracking-wider uppercase">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', path: '/' },
                { label: 'About Us', path: '/about' },
                { label: 'Our Services', path: '/services' },
                { label: 'Gallery', path: '/gallery' },
                { label: 'Insurance Claims', path: '/insurance-claims' },
                { label: 'Book Service', path: '/book' },
                { label: 'My Account', path: '/my-account' },
                { label: 'CRM Portal', path: '/crm' },
                { label: 'Contact', path: '/contact' },
              ].map((item) => (
                <li key={item.path}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.path)}
                    className="hover:text-white transition-colors text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* All Services */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-garamond text-lg text-white tracking-wider uppercase">
              Our Services
            </h3>
            <ul className="space-y-2.5 text-sm">
              {services.map((service) => (
                <li key={service.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/services/${service.slug}`)}
                    className="hover:text-white transition-colors text-left"
                  >
                    {service.number}. {service.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-garamond text-lg text-white tracking-wider uppercase">
              Workshop Contact
            </h3>
            <div className="space-y-2.5 text-sm">
              <p>
                <span className="text-white/70 block text-xs uppercase tracking-wider">Phone</span>
                <span>{siteContent.businessPhone || 'Configurable in Admin CRM'}</span>
              </p>
              <p>
                <span className="text-white/70 block text-xs uppercase tracking-wider">Email</span>
                <span>{siteContent.businessEmail || 'Configurable in Admin CRM'}</span>
              </p>
              <p>
                <span className="text-white/70 block text-xs uppercase tracking-wider">Workshop Address</span>
                <span>{siteContent.workshopAddress || 'Configurable in Admin CRM'}</span>
              </p>
              <p>
                <span className="text-white/70 block text-xs uppercase tracking-wider">Working Hours</span>
                <span>{siteContent.workingHours || 'Configurable in Admin CRM'}</span>
              </p>
            </div>

            {(siteContent.socialInstagram ||
              siteContent.socialFacebook ||
              siteContent.socialLinkedin) && (
              <div className="pt-2 flex items-center gap-4 text-xs uppercase tracking-wider">
                {siteContent.socialInstagram && (
                  <a
                    href={siteContent.socialInstagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Instagram
                  </a>
                )}
                {siteContent.socialFacebook && (
                  <a
                    href={siteContent.socialFacebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Facebook
                  </a>
                )}
                {siteContent.socialLinkedin && (
                  <a
                    href={siteContent.socialLinkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    LinkedIn
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#C8D0DA]/75">
          <p>
            &copy; {new Date().getFullYear()} DANGIZ AUTOBODY PVT LTD. All Rights Reserved.
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-white transition-colors"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>

      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-[#06152B]/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-xl w-full bg-[#071D3B] border border-[#123B72] p-8 space-y-5">
            <h2 className="font-garamond text-3xl text-white">
              {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
            </h2>
            <div className="text-sm text-[#C8D0DA] leading-relaxed space-y-3 max-h-80 overflow-y-auto pr-2">
              {legalModal === 'privacy' ? (
                <>
                  <p>
                    DANGIZ AUTOBODY PVT LTD collects only the contact, vehicle, appointment, and insurance claim details required to deliver requested detailing, protection, and collision restoration services.
                  </p>
                  <p>
                    Customer account records, bookings, and uploaded inspection photographs are isolated per authenticated user and accessible exclusively to the record owner and authorized workshop administration.
                  </p>
                  <p>
                    Location features on the Contact page integrate Google Maps and are subject to Google Maps End User Terms and Google Privacy Policy.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    All service appointments are subject to physical vehicle inspection upon arrival at DANGIZ AUTOBODY PVT LTD.
                  </p>
                  <p>
                    Insurance claim assistance includes inspection, documentation, estimate preparation, and repair coordination; claim approval, coverage scope, and settlement remain strictly subject to your insurance provider and policy terms.
                  </p>
                  <p>
                    Indicative estimates are confirmed following technical assessment prior to commencing bodywork or protection installations.
                  </p>
                </>
              )}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.16em] px-6 py-3"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
