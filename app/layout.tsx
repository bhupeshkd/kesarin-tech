import type { Metadata, Viewport } from "next";
import { Inter, Montserrat, Space_Grotesk } from "next/font/google";
import { themeInitScript } from "@/lib/theme-script";
import { SITE_URL } from "@/lib/seo";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap" });
// Wordmark face of the brand logo ("KESARIN" / "TECH") for the compact header lockup
const wordmark = Montserrat({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-montserrat", display: "swap" });

// GitHub Pages serves the site under a sub-path; public/ files need it prefixed by hand.
const BASE = process.env.GITHUB_PAGES === "true" ? "/kesarin-tech" : "";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  icons: {
    icon: [
      { url: `${BASE}/brand/icon-light.png`, type: "image/png", sizes: "96x96", media: "(prefers-color-scheme: light)" },
      { url: `${BASE}/brand/icon-dark.png`, type: "image/png", sizes: "96x96", media: "(prefers-color-scheme: dark)" },
    ],
    apple: `${BASE}/brand/apple-icon.png`,
  },
  title: "Kesarin Tech | Technology Built With Purpose",
  description:
    "Kesarin Tech is a founder-led technology startup building custom software, web applications, and practical AI & workflow automation for growing businesses.",
  keywords: [
    "custom software development",
    "AI automation",
    "business integrations",
    "workflow automation",
    "web application development",
    "business automation",
    "Next.js development",
    "Python development",
    "India",
  ],
  openGraph: {
    title: "Kesarin Tech | Technology Built With Purpose",
    description:
      "Kesarin Tech is a founder-led technology startup building custom software, web applications, and practical AI & workflow automation for growing businesses.",
    type: "website",
    siteName: "Kesarin Tech",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kesarin Tech | Technology Built With Purpose",
    description:
      "Kesarin Tech is a founder-led technology startup building custom software, web applications, and practical AI & workflow automation for growing businesses.",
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
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${grotesk.variable} ${wordmark.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-canvas text-ink antialiased">
        {/* Keyboard/screen-reader shortcut to the page content */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
