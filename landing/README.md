# Germán Vélez — Sitio personal y de práctica

Landing one-page bilingüe (ES/EN) para la práctica de **operaciones aumentadas con IA para LATAM**: hoja de presentación profesional, portafolio de builder y puerta de entrada privada al POS.

## Stack

- **Next.js 15** (App Router, TypeScript) + **Tailwind CSS 4**
- **motion** (Framer Motion) para animaciones — respeta `prefers-reduced-motion`
- **next-intl** — i18n ES (default, `/`) / EN (`/en`), preferencia persistente vía cookie
- **Auth.js (NextAuth v5)** con Google — acceso privado al POS en `/os`
- Fuentes vía `next/font`: Fraunces (display), Inter (cuerpo), JetBrains Mono (detalle técnico)
- Iconos: Lucide

## Setup local

```bash
npm install
cp .env.example .env.local   # completa las variables (ver tabla)
npm run dev                  # http://localhost:3000
```

> La landing funciona sin variables de entorno. Solo `/os` (login con Google) necesita las credenciales OAuth.

### Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Dev server con Turbopack |
| `npm run build` | Build de producción |
| `npm run start` | Sirve el build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |

## Variables de entorno

| Variable | Obligatoria | Descripción |
|---|---|---|
| `GOOGLE_CLIENT_ID` | Para `/os` | OAuth client de Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | Para `/os` | Secret del OAuth client |
| `NEXTAUTH_SECRET` | Para `/os` en prod | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Local sí; en Vercel opcional | URL base de la app |
| `ALLOWED_GOOGLE_EMAIL` | Recomendada | Único correo con acceso al POS (default: `germanvelezh@gmail.com`) |
| `POS_APP_URL` | Recomendada | Destino tras login (default: producción del POS) |
| `NEXT_PUBLIC_SITE_URL` | En prod | Dominio canónico para SEO/OG/sitemap |

### Google OAuth (una sola vez)

1. [console.cloud.google.com/apis/credentials](https://console.cloud.google.com/apis/credentials) → **Create credentials → OAuth client ID → Web application**.
2. Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://TU-DOMINIO/api/auth/callback/google`
3. Copia client ID y secret a las variables.

El flujo de `/os`: sesión válida con `ALLOWED_GOOGLE_EMAIL` → redirect a `POS_APP_URL`; cualquier otra cuenta → `/os/denied` (página de acceso restringido, sin sesión creada).

## Placeholders pendientes de reemplazar

| Placeholder | Dónde | Cómo |
|---|---|---|
| **Foto profesional** | `public/german-photo.jpg` | Reemplaza el archivo (ideal ≥1080×1350, vertical 4:5). El tratamiento B/N + tinte navy se aplica por CSS automáticamente, sube la foto a color normal. |
| **Strava** | `src/content/site-config.ts` → `strava.athleteId` y `strava.embedToken` | En strava.com → tu perfil → *Share your profile* → copia del snippet embed: `https://www.strava.com/athletes/{ATHLETE_ID}/activity-summary/{EMBED_TOKEN}`. Mientras no estén, se muestran las stats estáticas de `src/content/strava-fallback.json` (edítalas a tu gusto). |
| **Calendly** | `src/content/site-config.ts` → `calendlyUrl` | Pega tu link real. Mientras sea placeholder, el botón "Agendar reunión" no se renderiza. |
| **Dominio** | Vercel + `NEXT_PUBLIC_SITE_URL` | Al conectar dominio custom, actualiza la variable y el redirect URI de Google. |

## Editar contenido (sin tocar componentes)

- **Textos estructurados por idioma** (hero, manifiesto, timeline, servicios, stack, proyectos, métricas, contacto): `src/content/es.ts` y `src/content/en.ts`. Ambos implementan la interfaz `SiteContent` (`src/content/types.ts`) — si falta una traducción, el build falla.
- **Chrome de UI** (nav, botones, meta, 404, /os): `messages/es.json` y `messages/en.json`.
- **Config y links**: `src/content/site-config.ts`.
- Convención: en `hero.headline` y `story.manifesto`, el texto entre `*asteriscos*` se renderiza como acento en terracota/itálica.

## Deploy en Vercel

1. Sube el repo a GitHub y en Vercel: **Add New → Project → Import** (framework se detecta solo; no hace falta `vercel.json`).
2. En *Environment Variables* agrega las de la tabla (`NEXTAUTH_URL` puede omitirse en Vercel; `trustHost` ya está activo).
3. Deploy. Verifica `/`, `/en` y `/os`.
4. **Dominio custom**: Project → Settings → Domains → agrega el dominio y sigue las instrucciones DNS. Después:
   - actualiza `NEXT_PUBLIC_SITE_URL=https://tudominio.com`,
   - agrega `https://tudominio.com/api/auth/callback/google` en Google Cloud Console.

> Nota: despliega siempre desde la raíz de este repo (no desde un worktree) para no crear proyectos Vercel duplicados.

## Decisiones de accesibilidad y marca

- Terracota `#D97A4E` no cumple AA sobre hueso en texto pequeño → existe `terracotta-ink` (`#A6512B`) para texto pequeño sobre fondos claros; el terracota puro se reserva para acentos grandes y fondos navy.
- Botón primario: texto navy sobre terracota (5:1). El hover **aclara** (no oscurece) para mantener contraste.
- `prefers-reduced-motion`: las animaciones de transformación se desactivan globalmente (`MotionConfig`), el typewriter y los contadores muestran su estado final.
- Email y teléfono nunca aparecen ensamblados en el HTML servido (se arman client-side).
- **i18n**: `localeDetection: false` — `/` es siempre español (decisión de marca), sin redirects automáticos por `Accept-Language`. El idioma elegido viaja en la URL (`/en`); quien entra por `/` puede cambiar con el toggle.

## Fase 2 (anotado, no incluido a propósito)

- Blog / newsletter / CMS
- Testimonios de clientes (estructura lista para agregarse cuando existan)
- Analytics y CSP estricta
