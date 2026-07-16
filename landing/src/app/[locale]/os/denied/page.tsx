import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { MessageCircle } from "lucide-react";
import { OsCard } from "@/components/OsCard";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { Link } from "@/i18n/navigation";
import { btn } from "@/lib/styles";

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "os" });
  return {
    title: t("deniedTitle"),
    robots: { index: false, follow: false }
  };
}

export default async function DeniedPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale } = await params;
  const { error } = await searchParams;
  const t = await getTranslations({ locale, namespace: "os" });

  // Auth.js sends OAuth setup problems here with ?error=Configuration.
  const isConfigError = error === "Configuration";

  return (
    <OsCard
      title={t("deniedTitle")}
      description={isConfigError ? t("configBody") : t("deniedBody")}
    >
      {!isConfigError ? (
        <WhatsAppLink
          message={t("deniedWhatsapp")}
          className={`${btn.primary} mt-7 w-full`}
        >
          <MessageCircle size={15} strokeWidth={1.5} aria-hidden />
          {t("deniedCta")}
        </WhatsAppLink>
      ) : null}

      <Link
        href="/"
        className="mt-5 inline-block text-xs text-bone/50 transition-colors hover:text-bone"
      >
        ← {t("home")}
      </Link>
    </OsCard>
  );
}
