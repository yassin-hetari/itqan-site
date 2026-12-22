import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import { ToastProvider } from "@/components/ToastProvider";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "إتقان لخدمات المنازل والتشطيبات | سباكة، تشطيبات، ترميمات، بلاط، بوية",
  description:
    "فريق خبرة في الرياض والمناطق المجاورة لأعمال السباكة والتشطيبات والترميمات والبلاط والبوية — شغل نظيف ومرتب، أسعار مناسبة، التزام بالمواعيد، ومعاينة مجانية.",
};

export const viewport: Viewport = {
  themeColor: "#0F172A",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="font-sans antialiased bg-off-white text-ink-primary overflow-x-hidden">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
