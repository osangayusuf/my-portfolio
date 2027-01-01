import type { Metadata } from "next";
import { Mona_Sans } from "next/font/google";
import "./globals.css";

const mona = Mona_Sans({
  variable: "--font-mona",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "Osanga Yusuf, Solution Engineer",
  description:
    "You bring the problem, I build the solution. Websites, AI platforms and automations by Osanga Yusuf, Solution Engineer.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={mona.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
