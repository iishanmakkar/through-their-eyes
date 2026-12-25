"use client";

import type { Category } from "@/types/species";

export type FilterValue = Category | "all" | "dinosaurs";

const categoryLabel: Record<Category, string> = {
  mammal: "Mammals",
  bird: "Birds",
  reptile: "Reptiles",
  amphibian: "Amphibians",
  fish: "Fish",
  insect: "Insects",
};

interface FilterPillsProps {
  categories: Category[];
  selected: FilterValue;
  onChange: (value: FilterValue) => void;
  counts?: Partial<Record<FilterValue, number>>;
}

export function FilterPills({ categories, selected, onChange, counts }: FilterPillsProps) {
  const pillClass = (active: boolean) =>
    `inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all ${
      active
        ? "border-transparent bg-stone-900 text-[#faf8f3] shadow-sm dark:bg-amber-300 dark:text-stone-950"
        : "border-stone-900/15 bg-white/80 text-stone-700 backdrop-blur-sm hover:border-stone-900/35 hover:bg-white dark:border-stone-100/15 dark:bg-stone-900/70 dark:text-stone-200 dark:hover:border-stone-100/35 dark:hover:bg-stone-800"
    }`;

  const countBadge = (active: boolean, value: number | undefined) =>
    typeof value === "number" ? (
      <span
        className={`font-mono text-[10px] ${
          active ? "opacity-75" : "text-stone-400 dark:text-stone-500"
        }`}
      >
        {value}
      </span>
    ) : null;

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter species by class">
      <button type="button" onClick={() => onChange("all")} aria-pressed={selected === "all"} className={pillClass(selected === "all")}>
        <span>All</span>
        {countBadge(selected === "all", counts?.all)}
      </button>
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          onClick={() => onChange(category)}
          aria-pressed={selected === category}
          className={pillClass(selected === category)}
        >
          <span>{categoryLabel[category]}</span>
          {countBadge(selected === category, counts?.[category])}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onChange("dinosaurs")}
        aria-pressed={selected === "dinosaurs"}
        className={pillClass(selected === "dinosaurs")}
      >
        <span>Dinosaurs</span>
        {countBadge(selected === "dinosaurs", counts?.dinosaurs)}
      </button>
    </div>
  );
}
