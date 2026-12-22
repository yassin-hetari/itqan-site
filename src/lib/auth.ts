import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import { createSupabaseClient, isSupabaseConfigured } from "./supabase";

export const SB_ACCESS_COOKIE = "itqan_sb_access_token";
export const SB_REFRESH_COOKIE = "itqan_sb_refresh_token";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export interface AdminSession {
  userId: string;
  email: string;
  accessToken: string;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get(SB_ACCESS_COOKIE)?.value;
  const refreshToken = cookieStore.get(SB_REFRESH_COOKIE)?.value;

  if (!accessToken && !refreshToken) {
    return null;
  }

  try {
    const supabase = createSupabaseClient();

    if (accessToken) {
      const { data, error } = await supabase.auth.getUser(accessToken);
      if (!error && data.user && data.user.email) {
        return {
          userId: data.user.id,
          email: data.user.email,
          accessToken,
        };
      }
    }

    if (refreshToken) {
      const { data, error } = await supabase.auth.refreshSession({
        refresh_token: refreshToken,
      });
      if (!error && data.session && data.user && data.user.email) {
        return {
          userId: data.user.id,
          email: data.user.email,
          accessToken: data.session.access_token,
        };
      }
    }

    return null;
  } catch {
    return null;
  }
}

export function setSupabaseAuthCookies(
  res: NextResponse,
  req: NextRequest,
  tokens: { accessToken: string; refreshToken: string }
): void {
  const isHttps =
    req.headers.get("x-forwarded-proto") === "https" ||
    req.nextUrl.protocol === "https:";

  const base = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isHttps,
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  };

  res.cookies.set(SB_ACCESS_COOKIE, tokens.accessToken, base);
  res.cookies.set(SB_REFRESH_COOKIE, tokens.refreshToken, base);
}

export function clearSupabaseAuthCookies(res: NextResponse): void {
  const expired = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
  res.cookies.set(SB_ACCESS_COOKIE, "", expired);
  res.cookies.set(SB_REFRESH_COOKIE, "", expired);
  // Also clear legacy local session cookie if present
  res.cookies.set("itqan_admin_session", "", expired);
}
