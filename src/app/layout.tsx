import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// TeX Gyre Heros, a free relative of Helvetica, which is the style of lettering
// Serato uses. All its digits are the same width, so BPM columns line up.
const heros = localFont({
  variable: "--font-heros",
  src: [
    { path: "./fonts/heros-regular.woff2", weight: "400" },
    { path: "./fonts/heros-bold.woff2", weight: "700" },
  ],
});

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
    <html lang="en" className={`${heros.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
