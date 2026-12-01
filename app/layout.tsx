import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { site } from "@/config/site";
import LayoutGate from "@/components/layout/LayoutGate";
import { LAYOUT_BOOT_SCRIPT } from "@/lib/layout";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

// color of the browser bar on phones
export const viewport: Viewport = { themeColor: "#ffffff" };

export const metadata: Metadata = {
  title: site.name,
  description: site.description,
  icons: {
    icon: site.favicon,
  },

  openGraph: {
    type: "website",
    url: site.url,
    title: site.name,
    description: site.description,
    siteName: site.name,
    images: [
      {
        url: `${site.url}${site.ogImage}`,
        width: 1200,
        height: 630,
        alt: site.name,
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* sets the layout before the page shows, so there is no white flash */}
        <script dangerouslySetInnerHTML={{ __html: LAYOUT_BOOT_SCRIPT }} />
      </head>
      <body className={`${geistSans.variable} antialiased`}>
        <LayoutGate>{children}</LayoutGate>
      </body>
    </html>
  );
}
