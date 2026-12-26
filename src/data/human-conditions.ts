export type HumanConditionCategory = "refractive" | "color" | "disease";

export interface ConditionSource {
  title: string;
  authorsOrOrg: string;
  year: number;
  url: string;
  doi?: string;
}

export interface ConditionShaderParams {
  /** Linearized sRGB 3x3 matrix (row-major) for full severity=1.0; blended from identity */
  colorMatrix?: readonly [
    number, number, number,
    number, number, number,
    number, number, number,
  ];
  /** Uniform optical defocus blur factor (0..1 -> scaled in shader by width) */
  uniformBlur?: number;
  /** Zone-based defocus blur (myopia: far/top blurs more; hyperopia/presbyopia: near/bottom blurs more) */
  zoneBlur?: "far" | "near";
  /** Anisotropic directional blur for astigmatism (0..1) */
  directionalBlur?: number;
  /** Angle of astigmatism axis in radians */
  astigmatismAngle?: number;
  /** Milky veil haze & forward scatter (cataracts) */
  haze?: number;
  /** Lens yellowing warmth (cataracts) */
  yellowTint?: number;
  /** Highlight bloom / glare washout */
  glare?: number;
  /** Contrast compression (0..1) */
  contrastLoss?: number;
  /** Peripheral tunnel vision darkening (glaucoma / RP) */
  tunnel?: number;
  /** Central scotoma blur + dimming (AMD) */
  scotoma?: number;
  /** Wavy metamorphopsia distortion inside central field (AMD) */
  warp?: number;
  /** Patchy blotchy retinal scotomas (diabetic retinopathy) */
  blotches?: number;
  /** Drifting translucent vitreous opacities (floaters) */
  floaters?: number;
  /** Desaturation (0..1, full = grayscale) */
  desaturate?: number;
  /** Night dimness / rod-loss darkening */
  nightDim?: number;
}

export interface HumanCondition {
  id: string;
  name: string;
  shortName: string;
  medicalTerm: string;
  category: HumanConditionCategory;
  summary: string;
  howItFeels: string;
  mechanism: string;
  prevalence: string;
  defaultSeverity: number; // 0..1
  /** Optional clinical diopter scale shown when severity slider moves */
  diopterScale?: {
    min: number;
    max: number;
    sign: "-" | "+";
    unit: string;
  };
  /** Visual preview cue for homepage cards */
  previewKind:
    | "normal"
    | "myopia"
    | "hyperopia"
    | "astigmatism"
    | "presbyopia"
    | "protanopia"
    | "deuteranopia"
    | "tritanopia"
    | "protanomaly"
    | "deuteranomaly"
    | "achromatopsia"
    | "cataracts"
    | "glaucoma"
    | "amd"
    | "diabetic-retinopathy"
    | "retinitis-pigmentosa"
    | "floaters";
  accentHex: string;
  shader: ConditionShaderParams;
  source: ConditionSource;
}

/**
 * Exact Machado, Oliveira & Fernandes (2009) linear sRGB 3x3 simulation matrices
 * (row-major; every row sums to 1.000 so white stays white).
 * DOI: 10.1109/TVCG.2009.113
 */
export const MACHADO_PROTAN: readonly [
  number, number, number,
  number, number, number,
  number, number, number,
] = [
  0.152286, 1.052583, -0.204868,
  0.114503, 0.786281, 0.099216,
  -0.003882, -0.048116, 1.051998,
];

export const MACHADO_DEUTAN: readonly [
  number, number, number,
  number, number, number,
  number, number, number,
] = [
  0.367322, 0.860646, -0.227968,
  0.279954, 0.657375, 0.062671,
  -0.007611, 0.013230, 0.994381,
];

export const MACHADO_TRITAN: readonly [
  number, number, number,
  number, number, number,
  number, number, number,
] = [
  1.255528, -0.076749, -0.178779,
  -0.078411, 0.930809, 0.147602,
  0.004733, 0.691367, 0.303900,
];

const MACHADO_SOURCE: ConditionSource = {
  title: "A Physiologically-based Model for Simulation of Color Vision Deficiency",
  authorsOrOrg: "Machado, Oliveira & Fernandes",
  year: 2009,
  url: "https://doi.org/10.1109/TVCG.2009.113",
  doi: "10.1109/TVCG.2009.113",
};

