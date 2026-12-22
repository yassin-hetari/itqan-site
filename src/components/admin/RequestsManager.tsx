"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Phone,
  MessageCircle,
  Search,
  Trash2,
  MapPin,
  Clock,
} from "lucide-react";
import {
  REQUEST_STATUSES,
  type QuoteRequest,
  type RequestStatus,
} from "@/lib/data/types";
import {
  buildCustomerReplyMessage,
  getTelHref,
  getWhatsAppHref,
} from "@/lib/contact";
import { useToast } from "@/components/ToastProvider";

interface RequestsManagerProps {
  initialRequests: QuoteRequest[];
  businessName: string;
  businessWhatsapp: string;
}

const STATUS_STYLE: Record<RequestStatus, string> = {
  جديد: "bg-amber-gold-soft text-amber-gold-hover border-amber-gold/40",
  "تم التواصل": "bg-sky-50 text-sky-800 border-sky-200",
  "قيد المعاينة": "bg-indigo-50 text-indigo-800 border-indigo-200",
  مكتمل: "bg-emerald-50 text-emerald-800 border-emerald-200",
  ملغي: "bg-slate-100 text-slate-600 border-slate-300",
};

function formatDateArabic(iso: string): string {
  try {
    return new Intl.DateTimeFormat("ar-SA", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function RequestsManager({
  initialRequests,
  businessName,
}: RequestsManagerProps) {
  const router = useRouter();
  const { notify } = useToast();
  const [requests, setRequests] = useState<QuoteRequest[]>(initialRequests);
  const [statusFilter, setStatusFilter] = useState<"الكل" | RequestStatus>(
    "الكل"
  );
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const showToast = (msg: string, variant: "success" | "error" = "success") => {
    notify(msg, variant);
  };

  useEffect(() => {
    const unread = requests.filter((r) => r.status === "جديد").length;
    window.dispatchEvent(new CustomEvent("itqan:unread-count", { detail: unread }));
  }, [requests]);

  useEffect(() => {
    const onNewRequest = (e: Event) => {
      const incoming = (e as CustomEvent<QuoteRequest>).detail;
      if (!incoming?.id) return;
      setRequests((prev) =>
        prev.some((r) => r.id === incoming.id) ? prev : [incoming, ...prev]
      );
    };
    window.addEventListener("itqan:new-request", onNewRequest);
    return () => window.removeEventListener("itqan:new-request", onNewRequest);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((req) => {
      if (statusFilter !== "الكل" && req.status !== statusFilter) return false;
      if (!q) return true;
      return (
        req.name.toLowerCase().includes(q) ||
        req.phone.toLowerCase().includes(q) ||
        req.serviceTitle.toLowerCase().includes(q) ||
        req.city.toLowerCase().includes(q) ||
        req.referenceCode.toLowerCase().includes(q)
      );
    });
  }, [requests, statusFilter, search]);

  const handleStatusChange = async (id: string, status: RequestStatus) => {
    const res = await fetch(`/api/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
      showToast(`تم تحديث حالة الطلب إلى «${status}»`);
      router.refresh();
    } else {
      showToast("تعذر تحديث حالة الطلب", "error");
    }
  };

  const handleNotesBlur = async (id: string, notes: string) => {
    const res = await fetch(`/api/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes }),
    });
    if (res.ok) {
      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, notes } : r))
      );
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/requests/${id}`, { method: "DELETE" });
    if (res.ok) {
      setRequests((prev) => prev.filter((r) => r.id !== id));
      setDeletingId(null);
      showToast("تم حذف الطلب بنجاح");
      router.refresh();
    } else {
      showToast("تعذر حذف الطلب", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-ink-primary">
          طلبات العملاء الواردة
        </h1>
        <p className="text-base text-ink-muted mt-1">
          تابع طلبات المعاينة وعروض الأسعار، حدّث الحالة، ورد على العميل عبر
          الواتساب بضغطة واحدة.
        </p>
      </div>

      {/* Search + Status Filters */}
      <div className="bg-white rounded-2xl p-4 border border-stone-border space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-ink-muted absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث بالاسم، رقم الهاتف، الخدمة، المدينة أو رقم الطلب..."
            className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-stone-border bg-off-white/60 text-sm focus:outline-none focus:ring-2 focus:ring-amber-gold focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(["الكل", ...REQUEST_STATUSES] as const).map((st) => {
            const count =
              st === "الكل"
                ? requests.length
                : requests.filter((r) => r.status === st).length;
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                  active
                    ? "bg-charcoal-deep text-amber-gold border-charcoal-deep"
                    : "bg-off-white text-ink-primary border-stone-border hover:border-amber-gold"
                }`}
              >
                <span>{st}</span>
                <span className="opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Requests List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-border p-12 text-center text-ink-muted font-semibold">
          لا توجد طلبات مطابقة للبحث أو التصفية الحالية.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((req) => {
            const waHref = getWhatsAppHref(
              req.phone,
              buildCustomerReplyMessage({
                customerName: req.name,
                serviceTitle: req.serviceTitle,
                businessName,
              })
            );

            return (
              <article
                key={req.id}
                className="bg-white rounded-2xl border border-stone-border p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-black text-ink-primary">
                        {req.name}
                      </h2>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                          STATUS_STYLE[req.status]
                        }`}
                      >
                        {req.status}
                      </span>
                      <span className="text-xs font-bold text-ink-muted dir-ltr">
                        {req.referenceCode}
                      </span>
                    </div>

                    <p className="text-sm font-extrabold text-amber-gold-hover">
                      الخدمة: {req.serviceTitle}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {req.city}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {formatDateArabic(req.createdAt)}
                      </span>
                      <span className="dir-ltr font-bold text-ink-primary">
                        {req.phone}
                      </span>
                    </div>
                  </div>

                  {/* Status Dropdown */}
                  <select
                    aria-label={`تغيير حالة طلب ${req.name}`}
                    value={req.status}
                    onChange={(e) =>
                      handleStatusChange(req.id, e.target.value as RequestStatus)
                    }
                    className="px-3.5 py-2 rounded-xl border border-stone-border bg-off-white text-sm font-bold text-ink-primary focus:outline-none focus:ring-2 focus:ring-amber-gold cursor-pointer shrink-0"
                  >
                    {REQUEST_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                {req.areaOrDetails && (
                  <div className="p-3.5 rounded-xl bg-off-white border border-stone-border text-sm text-ink-primary leading-relaxed">
                    {req.areaOrDetails}
                  </div>
                )}

                {/* Internal Note */}
                <div>
                  <input
                    type="text"
                    defaultValue={req.notes ?? ""}
                    onBlur={(e) => handleNotesBlur(req.id, e.target.value)}
                    placeholder="ملاحظة داخلية خاصة بك (تُحفظ تلقائياً عند الخروج من الحقل)..."
                    className="w-full px-3.5 py-2 rounded-lg border border-stone-border/80 bg-off-white/40 text-xs text-ink-primary placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-amber-gold focus:bg-white"
                  />
                </div>

                {/* Action Row */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-stone-border">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-whatsapp text-white hover:bg-whatsapp-hover text-xs sm:text-sm font-extrabold transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>رد واتساب بضغطة</span>
                    </a>
                    <a
                      href={getTelHref(req.phone)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-charcoal-deep text-amber-gold hover:bg-amber-gold hover:text-charcoal-deep text-xs sm:text-sm font-extrabold transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                      <span>اتصال</span>
                    </a>
                  </div>

                  {deletingId === req.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDelete(req.id)}
                        className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                      >
                        تأكيد الحذف
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingId(null)}
                        className="px-2.5 py-2 rounded-lg bg-off-white border border-stone-border text-xs font-bold cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      aria-label="حذف الطلب"
                      onClick={() => setDeletingId(req.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>حذف</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
