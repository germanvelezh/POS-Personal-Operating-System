import type { SiteContent } from "./types";
import { siteConfig } from "./site-config";

export const en: SiteContent = {
  site: {
    name: "Germán Vélez",
    tagline: "AI-augmented operations for LATAM"
  },

  hero: {
    tagline: "AI-augmented operations for LATAM",
    headline: "I diagnose your business and automate what *hurts.*",
    sub: "20+ years leading operations for technology and payments multinationals across Latin America. Today I diagnose mid-sized companies and build the solutions myself: automations, dashboards, AI agents and applications that work in your operating reality — not in a demo.",
    ctaPrimary: "Let's talk on WhatsApp",
    ctaSecondary: "See my work",
    whatsappMessage:
      "Hi Germán, I saw your website and I'd like to talk about my business.",
    terminal: [
      "automating court filings…",
      "training a collections agent…",
      "cutting MTTR by 38%…",
      "migrating medical records to Supabase…",
      "simulating the World Cup 50,000 times…",
      "building dashboards people actually use…"
    ]
  },

  story: {
    eyebrow: "story",
    title: "From running operations to building the solutions.",
    manifesto:
      "I've spent 20 years watching the same pattern: companies with real potential, paralyzed by operations that don't scale. The AI, the automations and the methodologies already exist. *The problem isn't the technology. The problem is the translation.* That translation is my job. I don't sell magic. I don't sell demos. I sell executable results.",
    bio: [
      "Electronic Engineer (Universidad Pontificia Bolivariana, Medellín) and Executive MBA (Universidad de los Andes, Bogotá). 20+ years leading operations, technical service and customer experience for technology and payments multinationals across Latin America.",
      "Today I'm a builder and expert advisor in applied AI: I diagnose businesses and build the solutions myself — automations, dashboards, AI agents and full applications — for companies in LATAM."
    ],
    photoAlt: "Germán Vélez Hurtado, portrait",
    photoCaption: "Bogotá, Colombia",
    trajectoryLabel: "Track record",
    timelineHint: "Tap each stage to see the achievements",
    timeline: [
      {
        id: "builder",
        period: "2025 — today",
        kind: "current",
        role: "Builder and expert advisor in applied AI",
        org: "Independent practice · Bogotá",
        badge: "Now",
        summary:
          "I design and build AI-augmented operations for companies in LATAM: operational diagnostics, implementation sprints and fractional advisory. I build what I recommend — myself.",
        achievements: [
          "Builder portfolio: POS, SoccerIA, end-to-end automation of a law firm, Corre por Salud, AVH proposal generator, DescubremeGSD and Kuder, PrintHub PTY, Playwright pipelines",
          "Full command of the AI ecosystem: Claude and Claude Code, Gemini, ChatGPT and Codex",
          "Real product in production — not demos"
        ]
      },
      {
        id: "catalina",
        period: "2024 — 2025",
        kind: "work",
        role: "Director of Operations",
        org: "Catalina Rodríguez Legal Services · Bogotá",
        summary:
          "Operational transformation of a law firm: automation, applied AI and KPI-driven management.",
        achievements: [
          "Automated the creation of court filings: −75% time per lawsuit",
          "Deployed AI in collections, customer service and contract review",
          "+35% collections and +15% profitability per case",
          "Built KPIs and per-client P&L"
        ]
      },
      {
        id: "fiserv",
        period: "2021 — 2024",
        kind: "work",
        role: "Manager Client Services · Payments LATAM North",
        org: "Fiserv · Colombia, Mexico, Panama and CAC",
        summary:
          "New service model for payments clients across the region.",
        achievements: [
          "MTTR −25% on cases and −38% on incidents; sustained CSAT >98%",
          "Go-lives for Banco W, Serfinanza, Spin by Oxxo, Fondeadora, Bineo and Totalplay, among others",
          "Living Proof L3 and L4 recognitions"
        ]
      },
      {
        id: "xerox",
        period: "2018 — 2020",
        kind: "work",
        role: "Customer Service Operations Manager",
        org: "Xerox · Colombia + XDG region (34 countries)",
        summary:
          "Service operations in Colombia plus the channel model redesign for 34 countries and 50 channels.",
        achievements: [
          "Moved from a single-channel model to 2 wholesalers + 11 VARs in under a year",
          "Redesigned service-channel accreditation for all of Latin America"
        ]
      },
      {
        id: "mba",
        period: "2018",
        kind: "education",
        role: "Executive MBA — Universidad de los Andes, Bogotá"
      },
      {
        id: "ricoh",
        period: "2017 — 2018",
        kind: "work",
        role: "Technology Service Manager",
        org: "Ricoh Colombia",
        summary: "300 people across 4 management teams.",
        achievements: [
          "Cut parts spending by 50% in 5 months",
          "Introduced Scrum for complex project delivery"
        ]
      },
      {
        id: "grafix",
        period: "2004 — 2017",
        kind: "work",
        role: "Service Manager",
        org: "Grafix Digital · Colombia and Ecuador",
        summary:
          "13 years building the service unit of the region's leading digital printing channel.",
        achievements: [
          "Grew service-unit revenue by 269% (2010–2016)",
          "Implemented 400+ complex projects",
          "HP Indigo best service channel in Latin America (2015 and 2016)",
          "Printed 20+ million ballots across 3 national elections"
        ]
      },
      {
        id: "upb",
        period: "2001",
        kind: "education",
        role: "Electronic Engineering — Universidad Pontificia Bolivariana, Medellín"
      }
    ],
    counters: [
      { value: 20, suffix: "+", label: "years in operations" },
      { value: 300, label: "people led" },
      { value: 400, suffix: "+", label: "complex projects" },
      { value: 34, label: "countries reached" }
    ]
  },

  services: {
    eyebrow: "services",
    title: "Three ways to work with me.",
    lead: "All of them start with a diagnosis. None of them end in a PDF of good intentions.",
    items: [
      {
        id: "diagnostico",
        name: "Operations + AI Diagnostic",
        duration: "1–2 weeks",
        description:
          "I get to know your operation end to end and hand you a clear map of where money is leaking — and how to recover it with automation and AI.",
        bullets: [
          "Discovery session and process mapping",
          "Analysis of your current stack",
          "Top-3 automation/AI opportunities with estimated ROI",
          "Prioritized, actionable roadmap"
        ],
        cta: "Let's talk diagnostics",
        whatsappMessage:
          "Hi Germán, I saw your website and I'm interested in an operations + AI diagnostic for my company."
      },
      {
        id: "sprint",
        name: "Implementation Sprint",
        duration: "4–8 weeks",
        description:
          "I build the solution: n8n automations, dashboards, AI agents and integrations with your CRM, WhatsApp and email. Your team stays inside the process, not outside it.",
        bullets: [
          "Automations and integrations in production",
          "Tailored dashboards and AI agents",
          "Training and documentation",
          "30 days of support included"
        ],
        cta: "Let's talk sprints",
        whatsappMessage:
          "Hi Germán, I saw your website and I'm interested in an implementation sprint."
      },
      {
        id: "advisory",
        name: "Fractional Advisory",
        duration: "monthly",
        description:
          "A fractional operations director: senior reading of the business without the payroll of a full-time C-level.",
        bullets: [
          "Quarterly operations and technology roadmap",
          "Technology decisions with business judgment",
          "Mentoring for your team",
          "Async availability"
        ],
        cta: "Let's talk advisory",
        whatsappMessage:
          "Hi Germán, I saw your website and I'm interested in fractional advisory."
      }
    ],
    processTitle: "The process",
    process: [
      {
        name: "Diagnostic",
        description:
          "I understand your operation, find the levers and prioritize by ROI."
      },
      {
        name: "Sprint",
        description:
          "I build the solution in weeks, with your team inside the process."
      },
      {
        name: "Follow-through",
        description:
          "I train, document and stay close so what was built actually gets used."
      }
    ]
  },

  stack: {
    eyebrow: "stack",
    title: "What I build with.",
    lead: "Tools I use daily on real projects. Each one comes with the concrete case where I've used it.",
    groups: [
      {
        id: "models",
        name: "Models and agents",
        icon: "bot",
        items: [
          {
            name: "Claude · Claude Code · Cowork",
            use: "My main building tool: I built the POS and this very site with Claude Code."
          },
          {
            name: "Gemini · Gemini CLI",
            use: "Long-document analysis and multimodal workflows."
          },
          {
            name: "ChatGPT · Codex",
            use: "Second opinion on architecture and code; fast prototypes."
          },
          {
            name: "Antigravity",
            use: "Agentic workflows where several agents work the same project."
          },
          {
            name: "Prompt engineering and agent design",
            use: "Prompts, evals and agents that survive the real world, not just the demo."
          }
        ]
      },
      {
        id: "automation",
        name: "Automation and integrations",
        icon: "workflow",
        items: [
          {
            name: "n8n",
            use: "Orchestrated the CRM + WhatsApp + reporting pipeline for a law firm."
          },
          {
            name: "Google Workspace APIs",
            use: "Sheets as the POS backend: clients, tasks and invoices."
          },
          {
            name: "WhatsApp Business",
            use: "Sales follow-up cross-referenced with the CRM, in live operation."
          },
          {
            name: "Playwright",
            use: "Scraping court portals and automating document generation."
          },
          {
            name: "MCP servers",
            use: "I connect AI agents to internal data and tools."
          }
        ]
      },
      {
        id: "dev",
        name: "Development",
        icon: "code",
        items: [
          {
            name: "TypeScript · React · Next.js",
            use: "The POS, DescubremeGSD and this site are built with them."
          },
          {
            name: "Python",
            use: "SoccerIA (ELO + Monte Carlo) and the AVH proposal generator."
          },
          {
            name: "Node.js",
            use: "APIs, integrations and background automations."
          },
          {
            name: "Supabase",
            use: "Migrated sports medical records from Google Drive to Supabase."
          },
          {
            name: "Vercel",
            use: "Deployment and operation of all my web projects."
          },
          {
            name: "Git · GitHub",
            use: "Everything versioned, everything through PRs — even working solo."
          }
        ]
      },
      {
        id: "data",
        name: "Data and operations",
        icon: "chart",
        items: [
          {
            name: "Advanced Excel",
            use: "20 years of P&L, forecasting and operational analysis."
          },
          {
            name: "Google Sheets as backend",
            use: "Source of truth for the POS and several client projects."
          },
          {
            name: "Looker Studio",
            use: "Executive reporting wired to the daily operation."
          },
          {
            name: "KPIs and dashboards",
            use: "MTTR, CSAT, collections: what isn't measured doesn't improve."
          }
        ]
      }
    ]
  },

  projects: {
    eyebrow: "projects",
    title: "What I've built.",
    lead: "Every project starts from a concrete pain — and ends in production, not in a slide deck.",
    resultLabel: "Result",
    filters: [
      { id: "all", label: "All" },
      { id: "product", label: "Product" },
      { id: "automation", label: "Automation" },
      { id: "ai", label: "Applied AI" },
      { id: "data", label: "Data" }
    ],
    items: [
      {
        id: "pos",
        name: "POS — Personal Operating System",
        categories: ["product"],
        problem:
          "Managing clients, ideas, projects, tasks, invoices and documents without juggling ten different tools.",
        stack: ["TypeScript", "React", "Vite", "Node", "Google Workspace"],
        result:
          "A complete personal operating system, with Google Workspace as the source of truth.",
        href: siteConfig.posRepo
      },
      {
        id: "socceria",
        name: "SoccerIA",
        categories: ["data", "ai"],
        problem:
          "Predicting the 2026 World Cup with statistical rigor, not hunches.",
        stack: ["Python", "ELO", "Dixon-Coles", "Monte Carlo"],
        result:
          "50,000 simulations per match, a calibrated model blended with market odds; fully automated daily pipeline."
      },
      {
        id: "legal",
        name: "Law firm automation",
        categories: ["automation", "ai"],
        problem:
          "At Rodríguez Arango every lawsuit took hours of manual document assembly, and the CRM didn't talk to WhatsApp.",
        stack: ["Applied AI", "RD Station", "WhatsApp Business", "Google Workspace"],
        result:
          "−75% time per lawsuit, a CRM pipeline cross-referenced with WhatsApp, and automatic executive reporting."
      },
      {
        id: "corre",
        name: "Corre por Salud",
        categories: ["product", "data"],
        problem:
          "Runners' sports medical records scattered across Google Drive.",
        stack: ["Supabase", "TypeScript"],
        result:
          "App + full migration: personal data, HR zones, lab tests and races in a single database."
      },
      {
        id: "avh",
        name: "AVH proposal generator",
        categories: ["automation"],
        problem: "Every business proposal was written from scratch.",
        stack: ["Python"],
        result: "Automatic generation of ready-to-send business proposals."
      },
      {
        id: "descubreme",
        name: "DescubremeGSD + Kuder",
        categories: ["product"],
        problem:
          "Applying and grading self-knowledge and career assessments by hand.",
        stack: ["TypeScript"],
        result:
          "Assessment platform (Kuder) for education and research."
      },
      {
        id: "printhub",
        name: "PrintHub PTY",
        categories: ["product"],
        problem:
          "Running a printing business with zero visibility from the counter.",
        stack: ["iOS", "Swift"],
        result: "iOS app to manage the printing business."
      },
      {
        id: "pipelines",
        name: "Scraping and document pipelines",
        categories: ["automation", "data"],
        problem: "Operational data trapped in web portals and PDFs.",
        stack: ["Playwright", "Node.js", "Applied AI"],
        result:
          "Automatic extraction, structuring and document generation."
      }
    ],
    more: {
      text: "Want to see more? It's all on GitHub",
      label: "github.com/germanvelezh"
    }
  },

  results: {
    eyebrow: "results",
    title: "Results, not promises.",
    lead: "Every figure has a name, a company and a context. Case before opinion.",
    items: [
      {
        prefix: "−",
        value: 75,
        suffix: "%",
        label: "time per court filing",
        context: "Court-process automation · law firm, 2024–2025"
      },
      {
        prefix: "+",
        value: 35,
        suffix: "%",
        label: "collections",
        context: "AI applied to collections in the same legal operation"
      },
      {
        prefix: "−",
        value: 38,
        suffix: "%",
        label: "incident MTTR",
        context: "New service model · Fiserv LATAM North, 2021–2024"
      },
      {
        prefix: ">",
        value: 98,
        suffix: "%",
        label: "sustained CSAT",
        context: "Payments clients in Colombia, Mexico, Panama and CAC"
      },
      {
        prefix: "+",
        value: 269,
        suffix: "%",
        label: "service revenue",
        context: "Grafix Digital service unit · 2010–2016"
      }
    ]
  },

  athlete: {
    eyebrow: "discipline",
    title: "Systems beat motivation.",
    running: {
      title: "Running",
      body: "I run long distance. Not for the medals: because endurance training and operations work the same way. A plan you stick to even when it rains, metrics you review every week, and small but constant adjustments. That's how I train — and how I work.",
      statsLabel: "Training rhythm",
      stravaCta: "View on Strava"
    },
    learning: {
      title: "Continuous learning",
      body: "From CS50 at Harvard to building AI agents in production: I study every day, with method. I don't collect certificates; I collect capabilities I end up using on real projects.",
      items: [
        { name: "CS50x", detail: "Computer Science · Harvard" },
        { name: "CS50 AI", detail: "Artificial Intelligence with Python · Harvard" },
        { name: "CS50P", detail: "Python Programming · Harvard" },
        {
          name: "AI agents and vibe coding",
          detail: "Continuous training, applied on every project"
        }
      ],
      quote: "Curiosity isn't a hobby: it's a method."
    }
  },

  contact: {
    eyebrow: "contact",
    title: "Let's talk about your operation.",
    body: "Tell me what hurts: a slow process, numbers that don't add up, a team drowning in repetitive work. If I can help, I'll tell you how — and if I can't, I'll tell you that too.",
    whatsappLabel: "Let's talk on WhatsApp",
    whatsappMessage:
      "Hi Germán, I saw your website and I'd like to talk about my business.",
    calendlyLabel: "Book a meeting",
    emailLabel: "Email"
  },

  footer: {
    made: "Designed and built by me — like everything I recommend.",
    navLabel: "Navigation"
  }
};
