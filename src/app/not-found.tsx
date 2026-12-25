import Link from "next/link";
import { Eye, ArrowRight } from "lucide-react";
import { Nav } from "@/components/nav";
import { speciesRegistry } from "@/data/species/registry";

const QUICK_PICKS = [
  { id: "dog", label: "Dog" },
  { id: "cat", label: "Cat" },
  { id: "honey-bee", label: "Honey Bee" },
  { id: "bald-eagle", label: "Bald Eagle" },
  { id: "barn-owl", label: "Barn Owl" },
  { id: "trex", label: "T. rex" },
];

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#0a0d0b] text-white">
      <Nav overDarkHero />

      {/* Full-bleed animal background (big cat eye + blue morpho butterflies) */}
      <div
        className="ambient-animals-bg pointer-events-none absolute inset-0 z-0 scale-[1.02] opacity-85"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-t from-[#090c0a]/92 via-[#090c0a]/55 to-[#090c0a]/65"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-r from-[#090c0a]/70 via-transparent to-[#090c0a]/60"
        aria-hidden="true"
      />

      <main className="relative z-10 mx-auto flex flex-1 w-full max-w-2xl flex-col items-center justify-center px-4 pb-16 pt-28 text-center">
        <div className="w-full rounded-[2rem] border border-white/15 bg-black/45 p-8 shadow-2xl backdrop-blur-md sm:p-12">
          <span className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-amber-300/40 bg-amber-300/10">
            <Eye className="h-7 w-7 text-amber-200" aria-hidden="true" />
          </span>

          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-200/90">
            404 · Out of range
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium leading-tight tracking-tight text-[#faf8f3] sm:text-5xl">
            Nothing here — at any wavelength
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-stone-200/90 sm:text-base">
            That page or species isn&apos;t in the atlas. Jump straight into one of our{" "}
            {speciesRegistry.length} simulated animal eyes below, from the honey bee to the{" "}
            <em className="font-serif italic">Tyrannosaurus rex</em>.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
            {QUICK_PICKS.map((p) => (
              <Link
                key={p.id}
                href={`/view/${p.id}`}
                className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-stone-100 backdrop-blur-sm transition-all hover:border-amber-300/60 hover:bg-amber-300/20 hover:text-amber-100"
              >
                {p.label}
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-amber-300 px-7 py-3 text-sm font-semibold text-stone-950 shadow-lg transition-all hover:bg-amber-200 active:scale-[0.98] sm:w-auto"
            >
              Back to the species index
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
