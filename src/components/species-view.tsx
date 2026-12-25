"use client";

import { useState } from "react";
import Link from "next/link";
import type { Species } from "@/types/species";
import { Nav } from "@/components/nav";
import { VisionViewer } from "@/components/vision-viewer";
import { WhyPanel, ConfidenceBadge } from "@/components/why-panel";
import { SpeciesCard } from "@/components/species-card";
import { animalImages } from "@/lib/animal-images";
import { ArrowLeft, ArrowRight, EyeOff } from "lucide-react";
import { GitHubIcon } from "@/components/github-icon";

const QUICK_SWITCH = [
  { id: "human", label: "Human" },
  { id: "dog", label: "Dog" },
  { id: "cat", label: "Cat" },
  { id: "honey-bee", label: "Honey Bee" },
  { id: "bald-eagle", label: "Bald Eagle" },
  { id: "barn-owl", label: "Barn Owl" },
  { id: "shark", label: "Shark" },
  { id: "mantis-shrimp", label: "Mantis Shrimp" },
  { id: "trex", label: "T. rex" },
];

const categoryLabel: Record<string, string> = {
  mammal: "Mammal",
  bird: "Bird",
  reptile: "Reptile",
  amphibian: "Amphibian",
  fish: "Fish",
  insect: "Insect",
};

function eyesPhrase(species: Species): string {
  if (species.id === "human") return "Through human eyes";
  const name =
    species.id === "house-mouse"
      ? "mouse"
      : species.id === "trex"
        ? "Tyrannosaurus rex"
        : species.name.toLowerCase();
  const article = /^[aeiou]/i.test(name) ? "an" : "a";
  return `Through the eyes of ${article} ${name}`;
}

