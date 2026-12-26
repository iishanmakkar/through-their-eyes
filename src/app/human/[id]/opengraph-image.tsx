import { ImageResponse } from "next/og";
import { getHumanCondition, humanConditions } from "@/data/human-conditions";
import { SITE_NAME } from "@/lib/site";

export const alt = "Human eye condition simulation preview — Through Their Eyes";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return humanConditions.map((c) => ({ id: c.id }));
}

const catLabel: Record<string, string> = {
  refractive: "Refractive Error",
  color: "Color Blindness",
  disease: "Eye Disease",
};

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = getHumanCondition(id);

  if (!c) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            background: "#0b0d0c",
            color: "#faf8f3",
            fontSize: 52,
            fontWeight: 700,
          }}
        >
          {SITE_NAME}
        </div>
      ),
      { ...size }
    );
  }

  const summary =
    c.summary.length > 150 ? `${c.summary.slice(0, 146).replace(/\s+\S*$/, "")}…` : c.summary;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: `radial-gradient(circle at 86% 20%, ${c.accentHex}38 0%, rgba(11,13,12,0) 64%), linear-gradient(135deg, #0b0d0c 0%, #14120f 60%, #0d1210 100%)`,
          color: "#faf8f3",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <svg width="50" height="50" viewBox="0 0 64 64" fill="none">
              <circle cx="32" cy="32" r="29" fill="#171410" stroke="#fbbf24" strokeWidth="2.6" />
              <path
                d="M11 32C16.5 23 24 19 32 19C40 19 47.5 23 53 32C47.5 41 40 45 32 45C24 45 16.5 41 11 32Z"
                fill="#0b0d0e"
                stroke="#fde68a"
                strokeWidth="2.2"
              />
              <circle cx="32" cy="32" r="10.5" fill={c.accentHex} />
              <ellipse cx="32" cy="32" rx="3.8" ry="5.6" fill="#09090b" />
              <circle cx="29.6" cy="28.6" r="2" fill="#ffffff" />
            </svg>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 24, fontWeight: 700 }}>{SITE_NAME}</span>
              <span style={{ fontSize: 12, letterSpacing: "0.22em", color: "rgba(253,230,138,0.82)" }}>
                HUMAN EYE CONDITION SIMULATOR
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              padding: "8px 18px",
              borderRadius: 999,
              backgroundColor: c.accentHex,
              color: "#09090b",
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
            }}
          >
            {catLabel[c.category] ?? c.category}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 1020 }}>
          <div style={{ fontSize: 18, color: "#fde68a", letterSpacing: "0.18em", marginBottom: 10 }}>
            HOW IT AFFECTS SIGHT
          </div>
          <div style={{ fontSize: c.name.length > 20 ? 58 : 72, fontWeight: 700, lineHeight: 1.05, letterSpacing: "-0.03em" }}>
            {c.name}
          </div>
          <div style={{ fontSize: 25, fontStyle: "italic", color: "rgba(214,211,209,0.85)", marginTop: 8 }}>
            {c.medicalTerm}
          </div>
          <div style={{ fontSize: 23, lineHeight: 1.4, color: "rgba(231,229,228,0.88)", marginTop: 20 }}>
            {summary}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.14)",
            paddingTop: 20,
          }}
        >
          <div style={{ display: "flex", fontSize: 16, color: "rgba(214,211,209,0.8)" }}>
            Educational approximation · not a medical diagnosis · 100% on-device
          </div>
          <div style={{ display: "flex", fontSize: 16, color: "#fde68a", fontWeight: 600 }}>
            through-their-eyes-lime.vercel.app
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
