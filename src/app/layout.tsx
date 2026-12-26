import type { Metadata, Viewport } from "next";
import { Barlow } from "next/font/google";
import "./globals.css";

// Plain and slightly narrow, like the lettering printed on DJ gear.
const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Segwave",
  description:
    "Turns a playlist into a DJ set: which song goes next, and how to mix into it.",
};

export const viewport: Viewport = {
  themeColor: "#111315",
  // Lets the bottom bar reach the edge of phones with rounded screens.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${barlow.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
