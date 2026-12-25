"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowRight, Sparkles, Shuffle } from "lucide-react";

const RANDOM_POOL = [
  "dog", "cat", "honey-bee", "bald-eagle", "barn-owl", "trex", "triceratops",
  "mantis-shrimp", "common-cuttlefish", "shark", "goldfish", "chimpanzee",
  "dragonfly", "monarch-butterfly", "veiled-chameleon", "rattlesnake", "penguin",
  "hummingbird", "flamingo", "crow", "horse", "elephant", "bat", "axolotl",
];

const SPECTRUM =
  "linear-gradient(90deg,#7c3aed 0%,#2563eb 15%,#06b6d4 32%,#22c55e 48%,#eab308 63%,#f97316 78%,#ef4444 91%,#7f1d1d 100%)";

const QUICK_PICKS = [
  { id: "dog", label: "Dog", tag: "Dichromat" },
  { id: "honey-bee", label: "Honey Bee", tag: "UV vision" },
  { id: "bald-eagle", label: "Bald Eagle", tag: "140 cpd" },
  { id: "barn-owl", label: "Barn Owl", tag: "Night eye" },
  { id: "trex", label: "T. rex", tag: "Inferred" },
];

export interface HeroStats {
  totalSpecies: number;
  totalCategories: number;
  speciesWithCitations: number;
  dinoCount: number;
}

export function Hero({ totalSpecies }: { totalSpecies: number }) {
  const router = useRouter();
  const openRandom = () => {
    const id = RANDOM_POOL[Math.floor(Math.random() * RANDOM_POOL.length)];
    router.push(`/view/${id}`);
  };
  return (
    <section className="relative flex min-h-[min(94vh,780px)] items-end overflow-hidden bg-[#0b0e0c] pt-20 text-white">
      {/* Full-bleed animal wildlife photograph */}
      <div
        className="hero-wildlife-bg absolute inset-0 scale-[1.02] transition-transform duration-1000"
        aria-hidden="true"
      />
      {/* Cinematic layered scrims for ultra-crisp contrast on left + bottom */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#090c0a]/92 via-[#090c0a]/65 to-[#090c0a]/20"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#090c0a]/90 via-transparent to-[#090c0a]/45"
        aria-hidden="true"
      />
      {/* Subtle warm radial amber glow echoing the eagle eye */}
      <div
        className="pointer-events-none absolute -right-24 top-1/4 h-[520px] w-[520px] rounded-full bg-amber-500/10 blur-[120px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-8 pt-10 md:px-8 md:pb-10 lg:px-12">
        <div className="max-w-3xl">
          <p className="reveal mb-5 inline-flex items-center gap-2.5 rounded-full border border-amber-300/30 bg-black/35 px-4 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-200 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            Interactive Animal Vision Atlas · {totalSpecies} Species
          </p>

          <h1 className="reveal font-serif text-[48px] font-medium leading-[1.02] tracking-tight text-[#faf8f3] drop-shadow-sm sm:text-6xl md:text-7xl">
            See the world through{" "}
            <em className="bg-gradient-to-r from-amber-200 via-amber-300 to-orange-200 bg-clip-text font-light italic text-transparent">
              their
            </em>{" "}
            eyes.
          </h1>

          <p className="reveal-delay-1 mt-6 max-w-xl text-base leading-relaxed text-stone-200/90 md:text-lg">
            Upload a photograph, switch on your live camera, or explore rich wild scenes —
            and approximate how mammals, birds, reptiles, fish, insects, and dinosaurs
            perceive color, sharpness, and dim light.
          </p>

          <div className="reveal-delay-2 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="#species"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-amber-300 px-7 py-3 text-sm font-semibold text-stone-950 shadow-lg shadow-amber-950/30 transition-all hover:bg-amber-200 hover:shadow-xl active:scale-[0.98] sm:w-auto"
            >
              Explore {totalSpecies} species
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/view/dog"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur-md transition-all hover:border-white/60 hover:bg-white/20 active:scale-[0.98] sm:w-auto"
            >
              Launch simulator
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={openRandom}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-amber-300/35 bg-black/35 px-5 py-3 text-sm font-medium text-amber-200 backdrop-blur-md transition-all hover:border-amber-300/70 hover:bg-amber-300/15 active:scale-[0.98] sm:w-auto"
            >
              <Shuffle className="h-4 w-4" aria-hidden="true" />
              Surprise me
            </button>
          </div>

          {/* Quick species launcher pills */}
          <div className="reveal-delay-2 mt-8">
            <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-stone-300/75">
              Jump straight in
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_PICKS.map((p) => (
                <Link
                  key={p.id}
                  href={`/view/${p.id}`}
                  className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3.5 py-1.5 text-xs text-stone-100 backdrop-blur-md transition-all hover:border-amber-300/60 hover:bg-amber-300/15"
                >
                  <span className="font-medium">{p.label}</span>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-amber-200/80">
                    {p.tag}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <p className="reveal-delay-2 mt-6 flex items-center gap-2 text-xs text-stone-300/80">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            All WebGL rendering runs locally on this device. Zero images are uploaded.
          </p>
        </div>

        {/* Spectrum rule anchored along bottom of hero */}
        <div className="mt-8 md:mt-10" aria-hidden="true">
          <div className="h-2 w-full rounded-full opacity-90 shadow-lg" style={{ background: SPECTRUM }} />
          <div className="mt-2.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.22em] text-stone-300/70">
            <span>Ultraviolet · 340 nm</span>
            <span className="hidden sm:inline">Blue · 450 nm</span>
            <span>Green · 535 nm</span>
            <span className="hidden sm:inline">Red · 630 nm</span>
            <span>Infrared</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function StatsBanner({ stats }: { stats: HeroStats }) {
  const items = [
    {
      value: String(stats.totalSpecies),
      label: "Species",
      sub: `including ${stats.dinoCount} dinosaurs, inferred from relatives`,
    },
    {
      value: String(stats.totalCategories),
      label: "Classes",
      sub: "mammals, birds, reptiles, amphibians, fish & insects",
    },
    {
      value: String(stats.speciesWithCitations),
      label: "DOIs verified",
      sub: "all resolve on Crossref — full-text values pending review",
    },
    {
      value: "0",
      label: "Server uploads",
      sub: "photos & live camera frames stay 100% on your device",
    },
  ];

  return (
    <section
      className="relative border-y border-stone-900/10 bg-[#efeae0]/80 backdrop-blur-md dark:border-stone-100/10 dark:bg-[#171412]/80"
      aria-label="Site facts"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-2 px-4 md:grid-cols-4 md:px-8 lg:px-12">
        {items.map((s, i) => (
          <div
            key={s.label}
            className={`px-3 py-8 md:px-8 ${
              i > 0 ? "border-l border-stone-900/10 dark:border-stone-100/10" : ""
            } ${i === 2 ? "border-l-0 md:border-l" : ""} ${
              i >= 2 ? "border-t border-stone-900/10 dark:border-stone-100/10 md:border-t-0" : ""
            }`}
          >
            <div className="font-serif text-4xl font-medium tracking-tight text-stone-900 dark:text-amber-200 md:text-5xl">
              {s.value}
            </div>
            <div className="mt-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-stone-900 dark:text-stone-100">
              {s.label}
            </div>
            <div className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
              {s.sub}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
