"use client";

import { useState, type FormEvent } from "react";
import {
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  CheckCircle2,
  Send,
  AlertCircle,
  Mail,
} from "lucide-react";
import type { ServiceItem, SiteSettings } from "@/lib/data/types";
import {
  buildQuoteConfirmWhatsAppMessage,
  getTelHref,
  getWhatsAppHref,
} from "@/lib/contact";
import { useToast } from "./ToastProvider";

interface QuoteFormProps {
  services: ServiceItem[];
  settings: SiteSettings;
}

interface SubmittedResult {
  referenceCode: string;
  name: string;
  phone: string;
  serviceTitle: string;
  city: string;
  areaOrDetails: string;
}

export function QuoteForm({ services, settings }: QuoteFormProps) {
  const { notify } = useToast();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [customService, setCustomService] = useState(
    services[0]?.title ?? "تشطيبات متكاملة"
  );
  const [city, setCity] = useState("");
  const [areaOrDetails, setAreaOrDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<SubmittedResult | null>(null);

  const telHref = getTelHref(settings.phone);
  const whatsappHref = getWhatsAppHref(
    settings.whatsapp,
    settings.defaultWhatsappMessage
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      const msg = "يا هلا، اكتب اسمك الكريم (حرفين على الأقل).";
      setError(msg);
      notify(msg, "error");
      return;
    }
    if (phone.trim().length < 7) {
      const msg = "يرجى كتابة رقم جوال أو واتساب صحيح للتواصل معك.";
      setError(msg);
      notify(msg, "error");
      return;
    }
    if (city.trim().length < 2) {
      const msg = "اكتب اسم الحي أو المنطقة عشان نرتب لك المعاينة.";
      setError(msg);
      notify(msg, "error");
      return;
    }

    setSubmitting(true);

    try {
      const selected = services.find((s) => s.id === serviceId);
      const serviceTitle = selected?.title ?? customService;

      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          serviceId: selected?.id,
          serviceTitle,
          city: city.trim(),
          areaOrDetails: areaOrDetails.trim(),
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        item?: {
          referenceCode: string;
          name: string;
          phone: string;
          serviceTitle: string;
          city: string;
          areaOrDetails?: string;
        };
      };

      if (!res.ok || !data.item) {
        const msg =
          data.error ?? "تعذر إرسال الطلب حالياً، تواصل معنا مباشرة على الواتساب.";
        setError(msg);
        notify(msg, "error");
        return;
      }

      setSubmitted({
        referenceCode: data.item.referenceCode,
        name: data.item.name,
        phone: data.item.phone,
        serviceTitle: data.item.serviceTitle,
        city: data.item.city,
        areaOrDetails: data.item.areaOrDetails ?? "",
      });

      notify(
        `تم استلام طلبك برقم ${data.item.referenceCode} بنجاح!`,
        "success",
        "وصلنا طلب المعاينة"
      );

      setName("");
      setPhone("");
      setCity("");
      setAreaOrDetails("");
    } catch {
      const msg = "صار خطأ بالاتصال، تقدر تتصل فينا أو ترسل على الواتساب مباشرة.";
      setError(msg);
      notify(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="quote" className="py-16 sm:py-24 bg-off-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Contact Info Panel */}
          <div className="lg:col-span-5 bg-charcoal-deep text-ink-light rounded-2xl p-6 sm:p-9 border border-white/10">
            <span className="inline-block text-sm font-extrabold text-amber-gold mb-2">
              تواصل فوري وسريع
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight mb-4">
              اطلب معاينة أو عرض سعر
            </h2>
            <p className="text-base text-ink-light-muted leading-[1.85] mb-8">
              عبّ البيانات السريعة وبنتواصل معك فوراً نرتب موعد المعاينة المجانية
              ونعطيك السعر الواضح والمدة المناسبة بدون أي التزام.
            </p>

            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-3.5 p-4 rounded-xl bg-charcoal-surface border border-white/10">
                <div className="w-11 h-11 rounded-xl bg-amber-gold/20 text-amber-gold flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <span className="block text-xs font-semibold text-ink-light-muted mb-0.5">
                    اتصال مباشر
                  </span>
                  <a
                    href={telHref}
                    className="text-base font-extrabold text-white hover:text-amber-gold transition-colors dir-ltr inline-block"
                  >
                    {settings.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-xl bg-charcoal-surface border border-white/10">
                <div className="w-11 h-11 rounded-xl bg-whatsapp/25 text-emerald-400 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <span className="block text-xs font-semibold text-ink-light-muted mb-0.5">
                    واتساب
                  </span>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-base font-extrabold text-white hover:text-emerald-400 transition-colors dir-ltr inline-block"
                  >
                    +{settings.whatsapp.replace(/\D/g, "")}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 px-2 pt-2 text-base text-ink-light-muted">
                <MapPin className="w-4 h-4 text-amber-gold shrink-0 mt-1.5" />
                <span>
                  {settings.city}
                  {settings.address ? ` — ${settings.address}` : ""}
                </span>
              </div>
              <div className="flex items-start gap-3 px-2 text-base text-ink-light-muted">
                <Clock className="w-4 h-4 text-amber-gold shrink-0 mt-1.5" />
                <span>{settings.workingHours}</span>
              </div>
              {settings.email && (
                <div className="flex items-start gap-3 px-2 text-sm text-ink-light-muted">
                  <Mail className="w-4 h-4 text-amber-gold shrink-0 mt-1.5" />
                  <span className="dir-ltr">{settings.email}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <a
                href={telHref}
                className="inline-flex items-center justify-center gap-2 min-h-[50px] px-4 rounded-xl bg-amber-gold text-white hover:bg-amber-gold-hover font-extrabold text-sm sm:text-base transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>اتصل الآن</span>
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[50px] px-4 rounded-xl bg-whatsapp text-white hover:bg-whatsapp-hover font-extrabold text-sm sm:text-base transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>واتساب</span>
              </a>
            </div>
          </div>

          {/* Quote Form Panel */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-9 border border-stone-border shadow-sm">
            {submitted ? (
              <div className="py-6 text-center">
                <div className="w-16 h-16 rounded-full bg-whatsapp/15 text-whatsapp mx-auto flex items-center justify-center mb-5">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="text-2xl font-black text-ink-primary mb-2">
                  وصلنا طلبك يا {submitted.name}!
                </h3>
                <p className="text-base text-ink-muted max-w-lg mx-auto leading-[1.85] mb-5">
                  تم حفظ طلبك لخدمة{" "}
                  <span className="font-bold text-ink-primary">
                    {submitted.serviceTitle}
                  </span>{" "}
                  في <span className="font-bold text-ink-primary">{submitted.city}</span>{" "}
                  بنجاح. عشان يوصلك تأكيد أسرع، اضغط الزر الأخضر لإرسال نفس الطلب
                  مباشرة على واتساب الفريق.
                </p>

                <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-off-white border border-stone-border text-sm font-bold text-ink-primary mb-7">
                  <span>رقم الطلب المرجعي:</span>
                  <span className="text-amber-gold-hover font-black dir-ltr">
                    {submitted.referenceCode}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row justify-center gap-3">
                  <a
                    href={getWhatsAppHref(
                      settings.whatsapp,
                      buildQuoteConfirmWhatsAppMessage(submitted)
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    id="quote-confirm-whatsapp-btn"
                    className="inline-flex items-center justify-center gap-2 min-h-[54px] px-7 py-3.5 rounded-xl bg-whatsapp text-white hover:bg-whatsapp-hover font-extrabold text-base transition-colors shadow-md"
                  >
                    <MessageCircle className="w-5 h-5 shrink-0" />
                    <span>أرسل طلبك الآن عبر واتساب لتأكيد أسرع</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="min-h-[54px] px-6 py-3.5 rounded-xl border border-stone-border text-ink-primary hover:bg-off-white font-bold text-sm sm:text-base transition-colors cursor-pointer"
                  >
                    طلب معاينة جديدة
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-ink-primary mb-1">
                    احجز معاينتك المجانية
                  </h3>
                  <p className="text-base text-ink-muted">
                    الحقول المعلّمة بعلامة (*) مطلوبة عشان نتواصل معك بسرعة.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-center gap-2.5 px-4 py-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm sm:text-base font-semibold"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="quote-name"
                      className="block text-sm sm:text-base font-bold text-ink-primary mb-2"
                    >
                      الاسم الكريم *
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="مثال: فهد العتيبي"
                      className="w-full min-h-[50px] px-4 py-3 rounded-xl border border-stone-border bg-off-white/70 text-base text-ink-primary placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:border-amber-gold focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="quote-phone"
                      className="block text-sm sm:text-base font-bold text-ink-primary mb-2"
                    >
                      رقم الجوال / الواتساب *
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="05xxxxxxxx"
                      className="w-full min-h-[50px] px-4 py-3 rounded-xl border border-stone-border bg-off-white/70 text-base text-ink-primary placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:border-amber-gold focus:bg-white transition-all text-start dir-ltr"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="quote-service"
                      className="block text-sm sm:text-base font-bold text-ink-primary mb-2"
                    >
                      الخدمة المطلوبة *
                    </label>
                    <select
                      id="quote-service"
                      value={serviceId || customService}
                      onChange={(e) => {
                        const match = services.find(
                          (s) => s.id === e.target.value
                        );
                        if (match) {
                          setServiceId(match.id);
                          setCustomService(match.title);
                        } else {
                          setServiceId("");
                          setCustomService(e.target.value);
                        }
                      }}
                      className="w-full min-h-[50px] px-4 py-3 rounded-xl border border-stone-border bg-off-white/70 text-base text-ink-primary focus:outline-none focus:ring-2 focus:ring-amber-gold focus:border-amber-gold focus:bg-white transition-all"
                    >
                      {services.map((srv) => (
                        <option key={srv.id} value={srv.id}>
                          {srv.category} — {srv.title}
                        </option>
                      ))}
                      <option value="أكثر من خدمة (تشطيب أو ترميم متكامل)">
                        أكثر من خدمة (تشطيب أو ترميم متكامل)
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="quote-city"
                      className="block text-sm sm:text-base font-bold text-ink-primary mb-2"
                    >
                      الحي / المنطقة *
                    </label>
                    <input
                      id="quote-city"
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="مثال: الرياض - حي النرجس"
                      className="w-full min-h-[50px] px-4 py-3 rounded-xl border border-stone-border bg-off-white/70 text-base text-ink-primary placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:border-amber-gold focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="quote-details"
                    className="block text-sm sm:text-base font-bold text-ink-primary mb-2"
                  >
                    المساحة التقريبية أو تفاصيل الشغل (اختياري)
                  </label>
                  <textarea
                    id="quote-details"
                    rows={4}
                    value={areaOrDetails}
                    onChange={(e) => setAreaOrDetails(e.target.value)}
                    placeholder="اكتب لنا باختصار وش المطلوب، المساحة التقريبية، أو الوقت اللي يناسبك للمعاينة..."
                    className="w-full px-4 py-3 rounded-xl border border-stone-border bg-off-white/70 text-base text-ink-primary placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:border-amber-gold focus:bg-white transition-all resize-none"
                  />
                </div>

                <button
                  type="submit"
                  id="quote-submit-btn"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2.5 min-h-[54px] px-6 py-4 rounded-xl bg-charcoal-deep text-white hover:bg-amber-gold disabled:opacity-60 font-extrabold text-base sm:text-lg transition-colors cursor-pointer"
                >
                  <Send className="w-5 h-5" />
                  <span>
                    {submitting ? "جاري إرسال طلبك..." : "إرسال طلب المعاينة الآن"}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
