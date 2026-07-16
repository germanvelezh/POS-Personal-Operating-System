"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/cn";

// ES/EN toggle. next-intl's middleware persists the choice in the
// NEXT_LOCALE cookie, so it sticks across visits.
export function LocaleSwitcher({ dark = true }: { dark?: boolean }) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  function switchTo(next: Locale) {
    if (next === locale) return;
    router.replace(pathname, { locale: next });
  }

  return (
    <div
      role="group"
      aria-label={t("language")}
      className={cn(
        "flex items-center gap-0.5 rounded-md border p-0.5 font-mono text-xs",
        dark ? "border-bone/15" : "border-line"
      )}
    >
      {routing.locales.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => switchTo(l)}
          aria-pressed={l === locale}
          className={cn(
            "rounded px-2 py-1 uppercase tracking-wide transition-colors",
            l === locale
              ? dark
                ? "bg-bone/10 text-bone"
                : "bg-navy text-bone"
              : dark
                ? "text-bone/50 hover:text-bone"
                : "text-muted hover:text-ink"
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
