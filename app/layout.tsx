import type { Metadata } from "next";
import { Outfit, Big_Shoulders_Display, Noto_Serif_SC } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans-loaded",
  display: "swap",
});

const display = Big_Shoulders_Display({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  variable: "--font-display-loaded",
  display: "swap",
});

const notoSerifSc = Noto_Serif_SC({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  variable: "--font-serif-zh-loaded",
  display: "swap",
});

export const metadata: Metadata = {
  title: "點火心窩 · Dian Huo Hotpot",
  description: "Rooftop hotpot above the city skyline. Fire, flavour, and the open night sky.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html className={`${outfit.variable} ${display.variable} ${notoSerifSc.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
