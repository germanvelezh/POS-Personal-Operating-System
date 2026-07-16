import { en } from "./en";
import { es } from "./es";
import type { SiteContent } from "./types";

export function getContent(locale: string): SiteContent {
  return locale === "en" ? en : es;
}

export type { SiteContent } from "./types";
