
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import AltMenu from "./AltMenu";
import SozlesmeKontrol from "./SozlesmeKontrol";
import CanliBildirim from "./CanliBildirim";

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
  title: "Paylaş Gitsin",
  description:
    "Kullanmadığın eşyaları ücretsiz paylaş, ihtiyacın olanı bul.",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col pb-20 md:pb-0">
        {/* <SozlesmeKontrol /> */}

        {children}

        <CanliBildirim />

        <AltMenu />
      </body>
    </html>
  );
}
