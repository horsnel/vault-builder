import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "The Vault — Private Music Drops",
  description: "A secure platform for artists to share exclusive music with their true fans.",
  keywords: ["music", "vault", "exclusive", "drops", "artist", "fan", "premium"],
  authors: [{ name: "The Vault" }],
  openGraph: {
    title: "The Vault — Private Music Drops",
    description: "A secure platform for artists to share exclusive music with their true fans.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#0a0a0b] text-zinc-200`}
      >
        {children}
        <Toaster theme="dark" />
      </body>
    </html>
  );
}
