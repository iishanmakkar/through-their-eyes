import type { Species } from "@/types/species";
import type { HumanCondition } from "@/data/human-conditions";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export type ExportMode = "card" | "photo";

const FALLBACK_HOST = SITE_URL.replace(/^https?:\/\//, "").replace(/\/$/, "");

function getDisplayHost(): string {
  if (typeof window !== "undefined" && window.location.hostname && !/^localhost$|^127\.0\.0\.1$/.test(window.location.hostname)) {
    return window.location.host;
  }
  return FALLBACK_HOST;
}

/** Draw the bespoke "Through Their Eyes" spectral iris emblem on a 2D canvas. */
function drawBrandEmblem(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  ctx.save();

  // Dark obsidian medallion disc
  const bg = ctx.createRadialGradient(cx, cy - radius * 0.25, radius * 0.1, cx, cy, radius);
  bg.addColorStop(0, "#241f18");
  bg.addColorStop(1, "#0d0b09");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  // Gold -> emerald -> violet outer ring
  const ring = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  ring.addColorStop(0, "#fde68a");
  ring.addColorStop(0.45, "#f59e0b");
  ring.addColorStop(0.78, "#34d399");
  ring.addColorStop(1, "#a78bfa");
  ctx.strokeStyle = ring;
  ctx.lineWidth = Math.max(1.5, radius * 0.1);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Almond eye aperture
  const eyeW = radius * 0.72;
  const eyeH = radius * 0.44;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - eyeW, cy);
  ctx.bezierCurveTo(cx - eyeW * 0.55, cy - eyeH * 1.15, cx + eyeW * 0.55, cy - eyeH * 1.15, cx + eyeW, cy);
  ctx.bezierCurveTo(cx + eyeW * 0.55, cy + eyeH * 1.15, cx - eyeW * 0.55, cy + eyeH * 1.15, cx - eyeW, cy);
  ctx.closePath();
  ctx.fillStyle = "#0b0d0e";
  ctx.fill();
  ctx.save();
  ctx.clip();

  // Spectral iris
  const irisR = radius * 0.42;
  const iris = ctx.createRadialGradient(cx - irisR * 0.12, cy - irisR * 0.15, irisR * 0.05, cx, cy, irisR);
  iris.addColorStop(0, "#fef3c7");
  iris.addColorStop(0.32, "#fbbf24");
  iris.addColorStop(0.62, "#d97706");
  iris.addColorStop(0.84, "#059669");
  iris.addColorStop(1, "#6d28d9");
  ctx.fillStyle = iris;
  ctx.beginPath();
  ctx.arc(cx, cy, irisR, 0, Math.PI * 2);
  ctx.fill();

  // Wildlife oval pupil
  ctx.fillStyle = "#09090b";
  ctx.beginPath();
  ctx.ellipse(cx, cy, radius * 0.15, radius * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Twin catchlights
  ctx.fillStyle = "rgba(255,255,255,0.96)";
  ctx.beginPath();
  ctx.arc(cx - radius * 0.09, cy - radius * 0.12, Math.max(1, radius * 0.075), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(253,230,138,0.85)";
  ctx.beginPath();
  ctx.arc(cx + radius * 0.11, cy + radius * 0.1, Math.max(0.6, radius * 0.035), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Crisp gold eye rim stroke
  ctx.strokeStyle = "#fde68a";
  ctx.lineWidth = Math.max(1.2, radius * 0.07);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/** Draw the signature bottom watermark bar across the full width of any exported image. */
function drawWatermarkBar(
  ctx: CanvasRenderingContext2D,
  width: number,
  barY: number,
  barH: number,
  rightText: string
) {
  const padX = Math.round(Math.max(20, width * 0.03));
  const host = getDisplayHost();

  // Solid editorial dark strip + subtle top spectral hairline
  ctx.fillStyle = "#0b0a09";
  ctx.fillRect(0, barY, width, barH);

  const lineGrad = ctx.createLinearGradient(0, barY, width, barY);
  lineGrad.addColorStop(0, "rgba(253,230,138,0.65)");
  lineGrad.addColorStop(0.5, "rgba(52,211,153,0.45)");
  lineGrad.addColorStop(1, "rgba(167,139,250,0.55)");
  ctx.fillStyle = lineGrad;
  ctx.fillRect(0, barY, width, Math.max(2, Math.round(barH * 0.03)));

  // Emblem + brand title + website URL (left side)
  const emblemR = Math.round(Math.min(20, barH * 0.3));
  const emblemCx = padX + emblemR;
  const centerY = barY + barH / 2 + 1;
  drawBrandEmblem(ctx, emblemCx, centerY, emblemR);

  const textX = emblemCx + emblemR + Math.round(emblemR * 0.72);
  const titleSize = Math.round(Math.max(13, Math.min(21, barH * 0.31)));
  const urlSize = Math.round(Math.max(11, Math.min(16, barH * 0.24)));

  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fcd34d";
  ctx.font = `700 ${titleSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.fillText(SITE_NAME.toUpperCase(), textX, centerY - Math.round(urlSize * 0.62));

  ctx.fillStyle = "#e7e5e4";
  ctx.font = `500 ${urlSize}px system-ui, -apple-system, sans-serif`;
  ctx.fillText(host, textX, centerY + Math.round(titleSize * 0.56));

  // Right-side attribution / disclaimer (only if there is room without overlapping)
  const rightSize = Math.round(Math.max(11, Math.min(17, barH * 0.24)));
  ctx.font = `500 ${rightSize}px system-ui, -apple-system, sans-serif`;
  const leftEnd = textX + Math.max(
    ctx.measureText(host).width,
    titleSize * SITE_NAME.length * 0.62
  );
  const rightW = ctx.measureText(rightText).width;
  if (width - padX - rightW > leftEnd + 28) {
    ctx.fillStyle = "#a8a29e";
    ctx.textAlign = "right";
    ctx.fillText(rightText, width - padX, centerY);
    ctx.textAlign = "left";
  }

  ctx.textBaseline = "alphabetic";
}

function getSourceDimensions(src: unknown): { w: number; h: number } {
  if (src instanceof HTMLVideoElement) return { w: src.videoWidth, h: src.videoHeight };
  if (src instanceof HTMLImageElement) return { w: src.naturalWidth, h: src.naturalHeight };
  if (src instanceof HTMLCanvasElement) return { w: src.width, h: src.height };
  if (typeof ImageBitmap !== "undefined" && src instanceof ImageBitmap) {
    return { w: src.width, h: src.height };
  }
  return { w: 0, h: 0 };
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  src: CanvasImageSource | null,
  sw: number,
  sh: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  radius: number,
  flipX = false
) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(dx, dy, dw, dh, radius);
  ctx.clip();
  if (src && sw > 0 && sh > 0) {
    const srcR = sw / sh;
    const dstR = dw / dh;
    let sx = 0,
      sy = 0,
      cw = sw,
      ch = sh;
    if (srcR > dstR) {
      cw = sh * dstR;
      sx = (sw - cw) / 2;
    } else {
      ch = sw / dstR;
      sy = (sh - ch) / 2;
    }
    if (flipX) {
      ctx.translate(dx + dw, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(src, sx, sy, cw, ch, 0, 0, dw, dh);
    } else {
      ctx.drawImage(src, sx, sy, cw, ch, dx, dy, dw, dh);
    }
  } else {
    ctx.fillStyle = "#1c1917";
    ctx.fillRect(dx, dy, dw, dh);
  }
  ctx.restore();
}

function drawPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  bg: string,
  fg: string,
  fontSize = 18
) {
  ctx.save();
  ctx.font = `700 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  const tw = ctx.measureText(text).width;
  const h = fontSize + 18;
  const pad = Math.round(fontSize * 0.78);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x, y, tw + pad * 2, h, h / 2);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + pad, y + h / 2 + 1);
  ctx.restore();
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

/**
 * Build a 1600×920 side-by-side comparison PNG ("Human vs <Species>") with a
 * crisp bottom watermark bar (spectral iris emblem + site URL + credit).
 */
export async function buildComparisonCardBlob({
  species,
  origSource,
  simCanvas,
  flipOriginal,
}: {
  species: Species;
  origSource: unknown;
  simCanvas: HTMLCanvasElement;
  flipOriginal: boolean;
}): Promise<Blob | null> {
  const card = document.createElement("canvas");
  const W = 1600;
  const H = 940;
  const barH = 88;
  card.width = W;
  card.height = H;
  const ctx = card.getContext("2d");
  if (!ctx) return null;

  // Dark editorial canvas
  ctx.fillStyle = "#0e0c0b";
  ctx.fillRect(0, 0, W, H);

  // Subtle top warm-to-emerald ambient header gradient
  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, "rgba(251, 191, 36, 0.14)");
  grad.addColorStop(0.5, "rgba(251, 191, 36, 0.04)");
  grad.addColorStop(1, "rgba(16, 185, 129, 0.14)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 122);

  // Header typography
  const padX = 48;
  ctx.fillStyle = "#f5efe2";
  ctx.font = "600 44px Georgia, serif";
  ctx.fillText(`Human vs ${species.name}`, padX, 64);

  ctx.fillStyle = "#a8a29e";
  ctx.font = "italic 22px Georgia, serif";
  ctx.fillText(
    `${species.scientificName}  ·  ${species.cones.map((c) => `${c.peakNm} nm`).join(" / ")}  ·  ${species.acuity.value} cpd  ·  ${species.fieldOfView.horizontal}° FOV`,
    padX,
    102
  );

  // Side-by-side panels
  const gap = 24;
  const panelW = (W - padX * 2 - gap) / 2;
  const panelY = 140;
  const panelH = H - barH - panelY - 28;
  const { w: ow, h: oh } = getSourceDimensions(origSource);

  drawCover(ctx, origSource as CanvasImageSource | null, ow, oh, padX, panelY, panelW, panelH, 20, flipOriginal);
  drawCover(ctx, simCanvas, simCanvas.width, simCanvas.height, padX + panelW + gap, panelY, panelW, panelH, 20, false);

  drawPill(ctx, "HUMAN · BEFORE", padX + 18, panelY + 18, "rgba(0,0,0,0.7)", "#ffffff", 17);
  drawPill(
    ctx,
    `${species.name.toUpperCase()} · APPROX.`,
    padX + panelW + gap + 18,
    panelY + 18,
    "rgba(0,0,0,0.74)",
    "#fcd34d",
    17
  );

  drawWatermarkBar(
    ctx,
    W,
    H - barH,
    barH,
    "Scientific approximation · processed on-device · github.com/iishanmakkar"
  );

  return canvasToPngBlob(card);
}

/**
 * Build a watermarked single animal-vision photo PNG preserving the source
 * aspect ratio, capped cleanly at 1600px on the longest edge.
 */
export async function buildSinglePhotoBlob({
  species,
  simCanvas,
}: {
  species: Species;
  simCanvas: HTMLCanvasElement;
}): Promise<Blob | null> {
  const sw = simCanvas.width;
  const sh = simCanvas.height;
  if (sw <= 0 || sh <= 0) return null;

  const maxSide = 1600;
  const scale = Math.min(1, maxSide / Math.max(sw, sh));
  const outW = Math.max(640, Math.round(sw * scale));
  const outH = Math.round((sh / sw) * outW);
  const barH = Math.round(Math.max(58, Math.min(84, outW * 0.068)));

  const out = document.createElement("canvas");
  out.width = outW;
  out.height = outH + barH;
  const ctx = out.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#0b0a09";
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(simCanvas, 0, 0, sw, sh, 0, 0, outW, outH);

  // Subtle corner species pill so viewers immediately know which animal it is
  const pillSize = Math.round(Math.max(12, Math.min(17, outW * 0.014)));
  drawPill(
    ctx,
    `${species.name.toUpperCase()} VISION · APPROX.`,
    Math.round(Math.max(14, outW * 0.02)),
    Math.round(Math.max(14, outW * 0.02)),
    "rgba(0,0,0,0.68)",
    "#fcd34d",
    pillSize
  );

  drawWatermarkBar(
    ctx,
    outW,
    outH,
    barH,
    `${species.acuity.value} cpd · ${species.fieldOfView.horizontal}° FOV · approx.`
  );

  return canvasToPngBlob(out);
}

export function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export async function shareImageOrDownload({
  blob,
  filename,
  title,
  text,
  url,
}: {
  blob: Blob;
  filename: string;
  title: string;
  text: string;
  url: string;
}): Promise<"shared" | "downloaded" | "cancelled"> {
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      const file = new File([blob], filename, { type: "image/png" });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({ title, text, url, files: [file] });
        return "shared";
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return "cancelled";
      }
      // Fall through to downloading the PNG
    }
  }
  triggerDownload(blob, filename);
  return "downloaded";
}