export function SpeciesView({
  species,
  speciesId,
  prevSpecies,
  nextSpecies,
  relatedSpecies = [],
}: {
  species: Species | null;
  speciesId: string;
  prevSpecies?: Species;
  nextSpecies?: Species;
  relatedSpecies?: Species[];
}) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const img = species ? animalImages[species.id] : undefined;

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <Nav isScrolled />

      {/* Subtle ambient wildlife background across simulator page */}
      <div
        className="ambient-animals-bg pointer-events-none fixed inset-0 z-0 opacity-[0.09] dark:opacity-[0.24]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#f6f3ec]/92 via-[#f6f3ec]/86 to-[#f6f3ec]/96 dark:from-[#0f0d0c]/82 dark:via-[#0f0d0c]/72 dark:to-[#0f0d0c]/90"
        aria-hidden="true"
      />

      {!species ? (
        <main className="relative z-10 mx-auto max-w-2xl px-4 pb-24 pt-32 text-center">
          <EyeOff className="mx-auto mb-4 h-12 w-12 text-stone-300" aria-hidden="true" />
          <h1 className="mb-2 font-serif text-3xl font-medium tracking-tight">
            Species not found
          </h1>
          <p className="mb-8 text-stone-500">
            “{speciesId}” is not in our atlas yet.
          </p>
          <Link href="/" className="btn-primary inline-flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to species index
          </Link>
        </main>
      ) : (
        <>
          {/* Cinematic species banner header with animal photo backdrop */}
          <header className="relative z-10 overflow-hidden border-b border-stone-900/10 bg-[#0d0f0d] pt-20 text-white dark:border-stone-100/10">
            {img && !heroImgFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={img.src}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover object-[50%_30%] opacity-40 blur-[2px]"
              />
            ) : (
              <div
                className="hero-wildlife-bg pointer-events-none absolute inset-0 opacity-35"
                aria-hidden="true"
              />
            )}
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#0b0d0c]/92 via-[#0b0d0c]/75 to-[#0b0d0c]/60"
              aria-hidden="true"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0b0d0c]/90 via-transparent to-[#0b0d0c]/40"
              aria-hidden="true"
            />

            <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-6 md:px-8 lg:px-12">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <Link
                  href="/#species"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-black/30 px-4 py-1.5 text-xs font-medium text-stone-100 backdrop-blur-md transition-colors hover:border-amber-300/50 hover:text-amber-200"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> All species
                </Link>

                <div className="flex items-center gap-2">
                  {prevSpecies && (
                    <Link
                      href={`/view/${prevSpecies.id}`}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-3 py-1 text-xs text-stone-200 backdrop-blur-md transition-colors hover:border-white/40 hover:text-white"
                      title={`Previous: ${prevSpecies.name}`}
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">{prevSpecies.name}</span>
                    </Link>
                  )}
                  {nextSpecies && (
                    <Link
                      href={`/view/${nextSpecies.id}`}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-3 py-1 text-xs text-stone-200 backdrop-blur-md transition-colors hover:border-white/40 hover:text-white"
                      title={`Next: ${nextSpecies.name}`}
                    >
                      <span className="hidden sm:inline">{nextSpecies.name}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-6 md:flex-row md:items-center">
                <div className="w-full shrink-0 sm:w-64">
                  <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-white/20 bg-stone-900 shadow-2xl">
                    {img && !heroImgFailed ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={img.src}
                        alt={`${species.name} (${species.scientificName})`}
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgFailed(true)}
                        className="h-full w-full object-cover object-[50%_30%]"
                      />
                    ) : (
                      <span
                        className="flex h-full items-center justify-center font-serif text-6xl italic text-white/50"
                        aria-hidden="true"
                      >
                        {species.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  {img && !heroImgFailed && (
                    <p
                      className="mt-1.5 truncate text-[10px] text-stone-400"
                      title={img.credit}
                    >
                      Photo: {img.credit}
                    </p>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="mb-2.5 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-amber-300 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-stone-950">
                      {categoryLabel[species.category]}
                    </span>
                    <ConfidenceBadge label={species.overallConfidence} />
                    {!species.live && (
                      <span className="rounded-full border border-emerald-300/35 bg-emerald-500/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-200">
                        DOI cited · approximation
                      </span>
                    )}
                  </div>
                  <h1 className="font-serif text-3xl font-medium tracking-tight text-[#faf8f3] sm:text-4xl md:text-5xl">
                    {eyesPhrase(species)}
                  </h1>
                  <p className="mt-1 font-serif text-base italic text-stone-300">
                    {species.scientificName}
                  </p>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-200/90 md:text-base">
                    {species.summary}
                  </p>
                </div>
              </div>
            </div>
          </header>

          {/* Main simulator + scientific panel */}
          <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 md:px-8 lg:px-12 lg:py-12">
            {/* Quick hop strip */}
            <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1">
              <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-400">
                Quick switch
              </span>
              {QUICK_SWITCH.map((q) => {
                const active = q.id === species.id;
                return (
                  <Link
                    key={q.id}
                    href={`/view/${q.id}`}
                    className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                      active
                        ? "border-transparent bg-stone-900 text-[#faf8f3] dark:bg-amber-300 dark:text-stone-950"
                        : "border-stone-900/12 bg-white/75 text-stone-700 hover:border-amber-600/50 hover:text-amber-900 dark:border-stone-100/15 dark:bg-stone-900/65 dark:text-stone-200 dark:hover:border-amber-300/50 dark:hover:text-amber-200"
                    }`}
                  >
                    {q.label}
                  </Link>
                );
              })}
            </div>

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_420px]">
              <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
                <VisionViewer key={species.id} species={species} />
                <p className="mt-5 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                  Scientific approximation only. This simulation translates published photoreceptor
                  and acuity data for human eyes — it is not the animal&apos;s actual subjective
                  experience. UV and infrared signals that normal cameras never capture are
                  explained in the panel rather than fabricated.
                </p>
              </div>
              <aside
                className="min-w-0"
                aria-label={`Why ${species.name} vision looks like this`}
              >
                <h2 className="mb-4 font-serif text-2xl font-medium tracking-tight text-stone-900 dark:text-stone-50">
                  Why it looks like this
                </h2>
                <WhyPanel species={species} />
              </aside>
            </div>

            {/* Related species exploration strip */}
            {relatedSpecies.length > 0 && (
              <section className="mt-16 border-t border-stone-900/10 pt-12 dark:border-stone-100/10">
                <div className="mb-6 flex items-end justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-800 dark:text-amber-300">
                      Compare next
                    </p>
                    <h2 className="mt-1 font-serif text-3xl font-medium tracking-tight text-stone-900 dark:text-stone-50">
                      More eyes to explore
                    </h2>
                  </div>
                  <Link
                    href="/#species"
                    className="hidden items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-600 hover:text-amber-800 dark:text-stone-300 dark:hover:text-amber-200 sm:inline-flex"
                  >
                    Browse all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {relatedSpecies.map((rel) => (
                    <SpeciesCard key={rel.id} species={rel} />
                  ))}
                </div>
              </section>
            )}
          </main>

          <footer className="relative z-10 border-t border-stone-900/10 bg-[#efeae0]/80 py-8 backdrop-blur-sm dark:border-stone-100/10 dark:bg-[#14110f]/85">
            <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 text-xs text-stone-500 dark:text-stone-400 sm:flex-row sm:items-center md:px-8 lg:px-12">
              <p>Through Their Eyes · scientific approximation · processed locally on your device</p>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="https://github.com/iishanmakkar/through-their-eyes"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono font-semibold text-stone-800 transition-colors hover:text-amber-700 dark:text-stone-200 dark:hover:text-amber-300"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  Source on GitHub
                </a>
                <a
                  href="https://github.com/iishanmakkar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-stone-500 transition-colors hover:text-amber-700 dark:text-stone-400 dark:hover:text-amber-300"
                >
                  github.com/iishanmakkar
                </a>
              </div>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
