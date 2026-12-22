"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  Check,
  AlertCircle,
  Phone,
  MessageCircle,
  ExternalLink,
} from "lucide-react";
import type { SiteSettings } from "@/lib/data/types";
import { getTelHref, getWhatsAppHref } from "@/lib/contact";
import { useToast } from "@/components/ToastProvider";

interface SettingsFormProps {
  initialSettings: SiteSettings;
}

export function SettingsForm({ initialSettings }: SettingsFormProps) {
  const router = useRouter();
  const { notify } = useToast();
  const [form, setForm] = useState({
    businessName: initialSettings.businessName,
    tagline: initialSettings.tagline,
    phone: initialSettings.phone,
    whatsapp: initialSettings.whatsapp,
    city: initialSettings.city,
    workingHours: initialSettings.workingHours,
    address: initialSettings.address ?? "",
    email: initialSettings.email ?? "",
    defaultWhatsappMessage: initialSettings.defaultWhatsappMessage,
  });

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewTel = getTelHref(form.phone);
  const previewWa = getWhatsAppHref(form.whatsapp, form.defaultWhatsappMessage);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        const msg = data.error ?? "تعذر حفظ الإعدادات";
        setError(msg);
        notify(msg, "error");
        return;
      }
      setSaved(true);
      notify("تم حفظ الإعدادات وتحديث جميع روابط الموقع فوراً!", "success");
      router.refresh();
      setTimeout(() => setSaved(false), 3500);
    } catch {
      const msg = "حدث خطأ في الاتصال، يرجى المحاولة مرة أخرى";
      setError(msg);
      notify(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-ink-primary">
          إعدادات الموقع والتواصل
        </h1>
        <p className="text-base text-ink-muted mt-1">
          أي تعديل تحفظه هنا يحدّث تلقائياً اسم الفريق وجميع أزرار الاتصال
          والواتساب في كامل الموقع.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-white rounded-2xl border border-stone-border p-5 sm:p-7 space-y-5"
        >
          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {saved && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-whatsapp text-white text-sm font-bold">
              <Check className="w-4 h-4 shrink-0" />
              <span>تم حفظ الإعدادات وتحديث جميع روابط الموقع بنجاح</span>
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-ink-primary mb-1.5">
              اسم النشاط التجاري *
            </label>
            <input
              type="text"
              required
              id="settings-business-name"
              value={form.businessName}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, businessName: e.target.value }))
              }
              className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-stone-border bg-off-white/60 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-ink-primary mb-1.5">
              الوصف المختصر (يظهر في الواجهة الرئيسية والتذييل) *
            </label>
            <textarea
              rows={3}
              required
              value={form.tagline}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, tagline: e.target.value }))
              }
              className="w-full px-4 py-3 rounded-xl border border-stone-border bg-off-white/60 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:bg-white resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-ink-primary mb-1.5">
                رقم الاتصال الهاتفي (مع كود الدولة) *
              </label>
              <input
                type="tel"
                required
                id="settings-phone"
                value={form.phone}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, phone: e.target.value }))
                }
                placeholder="+967779247441"
                className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-stone-border bg-off-white/60 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:bg-white dir-ltr text-start"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-ink-primary mb-1.5">
                رقم الواتساب (مع كود الدولة بدون +) *
              </label>
              <input
                type="tel"
                required
                id="settings-whatsapp"
                value={form.whatsapp}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, whatsapp: e.target.value }))
                }
                placeholder="967779247441"
                className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-stone-border bg-off-white/60 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:bg-white dir-ltr text-start"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-ink-primary mb-1.5">
                المدينة / نطاق التغطية *
              </label>
              <input
                type="text"
                required
                id="settings-city"
                value={form.city}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, city: e.target.value }))
                }
                placeholder="الرياض والمناطق المجاورة"
                className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-stone-border bg-off-white/60 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-ink-primary mb-1.5">
                ساعات العمل *
              </label>
              <input
                type="text"
                required
                id="settings-hours"
                value={form.workingHours}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, workingHours: e.target.value }))
                }
                className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-stone-border bg-off-white/60 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-ink-primary mb-1.5">
                وصف الموقع / الحي (اختياري)
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, address: e.target.value }))
                }
                className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-stone-border bg-off-white/60 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-ink-primary mb-1.5">
                البريد الإلكتروني (اختياري)
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
                className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-stone-border bg-off-white/60 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:bg-white dir-ltr text-start"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-ink-primary mb-1.5">
              رسالة الواتساب الافتراضية *
            </label>
            <textarea
              rows={2}
              required
              value={form.defaultWhatsappMessage}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  defaultWhatsappMessage: e.target.value,
                }))
              }
              className="w-full px-4 py-3 rounded-xl border border-stone-border bg-off-white/60 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:bg-white resize-none"
            />
          </div>

          <button
            type="submit"
            id="settings-save-btn"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 min-h-[50px] px-7 py-3.5 rounded-xl bg-amber-gold text-white hover:bg-amber-gold-hover disabled:opacity-60 font-extrabold text-base transition-colors cursor-pointer"
          >
            <Save className="w-5 h-5" />
            <span>{saving ? "جاري الحفظ..." : "حفظ التغييرات"}</span>
          </button>
        </form>

        {/* Live Link Preview Card */}
        <div className="lg:col-span-4 bg-charcoal-deep text-ink-light rounded-2xl p-6 space-y-5 border border-white/10">
          <h2 className="text-lg font-black text-white">
            معاينة الروابط التلقائية
          </h2>
          <p className="text-sm text-ink-light-muted leading-relaxed">
            أي رقم جوال سعودي يكتبه العميل بصيغة{" "}
            <span className="dir-ltr inline-block font-bold text-white">05XXXXXXXX</span>{" "}
            يتحوّل تلقائياً إلى{" "}
            <span className="dir-ltr inline-block font-bold text-emerald-400">9665XXXXXXXX</span>{" "}
            عند الرد عليه بالواتساب من لوحة الإدارة.
          </p>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-charcoal-surface border border-white/10">
              <div className="flex items-center gap-2 text-amber-gold text-xs font-bold mb-1.5">
                <Phone className="w-4 h-4" />
                <span>رابط الاتصال المباشر</span>
              </div>
              <p className="text-xs text-white break-all dir-ltr font-semibold">
                {previewTel}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-charcoal-surface border border-white/10">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold mb-1.5">
                <MessageCircle className="w-4 h-4" />
                <span>رابط الواتساب المباشر</span>
              </div>
              <p className="text-xs text-white break-all dir-ltr font-semibold mb-2">
                {previewWa.split("?")[0]}
              </p>
              <a
                href={previewWa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>تجربة رابط الواتساب</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