/**
 * Build a 1600×940 side-by-side comparison PNG ("Normal vs <Condition>") with
 * the branded bottom watermark bar.
 */
export async function buildConditionCardBlob({
  condition,
  severityLabel,
  origSource,
  simCanvas,
  flipOriginal,
}: {
  condition: HumanCondition;
  severityLabel: string;
  origSource: unknown;
  simCanvas: HTMLCanvasElement;
  flipOriginal: boolean;
}): Promise<Blob | null> {
  const card = document.createElement("canvas");
  const W = 1600;
  const H = 940;
  const barH = 88;
  card.width = W;
  card.height = H;
  const ctx = card.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#0e0c0b";
  ctx.fillRect(0, 0, W, H);

  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, "rgba(251, 191, 36, 0.14)");
  grad.addColorStop(0.5, "rgba(96, 165, 250, 0.06)");
  grad.addColorStop(1, "rgba(167, 139, 250, 0.14)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 122);

  const padX = 48;
  ctx.fillStyle = "#f5efe2";
  ctx.font = "600 44px Georgia, serif";
  ctx.fillText(`20/20 vs ${condition.shortName}`, padX, 64);

  ctx.fillStyle = "#a8a29e";
  ctx.font = "italic 22px Georgia, serif";
  ctx.fillText(
    `${condition.medicalTerm}  ·  ${severityLabel}  ·  ${condition.prevalence}`,
    padX,
    102
  );

  const gap = 24;
  const panelW = (W - padX * 2 - gap) / 2;
  const panelY = 140;
  const panelH = H - barH - panelY - 28;
  const { w: ow, h: oh } = getSourceDimensions(origSource);

  drawCover(ctx, origSource as CanvasImageSource | null, ow, oh, padX, panelY, panelW, panelH, 20, flipOriginal);
  drawCover(ctx, simCanvas, simCanvas.width, simCanvas.height, padX + panelW + gap, panelY, panelW, panelH, 20, false);

  drawPill(ctx, "20/20 · BASELINE", padX + 18, panelY + 18, "rgba(0,0,0,0.7)", "#ffffff", 17);
  drawPill(
    ctx,
    `${condition.shortName.toUpperCase()} · ${severityLabel.toUpperCase()}`,
    padX + panelW + gap + 18,
    panelY + 18,
    "rgba(0,0,0,0.74)",
    "#fcd34d",
    16
  );

  drawWatermarkBar(
    ctx,
    W,
    H - barH,
    barH,
    "Educational approximation · not a medical diagnosis · github.com/iishanmakkar"
  );

  return canvasToPngBlob(card);
}

