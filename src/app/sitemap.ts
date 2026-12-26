import type { MetadataRoute } from "next";
import { speciesRegistry } from "@/data/species/registry";
import { humanConditions } from "@/data/human-conditions";
import { SITE_LAST_UPDATED, absoluteUrl } from "@/lib/site";

const TOP_SPECIES = new Set([
  "dog",
  "cat",
  "honey-bee",
  "bald-eagle",
  "barn-owl",
  "shark",
  "trex",
  "mantis-shrimp",
  "horse",
  "cow",
  "chimpanzee",
  "goldfish",
  "dragonfly",
  "monarch-butterfly",
  "common-cuttlefish",
]);

const TOP_CONDITIONS = new Set([
  "myopia",
  "hyperopia",
  "astigmatism",
  "protanopia",
  "deuteranopia",
  "tritanopia",
  "cataracts",
  "glaucoma",
  "macular-degeneration",
]);

export default function sitemap(): MetadataRoute.Sitemap {
  const homeEntry: MetadataRoute.Sitemap[number] = {
    url: absoluteUrl("/"),
    lastModified: SITE_LAST_UPDATED,
    changeFrequency: "weekly",
    priority: 1,
    images: [absoluteUrl("/images/hero-wildlife.jpg")],
  };

  const speciesEntries: MetadataRoute.Sitemap = speciesRegistry.map((s) => ({
    url: absoluteUrl(`/view/${s.id}`),
    lastModified: SITE_LAST_UPDATED,
    changeFrequency: "monthly",
    priority: TOP_SPECIES.has(s.id) ? 0.9 : 0.8,
  }));

  const humanEntries: MetadataRoute.Sitemap = humanConditions.map((c) => ({
    url: absoluteUrl(`/human/${c.id}`),
    lastModified: SITE_LAST_UPDATED,
    changeFrequency: "monthly",
    priority: TOP_CONDITIONS.has(c.id) ? 0.9 : 0.8,
  }));

  return [homeEntry, ...speciesEntries, ...humanEntries];
}
