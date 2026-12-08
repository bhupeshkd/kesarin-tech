import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { themeInitScript } from "@/lib/theme-script";
import { SITE_URL } from "@/lib/seo";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  icons: {
    icon:
      process.env.GITHUB_PAGES === "true"
        ? "/kesarin-tech/favicon.svg"
        : "/favicon.svg",
  },
  title: "Kesarin Tech — Intelligent Software & AI Automation",
  description:
    "Kesarin Tech designs custom AI agents, automated CRM pipelines, and high-performance web applications built for speed, reliability, and measurable growth.",
  keywords: [
    "AI automation agency",
    "AI agents",
    "CRM automation",
    "GoHighLevel",
    "Next.js development",
    "FastAPI",
    "SaaS engineering",
    "India",
  ],
  openGraph: {
    title: "Kesarin Tech — Intelligent Software & AI Automation",
    description:
      "Custom AI agents, automated CRM pipelines, and high-performance web applications built for measurable growth.",
    type: "website",
    siteName: "Kesarin Tech",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kesarin Tech — Intelligent Software & AI Automation",
    description:
      "Custom AI agents, automated CRM pipelines, and high-performance web applications built for measurable growth.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#070d19" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the inline script adds `.dark` before React hydrates
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${grotesk.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-canvas text-ink antialiased">{children}</body>
    </html>
  );
}
