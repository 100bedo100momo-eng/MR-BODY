import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PwaRegister } from "@/components/PwaRegister";

export const metadata: Metadata = {
  title: "MR-BODY | منصة متابعة الطلاب وأولياء الأمور",
  description: "منصة MR-BODY لمتابعة الحضور والدرجات والواجبات والملازم — للمدرس والطالب وولي الأمر.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    title: "MR-BODY",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#1F5134",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-mint text-charcoal">
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
