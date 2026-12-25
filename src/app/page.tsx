import { speciesRegistry, allCategories } from "@/data/species/registry";
import { SpeciesExplorer } from "@/components/species-explorer";

const DINO_IDS = new Set([
  "trex",
  "triceratops",
  "stegosaurus",
  "velociraptor",
  "brachiosaurus",
]);

export default function PickerPage() {
  const categories = allCategories();
  const stats = {
    totalSpecies: speciesRegistry.length,
    totalCategories: categories.length,
    speciesWithCitations: speciesRegistry.filter((s) => s.citations.length > 0).length,
    dinoCount: speciesRegistry.filter((s) => DINO_IDS.has(s.id)).length,
  };

  return (
    <SpeciesExplorer
      species={speciesRegistry}
      categories={categories}
      stats={stats}
    />
  );
}
