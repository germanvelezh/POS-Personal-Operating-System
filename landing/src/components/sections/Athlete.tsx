"use client";

import { ArrowUpRight, Footprints, GraduationCap } from "lucide-react";
import { useLocale } from "next-intl";
import { useState } from "react";
import stravaFallback from "@/content/strava-fallback.json";
import {
  isStravaConfigured,
  stravaEmbedUrl,
  stravaProfileUrl
} from "@/content/site-config";
import type { SiteContent } from "@/content/types";
import { container } from "@/lib/styles";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

export function Athlete({ content }: { content: SiteContent["athlete"] }) {
  return (
    <section
      id="athlete"
      aria-labelledby="athlete-title"
      className="border-t border-line bg-bone py-24 sm:py-32"
    >
      <div className={container}>
        <SectionHeading
          eyebrow={content.eyebrow}
          title={content.title}
          id="athlete-title"
        />

        <div className="mt-14 grid gap-5 lg:grid-cols-2">
          <Reveal className="h-full">
            <RunningCard running={content.running} />
          </Reveal>
          <Reveal delay={0.1} className="h-full">
            <LearningCard learning={content.learning} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function RunningCard({ running }: { running: SiteContent["athlete"]["running"] }) {
  const locale = useLocale();
  const [embedFailed, setEmbedFailed] = useState(false);
  const showEmbed = isStravaConfigured && !embedFailed;

  return (
    <div className="flex h-full flex-col rounded-lg border border-line bg-white p-7">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-md bg-navy text-bone">
          <Footprints size={17} strokeWidth={1.5} aria-hidden />
        </span>
        <h3 className="font-display text-xl font-semibold text-navy">{running.title}</h3>
      </div>

      <p className="mt-4 text-[15px] leading-relaxed text-ink/75">{running.body}</p>

      <div className="mt-auto pt-6">
        {showEmbed ? (
          <>
            {/* Live Strava weekly-summary widget. The IDs come from
                src/content/site-config.ts (see README → Placeholders). */}
            <iframe
              title="Strava"
              src={stravaEmbedUrl}
              height={160}
              loading="lazy"
              scrolling="no"
              onError={() => setEmbedFailed(true)}
              className="w-full overflow-hidden rounded-md border border-line"
            />
            <a
              href={stravaProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 font-mono text-xs text-blue transition-colors hover:text-navy"
            >
              {running.stravaCta}
              <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden />
            </a>
          </>
        ) : (
          // Static fallback while Strava isn't connected (or if the embed fails):
          // values live in src/content/strava-fallback.json.
          <div className="rounded-md border border-line bg-bone p-5">
            <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
              {running.statsLabel}
            </p>
            <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-4">
              {stravaFallback.stats.map((s) => (
                <div key={s.labelEs}>
                  <dd className="font-mono text-lg font-medium text-navy">{s.value}</dd>
                  <dt className="text-xs text-muted">
                    {locale === "en" ? s.labelEn : s.labelEs}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}

function LearningCard({ learning }: { learning: SiteContent["athlete"]["learning"] }) {
  return (
    <div className="flex h-full flex-col rounded-lg border border-line bg-white p-7">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-md bg-navy text-bone">
          <GraduationCap size={17} strokeWidth={1.5} aria-hidden />
        </span>
        <h3 className="font-display text-xl font-semibold text-navy">{learning.title}</h3>
      </div>

      <p className="mt-4 text-[15px] leading-relaxed text-ink/75">{learning.body}</p>

      <ul className="mt-6 space-y-3">
        {learning.items.map((item) => (
          <li key={item.name} className="flex items-baseline justify-between gap-4 border-b border-line pb-3 last:border-0">
            <span className="font-mono text-[13px] font-medium text-navy">{item.name}</span>
            <span className="text-right text-xs text-muted">{item.detail}</span>
          </li>
        ))}
      </ul>

      <p className="mt-auto border-t border-line pt-5 font-display text-lg font-medium italic text-navy">
        {learning.quote}
      </p>
    </div>
  );
}
