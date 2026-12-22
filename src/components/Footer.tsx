"use client";

import Link from "next/link";
import { Phone, MessageCircle, MapPin, Clock, Lock } from "lucide-react";
import {
  SERVICE_CATEGORIES,
  type ServiceCategory,
  type SiteSettings,
} from "@/lib/data/types";
import { getTelHref, getWhatsAppHref } from "@/lib/contact";

interface FooterProps {
  settings: SiteSettings;
}

export function Footer({ settings }: FooterProps) {
  const telHref = getTelHref(settings.phone);
  const whatsappHref = getWhatsAppHref(
    settings.whatsapp,
    settings.defaultWhatsappMessage
  );

  const handleCategoryClick = (category: ServiceCategory) => {
    window.dispatchEvent(
      new CustomEvent("itqan:filter-category", { detail: category })
    );
    document
      .getElementById("services")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <footer className="bg-charcoal-deep text-ink-light border-t border-white/10 pt-14 pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-10 h-10 rounded-xl bg-amber-gold text-white flex items-center justify-center font-black text-xl">
                {settings.businessName.trim().charAt(0) || "إ"}
              </span>
              <span className="text-lg font-extrabold text-white">
                {settings.businessName}
              </span>
            </div>
            <p className="text-sm sm:text-base text-ink-light-muted leading-[1.85] mb-5">
              {settings.tagline}
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href={telHref}
                aria-label="اتصال هاتفي"
                className="w-11 h-11 rounded-xl bg-amber-gold text-white hover:bg-amber-gold-hover flex items-center justify-center transition-colors"
              >
                <Phone className="w-5 h-5" />
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="تواصل عبر واتساب"
                className="w-11 h-11 rounded-xl bg-whatsapp text-white hover:bg-whatsapp-hover flex items-center justify-center transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-base font-extrabold text-amber-gold mb-4">
              روابط سريعة
            </h3>
            <ul className="space-y-2.5 text-sm sm:text-base font-semibold text-ink-light-muted">
              <li>
                <a href="#top" className="hover:text-white transition-colors">
                  الرئيسية
                </a>
              </li>
              <li>
                <a
                  href="#services"
                  className="hover:text-white transition-colors"
                >
                  خدماتنا
                </a>
              </li>
              <li>
                <a
                  href="#portfolio"
                  className="hover:text-white transition-colors"
                >
                  من أعمالنا
                </a>
              </li>
              <li>
                <a
                  href="#projects"
                  className="hover:text-white transition-colors"
                >
                  قبل وبعد التنفيذ
                </a>
              </li>
              <li>
                <a
                  href="#reviews"
                  className="hover:text-white transition-colors"
                >
                  آراء عملائنا
                </a>
              </li>
              <li>
                <a
                  href="#quote"
                  className="hover:text-white transition-colors"
                >
                  اطلب معاينة مجانية
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-base font-extrabold text-amber-gold mb-4">
              التخصصات
            </h3>
            <ul className="space-y-2.5 text-sm sm:text-base font-semibold text-ink-light-muted">
              {SERVICE_CATEGORIES.map((category) => (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(category)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    أعمال {category}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-base font-extrabold text-amber-gold mb-4">
              تواصل معنا
            </h3>
            <ul className="space-y-3 text-sm sm:text-base text-ink-light-muted">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-amber-gold shrink-0 mt-1.5" />
                <a
                  href={telHref}
                  className="font-bold text-white hover:text-amber-gold transition-colors dir-ltr"
                >
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-1.5" />
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-white hover:text-emerald-400 transition-colors dir-ltr"
                >
                  +{settings.whatsapp.replace(/\D/g, "")}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-gold shrink-0 mt-1.5" />
                <span>{settings.city}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-amber-gold shrink-0 mt-1.5" />
                <span>{settings.workingHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-ink-light-muted">
          <p>
            © {new Date().getFullYear()} {settings.businessName}. جميع الحقوق
            محفوظة.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-ink-light-muted hover:text-amber-gold transition-colors font-semibold"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>لوحة الإدارة</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
