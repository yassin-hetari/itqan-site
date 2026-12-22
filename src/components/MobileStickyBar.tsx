import { Phone, MessageCircle } from "lucide-react";
import type { SiteSettings } from "@/lib/data/types";
import { getTelHref, getWhatsAppHref } from "@/lib/contact";

interface MobileStickyBarProps {
  settings: SiteSettings;
}

export function MobileStickyBar({ settings }: MobileStickyBarProps) {
  const telHref = getTelHref(settings.phone);
  const whatsappHref = getWhatsAppHref(
    settings.whatsapp,
    settings.defaultWhatsappMessage
  );

  return (
    <div
      role="region"
      aria-label="أزرار التواصل السريع"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-charcoal-deep/95 backdrop-blur-md border-t border-white/15 px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(15,23,42,0.32)]"
    >
      <div className="grid grid-cols-2 gap-2.5">
        <a
          href={telHref}
          id="mobile-sticky-call-btn"
          className="min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl bg-amber-gold text-white active:bg-amber-gold-hover font-extrabold text-base transition-colors"
        >
          <Phone className="w-5 h-5 shrink-0" />
          <span>اتصل الآن</span>
        </a>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          id="mobile-sticky-whatsapp-btn"
          className="min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl bg-whatsapp text-white active:bg-whatsapp-hover font-extrabold text-base transition-colors"
        >
          <MessageCircle className="w-5 h-5 shrink-0" />
          <span>واتساب</span>
        </a>
      </div>
    </div>
  );
}
