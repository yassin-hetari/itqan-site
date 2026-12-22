import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getSupabaseConfig, isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ enabled: false });
  }

  const { url, anonKey } = getSupabaseConfig();
  return NextResponse.json({
    enabled: true,
    url,
    anonKey,
    accessToken: session.accessToken,
  });
}
