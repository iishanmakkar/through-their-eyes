"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Species, Category } from "@/types/species";
import { Nav } from "@/components/nav";
import { SearchBar } from "@/components/search-bar";
import { FilterPills, type FilterValue } from "@/components/filter-pills";
import { SpeciesCard, DINO_IDS } from "@/components/species-card";
import { Hero, StatsBanner, type HeroStats } from "@/components/hero";
import { ScrollReveal } from "@/components/scroll-reveal";
import { ArrowRight, Microscope, UploadCloud, ShieldCheck, Share2 } from "lucide-react";
import { GitHubIcon } from "@/components/github-icon";
import { BrandLogo } from "@/components/brand-logo";
import { HumanConditionsSection } from "@/components/human-conditions-section";
import { HOME_FAQS } from "@/lib/site";
import { ChevronDown } from "lucide-react";

const featureSteps = [
  {
    number: "01",
    icon: Microscope,
    title: "Choose a species",
    description:
      "Browse mammals, birds, reptiles, amphibians, fish, insects, and five inferred dinosaurs — each card visualizes its exact photoreceptor peak wavelengths.",
  },
  {
    number: "02",
    icon: UploadCloud,
    title: "Pick a scene, upload, or go live",
    description:
      "Test on sunlit wildflowers, coral reef, twilight forest, a calibration chart, your own photo, or your live webcam — 100% on-device with zero uploads.",
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Compare & inspect the science",
    description:
      "Drag between human and animal vision, explore the cone sensitivity chart and field-of-view arc, and verify confidence labels and published citations.",
  },
];

const trustItems = [
  "Confidence labelled per effect",
  "Unknowns skipped, never invented",
  "UV & IR explained, never faked",
  "Zero photos ever leave your device",
];

interface SpeciesExplorerProps {
  species: Species[];
  categories: Category[];
  stats: HeroStats;
}

