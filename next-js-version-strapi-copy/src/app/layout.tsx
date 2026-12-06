import type { Metadata } from "next";
import { DM_Mono, Manrope } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { Navigation } from "./navigation";
import { getSocialLinks } from "../lib/content";

const calSans = localFont({
  src: "./fonts/CalSans.woff2",
  variable: "--font-title",
  weight: "600",
  display: "swap",
});
import { Footer } from "../components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.makemebeautiful.ink"),
  title: { default: "MakeMeBeautiful", template: "%s | MakeMeBeautiful" },
  description: "A blog about inner beauty",
  openGraph: { siteName: "MakeMeBeautiful", type: "website" },
};

// Manrope for body copy (sans-serif)
const manrope = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800"], 
});

// DM Mono for monospace usage
const dmMono = DM_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export default async function RootLayout({ children, }: Readonly<{ children: React.ReactNode }>) {
  const socialLinks = await getSocialLinks();

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${manrope.variable} ${dmMono.variable} ${calSans.variable} layout-body-container antialiased`} suppressHydrationWarning>
        <Navigation />
        {children}
        <Footer socialLinks={socialLinks} />
      </body>
    </html>
  );
}