const WHO_VISION_SOURCE: ConditionSource = {
  title: "World report on vision (ISBN 978-92-4-151657-0)",
  authorsOrOrg: "World Health Organization",
  year: 2019,
  url: "https://iris.who.int/handle/10665/328717",
};

const HOLDEN_MYOPIA_SOURCE: ConditionSource = {
  title: "Global Prevalence of Myopia and High Myopia and Temporal Trends from 2000 through 2050",
  authorsOrOrg: "Holden et al. (Ophthalmology)",
  year: 2016,
  url: "https://doi.org/10.1016/j.ophtha.2016.01.006",
  doi: "10.1016/j.ophtha.2016.01.006",
};

const NEI_REFRACTIVE: ConditionSource = {
  title: "Refractive Errors — Patient & Epidemiological Fact Sheet",
  authorsOrOrg: "National Eye Institute (NIH)",
  year: 2023,
  url: "https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/refractive-errors",
};

export const humanConditions: HumanCondition[] = [
  {
    id: "normal",
    name: "Normal Vision (20/20)",
    shortName: "20/20 Baseline",
    medicalTerm: "Emmetropia · Trichromacy",
    category: "refractive",
    summary:
      "Baseline human vision: light focuses sharply on the retina with three intact cone types (S, M, L) and a full visual field.",
    howItFeels:
      "Sharp focus across distance and near (with accommodation), vivid red–green and blue–yellow color discrimination, and clear peripheral awareness.",
    mechanism:
      "Cornea and lens bend incoming light directly onto the fovea, while S (~420 nm), M (~530 nm), and L (~560 nm) cones transmit full color signals.",
    prevalence: "Reference baseline (6/6 or 20/20 acuity)",
    defaultSeverity: 0,
    previewKind: "normal",
    accentHex: "#34d399",
    shader: {},
    source: NEI_REFRACTIVE,
  },
  // ── Refractive Errors ──────────────────────────────────────────────────────
  {
    id: "myopia",
    name: "Myopia (Nearsightedness)",
    shortName: "Myopia",
    medicalTerm: "Myopia · Axial / Refractive",
    category: "refractive",
    summary:
      "Distant objects focus in front of the retina and appear blurred, while close-up text and objects remain clear.",
    howItFeels:
      "Road signs, faces across a room, and distant horizons smear into soft halos — while your phone or book held close stays razor-sharp.",
    mechanism:
      "The eyeball is slightly too long (or the cornea curves too steeply), so parallel light rays from far objects converge before reaching the retina.",
    prevalence: "~28–30% globally (~50% projected by 2050)",
    defaultSeverity: 0.48,
    diopterScale: { min: 0, max: 12.0, sign: "-", unit: "D" },
    previewKind: "myopia",
    accentHex: "#60a5fa",
    shader: {
      uniformBlur: 0.35,
      zoneBlur: "far",
    },
    source: HOLDEN_MYOPIA_SOURCE,
  },
  {
    id: "hyperopia",
    name: "Hyperopia (Hypermetropia)",
    shortName: "Hyperopia",
    medicalTerm: "Hyperopia / Hypermetropia (Farsightedness)",
    category: "refractive",
    summary:
      "Near objects blur more easily because light focuses behind the retina; higher prescriptions can blur all distances.",
    howItFeels:
      "Reading, screens, and close foreground details soften and trigger eye strain or headaches, while distant scenery looks relatively clearer.",
    mechanism:
      "The eyeball is slightly too short (or corneal power too low). Young eyes can partially compensate by flexing the lens (accommodation).",
    prevalence: "Common worldwide (~14M+ US adults age 40+)",
    defaultSeverity: 0.5,
    diopterScale: { min: 0, max: 8.0, sign: "+", unit: "D" },
    previewKind: "hyperopia",
    accentHex: "#38bdf8",
    shader: {
      uniformBlur: 0.28,
      zoneBlur: "near",
    },
    source: NEI_REFRACTIVE,
  },
  {
    id: "astigmatism",
    name: "Astigmatism",
    shortName: "Astigmatism",
    medicalTerm: "Regular Corneal / Lenticular Astigmatism",
    category: "refractive",
    summary:
      "An unevenly curved cornea creates multiple focal points, smearing edges and lights into directional streaks.",
    howItFeels:
      "Straight lines can look slightly ghosted, and headlights or street lamps at night stretch into angled starbursts and diagonal smears.",
    mechanism:
      "Instead of a spherical dome, the cornea curves more steeply along one meridian (more like a rugby ball than a basketball).",
    prevalence: "Very common (~1 in 3 adults in many populations)",
    defaultSeverity: 0.52,
    diopterScale: { min: 0, max: 6.0, sign: "-", unit: "D cyl" },
    previewKind: "astigmatism",
    accentHex: "#818cf8",
    shader: {
      directionalBlur: 0.95,
      astigmatismAngle: 0.42,
      glare: 0.22,
    },
    source: NEI_REFRACTIVE,
  },
  {
    id: "presbyopia",
    name: "Presbyopia",
    shortName: "Presbyopia",
    medicalTerm: "Age-related loss of accommodation",
    category: "refractive",
    summary:
      "The crystalline lens stiffens naturally with age, making close-up reading and fine near tasks progressively blurrier.",
    howItFeels:
      "Arms feel 'too short' when reading menus or phone text — moving objects farther away makes them snap back into focus.",
    mechanism:
      "Loss of elasticity in the natural lens reduces the eye's ability to thicken and increase optical power for near distances.",
    prevalence: "Nearly universal after age 40–45 (leading near-vision cause)",
    defaultSeverity: 0.5,
    diopterScale: { min: 0, max: 4.0, sign: "+", unit: "D add" },
    previewKind: "presbyopia",
    accentHex: "#2dd4bf",
    shader: {
      zoneBlur: "near",
      uniformBlur: 0.08,
    },
    source: WHO_VISION_SOURCE,
  },

  // ── Color Vision Deficiencies ──────────────────────────────────────────────
  {
    id: "protanopia",
    name: "Protanopia (Red-Blind)",
    shortName: "Protanopia",
    medicalTerm: "L-cone dichromacy (red absent)",
    category: "color",
    summary:
      "Missing long-wavelength (L) cones causes reds, oranges, and greens to merge into muted yellows and browns — with deep reds darkening.",
    howItFeels:
      "Bright red poppies or brake lights lose their fiery glow and appear noticeably darker, often blending with dark green foliage or black.",
    mechanism:
      "Absence of functional L-opsin photopigments leaves only S and M cones (X-linked recessive inheritance).",
    prevalence: "~1% of males · ~0.01% of females",
    defaultSeverity: 1.0,
    previewKind: "protanopia",
    accentHex: "#f87171",
    shader: {
      colorMatrix: MACHADO_PROTAN,
    },
    source: MACHADO_SOURCE,
  },
  {
    id: "deuteranopia",
    name: "Deuteranopia (Green-Blind)",
    shortName: "Deuteranopia",
    medicalTerm: "M-cone dichromacy (green absent)",
    category: "color",
    summary:
      "Missing medium-wavelength (M) cones causes classic red–green confusion without the strong darkening of red seen in protanopia.",
    howItFeels:
      "Greens, yellows, oranges, and reds collapse into overlapping amber-beige tones while blues stay crisp and distinct.",
    mechanism:
      "Absence of functional M-opsin photopigments reduces color vision to a blue–yellow opponent axis (S vs. L).",
    prevalence: "~1% of males · ~0.01% of females",
    defaultSeverity: 1.0,
    previewKind: "deuteranopia",
    accentHex: "#4ade80",
    shader: {
      colorMatrix: MACHADO_DEUTAN,
    },
    source: MACHADO_SOURCE,
  },
  {
    id: "tritanopia",
    name: "Tritanopia (Blue-Yellow)",
    shortName: "Tritanopia",
    medicalTerm: "S-cone dichromacy (blue absent)",
    category: "color",
    summary:
      "Rare absence of short-wavelength (S) cones shifts blues toward teal-green and yellows toward soft pink or pale gray.",
    howItFeels:
      "Deep blue skies take on a cyan-greenish cast, purple blends with dark red, and bright yellows wash into pinkish-white tones.",
    mechanism:
      "Rare autosomal (non-sex-linked) loss of S-opsin cone function leaves only M and L cones active.",
    prevalence: "~0.002–0.01% of people (rare, affects all sexes equally)",
    defaultSeverity: 1.0,
    previewKind: "tritanopia",
    accentHex: "#818cf8",
    shader: {
      colorMatrix: MACHADO_TRITAN,
    },
    source: MACHADO_SOURCE,
  },
  {
    id: "protanomaly",
    name: "Protanomaly (Red-Weak)",
    shortName: "Protanomaly",
    medicalTerm: "L-cone anomalous trichromacy",
    category: "color",
    summary:
      "Shifted L-cone sensitivity reduces red–green separation and makes reds slightly dimmer, though all three cone types still function.",
    howItFeels:
      "Reds look less vibrant and closer to olive or brown in dim light; subtle red–green UI badges and ripening fruit are harder to tell apart.",
    mechanism:
      "An altered L-opsin peak shifts closer to the M-cone peak, narrowing red–green opponent contrast.",
    prevalence: "~1% of males · ~0.02% of females",
    defaultSeverity: 0.65,
    previewKind: "protanomaly",
    accentHex: "#fb923c",
    shader: {
      colorMatrix: MACHADO_PROTAN,
    },
    source: MACHADO_SOURCE,
  },
  {
    id: "deuteranomaly",
    name: "Deuteranomaly (Green-Weak)",
    shortName: "Deuteranomaly",
    medicalTerm: "M-cone anomalous trichromacy",
    category: "color",
    summary:
      "The most common color vision deficiency: shifted M-cones weaken red–green contrast while preserving normal red brightness.",
    howItFeels:
      "Strong reds and greens still look different, but muted greens, browns, tans, and reds blur together — especially in small dots or charts.",
    mechanism:
      "An altered M-opsin gene shifts M-cone peak sensitivity closer to L-cones (X-linked inheritance).",
    prevalence: "~5% of males · ~0.4% of females (most common CVD)",
    defaultSeverity: 0.65,
    previewKind: "deuteranomaly",
    accentHex: "#a3e635",
    shader: {
      colorMatrix: MACHADO_DEUTAN,
    },
    source: MACHADO_SOURCE,
  },
  {
    id: "achromatopsia",
    name: "Achromatopsia",
    shortName: "Achromatopsia",
    medicalTerm: "Complete rod monochromacy",
    category: "color",
    summary:
      "Complete absence of working cone photoreceptors leaves vision in shades of gray with reduced sharpness and intense daylight glare.",
    howItFeels:
      "The entire world reads in monochrome luminance, bright sunlight feels painfully washed out (photophobia), and fine detail softens.",
    mechanism:
      "Genetic defects in cone phototransduction (e.g., CNGA3/CNGB3) leave only rod photoreceptors functioning.",
    prevalence: "~1 in 30,000 people worldwide (rare)",
    defaultSeverity: 0.9,
    previewKind: "achromatopsia",
    accentHex: "#a8a29e",
    shader: {
      desaturate: 1.0,
      uniformBlur: 0.32,
      glare: 0.42,
      contrastLoss: 0.14,
    },
    source: {
      title: "Achromatopsia — Genetics & Clinical Summary",
      authorsOrOrg: "MedlinePlus Genetics / NIH",
      year: 2024,
      url: "https://medlineplus.gov/genetics/condition/achromatopsia/",
    },
  },

  // ── Eye Diseases & Retinal Conditions ──────────────────────────────────────
  {
    id: "cataracts",
    name: "Cataracts",
    shortName: "Cataracts",
    medicalTerm: "Clouding of the crystalline lens",
    category: "disease",
    summary:
      "Progressive clouding and yellowing of the eye's natural lens scatters light, creating haze, faded colors, and strong glare halos.",
    howItFeels:
      "Like looking through a foggy, slightly tea-tinted window — whites turn cream or yellow, contrast fades, and bright lights flare.",
    mechanism:
      "Protein clumping inside the lens scatters incoming photons and absorbs blue light as the lens ages or thickens.",
    prevalence: "Leading global cause of reversible blindness (WHO)",
    defaultSeverity: 0.65,
    previewKind: "cataracts",
    accentHex: "#fbbf24",
    shader: {
      uniformBlur: 0.34,
      haze: 0.48,
      yellowTint: 0.52,
      glare: 0.52,
      contrastLoss: 0.36,
    },
    source: WHO_VISION_SOURCE,
  },
  {
    id: "glaucoma",
    name: "Glaucoma",
    shortName: "Glaucoma",
    medicalTerm: "Glaucomatous optic neuropathy",
    category: "disease",
    summary:
      "Gradual optic nerve damage typically erodes peripheral vision first, narrowing awareness into soft tunnel vision while the center stays clearer.",
    howItFeels:
      "Outer edges silently dim and soften away rather than forming a hard black ring — making stairs, traffic, and side obstacles easy to miss.",
    mechanism:
      "Progressive loss of retinal ganglion cell axons (often linked to elevated intraocular pressure) damages peripheral visual field pathways first.",
    prevalence: "~76M+ people globally (often called the 'silent thief of sight')",
    defaultSeverity: 0.65,
    previewKind: "glaucoma",
    accentHex: "#94a3b8",
    shader: {
      tunnel: 0.85,
      contrastLoss: 0.14,
      nightDim: 0.15,
    },
    source: {
      title: "Glaucoma — Symptoms, Causes & Treatment",
      authorsOrOrg: "National Eye Institute (NIH)",
      year: 2024,
      url: "https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/glaucoma",
    },
  },
  {
    id: "macular-degeneration",
    name: "Macular Degeneration (AMD)",
    shortName: "AMD (Macular)",
    medicalTerm: "Age-Related Macular Degeneration",
    category: "disease",
    summary:
      "Damage to the central macula blurs, warps, or darkens the exact spot you try to look at — while peripheral vision stays intact.",
    howItFeels:
      "Faces, words, and straight doorframes in the center bend slightly (metamorphopsia) or fade behind a hazy gray-dark spot.",
    mechanism:
      "Degeneration of retinal pigment epithelium and macular photoreceptors (or abnormal leaking blood vessels in wet AMD).",
    prevalence: "Leading cause of severe central vision loss in adults 50+",
    defaultSeverity: 0.65,
    previewKind: "amd",
    accentHex: "#c084fc",
    shader: {
      scotoma: 0.9,
      warp: 0.68,
      contrastLoss: 0.12,
    },
    source: {
      title: "Age-Related Macular Degeneration (AMD)",
      authorsOrOrg: "National Eye Institute (NIH)",
      year: 2024,
      url: "https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/age-related-macular-degeneration",
    },
  },
  {
    id: "diabetic-retinopathy",
    name: "Diabetic Retinopathy",
    shortName: "Diabetic Retinopathy",
    medicalTerm: "Microvascular retinal damage",
    category: "disease",
    summary:
      "Damaged, leaking retinal blood vessels cast irregular dark blotches, localized blur, and hazy reduced contrast across the visual field.",
    howItFeels:
      "Patchy smeared smudges and dark floaters appear across parts of a scene, making reading and night driving inconsistent.",
    mechanism:
      "Chronic high blood sugar weakens tiny retinal capillaries, causing microaneurysms, fluid swelling (edema), hemorrhages, and fragile vessel growth.",
    prevalence: "Major cause of vision loss in working-age adults globally",
    defaultSeverity: 0.65,
    previewKind: "diabetic-retinopathy",
    accentHex: "#f472b6",
    shader: {
      blotches: 0.95,
      haze: 0.18,
      uniformBlur: 0.12,
      contrastLoss: 0.2,
    },
    source: {
      title: "Diabetic Retinopathy — Facts & Vision Effects",
      authorsOrOrg: "National Eye Institute (NIH)",
      year: 2024,
      url: "https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/diabetic-retinopathy",
    },
  },
  {
    id: "retinitis-pigmentosa",
    name: "Retinitis Pigmentosa",
    shortName: "Retinitis Pigmentosa",
    medicalTerm: "Inherited rod–cone dystrophy",
    category: "disease",
    summary:
      "Inherited breakdown of rod photoreceptors begins with night blindness and steadily narrows side vision into steep tunnel vision.",
    howItFeels:
      "Dim rooms and night streets drop into darkness quickly, while daylight leaves a shrinking central window of clearer sight.",
    mechanism:
      "Progressive genetic degeneration affecting rod cells first, followed later by cone photoreceptors in many subtypes.",
    prevalence: "~1 in 4,000 people worldwide (rare inherited condition)",
    defaultSeverity: 0.72,
    previewKind: "retinitis-pigmentosa",
    accentHex: "#a78bfa",
    shader: {
      tunnel: 1.0,
      nightDim: 0.42,
      desaturate: 0.18,
    },
    source: {
      title: "Retinitis Pigmentosa — Inherited Retinal Diseases",
      authorsOrOrg: "National Eye Institute (NIH)",
      year: 2024,
      url: "https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/retinitis-pigmentosa",
    },
  },
  {
    id: "floaters",
    name: "Eye Floaters",
    shortName: "Floaters",
    medicalTerm: "Vitreous opacities / myodesopsia",
    category: "disease",
    summary:
      "Tiny collagen clumps drifting inside the eye's clear vitreous gel cast soft, semi-transparent specks and drifting threads on the retina.",
    howItFeels:
      "Most noticeable against bright skies, white screens, or sunlit walls — little squiggles and soft rings lag behind your gaze.",
    mechanism:
      "Age-related liquefaction or shrinkage of vitreous gel causes microscopic fibers to cast diffused shadows onto the retina.",
    prevalence: "Extremely common (most adults notice mild floaters with age)",
    defaultSeverity: 0.65,
    previewKind: "floaters",
    accentHex: "#cbd5e1",
    shader: {
      floaters: 1.0,
    },
    source: {
      title: "Floaters — National Eye Institute",
      authorsOrOrg: "National Eye Institute (NIH)",
      year: 2024,
      url: "https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/floaters",
    },
  },
];

