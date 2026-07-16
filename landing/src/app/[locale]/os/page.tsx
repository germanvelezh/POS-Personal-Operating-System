import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { LogIn, LogOut } from "lucide-react";
import { ALLOWED_EMAIL, auth, signIn, signOut } from "@/auth";
import { OsCard } from "@/components/OsCard";
import { siteConfig } from "@/content/site-config";
import { Link } from "@/i18n/navigation";
import { btn } from "@/lib/styles";

// Session check on every hit — never prerender this route.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "os" });
  return {
    title: t("metaTitle"),
    robots: { index: false, follow: false }
  };
}

export default async function OsPage({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "os" });
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();

  // Valid session with the allowed account → straight into the POS.
  if (email === ALLOWED_EMAIL) {
    redirect(process.env.POS_APP_URL ?? siteConfig.posAppUrl);
  }

  const osPath = locale === "es" ? "/os" : `/${locale}/os`;

  return (
    <OsCard title={t("title")} description={t("description")}>
      {email ? (
        // Session exists but the account isn't allowed (e.g. allowlist changed).
        <>
          <p className="mt-4 font-mono text-xs text-bone/50">
            {t("signedInAs", { email })}
          </p>
          <p className="mt-1 text-sm text-terracotta">{t("wrongAccount")}</p>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: osPath });
            }}
            className="mt-6"
          >
            <button type="submit" className={`${btn.primary} w-full`}>
              <LogOut size={15} strokeWidth={1.5} aria-hidden />
              {t("signOut")}
            </button>
          </form>
        </>
      ) : (
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: osPath });
          }}
          className="mt-7"
        >
          <button type="submit" className={`${btn.primary} w-full`}>
            <LogIn size={15} strokeWidth={1.5} aria-hidden />
            {t("google")}
          </button>
        </form>
      )}

      <Link
        href="/"
        className="mt-5 inline-block text-xs text-bone/50 transition-colors hover:text-bone"
      >
        ← {t("back")}
      </Link>
    </OsCard>
  );
}
