import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ABOUT_IMAGE, HERO_IMAGE } from '../data/defaultCatalog';
import { useSiteData } from '../context/SiteDataContext';
import { SmartImage } from '../components/SmartImage';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const { siteContent } = useSiteData();

  return (
    <div className="bg-[#071D3B] text-white">
      <section className="relative py-20 lg:py-28 border-b border-[#123B72]/70 overflow-hidden">
        <div className="absolute inset-0 opacity-25">
          <SmartImage
            src={HERO_IMAGE}
            alt="DANGIZ AUTOBODY PVT LTD studio"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <p className="text-xs uppercase tracking-[0.26em] text-[#D71920] font-semibold mb-4">
            WELCOME TO DANGIZ AUTOBODY
          </p>
          <h1 className="font-garamond text-4xl sm:text-5xl lg:text-6xl text-white max-w-3xl text-balance leading-[1.1]">
            {siteContent.aboutHeading}
          </h1>
          <p className="text-base text-[#C8D0DA] max-w-2xl mt-6 leading-relaxed">
            {siteContent.aboutDescription}
          </p>
        </div>
      </section>

      <section className="py-20 lg:py-24 border-b border-[#123B72]/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 border border-[#123B72] min-h-[340px]">
            <SmartImage
              src={ABOUT_IMAGE}
              alt="Precision automotive craftsmanship at DANGIZ AUTOBODY PVT LTD"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="bg-[#06152B] border border-[#123B72] p-7 space-y-3">
              <h2 className="font-garamond text-2xl text-white">Our Mission</h2>
              <p className="text-sm text-[#C8D0DA] leading-relaxed">
                To deliver meticulous automotive detailing, surface protection, and collision restoration using disciplined processes and attentive client communication.
              </p>
            </div>
            <div className="bg-[#06152B] border border-[#123B72] p-7 space-y-3">
              <h2 className="font-garamond text-2xl text-white">Our Vision</h2>
              <p className="text-sm text-[#C8D0DA] leading-relaxed">
                To be recognized as a premier automotive care sanctuary where modern protective technology meets authentic bodywork craftsmanship.
              </p>
            </div>
            <div className="bg-[#06152B] border border-[#123B72] p-7 space-y-3">
              <h2 className="font-garamond text-2xl text-white">Our Commitment</h2>
              <p className="text-sm text-[#C8D0DA] leading-relaxed">
                Every vehicle receives individualized inspection, clean preparation, transparent service documentation, and verified quality checks before handover.
              </p>
            </div>
            <div className="bg-[#06152B] border border-[#123B72] p-7 space-y-3">
              <h2 className="font-garamond text-2xl text-white">Why Choose Us</h2>
              <p className="text-sm text-[#C8D0DA] leading-relaxed">
                Integrated detailing, Ceramic Coating, PPF, Denting &amp; Painting, and Insurance Claim Assistance under one dedicated luxury automotive roof.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#06152B]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="font-garamond text-3xl text-white">Experience Our Craftsmanship</h2>
            <p className="text-sm text-[#C8D0DA] mt-1">
              Explore our specialized services or schedule an in-studio consultation.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="border border-white/60 hover:border-white text-white text-xs font-semibold uppercase tracking-[0.16em] px-6 py-3.5 inline-flex items-center gap-2"
            >
              <span>Our Services</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/book')}
              className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.16em] px-6 py-3.5"
            >
              Book Your Service
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
