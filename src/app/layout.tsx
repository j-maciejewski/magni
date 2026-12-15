import { GeistMono } from "geist/font/mono";
import { Metadata, Viewport } from "next";
import { Sora } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";

import { UpdatePrompt } from "@/components/app/UpdatePrompt";
import { Toaster } from "@/components/ui";
import { APP_NAME, BACKGROUND_COLOR } from "@/consts";
import { SerwistProvider } from "@/context";
import { TRPCReactProvider } from "@/trpc/react";
import "@/styles/globals.css";

// Ember theme: one geometric family for text, headings and logged numbers
const sora = Sora({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sora",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");

  return {
    title: APP_NAME,
    description: t("description"),
    applicationName: APP_NAME,
    appleWebApp: {
      capable: true,
      title: APP_NAME,
      statusBarStyle: "black-translucent",
    },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: BACKGROUND_COLOR,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function ({ children }: React.PropsWithChildren) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      className={`dark ${sora.variable} ${GeistMono.variable}`}
    >
      <body className="min-h-dvh font-sans antialiased">
        <NextIntlClientProvider>
          <SerwistProvider swUrl="/serwist/sw.js">
            <TRPCReactProvider>
              {children}
              <Toaster position="top-center" />
              <UpdatePrompt />
            </TRPCReactProvider>
          </SerwistProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
