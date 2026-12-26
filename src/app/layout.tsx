import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

// Words use TeX Gyre Heros, a free relative of Helvetica, which is the style of
// lettering Serato uses.
const heros = localFont({
  variable: "--font-heros",
  src: [
    { path: "./fonts/heros-regular.woff2", weight: "400" },
    { path: "./fonts/heros-bold.woff2", weight: "700" },
  ],
});

// JetBrains Mono is for BPM, keys and other numbers: every character is the same
// width, so columns line up and nothing jumps when a number changes.
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Segwave",
  description:
    "Turns a playlist into a DJ set: which song goes next, and how to mix into it.",
};

export const viewport: Viewport = {
  themeColor: "#1e1e1e",
  // Lets the bottom bar reach the edge of phones with rounded screens.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${heros.variable} ${jetbrains.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
