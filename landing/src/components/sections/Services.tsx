"use client";

import { motion } from "motion/react";
import { ArrowUpRight, Check } from "lucide-react";
import type { SiteContent } from "@/content/types";
import { cn } from "@/lib/cn";
import { container } from "@/lib/styles";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { WhatsAppLink } from "../ui/WhatsAppLink";

export function Services({ content }: { content: SiteContent["services"] }) {
  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="border-t border-line bg-white py-24 sm:py-32"
    >
      <div className={container}>
        <SectionHeading
          eyebrow={content.eyebrow}
          title={content.title}
          lead={content.lead}
          id="services-title"
        />

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {content.items.map((service, i) => (
            <Reveal key={service.id} delay={0.08 * i} className="h-full">
              <motion.article
                whileHover={{ y: -6 }}
                transition={{ type: "spring", stiffness: 320, damping: 22 }}
                className={cn(
                  "flex h-full flex-col rounded-lg border border-line bg-white p-6",
                  "transition-[border-color,box-shadow] duration-300",
                  "hover:border-terracotta/70 hover:shadow-[0_18px_44px_-20px_rgba(10,37,64,0.28)]"
                )}
              >
                <span className="self-start rounded-full border border-terracotta/35 bg-terracotta/10 px-2.5 py-1 font-mono text-[11px] tracking-wide text-terracotta-ink">
                  {service.duration}
                </span>
                <h3 className="mt-4 font-display text-[1.4rem] font-semibold leading-snug text-navy">
                  {service.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {service.description}
                </p>
                <ul className="mt-5 space-y-2.5">
                  {service.bullets.map((b) => (
                    <li key={b} className="flex gap-2.5 text-sm leading-snug text-ink/80">
                      <Check
                        size={15}
                        strokeWidth={1.5}
                        aria-hidden
                        className="mt-0.5 shrink-0 text-terracotta"
                      />
                      {b}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-7">
                  <WhatsAppLink
                    message={service.whatsappMessage}
                    className="group inline-flex items-center gap-1.5 text-sm font-semibold text-blue transition-colors hover:text-navy"
                  >
                    {service.cta}
                    <ArrowUpRight
                      size={15}
                      strokeWidth={1.5}
                      aria-hidden
                      className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </WhatsAppLink>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>

        <div className="mt-24">
          <Reveal>
            <p className="font-mono text-[13px] tracking-wide text-terracotta-ink">
              {content.processTitle}
            </p>
          </Reveal>
          <div className="relative mt-8 grid gap-10 md:grid-cols-3 md:gap-8">
            {/* Line that draws itself across the three steps on scroll */}
            <div aria-hidden className="absolute left-[17%] right-[17%] top-5 hidden h-px bg-line md:block" />
            <motion.div
              aria-hidden
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: "-15% 0px" }}
              transition={{ duration: 1.3, delay: 0.25, ease: [0.22, 0.61, 0.21, 0.99] }}
              className="absolute left-[17%] right-[17%] top-5 hidden h-px origin-left bg-terracotta md:block"
            />
            {content.process.map((step, i) => (
              <Reveal key={step.name} delay={0.12 * i}>
                <div className="relative md:text-center">
                  <span className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-navy/20 bg-white font-mono text-sm text-navy">
                    0{i + 1}
                  </span>
                  <h4 className="mt-4 font-semibold text-navy">{step.name}</h4>
                  <p className="mx-auto mt-1.5 max-w-[26ch] text-sm leading-relaxed text-muted">
                    {step.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
