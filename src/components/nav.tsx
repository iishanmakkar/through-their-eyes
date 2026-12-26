"use client";

import Link from "next/link";
import React from "react";
import { useTheme } from "@/components/theme-provider";
import { Sun, Moon, MonitorSmartphone, Menu, X } from "lucide-react";
import { GitHubIcon } from "@/components/github-icon";
import { BrandLogo } from "@/components/brand-logo";

const REPO_URL = "https://github.com/iishanmakkar/through-their-eyes";

const icons: Record<string, React.ElementType> = {
  light: Sun,
  dark: Moon,
  system: MonitorSmartphone,
};

interface NavProps {
  isScrolled?: boolean;
  /** When positioned over the dark full-bleed wildlife hero before scrolling */
  overDarkHero?: boolean;
}

export function Nav({ isScrolled = false, overDarkHero = false }: NavProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [open, setOpen] = React.useState(false);
  const closeRef = React.useRef<HTMLButtonElement>(null);

  const handleClick = () => {
    setTheme((t) => {
      if (t === "light") return "dark";
      if (t === "dark") return "system";
      return "light";
    });
  };

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const Icon = icons[theme];
  const themeLabel = `Theme: ${theme} (showing ${resolvedTheme}). Activate to change.`;
  const heroMode = overDarkHero && !isScrolled;

  return (
    <>
      <nav
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          heroMode
            ? "border-b border-white/10 bg-stone-950/30 text-white backdrop-blur-md"
            : "border-b border-stone-900/10 bg-[#f6f3ec]/88 text-stone-900 backdrop-blur-xl shadow-[0_8px_30px_-24px_rgba(27,24,19,0.35)] dark:border-stone-100/10 dark:bg-[#0f0d0c]/88 dark:text-stone-50"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-8 lg:px-12">
          <Link
            href="/"
            className="group flex items-center gap-3"
            onClick={() => setOpen(false)}
            aria-label="Through Their Eyes — home"
          >
            <BrandLogo
              variant={heroMode ? "dark" : "auto"}
              className="h-10 w-10 shrink-0 drop-shadow-[0_2px_10px_rgba(245,158,11,0.28)] transition-transform duration-300 group-hover:scale-105 group-hover:rotate-[4deg]"
            />
            <span className="flex flex-col leading-none">
              <span className="font-serif text-[21px] font-medium leading-none tracking-tight">
                Through Their Eyes
              </span>
              <span
                className={`mt-1 hidden font-mono text-[8px] font-semibold uppercase tracking-[0.28em] sm:inline ${
                  heroMode
                    ? "text-amber-200/80"
                    : "text-amber-800/75 dark:text-amber-300/75"
                }`}
              >
                Animal Vision Atlas
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-7 md:flex">
            <Link
              href="/#species"
              className={`font-mono text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors hover:underline hover:underline-offset-4 ${
                heroMode
                  ? "text-white/85 hover:text-amber-200"
                  : "text-stone-600 hover:text-stone-950 dark:text-stone-300 dark:hover:text-amber-200"
              }`}
            >
              Species
            </Link>
            <Link
              href="/#human-eye"
              className={`font-mono text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors hover:underline hover:underline-offset-4 ${
                heroMode
                  ? "text-white/85 hover:text-amber-200"
                  : "text-stone-600 hover:text-stone-950 dark:text-stone-300 dark:hover:text-amber-200"
              }`}
            >
              Eye Conditions
            </Link>
            <Link
              href="/#how-it-works"
              className={`font-mono text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors hover:underline hover:underline-offset-4 ${
                heroMode
                  ? "text-white/85 hover:text-amber-200"
                  : "text-stone-600 hover:text-stone-950 dark:text-stone-300 dark:hover:text-amber-200"
              }`}
            >
              Method
            </Link>
            <Link
              href="/view/dog"
              className={`font-mono text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors hover:underline hover:underline-offset-4 ${
                heroMode
                  ? "text-amber-200 hover:text-amber-100"
                  : "text-amber-800 hover:text-amber-950 dark:text-amber-300 dark:hover:text-amber-200"
              }`}
            >
              Simulator
            </Link>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                heroMode
                  ? "border-white/25 bg-white/10 text-white hover:border-amber-300/60 hover:text-amber-200"
                  : "border-stone-900/15 bg-white/60 text-stone-700 hover:border-stone-900/40 dark:border-stone-100/20 dark:bg-white/5 dark:text-stone-200 dark:hover:border-amber-300/50 dark:hover:text-amber-200"
              }`}
              aria-label="Source code on GitHub — through-their-eyes"
              title="Source on GitHub"
            >
              <GitHubIcon className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={handleClick}
              className={`flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                heroMode
                  ? "border-white/25 bg-white/10 text-white hover:border-white/50 hover:bg-white/20"
                  : "border-stone-900/15 bg-white/60 text-stone-700 hover:border-stone-900/40 dark:border-stone-100/20 dark:bg-white/5 dark:text-stone-200 dark:hover:border-stone-100/45"
              }`}
              aria-label={themeLabel}
              title={themeLabel}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{theme}</span>
            </button>
          </div>

          <div className="md:hidden">
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                heroMode
                  ? "border-white/30 bg-white/10 text-white"
                  : "border-stone-900/20 text-stone-700 dark:border-stone-100/20 dark:text-stone-200"
              }`}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </nav>

      {open && (
        <div className="fixed inset-0 z-[60] md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-stone-950/55 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div
            id="mobile-menu"
            className="drawer-in absolute inset-y-0 right-0 flex w-full max-w-sm flex-col border-l border-stone-900/10 bg-[#f6f3ec] p-6 shadow-2xl dark:border-stone-100/10 dark:bg-[#14110f]"
          >
            <div className="mb-10 flex items-center justify-between">
              <span className="flex items-center gap-2.5">
                <BrandLogo className="h-9 w-9 shrink-0" />
                <span className="font-serif text-xl font-medium text-stone-900 dark:text-stone-50">
                  Through Their Eyes
                </span>
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-900/20 text-stone-700 dark:border-stone-100/20 dark:text-stone-200"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex flex-col" aria-label="Mobile">
              <Link
                href="/#species"
                className="border-b border-stone-900/10 py-4 font-serif text-2xl text-stone-900 dark:border-stone-100/10 dark:text-stone-50"
                onClick={() => setOpen(false)}
              >
                Species index
              </Link>
              <Link
                href="/#how-it-works"
                className="border-b border-stone-900/10 py-4 font-serif text-2xl text-stone-900 dark:border-stone-100/10 dark:text-stone-50"
                onClick={() => setOpen(false)}
              >
                Method &amp; science
              </Link>
              <Link
                href="/#human-eye"
                className="border-b border-stone-900/10 py-4 font-serif text-2xl text-stone-900 dark:border-stone-100/10 dark:text-stone-50"
                onClick={() => setOpen(false)}
              >
                Human eye conditions
              </Link>
              <Link
                href="/view/dog"
                className="border-b border-stone-900/10 py-4 font-serif text-2xl text-amber-800 dark:border-stone-100/10 dark:text-amber-300"
                onClick={() => setOpen(false)}
              >
                Launch simulator
              </Link>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 border-b border-stone-900/10 py-4 font-serif text-xl text-stone-700 dark:border-stone-100/10 dark:text-stone-200"
                onClick={() => setOpen(false)}
              >
                <GitHubIcon className="h-5 w-5" />
                Source on GitHub
              </a>
            </nav>

            <div className="mt-auto border-t border-stone-900/10 pt-5 dark:border-stone-100/10">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm text-stone-600 dark:text-stone-300">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {theme} <span className="text-stone-400">({resolvedTheme})</span>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={handleClick}
                  className="min-h-[40px] rounded-full border border-stone-900/20 px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-900 dark:border-stone-100/20 dark:text-stone-100"
                  aria-label={themeLabel}
                >
                  Switch
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
