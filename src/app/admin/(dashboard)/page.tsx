import Link from "next/link";
import {
  Wrench,
  Inbox,
  CheckCircle2,
  Eye,
  MessageCircle,
  Settings,
  ArrowLeft,
} from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { getSettings, listRequests, listServices } from "@/lib/data";
import { buildCustomerReplyMessage, getWhatsAppHref } from "@/lib/contact";

export const dynamic = "force-dynamic";

const STATUS_BADGE: Record<string, string> = {
  جديد: "bg-amber-gold-soft text-amber-gold-hover border-amber-gold/40",
  "تم التواصل": "bg-sky-50 text-sky-800 border-sky-200",
  "قيد المعاينة": "bg-indigo-50 text-indigo-800 border-indigo-200",
  مكتمل: "bg-emerald-50 text-emerald-800 border-emerald-200",
  ملغي: "bg-stone-100 text-stone-600 border-stone-300",
};

export default async function AdminOverviewPage() {
  const session = await getAdminSession();
  const [settings, services, requests] = await Promise.all([
    getSettings(),
    listServices({ onlyActive: false, accessToken: session?.accessToken }),
    listRequests(session?.accessToken),
  ]);

  const visibleServices = services.filter((s) => s.isActive).length;
  const newRequests = requests.filter((r) => r.status === "جديد").length;
  const completedRequests = requests.filter((r) => r.status === "مكتمل").length;
  const recent = requests.slice(0, 5);

  return (
    <div className="space-y-7">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-ink-primary">
            نظرة عامة
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            مرحباً بك في لوحة إدارة {settings.businessName}. تابع الطلبات وعدّل
            الخدمات وبيانات التواصل بكل سهولة.
          </p>
        </div>

        <Link
          href="/admin/services"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-charcoal-deep text-amber-gold hover:bg-amber-gold hover:text-charcoal-deep font-extrabold text-sm transition-colors shrink-0"
        >
          <Wrench className="w-4 h-4" />
          <span>إدارة الخدمات</span>
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-stone-border">
          <div className="w-10 h-10 rounded-xl bg-amber-gold-soft text-amber-gold-hover flex items-center justify-center mb-3">
            <Inbox className="w-5 h-5" />
          </div>
          <span className="block text-2xl sm:text-3xl font-black text-ink-primary">
            {newRequests}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-ink-muted">
            طلبات جديدة
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-border">
          <div className="w-10 h-10 rounded-xl bg-charcoal-deep text-amber-gold flex items-center justify-center mb-3">
            <Eye className="w-5 h-5" />
          </div>
          <span className="block text-2xl sm:text-3xl font-black text-ink-primary">
            {visibleServices}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-ink-muted">
            خدمات ظاهرة بالموقع
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-border">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-whatsapp flex items-center justify-center mb-3">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <span className="block text-2xl sm:text-3xl font-black text-ink-primary">
            {completedRequests}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-ink-muted">
            طلبات مكتملة
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-border">
          <div className="w-10 h-10 rounded-xl bg-stone-muted text-ink-primary flex items-center justify-center mb-3">
            <Wrench className="w-5 h-5" />
          </div>
          <span className="block text-2xl sm:text-3xl font-black text-ink-primary">
            {requests.length}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-ink-muted">
            إجمالي الطلبات
          </span>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/admin/services"
          className="group bg-white rounded-2xl p-5 border border-stone-border hover:border-amber-gold transition-colors flex items-center justify-between gap-3"
        >
          <div>
            <h2 className="text-base font-extrabold text-ink-primary mb-1">
              الخدمات والصور والأيقونات
            </h2>
            <p className="text-xs text-ink-muted">
              إضافة أو تعديل أو إخفاء الخدمات ({services.length} خدمة)
            </p>
          </div>
          <ArrowLeft className="w-5 h-5 text-ink-muted group-hover:text-amber-gold-hover shrink-0" />
        </Link>

        <Link
          href="/admin/requests"
          className="group bg-white rounded-2xl p-5 border border-stone-border hover:border-amber-gold transition-colors flex items-center justify-between gap-3"
        >
          <div>
            <h2 className="text-base font-extrabold text-ink-primary mb-1">
              طلبات العملاء الواردة
            </h2>
            <p className="text-xs text-ink-muted">
              تغيير الحالة والرد عبر واتساب بضغطة واحدة
            </p>
          </div>
          <ArrowLeft className="w-5 h-5 text-ink-muted group-hover:text-amber-gold-hover shrink-0" />
        </Link>

        <Link
          href="/admin/settings"
          className="group bg-white rounded-2xl p-5 border border-stone-border hover:border-amber-gold transition-colors flex items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <h2 className="text-base font-extrabold text-ink-primary mb-1 flex items-center gap-1.5">
              <Settings className="w-4 h-4 text-amber-gold-hover" />
              <span>إعدادات الموقع والتواصل</span>
            </h2>
            <p className="text-xs text-ink-muted truncate">
              {settings.city} • {settings.phone}
            </p>
          </div>
          <ArrowLeft className="w-5 h-5 text-ink-muted group-hover:text-amber-gold-hover shrink-0" />
        </Link>
      </div>

      {/* Recent Requests */}
      <div className="bg-white rounded-2xl border border-stone-border overflow-hidden">
        <div className="p-5 border-b border-stone-border flex items-center justify-between gap-3">
          <h2 className="text-lg font-black text-ink-primary">
            أحدث طلبات العملاء
          </h2>
          <Link
            href="/admin/requests"
            className="text-sm font-bold text-amber-gold-hover hover:underline"
          >
            عرض الكل
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="p-10 text-center text-ink-muted text-sm font-semibold">
            لا توجد طلبات واردة حتى الآن.
          </div>
        ) : (
          <div className="divide-y divide-stone-border">
            {recent.map((req) => {
              const waHref = getWhatsAppHref(
                req.phone,
                buildCustomerReplyMessage({
                  customerName: req.name,
                  serviceTitle: req.serviceTitle,
                  businessName: settings.businessName,
                })
              );

              return (
                <div
                  key={req.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-off-white/50 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-extrabold text-ink-primary">
                        {req.name}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                          STATUS_BADGE[req.status] ??
                          "bg-stone-100 text-stone-700 border-stone-200"
                        }`}
                      >
                        {req.status}
                      </span>
                      <span className="text-xs text-ink-muted font-semibold dir-ltr">
                        {req.referenceCode}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-ink-muted">
                      {req.serviceTitle} • {req.city}
                    </p>
                  </div>

                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-whatsapp text-white hover:bg-whatsapp-hover font-bold text-xs sm:text-sm transition-colors shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>رد واتساب</span>
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
