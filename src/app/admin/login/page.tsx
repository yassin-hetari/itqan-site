import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const settings = await getSettings();
  const supabaseConfigured = isSupabaseConfigured();

  return (
    <div className="min-h-screen bg-charcoal-deep flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-charcoal-elevated border border-amber-gold/50 text-amber-gold font-black text-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            {settings.businessName.trim().charAt(0) || "إ"}
          </div>
          <h1 className="text-2xl font-black text-white mb-1.5">
            لوحة إدارة {settings.businessName}
          </h1>
          <p className="text-sm text-ink-light-muted">
            سجّل دخولك لإدارة الخدمات والطلبات وإعدادات التواصل
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-2xl border border-stone-border">
          <AdminLoginForm supabaseConfigured={supabaseConfigured} />
        </div>

        <div className="text-center mt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-ink-light-muted hover:text-amber-gold transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى الموقع العام</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
