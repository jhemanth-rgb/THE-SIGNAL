import type { Metadata } from "next";
import {
  IBM_Plex_Mono,
  Instrument_Serif,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "THE SIGNAL — Bevacizumab & VEGF-A Signalling",
  description:
    "An interactive scientific monograph explaining how Bevacizumab interferes with VEGF-A signalling involved in tumour-associated blood vessel formation.",
  openGraph: {
    title: "THE SIGNAL — Bevacizumab & VEGF-A Signalling",
    description:
      "A living scientific story exploring how Bevacizumab intercepts VEGF-A signalling involved in tumour-associated blood vessel formation.",
    type: "website",
    locale: "en_US",
    siteName: "THE SIGNAL",
  },
  twitter: {
    card: "summary",
    title: "THE SIGNAL — Bevacizumab & VEGF-A Signalling",
    description:
      "Interactive scientific monograph on Bevacizumab, VEGF-A signalling, and PDB 1BJ1 structural neutralization.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${plusJakartaSans.variable} ${ibmPlexMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
