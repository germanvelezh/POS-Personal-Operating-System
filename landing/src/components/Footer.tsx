"use client";

import { Github, Linkedin, Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/content/site-config";
import type { SiteContent } from "@/content/types";
import { cn } from "@/lib/cn";
import { container } from "@/lib/styles";
import { LocaleSwitcher } from "./LocaleSwitcher";

const NAV_IDS = ["story", "services", "stack", "projects", "results", "contact"] as const;

type Props = {
  site: SiteContent["site"];
  footer: SiteContent["footer"];
};

export function Footer({ site, footer }: Props) {
  const t = useTranslations("nav");
  const year = new Date().getFullYear();

  return (
    <footer className="dark-section border-t border-bone/10 bg-navy-deep py-14 text-bone">
      <div className={container}>
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          <div>
            <p className="font-display text-xl font-medium">
              {site.name}
              <span className="text-terracotta">.</span>
            </p>
            <p className="mt-2 max-w-xs text-sm text-bone/60">{site.tagline}</p>
          </div>

          <nav aria-label={footer.navLabel}>
            <ul className="grid grid-cols-2 gap-x-10 gap-y-2.5">
              {NAV_IDS.map((id) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="text-sm text-bone/60 transition-colors hover:text-bone"
                  >
                    {t(id)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col items-start gap-4">
            <LocaleSwitcher dark />
            <Link
              href="/os"
              aria-label={t("osAria")}
              className="inline-flex items-center gap-1.5 rounded-md border border-bone/15 px-3 py-1.5 text-xs text-bone/60 transition-colors hover:border-bone/35 hover:text-bone"
            >
              <Lock size={12} strokeWidth={1.5} aria-hidden />
              {t("os")}
            </Link>
          </div>
        </div>

        <div
          className={cn(
            "mt-12 flex flex-col justify-between gap-4 border-t border-bone/10 pt-6",
            "text-xs text-bone/50 sm:flex-row sm:items-center"
          )}
        >
          <p suppressHydrationWarning>
            © {year} Germán Vélez Hurtado · {footer.made}
          </p>
          <div className="flex items-center gap-4">
            <a
              href={siteConfig.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="transition-colors hover:text-bone"
            >
              <Linkedin size={16} strokeWidth={1.5} />
            </a>
            <a
              href={siteConfig.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="transition-colors hover:text-bone"
            >
              <Github size={16} strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
