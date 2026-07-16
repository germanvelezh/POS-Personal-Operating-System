"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Lock, Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { container } from "@/lib/styles";
import { LocaleSwitcher } from "./LocaleSwitcher";

const SECTION_IDS = ["story", "services", "stack", "projects", "results", "contact"] as const;

function useActiveSection() {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      // A section becomes active when it crosses the middle of the viewport.
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return active;
}

export function Navbar() {
  const t = useTranslations("nav");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 24));

  // Lock body scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="dark-section fixed inset-x-0 top-0 z-40">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-terracotta focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-navy"
      >
        {t("skip")}
      </a>

      <div
        className={cn(
          "transition-all duration-300",
          scrolled || open
            ? "border-b border-bone/10 bg-navy/90 backdrop-blur-md"
            : "border-b border-transparent bg-transparent"
        )}
      >
        <nav className={cn(container, "flex h-16 items-center justify-between gap-4")}>
          <a
            href="#main"
            aria-label={t("home")}
            className="font-display text-lg font-medium text-bone"
            onClick={() => setOpen(false)}
          >
            Germán Vélez<span className="text-terracotta">.</span>
          </a>

          <ul className="hidden items-center gap-6 lg:flex">
            {SECTION_IDS.map((id) => (
              <li key={id} className="relative">
                <a
                  href={`#${id}`}
                  className={cn(
                    "text-sm transition-colors",
                    active === id ? "text-bone" : "text-bone/60 hover:text-bone"
                  )}
                >
                  {t(id)}
                  {active === id && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute -bottom-1.5 left-0 right-0 h-px bg-terracotta"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <LocaleSwitcher dark />
            </div>
            <Link
              href="/os"
              aria-label={t("osAria")}
              className="hidden items-center gap-1.5 rounded-md border border-bone/15 px-3 py-1.5 text-xs text-bone/60 transition-colors hover:border-bone/35 hover:text-bone sm:inline-flex"
            >
              <Lock size={12} strokeWidth={1.5} aria-hidden />
              {t("os")}
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? t("menuClose") : t("menuOpen")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-bone lg:hidden"
            >
              {open ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
            </button>
          </div>
        </nav>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 top-16 z-30 flex flex-col bg-navy lg:hidden"
          >
            <nav className={cn(container, "flex flex-1 flex-col gap-1 overflow-y-auto py-8")}>
              {SECTION_IDS.map((id, i) => (
                <motion.a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + i * 0.05, duration: 0.3 }}
                  className="border-b border-bone/10 py-4 font-display text-2xl font-medium text-bone"
                >
                  {t(id)}
                </motion.a>
              ))}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-8 flex items-center justify-between"
              >
                <LocaleSwitcher dark />
                <Link
                  href="/os"
                  onClick={() => setOpen(false)}
                  aria-label={t("osAria")}
                  className="inline-flex items-center gap-1.5 rounded-md border border-bone/15 px-3 py-1.5 text-xs text-bone/60"
                >
                  <Lock size={12} strokeWidth={1.5} aria-hidden />
                  {t("os")}
                </Link>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
