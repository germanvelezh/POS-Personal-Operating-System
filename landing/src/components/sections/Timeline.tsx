"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { ArrowRight, ChevronDown, GraduationCap } from "lucide-react";
import { useRef, useState } from "react";
import type { TimelineItem } from "@/content/types";
import { cn } from "@/lib/cn";

// Scroll-driven career timeline: a terracotta line draws itself down the rail
// as the user scrolls; each stage expands to show measurable achievements.
// Alternates sides on desktop, single left rail on mobile.
export function Timeline({ items }: { items: TimelineItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const current = items.find((i) => i.kind === "current");
  const [openId, setOpenId] = useState<string | null>(current?.id ?? null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.78", "end 0.55"]
  });
  const lineScale = useSpring(scrollYProgress, { stiffness: 90, damping: 26 });

  return (
    <div ref={ref} className="relative">
      {/* Static rail + animated progress line */}
      <div
        aria-hidden
        className="absolute bottom-4 left-[7px] top-2 w-px bg-line md:left-1/2 md:-translate-x-1/2"
      />
      <motion.div
        aria-hidden
        style={{ scaleY: lineScale }}
        className="absolute bottom-4 left-[7px] top-2 w-px origin-top bg-terracotta md:left-1/2 md:-translate-x-1/2"
      />

      <ol className="space-y-5 md:space-y-7">
        {items.map((item, index) => {
          const side: "left" | "right" = index % 2 === 0 ? "left" : "right";
          return (
            <li key={item.id} className="relative md:grid md:grid-cols-2 md:gap-x-14">
              <TimelineDot item={item} open={openId === item.id} />
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10% 0px" }}
                transition={{ duration: 0.6, ease: [0.21, 0.65, 0.32, 0.99] }}
                className={cn(
                  "pl-9 md:pl-0",
                  side === "left" ? "md:col-start-1" : "md:col-start-2"
                )}
              >
                {item.kind === "education" ? (
                  <EducationNode item={item} />
                ) : (
                  <StageCard
                    item={item}
                    open={openId === item.id}
                    onToggle={() =>
                      setOpenId((prev) => (prev === item.id ? null : item.id))
                    }
                  />
                )}
              </motion.div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function TimelineDot({ item, open }: { item: TimelineItem; open: boolean }) {
  const isCurrent = item.kind === "current";
  return (
    <span
      aria-hidden
      className={cn(
        "absolute left-[7px] top-6 z-10 -translate-x-1/2 rounded-full border-2 bg-bone transition-colors duration-300 md:left-1/2",
        isCurrent
          ? "h-4 w-4 border-terracotta bg-terracotta ring-4 ring-terracotta/20"
          : item.kind === "education"
            ? "top-2.5 h-2.5 w-2.5 border-blue"
            : open
              ? "h-3 w-3 border-terracotta bg-terracotta"
              : "h-3 w-3 border-blue"
      )}
    />
  );
}

function StageCard({
  item,
  open,
  onToggle
}: {
  item: TimelineItem;
  open: boolean;
  onToggle: () => void;
}) {
  const isCurrent = item.kind === "current";
  return (
    <div
      className={cn(
        "rounded-lg border bg-white transition-all duration-300",
        open
          ? "border-terracotta/70 shadow-[0_14px_40px_-18px_rgba(10,37,64,0.25)]"
          : "border-line hover:border-terracotta/50 hover:shadow-[0_10px_30px_-16px_rgba(10,37,64,0.2)]",
        isCurrent && "border-terracotta"
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full flex-col p-5 text-left"
      >
        <span className="flex w-full items-center justify-between gap-3">
          <span className="flex items-center gap-2.5">
            <span className="font-mono text-xs text-terracotta-ink">{item.period}</span>
            {item.badge ? (
              <span className="rounded-full border border-terracotta/40 bg-terracotta/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-terracotta-ink">
                {item.badge}
              </span>
            ) : null}
          </span>
          <ChevronDown
            size={16}
            strokeWidth={1.5}
            aria-hidden
            className={cn(
              "shrink-0 text-muted transition-transform duration-300",
              open && "rotate-180"
            )}
          />
        </span>
        <span className="mt-2.5 font-display text-xl font-semibold leading-snug text-navy">
          {item.role}
        </span>
        {item.org ? <span className="mt-1 text-sm text-muted">{item.org}</span> : null}
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5">
              {item.summary ? (
                <p className="text-sm leading-relaxed text-ink/75">{item.summary}</p>
              ) : null}
              {item.achievements?.length ? (
                <ul className="mt-3 space-y-2">
                  {item.achievements.map((a) => (
                    <li key={a} className="flex gap-2 text-sm leading-relaxed text-ink/80">
                      <ArrowRight
                        size={13}
                        strokeWidth={1.5}
                        aria-hidden
                        className="mt-[5px] shrink-0 text-terracotta"
                      />
                      {a}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function EducationNode({ item }: { item: TimelineItem }) {
  return (
    <div className="flex items-start gap-2.5 py-1 text-sm text-muted">
      <GraduationCap size={16} strokeWidth={1.5} aria-hidden className="mt-0.5 shrink-0 text-blue" />
      <p>
        <span className="mr-2 font-mono text-xs text-blue">{item.period}</span>
        {item.role}
      </p>
    </div>
  );
}
