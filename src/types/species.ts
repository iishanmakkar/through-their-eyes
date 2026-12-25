export type ConfidenceLabel = "MEASURED" | "ESTIMATED" | "INFERRED" | "UNKNOWN";

export type Category =
  | "mammal"
  | "bird"
  | "reptile"
  | "amphibian"
  | "fish"
  | "insect";

export type Effect = "color" | "sharpness" | "lowLight";

export interface Photoreceptor {
  /** Peak sensitivity wavelength in nanometers */
  peakNm: number;
  /** Relative sensitivity at peak (0-1) */
  relativeSensitivity: number;
  /** Human-friendly name */
  label: string;
}

export interface Acuity {
  value: number; // cycles per degree
  label: ConfidenceLabel;
  /** Species the measurement actually came from (if ESTIMATED) */
  sourceSpecies?: string;
}

export interface FieldOfView {
  horizontal: number; // degrees
  vertical?: number; // degrees
  label: ConfidenceLabel;
  sourceSpecies?: string;
}

export interface LowLight {
  brightness: number; // 0-1 multiplier applied to luminance
  noise: number; // 0-1 noise grain strength
  label: ConfidenceLabel;
  sourceSpecies?: string;
}

export interface Citation {
  title: string;
  authors: string[];
  year: number;
  doi: string;
  /** How the value was measured (e.g. "microspectrophotometry", "behavioral optomotor") */
  measurementMethod: string;
  /** The species actually tested in this study */
  speciesTested: string[];
  /** Verified against the live DOI by the project maintainer */
  verified: boolean;
}

export interface SpeciesEffect {
  enabled: boolean;
  label: ConfidenceLabel;
  sourceSpecies?: string;
}

export interface Species {
  id: string;
  name: string;
  scientificName: string;
  category: Category;
  /** Short plain-language summary of what this animal sees */
  summary: string;
  /** Photoreceptor peak sensitivities (nm) */
  cones: Photoreceptor[];
  /** Visual acuity in cycles per degree */
  acuity: Acuity;
  /** Field of view */
  fieldOfView: FieldOfView;
  /** Low-light simulation */
  lowLight: LowLight;
  /** Per-effect confidence so we can skip unsupported effects */
  effects: Record<Effect, SpeciesEffect>;
  /** Overall confidence banner */
  overallConfidence: ConfidenceLabel;
  citations: Citation[];
  /** Optional illustration URL (must be labelled as illustration, never a real capture) */
  illustration?: string;
  /** Whether this species is live (all DOIs confirmed) */
  live: boolean;
}
