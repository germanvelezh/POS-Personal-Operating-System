"use client";

import type { SiteContent } from "@/content/types";
import { cn } from "@/lib/cn";
import { container } from "@/lib/styles";
import { CountUp } from "../ui/CountUp";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

// The KPI wall: hard numbers in Fraunces + terracotta over navy,
// each one anchored to its real case (brand rule: case before opinion).
export function Results({ content }: { content: SiteContent["results"] }) {
  return (
    <section
      id="results"
      aria-labelledby="results-title"
      className="dark-section relative overflow-hidden bg-navy py-24 sm:py-32"
    >
      <div
        aria-hidden
        className="grid-texture absolute inset-0 [mask-image:radial-gradient(ellipse_90%_80%_at_50%_50%,black_25%,transparent_100%)]"
      />
      <div className={cn(container, "relative")}>
        <SectionHeading
          eyebrow={content.eyebrow}
          title={content.title}
          lead={content.lead}
          dark
          id="results-title"
        />

        <dl className="mt-16 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {content.items.map((metric, i) => (
            <Reveal key={metric.label} delay={0.07 * i}>
              <div className="border-t border-bone/15 pt-6">
                <dd className="font-display text-5xl font-semibold leading-none text-terracotta sm:text-6xl">
                  <CountUp
                    to={metric.value}
                    prefix={metric.prefix}
                    suffix={metric.suffix}
                    duration={1.8}
                  />
                </dd>
                <dt className="mt-3 font-medium text-bone">{metric.label}</dt>
                <p className="mt-1 text-sm leading-relaxed text-bone/60">
                  {metric.context}
                </p>
              </div>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
