"use client";

import { Search, X } from "lucide-react";

export function SearchBar({
  value,
  onChange,
  placeholder = "Search by common or scientific name…",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative w-full">
      <Search
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.currentTarget.value)}
        placeholder={placeholder}
        className="min-h-[46px] w-full rounded-full border border-stone-900/15 bg-white/85 py-2.5 pl-11 pr-10 text-sm text-stone-900 shadow-sm placeholder:text-stone-400 backdrop-blur-sm transition-all focus:border-amber-600/60 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-stone-100/15 dark:bg-stone-900/75 dark:text-stone-50 dark:placeholder:text-stone-500 dark:focus:border-amber-300/60 [&::-webkit-search-cancel-button]:hidden"
        aria-label="Search species"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-stone-400 transition-colors hover:bg-stone-900/10 hover:text-stone-700 dark:hover:bg-white/10 dark:hover:text-stone-100"
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
