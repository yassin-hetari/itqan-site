"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import {
  LayoutDashboard,
  Wrench,
  Inbox,
  Settings,
  LogOut,
  ExternalLink,
  Database,
  Bell,
  BellOff,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import type { QuoteRequest, RequestStatus, ServiceCategory } from "@/lib/data/types";

interface AdminShellProps {
  children: React.ReactNode;
  businessName: string;
  adminEmail: string;
  dataProvider: "supabase" | "unconfigured";
  newRequestsCount: number;
}

const NAV_ITEMS = [
  { href: "/admin", label: "الرئيسية", Icon: LayoutDashboard },
  { href: "/admin/services", label: "الخدمات", Icon: Wrench },
  { href: "/admin/requests", label: "الطلبات", Icon: Inbox },
  { href: "/admin/settings", label: "الإعدادات", Icon: Settings },
];

function playNotificationChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // Browser autoplay policies may block sound before user interaction
  }
}

export function AdminShell({
  children,
  businessName,
  adminEmail,
  dataProvider,
  newRequestsCount,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { notify } = useToast();

  const [unreadCount, setUnreadCount] = useState(newRequestsCount);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const soundEnabledRef = useRef(true);
  const seenIdsRef = useRef<Set<string>>(new Set());
  const initializedPollRef = useRef(false);

  useEffect(() => {
    setUnreadCount(newRequestsCount);
  }, [newRequestsCount]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const handleIncomingRequest = useCallback(
    (req: QuoteRequest, announce = true) => {
      if (seenIdsRef.current.has(req.id)) return;
      seenIdsRef.current.add(req.id);
      if (announce) {
        notify(
          `${req.name} — ${req.serviceTitle} (${req.city})`,
          "info",
          "وصل طلب معاينة جديد!",
          7000
        );
        if (soundEnabledRef.current) {
          playNotificationChime();
        }
        window.dispatchEvent(
          new CustomEvent<QuoteRequest>("itqan:new-request", { detail: req })
        );
      }
    },
    [notify]
  );

  // Listen for local status change events emitted by RequestsManager
  useEffect(() => {
    const onCountSync = (e: Event) => {
      const custom = e as CustomEvent<number>;
      if (typeof custom.detail === "number") {
        setUnreadCount(custom.detail);
      }
    };
    window.addEventListener("itqan:unread-count", onCountSync);
    return () => window.removeEventListener("itqan:unread-count", onCountSync);
  }, []);

  // Supabase Realtime subscription + fallback polling every 20 seconds
  useEffect(() => {
    if (dataProvider !== "supabase") return;

    let cancelled = false;
    let removeRealtime: (() => void) | null = null;

    const pollRequests = async () => {
      try {
        const res = await fetch("/api/requests", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { items?: QuoteRequest[] };
        const items = data.items ?? [];
        const newOnly = items.filter((r) => r.status === "جديد");
        setUnreadCount(newOnly.length);

        if (!initializedPollRef.current) {
          items.forEach((r) => seenIdsRef.current.add(r.id));
          initializedPollRef.current = true;
          return;
        }

        for (const item of items) {
          if (item.status === "جديد" && !seenIdsRef.current.has(item.id)) {
            handleIncomingRequest(item, true);
          } else {
            seenIdsRef.current.add(item.id);
          }
        }
      } catch {
        // Silent retry on next interval
      }
    };

    void pollRequests();
    const interval = window.setInterval(pollRequests, 20000);

    const setupRealtime = async () => {
      try {
        const res = await fetch("/api/admin/realtime-config", {
          cache: "no-store",
        });
        if (!res.ok || cancelled) return;
        const cfg = (await res.json()) as {
          enabled?: boolean;
          url?: string;
          anonKey?: string;
          accessToken?: string;
        };
        if (!cfg.enabled || !cfg.url || !cfg.anonKey || !cfg.accessToken) return;

        const client = createClient(cfg.url, cfg.anonKey, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: { headers: { Authorization: `Bearer ${cfg.accessToken}` } },
        });
        client.realtime.setAuth(cfg.accessToken);

        const channel = client
          .channel("admin-quote-requests")
          .on(
            "postgres_changes",
            { event: "INSERT", schema: "public", table: "quote_requests" },
            (payload) => {
              const row = payload.new as Record<string, unknown>;
              const req: QuoteRequest = {
                id: String(row.id ?? ""),
                referenceCode: String(row.reference_code ?? ""),
                name: String(row.name ?? ""),
                phone: String(row.phone ?? ""),
                serviceId: row.service_id ? String(row.service_id) : undefined,
                serviceTitle: String(row.service_title ?? ""),
                city: String(row.city ?? ""),
                areaOrDetails: String(row.area_or_details ?? ""),
                status: (row.status as RequestStatus) ?? "جديد",
                notes: String(row.notes ?? ""),
                createdAt: String(row.created_at ?? new Date().toISOString()),
                updatedAt: String(row.updated_at ?? new Date().toISOString()),
              };
              if (!req.id || seenIdsRef.current.has(req.id)) return;
              setUnreadCount((c) => c + (req.status === "جديد" ? 1 : 0));
              handleIncomingRequest(req, true);
            }
          )
          .subscribe();

        removeRealtime = () => {
          void client.removeChannel(channel);
        };
      } catch {
        // Fallback polling stays active
      }
    };

    void setupRealtime();

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      if (removeRealtime) removeRealtime();
    };
  }, [dataProvider, handleIncomingRequest]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    notify("تم تسجيل الخروج بنجاح", "info");
    router.push("/admin/login");
    router.refresh();
  };

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  // Silence unused import warning for ServiceCategory
  void (undefined as unknown as ServiceCategory);

  return (
    <div className="min-h-[100dvh] bg-off-white text-ink-primary flex flex-col lg:flex-row">
      {/* Desktop RTL Right Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:fixed lg:inset-y-0 lg:start-0 bg-charcoal-deep text-ink-light border-e border-white/10 z-30">
        <div className="p-6 border-b border-white/10">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-amber-gold text-white font-black text-xl flex items-center justify-center">
              {businessName.trim().charAt(0) || "إ"}
            </span>
            <div className="min-w-0">
              <span className="block text-sm font-extrabold text-white truncate">
                {businessName}
              </span>
              <span className="block text-xs text-amber-gold-soft font-semibold">
                لوحة الإدارة
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1.5" aria-label="قائمة لوحة التحكم">
          {NAV_ITEMS.map(({ href, label, Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center justify-between min-h-[48px] px-4 py-3 rounded-xl text-sm font-bold transition-colors ${
                  active
                    ? "bg-amber-gold text-white shadow-sm"
                    : "text-ink-light/85 hover:bg-charcoal-surface hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{label}</span>
                </span>
                {href === "/admin/requests" && unreadCount > 0 && (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-black ${
                      active
                        ? "bg-white text-amber-gold-hover"
                        : "bg-whatsapp text-white"
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-charcoal-surface text-xs font-bold text-ink-light hover:text-white transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              {soundEnabled ? (
                <Bell className="w-4 h-4 text-amber-gold" />
              ) : (
                <BellOff className="w-4 h-4 text-ink-light-muted" />
              )}
              <span>تنبيه صوتي للطلبات</span>
            </span>
            <span className={soundEnabled ? "text-emerald-400" : "text-ink-light-muted"}>
              {soundEnabled ? "مفعّل" : "مكتوم"}
            </span>
          </button>

          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-charcoal-surface text-xs text-ink-light-muted">
            <Database className="w-3.5 h-3.5 text-amber-gold shrink-0" />
            <span>
              البيانات:{" "}
              <strong className="text-white">
                {dataProvider === "supabase"
                  ? "Supabase متصل"
                  : "مفتاح Supabase غير مضبوط"}
              </strong>
            </span>
          </div>

          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-charcoal-surface border border-white/10 text-white hover:border-amber-gold text-sm font-bold transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span>معاينة الموقع</span>
          </Link>

          <div className="flex items-center justify-between gap-2 px-2 pt-1">
            <span className="text-xs text-ink-light-muted truncate dir-ltr">
              {adminEmail}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-red-300 hover:text-red-200 cursor-pointer shrink-0 min-h-[36px]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-charcoal-deep text-ink-light border-b border-white/10 px-4 h-16 flex items-center justify-between gap-3">
        <Link href="/admin" className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-lg bg-amber-gold text-white flex items-center justify-center font-black text-lg shrink-0">
            {businessName.trim().charAt(0) || "إ"}
          </span>
          <span className="text-sm font-extrabold text-white truncate">
            إدارة {businessName}
          </span>
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            aria-label={soundEnabled ? "كتم التنبيه الصوتي" : "تفعيل التنبيه الصوتي"}
            className="w-11 h-11 rounded-xl bg-charcoal-surface text-amber-gold border border-white/10 flex items-center justify-center cursor-pointer"
          >
            {soundEnabled ? (
              <Bell className="w-4 h-4" />
            ) : (
              <BellOff className="w-4 h-4 text-ink-light-muted" />
            )}
          </button>
          <Link
            href="/"
            className="w-11 h-11 rounded-xl bg-charcoal-surface text-white border border-white/10 flex items-center justify-center"
            aria-label="معاينة الموقع"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="تسجيل الخروج"
            className="w-11 h-11 rounded-xl bg-charcoal-surface text-red-300 border border-white/10 flex items-center justify-center cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 lg:ps-72 min-h-[100dvh] pb-[calc(5.75rem+env(safe-area-inset-bottom))] lg:pb-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="تنقل لوحة الإدارة"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-charcoal-deep border-t border-white/10 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] grid grid-cols-4 gap-1"
      >
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[52px] py-2 rounded-xl text-xs font-bold transition-colors ${
                active
                  ? "bg-amber-gold text-white"
                  : "text-ink-light-muted hover:text-white"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
              {href === "/admin/requests" && unreadCount > 0 && (
                <span
                  className={`absolute top-1 end-2 min-w-[20px] h-[20px] px-1 rounded-full text-[11px] font-black flex items-center justify-center ${
                    active ? "bg-white text-amber-gold-hover" : "bg-whatsapp text-white"
                  }`}
                >
                  {unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
