import { ImageResponse } from "next/og";
import { getSpecies, speciesRegistry } from "@/data/species/registry";
import { SITE_NAME, wavelengthToHex } from "@/lib/site";

export const alt = "Animal vision simulation preview — Through Their Eyes";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export function generateStaticParams() {
  return speciesRegistry.map((s) => ({ id: s.id }));
}

const DINO_IDS = new Set([
  "trex",
  "triceratops",
  "stegosaurus",
  "velociraptor",
  "brachiosaurus",
]);

const categoryLabels: Record<string, string> = {
  mammal: "Mammal",
  bird: "Bird",
  reptile: "Reptile",
  amphibian: "Amphibian",
  fish: "Fish",
  insect: "Insect",
};

const confidenceColor: Record<string, { bg: string; border: string; text: string }> = {
  MEASURED: { bg: "rgba(16,185,129,0.18)", border: "rgba(52,211,153,0.5)", text: "#6ee7b7" },
  ESTIMATED: { bg: "rgba(245,158,11,0.18)", border: "rgba(251,191,36,0.5)", text: "#fcd34d" },
  INFERRED: { bg: "rgba(167,139,250,0.18)", border: "rgba(196,181,253,0.5)", text: "#ddd6fe" },
  UNKNOWN: { bg: "rgba(168,162,158,0.18)", border: "rgba(214,211,209,0.4)", text: "#d6d3d1" },
};

