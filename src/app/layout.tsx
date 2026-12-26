import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Inter is for words. JetBrains Mono is for BPM and keys: every character is
// the same width, so the columns line up and nothing jumps when a number changes.
const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Segwave",
  description:
    "Turns a playlist into a DJ set: which song goes next, and how to mix into it.",
};

export const viewport: Viewport = {
  themeColor: "#000000",
  // Lets the bottom bar reach the edge of phones with rounded screens.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
