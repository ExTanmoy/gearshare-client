import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ToastProvider } from "@/components/layout/toast-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import "./globals.css";
import Chatbot from "@/components/chatbot/chatbot";

const geist = Geist({ variable: "--font-body", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-code", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "GearShare — Trusted Second-Hand Gear Marketplace",
    template: "%s | GearShare",
  },
  description:
    "Buy and sell verified second-hand equipment, tools, electronics, cameras, and vehicles securely on GearShare.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SiteHeader />
        <main className="flex-1">
          {children}
          <Chatbot/>
        </main>
        <SiteFooter />
        <ToastProvider />
      </body>
    </html>
  );
}
