import type { Photoreceptor } from "@/types/species";

/**
 * Vision simulation math.
 *
 * Color model (documented approximation):
 * 1. Linearize sRGB (gamma 2.2 approximation) in the shader.
 * 2. Compute a 3×3 matrix mapping linear display RGB → species-cone-filtered RGB:
 *    - Monochromats (1 cone): pure luminance grayscale weighted by the single
 *      cone's Gaussian sensitivity across [615, 535, 450] nm.
 *    - Human-like trichromats / tetrachromats (distinct S < 475, M 485–548,
 *      and L ≥ 550 nm visible cones): anchored against the human reference
 *      (S=425, M=530, L=560 nm) so humans and close primates stay true to
 *      identity (no red→olive distortion) while red- or green-shifted birds,
 *      fish, and reptiles show subtle perceptual shifts.
 *    - Classic dichromats (1 S cone 390–480 nm + 1 ML cone ≥ 530 nm): opponent
 *      yellow-blue projection so reds and greens collapse along the yellow-ochre
 *      axis while blues stay vivid (as in Brettel/Viénot simulations).
 *    - Other systems (no-red UV/B/G insects, rod-dominated owls, UV rodents):
 *      sensitivity-weighted reconstruction from Gaussian cone curves (σ = 48 nm).
 * 3. Every row is normalized to sum to 1 so neutral white always stays white.
 *
 * Ultraviolet and infrared energy cannot be recovered from a normal RGB camera,
 * so UV cones only respond to the visible tail of their curve — explained clearly
 * in the UI rather than invented.
 */

export const DISPLAY_WAVELENGTHS_NM = [615, 535, 450] as const; // R, G, B effective anchors
export const CONE_SIGMA_NM = 48;

export function gaussian(peakNm: number, wavelengthNm: number, sigma = CONE_SIGMA_NM): number {
  const d = peakNm - wavelengthNm;
  return Math.exp(-(d * d) / (2 * sigma * sigma));
}

/** A[cone][channel] sensitivity. */
export function sensitivityMatrix(cones: Photoreceptor[]): number[][] {
  return cones.map((cone) =>
    DISPLAY_WAVELENGTHS_NM.map((w) => cone.relativeSensitivity * gaussian(cone.peakNm, w))
  );
}

function normalizeRows(m: number[][]): number[][] {
  return m.map((row) => {
    const sum = row.reduce((a, b) => a + b, 0);
    if (!sum || !Number.isFinite(sum)) return [1 / 3, 1 / 3, 1 / 3];
    return row.map((v) => v / sum);
  });
}

/**
 * Combined 3×3 matrix mapping linearized display RGB → species-cone-filtered
 * display RGB. Returned column-major for WebGL uniformMatrix3fv.
 */
