// Shared content contract. Both locale files (es.ts / en.ts) must satisfy
// SiteContent, so a missing translation becomes a compile-time error.

export type ProjectCategory = "product" | "automation" | "ai" | "data";

export interface TimelineItem {
  id: string;
  period: string;
  kind: "current" | "work" | "education";
  role: string;
  org?: string;
  badge?: string;
  summary?: string;
  achievements?: string[];
}

export interface Counter {
  value: number;
  suffix?: string;
  label: string;
}

export interface Service {
  id: string;
  name: string;
  duration: string;
  description: string;
  bullets: string[];
  cta: string;
  whatsappMessage: string;
}

export interface ProcessStep {
  name: string;
  description: string;
}

export interface StackGroup {
  id: string;
  name: string;
  icon: "bot" | "workflow" | "code" | "chart";
  items: { name: string; use: string }[];
}

export interface Project {
  id: string;
  name: string;
  categories: ProjectCategory[];
  problem: string;
  stack: string[];
  result: string;
  href?: string;
}

export interface Metric {
  prefix?: string;
  value: number;
  suffix?: string;
  label: string;
  context: string;
}

export interface SiteContent {
  site: {
    name: string;
    tagline: string;
  };
  hero: {
    tagline: string;
    /** Words wrapped in *asterisks* render in italic terracotta. */
    headline: string;
    sub: string;
    ctaPrimary: string;
    ctaSecondary: string;
    whatsappMessage: string;
    terminal: string[];
  };
  story: {
    eyebrow: string;
    title: string;
    /** Sentence wrapped in *asterisks* renders as the accent phrase. */
    manifesto: string;
    bio: string[];
    photoAlt: string;
    photoCaption: string;
    trajectoryLabel: string;
    timelineHint: string;
    timeline: TimelineItem[];
    counters: Counter[];
  };
  services: {
    eyebrow: string;
    title: string;
    lead: string;
    items: Service[];
    processTitle: string;
    process: ProcessStep[];
  };
  stack: {
    eyebrow: string;
    title: string;
    lead: string;
    groups: StackGroup[];
  };
  projects: {
    eyebrow: string;
    title: string;
    lead: string;
    resultLabel: string;
    filters: { id: ProjectCategory | "all"; label: string }[];
    items: Project[];
    more: { text: string; label: string };
  };
  results: {
    eyebrow: string;
    title: string;
    lead: string;
    items: Metric[];
  };
  athlete: {
    eyebrow: string;
    title: string;
    running: {
      title: string;
      body: string;
      statsLabel: string;
      stravaCta: string;
    };
    learning: {
      title: string;
      body: string;
      items: { name: string; detail: string }[];
      quote: string;
    };
  };
  contact: {
    eyebrow: string;
    title: string;
    body: string;
    whatsappLabel: string;
    whatsappMessage: string;
    calendlyLabel: string;
    emailLabel: string;
  };
  footer: {
    made: string;
    navLabel: string;
  };
}
