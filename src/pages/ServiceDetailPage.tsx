import React, { useState } from 'react';
import { AlertCircle, ArrowLeft, Check, ChevronDown } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { SmartImage } from '../components/SmartImage';

interface ServiceDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function ServiceDetailPage({ slug, onNavigate }: ServiceDetailPageProps) {
  const { services } = useSiteData();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const service = services.find((s) => s.slug === slug);

  if (!service) {
    return (
      <div className="min-h-[60vh] bg-[#071D3B] text-white flex items-center justify-center px-4">
        <div className="text-center space-y-4">
          <h1 className="font-garamond text-4xl">Service Not Found</h1>
          <p className="text-sm text-[#C8D0DA]">
            The requested service page is unavailable or currently disabled.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/services')}
            className="bg-[#D71920] text-white text-xs font-semibold uppercase tracking-[0.16em] px-6 py-3"
          >
            Back to All Services
          </button>
        </div>
      </div>
    );
  }

  const isInsuranceService = service.slug === 'insurance-claim-assistance';

  return (
    <div className="bg-[#071D3B] text-white">
      {/* Hero */}
      <section className="relative min-h-[54vh] flex items-end border-b border-[#123B72]/70 overflow-hidden">
        <div className="absolute inset-0">
          <SmartImage
            src={service.imageUrl}
            alt={service.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071D3B] via-[#06152B]/75 to-[#06152B]/40" />
        </div>

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20 space-y-4">
          <button
            type="button"
            onClick={() => onNavigate('/services')}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#C8D0DA] hover:text-white mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Services</span>
          </button>
          <p className="font-mono-data text-xs uppercase tracking-[0.22em] text-[#D71920]">
            SERVICE {service.number}
          </p>
          <h1 className="font-garamond text-4xl sm:text-5xl lg:text-6xl text-white max-w-3xl">
            {service.title}
          </h1>
          <p className="text-base text-[#C8D0DA] max-w-2xl leading-relaxed">
            {service.shortDescription}
          </p>
          <div className="pt-3 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => onNavigate(`/book?service=${service.slug}`)}
              className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.18em] px-8 py-4 transition-colors"
            >
              Book This Service
            </button>
            {isInsuranceService && (
              <button
                type="button"
                onClick={() => onNavigate('/insurance-claims')}
                className="border border-white/60 hover:border-white text-white text-xs font-semibold uppercase tracking-[0.18em] px-8 py-4 transition-colors"
              >
                Open Claim Portal
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Description & Benefits */}
      <section className="py-16 lg:py-24 border-b border-[#123B72]/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.22em] text-[#D71920] font-semibold">
              SERVICE OVERVIEW
            </p>
            <h2 className="font-garamond text-3xl sm:text-4xl text-white">
              Precision Execution &amp; Lasting Results
            </h2>
            <p className="text-sm sm:text-base text-[#C8D0DA] leading-relaxed">
              {service.fullDescription}
            </p>
            {service.indicativePrice && (
              <p className="text-sm text-white pt-2">
                <span className="text-[#C8D0DA]">Indicative Guidance: </span>
                <span className="font-medium">{service.indicativePrice}</span>
              </p>
            )}

            {isInsuranceService && (
              <div className="bg-[#06152B] border border-[#123B72] p-5 flex items-start gap-3 mt-4">
                <AlertCircle className="w-5 h-5 text-[#D71920] shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-[#C8D0DA] leading-relaxed">
                  Important Policy Notice: Claim approval, repair authorization, deductible terms, and final settlement coverage depend strictly on your relevant insurance provider and active policy conditions.
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 bg-[#06152B] border border-[#123B72] p-8 space-y-5">
            <h3 className="font-garamond text-2xl text-white">Key Benefits &amp; Scope</h3>
            <ul className="space-y-3.5">
              {service.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3 text-sm text-[#C8D0DA]">
                  <Check className="w-4 h-4 text-[#D71920] shrink-0 mt-1" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Our Process */}
      <section className="py-16 lg:py-24 bg-[#06152B] border-b border-[#123B72]/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl mb-12 space-y-3">
            <p className="text-xs uppercase tracking-[0.22em] text-[#D71920] font-semibold">
              OUR PROCESS
            </p>
            <h2 className="font-garamond text-3xl sm:text-4xl text-white">
              Structured Workshop Methodology
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {service.processSteps.map((step, index) => (
              <div
                key={step.title}
                className="bg-[#071D3B] border border-[#123B72] p-7 space-y-3"
              >
                <span className="font-mono-data text-xs text-[#D71920] tracking-[0.18em]">
                  STEP 0{index + 1}
                </span>
                <h3 className="font-garamond text-2xl text-white">{step.title}</h3>
                <p className="text-sm text-[#C8D0DA]/90 leading-relaxed">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs & Booking CTA */}
      <section className="py-16 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-garamond text-3xl sm:text-4xl text-white">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-[#123B72] border-y border-[#123B72]">
              {service.faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.question} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 text-left py-2"
                    >
                      <span className="font-garamond text-xl text-white">{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#C8D0DA] shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="text-sm text-[#C8D0DA] leading-relaxed pt-2 pb-2">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#06152B] border border-[#123B72] p-8 sm:p-10 flex flex-col justify-between space-y-6 self-start">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.2em] text-[#D71920] font-semibold">
                RESERVE YOUR APPOINTMENT
              </p>
              <h3 className="font-garamond text-3xl text-white">
                Book {service.title}
              </h3>
              <p className="text-sm text-[#C8D0DA] leading-relaxed">
                Choose your preferred appointment date and time slot, provide your vehicle registration details, and receive an instant booking reference ID.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(`/book?service=${service.slug}`)}
              className="w-full bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.18em] py-4 transition-colors"
            >
              Book This Service
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
