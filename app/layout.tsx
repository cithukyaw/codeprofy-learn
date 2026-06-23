import type { Metadata } from "next";
import type { RootLayoutProps } from "@/types/common";
import { Geist, Geist_Mono } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import "./globals.css";
import "highlight.js/styles/github-dark.css";
import {APP_NAME} from "@/lib/constants";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${APP_NAME} - Learn. Build. Grow.`,
  description: "Explore curated courses designed to take you from fundamentals to production-ready skills in modern web development.",
  appleWebApp: {
    title: `${APP_NAME} - Learn. Build. Grow.`,
  }
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <NextTopLoader
          color="#00bba7"
        />
        {children}
      </body>
    </html>
  );
}
