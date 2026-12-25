import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSpecies, speciesRegistry } from "@/data/species/registry";
import { SpeciesView } from "@/components/species-view";

export function generateStaticParams() {
  return speciesRegistry.map((s) => ({ id: s.id }));
}

function metaTitle(name: string, id: string): string {
  if (id === "human") return "Through human eyes — Through Their Eyes";
  const label = id === "house-mouse" ? "mouse" : id === "trex" ? "Tyrannosaurus rex" : name.toLowerCase();
  const article = /^[aeiou]/i.test(label) ? "an" : "a";
  return `Through the eyes of ${article} ${label} — Through Their Eyes`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const species = getSpecies(id);
  if (!species) return { title: "Species not found — Through Their Eyes" };
  const title = metaTitle(species.name, species.id);
  const description = `${species.summary} Scientific approximation based on photoreceptor research.`;
  const ogImg =
    species.id === "trex" ? "/images/species/trex.jpg" : "/images/hero-wildlife.jpg";
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [{ url: ogImg, width: 1408, height: 768, alt: `${species.name} vision simulation` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImg],
    },
  };
}

async function SpeciesPageInner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const idx = speciesRegistry.findIndex((s) => s.id === id);
  if (idx === -1) notFound();

  const species = speciesRegistry[idx];
  const prevSpecies =
    speciesRegistry[(idx - 1 + speciesRegistry.length) % speciesRegistry.length];
  const nextSpecies = speciesRegistry[(idx + 1) % speciesRegistry.length];

  // Pick 4 interesting comparison species (same category first, then iconic contrasts)
  const sameCategory = speciesRegistry.filter(
    (s) => s.id !== species.id && s.category === species.category
  );
  const contrastIds = ["dog", "honey-bee", "bald-eagle", "barn-owl", "shark", "trex"];
  const contrasts = contrastIds
    .map((cid) => getSpecies(cid))
    .filter((s): s is NonNullable<typeof s> => !!s && s.id !== species.id);

  const seen = new Set<string>([species.id]);
  const relatedSpecies = [...sameCategory.slice(0, 2), ...contrasts]
    .filter((s) => {
      if (seen.has(s.id)) return false;
      seen.add(s.id);
      return true;
    })
    .slice(0, 4);

  return (
    <SpeciesView
      species={species}
      speciesId={id}
      prevSpecies={prevSpecies}
      nextSpecies={nextSpecies}
      relatedSpecies={relatedSpecies}
    />
  );
}

export default function SpeciesPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-2xl px-4 py-32 text-center text-stone-500">
          Loading species…
        </main>
      }
    >
      <SpeciesPageInner params={params} />
    </Suspense>
  );
}
