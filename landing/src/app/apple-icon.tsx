import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0A2540"
        }}
      >
        <div style={{ display: "flex", color: "#F8F7F4", fontSize: 78, fontWeight: 700 }}>
          GV
        </div>
        <div
          style={{
            display: "flex",
            width: 62,
            height: 8,
            marginTop: 6,
            borderRadius: 4,
            backgroundColor: "#D97A4E"
          }}
        />
      </div>
    ),
    size
  );
}