/**
 * Build a watermarked single human-condition photo PNG preserving aspect ratio.
 */
export async function buildConditionPhotoBlob({
  condition,
  severityLabel,
  simCanvas,
}: {
  condition: HumanCondition;
  severityLabel: string;
  simCanvas: HTMLCanvasElement;
}): Promise<Blob | null> {
  const sw = simCanvas.width;
  const sh = simCanvas.height;
  if (sw <= 0 || sh <= 0) return null;

  const maxSide = 1600;
  const scale = Math.min(1, maxSide / Math.max(sw, sh));
  const outW = Math.max(640, Math.round(sw * scale));
  const outH = Math.round((sh / sw) * outW);
  const barH = Math.round(Math.max(58, Math.min(84, outW * 0.068)));

  const out = document.createElement("canvas");
  out.width = outW;
  out.height = outH + barH;
  const ctx = out.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#0b0a09";
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(simCanvas, 0, 0, sw, sh, 0, 0, outW, outH);

  const pillSize = Math.round(Math.max(12, Math.min(17, outW * 0.014)));
  drawPill(
    ctx,
    `${condition.shortName.toUpperCase()} · ${severityLabel.toUpperCase()}`,
    Math.round(Math.max(14, outW * 0.02)),
    Math.round(Math.max(14, outW * 0.02)),
    "rgba(0,0,0,0.7)",
    "#fcd34d",
    pillSize
  );

  drawWatermarkBar(
    ctx,
    outW,
    outH,
    barH,
    "Educational approximation · not a medical diagnosis"
  );

  return canvasToPngBlob(out);
}