export const humanConditionCategories: {
  id: HumanConditionCategory;
  label: string;
  description: string;
}[] = [
  {
    id: "refractive",
    label: "Refractive Errors",
    description: "Focusing errors — myopia, hyperopia, astigmatism & presbyopia",
  },
  {
    id: "color",
    label: "Color Blindness",
    description: "Machado (2009) physiologically based sRGB simulation matrices",
  },
  {
    id: "disease",
    label: "Eye Diseases",
    description: "Cataracts, glaucoma, macular degeneration, diabetic retinopathy & more",
  },
];

export function getHumanCondition(id: string): HumanCondition | undefined {
  return humanConditions.find((c) => c.id === id);
}

/** Convert a diopter magnitude (0..max) into a perceptually smooth shader severity (0..1). */
export function diopterToSeverity(condition: HumanCondition, diopterAbs: number): number {
  if (!condition.diopterScale) return Math.max(0, Math.min(1, diopterAbs));
  const clamped = Math.max(0, Math.min(condition.diopterScale.max, Math.abs(diopterAbs)));
  if (clamped <= 0) return 0;
  return Math.pow(clamped / condition.diopterScale.max, 0.76);
}

/** Convert shader severity (0..1) back to a quarter-diopter magnitude. */
export function severityToDiopter(condition: HumanCondition, severity: number): number {
  if (!condition.diopterScale) return 0;
  const s = Math.max(0, Math.min(1, severity));
  if (s <= 0) return 0;
  const raw = Math.pow(s, 1 / 0.76) * condition.diopterScale.max;
  return Math.round(raw * 4) / 4;
}

