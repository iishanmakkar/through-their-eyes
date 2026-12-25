"use client";

import { useState } from "react";
import type { Species } from "@/types/species";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { animalImages } from "@/lib/animal-images";
import { wavelengthToHex } from "@/lib/vision-math";

const categoryLabel: Record<string, string> = {
  mammal: "Mammal",
  bird: "Bird",
  reptile: "Reptile",
  amphibian: "Amphibian",
  fish: "Fish",
  insect: "Insect",
};

const categoryGradient: Record<string, string> = {
  mammal: "from-amber-900 via-stone-800 to-stone-950",
  bird: "from-sky-900 via-indigo-900 to-stone-950",
  reptile: "from-emerald-900 via-teal-950 to-stone-950",
  amphibian: "from-lime-900 via-emerald-950 to-stone-950",
  fish: "from-cyan-900 via-blue-950 to-slate-950",
  insect: "from-violet-900 via-fuchsia-950 to-stone-950",
};

const confDot: Record<string, string> = {
  MEASURED: "bg-emerald-500",
  ESTIMATED: "bg-amber-500",
  INFERRED: "bg-violet-500",
  UNKNOWN: "bg-stone-400",
};

export const DINO_IDS = new Set([
  "trex",
  "triceratops",
  "stegosaurus",
  "velociraptor",
  "brachiosaurus",
]);

function nmToPercent(nm: number): number {
  const clamped = Math.max(320, Math.min(680, nm));
  return ((clamped - 320) / (680 - 320)) * 100;
}

export function SpeciesCard({ species, index }: { species: Species; index?: number }) {
  const [imgFailed, setImgFailed] = useState(false);
  const isDino = DINO_IDS.has(species.id);
  const img = animalImages[species.id];
  const hasUV = species.cones.some((c) => c.peakNm < 400);

  const stats = [
    {
      value: `${species.cones.length}`,
      label: species.cones.length === 1 ? "cone" : "cones",
    },
    { value: `${species.acuity.value}`, label: "cpd" },
    { value: `${species.fieldOfView.horizontal}°`, label: "fov" },
  ];

  return (
    <Link
      href={`/view/${species.id}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-stone-900/12 bg-white/90 shadow-[0_6px_24px_-16px_rgba(27,24,19,0.25)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-700/45 hover:shadow-[0_24px_48px_-24px_rgba(27,24,19,0.42)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60 dark:border-stone-100/10 dark:bg-[#191614]/88 dark:hover:border-amber-300/45 dark:hover:shadow-[0_24px_48px_-24px_rgba(0,0,0,0.75)]"
      aria-label={`See through ${species.name}'s eyes`}
    >
      {/* Animal photograph with graceful fallback */}
      <div
        className={`relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br ${
          categoryGradient[species.category] ?? categoryGradient.mammal
        }`}
      >
        {img && !imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img.src}
            alt={`${species.name} (${species.scientificName})`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-[50%_30%] transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white/80">
            <span className="font-serif text-6xl font-light italic opacity-60" aria-hidden="true">
              {species.name.charAt(0)}
            </span>
            <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.22em] opacity-60">
              {categoryLabel[species.category]}
            </span>
          </div>
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/25"
          aria-hidden="true"
        />

        <div className="absolute inset-x-3.5 top-3 flex items-center justify-between gap-2">
          <span className="rounded-full border border-white/20 bg-black/40 px-2.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md">
            {isDino ? "Dinosaur" : categoryLabel[species.category]}
          </span>
          {typeof index === "number" && (
            <span className="rounded-full bg-black/40 px-2 py-0.5 font-serif text-sm italic leading-none text-white/95 backdrop-blur-sm">
              {String(index + 1).padStart(2, "0")}
            </span>
          )}
        </div>

        {/* Bottom overlay badges */}
        <div className="absolute inset-x-3.5 bottom-2.5 flex items-center justify-between gap-2">
          {hasUV ? (
            <span className="rounded-full bg-violet-600/85 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
              UV cone
            </span>
          ) : (
            <span />
          )}
          {img && !imgFailed && (
            <span
              className="max-w-[68%] truncate rounded-full bg-black/45 px-2 py-0.5 text-[9px] text-white/80 backdrop-blur-sm"
              title={img.credit}
            >
              {img.credit.split("·")[0].split(":").pop()?.replace(/derivative work/i, "").trim() || "Wikimedia Commons"}
            </span>
          )}
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-serif text-[23px] font-medium leading-tight text-stone-900 transition-colors group-hover:text-amber-800 dark:text-stone-50 dark:group-hover:text-amber-200">
              {species.name}
            </h3>
            <p className="mt-0.5 truncate font-serif text-xs italic text-stone-500 dark:text-stone-400">
              {species.scientificName}
            </p>
          </div>
          <span
            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-stone-900/12 bg-stone-900/[0.03] text-stone-500 transition-all group-hover:border-amber-600/40 group-hover:bg-amber-500/10 group-hover:text-amber-800 dark:border-stone-100/15 dark:bg-white/[0.04] dark:text-stone-400 dark:group-hover:border-amber-300/40 dark:group-hover:text-amber-200"
            aria-hidden="true"
          >
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>

        <p className="mt-3 line-clamp-2 min-h-[40px] text-[13px] leading-relaxed text-stone-600 dark:text-stone-300">
          {species.summary}
        </p>

        {/* Mini photoreceptor peak bar (320 nm UV → 680 nm Red) */}
        <div className="mt-4">
          <div className="relative h-2 w-full rounded-full bg-stone-900/[0.07] dark:bg-white/[0.08]">
            {species.cones.map((c) => {
              const left = nmToPercent(c.peakNm);
              const color = wavelengthToHex(c.peakNm);
              return (
                <span
                  key={c.label}
                  className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm dark:border-[#191614]"
                  style={{
                    left: `${left}%`,
                    backgroundColor: color,
                    opacity: Math.max(0.45, c.relativeSensitivity),
                  }}
                  title={`${c.label}: ${c.peakNm} nm`}
                />
              );
            })}
          </div>
          <div className="mt-1.5 flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.16em] text-stone-400 dark:text-stone-500">
            <span>UV</span>
            <span>{species.cones.map((c) => c.peakNm).join(" · ")} nm</span>
            <span>Red</span>
          </div>
        </div>

        {/* Bottom stats */}
        <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-stone-900/[0.08] pt-3 dark:border-stone-100/[0.08]">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col">
              <dd className="order-1 font-mono text-sm font-semibold tabular-nums leading-tight text-stone-900 dark:text-stone-50">
                {s.value}
              </dd>
              <dt className="order-2 mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-stone-400 dark:text-stone-500">
                {s.label}
              </dt>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex items-center justify-between pt-3.5">
          <span className="flex items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 rounded-full ${confDot[species.overallConfidence] ?? confDot.UNKNOWN}`}
              aria-hidden="true"
            />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-stone-600 dark:text-stone-300">
              {species.overallConfidence}
            </span>
          </span>
          {species.live ? (
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" /> Verified
            </span>
          ) : (
            <span className="text-[11px] font-medium text-stone-400 dark:text-stone-500">
              Approx. · unverified
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
