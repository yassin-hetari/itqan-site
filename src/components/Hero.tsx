import { Phone, MessageCircle, ArrowDownLeft, MapPin } from "lucide-react";
import type { SiteSettings } from "@/lib/data/types";
import { getTelHref, getWhatsAppHref } from "@/lib/contact";

interface HeroProps {
  settings: SiteSettings;
}

const TRUST_STATS = [
  { value: "+12", label: "سنة خبرة بالشغل" },
  { value: "+350", label: "بيت ومشروع خلصناه" },
  { value: "معاينة", label: "مجانية قبل الاتفاق" },
  { value: "ضمان", label: "على الشغل والمواعيد" },
];

export function Hero({ settings }: HeroProps) {
  const telHref = getTelHref(settings.phone);
  const whatsappHref = getWhatsAppHref(
    settings.whatsapp,
    settings.defaultWhatsappMessage
  );

  return (
    <section
      id="top"
      className="relative min-h-[640px] sm:min-h-[680px] lg:min-h-[700px] flex flex-col justify-between bg-charcoal-deep text-ink-light overflow-hidden pt-[72px]"
    >
      <div className="absolute inset-0">
        <img
          src="/images/hero-interior.jpg"
          alt="تشطيب مجلس وصالة فيلا فخمة بالرياض"
          className="w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(270deg, rgba(15,23,42,0.95) 0%, rgba(15,23,42,0.84) 50%, rgba(15,23,42,0.52) 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-44"
          style={{
            background:
              "linear-gradient(180deg, rgba(15,23,42,0) 0%, rgba(15,23,42,0.97) 100%)",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 lg:pt-16 pb-8">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 text-amber-gold-soft text-sm sm:text-base font-bold mb-4">
            <MapPin className="w-4 h-4 text-amber-gold shrink-0" />
            <span>
              نخدم {settings.city} • {settings.workingHours}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-[50px] font-black leading-[1.22] tracking-tight text-white mb-5">
            شغل نظيف ومرتب لبيتك من الأساس للتسليم
            <span className="block text-xl sm:text-3xl lg:text-[32px] font-extrabold text-amber-gold mt-3 leading-snug">
              سباكة • تشطيبات • ترميمات • بلاط • بوية
            </span>
          </h1>

          <p className="text-base sm:text-lg text-ink-light/90 leading-[1.85] font-normal max-w-2xl mb-7">
            {settings.tagline}
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4 mb-6">
            <a
              href={telHref}
              id="hero-call-btn"
              className="inline-flex items-center justify-center gap-2.5 min-h-[54px] px-7 py-3.5 rounded-xl bg-amber-gold text-white hover:bg-amber-gold-hover font-extrabold text-base sm:text-lg transition-colors shadow-lg"
            >
              <Phone className="w-5 h-5 shrink-0" />
              <span>اتصل الآن</span>
            </a>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              id="hero-whatsapp-btn"
              className="inline-flex items-center justify-center gap-2.5 min-h-[54px] px-7 py-3.5 rounded-xl bg-whatsapp text-white hover:bg-whatsapp-hover font-extrabold text-base sm:text-lg transition-colors shadow-lg"
            >
              <MessageCircle className="w-5 h-5 shrink-0" />
              <span>تواصل واتساب</span>
            </a>
          </div>

          <a
            href="#quote"
            className="inline-flex items-center gap-2 text-base font-bold text-white hover:text-amber-gold-soft transition-colors underline underline-offset-8 decoration-amber-gold"
          >
            <span>أو احجز معاينة مجانية وعرض سعر</span>
            <ArrowDownLeft className="w-4 h-4" />
          </a>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/15 bg-charcoal-deep/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-8">
            {TRUST_STATS.map((stat, idx) => (
              <div
                key={stat.label}
                className={`flex flex-col gap-0.5 ${
                  idx > 0 ? "lg:border-s lg:border-white/15 lg:ps-8" : ""
                }`}
              >
                <span className="text-2xl sm:text-3xl font-black text-amber-gold">
                  {stat.value}
                </span>
                <span className="text-sm font-semibold text-ink-light/90">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
