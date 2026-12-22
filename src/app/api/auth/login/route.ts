import { NextRequest, NextResponse } from "next/server";
import { setSupabaseAuthCookies } from "@/lib/auth";
import { createSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "يرجى إضافة مفتاح NEXT_PUBLIC_SUPABASE_ANON_KEY داخل ملف .env.local أو إعدادات Vercel قبل تسجيل الدخول.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as {
      email?: string;
      password?: string;
    };
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "يرجى إدخال البريد الإلكتروني وكلمة المرور" },
        { status: 400 }
      );
    }

    const supabase = createSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.session || !data.user) {
      const msg = error?.message?.toLowerCase().includes("email not confirmed")
        ? "يرجى تأكيد البريد الإلكتروني أولاً من لوحة Supabase Auth."
        : "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
      return NextResponse.json({ error: msg }, { status: 401 });
    }

    const res = NextResponse.json({
      ok: true,
      email: data.user.email,
      userId: data.user.id,
    });

    setSupabaseAuthCookies(res, req, {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: "حدث خطأ أثناء الاتصال بخدمة المصادقة في Supabase" },
      { status: 500 }
    );
  }
}
