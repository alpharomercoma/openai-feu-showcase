import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ConsoleShell } from "@/components/shell/ConsoleShell";
import { Footer } from "@/components/shell/Footer";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});
const sans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://feu-tech-showcase.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FEU Tech · AI Asset Showcase",
    template: "%s · FEU Tech AI Showcase",
  },
  description:
    "See what a plain-language prompt can build. A showcase of engineering assets generated with OpenAI Codex across FEU Tech's academic programs — CAD models, floor plans, and embedded prototypes.",
  keywords: [
    "FEU Tech",
    "AI",
    "OpenAI Codex",
    "CAD",
    "engineering",
    "showcase",
  ],
  openGraph: {
    type: "website",
    title: "FEU Tech · AI Asset Showcase",
    description:
      "Prompt in. Real engineering assets out. Generated with OpenAI Codex.",
    siteName: "FEU Tech AI Asset Showcase",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable} h-full`}
    >
      <body className="min-h-full">
        <ConsoleShell>
          {children}
          <Footer />
        </ConsoleShell>
      </body>
    </html>
  );
}
