import { NextResponse } from "next/server";
import { clearSupabaseAuthCookies, getAdminSession } from "@/lib/auth";
import { createSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

export async function POST() {
  if (isSupabaseConfigured()) {
    try {
      const session = await getAdminSession();
      if (session) {
        const supabase = createSupabaseClient(session.accessToken);
        await supabase.auth.signOut();
      }
    } catch {
      // Proceed to clear cookies regardless
    }
  }

  const res = NextResponse.json({ ok: true });
  clearSupabaseAuthCookies(res);
  return res;
}
