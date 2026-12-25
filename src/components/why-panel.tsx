"use client";

import type { Species, ConfidenceLabel } from "@/types/species";
import { describeAcuity, gaussian, wavelengthToHex } from "@/lib/vision-math";
import {
  Eye,
  Droplets,
  SunMoon,
  ScanEye,
  ExternalLink,
  ShieldAlert,
  Sigma,
} from "lucide-react";

const badgeClass: Record<ConfidenceLabel, string> = {
  MEASURED:
    "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70",
  ESTIMATED:
    "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70",
  INFERRED:
    "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800/70",
  UNKNOWN:
    "bg-stone-100 text-stone-600 border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700",
};

const DINO_IDS = new Set([
  "trex",
  "triceratops",
  "stegosaurus",
  "velociraptor",
  "brachiosaurus",
]);

export function ConfidenceBadge({ label }: { label: ConfidenceLabel }) {
  return (
    <span
      className={`${badgeClass[label]} inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[9px] font-bold tracking-wider`}
    >
      {label}
    </span>
  );
}

function Section({
  icon: Icon,
  title,
  badge,
  children,
}: {
  icon: React.ElementType;
  title: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="glass rounded-2xl p-5 shadow-sm">
      <header className="mb-3 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-amber-700/20 bg-amber-500/10 text-amber-800 dark:border-amber-300/25 dark:bg-amber-300/10 dark:text-amber-200">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          {title}
        </h3>
        {badge}
      </header>
      <div className="space-y-2.5 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
        {children}
      </div>
    </section>
  );
}

