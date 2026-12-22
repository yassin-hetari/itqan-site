"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, AlertCircle, BellRing, X } from "lucide-react";

export type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  id: number;
  message: string;
  title?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  notify: (
    message: string,
    variant?: ToastVariant,
    title?: string,
    durationMs?: number
  ) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let nextToastId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (
      message: string,
      variant: ToastVariant = "success",
      title?: string,
      durationMs = 4200
    ) => {
      const id = nextToastId++;
      setToasts((prev) => [...prev.slice(-3), { id, message, title, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, durationMs);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}

      {/* Positioned safely above sticky mobile bottom bars */}
      <div
        aria-live="polite"
        className="fixed bottom-24 md:bottom-6 start-4 end-4 md:start-auto md:end-6 md:w-[380px] z-[70] flex flex-col gap-2.5 pointer-events-none"
      >
        {toasts.map((toast) => {
          const isSuccess = toast.variant === "success";
          const isError = toast.variant === "error";
          return (
            <div
              key={toast.id}
              role={isError ? "alert" : "status"}
              className={`pointer-events-auto animate-toast-in rounded-2xl border shadow-2xl px-4 py-3.5 flex items-start gap-3 ${
                isSuccess
                  ? "bg-whatsapp text-white border-emerald-500/40"
                  : isError
                  ? "bg-red-700 text-white border-red-500/40"
                  : "bg-charcoal-deep text-white border-amber-gold/50"
              }`}
            >
              <span className="shrink-0 mt-0.5">
                {isSuccess ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : isError ? (
                  <AlertCircle className="w-5 h-5" />
                ) : (
                  <BellRing className="w-5 h-5 text-amber-gold" />
                )}
              </span>

              <div className="flex-1 min-w-0">
                {toast.title && (
                  <p className="text-sm font-black leading-snug mb-0.5">
                    {toast.title}
                  </p>
                )}
                <p className="text-sm font-semibold leading-relaxed">
                  {toast.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="إغلاق التنبيه"
                className="p-1 rounded-lg hover:bg-white/15 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      notify: () => undefined,
    };
  }
  return ctx;
}
