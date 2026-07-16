import type { SiteContent } from "./types";
import { siteConfig } from "./site-config";

export const es: SiteContent = {
  site: {
    name: "Germán Vélez",
    tagline: "Operaciones aumentadas con IA para LATAM"
  },

  hero: {
    tagline: "Operaciones aumentadas con IA para LATAM",
    headline: "Diagnostico tu negocio, automatizo lo que *duele.*",
    sub: "Más de 20 años liderando operaciones en multinacionales de tecnología y pagos en América Latina. Hoy diagnostico empresas medianas y construyo yo mismo las soluciones: automatizaciones, dashboards, agentes de IA y aplicaciones que funcionan en tu realidad operativa — no en un demo.",
    ctaPrimary: "Hablemos por WhatsApp",
    ctaSecondary: "Ver mi trabajo",
    whatsappMessage:
      "Hola Germán, vi tu página y quiero hablar sobre mi negocio.",
    terminal: [
      "automatizando reportes judiciales…",
      "entrenando un agente de cobranza…",
      "reduciendo MTTR 38%…",
      "migrando historias clínicas a Supabase…",
      "simulando el Mundial 50.000 veces…",
      "construyendo dashboards que sí se usan…"
    ]
  },

  story: {
    eyebrow: "historia",
    title: "De operar negocios a construirles las soluciones.",
    manifesto:
      "Llevo 20 años viendo el mismo patrón: empresas con potencial real, paralizadas por operaciones que no escalan. La IA, las automatizaciones y las metodologías existen. *El problema no es la tecnología. El problema es la traducción.* Yo trabajo en esa traducción. No vendo magia. No vendo demos. Vendo resultados ejecutables.",
    bio: [
      "Ingeniero Electrónico (Universidad Pontificia Bolivariana, Medellín) y Executive MBA (Universidad de los Andes, Bogotá). Más de 20 años liderando operaciones, servicio técnico y customer experience para multinacionales de tecnología y medios de pago en América Latina.",
      "Hoy soy builder y asesor experto en IA aplicada: diagnostico negocios y construyo yo mismo las soluciones — automatizaciones, dashboards, agentes de IA y aplicaciones completas — para empresas en LATAM."
    ],
    photoAlt: "Germán Vélez Hurtado, retrato",
    photoCaption: "Bogotá, Colombia",
    trajectoryLabel: "Trayectoria",
    timelineHint: "Toca cada etapa para ver los logros",
    timeline: [
      {
        id: "builder",
        period: "2025 — hoy",
        kind: "current",
        role: "Builder y asesor experto en IA aplicada",
        org: "Práctica independiente · Bogotá",
        badge: "Hoy",
        summary:
          "Diseño y construyo soluciones de operaciones aumentadas con IA para empresas en LATAM: diagnósticos operativos, sprints de implementación y advisory fraccional. Construyo yo mismo lo que recomiendo.",
        achievements: [
          "Portafolio de builder: POS, SoccerIA, automatización integral de una firma legal, Corre por Salud, generador de propuestas AVH, DescubremeGSD y Kuder, PrintHub PTY, pipelines con Playwright",
          "Dominio del ecosistema completo de IA: Claude y Claude Code, Gemini, ChatGPT y Codex",
          "Producto real en producción — no demos"
        ]
      },
      {
        id: "catalina",
        period: "2024 — 2025",
        kind: "work",
        role: "Director de Operaciones",
        org: "Catalina Rodríguez Asesoría Legal · Bogotá",
        summary:
          "Transformación operativa de una firma legal: automatización, IA aplicada y gestión por indicadores.",
        achievements: [
          "Automatizó la creación de procesos judiciales: −75% de tiempo por demanda",
          "Implementó IA en cobranza, atención al cliente y revisión de contratos",
          "+35% de recaudo y +15% de rentabilidad por proceso",
          "Creó KPIs y P&L por cliente"
        ]
      },
      {
        id: "fiserv",
        period: "2021 — 2024",
        kind: "work",
        role: "Manager Client Services · Payments LATAM North",
        org: "Fiserv · Colombia, México, Panamá y CAC",
        summary:
          "Nuevo modelo de atención para clientes de medios de pago en la región.",
        achievements: [
          "MTTR −25% en casos y −38% en incidentes; CSAT sostenido >98%",
          "Go-lives de Banco W, Serfinanza, Spin by Oxxo, Fondeadora, Bineo y Totalplay, entre otros",
          "Reconocimientos Living Proof L3 y L4"
        ]
      },
      {
        id: "xerox",
        period: "2018 — 2020",
        kind: "work",
        role: "Customer Service Operations Manager",
        org: "Xerox · Colombia + región XDG (34 países)",
        summary:
          "Operación de servicio en Colombia y rediseño del modelo de canales para 34 países y 50 canales.",
        achievements: [
          "Pasó de modelo monocanal a 2 mayoristas + 11 VARs en menos de un año",
          "Rediseñó la acreditación de canales de servicio para toda Latinoamérica"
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
        summary: "300 personas a cargo, distribuidas en 4 gerencias.",
        achievements: [
          "Redujo el gasto de partes en 50% en 5 meses",
          "Introdujo Scrum en la gestión de proyectos complejos"
        ]
      },
      {
        id: "grafix",
        period: "2004 — 2017",
        kind: "work",
        role: "Service Manager",
        org: "Grafix Digital · Colombia y Ecuador",
        summary:
          "13 años construyendo la unidad de servicio del principal canal de impresión digital de la región.",
        achievements: [
          "Crecimiento de ventas de la unidad de servicio del 269% (2010–2016)",
          "Más de 400 proyectos complejos implementados",
          "Premio al mejor canal de servicio de HP Indigo en Latinoamérica (2015 y 2016)",
          "Más de 20 millones de tarjetones impresos en 3 procesos electorales"
        ]
      },
      {
        id: "upb",
        period: "2001",
        kind: "education",
        role: "Ingeniería Electrónica — Universidad Pontificia Bolivariana, Medellín"
      }
    ],
    counters: [
      { value: 20, suffix: "+", label: "años de operaciones" },
      { value: 300, label: "personas lideradas" },
      { value: 400, suffix: "+", label: "proyectos complejos" },
      { value: 34, label: "países alcanzados" }
    ]
  },

  services: {
    eyebrow: "servicios",
    title: "Tres formas de trabajar conmigo.",
    lead: "Todas empiezan por el diagnóstico. Ninguna termina en un PDF de buenas intenciones.",
    items: [
      {
        id: "diagnostico",
        name: "Diagnóstico Operativo + IA",
        duration: "1–2 semanas",
        description:
          "Entiendo tu operación de punta a punta y te entrego un mapa claro de dónde está el dinero que se pierde — y cómo recuperarlo con automatización e IA.",
        bullets: [
          "Sesión de descubrimiento y mapeo de procesos",
          "Análisis de tu stack actual",
          "Top-3 oportunidades de automatización/IA con ROI estimado",
          "Roadmap priorizado y accionable"
        ],
        cta: "Hablemos del diagnóstico",
        whatsappMessage:
          "Hola Germán, vi tu página y me interesa un diagnóstico operativo con IA para mi empresa."
      },
      {
        id: "sprint",
        name: "Sprint de Implementación",
        duration: "4–8 semanas",
        description:
          "Construyo la solución: automatizaciones con n8n, dashboards, agentes de IA e integraciones con tu CRM, WhatsApp y email. Tu equipo queda dentro del proceso, no fuera.",
        bullets: [
          "Automatizaciones e integraciones en producción",
          "Dashboards y agentes de IA a la medida",
          "Capacitación y documentación",
          "30 días de soporte incluidos"
        ],
        cta: "Hablemos del sprint",
        whatsappMessage:
          "Hola Germán, vi tu página y me interesa un sprint de implementación."
      },
      {
        id: "advisory",
        name: "Advisory Fraccional",
        duration: "mensual",
        description:
          "Un director de operaciones fraccional: la lectura senior del negocio sin la nómina de un C-level de tiempo completo.",
        bullets: [
          "Roadmap trimestral de operaciones y tecnología",
          "Decisiones de tecnología con criterio de negocio",
          "Mentoría a tu equipo",
          "Disponibilidad asíncrona"
        ],
        cta: "Hablemos de advisory",
        whatsappMessage:
          "Hola Germán, vi tu página y me interesa el advisory fraccional."
      }
    ],
    processTitle: "El proceso",
    process: [
      {
        name: "Diagnóstico",
        description:
          "Entiendo tu operación, encuentro las palancas y priorizo por ROI."
      },
      {
        name: "Sprint",
        description:
          "Construyo la solución en semanas, con tu equipo dentro del proceso."
      },
      {
        name: "Acompañamiento",
        description:
          "Capacito, documento y me quedo cerca para que lo construido se use."
      }
    ]
  },

  stack: {
    eyebrow: "stack",
    title: "Con qué construyo.",
    lead: "Herramientas que uso a diario en proyectos reales. Cada una trae el caso concreto en el que la he usado.",
    groups: [
      {
        id: "models",
        name: "Modelos y agentes",
        icon: "bot",
        items: [
          {
            name: "Claude · Claude Code · Cowork",
            use: "Mi herramienta principal de construcción: con Claude Code construí el POS y esta misma página."
          },
          {
            name: "Gemini · Gemini CLI",
            use: "Análisis de documentos extensos y flujos multimodales."
          },
          {
            name: "ChatGPT · Codex",
            use: "Segunda opinión de arquitectura y código; prototipos rápidos."
          },
          {
            name: "Antigravity",
            use: "Flujos agénticos donde varios agentes trabajan el mismo proyecto."
          },
          {
            name: "Prompt engineering y diseño de agentes",
            use: "Prompts, evals y agentes que sobreviven al mundo real, no solo al demo."
          }
        ]
      },
      {
        id: "automation",
        name: "Automatización e integraciones",
        icon: "workflow",
        items: [
          {
            name: "n8n",
            use: "Orquesté el pipeline CRM + WhatsApp + reportería de una firma legal."
          },
          {
            name: "Google Workspace APIs",
            use: "Sheets como backend del POS: clientes, tareas y facturas."
          },
          {
            name: "WhatsApp Business",
            use: "Seguimiento comercial cruzado con el CRM, en operación real."
          },
          {
            name: "Playwright",
            use: "Scraping de portales judiciales y automatización de documentos."
          },
          {
            name: "MCP servers",
            use: "Conecto agentes de IA a datos y herramientas internas."
          }
        ]
      },
      {
        id: "dev",
        name: "Desarrollo",
        icon: "code",
        items: [
          {
            name: "TypeScript · React · Next.js",
            use: "El POS, DescubremeGSD y este sitio están construidos así."
          },
          {
            name: "Python",
            use: "SoccerIA (ELO + Monte Carlo) y el generador de propuestas AVH."
          },
          {
            name: "Node.js",
            use: "APIs, integraciones y automatizaciones de fondo."
          },
          {
            name: "Supabase",
            use: "Migré historias clínicas deportivas de Google Drive a Supabase."
          },
          {
            name: "Vercel",
            use: "Deploy y operación de todos mis proyectos web."
          },
          {
            name: "Git · GitHub",
            use: "Todo versionado y con PRs — incluso trabajando solo."
          }
        ]
      },
      {
        id: "data",
        name: "Datos y operación",
        icon: "chart",
        items: [
          {
            name: "Excel avanzado",
            use: "20 años de P&L, forecasting y análisis operativo."
          },
          {
            name: "Google Sheets como backend",
            use: "Fuente de verdad del POS y de varios proyectos de clientes."
          },
          {
            name: "Looker Studio",
            use: "Reportería ejecutiva conectada a la operación diaria."
          },
          {
            name: "KPIs y dashboards",
            use: "MTTR, CSAT, recaudo: lo que no se mide, no mejora."
          }
        ]
      }
    ]
  },

  projects: {
    eyebrow: "proyectos",
    title: "Lo que he construido.",
    lead: "Cada proyecto nace de un dolor concreto — y termina en producción, no en una presentación.",
    resultLabel: "Resultado",
    filters: [
      { id: "all", label: "Todos" },
      { id: "product", label: "Producto" },
      { id: "automation", label: "Automatización" },
      { id: "ai", label: "IA aplicada" },
      { id: "data", label: "Data" }
    ],
    items: [
      {
        id: "pos",
        name: "POS — Personal Operating System",
        categories: ["product"],
        problem:
          "Gestionar clientes, ideas, proyectos, tareas, facturas y documentos sin depender de diez herramientas distintas.",
        stack: ["TypeScript", "React", "Vite", "Node", "Google Workspace"],
        result:
          "Un sistema operativo personal completo, con Google Workspace como fuente de verdad.",
        href: siteConfig.posRepo
      },
      {
        id: "socceria",
        name: "SoccerIA",
        categories: ["data", "ai"],
        problem:
          "Predecir el Mundial 2026 con rigor estadístico, no con corazonadas.",
        stack: ["Python", "ELO", "Dixon-Coles", "Monte Carlo"],
        result:
          "50.000 simulaciones por partido, modelo calibrado y mezclado con cuotas de mercado; pipeline diario automatizado."
      },
      {
        id: "legal",
        name: "Automatización de firma legal",
        categories: ["automation", "ai"],
        problem:
          "En Rodríguez Arango cada demanda exigía horas de armado manual de documentos y el CRM no conversaba con WhatsApp.",
        stack: ["IA aplicada", "RD Station", "WhatsApp Business", "Google Workspace"],
        result:
          "−75% de tiempo por demanda, pipeline de CRM cruzado con WhatsApp y reportería ejecutiva automática."
      },
      {
        id: "corre",
        name: "Corre por Salud",
        categories: ["product", "data"],
        problem:
          "Historias clínicas deportivas de corredores dispersas en Google Drive.",
        stack: ["Supabase", "TypeScript"],
        result:
          "App + migración completa: datos personales, zonas de FC, paraclínicos y competencias en una sola base."
      },
      {
        id: "avh",
        name: "Generador de propuestas AVH",
        categories: ["automation"],
        problem: "Cada propuesta comercial se escribía desde cero.",
        stack: ["Python"],
        result:
          "Generación automática de propuestas comerciales listas para enviar."
      },
      {
        id: "descubreme",
        name: "DescubremeGSD + Kuder",
        categories: ["product"],
        problem:
          "Aplicar y calificar pruebas de autoconocimiento y orientación vocacional a mano.",
        stack: ["TypeScript"],
        result:
          "Plataforma de assessments (Kuder) para educación e investigación."
      },
      {
        id: "printhub",
        name: "PrintHub PTY",
        categories: ["product"],
        problem:
          "Operar un negocio de impresión sin visibilidad desde el mostrador.",
        stack: ["iOS", "Swift"],
        result: "App iOS para gestionar el negocio de impresión."
      },
      {
        id: "pipelines",
        name: "Pipelines de scraping y documentos",
        categories: ["automation", "data"],
        problem: "Datos operativos atrapados en portales web y PDFs.",
        stack: ["Playwright", "Node.js", "IA aplicada"],
        result:
          "Extracción, estructuración y generación automática de documentos."
      }
    ],
    more: {
      text: "¿Quieres ver más? Está todo en GitHub",
      label: "github.com/germanvelezh"
    }
  },

  results: {
    eyebrow: "resultados",
    title: "Resultados, no promesas.",
    lead: "Cada cifra tiene nombre, empresa y contexto. Caso antes que opinión.",
    items: [
      {
        prefix: "−",
        value: 75,
        suffix: "%",
        label: "tiempo por documento de demanda",
        context: "Automatización de procesos judiciales · firma legal, 2024–2025"
      },
      {
        prefix: "+",
        value: 35,
        suffix: "%",
        label: "recaudo",
        context: "IA aplicada a cobranza en la misma operación legal"
      },
      {
        prefix: "−",
        value: 38,
        suffix: "%",
        label: "MTTR en incidentes",
        context: "Nuevo modelo de atención · Fiserv LATAM Norte, 2021–2024"
      },
      {
        prefix: ">",
        value: 98,
        suffix: "%",
        label: "CSAT sostenido",
        context: "Clientes de pagos en Colombia, México, Panamá y CAC"
      },
      {
        prefix: "+",
        value: 269,
        suffix: "%",
        label: "ventas de servicio",
        context: "Unidad de servicio de Grafix Digital · 2010–2016"
      }
    ]
  },

  athlete: {
    eyebrow: "disciplina",
    title: "Los sistemas le ganan a la motivación.",
    running: {
      title: "Running",
      body: "Corro fondo. No por las medallas: porque el entrenamiento de largo aliento y las operaciones funcionan igual. Un plan que se cumple aunque llueva, métricas que se revisan cada semana y ajustes pequeños pero constantes. Así entreno — y así trabajo.",
      statsLabel: "Ritmo de entrenamiento",
      stravaCta: "Ver en Strava"
    },
    learning: {
      title: "Aprendizaje continuo",
      body: "De CS50 en Harvard a construir agentes de IA en producción: estudio todos los días, con método. No colecciono certificados; colecciono capacidades que termino usando en proyectos reales.",
      items: [
        { name: "CS50x", detail: "Computer Science · Harvard" },
        { name: "CS50 AI", detail: "Inteligencia Artificial con Python · Harvard" },
        { name: "CS50P", detail: "Programación en Python · Harvard" },
        {
          name: "Agentes de IA y vibe coding",
          detail: "Formación continua, aplicada en cada proyecto"
        }
      ],
      quote: "La curiosidad no es un hobby: es un método."
    }
  },

  contact: {
    eyebrow: "contacto",
    title: "Hablemos de tu operación.",
    body: "Cuéntame qué te duele: un proceso lento, datos que no cuadran, un equipo ahogado en tareas repetitivas. Si te puedo ayudar, te digo cómo — y si no, también te lo digo.",
    whatsappLabel: "Hablemos por WhatsApp",
    whatsappMessage:
      "Hola Germán, vi tu página y quiero hablar sobre mi negocio.",
    calendlyLabel: "Agendar reunión",
    emailLabel: "Email"
  },

  footer: {
    made: "Diseñada y construida por mí — como todo lo que recomiendo.",
    navLabel: "Navegación"
  }
};
