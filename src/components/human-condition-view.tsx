"use client";

import Link from "next/link";
import type { HumanCondition } from "@/data/human-conditions";
import { Nav } from "@/components/nav";
import { HumanVisionViewer } from "@/components/human-vision-viewer";
import { GitHubIcon } from "@/components/github-icon";
import { ArrowLeft, ArrowRight, ExternalLink, Info, ShieldAlert, Eye } from "lucide-react";

const QUICK_SWITCH = [
  { id: "normal", label: "20/20" },
  { id: "myopia", label: "Myopia" },
  { id: "hyperopia", label: "Hyperopia" },
  { id: "astigmatism", label: "Astigmatism" },
  { id: "protanopia", label: "Protanopia" },
  { id: "deuteranopia", label: "Deuteranopia" },
  { id: "tritanopia", label: "Tritanopia" },
  { id: "cataracts", label: "Cataracts" },
  { id: "glaucoma", label: "Glaucoma" },
  { id: "macular-degeneration", label: "AMD" },
  { id: "diabetic-retinopathy", label: "Diabetic Ret." },
  { id: "retinitis-pigmentosa", label: "RP" },
  { id: "floaters", label: "Floaters" },
];

const categoryLabel: Record<string, string> = {
  refractive: "Refractive Error",
  color: "Color Vision Deficiency",
  disease: "Eye Disease / Condition",
};

