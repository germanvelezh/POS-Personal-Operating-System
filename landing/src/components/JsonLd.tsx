import { siteConfig } from "@/content/site-config";

// schema.org structured data: Person + ProfessionalService.
// No email/phone here on purpose (bot-scraping protection).
export function JsonLd({ locale }: { locale: string }) {
  const isEs = locale === "es";
  const url = siteConfig.siteUrl;

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${url}/#german`,
        name: "Germán Vélez Hurtado",
        givenName: "Germán",
        familyName: "Vélez Hurtado",
        jobTitle: isEs
          ? "Asesor experto en IA aplicada y builder"
          : "Expert advisor in applied AI and builder",
        description: isEs
          ? "Diagnostica negocios y construye las soluciones: automatizaciones, dashboards, agentes de IA y aplicaciones para empresas medianas en LATAM."
          : "Diagnoses businesses and builds the solutions: automations, dashboards, AI agents and applications for mid-sized companies in LATAM.",
        url,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Bogotá",
          addressCountry: "CO"
        },
        alumniOf: [
          {
            "@type": "CollegeOrUniversity",
            name: "Universidad Pontificia Bolivariana"
          },
          {
            "@type": "CollegeOrUniversity",
            name: "Universidad de los Andes"
          }
        ],
        knowsLanguage: ["es", "en"],
        knowsAbout: [
          "Operations",
          "Applied AI",
          "Automation",
          "Customer Experience",
          "KPIs and dashboards"
        ],
        sameAs: [siteConfig.linkedin, siteConfig.github]
      },
      {
        "@type": "ProfessionalService",
        "@id": `${url}/#service`,
        name: isEs
          ? "Germán Vélez — Operaciones aumentadas con IA"
          : "Germán Vélez — AI-augmented operations",
        description: isEs
          ? "Diagnósticos operativos, sprints de implementación y advisory fraccional para empresas medianas en LATAM."
          : "Operational diagnostics, implementation sprints and fractional advisory for mid-sized companies in LATAM.",
        provider: { "@id": `${url}/#german` },
        areaServed: isEs ? "América Latina" : "Latin America",
        url
      }
    ]
  };

  // Static, developer-authored data only — escaping "<" prevents any
  // theoretical </script> breakout, per the Next.js JSON-LD guidance.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");

  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
  );
}