/** Approximate uncorrected Snellen distance acuity for myopia (varies by pupil/lighting). */
export function approxMyopiaSnellen(diopterAbs: number): string {
  if (diopterAbs < 0.25) return "≈ 20/20";
  if (diopterAbs < 0.75) return "≈ 20/25–20/30";
  if (diopterAbs < 1.25) return "≈ 20/40–20/50";
  if (diopterAbs < 1.75) return "≈ 20/60–20/80";
  if (diopterAbs < 2.5) return "≈ 20/100–20/125";
  if (diopterAbs < 3.5) return "≈ 20/160–20/200";
  if (diopterAbs < 5.0) return "≈ 20/250–20/400";
  if (diopterAbs < 7.0) return "≈ 20/400–20/600";
  return "< 20/600 (high myopia)";
}

/** Preset diopter buttons per refractive condition. */
export function diopterPresets(condition: HumanCondition): number[] {
  if (condition.id === "myopia") return [1, 2.5, 5, 8, 12];
  if (condition.id === "hyperopia") return [1, 2.5, 4, 6, 8];
  if (condition.id === "astigmatism") return [1, 2, 3.5, 5];
  if (condition.id === "presbyopia") return [1, 1.75, 2.5, 3.5];
  return [];
}

/** Format clinical severity label (diopters or %) for the interactive slider. */
export function formatConditionSeverity(condition: HumanCondition, severity: number): string {
  const s = Math.max(0, Math.min(1, severity));
  if (condition.id === "normal") return "20/20 baseline";
  if (s <= 0.005) return "0.00 D (normal)";
  if (condition.diopterScale) {
    const { sign, unit } = condition.diopterScale;
    const d = severityToDiopter(condition, s);
    return d === 0 ? "0.00 D (normal)" : `${sign}${d.toFixed(2)} ${unit}`;
  }
  return `${Math.round(s * 100)}% severity`;
}
