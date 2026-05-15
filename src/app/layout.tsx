import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { DevExtensionNotice } from "@/components/dev-extension-notice";
import { MountedOnly } from "@/components/mounted-only";
import { StripExtensionAttrs } from "@/components/strip-extension-attrs";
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
  title: "Listening Quiz",
  description: "Quiz nghe audio — tạo phòng, guest điền từ realtime",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head suppressHydrationWarning>
        <StripExtensionAttrs />
      </head>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <MountedOnly>
          {children}
          <DevExtensionNotice />
        </MountedOnly>
      </body>
    </html>
  );
}