/** SVG plot of Gaussian cone sensitivity curves across 300–700 nm vs human reference. */
function ConeSpectrumChart({ species }: { species: Species }) {
  const W = 340;
  const H = 132;
  const padL = 10;
  const padR = 10;
  const padT = 14;
  const padB = 26;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;
  const minNm = 300;
  const maxNm = 700;

  const x = (nm: number) => padL + ((nm - minNm) / (maxNm - minNm)) * innerW;
  const y = (val: number) => padT + innerH - val * innerH;

  const curvePath = (peakNm: number, rel = 1, closed = false) => {
    const pts: string[] = [];
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const nm = minNm + (i / steps) * (maxNm - minNm);
      const val = rel * gaussian(peakNm, nm, 42);
      pts.push(`${i === 0 ? "M" : "L"}${x(nm).toFixed(1)},${y(val).toFixed(1)}`);
    }
    if (closed) {
      pts.push(`L${x(maxNm).toFixed(1)},${y(0).toFixed(1)}`);
      pts.push(`L${x(minNm).toFixed(1)},${y(0).toFixed(1)}Z`);
    }
    return pts.join(" ");
  };

  const humanPeaks = [420, 530, 560];
  const uvRight = x(400);

  return (
    <div className="overflow-hidden rounded-xl border border-stone-900/10 bg-stone-950/[0.03] p-2.5 dark:border-stone-100/10 dark:bg-black/30">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Spectral sensitivity curves for ${species.name} photoreceptors compared against human cones`}
      >
        {/* UV band shading */}
        <rect
          x={padL}
          y={padT}
          width={Math.max(0, uvRight - padL)}
          height={innerH}
          fill="#9333ea"
          opacity={0.09}
        />
        <text
          x={padL + 6}
          y={padT + 11}
          fontSize="8"
          fontFamily="monospace"
          fill="#9333ea"
          opacity={0.85}
        >
          UV
        </text>

        {/* Visible baseline */}
        <line
          x1={padL}
          y1={y(0)}
          x2={W - padR}
          y2={y(0)}
          stroke="currentColor"
          strokeOpacity={0.2}
          strokeWidth={1}
        />

        {/* Human dashed reference curves */}
        {species.id !== "human" &&
          humanPeaks.map((p) => (
            <path
              key={`h-${p}`}
              d={curvePath(p, 0.9)}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.22}
              strokeWidth={1.1}
              strokeDasharray="3 3"
            />
          ))}

        {/* Species cone curves */}
        {species.cones.map((c) => {
          const hex = wavelengthToHex(c.peakNm);
          return (
            <g key={c.label}>
              <path
                d={curvePath(c.peakNm, c.relativeSensitivity, true)}
                fill={hex}
                fillOpacity={0.22}
              />
              <path
                d={curvePath(c.peakNm, c.relativeSensitivity, false)}
                fill="none"
                stroke={hex}
                strokeWidth={2}
              />
              <circle
                cx={x(c.peakNm)}
                cy={y(c.relativeSensitivity)}
                r={3}
                fill={hex}
              />
            </g>
          );
        })}

        {/* Wavelength axis labels */}
        {[300, 400, 500, 600, 700].map((nm) => (
          <text
            key={nm}
            x={x(nm)}
            y={H - 8}
            textAnchor={nm === 300 ? "start" : nm === 700 ? "end" : "middle"}
            fontSize="8.5"
            fontFamily="monospace"
            fill="currentColor"
            opacity={0.55}
          >
            {nm}
          </text>
        ))}
      </svg>
      <div className="mt-1 flex items-center justify-between px-1 font-mono text-[9px] text-stone-400">
        <span>Solid: {species.name} cones</span>
        {species.id !== "human" && <span>Dashed: Human (420/530/560 nm)</span>}
      </div>
    </div>
  );
}

/** Polar FOV diagram comparing animal FOV vs human (200°) and typical camera (90°). */
function FovArc({ fov }: { fov: number }) {
  const cx = 100;
  const cy = 66;
  const r = 48;

  const arcPath = (deg: number, radius: number) => {
    const clamped = Math.min(359.5, Math.max(10, deg));
    const half = ((clamped / 2) * Math.PI) / 180;
    const x1 = cx + radius * Math.sin(-half);
    const y1 = cy - radius * Math.cos(-half);
    const x2 = cx + radius * Math.sin(half);
    const y2 = cy - radius * Math.cos(half);
    const largeArc = clamped > 180 ? 1 : 0;
    return `M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
  };

  return (
    <div className="flex items-center gap-4 rounded-xl border border-stone-900/10 bg-stone-950/[0.03] px-3 py-2.5 dark:border-stone-100/10 dark:bg-black/30">
      <svg
        viewBox="0 0 200 128"
        className="h-24 w-36 shrink-0"
        role="img"
        aria-label={`Horizontal field of view comparison: ${fov} degrees vs human 200 degrees and typical camera 90 degrees`}
      >
        {/* Full circle guide */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.12}
          strokeDasharray="2 3"
        />
        {/* Animal FOV wedge */}
        <path
          d={arcPath(fov, r)}
          fill="#d97706"
          fillOpacity={0.28}
          stroke="#d97706"
          strokeWidth={1.5}
        />
        {/* Human 200° arc outline */}
        <path
          d={arcPath(200, r - 10)}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.35}
          strokeWidth={1.2}
          strokeDasharray="3 3"
        />
        {/* Camera 90° wedge */}
        <path
          d={arcPath(90, r - 20)}
          fill="#0ea5e9"
          fillOpacity={0.22}
          stroke="#0ea5e9"
          strokeWidth={1.1}
        />
        {/* Eye center */}
        <circle cx={cx} cy={cy} r={3.5} fill="currentColor" />
        <text
          x={cx}
          y={12}
          textAnchor="middle"
          fontSize="8"
          fontFamily="monospace"
          fill="currentColor"
          opacity={0.5}
        >
          FRONT
        </text>
      </svg>
      <div className="space-y-1.5 text-[11px]">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-amber-600" />
          <span>
            <strong>{fov}°</strong> this species
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-0.5 w-3 border-t border-dashed border-current opacity-60" />
          <span>200° human reference</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-sky-500" />
          <span>~90° typical camera</span>
        </div>
      </div>
    </div>
  );
}

