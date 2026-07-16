"use client";

import { BarChart3, Bot, Code2, Workflow } from "lucide-react";
import type { SiteContent, StackGroup } from "@/content/types";
import { container } from "@/lib/styles";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

const ICONS = {
  bot: Bot,
  workflow: Workflow,
  code: Code2,
  chart: BarChart3
} as const;

export function Stack({ content }: { content: SiteContent["stack"] }) {
  return (
    <section
      id="stack"
      aria-labelledby="stack-title"
      className="border-t border-line bg-bone py-24 sm:py-32"
    >
      <div className={container}>
        <SectionHeading
          eyebrow={content.eyebrow}
          title={content.title}
          lead={content.lead}
          id="stack-title"
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2">
          {content.groups.map((group, i) => (
            <Reveal key={group.id} delay={0.06 * i} className="h-full">
              <StackCard group={group} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function StackCard({ group }: { group: StackGroup }) {
  const Icon = ICONS[group.icon];
  return (
    <div className="h-full rounded-lg border border-line bg-white p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-md bg-navy text-bone">
          <Icon size={17} strokeWidth={1.5} aria-hidden />
        </span>
        <h3 className="font-display text-lg font-semibold text-navy">{group.name}</h3>
      </div>

      {/* ≥sm: chips with hover/focus tooltips describing the concrete use case */}
      <ul className="mt-5 hidden flex-wrap gap-2 sm:flex">
        {group.items.map((item) => (
          <li key={item.name} className="group/chip relative">
            <span
              tabIndex={0}
              aria-describedby={`tip-${group.id}-${slug(item.name)}`}
              className="inline-block cursor-help rounded-md border border-line bg-bone px-3 py-1.5 font-mono text-[13px] text-ink/80 transition-colors duration-200 group-hover/chip:border-terracotta/60 group-hover/chip:text-navy"
            >
              {item.name}
            </span>
            <span
              role="tooltip"
              id={`tip-${group.id}-${slug(item.name)}`}
              className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2.5 w-64 -translate-x-1/2 translate-y-1 rounded-md bg-navy p-3 text-xs leading-relaxed text-bone/90 opacity-0 shadow-[0_14px_36px_-14px_rgba(7,27,48,0.6)] transition-all duration-200 group-focus-within/chip:translate-y-0 group-focus-within/chip:opacity-100 group-hover/chip:translate-y-0 group-hover/chip:opacity-100"
            >
              {item.use}
              <span
                aria-hidden
                className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-navy"
              />
            </span>
          </li>
        ))}
      </ul>

      {/* <sm: tooltips don't work on touch — show the use case inline instead */}
      <ul className="mt-5 space-y-3 sm:hidden">
        {group.items.map((item) => (
          <li key={item.name} className="border-l-2 border-line pl-3">
            <p className="font-mono text-[13px] text-ink/85">{item.name}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">{item.use}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
