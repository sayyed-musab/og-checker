import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "OG Checker — Preview your link on Twitter, LinkedIn & WhatsApp",
  description:
    "See exactly how your URL will look when shared on social media. Get a score and specific fix suggestions for your Open Graph tags. Free, no login required.",
  keywords: [
    "og tag checker",
    "open graph preview",
    "twitter card preview",
    "og tag validator",
    "social media preview",
    "link preview checker",
  ],
  openGraph: {
    title: "OG Checker — Preview your link on Twitter, LinkedIn & WhatsApp",
    description:
      "See exactly how your URL will look when shared on social media. Free, no login required.",
    url: "https://ogchecker.vercel.app",
    siteName: "OG Checker",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "OG Checker — Preview your link on Twitter, LinkedIn & WhatsApp",
    description:
      "See exactly how your URL will look when shared on social media. Free, no login required.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
      <Analytics />
    </html>
  );
}
