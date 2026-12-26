import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getHumanCondition, humanConditions } from "@/data/human-conditions";
import { HumanConditionView } from "@/components/human-condition-view";
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";

export function generateStaticParams() {
  return humanConditions.map((c) => ({ id: c.id }));
}

function seoTitle(name: string, shortName: string): string {
  const full = `${name} Vision Simulator`;
  if (full.length + 21 <= 62) return full;
  const shorter = `${shortName} Vision Simulator`;
  if (shorter.length + 21 <= 62) return shorter;
  return `${shortName} Simulator`;
}

function seoDescription(c: (typeof humanConditions)[number]): string {
  const suffix = " Interactive simulator.";
  const budget = Math.max(50, 160 - suffix.length);
  let lead = c.summary;
  if (lead.length > budget) {
    lead = `${lead.slice(0, budget - 1).replace(/[\s.,;:—-]+[^\s]*$/, "")}…`;
  }
  return `${lead}${suffix}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const c = getHumanCondition(id);
  if (!c) return { title: "Condition not found", robots: { index: false, follow: true } };

  const title = seoTitle(c.name, c.shortName);
  const description = seoDescription(c);
  const canonicalPath = `/human/${c.id}`;

  return {
    title,
    description,
    keywords: [
      `${c.shortName.toLowerCase()} vision simulator`,
      `how ${c.shortName.toLowerCase()} looks`,
      c.medicalTerm,
      "eye condition simulator",
      "color blindness simulator",
      "myopia simulator",
    ],
    alternates: { canonical: canonicalPath },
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

async function HumanConditionPageInner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const idx = humanConditions.findIndex((c) => c.id === id);
  if (idx === -1) notFound();

  const condition = humanConditions[idx];
  const prevCondition =
    humanConditions[(idx - 1 + humanConditions.length) % humanConditions.length];
  const nextCondition = humanConditions[(idx + 1) % humanConditions.length];

  const relatedIds = [
    ...humanConditions.filter((c) => c.id !== condition.id && c.category === condition.category).slice(0, 2),
    ...humanConditions.filter((c) => c.id !== condition.id && ["myopia", "protanopia", "cataracts", "glaucoma"].includes(c.id)),
  ];
  const seen = new Set<string>([condition.id]);
  const relatedConditions = relatedIds
    .filter((c) => {
      if (seen.has(c.id)) return false;
      seen.add(c.id);
      return true;
    })
    .slice(0, 4);

  const pageUrl = absoluteUrl(`/human/${condition.id}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Human Eye Conditions", item: `${SITE_URL}/#human-eye` },
          { "@type": "ListItem", position: 3, name: condition.name, item: pageUrl },
        ],
      },
      {
        "@type": "MedicalWebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `${seoTitle(condition.name, condition.shortName)} | ${SITE_NAME}`,
        description: seoDescription(condition),
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
        inLanguage: "en-US",
        about: {
          "@type": "MedicalCondition",
          name: condition.name,
          alternateName: condition.medicalTerm,
        },
        citation: {
          "@type": "CreativeWork",
          name: condition.source.title,
          url: condition.source.url,
          datePublished: String(condition.source.year),
        },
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
      <HumanConditionView
        condition={condition}
        prevCondition={prevCondition}
        nextCondition={nextCondition}
        relatedConditions={relatedConditions}
      />
    </>
  );
}

export default function HumanConditionPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-2xl px-4 py-32 text-center text-stone-500">
          Loading simulator…
        </main>
      }
    >
      <HumanConditionPageInner params={params} />
    </Suspense>
  );
}
