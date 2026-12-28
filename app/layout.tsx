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
    default: "Gearshare — Make room for better work",
    template: "%s | Gearshare",
  },
  description:
    "A smarter way to rent the equipment you need and keep useful gear in motion.",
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
