import type { Metadata } from "next";
import { Mona_Sans } from "next/font/google";
import "./globals.css";

const mona = Mona_Sans({
  variable: "--font-mona",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  // Link previews need full addresses. Vercel supplies the live domain, including a custom one.
  metadataBase: new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "osanga.vercel.app"}`),
  title: "Osanga Yusuf, Solution Engineer",
  description:
    "You bring the problem, I build the solution. AI platforms, automations and websites by Osanga Yusuf, Solution Engineer.",
  // Title, description and image come from each page and app/opengraph-image.jpg.
  openGraph: { type: "website", siteName: "Osanga Yusuf" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={mona.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
