"use client";

import { useState, useMemo, useRef, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  X,
  AlertCircle,
  Loader2,
} from "lucide-react";
import {
  SERVICE_CATEGORIES,
  type ServiceCategory,
  type ServiceItem,
} from "@/lib/data/types";
import { LucideIcon } from "@/components/LucideIcon";
import { useToast } from "@/components/ToastProvider";
import { IconPicker } from "./IconPicker";

interface ServicesManagerProps {
  initialServices: ServiceItem[];
}

interface FormState {
  id?: string;
  title: string;
  category: ServiceCategory;
  description: string;
  priceNote: string;
  imageUrl: string;
  iconName: string;
  isActive: boolean;
  sortOrder: number;
}

const PRESET_IMAGES = [
  { url: "/images/service-plumbing.jpg", label: "سباكة حديثة" },
  { url: "/images/service-leak-repair.jpg", label: "مواسير وتأسيس" },
  { url: "/images/service-finishing.jpg", label: "تشطيب داخلي" },
  { url: "/images/service-kitchen-finishing.jpg", label: "مطبخ عصري" },
  { url: "/images/service-renovation.jpg", label: "ترميم وتأهيل" },
  { url: "/images/service-crack-repair.jpg", label: "معالجة جدران" },
  { url: "/images/service-tiling.jpg", label: "بورسلين بالليزر" },
  { url: "/images/service-marble-stairs.jpg", label: "رخام وسلالم" },
  { url: "/images/service-painting.jpg", label: "بوية داخلية" },
  { url: "/images/service-exterior-paint.jpg", label: "دهان واجهة" },
];

const EMPTY_FORM: FormState = {
  title: "",
  category: "سباكة",
  description: "",
  priceNote: "معاينة مجانية • تسعير واضح بعد الفحص",
  imageUrl: "/images/service-plumbing.jpg",
  iconName: "Droplets",
  isActive: true,
  sortOrder: 10,
};

