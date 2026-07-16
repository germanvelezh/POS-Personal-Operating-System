import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Germán Vélez — Operaciones aumentadas con IA para LATAM";

// Brand OG card generated at build time: navy + engineering grid + terracotta,
// no binary assets involved.
export default async function OpengraphImage({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isEs = locale === "es";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          backgroundColor: "#0A2540",
          backgroundImage:
            "linear-gradient(rgba(248,247,244,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(248,247,244,0.06) 1px, transparent 1px)",
          backgroundSize: "44px 44px"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 32,
              border: "2px solid #D97A4E",
              color: "#F8F7F4",
              fontSize: 26,
              fontWeight: 700
            }}
          >
            GV
          </div>
          <div style={{ display: "flex", color: "rgba(248,247,244,0.65)", fontSize: 26 }}>
            Germán Vélez Hurtado
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 28,
            maxWidth: 980
          }}
        >
          <div
            style={{
              display: "flex",
              color: "#F8F7F4",
              fontSize: 68,
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: -1.5
            }}
          >
            {isEs
              ? "Diagnostico tu negocio, automatizo lo que duele."
              : "I diagnose your business and automate what hurts."}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ display: "flex", width: 52, height: 4, backgroundColor: "#D97A4E" }} />
            <div style={{ display: "flex", color: "#D97A4E", fontSize: 28 }}>
              {isEs
                ? "Operaciones aumentadas con IA para LATAM"
                : "AI-augmented operations for LATAM"}
            </div>
          </div>
        </div>
      </div>
    ),
    size
  );
}
