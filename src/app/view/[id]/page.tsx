import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSpecies, speciesRegistry } from "@/data/species/registry";
import { SpeciesView } from "@/components/species-view";
import { animalImages } from "@/lib/animal-images";
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";

export function generateStaticParams() {
  return speciesRegistry.map((s) => ({ id: s.id }));
}

const categoryLabel: Record<string, string> = {
  mammal: "Mammals",
  bird: "Birds",
  reptile: "Reptiles",
  amphibian: "Amphibians",
  fish: "Fish",
  insect: "Insects",
};

function seoTitle(name: string, id: string): string {
  if (id === "human") return "Human Vision Baseline — Color & Acuity";
  if (id === "trex") return "T. rex Vision Simulator — How It Saw";
  if (id === "house-mouse") return "Mouse Vision Simulator — How It Sees";
  const withHow = `${name} Vision Simulator — How It Sees`;
  if (withHow.length + 21 <= 62) return withHow;
  const base = `${name} Vision Simulator`;
  if (base.length + 21 <= 62) return base;
  return `${name} Vision`;
}

function seoDescription(species: (typeof speciesRegistry)[number]): string {
  const peaks = species.cones.map((c) => `${c.peakNm} nm`).join(", ");
  const spec = `${species.cones.length} cone${species.cones.length === 1 ? "" : "s"} (${peaks}), ${species.acuity.value} cpd, ${species.fieldOfView.horizontal}° FOV.`;
  const suffix = " Interactive simulator.";
  const budget = Math.max(40, 160 - spec.length - suffix.length - 1);
  let lead = species.summary;
  if (lead.length > budget) {
    lead = `${lead.slice(0, budget - 1).replace(/[\s.,;:—-]+[^\s]*$/, "")}…`;
  }
  const combined = `${lead} ${spec}${suffix}`;
  return combined.length <= 160 ? combined : `${lead} ${spec}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const species = getSpecies(id);
  if (!species) {
    return {
      title: "Species not found",
      robots: { index: false, follow: true },
    };
  }

  const title = seoTitle(species.name, species.id);
  const description = seoDescription(species);
  const canonicalPath = `/view/${species.id}`;
  const lower = species.name.toLowerCase();
  const article = /^[aeiou]/i.test(lower) ? "an" : "a";

  // Notice: openGraph.images / twitter.images are intentionally omitted here so
  // Next.js automatically wires the colocated dynamic opengraph-image.tsx (1200x630).
  return {
    title,
    description,
    keywords: [
      `${lower} vision simulator`,
      `how ${article} ${lower} sees`,
      `${lower} color vision`,
      `${lower} eyes`,
      species.scientificName,
      `${species.category} vision`,
      "animal vision simulator",
    ],
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: absoluteUrl(canonicalPath),
      type: "article",
      siteName: SITE_NAME,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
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

  const pageUrl = absoluteUrl(`/view/${species.id}`);
  const img = animalImages[species.id];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: SITE_NAME,
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: categoryLabel[species.category] ?? species.category,
            item: `${SITE_URL}/#species`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: species.name,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `${seoTitle(species.name, species.id)} | ${SITE_NAME}`,
        description: seoDescription(species),
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
        inLanguage: "en-US",
        about: {
          "@type": "Taxon",
          name: species.name,
          scientificName: species.scientificName,
        },
        ...(img
          ? {
              primaryImageOfPage: {
                "@type": "ImageObject",
                url: img.src.startsWith("/") ? absoluteUrl(img.src) : img.src,
                creditText: img.credit,
              },
            }
          : {}),
        citation: species.citations.map((c) => ({
          "@type": "ScholarlyArticle",
          name: c.title,
          author: c.authors.map((a) => ({ "@type": "Person", name: a })),
          datePublished: String(c.year),
          identifier: c.doi,
          url: `https://doi.org/${c.doi}`,
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <SpeciesView
        species={species}
        speciesId={id}
        prevSpecies={prevSpecies}
        nextSpecies={nextSpecies}
        relatedSpecies={relatedSpecies}
      />
    </>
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
