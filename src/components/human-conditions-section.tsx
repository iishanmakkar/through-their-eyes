"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  humanConditions,
  humanConditionCategories,
  type HumanCondition,
  type HumanConditionCategory,
} from "@/data/human-conditions";
import { ScrollReveal } from "@/components/scroll-reveal";
import { ArrowRight, Eye, Glasses, Palette, Activity } from "lucide-react";

type FilterId = "all" | HumanConditionCategory;

const catIcons: Record<HumanConditionCategory, typeof Eye> = {
  refractive: Glasses,
  color: Palette,
  disease: Activity,
};

const catBadgeStyle: Record<HumanConditionCategory, string> = {
  refractive:
    "border-sky-300/60 bg-sky-50 text-sky-900 dark:border-sky-400/30 dark:bg-sky-400/10 dark:text-sky-200",
  color:
    "border-amber-300/60 bg-amber-50 text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200",
  disease:
    "border-violet-300/60 bg-violet-50 text-violet-900 dark:border-violet-400/30 dark:bg-violet-400/10 dark:text-violet-200",
};

const catLabel: Record<HumanConditionCategory, string> = {
  refractive: "Refractive",
  color: "Color Blindness",
  disease: "Eye Disease",
};

/** Visual thumbnail preview illustrating each condition over the meadow scene. */
function ConditionPreview({ condition }: { condition: HumanCondition }) {
  const k = condition.previewKind;
  let imgFilter = "";
  if (k === "protanopia") imgFilter = "hue-rotate(-14deg) saturate(0.55) brightness(0.92)";
  else if (k === "deuteranopia") imgFilter = "hue-rotate(-8deg) saturate(0.58)";
  else if (k === "tritanopia") imgFilter = "hue-rotate(18deg) saturate(0.62)";
  else if (k === "protanomaly") imgFilter = "hue-rotate(-6deg) saturate(0.75)";
  else if (k === "deuteranomaly") imgFilter = "hue-rotate(-4deg) saturate(0.78)";
  else if (k === "achromatopsia") imgFilter = "grayscale(1) contrast(0.92) brightness(1.08) blur(1px)";
  else if (k === "cataracts") imgFilter = "blur(2.4px) sepia(0.45) contrast(0.68) brightness(1.08)";
  else if (k === "diabetic-retinopathy") imgFilter = "contrast(0.84) blur(0.6px)";
  else if (k === "retinitis-pigmentosa") imgFilter = "brightness(0.75) saturate(0.82)";
  else if (k === "myopia") imgFilter = "";

  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-stone-900/10 bg-stone-950 dark:border-white/10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/scene-meadow.jpg"
        alt=""
        aria-hidden="true"
        className="h-full w-full scale-[1.06] object-cover transition-transform duration-500 group-hover:scale-[1.12]"
        style={imgFilter ? { filter: imgFilter } : undefined}
      />

      {/* Zone blur overlays for refractive errors */}
      {k === "myopia" && (
        <div
          className="absolute inset-0"
          style={{
            backdropFilter: "blur(5px)",
            WebkitBackdropFilter: "blur(5px)",
            maskImage: "linear-gradient(to bottom, black 0%, black 48%, transparent 88%)",
            WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 48%, transparent 88%)",
          }}
          aria-hidden="true"
        />
      )}
      {(k === "hyperopia" || k === "presbyopia") && (
        <div
          className="absolute inset-0"
          style={{
            backdropFilter: k === "hyperopia" ? "blur(5px)" : "blur(4px)",
            WebkitBackdropFilter: k === "hyperopia" ? "blur(5px)" : "blur(4px)",
            maskImage: "linear-gradient(to top, black 0%, black 42%, transparent 82%)",
            WebkitMaskImage: "linear-gradient(to top, black 0%, black 42%, transparent 82%)",
          }}
          aria-hidden="true"
        />
      )}
      {k === "astigmatism" && (
        <div
          className="absolute inset-0 opacity-65"
          style={{
            background:
              "repeating-linear-gradient(24deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 2px, transparent 2px, transparent 10px)",
            backdropFilter: "blur(1.8px)",
            WebkitBackdropFilter: "blur(1.8px)",
          }}
          aria-hidden="true"
        />
      )}

      {/* Tunnel vision overlays for glaucoma & RP */}
      {k === "glaucoma" && (
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 48%, transparent 24%, rgba(8,10,12,0.55) 50%, rgba(5,6,7,0.96) 78%)",
          }}
          aria-hidden="true"
        />
      )}
      {k === "retinitis-pigmentosa" && (
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 48%, transparent 18%, rgba(5,5,8,0.75) 38%, rgba(3,3,5,0.98) 62%)",
          }}
          aria-hidden="true"
        />
      )}

      {/* Central scotoma overlay for AMD */}
      {k === "amd" && (
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 30% 34% at 50% 48%, rgba(18,16,15,0.94) 0%, rgba(28,25,23,0.68) 45%, transparent 82%)",
          }}
          aria-hidden="true"
        />
      )}

      {/* Patchy blotches for diabetic retinopathy */}
      {k === "diabetic-retinopathy" && (
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle 28px at 26% 36%, rgba(10,8,7,0.92), transparent), radial-gradient(circle 24px at 72% 28%, rgba(10,8,7,0.86), transparent), radial-gradient(circle 32px at 68% 68%, rgba(10,8,7,0.92), transparent), radial-gradient(circle 20px at 44% 62%, rgba(10,8,7,0.82), transparent)",
          }}
          aria-hidden="true"
        />
      )}

      {/* Drifting vitreous floaters */}
      {k === "floaters" && (
        <svg viewBox="0 0 160 90" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <path
            d="M42 36 Q56 26 68 38 T90 42"
            fill="none"
            stroke="rgba(18,16,14,0.45)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="108" cy="30" r="8" fill="none" stroke="rgba(18,16,14,0.38)" strokeWidth="2.8" />
          <circle cx="96" cy="58" r="4" fill="rgba(18,16,14,0.4)" />
          <circle cx="106" cy="64" r="2.8" fill="rgba(18,16,14,0.34)" />
          <path d="M28 62 Q38 56 44 68" fill="none" stroke="rgba(18,16,14,0.35)" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      )}

      {/* Top badge */}
      <span
        className="absolute right-2.5 top-2.5 rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-amber-200 backdrop-blur-md"
      >
        {k === "normal" ? "Baseline" : "Preview"}
      </span>
    </div>
  );
}

