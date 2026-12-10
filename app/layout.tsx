import type { Metadata, Viewport } from "next";
import { Geist, Instrument_Serif } from "next/font/google";
import { getSiteUrl } from "@/lib/env";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const description =
  "Shomii curates useful gadgets and everyday essentials worth your money. Honest picks, clear details, no endless listings.";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Shomii | Discover Products Worth Your Attention",
    template: "%s | Shomii",
  },
  description,
  applicationName: "Shomii",
  openGraph: {
    type: "website",
    siteName: "Shomii",
    locale: "en_MY",
    title: "Shomii | Discover Products Worth Your Attention",
    description,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#fafaf9",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${instrument.variable}`}>
      <body>{children}</body>
    </html>
  );
}
