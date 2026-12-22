"use client";

import { useState, useMemo, useEffect } from "react";
import { Phone, MessageCircle, Tag } from "lucide-react";
import {
  SERVICE_CATEGORIES,
  type ServiceCategory,
  type ServiceItem,
  type SiteSettings,
} from "@/lib/data/types";
import {
  buildServiceWhatsAppMessage,
  getTelHref,
  getWhatsAppHref,
} from "@/lib/contact";
import { LucideIcon } from "./LucideIcon";

interface ServicesSectionProps {
  services: ServiceItem[];
  settings: SiteSettings;
}

type FilterValue = "الكل" | ServiceCategory;

export function ServicesSection({ services, settings }: ServicesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<FilterValue>("الكل");

  // Listen to footer category quick links
  useEffect(() => {
    const handler = (event: Event) => {
      const custom = event as CustomEvent<FilterValue>;
      if (custom.detail) {
        setSelectedCategory(custom.detail);
      }
    };
    window.addEventListener("itqan:filter-category", handler);
    return () => window.removeEventListener("itqan:filter-category", handler);
  }, []);

  const counts = useMemo(() => {
    const map: Record<string, number> = { الكل: services.length };
    for (const cat of SERVICE_CATEGORIES) {
      map[cat] = services.filter((s) => s.category === cat).length;
    }
    return map;
  }, [services]);

  const filteredServices = useMemo(() => {
    if (selectedCategory === "الكل") return services;
    return services.filter((s) => s.category === selectedCategory);
  }, [services, selectedCategory]);

  const telHref = getTelHref(settings.phone);

  const tabs: FilterValue[] = ["الكل", ...SERVICE_CATEGORIES];

  return (
    <section id="services" className="py-16 sm:py-24 bg-off-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-2xl">
            <span className="inline-block text-sm font-extrabold text-amber-gold-hover mb-2">
              خدماتنا المتخصصة
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-ink-primary leading-tight mb-3">
              حلول متكاملة لمنزلك من التأسيس حتى التسليم
            </h2>
            <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
              اختر القسم المطلوب لتصفح الخدمات، أو تواصل مباشرة عبر الهاتف أو
              الواتساب وسيتم تحديد اسم الخدمة تلقائياً في رسالتك.
            </p>
          </div>
          <div className="text-sm font-semibold text-ink-muted shrink-0">
            عرض <span className="text-ink-primary font-extrabold">{filteredServices.length}</span>{" "}
            {filteredServices.length === 1 ? "خدمة" : "خدمات"}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="تصفية الخدمات حسب التخصص"
          className="flex flex-wrap items-center gap-2.5 mb-10"
        >
          {tabs.map((tab) => {
            const active = selectedCategory === tab;
            const count = counts[tab] ?? 0;
            if (tab !== "الكل" && count === 0) return null;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(tab)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer border ${
                  active
                    ? "bg-charcoal-deep text-amber-gold border-charcoal-deep shadow-sm"
                    : "bg-white text-ink-primary border-stone-border hover:border-amber-gold hover:text-amber-gold-hover"
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full text-xs font-extrabold ${
                    active
                      ? "bg-amber-gold/20 text-amber-gold"
                      : "bg-stone-muted text-ink-muted"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Services Grid */}
        {filteredServices.length === 0 ? (
          <div className="bg-white border border-stone-border rounded-2xl p-12 text-center">
            <p className="text-lg font-bold text-ink-primary mb-2">
              لا توجد خدمات متاحة في هذا القسم حالياً
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory("الكل")}
              className="mt-2 px-5 py-2.5 rounded-lg bg-charcoal-deep text-white font-bold text-sm hover:bg-charcoal-elevated transition-colors"
            >
              عرض جميع الخدمات
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {filteredServices.map((service) => {
              const serviceWaHref = getWhatsAppHref(
                settings.whatsapp,
                buildServiceWhatsAppMessage(
                  service.title,
                  settings.businessName
                )
              );

              return (
                <article
                  key={service.id}
                  className="group bg-white rounded-2xl overflow-hidden border border-stone-border hover:border-amber-gold/70 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
                >
                  {/* Uniform Aspect Photo */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-charcoal-deep">
                    <img
                      src={service.imageUrl}
                      alt={service.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(18,20,23,0.12) 0%, rgba(18,20,23,0) 45%, rgba(18,20,23,0.48) 100%)",
                      }}
                    />

                    {/* Category Badge */}
                    <span className="absolute top-3.5 start-3.5 px-3 py-1 rounded-full bg-charcoal-deep/90 backdrop-blur-sm text-white text-xs font-bold border border-white/15">
                      {service.category}
                    </span>

                    {/* Matching Lucide Icon Badge */}
                    <div className="absolute bottom-3.5 end-3.5 w-11 h-11 rounded-xl bg-white text-charcoal-deep shadow-md flex items-center justify-center border border-stone-border group-hover:bg-amber-gold group-hover:text-charcoal-deep group-hover:border-amber-gold transition-colors">
                      <LucideIcon name={service.iconName} className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-5 sm:p-6 flex flex-col flex-1">
                    <h3 className="text-xl font-extrabold text-ink-primary mb-2.5 leading-snug">
                      {service.title}
                    </h3>

                    <p className="text-base text-ink-muted leading-[1.8] mb-5 flex-1">
                      {service.description}
                    </p>

                    {/* Price Note */}
                    <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-off-white border border-stone-border mb-5">
                      <Tag className="w-4 h-4 text-amber-gold shrink-0 mt-1" />
                      <span className="text-sm font-bold text-ink-primary leading-snug">
                        {service.priceNote}
                      </span>
                    </div>

                    {/* Direct Call + Pre-filled WhatsApp Actions */}
                    <div className="grid grid-cols-2 gap-2.5 mt-auto">
                      <a
                        href={telHref}
                        className="inline-flex items-center justify-center gap-2 min-h-[48px] px-3 py-2.5 rounded-xl bg-amber-gold text-white hover:bg-amber-gold-hover font-extrabold text-sm sm:text-base transition-colors"
                      >
                        <Phone className="w-4 h-4 shrink-0" />
                        <span>اتصل الآن</span>
                      </a>
                      <a
                        href={serviceWaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 min-h-[48px] px-3 py-2.5 rounded-xl bg-whatsapp text-white hover:bg-whatsapp-hover font-extrabold text-sm sm:text-base transition-colors"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>واتساب</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
