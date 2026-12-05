import type { Metadata } from "next";
import { Caveat, Special_Elite } from "next/font/google";
import "./globals.css";

// Board-only typefaces: a typewriter for case labels and a hand for the detective's notes.
const typewriter = Special_Elite({ weight: "400", subsets: ["latin"], variable: "--font-typewriter", display: "swap" });
const hand = Caveat({ weight: "500", subsets: ["latin"], variable: "--font-hand", display: "swap" });

export const metadata: Metadata = {
  title: "Detetive",
  description: "Cada pista conta uma história.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${typewriter.variable} ${hand.variable}`}>
      <body>{children}</body>
    </html>
  );
}
