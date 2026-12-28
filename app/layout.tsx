import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import {
  Bricolage_Grotesque,
  Inter,
  Inter_Tight,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import "./landing.css";

const SITE = "https://bingo-2027-seven.vercel.app";

const inter = Inter({
  variable: "--font-clara",
  subsets: ["latin", "latin-ext"],
});

const tight = Inter_Tight({
  variable: "--font-tight",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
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

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Bingo 2027",
    description:
      "Your 2027 on a bingo board. 4×4 or 5×5, fluid backgrounds, and wallpapers ready to download.",
  applicationName: "Bingo 2027",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Bingo 2027",
    description:
      "Your 2027 on a bingo board. 4×4 or 5×5, fluid backgrounds, and wallpapers ready to download.",
    url: SITE,
    siteName: "Bingo 2027",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Bingo 2027",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bingo 2027",
    description:
      "Your 2027 on a bingo board. 4×4 or 5×5, fluid backgrounds, and wallpapers ready to download.",
    images: ["/og.jpg"],
  },
  appleWebApp: {
    capable: true,
    title: "Bingo 2027",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4EFE6" },
    { media: "(prefers-color-scheme: dark)", color: "#11100E" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${tight.variable} ${jakarta.variable} ${bricolage.variable} ${grotesk.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        {children}
        <Toaster
          position="bottom-right"
          duration={2400}
          toastOptions={{
            style: {
              fontFamily: "var(--font-clara), ui-sans-serif, system-ui, sans-serif",
              background: "var(--surface)",
              color: "var(--text)",
              border: "1px solid var(--line)",
            },
          }}
        />
      </body>
    </html>
  );
}