export function HumanConditionView({
  condition,
  prevCondition,
  nextCondition,
  relatedConditions,
}: {
  condition: HumanCondition;
  prevCondition: HumanCondition;
  nextCondition: HumanCondition;
  relatedConditions: HumanCondition[];
}) {
  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <Nav isScrolled />

      <div
        className="ambient-animals-bg pointer-events-none fixed inset-0 z-0 opacity-[0.07] dark:opacity-[0.2]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#f6f3ec]/94 via-[#f6f3ec]/88 to-[#f6f3ec]/96 dark:from-[#0f0d0c]/86 dark:via-[#0f0d0c]/78 dark:to-[#0f0d0c]/92"
        aria-hidden="true"
      />

      {/* Cinematic banner header */}
      <header className="relative z-10 overflow-hidden border-b border-stone-900/10 bg-[#0d0f0d] pt-20 text-white dark:border-stone-100/10">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background: `radial-gradient(circle at 82% 28%, ${condition.accentHex}55 0%, transparent 55%)`,
          }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-6 md:px-8 lg:px-12">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/#human-eye"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-black/30 px-4 py-1.5 text-xs font-medium text-stone-100 backdrop-blur-md transition-colors hover:border-amber-300/50 hover:text-amber-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> All human eye conditions
            </Link>
            <div className="flex items-center gap-2">
              <Link
                href={`/human/${prevCondition.id}`}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-3 py-1 text-xs text-stone-200 backdrop-blur-md transition-colors hover:border-white/40 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{prevCondition.shortName}</span>
              </Link>
              <Link
                href={`/human/${nextCondition.id}`}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-3 py-1 text-xs text-stone-200 backdrop-blur-md transition-colors hover:border-white/40 hover:text-white"
              >
                <span className="hidden sm:inline">{nextCondition.shortName}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="max-w-3xl">
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-amber-300 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-stone-950">
                {categoryLabel[condition.category]}
              </span>
              <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-stone-200">
                Educational approximation
              </span>
            </div>
            <h1 className="font-serif text-3xl font-medium tracking-tight text-[#faf8f3] sm:text-4xl md:text-5xl">
              {condition.name}
            </h1>
            <p className="mt-1 font-serif text-base italic text-stone-300">
              {condition.medicalTerm}
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-200/90 md:text-base">
              {condition.summary}
            </p>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 md:px-8 lg:px-12 lg:py-12">
        {/* Quick switch strip */}
        <div className="mb-6 flex flex-wrap items-center gap-2 pb-1">
          <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-400">
            Quick switch
          </span>
          {QUICK_SWITCH.map((q) => {
            const active = q.id === condition.id;
            return (
              <Link
                key={q.id}
                href={`/human/${q.id}`}
                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                  active
                    ? "border-transparent bg-stone-900 text-[#faf8f3] dark:bg-amber-300 dark:text-stone-950"
                    : "border-stone-900/12 bg-white/75 text-stone-700 hover:border-amber-600/50 dark:border-stone-100/15 dark:bg-stone-900/65 dark:text-stone-200 dark:hover:border-amber-300/50"
                }`}
              >
                {q.label}
              </Link>
            );
          })}
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <HumanVisionViewer key={condition.id} condition={condition} />
          </div>

          {/* Right-hand clinical / educational panel */}
          <aside className="space-y-4">
            <div className="glass rounded-3xl p-6">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-300" aria-hidden="true" />
                <div>
                  <h2 className="font-serif text-lg font-medium text-stone-900 dark:text-stone-50">
                    Educational disclaimer
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                    This is an illustrative approximation — <strong>not</strong> a medical test,
                    prescription, or diagnosis. Real perception varies widely from person to person.
                    Consult an optometrist or ophthalmologist for any vision changes.
                  </p>
                </div>
              </div>
            </div>

            <div className="glass rounded-3xl p-6">
              <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300">
                <Eye className="h-4 w-4" aria-hidden="true" />
                <h2 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-50">
                  How it affects sight
                </h2>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                {condition.howItFeels}
              </p>
            </div>

            <div className="glass rounded-3xl p-6">
              <div className="flex items-center gap-2 text-sky-700 dark:text-sky-300">
                <Info className="h-4 w-4" aria-hidden="true" />
                <h2 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-50">
                  Optical / retinal mechanism
                </h2>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                {condition.mechanism}
              </p>
              <div className="mt-4 rounded-2xl border border-stone-900/10 bg-stone-900/[0.03] px-4 py-3 dark:border-white/10 dark:bg-white/[0.04]">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
                  Estimated prevalence
                </p>
                <p className="mt-1 text-sm font-medium text-stone-900 dark:text-stone-100">
                  {condition.prevalence}
                </p>
              </div>
            </div>

            <div className="glass rounded-3xl p-6">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">
                Reference &amp; model source
              </p>
              <p className="mt-2 text-sm font-medium text-stone-900 dark:text-stone-100">
                {condition.source.title}
              </p>
              <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                {condition.source.authorsOrOrg} ({condition.source.year})
                {condition.source.doi ? ` · DOI: ${condition.source.doi}` : ""}
              </p>
              <a
                href={condition.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-amber-800 hover:underline dark:text-amber-300"
              >
                Open source
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </aside>
        </div>

        {/* Related conditions */}
        <section className="mt-16 border-t border-stone-900/10 pt-10 dark:border-stone-100/10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-800 dark:text-amber-300">
                Keep exploring
              </p>
              <h2 className="mt-1 font-serif text-2xl font-medium text-stone-900 dark:text-stone-50 md:text-3xl">
                Compare with other eye conditions
              </h2>
            </div>
            <Link
              href="/#species"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 hover:underline dark:text-amber-300"
            >
              Or explore 68 animal eyes
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedConditions.map((rel) => (
              <Link
                key={rel.id}
                href={`/human/${rel.id}`}
                className="glass group rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:border-amber-600/40 dark:hover:border-amber-300/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    {rel.category}
                  </span>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: rel.accentHex }} />
                </div>
                <h3 className="mt-2 font-serif text-lg font-medium text-stone-900 dark:text-stone-50">
                  {rel.shortName}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-stone-600 dark:text-stone-300">
                  {rel.summary}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-stone-900/10 bg-[#efeae0]/80 py-8 backdrop-blur-sm dark:border-stone-100/10 dark:bg-[#14110f]/85">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 text-xs text-stone-500 dark:text-stone-400 sm:flex-row sm:items-center md:px-8 lg:px-12">
          <p>Through Their Eyes · educational visual approximation · processed locally on your device</p>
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
    </div>
  );
}
