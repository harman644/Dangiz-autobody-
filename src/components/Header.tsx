import React, { useMemo, useState } from 'react';
import { Menu, Search, User, X, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSiteData } from '../context/SiteDataContext';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const NAV_ITEMS = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'Our Services', path: '/services' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Insurance Claims', path: '/insurance-claims' },
  { label: 'Contact', path: '/contact' },
];

export function Header({ currentPath, onNavigate }: HeaderProps) {
  const { user, isAdmin, logout } = useAuth();
  const { services, gallery } = useSiteData();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matchedServices = services
      .filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.shortDescription.toLowerCase().includes(q) ||
          s.benefits.some((b) => b.toLowerCase().includes(q))
      )
      .map((s) => ({
        title: s.title,
        subtitle: `Service ${s.number}`,
        path: `/services/${s.slug}`,
      }));

    const matchedGallery = gallery
      .filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q) ||
          g.vehicleName.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((g) => ({
        title: g.title,
        subtitle: `Gallery · ${g.category}`,
        path: '/gallery',
      }));

    return [...matchedServices, ...matchedGallery].slice(0, 8);
  }, [searchQuery, services, gallery]);

  const handleLinkClick = (path: string) => {
    setMenuOpen(false);
    setSearchOpen(false);
    onNavigate(path);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full max-w-full overflow-x-clip bg-[#06152B]/95 backdrop-blur-md border-b border-[#123B72]/70">
        <div className="max-w-[1440px] w-full mx-auto px-3 sm:px-6 lg:px-10 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
          {/* Left: Brand Logo */}
          <button
            type="button"
            onClick={() => handleLinkClick('/')}
            className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] min-w-0 max-w-full overflow-hidden xl:shrink-0"
            aria-label="DANGIZ AUTOBODY PVT LTD Home"
          >
            <BrandMark compact />
          </button>

          {/* Center/Right: Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                item.path === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleLinkClick(item.path)}
                  className={`relative py-1 text-[13px] font-medium tracking-[0.12em] uppercase whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    active ? 'text-white' : 'text-[#C8D0DA] hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#D71920] transition-transform duration-200 origin-left ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Right: Search, Hamburger Menu, Prominent Red BOOK NOW */}
          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-[#C8D0DA] hover:text-white border border-transparent hover:border-[#123B72] transition-colors"
              aria-label="Search services and gallery"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-[#C8D0DA] hover:text-white border border-transparent hover:border-[#123B72] transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => handleLinkClick('/book')}
              className="bg-[#D71920] hover:bg-[#b5141a] text-white text-[11px] sm:text-xs font-semibold uppercase tracking-[0.1em] sm:tracking-[0.16em] px-2.5 sm:px-6 py-2 sm:py-3 whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer"
            >
              BOOK NOW
            </button>
          </div>
        </div>
      </header>

      {/* Search Overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#06152B]/90 backdrop-blur-md flex items-start justify-center pt-20 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Search DANGIZ AUTOBODY PVT LTD"
        >
          <div className="w-full max-w-2xl bg-[#071D3B] border border-[#123B72] p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#123B72] pb-4 mb-6">
              <span className="font-garamond text-2xl text-white tracking-wide">
                Search Services &amp; Portfolio
              </span>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="w-10 h-10 flex items-center justify-center text-[#C8D0DA] hover:text-white"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative mb-6">
              <Search className="w-4 h-4 text-[#C8D0DA] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Ceramic Coating, PPF, Denting, Insurance..."
                className="w-full bg-[#06152B] border border-[#123B72] focus:border-white text-white placeholder-[#C8D0DA]/50 pl-11 pr-4 py-3.5 text-sm outline-none transition-colors"
              />
            </div>

            {searchQuery.trim() ? (
              searchResults.length > 0 ? (
                <div className="divide-y divide-[#123B72]/60 max-h-80 overflow-y-auto">
                  {searchResults.map((res, idx) => (
                    <button
                      key={`${res.path}-${idx}`}
                      type="button"
                      onClick={() => handleLinkClick(res.path)}
                      className="w-full flex items-center justify-between py-3.5 px-2 text-left hover:bg-[#123B72]/30 transition-colors"
                    >
                      <div>
                        <p className="font-garamond text-lg text-white">{res.title}</p>
                        <p className="text-xs text-[#C8D0DA]">{res.subtitle}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#D71920]" />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#C8D0DA] py-6 text-center">
                  No matching services or gallery projects found.
                </p>
              )
            ) : (
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#C8D0DA] mb-3">
                  Quick Navigation
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {services.slice(0, 6).map((service) => (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => handleLinkClick(`/services/${service.slug}`)}
                      className="text-left px-3.5 py-2.5 border border-[#123B72]/70 hover:border-white text-sm text-[#C8D0DA] hover:text-white transition-colors"
                    >
                      {service.number}. {service.title}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Elegant Slide-Out Navigation Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#06152B]/80 backdrop-blur-sm flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation Menu"
        >
          <div
            className="flex-1"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="w-full max-w-md bg-[#06152B] border-l border-[#123B72] h-full overflow-y-auto p-6 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#123B72]/70">
                <span className="font-garamond text-xl tracking-[0.14em] uppercase text-white">
                  Navigation
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="w-10 h-10 flex items-center justify-center text-[#C8D0DA] hover:text-white"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-6 space-y-1">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => handleLinkClick(item.path)}
                    className={`w-full text-left py-3 px-2 font-garamond text-2xl tracking-wide transition-colors flex items-center justify-between ${
                      currentPath === item.path
                        ? 'text-white'
                        : 'text-[#C8D0DA] hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {currentPath === item.path && (
                      <span className="w-5 h-[2px] bg-[#D71920]" />
                    )}
                  </button>
                ))}
              </div>

              <div className="pt-6 border-t border-[#123B72]/70 space-y-3">
                <p className="text-xs uppercase tracking-[0.18em] text-[#C8D0DA]/70 mb-2">
                  Client &amp; Management Portals
                </p>
                <button
                  type="button"
                  onClick={() => handleLinkClick('/my-account')}
                  className="w-full flex items-center justify-between px-4 py-3 border border-[#123B72] hover:border-white text-sm text-white transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <User className="w-4 h-4 text-[#C8D0DA]" />
                    <span>{user ? 'My Account & Tracking' : 'Customer Sign In'}</span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#D71920]" />
                </button>

                <button
                  type="button"
                  onClick={() => handleLinkClick('/crm')}
                  className="w-full flex items-center justify-between px-4 py-3 bg-[#123B72]/40 border border-[#123B72] hover:border-white text-sm text-white transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#D71920]" />
                    <span>{isAdmin ? 'Open CRM Portal' : 'Admin CRM Portal'}</span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-white" />
                </button>

                <button
                  type="button"
                  onClick={() => handleLinkClick('/book')}
                  className="w-full bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.16em] py-3.5 text-center transition-colors"
                >
                  Book Your Service
                </button>
              </div>
            </div>

            <div className="pt-8 border-t border-[#123B72]/70 mt-8">
              {user ? (
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-[#C8D0DA] truncate">{user.email}</p>
                    <p className="text-xs text-[#C8D0DA]/60">
                      {isAdmin ? 'Authorized Administrator' : 'Verified Client Account'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      void logout();
                      setMenuOpen(false);
                    }}
                    className="text-xs uppercase tracking-[0.14em] text-[#D71920] hover:text-white shrink-0"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <p className="text-xs text-[#C8D0DA]/70 leading-relaxed">
                  Sign in via My Account to manage appointments and track insurance claims.
                </p>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
