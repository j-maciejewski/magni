import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { Metadata, Viewport } from "next";
import { Barlow_Condensed } from "next/font/google";

import { Toaster } from "@/components/ui";
import { APP_DESCRIPTION, APP_NAME, BACKGROUND_COLOR } from "@/consts";
import { SerwistProvider } from "@/context";
import { TRPCReactProvider } from "@/trpc/react";
import "@/styles/globals.css";

// Stamped-plate numerals for headings and logged numbers
const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-barlow-condensed",
});

export const metadata: Metadata = {
  title: APP_NAME,
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  appleWebApp: {
    capable: true,
    title: APP_NAME,
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: BACKGROUND_COLOR,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function ({ children }: React.PropsWithChildren) {
  return (
    <html
      lang="en"
      className={`dark ${GeistSans.variable} ${GeistMono.variable} ${barlowCondensed.variable}`}
    >
      <body className="min-h-dvh font-sans antialiased">
        <SerwistProvider swUrl="/serwist/sw.js">
          <TRPCReactProvider>
            {children}
            <Toaster position="top-center" />
          </TRPCReactProvider>
        </SerwistProvider>
      </body>
    </html>
  );
}