export function WhyPanel({ species }: { species: Species }) {
  const { effects } = species;
  const isHuman = species.id === "human";
  const colorApplied = effects.color.enabled && effects.color.label !== "UNKNOWN";
  const sharpApplied = effects.sharpness.enabled && effects.sharpness.label !== "UNKNOWN";
  const lowApplied = effects.lowLight.enabled && effects.lowLight.label !== "UNKNOWN";
  const hasUV = species.cones.some((c) => c.peakNm < 400);
  const isDino = DINO_IDS.has(species.id);

  return (
    <div className="space-y-4">
      {!species.live && (
        <div className="flex gap-3 rounded-2xl border border-stone-900/10 bg-stone-900/[0.03] p-4 dark:border-stone-100/10 dark:bg-white/[0.04]">
          <ShieldAlert
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-300"
            aria-hidden="true"
          />
          <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-300">
            <strong className="text-stone-900 dark:text-stone-100">Scientific approximation.</strong>{" "}
            Citation DOI metadata is verified on Crossref. Simulated colors, blur, and dim-light
            gain are translations for human eyes based on published studies — exact values may vary
            by individual, lighting, and species. Confidence:{" "}
            <ConfidenceBadge label={species.overallConfidence} />
          </p>
        </div>
      )}

      <Section
        icon={Eye}
        title="Color vision"
        badge={<ConfidenceBadge label={effects.color.label} />}
      >
        <ConeSpectrumChart species={species} />
        {isHuman ? (
          <p>
            <strong>Human baseline:</strong> unmodified full-color reference with S (420 nm),
            M (530 nm), and L (560 nm) cones. Switch to any other species to see how their
            photoreceptors transform the exact same scene.
          </p>
        ) : colorApplied ? (
          <>
            <p>
              Simulated from {species.cones.length} photoreceptor type
              {species.cones.length === 1 ? "" : "s"}:
            </p>
            <ul className="space-y-1.5">
              {species.cones.map((c) => (
                <li
                  key={c.label}
                  className="flex items-center justify-between gap-2 rounded-lg border border-stone-900/[0.06] bg-white/60 px-3 py-1.5 text-xs dark:border-stone-100/[0.06] dark:bg-white/[0.04]"
                >
                  <span className="flex items-center gap-2 font-medium text-stone-800 dark:text-stone-100">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: wavelengthToHex(c.peakNm) }}
                      aria-hidden="true"
                    />
                    {c.label}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-stone-500 dark:text-stone-400">
                    {c.peakNm} nm
                    {c.relativeSensitivity < 1 ? ` · ×${c.relativeSensitivity}` : ""}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Linearized sRGB is transformed via a white-preserving cone matrix tailored to{" "}
              {species.cones.length === 1
                ? "monochromatic spectral luminance"
                : species.cones.length === 2
                  ? "dichromatic opponent projection"
                  : "spectral sensitivity reconstruction"}
              . Colors are a <strong>translation for human eyes</strong>.
              {effects.color.sourceSpecies && effects.color.label !== "MEASURED"
                ? ` Source: ${effects.color.sourceSpecies}.`
                : ""}
            </p>
          </>
        ) : (
          <p>
            Color transform is <strong>not applied</strong> for this species (label:{" "}
            <ConfidenceBadge label={effects.color.label} />). Either its vision closely matches
            the human trichromat reference, or published evidence does not support simulating a
            shift yet.
          </p>
        )}
      </Section>

      <Section
        icon={ScanEye}
        title="Sharpness (visual acuity)"
        badge={<ConfidenceBadge label={effects.sharpness.label} />}
      >
        {isHuman ? (
          <p>
            <strong>Human baseline:</strong> reference acuity is{" "}
            <strong>{species.acuity.value} cycles/degree</strong> (20/20 daylight vision). No
            blur is applied.
          </p>
        ) : sharpApplied ? (
          <>
            <p>
              Estimated acuity ≈ <strong>{species.acuity.value} cycles/degree</strong>
              {species.acuity.label === "ESTIMATED" || species.acuity.label === "INFERRED"
                ? ` (${species.acuity.label.toLowerCase()}${
                    species.acuity.sourceSpecies ? ` — ${species.acuity.sourceSpecies}` : ""
                  })`
                : ""}{" "}
              — {describeAcuity(species.acuity.value).toLowerCase()}.
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Display blur scales relative to 60 cycles/degree. Species at or above human acuity
              are never artificially sharpened.
            </p>
          </>
        ) : (
          <p>
            Sharpness is not simulated for this species — no reliable acuity value is loaded, so
            no blur was invented.
          </p>
        )}
      </Section>

      <Section
        icon={SunMoon}
        title="Low-light vision"
        badge={<ConfidenceBadge label={effects.lowLight.label} />}
      >
        {isHuman ? (
          <p>
            <strong>Human baseline:</strong> brightness multiplier ×1.00 with standard daylight
            reference (no extra gain or grain applied).
          </p>
        ) : lowApplied ? (
          <p>
            Brightness multiplier <strong>×{species.lowLight.brightness.toFixed(2)}</strong> with
            noise grain <strong>{Math.round(species.lowLight.noise * 100)}%</strong>
            {species.lowLight.label !== "MEASURED"
              ? ` (${species.lowLight.label.toLowerCase()}${
                  species.lowLight.sourceSpecies ? ` from ${species.lowLight.sourceSpecies}` : ""
                })`
              : ""}{" "}
            — approximating rod-dominated dim-light sensitivity.
          </p>
        ) : (
          <p>
            Low-light adjustment is skipped (label:{" "}
            <ConfidenceBadge label={effects.lowLight.label} />) — we never invent missing data.
          </p>
        )}
      </Section>

      <Section icon={Droplets} title="Field of view, UV & infrared">
        <FovArc fov={species.fieldOfView.horizontal} />
        <p>
          <strong>Field of view:</strong> ≈ {species.fieldOfView.horizontal}° horizontal (
          {species.fieldOfView.label.toLowerCase()}
          {species.fieldOfView.sourceSpecies ? `, ${species.fieldOfView.sourceSpecies}` : ""}).
          Normal cameras capture only ~90°, so missing peripheral view is illustrated above
          rather than fabricated.
        </p>
        <p>
          <strong>Ultraviolet:</strong>{" "}
          {hasUV
            ? "this species carries a UV-sensitive cone. A standard camera sensor captures almost no UV, so invisible flower nectar guides cannot appear here — only the visible tail of the cone curve is folded in."
            : "no UV-sensitive cone is recorded for this species in our dataset."}
        </p>
        <p>
          <strong>Infrared:</strong>{" "}
          {species.id === "rattlesnake"
            ? "rattlesnakes sense heat with facial pit organs — a non-visual sensory channel standard cameras cannot capture, so it is explained here rather than faked as a thermal overlay."
            : "no infrared imaging is simulated — normal cameras do not record IR."}
        </p>
        {isDino && (
          <p>
            <strong>Dinosaurs:</strong> soft retinal tissue does not fossilize. Values are{" "}
            <ConfidenceBadge label="INFERRED" /> from closest living relatives (birds and
            crocodilians) plus fossil orbit geometry.
          </p>
        )}
      </Section>

      <Section icon={Sigma} title="Sources & DOI verification">
        {species.citations.length === 0 ? (
          <p className="text-xs text-stone-500 dark:text-stone-400">
            No citations loaded for this species yet. Treat every value as provisional until
            primary studies and DOIs are added and verified.
          </p>
        ) : (
          <ul className="space-y-3">
            {species.citations.map((c, i) => (
              <li
                key={i}
                className="rounded-xl border border-stone-900/10 bg-white/50 p-3 dark:border-stone-100/10 dark:bg-white/[0.03]"
              >
                <p className="text-sm font-semibold leading-snug text-foreground">{c.title}</p>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                  {c.authors.join(", ")} ({c.year})
                </p>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  <span className="font-medium">Method:</span> {c.measurementMethod}
                </p>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  <span className="font-medium">Species tested:</span>{" "}
                  {c.speciesTested.join(", ")}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {c.doi ? (
                    <a
                      href={`https://doi.org/${c.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-md bg-stone-900 px-2.5 py-1 text-[11px] font-semibold text-[#faf8f3] transition-opacity hover:opacity-85 dark:bg-amber-300 dark:text-stone-950"
                    >
                      DOI: {c.doi} <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="rounded-md bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                      DOI pending
                    </span>
                  )}
                  {c.verified ? (
                    <span className="rounded-md bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      Fully verified
                    </span>
                  ) : (
                    <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                      DOI metadata verified
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
