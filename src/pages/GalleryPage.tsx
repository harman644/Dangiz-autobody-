import React, { useMemo, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { SmartImage } from '../components/SmartImage';
import type { GalleryCategory, GalleryItem } from '../types';

const GALLERY_CATEGORIES: Array<'All' | GalleryCategory> = [
  'All',
  'Ceramic Coating',
  'Underbody Coating',
  'Interior Detailing',
  'Exterior Detailing',
  'PPF Installation',
  'Denting & Painting',
  'Before & After',
];

export function GalleryPage() {
  const { gallery } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState<'All' | GalleryCategory>('All');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return gallery;
    return gallery.filter((item) => item.category === selectedCategory);
  }, [gallery, selectedCategory]);

  const comparisonItems = useMemo(
    () => filteredItems.filter((item) => item.beforeImageUrl && item.afterImageUrl),
    [filteredItems]
  );

  const photoItems = useMemo(
    () => filteredItems.filter((item) => !(item.beforeImageUrl && item.afterImageUrl)),
    [filteredItems]
  );

  return (
    <div className="bg-[#071D3B] text-white min-h-screen">
      <section className="py-16 lg:py-24 bg-[#06152B] border-b border-[#123B72]/70">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
          <div className="space-y-3 max-w-3xl">
            <p className="text-xs uppercase tracking-[0.26em] text-[#D71920] font-semibold">
              OUR WORK
            </p>
            <h1 className="font-garamond text-4xl sm:text-5xl lg:text-6xl text-white">
              Workshop Portfolio &amp; Restoration Showcase
            </h1>
            <p className="text-sm sm:text-base text-[#C8D0DA] leading-relaxed">
              Inspect finished projects across Ceramic Coating, Underbody Protection, Interior &amp; Exterior Detailing, PPF Installation, Denting &amp; Painting, and Before &amp; After transformations.
            </p>
          </div>

          {/* Interactive Category Filter Buttons */}
          <div className="flex flex-wrap gap-2 pt-2">
            {GALLERY_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 text-xs uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#D71920] border-[#D71920] text-white font-semibold'
                      : 'bg-[#071D3B] border-[#123B72] text-[#C8D0DA] hover:border-white hover:text-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-16">
          {/* Before & After Comparison Sliders */}
          {comparisonItems.length > 0 && (
            <div className="space-y-8">
              <h2 className="font-garamond text-3xl text-white">
                Before &amp; After Comparisons
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {comparisonItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#06152B] border border-[#123B72] p-6 space-y-4"
                  >
                    <BeforeAfterSlider
                      beforeSrc={item.beforeImageUrl!}
                      afterSrc={item.afterImageUrl!}
                      title={item.title}
                    />
                    <div>
                      <h3 className="font-garamond text-2xl text-white">{item.title}</h3>
                      <p className="text-xs text-[#C8D0DA] mt-1">
                        {item.vehicleName} · {item.category}
                      </p>
                      {item.description && (
                        <p className="text-sm text-[#C8D0DA]/85 mt-2">{item.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Responsive Masonry / Editorial Portfolio Grid */}
          {photoItems.length > 0 ? (
            <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
              {photoItems.map((item) => (
                <article
                  key={item.id}
                  className="break-inside-avoid bg-[#06152B] border border-[#123B72] overflow-hidden group"
                >
                  <div className="relative overflow-hidden">
                    <SmartImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-auto object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    <button
                      type="button"
                      onClick={() => setLightboxItem(item)}
                      aria-label={`Inspect ${item.title} fullscreen`}
                      className="absolute top-3 right-3 w-10 h-10 bg-[#06152B]/85 border border-[#123B72] flex items-center justify-center text-white opacity-90 hover:bg-[#D71920] hover:border-[#D71920] transition-colors"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="p-6 space-y-2">
                    <p className="text-xs text-[#C8D0DA]/75">
                      {item.category} · {item.vehicleName}
                    </p>
                    <h3 className="font-garamond text-2xl text-white">{item.title}</h3>
                    {item.description && (
                      <p className="text-sm text-[#C8D0DA]/90 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            comparisonItems.length === 0 && (
              <div className="bg-[#06152B] border border-[#123B72] p-12 text-center">
                <p className="font-garamond text-2xl text-white mb-2">
                  No Gallery Projects in This Category
                </p>
                <p className="text-sm text-[#C8D0DA]">
                  Select another category or add new showcase projects via the Admin CRM.
                </p>
              </div>
            )
          )}
        </div>
      </section>

      {/* Full-Screen Lightbox Preview */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-[#06152B]/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="max-w-5xl w-full bg-[#071D3B] border border-[#123B72] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#123B72]">
              <div>
                <h2 className="font-garamond text-2xl text-white">{lightboxItem.title}</h2>
                <p className="text-xs text-[#C8D0DA]">
                  {lightboxItem.category} · {lightboxItem.vehicleName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="w-10 h-10 flex items-center justify-center text-[#C8D0DA] hover:text-white"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-[#06152B] max-h-[75vh] overflow-hidden flex items-center justify-center">
              <SmartImage
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                className="w-full max-h-[75vh] object-contain"
              />
            </div>
            {lightboxItem.description && (
              <div className="px-6 py-4 text-sm text-[#C8D0DA]">
                {lightboxItem.description}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
