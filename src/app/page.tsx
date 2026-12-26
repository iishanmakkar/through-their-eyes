import type { Metadata } from "next";
import { speciesRegistry, allCategories } from "@/data/species/registry";
import { humanConditions } from "@/data/human-conditions";
import { SpeciesExplorer } from "@/components/species-explorer";
import {
  AUTHOR_NAME,
  GITHUB_URL,
  HOME_FAQS,
  REPO_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
} from "@/lib/site";

const DINO_IDS = new Set([
  "trex",
  "triceratops",
  "stegosaurus",
  "velociraptor",
  "brachiosaurus",
]);

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function PickerPage() {
  const categories = allCategories();
  const stats = {
    totalSpecies: speciesRegistry.length,
    totalCategories: categories.length,
    speciesWithCitations: speciesRegistry.filter((s) => s.citations.length > 0).length,
    dinoCount: speciesRegistry.filter((s) => DINO_IDS.has(s.id)).length,
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        inLanguage: "en-US",
        author: {
          "@type": "Person",
          name: AUTHOR_NAME,
          url: GITHUB_URL,
          sameAs: [GITHUB_URL, REPO_URL],
        },
      },
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#app`,
        name: `${SITE_NAME} — Animal Vision Simulator`,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Any (Web Browser with WebGL2 / Canvas)",
        browserRequirements: "Requires JavaScript. Optional camera access stays 100% local.",
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        image: absoluteUrl("/images/hero-wildlife.jpg"),
        author: {
          "@type": "Person",
          name: AUTHOR_NAME,
          url: GITHUB_URL,
        },
        sameAs: [REPO_URL],
      },
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/#collection`,
        name: "68 Animal Eyes & 17 Human Eye Conditions — Vision Atlas",
        url: SITE_URL,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: {
          "@type": "Thing",
          name: "Animal vision, visual acuity, color blindness, and human eye conditions",
        },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: speciesRegistry.length + humanConditions.length,
          itemListElement: [
            ...speciesRegistry.map((s, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              name: `${s.name} Vision Simulator`,
              url: absoluteUrl(`/view/${s.id}`),
            })),
            ...humanConditions.map((c, idx) => ({
              "@type": "ListItem",
              position: speciesRegistry.length + idx + 1,
              name: `${c.name} Vision Simulator`,
              url: absoluteUrl(`/human/${c.id}`),
            })),
          ],
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        mainEntity: HOME_FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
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
      <SpeciesExplorer
        species={speciesRegistry}
        categories={categories}
        stats={stats}
      />
    </>
  );
}
