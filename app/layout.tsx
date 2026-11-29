import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import "../styles/tokens.css";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

// Set in Vercel (Production only) so previews and local dev don't pollute the stats.
const gaId = process.env.NEXT_PUBLIC_GA_ID;

export const metadata: Metadata = {
  metadataBase: new URL("https://design.kswebwear.com.au"),
  title: "KS Web & Wear Designer | Custom T-Shirt Design Tool",
  description:
    "Upload your artwork and visualise it on a 3D t-shirt model in real time. Design custom t-shirts for your brand, team, or event.",
  keywords: ["custom t-shirt", "t-shirt designer", "3D t-shirt", "print on demand", "KS Web & Wear"],
  authors: [{ name: "KS Web & Wear" }],
  openGraph: {
    title: "KS Web & Wear Designer",
    description: "Design custom t-shirts in 3D. Upload your artwork and see it live.",
    type: "website",
    locale: "en_AU",
    url: "/designer",
    siteName: "KS Web & Wear",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFFFFF",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${archivo.variable} ${plexMono.variable}`}>
      <body>{children}</body>
      {gaId && <GoogleAnalytics gaId={gaId} />}
    </html>
  );
}
