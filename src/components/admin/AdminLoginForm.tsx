"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  LogIn,
  ShieldCheck,
} from "lucide-react";

interface AdminLoginFormProps {
  supabaseConfigured: boolean;
}

export function AdminLoginForm({ supabaseConfigured }: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "بيانات الدخول غير صحيحة");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("حدث خطأ في الاتصال، يرجى المحاولة مرة أخرى");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {!supabaseConfigured && (
        <div
          role="alert"
          className="rounded-xl bg-amber-gold-soft/80 border border-amber-gold/50 p-3.5 text-xs text-ink-primary leading-relaxed space-y-1"
        >
          <p className="font-extrabold">إعداد مفتاح Supabase مطلوب:</p>
          <p>
            أضف قيمة{" "}
            <span className="font-bold dir-ltr inline-block">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </span>{" "}
            داخل <span className="font-bold dir-ltr inline-block">.env.local</span>{" "}
            أو إعدادات Vercel ثم أعد التشغيل.
          </p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="admin-email"
          className="block text-sm font-bold text-ink-primary mb-2"
        >
          البريد الإلكتروني
        </label>
        <div className="relative">
          <Mail className="w-4 h-4 text-ink-muted absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="owner@yourdomain.com"
            className="w-full ps-10 pe-4 py-3 rounded-xl border border-stone-border bg-off-white/70 text-ink-primary focus:outline-none focus:ring-2 focus:ring-amber-gold focus:border-amber-gold focus:bg-white transition-all dir-ltr text-start"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="block text-sm font-bold text-ink-primary mb-2"
        >
          كلمة المرور
        </label>
        <div className="relative">
          <Lock className="w-4 h-4 text-ink-muted absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full ps-10 pe-11 py-3 rounded-xl border border-stone-border bg-off-white/70 text-ink-primary focus:outline-none focus:ring-2 focus:ring-amber-gold focus:border-amber-gold focus:bg-white transition-all dir-ltr text-start"
          />
          <button
            type="button"
            aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute top-1/2 -translate-y-1/2 end-3 text-ink-muted hover:text-ink-primary p-1 cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      <button
        type="submit"
        id="admin-login-btn"
        disabled={loading || !supabaseConfigured}
        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-charcoal-deep text-amber-gold hover:bg-amber-gold hover:text-charcoal-deep disabled:opacity-60 font-extrabold text-base transition-colors cursor-pointer"
      >
        <LogIn className="w-4 h-4" />
        <span>{loading ? "جاري التحقق..." : "دخول إلى لوحة التحكم"}</span>
      </button>

      <div className="flex items-start gap-2 rounded-xl bg-off-white border border-stone-border p-3 text-xs text-ink-muted leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-whatsapp shrink-0 mt-0.5" />
        <span>
          المصادقة محمية عبر <strong>Supabase Auth</strong>. استخدم حساب المدير
          الذي أنشأته داخل لوحة Supabase (Authentication ← Users).
        </span>
      </div>
    </form>
  );
}