function spectrumPos(nm: number): number {
  const clamped = Math.max(300, Math.min(700, nm));
  return ((clamped - 300) / 400) * 100;
}

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const species = getSpecies(id);

  if (!species) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            background: "linear-gradient(135deg, #0b0d0c 0%, #1c1914 100%)",
            color: "#faf8f3",
            fontFamily: "sans-serif",
          }}
        >
          <div style={{ fontSize: 56, fontWeight: 700 }}>{SITE_NAME}</div>
          <div style={{ fontSize: 28, color: "#fbbf24", marginTop: 12 }}>
            Animal Vision Simulator
          </div>
        </div>
      ),
      { ...size }
    );
  }

  const conf = confidenceColor[species.overallConfidence] ?? confidenceColor.ESTIMATED;
  const cat = categoryLabels[species.category] ?? species.category;
  const summaryText =
    species.summary.length > 145
      ? `${species.summary.slice(0, 142).replace(/\s+\S*$/, "")}…`
      : species.summary;
  const accentHex = wavelengthToHex(
    species.cones[Math.min(1, species.cones.length - 1)]?.peakNm ?? 550
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "54px 64px",
          background:
            "radial-gradient(circle at 86% 18%, rgba(245,158,11,0.22) 0%, rgba(16,185,129,0.08) 36%, rgba(11,13,12,0) 68%), linear-gradient(135deg, #0b0d0c 0%, #14120f 55%, #0d1210 100%)",
          color: "#faf8f3",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top brand bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* Simplified inline brand emblem (no clipPath for maximum Satori compatibility) */}
            <svg width="52" height="52" viewBox="0 0 64 64" fill="none">
              <circle cx="32" cy="32" r="29" fill="#171410" stroke="#fbbf24" strokeWidth="2.6" />
              <path
                d="M11 32C16.5 23 24 19 32 19C40 19 47.5 23 53 32C47.5 41 40 45 32 45C24 45 16.5 41 11 32Z"
                fill="#0b0d0e"
                stroke="#fde68a"
                strokeWidth="2.2"
              />
              <circle cx="32" cy="32" r="10.5" fill="#f59e0b" />
              <circle cx="32" cy="32" r="10.5" fill="none" stroke="#34d399" strokeWidth="2" />
              <ellipse cx="32" cy="32" rx="3.8" ry="5.6" fill="#09090b" />
              <circle cx="29.6" cy="28.6" r="2" fill="#ffffff" />
            </svg>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>
                {SITE_NAME}
              </span>
              <span
                style={{
                  fontSize: 13,
                  letterSpacing: "0.22em",
                  textTransform: "uppercase",
                  color: "rgba(253,230,138,0.82)",
                  marginTop: 2,
                }}
              >
                Animal Vision Simulator
              </span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                display: "flex",
                padding: "7px 16px",
                borderRadius: 999,
                backgroundColor: "#fcd34d",
                color: "#0c0a09",
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
              }}
            >
              {cat}
            </div>
            <div
              style={{
                display: "flex",
                padding: "7px 16px",
                borderRadius: 999,
                backgroundColor: conf.bg,
                border: `1px solid ${conf.border}`,
                color: conf.text,
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: "0.12em",
              }}
            >
              {species.overallConfidence}
            </div>
          </div>
        </div>

        {/* Center hero title */}
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 1020 }}>
          <div
            style={{
              fontSize: 18,
              color: "#fde68a",
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              marginBottom: 10,
              display: "flex",
            }}
          >
            {DINO_IDS.has(species.id) ? "How it saw the world" : "How it sees the world"}
          </div>
          <div
            style={{
              fontSize: species.name.length > 16 ? 62 : 76,
              fontWeight: 700,
              lineHeight: 1.03,
              letterSpacing: "-0.03em",
              color: "#faf8f3",
              display: "flex",
            }}
          >
            {species.name}
          </div>
          <div
            style={{
              fontSize: 26,
              fontStyle: "italic",
              color: "rgba(214,211,209,0.85)",
              marginTop: 8,
              display: "flex",
            }}
          >
            {species.scientificName}
          </div>
          <div
            style={{
              fontSize: 23,
              lineHeight: 1.4,
              color: "rgba(231,229,228,0.88)",
              marginTop: 20,
              maxWidth: 960,
              display: "flex",
            }}
          >
            {summaryText}
          </div>
        </div>

        {/* Bottom stats + spectral peak bar */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
            width: "100%",
          }}
        >
          {/* Photoreceptor spectrum bar */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 13,
                color: "rgba(214,211,209,0.7)",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
              }}
            >
              <span>UV 300 nm</span>
              <span>
                Cone Peaks: {species.cones.map((c) => `${c.peakNm} nm`).join(" · ")}
              </span>
              <span>Red 700 nm</span>
            </div>
            <div
              style={{
                display: "flex",
                position: "relative",
                width: "100%",
                height: 16,
                borderRadius: 999,
                background:
                  "linear-gradient(90deg, #6d28d9 0%, #3b82f6 26%, #06b6d4 44%, #22c55e 58%, #eab308 72%, #f97316 86%, #ef4444 100%)",
                border: "1px solid rgba(255,255,255,0.22)",
              }}
            >
              {species.cones.map((c, idx) => (
                <div
                  key={`${c.peakNm}-${idx}`}
                  style={{
                    position: "absolute",
                    left: `${spectrumPos(c.peakNm)}%`,
                    top: -6,
                    width: 28,
                    height: 28,
                    marginLeft: -14,
                    borderRadius: 999,
                    backgroundColor: wavelengthToHex(c.peakNm),
                    border: "3px solid #faf8f3",
                    boxShadow: "0 2px 10px rgba(0,0,0,0.5)",
                    display: "flex",
                  }}
                />
              ))}
            </div>
          </div>

          {/* Stats footer row */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderTop: "1px solid rgba(255,255,255,0.12)",
              paddingTop: 18,
            }}
          >
            <div style={{ display: "flex", gap: 36 }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 12, color: "rgba(168,162,158,0.9)", letterSpacing: "0.18em" }}>
                  PHOTORECEPTORS
                </span>
                <span style={{ fontSize: 24, fontWeight: 700, color: accentHex, marginTop: 2 }}>
                  {species.cones.length} cone{species.cones.length === 1 ? "" : "s"}
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 12, color: "rgba(168,162,158,0.9)", letterSpacing: "0.18em" }}>
                  ACUITY
                </span>
                <span style={{ fontSize: 24, fontWeight: 700, color: "#faf8f3", marginTop: 2 }}>
                  {species.acuity.value} cpd
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 12, color: "rgba(168,162,158,0.9)", letterSpacing: "0.18em" }}>
                  FIELD OF VIEW
                </span>
                <span style={{ fontSize: 24, fontWeight: 700, color: "#faf8f3", marginTop: 2 }}>
                  {species.fieldOfView.horizontal}°
                </span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                fontSize: 16,
                color: "rgba(253,230,138,0.9)",
                letterSpacing: "0.02em",
              }}
            >
              through-their-eyes-lime.vercel.app
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
