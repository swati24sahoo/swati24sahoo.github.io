import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/shell";
import "./globals.css";

const ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%2300503f'/%3E%3Crect x='5' y='9' width='22' height='15' rx='3' fill='%23e56f85'/%3E%3Cpath d='M5 14h22' stroke='%23fbe6e4' stroke-width='3'/%3E%3C/svg%3E";

export const metadata: Metadata = { metadataBase: new URL("https://swatisahoo.com"), icons: { icon: ICON } };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700&family=Inter:wght@400;600&display=swap" />
        <script src="/motion.js" defer />
      </head>
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="fixed -top-24 left-5 z-30 bg-white px-4 py-3 focus:top-3">Skip to content</a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="grid flex-1 content-start gap-5 grid-cols-[minmax(0,1fr)]">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