export function SpeciesExplorer({ species, categories, stats }: SpeciesExplorerProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterValue>("all");
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const counts = useMemo(() => {
    const c: Partial<Record<FilterValue, number>> = {
      all: species.length,
      dinosaurs: species.filter((s) => DINO_IDS.has(s.id)).length,
    };
    for (const cat of categories) {
      c[cat] = species.filter((s) => s.category === cat).length;
    }
    return c;
  }, [species, categories]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return species.filter((s) => {
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.scientificName.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q);
      const matchesFilter =
        filter === "all"
          ? true
          : filter === "dinosaurs"
            ? DINO_IDS.has(s.id)
            : s.category === filter;
      return matchesQuery && matchesFilter;
    });
  }, [species, query, filter]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Nav isScrolled={isScrolled} overDarkHero />
      <Hero totalSpecies={stats.totalSpecies} />

      <main className="relative">
        <StatsBanner stats={stats} />

        {/* Species index with subtle ambient animal backdrop */}
        <section id="species" className="relative scroll-mt-20 overflow-hidden py-16 md:py-24">
          {/* Subtle atmospheric wildlife texture behind index */}
          <div
            className="ambient-animals-bg pointer-events-none absolute inset-0 z-0 opacity-[0.11] dark:opacity-[0.26]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-[#f6f3ec]/92 via-[#f6f3ec]/82 to-[#f6f3ec]/95 dark:from-[#0f0d0c]/82 dark:via-[#0f0d0c]/70 dark:to-[#0f0d0c]/88"
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 md:px-8 lg:px-12">
            <p className="mb-3 flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-amber-800 dark:text-amber-300">
              <span className="h-px w-10 bg-amber-700/50 dark:bg-amber-300/50" aria-hidden="true" />
              The index
            </p>
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <h2 className="font-serif text-4xl font-medium tracking-tight text-stone-900 dark:text-stone-50 md:text-5xl">
                Explore species
              </h2>
              <p className="text-sm text-stone-600 dark:text-stone-400">
                {stats.totalSpecies} species across {stats.totalCategories} classes — dot markers show exact cone peaks (nm)
              </p>
            </div>

            {/* Search & filter control deck */}
            <div className="glass mt-8 flex flex-col gap-3 rounded-3xl p-4 shadow-sm sm:p-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="w-full lg:max-w-[300px] xl:max-w-sm">
                <SearchBar value={query} onChange={setQuery} />
              </div>
              <FilterPills
                categories={categories}
                selected={filter}
                onChange={setFilter}
                counts={counts}
              />
            </div>

            {filtered.length === 0 ? (
              <div
                className="glass mt-10 flex flex-col items-center justify-center rounded-3xl px-6 py-20 text-center"
                aria-live="polite"
              >
                <h3 className="mb-2 font-serif text-2xl text-stone-900 dark:text-stone-50">
                  No species match
                </h3>
                <p className="max-w-sm text-sm text-stone-600 dark:text-stone-300">
                  Nothing answers to “{query}”
                  {filter !== "all" ? ` in ${filter}` : ""}. Try clearing your search or choosing
                  another class.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setFilter("all");
                  }}
                  className="btn-outline mt-6 !py-2.5 text-xs"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filtered.map((s, i) => (
                  <ScrollReveal key={s.id} delay={(i % 4) * 0.045} className="h-full">
                    <SpeciesCard species={s} index={i} />
                  </ScrollReveal>
                ))}
              </div>
            )}

            <p
              className="mt-12 text-center font-mono text-[11px] uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400"
              aria-live="polite"
            >
              <span className="font-semibold text-stone-900 dark:text-stone-100">
                {filtered.length} of {species.length} shown
              </span>
              {" · "}
              <span className="text-emerald-700 dark:text-emerald-300">
                All 68 DOIs verified on Crossref · scientific approximation
              </span>
            </p>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-y border-stone-900/10 bg-[#efeae0]/65 py-20 backdrop-blur-sm dark:border-stone-100/10 dark:bg-[#14110f]/75 md:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 md:px-8 lg:px-12">
            <ScrollReveal className="mb-14 max-w-2xl">
              <p className="mb-3 flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-amber-800 dark:text-amber-300">
                <span className="h-px w-10 bg-amber-700/50 dark:bg-amber-300/50" aria-hidden="true" />
                Method
              </p>
              <h2 className="font-serif text-4xl font-medium tracking-tight text-stone-900 dark:text-stone-50 md:text-5xl">
                How <em className="font-light italic">it works</em>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-stone-600 dark:text-stone-300 md:text-lg">
                Each simulation is built from published vision science — cone peak sensitivities,
                spatial acuity, and dim-light estimates. Colors are translated for human eyes;
                they are not the animal&apos;s subjective experience.
              </p>
            </ScrollReveal>

            <div className="grid gap-6 md:grid-cols-3">
              {featureSteps.map((step, i) => {
                const Icon = step.icon;
                return (
                  <ScrollReveal key={step.title} delay={i * 0.08} className="h-full">
                    <div className="glass flex h-full flex-col rounded-3xl p-7 shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-3xl italic text-amber-700 dark:text-amber-300">
                          {step.number}
                        </span>
                        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-900/12 bg-stone-900/[0.04] text-stone-800 dark:border-amber-300/25 dark:bg-amber-300/10 dark:text-amber-200">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>
                      <h3 className="mt-6 font-serif text-2xl font-medium text-stone-900 dark:text-stone-50">
                        {step.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                        {step.description}
                      </p>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Human Vision & Eye Conditions section (additive — all 68 animals preserved above) */}
        <HumanConditionsSection />

        {/* Trust / Scientific transparency */}
        <section className="mx-auto max-w-7xl px-4 py-20 md:px-8 lg:px-12">
          <ScrollReveal>
            <div className="glass grid gap-8 rounded-3xl p-8 md:grid-cols-2 md:items-center md:p-10">
              <div>
                <h2 className="font-serif text-3xl font-medium tracking-tight text-stone-900 dark:text-stone-50">
                  Science you can check yourself
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-600 dark:text-stone-300 md:text-base">
                  Every value is labelled measured, estimated, inferred, or unknown. Missing
                  effects are skipped honestly instead of guessed — and each DOI link is ready
                  for manual publisher verification before an entry is marked live.
                </p>
              </div>
              <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {trustItems.map((label) => (
                  <li
                    key={label}
                    className="flex items-center gap-2.5 border-b border-stone-900/10 pb-3 text-sm font-medium text-stone-800 dark:border-stone-100/10 dark:text-stone-200"
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-amber-600 dark:bg-amber-300"
                      aria-hidden="true"
                    />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>
        </section>

        {/* Frequently Asked Questions (synced 1:1 with FAQPage JSON-LD) */}
        <section
          id="faq"
          className="mx-auto max-w-4xl scroll-mt-20 px-4 pb-20 md:px-8 lg:px-12"
        >
          <ScrollReveal>
            <div className="mb-10 text-center">
              <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-amber-800 dark:text-amber-300">
                Common questions
              </p>
              <h2 className="font-serif text-3xl font-medium tracking-tight text-stone-900 dark:text-stone-50 md:text-4xl">
                Frequently asked questions
              </h2>
            </div>
            <div className="space-y-3">
              {HOME_FAQS.map((item) => (
                <details
                  key={item.question}
                  className="glass group rounded-2xl px-6 py-4 transition-colors open:border-amber-600/30 dark:open:border-amber-300/30"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-lg font-medium text-stone-900 dark:text-stone-50">
                    <span>{item.question}</span>
                    <ChevronDown
                      className="h-4 w-4 shrink-0 text-stone-500 transition-transform duration-200 group-open:rotate-180 dark:text-stone-400"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </ScrollReveal>
        </section>

        {/* Dramatic wildlife CTA banner */}
        <section className="mx-auto max-w-7xl px-4 pb-24 md:px-8 lg:px-12">
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0b0e0c] px-6 py-20 text-center text-white shadow-2xl md:px-12 md:py-24">
              <div
                className="ambient-animals-bg absolute inset-0 opacity-75"
                aria-hidden="true"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#090c0a]/90 via-[#090c0a]/55 to-[#090c0a]/75"
                aria-hidden="true"
              />
              <div className="relative z-10">
                <p className="mb-4 font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-amber-200">
                  Real-time WebGL2 Simulator
                </p>
                <h2 className="font-serif text-4xl font-medium tracking-tight text-[#faf8f3] md:text-5xl">
                  Ready to see through <em className="italic text-amber-200">their</em> eyes?
                </h2>
                <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-stone-200/90 md:text-base">
                  Try our built-in meadow, coral reef, and moonlit forest scenes — or drop in
                  your own photo and slide between worlds.
                </p>
                <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link
                    href="/view/honey-bee"
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-amber-300 px-7 py-3 text-sm font-semibold text-stone-950 transition-colors hover:bg-amber-200 sm:w-auto"
                  >
                    Try honey bee vision
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/view/barn-owl"
                    className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-white/30 bg-white/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:border-white/60 hover:bg-white/20 sm:w-auto"
                  >
                    Try barn owl night eye
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      const url = typeof window !== "undefined" ? window.location.origin : "";
                      const text = "See the world through 68 animal eyes — dogs, honey bees, bald eagles, owls, sharks & T. rex. Free real-time WebGL simulator, runs privately on your device 👀";
                      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, "_blank", "noopener,noreferrer");
                    }}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-amber-300/40 bg-black/40 px-6 py-3 text-sm font-semibold text-amber-200 backdrop-blur-md transition-colors hover:border-amber-300/80 hover:bg-amber-300/15 sm:w-auto"
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    Share on X
                  </button>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <footer className="relative border-t border-stone-900/10 bg-[#efeae0]/80 backdrop-blur-sm dark:border-stone-100/10 dark:bg-[#14110f]/85">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-8 lg:px-12">
          <div className="flex flex-col gap-1.5">
            <span className="flex items-center gap-2.5">
              <BrandLogo className="h-8 w-8 shrink-0" />
              <span className="font-serif text-lg font-medium text-stone-900 dark:text-stone-50">
                Through Their Eyes
              </span>
            </span>
            <p className="max-w-md text-xs leading-relaxed text-stone-600 dark:text-stone-400">
              Colors are a scientific translation for human eyes, not the animal&apos;s subjective
              experience. Verify each DOI citation before treating any value as confirmed.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="https://github.com/iishanmakkar/through-their-eyes"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] w-fit items-center gap-2 rounded-full border border-stone-900/15 bg-white/75 px-4 py-2 font-mono text-xs font-semibold text-stone-800 transition-all hover:border-amber-600/50 hover:text-amber-900 dark:border-stone-100/15 dark:bg-white/5 dark:text-stone-100 dark:hover:border-amber-300/50 dark:hover:text-amber-200"
            >
              <GitHubIcon className="h-4 w-4" />
              Source on GitHub
            </a>
            <a
              href="https://github.com/iishanmakkar"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] w-fit items-center gap-2 rounded-full border border-stone-900/12 bg-transparent px-4 py-2 font-mono text-xs font-medium text-stone-600 transition-all hover:border-amber-600/50 hover:text-amber-900 dark:border-stone-100/12 dark:text-stone-300 dark:hover:border-amber-300/50 dark:hover:text-amber-200"
            >
              github.com/iishanmakkar
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
