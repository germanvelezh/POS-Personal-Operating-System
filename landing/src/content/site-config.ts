// Central site configuration: URLs, social profiles and the placeholders
// that must be replaced before launch (see README → "Placeholders").

export const siteConfig = {
  // Canonical public URL (SEO, Open Graph, sitemap). Set NEXT_PUBLIC_SITE_URL in prod.
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),

  name: "Germán Vélez Hurtado",
  shortName: "Germán Vélez",

  // TODO(german): replace with your real scheduling link (e.g. https://calendly.com/germanvelezh/30min).
  // While it still contains the placeholder, the "Agendar reunión" button stays hidden.
  calendlyUrl: "CALENDLY_URL",

  // TODO(german): replace both values with your Strava embed data.
  // Get them at https://www.strava.com → your profile → "Share your profile" → embed snippet:
  //   <iframe src="https://www.strava.com/athletes/{ATHLETE_ID}/activity-summary/{EMBED_TOKEN}" ...>
  // While placeholders remain, the section shows the static stats from
  // src/content/strava-fallback.json instead of the live widget.
  strava: {
    athleteId: "STRAVA_ATHLETE_ID",
    embedToken: "STRAVA_EMBED_TOKEN"
  },

  // Public destination after a successful /os login (env POS_APP_URL wins at runtime).
  posAppUrl: "https://pos-personal-operating-system-serve.vercel.app",

  // Contact data is split so crawlers never see it assembled in the HTML.
  whatsappParts: ["57", "310", "322", "4309"],
  emailParts: ["germanvelezh", "gmail.com"],

  linkedin: "https://www.linkedin.com/in/germanvelezh",
  github: "https://github.com/germanvelezh",
  posRepo: "https://github.com/germanvelezh/POS-Personal-Operating-System"
};

export const isCalendlyConfigured =
  !siteConfig.calendlyUrl.includes("CALENDLY_URL");

export const isStravaConfigured =
  !siteConfig.strava.athleteId.includes("STRAVA_ATHLETE_ID") &&
  !siteConfig.strava.embedToken.includes("STRAVA_EMBED_TOKEN");

export const stravaEmbedUrl = `https://www.strava.com/athletes/${siteConfig.strava.athleteId}/activity-summary/${siteConfig.strava.embedToken}`;

export const stravaProfileUrl = `https://www.strava.com/athletes/${siteConfig.strava.athleteId}`;
