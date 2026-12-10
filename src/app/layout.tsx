import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";


import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ToastProvider } from "@/components/layout/toast-provider";

import "./globals.css";

const geist = Geist({
  variable: "--font-body",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-code",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Gearshare — Make room for better work",
    template: "%s | Gearshare",
  },
  description:
    "A smarter way to rent the equipment you need and keep useful gear in motion.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SiteHeader />

        <main className="flex-1">
          {children}
        </main>

        <SiteFooter />
        <ToastProvider />
      </body>
    </html>
  );
}
