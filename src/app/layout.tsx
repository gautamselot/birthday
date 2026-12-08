import type { Metadata, Viewport } from "next";
import { Geist, Great_Vibes, Playfair_Display } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
});
const script = Great_Vibes({ variable: "--font-script", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "Happy Birthday ♥",
  description: "A little something made with love.",
  appleWebApp: { capable: true, title: "Chaitu ♥", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#12070f",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${playfair.variable} ${script.variable} antialiased`}
    >
      <body className="min-h-svh">{children}</body>
    </html>
  );
}