export function ServicesManager({ initialServices }: ServicesManagerProps) {
  const router = useRouter();
  const { notify } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [filterCat, setFilterCat] = useState<"الكل" | ServiceCategory>("الكل");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const showToast = (msg: string, variant: "success" | "error" = "success") => {
    notify(msg, variant);
  };

  const filtered = useMemo(() => {
    if (filterCat === "الكل") return services;
    return services.filter((s) => s.category === filterCat);
  }, [services, filterCat]);

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      sortOrder: services.length + 1,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (service: ServiceItem) => {
    setForm({
      id: service.id,
      title: service.title,
      category: service.category,
      description: service.description,
      priceNote: service.priceNote,
      imageUrl: service.imageUrl,
      iconName: service.iconName,
      isActive: service.isActive,
      sortOrder: service.sortOrder,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setFormError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setFormError(data.error ?? "تعذر رفع الصورة");
        return;
      }
      setForm((prev) => ({ ...prev, imageUrl: data.url! }));
      showToast("تم رفع الصورة بنجاح");
    } catch {
      setFormError("تعذر رفع الصورة، يرجى المحاولة مرة أخرى");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      const isEdit = Boolean(form.id);
      const url = isEdit ? `/api/services/${form.id}` : "/api/services";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          category: form.category,
          description: form.description,
          priceNote: form.priceNote,
          imageUrl: form.imageUrl,
          iconName: form.iconName,
          isActive: form.isActive,
          sortOrder: Number(form.sortOrder) || 10,
        }),
      });
      const data = (await res.json()) as {
        item?: ServiceItem;
        error?: string;
      };
      if (!res.ok || !data.item) {
        setFormError(data.error ?? "تعذر حفظ بيانات الخدمة");
        return;
      }

      if (isEdit) {
        setServices((prev) =>
          prev
            .map((s) => (s.id === data.item!.id ? data.item! : s))
            .sort((a, b) => a.sortOrder - b.sortOrder)
        );
        showToast("تم تحديث الخدمة بنجاح");
      } else {
        setServices((prev) =>
          [...prev, data.item!].sort((a, b) => a.sortOrder - b.sortOrder)
        );
        showToast("تمت إضافة الخدمة الجديدة بنجاح");
      }

      setModalOpen(false);
      router.refresh();
    } catch {
      setFormError("حدث خطأ في الاتصال بالخادم");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (service: ServiceItem) => {
    const next = !service.isActive;
    const res = await fetch(`/api/services/${service.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: next }),
    });
    if (res.ok) {
      setServices((prev) =>
        prev.map((s) => (s.id === service.id ? { ...s, isActive: next } : s))
      );
      showToast(next ? "تم إظهار الخدمة على الموقع" : "تم إخفاء الخدمة مؤقتاً");
      router.refresh();
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/services/${id}`, { method: "DELETE" });
    if (res.ok) {
      setServices((prev) => prev.filter((s) => s.id !== id));
      setDeletingId(null);
      showToast("تم حذف الخدمة");
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-ink-primary">
            إدارة الخدمات
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            أضف أو عدّل أو أخفِ الخدمات مع رفع الصور واختيار أيقونة لكل خدمة.
          </p>
        </div>

        <button
          type="button"
          id="add-service-btn"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-amber-gold text-white hover:bg-amber-gold-hover font-extrabold text-sm transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة خدمة جديدة</span>
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(["الكل", ...SERVICE_CATEGORIES] as const).map((cat) => {
          const active = filterCat === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                active
                  ? "bg-charcoal-deep text-amber-gold border-charcoal-deep"
                  : "bg-white text-ink-primary border-stone-border hover:border-amber-gold"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Service Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((service) => (
          <div
            key={service.id}
            className={`bg-white rounded-2xl border overflow-hidden flex flex-col transition-all ${
              service.isActive
                ? "border-stone-border"
                : "border-dashed border-stone-300 opacity-75"
            }`}
          >
            <div className="flex items-start gap-4 p-4">
              <div className="relative w-24 h-20 rounded-xl overflow-hidden bg-charcoal-deep shrink-0">
                <img
                  src={service.imageUrl}
                  alt={service.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-1 end-1 w-7 h-7 rounded-lg bg-white text-charcoal-deep flex items-center justify-center shadow">
                  <LucideIcon name={service.iconName} className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <span className="px-2 py-0.5 rounded-full bg-off-white border border-stone-border text-[11px] font-bold text-ink-primary">
                    {service.category}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      service.isActive
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-stone-200 text-stone-700"
                    }`}
                  >
                    {service.isActive ? "ظاهرة" : "مخفية"}
                  </span>
                </div>
                <h2 className="text-base font-extrabold text-ink-primary truncate">
                  {service.title}
                </h2>
                <p className="text-xs text-ink-muted line-clamp-2 mt-1 leading-relaxed">
                  {service.description}
                </p>
              </div>
            </div>

            <div className="px-4 pb-3 text-xs font-bold text-amber-gold-hover">
              {service.priceNote}
            </div>

            <div className="mt-auto px-4 py-3 bg-off-white/70 border-t border-stone-border flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(service)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-stone-border text-ink-primary hover:border-amber-gold text-xs font-bold cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>تعديل</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleActive(service)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-stone-border text-ink-primary hover:border-amber-gold text-xs font-bold cursor-pointer"
                >
                  {service.isActive ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>إخفاء</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 text-whatsapp" />
                      <span>إظهار</span>
                    </>
                  )}
                </button>
              </div>

              {deletingId === service.id ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleDelete(service.id)}
                    className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                  >
                    تأكيد الحذف
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingId(null)}
                    className="px-2 py-1.5 rounded-lg bg-white border border-stone-border text-xs font-bold cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  aria-label="حذف الخدمة"
                  onClick={() => setDeletingId(service.id)}
                  className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-charcoal-deep/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[92dvh] overflow-y-auto shadow-2xl border border-stone-border">
            <div className="sticky top-0 bg-white border-b border-stone-border px-5 py-4 flex items-center justify-between z-10">
              <h2 className="text-lg sm:text-xl font-black text-ink-primary">
                {form.id ? "تعديل الخدمة" : "إضافة خدمة جديدة"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="إغلاق"
                className="p-2 rounded-lg hover:bg-off-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-5">
              {formError && (
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-ink-primary mb-1.5">
                    اسم الخدمة *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="مثال: تركيب بورسلين بالليزر"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-border bg-off-white/60 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink-primary mb-1.5">
                    التخصص / القسم *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as ServiceCategory,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-border bg-off-white/60 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:bg-white"
                  >
                    {SERVICE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-ink-primary mb-1.5">
                  وصف الخدمة *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="اشرح باختصار تفاصيل العمل وجودة التنفيذ..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-border bg-off-white/60 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:bg-white resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-bold text-ink-primary mb-1.5">
                    ملاحظة السعر *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.priceNote}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, priceNote: e.target.value }))
                    }
                    placeholder="مثال: يبدأ من ... أو حسب المعاينة"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-border bg-off-white/60 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-ink-primary mb-1.5">
                    الترتيب
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        sortOrder: Number(e.target.value),
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-border bg-off-white/60 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:bg-white"
                  />
                </div>
              </div>

              {/* Photo Upload + Preview + Quick Presets */}
              <div className="space-y-3">
                <label className="block text-sm font-bold text-ink-primary">
                  صورة الخدمة *
                </label>
                <div className="flex flex-col sm:flex-row items-start gap-4">
                  <div className="relative w-full sm:w-44 aspect-[16/10] rounded-xl overflow-hidden border border-stone-border bg-charcoal-deep shrink-0">
                    <img
                      src={form.imageUrl}
                      alt="معاينة الصورة"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2 end-2 w-8 h-8 rounded-lg bg-white text-charcoal-deep flex items-center justify-center shadow">
                      <LucideIcon name={form.iconName} className="w-4 h-4" />
                    </span>
                  </div>

                  <div className="flex-1 w-full space-y-2.5">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e.target.files?.[0])}
                    />
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-dashed border-stone-border hover:border-amber-gold bg-off-white/60 text-sm font-bold text-ink-primary cursor-pointer"
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>جاري رفع الصورة...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-amber-gold-hover" />
                          <span>رفع صورة من الجوال أو الكمبيوتر</span>
                        </>
                      )}
                    </button>
                    <p className="text-[11px] text-ink-muted">
                      أو اختر بسرعة من مكتبة الصور الجاهزة أدناه (JPG / PNG / WebP حتى 5MB)
                    </p>
                  </div>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1">
                  {PRESET_IMAGES.map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, imageUrl: img.url }))
                      }
                      className={`shrink-0 w-20 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        form.imageUrl === img.url
                          ? "border-amber-gold shadow"
                          : "border-transparent opacity-80 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.label}
                        className="w-full h-12 object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Visual Lucide Icon Picker */}
              <IconPicker
                value={form.iconName}
                onChange={(name) =>
                  setForm((prev) => ({ ...prev, iconName: name }))
                }
              />

              {/* Visibility Toggle */}
              <label className="flex items-center gap-3 p-3.5 rounded-xl bg-off-white border border-stone-border cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, isActive: e.target.checked }))
                  }
                  className="w-5 h-5 accent-amber-gold"
                />
                <span className="text-sm font-bold text-ink-primary">
                  إظهار الخدمة مباشرة على الموقع العام
                </span>
              </label>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-stone-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-3 rounded-xl border border-stone-border text-sm font-bold text-ink-primary hover:bg-off-white cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="px-6 py-3 rounded-xl bg-charcoal-deep text-amber-gold hover:bg-amber-gold hover:text-charcoal-deep disabled:opacity-60 text-sm font-extrabold transition-colors cursor-pointer"
                >
                  {saving
                    ? "جاري الحفظ..."
                    : form.id
                    ? "حفظ التعديلات"
                    : "إضافة الخدمة"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
