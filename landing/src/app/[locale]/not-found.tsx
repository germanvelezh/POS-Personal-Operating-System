import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { btn } from "@/lib/styles";

export default async function NotFound() {
  const t = await getTranslations("notFound");

  return (
    <main className="dark-section grid-texture flex min-h-svh flex-col items-center justify-center bg-navy px-5 text-center">
      <p className="font-mono text-sm text-terracotta">404</p>
      <h1 className="mt-4 font-display text-4xl font-semibold text-bone sm:text-5xl">
        {t("title")}
      </h1>
      <p className="mt-4 max-w-md text-base text-bone/70">{t("body")}</p>
      <Link href="/" className={`${btn.primary} mt-9`}>
        {t("cta")}
      </Link>
    </main>
  );
}
