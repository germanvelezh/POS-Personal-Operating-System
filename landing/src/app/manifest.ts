import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Germán Vélez — Operaciones aumentadas con IA para LATAM",
    short_name: "Germán Vélez",
    description:
      "Diagnóstico operativo, automatización e IA aplicada para empresas medianas en LATAM.",
    start_url: "/",
    display: "browser",
    background_color: "#F8F7F4",
    theme_color: "#0A2540",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }]
  };
}
