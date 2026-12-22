"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import {
  ZoomIn,
  ZoomOut,
  X,
  ChevronRight,
  ChevronLeft,
  MapPin,
  MessageCircle,
  Maximize2,
} from "lucide-react";
import {
  SERVICE_CATEGORIES,
  type PortfolioItem,
  type ServiceCategory,
  type SiteSettings,
} from "@/lib/data/types";
import { getWhatsAppHref } from "@/lib/contact";

interface PortfolioGalleryProps {
  items: PortfolioItem[];
  settings: SiteSettings;
}

type GalleryFilter = "الكل" | ServiceCategory;

export function PortfolioGallery({ items, settings }: PortfolioGalleryProps) {
  const [filter, setFilter] = useState<GalleryFilter>("الكل");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const filtered = useMemo(() => {
    if (filter === "الكل") return items;
    return items.filter((item) => item.category === filter);
  }, [items, filter]);

  const activeItem =
    lightboxIndex !== null ? filtered[lightboxIndex] ?? null : null;

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
    setZoomed(false);
  }, []);

  const showNext = useCallback(() => {
    setZoomed(false);
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % filtered.length
    );
  }, [filtered.length]);

  const showPrev = useCallback(() => {
    setZoomed(false);
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + filtered.length) % filtered.length
    );
  }, [filtered.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showNext();
      if (e.key === "ArrowRight") showPrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex, closeLightbox, showNext, showPrev]);

  const tabs: GalleryFilter[] = ["الكل", ...SERVICE_CATEGORIES];

  return (
    <section
      id="portfolio"
      className="py-16 sm:py-24 bg-white border-t border-stone-border"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <span className="inline-block text-sm font-extrabold text-amber-gold-hover mb-2">
              من أعمالنا
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-ink-primary leading-tight mb-3">
              صور من شغلنا على أرض الواقع
            </h2>
            <p className="text-base sm:text-lg text-ink-muted leading-[1.8]">
              تصفّح نماذج من أعمال السباكة والتشطيبات والترميمات والبلاط
              والبوية، واضغط على أي صورة لتكبيرها ومشاهدة التفاصيل بوضوح.
            </p>
          </div>

          <div className="text-sm font-bold text-ink-muted shrink-0">
            <span className="text-ink-primary font-black">{filtered.length}</span>{" "}
            صورة
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="تصفية معرض الأعمال"
          className="flex flex-wrap items-center gap-2.5 mb-9"
        >
          {tabs.map((tab) => {
            const active = filter === tab;
            const count =
              tab === "الكل"
                ? items.length
                : items.filter((item) => item.category === tab).length;
            if (tab !== "الكل" && count === 0) return null;

            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setFilter(tab);
                  closeLightbox();
                }}
                className={`inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-full text-sm font-bold border transition-all cursor-pointer ${
                  active
                    ? "bg-charcoal-deep text-white border-charcoal-deep shadow-sm"
                    : "bg-off-white text-ink-primary border-stone-border hover:border-amber-gold hover:text-amber-gold-hover"
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full text-xs font-extrabold ${
                    active
                      ? "bg-amber-gold text-charcoal-deep"
                      : "bg-white text-ink-muted border border-stone-border"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Responsive Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filtered.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setLightboxIndex(idx);
                setZoomed(false);
              }}
              aria-label={`تكبير صورة: ${item.title}`}
              className="group relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-charcoal-deep border border-stone-border hover:border-amber-gold text-start cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-gold"
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {/* Strong bottom gradient for crisp white caption */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(15,23,42,0.18) 0%, rgba(15,23,42,0) 40%, rgba(15,23,42,0.92) 100%)",
                }}
              />

              {/* Top Category Badge & Zoom Icon */}
              <span className="absolute top-3.5 start-3.5 px-3 py-1 rounded-full bg-charcoal-deep/90 text-white text-xs font-bold border border-white/15">
                {item.category}
              </span>
              <span className="absolute top-3.5 end-3.5 w-9 h-9 rounded-full bg-white/95 text-charcoal-deep flex items-center justify-center shadow-md group-hover:bg-amber-gold group-hover:text-white transition-colors">
                <Maximize2 className="w-4 h-4" />
              </span>

              {/* Bottom Caption */}
              <div className="absolute bottom-0 inset-x-0 p-4">
                <h3 className="text-base sm:text-lg font-extrabold text-white leading-snug mb-1">
                  {item.title}
                </h3>
                <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-amber-gold-soft">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.location}</span>
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Full-Screen Zoom Lightbox */}
      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={closeLightbox}
          className="fixed inset-0 z-[80] bg-charcoal-deep/95 backdrop-blur-md flex flex-col justify-between p-3 sm:p-6 pb-[max(1rem,env(safe-area-inset-bottom))]"
          style={{ height: "100dvh" }}
        >
          {/* Top Bar */}
          <div
            className="flex items-center justify-between gap-3 text-white z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-extrabold truncate">
                {activeItem.title}
              </p>
              <p className="text-xs text-ink-light-muted">
                {activeItem.category} • {activeItem.location} ({lightboxIndex + 1} /{" "}
                {filtered.length})
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? "تصغير الصورة" : "تكبير الصورة"}
                className="w-11 h-11 rounded-xl bg-charcoal-surface border border-white/15 text-white hover:bg-amber-gold hover:border-amber-gold flex items-center justify-center transition-colors cursor-pointer"
              >
                {zoomed ? (
                  <ZoomOut className="w-5 h-5" />
                ) : (
                  <ZoomIn className="w-5 h-5" />
                )}
              </button>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="إغلاق المعرض"
                className="w-11 h-11 rounded-xl bg-charcoal-surface border border-white/15 text-white hover:bg-red-600 hover:border-red-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Image Stage */}
          <div
            className="relative flex-1 flex items-center justify-center overflow-auto my-3 select-none"
            onClick={(e) => e.stopPropagation()}
          >
            {filtered.length > 1 && (
              <button
                type="button"
                onClick={showPrev}
                aria-label="الصورة السابقة"
                className="fixed start-3 sm:start-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-charcoal-surface/90 border border-white/20 text-white hover:bg-amber-gold flex items-center justify-center transition-colors cursor-pointer z-20"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}

            <img
              src={activeItem.imageUrl}
              alt={activeItem.title}
              onClick={() => setZoomed((z) => !z)}
              className={`rounded-2xl shadow-2xl transition-transform duration-300 cursor-zoom-in ${
                zoomed
                  ? "scale-150 sm:scale-175 cursor-zoom-out max-w-none"
                  : "max-h-full max-w-full object-contain"
              }`}
            />

            {filtered.length > 1 && (
              <button
                type="button"
                onClick={showNext}
                aria-label="الصورة التالية"
                className="fixed end-3 sm:end-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-charcoal-surface/90 border border-white/20 text-white hover:bg-amber-gold flex items-center justify-center transition-colors cursor-pointer z-20"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Bottom Caption + Direct WhatsApp */}
          <div
            className="bg-charcoal-surface/95 border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-sm text-ink-light leading-relaxed">
              {activeItem.caption}
            </p>
            <a
              href={getWhatsAppHref(
                settings.whatsapp,
                `السلام عليكم ورحمة الله، شفت صورة (${activeItem.title}) في قسم أعمالكم وأبغى أستفسر عن شغل مشابه.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-whatsapp hover:bg-whatsapp-hover text-white font-bold text-sm transition-colors shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              <span>أبغى نفس الشغل</span>
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
