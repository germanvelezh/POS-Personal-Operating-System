"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import type { Project, ProjectCategory, SiteContent } from "@/content/types";
import { siteConfig } from "@/content/site-config";
import { cn } from "@/lib/cn";
import { container } from "@/lib/styles";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

type FilterId = ProjectCategory | "all";

export function Projects({ content }: { content: SiteContent["projects"] }) {
  const [filter, setFilter] = useState<FilterId>("all");

  const visible =
    filter === "all"
      ? content.items
      : content.items.filter((p) => p.categories.includes(filter));

  const labelFor = (id: ProjectCategory) =>
    content.filters.find((f) => f.id === id)?.label ?? id;

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="border-t border-line bg-white py-24 sm:py-32"
    >
      <div className={container}>
        <SectionHeading
          eyebrow={content.eyebrow}
          title={content.title}
          lead={content.lead}
          id="projects-title"
        />

        <Reveal className="mt-10">
          <div role="group" aria-label={content.eyebrow} className="flex flex-wrap gap-2">
            {content.filters.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={active}
                  className={cn(
                    "relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200",
                    active ? "text-bone" : "border border-line text-muted hover:text-ink"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="filter-pill"
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-navy"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{f.label}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <motion.ul layout className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((project) => (
              <motion.li
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 28 }}
                className="h-full"
              >
                <ProjectCard
                  project={project}
                  resultLabel={content.resultLabel}
                  categoryLabel={labelFor(project.categories[0])}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        <Reveal className="mt-14">
          <p className="text-[15px] text-muted">
            {content.more.text}{" "}
            <a
              href={siteConfig.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-sm font-medium text-blue transition-colors hover:text-navy"
            >
              {content.more.label}
              <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden />
            </a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}

function ProjectCard({
  project,
  resultLabel,
  categoryLabel
}: {
  project: Project;
  resultLabel: string;
  categoryLabel: string;
}) {
  return (
    <article className="group flex h-full flex-col rounded-lg border border-line bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-terracotta/60 hover:shadow-[0_16px_40px_-20px_rgba(10,37,64,0.25)]">
      <div className="flex items-start justify-between gap-3">
        <span className="font-mono text-[11px] uppercase tracking-widest text-terracotta-ink">
          {categoryLabel}
        </span>
        {project.href ? (
          <a
            href={project.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${project.name} — GitHub`}
            className="-m-1 rounded p-1 text-muted transition-colors hover:text-navy"
          >
            <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden />
          </a>
        ) : null}
      </div>

      <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-navy">
        {project.name}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{project.problem}</p>

      <div className="mt-4 border-l-2 border-terracotta pl-3">
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">
          {resultLabel}
        </p>
        <p className="mt-1 text-sm font-medium leading-relaxed text-ink">
          {project.result}
        </p>
      </div>

      <ul className="mt-auto flex flex-wrap gap-1.5 pt-5" aria-label="Stack">
        {project.stack.map((tech) => (
          <li
            key={tech}
            className="rounded border border-line px-2 py-0.5 font-mono text-[11px] text-muted"
          >
            {tech}
          </li>
        ))}
      </ul>
    </article>
  );
}
