import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { MotionProvider } from "@/components/MotionProvider";
import { siteConfig } from "@/content/site-config";
import { routing } from "@/i18n/routing";
import { fraunces, inter, jetbrains } from "../fonts";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export const viewport: Viewport = {
  themeColor: "#0A2540"
};

export async function generateMetadata({
  params
}: Omit<Props, "children">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const isEs = locale === "es";
  const path = isEs ? "/" : "/en";

  return {
    metadataBase: new URL(siteConfig.siteUrl),
    title: {
      default: t("title"),
      template: "%s · Germán Vélez"
    },
    description: t("description"),
    alternates: {
      canonical: path,
      languages: { es: "/", en: "/en", "x-default": "/" }
    },
    openGraph: {
      type: "website",
      locale: isEs ? "es_CO" : "en_US",
      url: path,
      siteName: "Germán Vélez",
      title: t("title"),
      description: t("description")
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description")
    },
    robots: { index: true, follow: true }
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  // Enables static rendering with next-intl.
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${fraunces.variable} ${inter.variable} ${jetbrains.variable}`}
    >
      <body>
        <NextIntlClientProvider messages={messages}>
          <MotionProvider>{children}</MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
