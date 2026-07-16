import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["es", "en"],
  defaultLocale: "es",
  // Spanish lives at "/", English at "/en".
  localePrefix: "as-needed",
  // Never auto-redirect by Accept-Language: "/" is Spanish for everyone
  // (brand decision). The ES/EN toggle still persists via the locale cookie.
  localeDetection: false
});

export type Locale = (typeof routing.locales)[number];
