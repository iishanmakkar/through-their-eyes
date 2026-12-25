import Link from "next/link";
import { Eye } from "lucide-react";
import { Nav } from "@/components/nav";
import { speciesRegistry } from "@/data/species/registry";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <Nav isScrolled />
      <div
        className="ambient-animals-bg pointer-events-none fixed inset-0 -z-10 opacity-10 dark:opacity-25"
        aria-hidden="true"
      />
      <main className="mx-auto flex flex-1 max-w-2xl flex-col items-center justify-center px-4 py-28 text-center">
        <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-amber-700/30 bg-amber-500/10 dark:border-amber-300/30 dark:bg-amber-300/10">
          <Eye className="h-7 w-7 text-amber-800 dark:text-amber-200" aria-hidden="true" />
        </span>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.26em] text-stone-400">
          404
        </p>
        <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-stone-900 dark:text-stone-50 sm:text-5xl">
          Nothing here — at any wavelength
        </h1>
        <p className="mt-4 max-w-sm leading-relaxed text-stone-600 dark:text-stone-300">
          That species isn&apos;t in the atlas yet. Browse all {speciesRegistry.length} that are,
          from the honey bee to the Tyrannosaurus rex.
        </p>
        <Link href="/" className="btn-primary mt-8">
          Back to the species index
        </Link>
      </main>
    </div>
  );
}