export function HumanConditionsSection() {
  const [filter, setFilter] = useState<FilterId>("all");

  const filtered = useMemo(
    () =>
      filter === "all"
        ? humanConditions
        : humanConditions.filter((c) => c.category === filter),
    [filter]
  );

  return (
    <section
      id="human-eye"
      className="relative scroll-mt-20 border-t border-stone-900/10 bg-[#efeae0]/55 py-20 backdrop-blur-sm dark:border-stone-100/10 dark:bg-[#12100e]/85 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-8 lg:px-12">
        <ScrollReveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="mb-3 flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-amber-800 dark:text-amber-300">
                <span className="h-px w-10 bg-amber-700/50 dark:bg-amber-300/50" aria-hidden="true" />
                Human Vision &amp; Eye Conditions
              </p>
              <h2 className="font-serif text-4xl font-medium tracking-tight text-stone-900 dark:text-stone-50 md:text-5xl">
                Through <em className="font-light italic">human</em> eyes, differently
              </h2>
              <p className="mt-4 text-base leading-relaxed text-stone-600 dark:text-stone-300 md:text-lg">
                Simulate myopia, hyperopia (hypermetropia), astigmatism, presbyopia, color
                blindness (Machado 2009), cataracts, glaucoma, macular degeneration, and
                more — with live severity &amp; diopter sliders on photos or your camera.
              </p>
            </div>
            <Link
              href="/human/myopia"
              className="inline-flex min-h-[48px] w-fit shrink-0 items-center justify-center gap-2 rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-[#faf8f3] shadow-sm transition-all hover:bg-stone-700 dark:bg-amber-300 dark:text-stone-950 dark:hover:bg-amber-200"
            >
              Launch eye condition simulator
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Epidemiological context strip (WHO / NEI / Holden 2016) */}
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="glass rounded-2xl p-5">
              <p className="font-serif text-3xl font-medium text-amber-700 dark:text-amber-300">
                2.2B+
              </p>
              <p className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
                Vision impairment globally
              </p>
              <p className="mt-1 text-xs text-stone-600 dark:text-stone-300">
                WHO World Report on Vision (2019)
              </p>
            </div>
            <div className="glass rounded-2xl p-5">
              <p className="font-serif text-3xl font-medium text-amber-700 dark:text-amber-300">
                ~50%
              </p>
              <p className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
                Myopia projected by 2050
              </p>
              <p className="mt-1 text-xs text-stone-600 dark:text-stone-300">
                Holden et al., Ophthalmology (2016)
              </p>
            </div>
            <div className="glass rounded-2xl p-5">
              <p className="font-serif text-3xl font-medium text-amber-700 dark:text-amber-300">
                ~1 in 12
              </p>
              <p className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
                Men with color deficiency
              </p>
              <p className="mt-1 text-xs text-stone-600 dark:text-stone-300">
                ~1 in 200 women · Machado (2009) model
              </p>
            </div>
            <div className="glass rounded-2xl p-5">
              <p className="font-serif text-3xl font-medium text-amber-700 dark:text-amber-300">
                {humanConditions.length}
              </p>
              <p className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
                Interactive simulations
              </p>
              <p className="mt-1 text-xs text-stone-600 dark:text-stone-300">
                Refractive, CVD &amp; eye diseases
              </p>
            </div>
          </div>

          {/* Filter pills */}
          <div className="mt-8 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`min-h-[38px] rounded-full border px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-all ${
                filter === "all"
                  ? "border-transparent bg-stone-900 text-[#faf8f3] dark:bg-amber-300 dark:text-stone-950"
                  : "border-stone-900/15 bg-white/75 text-stone-700 hover:border-amber-600/50 dark:border-stone-100/15 dark:bg-white/5 dark:text-stone-200 dark:hover:border-amber-300/50"
              }`}
            >
              All ({humanConditions.length})
            </button>
            {humanConditionCategories.map((cat) => {
              const Icon = catIcons[cat.id];
              const count = humanConditions.filter((c) => c.category === cat.id).length;
              const active = filter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilter(cat.id)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-all ${
                    active
                      ? "border-transparent bg-stone-900 text-[#faf8f3] dark:bg-amber-300 dark:text-stone-950"
                      : "border-stone-900/15 bg-white/75 text-stone-700 hover:border-amber-600/50 dark:border-stone-100/15 dark:bg-white/5 dark:text-stone-200 dark:hover:border-amber-300/50"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Condition cards grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((c, idx) => (
            <ScrollReveal key={c.id} delay={(idx % 4) * 0.04} className="h-full">
              <Link
                href={`/human/${c.id}`}
                className="glass group flex h-full flex-col rounded-3xl p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-amber-600/40 hover:shadow-lg dark:hover:border-amber-300/40"
              >
                <ConditionPreview condition={c} />

                <div className="mt-4 flex flex-1 flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] ${catBadgeStyle[c.category]}`}
                    >
                      {catLabel[c.category]}
                    </span>
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: c.accentHex }}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-2.5 font-serif text-xl font-medium tracking-tight text-stone-900 dark:text-stone-50">
                    {c.name}
                  </h3>
                  <p className="font-serif text-xs italic text-stone-500 dark:text-stone-400">
                    {c.medicalTerm}
                  </p>
                  <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                    {c.summary}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-stone-900/10 pt-3 text-xs font-medium text-amber-800 dark:border-stone-100/10 dark:text-amber-300">
                    <span>Simulate interactively</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </div>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>

        <p className="mt-10 text-center text-xs leading-relaxed text-stone-500 dark:text-stone-400">
          Educational visual approximations only — <strong className="font-semibold text-stone-700 dark:text-stone-300">not a medical diagnosis or prescription</strong>.
          Experiencing sudden blur, flashes, floaters, or vision loss? Consult a licensed optometrist or ophthalmologist promptly.
        </p>
      </div>
    </section>
  );
}
