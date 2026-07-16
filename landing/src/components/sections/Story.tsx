"use client";

import Image from "next/image";
import type { SiteContent } from "@/content/types";
import { renderAccents } from "@/lib/accents";
import { cn } from "@/lib/cn";
import { container } from "@/lib/styles";
import { CountUp } from "../ui/CountUp";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { Timeline } from "./Timeline";

export function Story({ content }: { content: SiteContent["story"] }) {
  return (
    <section id="story" aria-labelledby="story-title" className="bg-bone py-24 sm:py-32">
      <div className={container}>
        <SectionHeading eyebrow={content.eyebrow} title={content.title} id="story-title" />

        <div className="mt-14 grid gap-12 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <Reveal delay={0.1}>
            <figure>
              <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-line">
                {/* Replace /public/german-photo.jpg with the real portrait (see README).
                    The navy tint + grayscale treatment is applied via CSS, so any
                    photo dropped in will pick up the brand look automatically. */}
                <Image
                  src="/german-photo.jpg"
                  alt={content.photoAlt}
                  fill
                  sizes="(min-width: 1024px) 38vw, 100vw"
                  className="object-cover grayscale"
                />
                <div aria-hidden className="absolute inset-0 bg-navy/25 mix-blend-multiply" />
              </div>
              <figcaption className="mt-3 font-mono text-xs text-muted">
                {content.photoCaption}
              </figcaption>
            </figure>
          </Reveal>

          <div>
            <Reveal delay={0.15}>
              <blockquote className="relative">
                <span
                  aria-hidden
                  className="absolute -left-2 -top-7 select-none font-display text-7xl leading-none text-terracotta sm:-left-10 sm:-top-2"
                >
                  “
                </span>
                <p className="font-display text-[clamp(1.3rem,2.4vw,1.8rem)] font-medium leading-[1.45] text-ink">
                  {renderAccents(content.manifesto, "italic text-terracotta-ink")}
                </p>
              </blockquote>
            </Reveal>
            <Reveal delay={0.25}>
              <div className="mt-8 space-y-4 border-t border-line pt-7 text-[15px] leading-relaxed text-muted">
                {content.bio.map((p) => (
                  <p key={p.slice(0, 24)}>{p}</p>
                ))}
              </div>
            </Reveal>
          </div>
        </div>

        <div className="mt-24">
          <Reveal>
            <div className="mb-10 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-2xl font-semibold text-navy">
                {content.trajectoryLabel}
              </h3>
              <p className="font-mono text-xs text-muted">{content.timelineHint}</p>
            </div>
          </Reveal>
          <Timeline items={content.timeline} />
        </div>

        <Reveal className="mt-20">
          <dl
            className={cn(
              "grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line",
              "md:grid-cols-4"
            )}
          >
            {content.counters.map((c) => (
              <div key={c.label} className="bg-white px-6 py-7">
                <dd className="font-display text-4xl font-semibold text-navy">
                  <CountUp to={c.value} suffix={c.suffix} />
                </dd>
                <dt className="mt-1.5 text-[13px] text-muted">{c.label}</dt>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
