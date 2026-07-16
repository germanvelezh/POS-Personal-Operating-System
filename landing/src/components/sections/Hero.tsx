"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown, MessageCircle } from "lucide-react";
import type { SiteContent } from "@/content/types";
import { splitAccentWords, stripAccents } from "@/lib/accents";
import { cn } from "@/lib/cn";
import { btn, container } from "@/lib/styles";
import { Typewriter } from "../ui/Typewriter";
import { WhatsAppLink } from "../ui/WhatsAppLink";

export function Hero({ content }: { content: SiteContent["hero"] }) {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  // Subtle parallax: the grid drifts slower than the content while scrolling.
  const gridY = useTransform(scrollY, [0, 700], [0, reduced ? 0 : 90]);

  const words = splitAccentWords(content.headline);

  return (
    <section className="dark-section relative flex min-h-svh items-center overflow-hidden bg-navy">
      <motion.div
        aria-hidden
        style={{ y: gridY }}
        className="grid-texture absolute -inset-x-8 -top-8 bottom-0 [mask-image:radial-gradient(ellipse_85%_75%_at_50%_35%,black_30%,transparent_100%)]"
      />

      <div className={cn(container, "relative py-28 sm:py-32")}>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-mono text-[13px] tracking-wide text-bone/60"
        >
          <span aria-hidden className="mr-2 text-terracotta">
            —
          </span>
          {content.tagline}
        </motion.p>

        <h1
          aria-label={stripAccents(content.headline)}
          className="mt-6 max-w-4xl font-display text-[clamp(2.5rem,6.6vw,4.75rem)] font-semibold leading-[1.04] tracking-[-0.02em] text-bone"
        >
          {words.map((word, i) => (
            <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-top">
              <motion.span
                className="inline-block"
                initial={{ y: "108%" }}
                animate={{ y: 0 }}
                transition={{
                  duration: 0.7,
                  delay: 0.2 + i * 0.07,
                  ease: [0.22, 0.61, 0.21, 0.99]
                }}
              >
                {word.accent ? (
                  <em className="italic text-terracotta">{word.text}</em>
                ) : (
                  word.text
                )}
              </motion.span>
              {i < words.length - 1 ? " " : null}
            </span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.75 }}
          className="mt-7 max-w-2xl text-base leading-relaxed text-bone/75 sm:text-lg"
        >
          {content.sub}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.9 }}
          className="mt-9 flex flex-wrap items-center gap-3"
        >
          <WhatsAppLink message={content.whatsappMessage} className={btn.primary}>
            <MessageCircle size={16} strokeWidth={1.5} aria-hidden />
            {content.ctaPrimary}
          </WhatsAppLink>
          <a href="#projects" className={btn.outlineDark}>
            {content.ctaSecondary}
            <ArrowDown size={15} strokeWidth={1.5} aria-hidden />
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.15 }}
          className="mt-16 flex items-center gap-2.5 border-t border-bone/10 pt-5 font-mono text-sm text-bone/60"
        >
          <span aria-hidden className="text-terracotta">
            $
          </span>
          <Typewriter phrases={content.terminal} />
        </motion.div>
      </div>
    </section>
  );
}
