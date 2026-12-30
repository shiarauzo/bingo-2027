import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import {
  Bricolage_Grotesque,
  Inter,
  Inter_Tight,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import { Toaster } from "sonner";
import { PostHogInit } from "@/components/posthog-init";
import { STAR_BANNER_BOOT } from "@/lib/github";
import { OG_IMAGE_URL, SITE_URL, TWITTER_IMAGE_URL } from "@/lib/site";
import "./globals.css";
import "./landing.css";

const inter = Inter({
  variable: "--font-clara",
  subsets: ["latin", "latin-ext"],
});

const tight = Inter_Tight({
  variable: "--font-tight",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "latin-ext"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700", "800"],
});

const grotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin", "latin-ext"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
});

const ogImage = {
  url: OG_IMAGE_URL,
  width: 1200,
  height: 630,
  alt: "Bingo 2027",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Bingo 2027",
    description:
      "Your 2027 on a bingo board. 4×4 or 5×5, fluid backgrounds, and wallpapers ready to download.",
  applicationName: "Bingo 2027",
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: "Bingo 2027",
    description:
      "Your 2027 on a bingo board. 4×4 or 5×5, fluid backgrounds, and wallpapers ready to download.",
    url: SITE_URL,
    siteName: "Bingo 2027",
    locale: "en_US",
    type: "website",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bingo 2027",
    description:
      "Your 2027 on a bingo board. 4×4 or 5×5, fluid backgrounds, and wallpapers ready to download.",
    images: [TWITTER_IMAGE_URL],
  },
  appleWebApp: {
    capable: true,
    title: "Bingo 2027",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${tight.variable} ${jakarta.variable} ${bricolage.variable} ${grotesk.variable} ${mono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: STAR_BANNER_BOOT }}
        />
      </head>
      <body className="min-h-full">
        {children}
        <Toaster position="bottom-right" theme="system" />
        <Analytics />
        <SpeedInsights />
        <PostHogInit />
      </body>
    </html>
  );
}