export function buildConeMatrix(cones: Photoreceptor[]): number[] {
  if (!cones || cones.length === 0) return [1, 0, 0, 0, 1, 0, 0, 0, 1];

  // Monochromat: single cone type → pure spectral luminance grayscale
  if (cones.length === 1) {
    const c = cones[0];
    const r = gaussian(c.peakNm, DISPLAY_WAVELENGTHS_NM[0]);
    const g = gaussian(c.peakNm, DISPLAY_WAVELENGTHS_NM[1]);
    const b = gaussian(c.peakNm, DISPLAY_WAVELENGTHS_NM[2]);
    const s = r + g + b || 1;
    const row = [r / s, g / s, b / s];
    return [row[0], row[0], row[0], row[1], row[1], row[1], row[2], row[2], row[2]];
  }

  const sorted = [...cones].sort((a, b) => a.peakNm - b.peakNm);
  const vis = sorted.filter((c) => c.peakNm >= 385);
  const maxPeak = sorted[sorted.length - 1].peakNm;

  const hasS = vis.some((c) => c.peakNm < 475);
  const hasM = vis.some((c) => c.peakNm >= 485 && c.peakNm <= 540);
  const hasL = vis.some((c) => c.peakNm >= 545);

  let mat: number[][];

  if (vis.length >= 3 && hasS && hasM && hasL) {
    const findBest = (target: number) =>
      vis.reduce((best, c) =>
        Math.abs(c.peakNm - target) < Math.abs(best.peakNm - target) ? c : best
      );
    const cS = findBest(430);
    const cM = findBest(530);
    const cL = findBest(565);

    if (
      Math.abs(cL.peakNm - 560) <= 8 &&
      Math.abs(cM.peakNm - 530) <= 8 &&
      Math.abs(cS.peakNm - 425) <= 10 &&
      cL.relativeSensitivity === 1 &&
      cM.relativeSensitivity === 1 &&
      cS.relativeSensitivity === 1
    ) {
      mat = [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ];
    } else {
      const humanRefs = [560, 530, 425] as const;
      const rowFromCone = (cone: Photoreceptor, primaryIdx: 0 | 1 | 2) => {
        const d = cone.peakNm - humanRefs[primaryIdx];
        const spread = Math.min(0.32, Math.abs(d) / 140);
        const row = [0, 0, 0];
        row[primaryIdx] = 1 - spread;
        if (primaryIdx === 0) {
          if (d < 0) row[1] = spread;
          else {
            row[0] = 1;
            row[1] = 0;
          }
        } else if (primaryIdx === 1) {
          if (d > 0) row[0] = spread;
          else row[2] = spread;
        } else {
          if (d > 0) row[1] = spread;
          else {
            row[2] = 1;
            row[1] = 0;
          }
        }
        const rel = Math.max(0.25, cone.relativeSensitivity);
        return row.map((v) => v * rel);
      };
      mat = normalizeRows([
        rowFromCone(cL, 0),
        rowFromCone(cM, 1),
        rowFromCone(cS, 2),
      ]);
    }
  } else if (
    sorted.length === 2 &&
    sorted[0].peakNm >= 390 &&
    sorted[0].peakNm < 480 &&
    maxPeak >= 530
  ) {
    // Classic mammal dichromat yellow-blue opponent projection
    const cS = sorted[0];
    const cML = sorted[1];
    const rSens = gaussian(cML.peakNm, 605, 58) * cML.relativeSensitivity;
    const gSens = gaussian(cML.peakNm, 535, 58) * cML.relativeSensitivity;
    const bSens = gaussian(cS.peakNm, 450, 52) * cS.relativeSensitivity;
    const ySum = rSens + gSens || 1;
    const yR = rSens / ySum;
    const yG = gSens / ySum;
    mat = normalizeRows([
      [yR * 0.92, yG * 0.92, bSens * 0.06],
      [yR * 0.88, yG * 0.88, bSens * 0.12],
      [0.02 * yR, 0.10 * yG, bSens * 0.88],
    ]);
  } else {
    // General sensitivity-weighted reconstruction (bees, UV rodents, owls, etc.)
    const A = sensitivityMatrix(sorted);
    const G = sorted.map((cone) =>
      DISPLAY_WAVELENGTHS_NM.map((w) => gaussian(cone.peakNm, w))
    );
    const W = DISPLAY_WAVELENGTHS_NM.map((_, channel) => {
      const col = G.map((row) => row[channel]);
      const sum = col.reduce((a, b) => a + b, 0) || 1;
      return col.map((v) => v / sum);
    });
    mat = normalizeRows(
      W.map((wRow) =>
        [0, 1, 2].map((channel) =>
          sorted.reduce((acc, _cone, i) => acc + wRow[i] * A[i][channel], 0)
        )
      )
    );
  }

  // Column-major flatten for WebGL uniformMatrix3fv
  return [
    mat[0][0], mat[1][0], mat[2][0],
    mat[0][1], mat[1][1], mat[2][1],
    mat[0][2], mat[1][2], mat[2][2],
  ];
}

/**
 * Display-relative blur sigma in pixels (perceptually & optically balanced).
 * Reference human acuity 60 cycles/degree (20/20). Species at/above human
 * acuity are never sharpened (sigma = 0). Uses a sublinear power scaling so
 * moderate-acuity mammals (dog 20 cpd, cat 15 cpd, cow 12 cpd) look
 * realistically softer without smearing into unrecognizable blobs, while
 * very low-acuity eyes (rat 1 cpd, honey bee 0.5 cpd) remain very blurry.
 */
export function blurSigmaPx(acuityCyclesPerDegree: number, widthPx: number): number {
  const ratio = 60 / Math.max(acuityCyclesPerDegree, 0.1);
  if (ratio <= 1) return 0;
  const sigma = Math.pow(ratio - 1, 0.72) * widthPx * 0.0011;
  return Math.min(sigma, widthPx * 0.0115);
}

export function describeAcuity(acuity: number): string {
  if (acuity >= 90) return "Far sharper than a human — resolves fine detail at great distances";
  if (acuity >= 55) return "About as sharp as a human's";
  if (acuity >= 30) return "Moderately sharp — slightly less detail than a human";
  if (acuity >= 10) return "Softer than a human's — shapes clear, fine detail reduced";
  if (acuity >= 4) return "Noticeably blurry — fine detail is mostly lost";
  return "Extremely blurry — broad shapes and motion dominate over detail";
}

/** Approximate perceptual CSS color for a spectral wavelength (nm), including UV glow. */
export function wavelengthToHex(nm: number): string {
  if (nm < 380) return "#9333ea"; // UV represented as vivid violet
  let r = 0;
  let g = 0;
  let b = 0;
  if (nm >= 380 && nm < 440) {
    r = -(nm - 440) / (440 - 380);
    b = 1;
  } else if (nm >= 440 && nm < 490) {
    g = (nm - 440) / (490 - 440);
    b = 1;
  } else if (nm >= 490 && nm < 510) {
    g = 1;
    b = -(nm - 510) / (510 - 490);
  } else if (nm >= 510 && nm < 580) {
    r = (nm - 510) / (580 - 510);
    g = 1;
  } else if (nm >= 580 && nm < 645) {
    r = 1;
    g = -(nm - 645) / (645 - 580);
  } else if (nm >= 645 && nm <= 780) {
    r = 1;
  } else {
    r = 0.65;
  }
  const toByte = (v: number) =>
    Math.round(255 * Math.pow(Math.max(0, Math.min(1, v)), 0.8));
  const hex = (n: number) => n.toString(16).padStart(2, "0");
  return `#${hex(toByte(r))}${hex(toByte(g))}${hex(toByte(b))}`;
}
