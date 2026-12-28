import type { Metadata, Viewport } from "next";
import { InstagramBanner } from "@/components/InstagramBanner";
import { PwaRegister } from "@/components/PwaRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "rail27 — Lock a wish or 2026 memory onto your midnight rail",
  description:
    "A night-time bridge railing for your friends' 2026 memories, 2027 wishes, and sealed midnight notes.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "rail27",
  },
  openGraph: {
    title: "rail27",
    description: "Lock a wish or 2026 memory onto your midnight rail.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050811",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh bg-[#0c0a0b] text-[#f3f5fa] antialiased selection:bg-[#d9ad5b]/30 selection:text-[#f8e4a8]">
        <PwaRegister />
        <InstagramBanner />
        {children}
      </body>
    </html>
  );
}
