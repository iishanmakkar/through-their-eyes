export const SITE_NAME = "Through Their Eyes";
export const SITE_TAGLINE = "Animal Vision Simulator";
export const SITE_DESCRIPTION =
  "See the world through 68 animal eyes — dogs, cats, honey bees, eagles, owls, sharks, and dinosaurs. Free real-time WebGL simulator of color, sharpness, field of view, and dim light built on Crossref-verified vision science.";
export const AUTHOR_NAME = "Ishan Makkar";
export const GITHUB_URL = "https://github.com/iishanmakkar";
export const REPO_URL = "https://github.com/iishanmakkar/through-their-eyes";

const FALLBACK_PRODUCTION_URL = "https://through-their-eyes-lime.vercel.app";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : FALLBACK_PRODUCTION_URL)
).replace(/\/$/, "");

export const SITE_LAST_UPDATED = new Date("2026-12-25");

export const HOME_FAQS = [
  {
    question: "How do dogs actually see color?",
    answer:
      "Dogs are dichromats with two types of cone photoreceptors peaking near 432 nm (blue) and 555 nm (yellow-green). They see blues and yellows clearly, while reds and greens blend together as muted yellows, browns, and grays. They also have lower spatial acuity (typically ~12–16 cpd, breed range 5.5–19.5 cpd, vs ~60 cpd in humans) but better sensitivity in dim light.",
  },
  {
    question: "Can honey bees see ultraviolet light?",
    answer:
      "Yes. Honey bees are trichromats whose three photoreceptors peak near 344 nm (ultraviolet), 436 nm (blue), and 544 nm (green), and they cannot perceive pure red. Because standard computer displays cannot emit ultraviolet light, Through Their Eyes clearly explains UV vision without faking invisible UV patterns from ordinary RGB photos.",
  },
  {
    question: "How accurate are these animal vision simulations?",
    answer:
      "Every simulation is a scientific approximation built from published cone peak wavelengths, spatial acuity (cycles per degree), field-of-view estimates, and low-light parameters across 68 species with Crossref-verified peer-reviewed DOIs. Each effect is labelled MEASURED, ESTIMATED, INFERRED, or UNKNOWN — unknown effects are skipped rather than invented, and colors are translated for human eyes rather than literal subjective animal experience.",
  },
  {
    question: "Do my photos or live camera feed leave my device?",
    answer:
      "No. Every image and live webcam frame is processed 100% locally in your browser using WebGL2 (with a CPU canvas fallback). Nothing is ever uploaded to a server or stored remotely.",
  },
  {
    question: "How does the simulator model dinosaurs like T. rex?",
    answer:
      "Dinosaur entries are explicitly labelled INFERRED because fossilized retinas rarely preserve cone pigments. Parameters are conservatively inferred from phylogenetic bracketing with living archosaurs (birds and crocodilians), orbit geometry, and published paleobiology papers.",
  },
  {
    question: "How does myopia differ from hyperopia (hypermetropia)?",
    answer:
      "In myopia (nearsightedness), light focuses in front of the retina so distant objects blur while close objects remain clear. In hyperopia / hypermetropia (farsightedness), light focuses behind the retina so close-up reading and near focus blur more easily (though higher prescriptions can blur all distances). Our Human Eye Conditions section lets you slide both prescriptions interactively.",
  },
  {
    question: "How are color blindness and eye diseases simulated?",
    answer:
      "Color vision deficiencies (protanopia, deuteranopia, tritanopia, protanomaly, deuteranomaly) use the published Machado, Oliveira & Fernandes (2009) linearized sRGB matrices. Eye diseases such as cataracts (haze, yellowing, glare), glaucoma and retinitis pigmentosa (peripheral tunnel vision), macular degeneration / AMD (central scotoma and wavy distortion), diabetic retinopathy (patchy blotches), and floaters are rendered in real time as educational approximations — never as medical diagnoses.",
  },
] as const;

export function absoluteUrl(path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? SITE_URL : `${SITE_URL}${normalized}`;
}

export function wavelengthToHex(nm: number): string {
  if (nm < 380) return "#8b5cf6"; // UV
  if (nm < 440) return "#6366f1"; // violet-indigo
  if (nm < 485) return "#3b82f6"; // blue
  if (nm < 510) return "#06b6d4"; // cyan
  if (nm < 550) return "#22c55e"; // green
  if (nm < 580) return "#eab308"; // yellow
  if (nm < 610) return "#f97316"; // orange
  return "#ef4444"; // red
}
