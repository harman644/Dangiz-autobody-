import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  MessageSquare,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Star,
  Wrench,
} from 'lucide-react';
import { ABOUT_IMAGE, BODY_PAINT_IMAGE, GALLERY_SHOWCASE_IMAGE, HERO_IMAGE } from '../data/defaultCatalog';
import { useSiteData } from '../context/SiteDataContext';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { SmartImage } from '../components/SmartImage';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { services, gallery, reviews, siteContent } = useSiteData();

  const beforeAfterItem = gallery.find((g) => g.beforeImageUrl && g.afterImageUrl) || {
    title: 'Paint Refinement & Gloss Restoration',
    beforeImageUrl: BODY_PAINT_IMAGE,
    afterImageUrl: GALLERY_SHOWCASE_IMAGE,
  };

  return (
    <div className="bg-[#071D3B] text-white">
      {/* 1. Cinematic Full-Screen Hero */}
      <section className="relative min-h-[82vh] flex items-center overflow-hidden border-b border-[#123B72]/70">
        <div className="absolute inset-0">
          <SmartImage
            src={HERO_IMAGE}
            alt="Luxury vehicle inside DANGIZ AUTOBODY PVT LTD studio"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06152B]/95 via-[#071D3B]/80 to-[#06152B]/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071D3B] via-transparent to-[#06152B]/40" />
        </div>

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl space-y-6"
          >
            <p className="text-xs uppercase tracking-[0.26em] text-[#C8D0DA]">
              DANGIZ AUTOBODY PVT LTD
            </p>
            <h1 className="font-garamond text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-medium tracking-[0.04em] leading-[1.08] text-white text-balance">
              {siteContent.heroHeadline}
            </h1>
            <p className="font-garamond text-xl sm:text-2xl text-[#C8D0DA] tracking-wide">
              {siteContent.heroSubheadline}
            </p>
            <p className="text-sm sm:text-base text-[#C8D0DA]/90 leading-relaxed max-w-2xl">
              {siteContent.heroDescription}
            </p>

            <div className="pt-4 flex flex-wrap items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/book')}
                className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] px-6 sm:px-8 py-3.5 sm:py-4 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                BOOK YOUR SERVICE
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/services')}
                className="border border-white/60 hover:border-white hover:bg-white/5 text-white text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] px-6 sm:px-8 py-3.5 sm:py-4 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                EXPLORE OUR SERVICES
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Four Core Pillars Bar */}
      <section className="bg-[#06152B] border-b border-[#123B72]/70">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#123B72]/60">
            {[
              {
                title: 'Professional Workmanship',
                desc: 'Precision panel alignment, paint refinement, and studio-grade finishing.',
              },
              {
                title: 'Premium Products',
                desc: 'Proven protective coatings, films, and automotive surface treatments.',
              },
              {
                title: 'Expert Technicians',
                desc: 'Dedicated detailing, PPF, and collision refinishing specialists.',
              },
              {
                title: 'Customer-First Service',
                desc: 'Clear communication, honest assessments, and online tracking.',
              },
            ].map((pillar) => (
              <div key={pillar.title} className="py-7 sm:px-6 first:sm:pl-0 last:sm:pr-0">
                <h2 className="font-garamond text-xl text-white mb-1.5 tracking-wide">
                  {pillar.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#C8D0DA]/80 leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. About Dangiz Autobody — Split Editorial Showcase */}
      <section className="py-20 lg:py-28 border-b border-[#123B72]/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-6 relative min-h-[340px] border border-[#123B72]">
              <SmartImage
                src={ABOUT_IMAGE}
                alt="Automotive specialist inspecting paintwork under precision lighting"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs uppercase tracking-[0.24em] text-[#D71920] font-semibold">
                WELCOME TO DANGIZ AUTOBODY
              </p>
              <h2 className="font-garamond text-3xl sm:text-4xl lg:text-5xl text-white leading-[1.12] text-balance">
                {siteContent.aboutHeading}
              </h2>
              <p className="text-sm sm:text-base text-[#C8D0DA] leading-relaxed">
                {siteContent.aboutDescription}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#123B72]/70">
                <div>
                  <h3 className="font-garamond text-xl text-white mb-1.5">Our Mission</h3>
                  <p className="text-xs sm:text-sm text-[#C8D0DA]/85 leading-relaxed">
                    Protect, restore, and elevate every vehicle through disciplined preparation and modern automotive care.
                  </p>
                </div>
                <div>
                  <h3 className="font-garamond text-xl text-white mb-1.5">Our Vision</h3>
                  <p className="text-xs sm:text-sm text-[#C8D0DA]/85 leading-relaxed">
                    Set the standard for trustworthy detailing, paint protection, and collision restoration.
                  </p>
                </div>
                <div>
                  <h3 className="font-garamond text-xl text-white mb-1.5">Our Commitment</h3>
                  <p className="text-xs sm:text-sm text-[#C8D0DA]/85 leading-relaxed">
                    Uncompromising attention to surface integrity, clean execution, and transparent updates.
                  </p>
                </div>
                <div>
                  <h3 className="font-garamond text-xl text-white mb-1.5">Why Choose Us</h3>
                  <p className="text-xs sm:text-sm text-[#C8D0DA]/85 leading-relaxed">
                    Dedicated bays for detailing, PPF, refinishing, and structured insurance repair support.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="inline-flex items-center gap-3 border border-[#123B72] hover:border-white bg-[#06152B] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors"
                >
                  <span>DISCOVER OUR STORY</span>
                  <ArrowRight className="w-4 h-4 text-[#D71920]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Complete Services Showcase (Craftsman-inspired clean editorial rows & cards) */}
      <section className="py-20 lg:py-28 bg-[#06152B] border-b border-[#123B72]/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 pb-8 border-b border-[#123B72]/70">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs uppercase tracking-[0.24em] text-[#D71920] font-semibold">
                COMPLETE AUTOMOTIVE CARE
              </p>
              <h2 className="font-garamond text-3xl sm:text-4xl lg:text-5xl text-white text-balance">
                Specialist Detailing, Protection &amp; Bodywork Services
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white hover:text-[#D71920] transition-colors shrink-0"
            >
              <span>View All Services</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <article
                key={service.id}
                className="group bg-[#071D3B] border border-[#123B72]/80 hover:border-white/60 transition-colors duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[4/3] overflow-hidden border-b border-[#123B72]/70 bg-[#06152B]">
                    <SmartImage
                      src={service.imageUrl}
                      alt={service.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#06152B]/80 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-4 font-mono-data text-xs tracking-[0.18em] text-[#C8D0DA]">
                      SERVICE {service.number}
                    </span>
                  </div>

                  <div className="p-6 sm:p-7 space-y-3">
                    <h3 className="font-garamond text-2xl text-white tracking-wide">
                      {service.title}
                    </h3>
                    <p className="text-sm text-[#C8D0DA]/90 leading-relaxed">
                      {service.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="px-6 sm:px-7 pb-6 pt-4 border-t border-[#123B72]/50 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/services/${service.slug}`)}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-white hover:text-[#D71920] transition-colors"
                  >
                    <span>Service Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/book?service=${service.slug}`)}
                    className="text-xs uppercase tracking-[0.16em] font-semibold text-[#D71920] hover:text-white transition-colors"
                  >
                    Book Now
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why Choose Us */}
      <section className="py-20 lg:py-28 border-b border-[#123B72]/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl mb-14 space-y-3">
            <p className="text-xs uppercase tracking-[0.24em] text-[#D71920] font-semibold">
              THE DANGIZ STANDARD
            </p>
            <h2 className="font-garamond text-3xl sm:text-4xl lg:text-5xl text-white text-balance">
              Your Vehicle Deserves Exceptional Care.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[#123B72]/60 border border-[#123B72]/70">
            {[
              {
                icon: Award,
                title: 'Professional Workmanship',
                text: 'Every stage from surface decontamination to panel refinishing is executed with disciplined precision.',
              },
              {
                icon: Sparkles,
                title: 'Attention to Every Detail',
                text: 'Edges, emblems, door shuts, and interior stitching receive the same scrutiny as primary panels.',
              },
              {
                icon: Shield,
                title: 'Quality-Focused Processes',
                text: 'Structured inspection checklists ensure repeatable, verified results prior to every handover.',
              },
              {
                icon: CheckCircle2,
                title: 'Customer-Focused Service',
                text: 'Tailored guidance to match the protection or restoration scope to how you actually drive.',
              },
              {
                icon: Wrench,
                title: 'Modern Equipment',
                text: 'Calibrated studio lighting, clean-booth refinishing environments, and precision paint tools.',
              },
              {
                icon: MessageSquare,
                title: 'Transparent Communication',
                text: 'Clear estimates, online booking confirmation, and real-time claim status visibility.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-[#071D3B] p-8 sm:p-10 space-y-4">
                  <Icon className="w-6 h-6 text-[#D71920]" strokeWidth={1.5} />
                  <h3 className="font-garamond text-2xl text-white">{item.title}</h3>
                  <p className="text-sm text-[#C8D0DA]/85 leading-relaxed">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Our Work / Interactive Comparison Preview */}
      <section className="py-20 lg:py-28 bg-[#06152B] border-b border-[#123B72]/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <p className="text-xs uppercase tracking-[0.24em] text-[#D71920] font-semibold">
                PORTFOLIO &amp; RESTORATION GALLERY
              </p>
              <h2 className="font-garamond text-3xl sm:text-4xl lg:text-5xl text-white text-balance">
                Craftsmanship Measured in Reflection &amp; Finish.
              </h2>
              <p className="text-sm sm:text-base text-[#C8D0DA] leading-relaxed">
                Explore completed ceramic coating, PPF installation, interior restoration, and collision refinishing projects inside our filterable portfolio.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/gallery')}
                  className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.18em] px-7 py-3.5 transition-colors inline-flex items-center gap-2.5"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Explore Full Gallery</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <BeforeAfterSlider
                beforeSrc={beforeAfterItem.beforeImageUrl || BODY_PAINT_IMAGE}
                afterSrc={beforeAfterItem.afterImageUrl || GALLERY_SHOWCASE_IMAGE}
                title={beforeAfterItem.title}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7. Customer Reviews (Strictly real Firestore approved reviews; never fabricated) */}
      <section className="py-20 lg:py-28 border-b border-[#123B72]/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.24em] text-[#D71920] font-semibold">
                CLIENT TESTIMONIALS
              </p>
              <h2 className="font-garamond text-3xl sm:text-4xl text-white">
                Verified Customer Feedback
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/my-account')}
              className="text-xs uppercase tracking-[0.18em] text-[#C8D0DA] hover:text-white border border-[#123B72] px-5 py-3 transition-colors self-start md:self-auto"
            >
              Share Your Experience
            </button>
          </div>

          {reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="bg-[#06152B] border border-[#123B72] p-7 flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-1" aria-label={`${item.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < item.rating ? 'text-[#D71920] fill-[#D71920]' : 'text-[#123B72]'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-[#C8D0DA] leading-relaxed">“{item.review}”</p>
                  </div>
                  <div className="pt-4 border-t border-[#123B72]/60">
                    <p className="font-garamond text-lg text-white">{item.customerName}</p>
                    <p className="text-xs text-[#C8D0DA]/75">{item.serviceReceived}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#06152B] border border-[#123B72] p-10 text-center max-w-2xl mx-auto">
              <p className="font-garamond text-2xl text-white mb-2">
                No Published Testimonials Yet
              </p>
              <p className="text-sm text-[#C8D0DA]/85 mb-6">
                We only publish authentic, administrator-approved reviews submitted by real DANGIZ AUTOBODY PVT LTD clients.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/my-account')}
                className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.16em] px-6 py-3 transition-colors"
              >
                Leave a Client Review
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 8. Final Conversion Band */}
      <section className="py-20 lg:py-24 bg-[#06152B]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.24em] text-[#D71920] font-semibold">
              SCHEDULE AN APPOINTMENT OR CLAIM ASSESSMENT
            </p>
            <h2 className="font-garamond text-3xl sm:text-4xl lg:text-5xl text-white">
              Ready to Protect or Restore Your Vehicle?
            </h2>
          </div>
          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/book')}
              className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.18em] px-8 py-4 transition-colors"
            >
              BOOK YOUR SERVICE
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/insurance-claims')}
              className="border border-white/60 hover:border-white text-white text-xs font-semibold uppercase tracking-[0.18em] px-8 py-4 transition-colors"
            >
              SUBMIT INSURANCE CLAIM
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
