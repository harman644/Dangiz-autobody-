import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { SmartImage } from '../components/SmartImage';

interface ServicesPageProps {
  onNavigate: (path: string) => void;
}

export function ServicesPage({ onNavigate }: ServicesPageProps) {
  const { services } = useSiteData();

  return (
    <div className="bg-[#071D3B] text-white">
      <section className="py-16 lg:py-24 bg-[#06152B] border-b border-[#123B72]/70">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <p className="text-xs uppercase tracking-[0.26em] text-[#D71920] font-semibold mb-3">
            OUR SERVICES
          </p>
          <h1 className="font-garamond text-4xl sm:text-5xl lg:text-6xl text-white max-w-3xl">
            Comprehensive Automotive Protection, Detailing &amp; Collision Repair
          </h1>
          <p className="text-sm sm:text-base text-[#C8D0DA] max-w-2xl mt-5 leading-relaxed">
            Select any service below to inspect our step-by-step process, key benefits, and frequently asked questions, or proceed directly to online booking.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
          {services.map((service) => (
            <article
              key={service.id}
              className="grid grid-cols-1 lg:grid-cols-12 bg-[#06152B] border border-[#123B72] overflow-hidden"
            >
              <div className="lg:col-span-5 relative min-h-[260px]">
                <SmartImage
                  src={service.imageUrl}
                  alt={service.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono-data text-xs uppercase tracking-[0.2em] text-[#D71920]">
                      SERVICE {service.number}
                    </span>
                    {service.indicativePrice && (
                      <span className="text-xs text-[#C8D0DA] tracking-wide">
                        {service.indicativePrice}
                      </span>
                    )}
                  </div>
                  <h2 className="font-garamond text-3xl sm:text-4xl text-white">
                    {service.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#C8D0DA] leading-relaxed">
                    {service.shortDescription}
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                    {service.benefits.slice(0, 6).map((b) => (
                      <li key={b} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#C8D0DA]">
                        <Check className="w-4 h-4 text-[#D71920] shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-5 border-t border-[#123B72]/60 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/services/${service.slug}`)}
                    className="border border-white/60 hover:border-white text-white text-xs font-semibold uppercase tracking-[0.16em] px-6 py-3 inline-flex items-center gap-2 transition-colors"
                  >
                    <span>View Full Details</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/book?service=${service.slug}`)}
                    className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.16em] px-6 py-3 transition-colors"
                  >
                    Book This Service
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
