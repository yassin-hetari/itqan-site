"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, Phone, MessageCircle, MapPin, Clock } from "lucide-react";
import type { SiteSettings } from "@/lib/data/types";
import { getTelHref, getWhatsAppHref } from "@/lib/contact";

interface HeaderProps {
  settings: SiteSettings;
}

const NAV_LINKS = [
  { href: "#services", label: "الخدمات" },
  { href: "#portfolio", label: "من أعمالنا" },
  { href: "#projects", label: "قبل وبعد" },
  { href: "#reviews", label: "آراء العملاء" },
  { href: "#quote", label: "اطلب معاينة" },
];

export function Header({ settings }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const telHref = getTelHref(settings.phone);
  const whatsappHref = getWhatsAppHref(
    settings.whatsapp,
    settings.defaultWhatsappMessage
  );

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled || menuOpen
          ? "bg-charcoal-deep/95 backdrop-blur-md border-b border-white/10 shadow-lg"
          : "bg-charcoal-deep/85 backdrop-blur-sm border-b border-white/5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[72px] gap-4">
          <Link
            href="#top"
            className="flex items-center gap-3 shrink-0 group focus:outline-none"
            onClick={() => setMenuOpen(false)}
          >
            <span className="w-10 h-10 rounded-xl bg-amber-gold text-white font-black text-xl flex items-center justify-center shadow-sm group-hover:bg-amber-gold-hover transition-colors">
              {settings.businessName.trim().charAt(0) || "إ"}
            </span>
            <div className="leading-tight">
              <span className="block text-base sm:text-lg font-extrabold text-white whitespace-nowrap">
                {settings.businessName}
              </span>
              <span className="hidden sm:block text-xs text-ink-light-muted font-medium">
                {settings.city}
              </span>
            </div>
          </Link>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden xl:flex items-center gap-6"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-bold text-ink-light/90 hover:text-amber-gold transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <a
              href={telHref}
              id="header-call-btn"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-amber-gold text-white hover:bg-amber-gold-hover font-extrabold text-sm transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span>اتصل الآن</span>
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              id="header-whatsapp-btn"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-whatsapp text-white hover:bg-whatsapp-hover font-extrabold text-sm transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>واتساب</span>
            </a>
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="xl:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl bg-charcoal-surface border border-white/15 text-white hover:border-amber-gold transition-colors shrink-0 cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="xl:hidden bg-charcoal-deep border-t border-white/10 max-h-[calc(100dvh-72px)] overflow-y-auto">
          <div className="px-4 py-5 space-y-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-center min-h-[48px] px-4 rounded-xl text-base font-bold text-white hover:bg-charcoal-surface hover:text-amber-gold transition-colors"
              >
                {link.label}
              </a>
            ))}

            <div className="pt-4 mt-4 border-t border-white/10 space-y-2.5 text-sm text-ink-light-muted px-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-gold shrink-0" />
                <span>{settings.city}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-gold shrink-0" />
                <span>{settings.workingHours}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4">
              <a
                href={telHref}
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl bg-amber-gold text-white font-extrabold text-sm"
              >
                <Phone className="w-4 h-4" />
                <span>اتصل الآن</span>
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl bg-whatsapp text-white font-extrabold text-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>واتساب</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
