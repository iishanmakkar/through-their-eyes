"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  approxMyopiaSnellen,
  diopterPresets,
  diopterToSeverity,
  formatConditionSeverity,
  severityToDiopter,
  type HumanCondition,
} from "@/data/human-conditions";
import {
  createHumanConditionRenderer,
  type HumanConditionRendererLike,
} from "@/lib/gl/human-condition-renderer";
import {
  buildConditionCardBlob,
  buildConditionPhotoBlob,
  shareImageOrDownload,
  triggerDownload,
  type ExportMode,
} from "@/lib/export-card";
import {
  Camera,
  CameraOff,
  Download,
  ImagePlus,
  SwitchCamera,
  ChevronsLeftRight,
  MonitorPlay,
  Columns2,
  SlidersHorizontal,
  Loader2,
  Flower2,
  Waves,
  MoonStar,
  Palette,
  Share2,
  Check,
  Copy,
  ImageDown,
} from "lucide-react";

type SourceKind = "scene" | "pattern" | "image" | "camera";
type ViewMode = "slider" | "side" | "sim";
type SceneId = "meadow" | "reef" | "night" | "chart";

const BUILT_IN_SCENES: { id: SceneId; label: string; src?: string }[] = [
  { id: "meadow", label: "Meadow", src: "/images/scene-meadow.jpg" },
  { id: "reef", label: "Coral reef", src: "/images/scene-reef.jpg" },
  { id: "night", label: "Night forest", src: "/images/scene-night.jpg" },
  { id: "chart", label: "Color chart" },
];

function sceneIcon(id: SceneId) {
  if (id === "meadow") return Flower2;
  if (id === "reef") return Waves;
  if (id === "night") return MoonStar;
  return Palette;
}

function makeTestPattern(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 1280;
  c.height = 720;
  const ctx = c.getContext("2d")!;
  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, "#1d4ed8");
  sky.addColorStop(1, "#bae6fd");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 380);
  ctx.fillStyle = "#16a34a";
  ctx.fillRect(0, 380, 1280, 340);

  const colors = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#2563eb", "#7c3aed"];
  colors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(50 + i * 198, 250, 178, 190);
  });
  for (let i = 0; i < 8; i++) {
    const v = Math.round((i / 7) * 255);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(50 + i * 74, 480, 62, 48);
  }
  // Eye-chart style acuity test letters on the right
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(880, 462, 340, 210);
  ctx.fillStyle = "#09090b";
  ctx.textAlign = "center";
  ctx.font = "700 58px sans-serif";
  ctx.fillText("E", 1050, 520);
  ctx.font = "700 38px sans-serif";
  ctx.fillText("F P", 1050, 566);
  ctx.font = "700 26px sans-serif";
  ctx.fillText("T O Z", 1050, 604);
  ctx.font = "700 18px sans-serif";
  ctx.fillText("L P E D", 1050, 634);
  ctx.font = "700 13px sans-serif";
  ctx.fillText("P E C F D", 1050, 658);
  ctx.textAlign = "left";

  ctx.fillStyle = "#0f172a";
  ctx.font = "700 34px system-ui, sans-serif";
  ctx.fillText("Red   Orange   Yellow   Green   Blue   Violet", 50, 196);
  ctx.font = "600 22px system-ui, sans-serif";
  ctx.fillStyle = "rgba(15,23,42,0.78)";
  ctx.fillText("Color + Acuity Calibration Chart — white stays white", 50, 668);
  return c;
}

interface StaticSource {
  el: TexImageSource;
  url: string;
  w: number;
  h: number;
  kind: "scene" | "pattern" | "image";
  isObjectUrl?: boolean;
}

export function HumanVisionViewer({ condition }: { condition: HumanCondition }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const rendererRef = useRef<HumanConditionRendererLike | null>(null);
  const sourceRef = useRef<TexImageSource | null>(null);
  const staticUrlRef = useRef<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);
  const cameraOnRef = useRef(false);
  const facingRef = useRef<"user" | "environment">("user");
  const uploadGenRef = useRef(0);

  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [sourceKind, setSourceKind] = useState<SourceKind>("scene");
  const [activeScene, setActiveScene] = useState<SceneId | null>("meadow");
  const [sceneLoading, setSceneLoading] = useState(false);
  const [imgUrl, setImgUrl] = useState("");
  const [aspect, setAspect] = useState(16 / 9);
  const [mode, setMode] = useState<ViewMode>("slider");
  const [sliderPos, setSliderPos] = useState(50);
  const [severity, setSeverity] = useState(condition.defaultSeverity);
  const [axisDeg, setAxisDeg] = useState(24);
  const [facing, setFacing] = useState<"user" | "environment">("user");
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [compatMode, setCompatMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exportBusy, setExportBusy] = useState<null | "card" | "photo" | "share">(null);
  const [shareNotice, setShareNotice] = useState<string | null>(null);

  const diopterVal = condition.diopterScale ? severityToDiopter(condition, severity) : 0;
  const severityLabel = condition.diopterScale && condition.id === "astigmatism" && diopterVal > 0
    ? `${formatConditionSeverity(condition, severity)} × ${axisDeg}°`
    : formatConditionSeverity(condition, severity);
  const severityRef = useRef(severity);
  const axisDegRef = useRef(axisDeg);
  const conditionRef = useRef(condition);
  useEffect(() => {
    severityRef.current = severity;
    axisDegRef.current = axisDeg;
    conditionRef.current = condition;
  }, [severity, axisDeg, condition]);

  const setExactDiopter = (nextAbs: number) => {
    if (!condition.diopterScale) return;
    const clamped = Math.max(0, Math.min(condition.diopterScale.max, Math.round(nextAbs * 4) / 4));
    setSeverity(diopterToSeverity(condition, clamped));
  };

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    cameraOnRef.current = false;
    setCameraOn(false);
  }, []);

  const renderNow = useCallback((tSec: number) => {
    const r = rendererRef.current;
    const src = sourceRef.current;
    if (!r || !src) return;
    if (src instanceof HTMLVideoElement && src.readyState < 2) return;
    r.uploadSource(src);
    r.render({
      params:
        conditionRef.current.id === "astigmatism"
          ? {
              ...conditionRef.current.shader,
              astigmatismAngle: (axisDegRef.current * Math.PI) / 180,
            }
          : conditionRef.current.shader,
      severity: severityRef.current,
      flipX: cameraOnRef.current && facingRef.current === "user",
      time: tSec,
    });
  }, []);

  const applyStaticSource = useCallback(
    (s: StaticSource) => {
      if (staticUrlRef.current) {
        URL.revokeObjectURL(staticUrlRef.current);
        staticUrlRef.current = null;
      }
      if (s.isObjectUrl) staticUrlRef.current = s.url;
      sourceRef.current = s.el;
      setImgUrl(s.url);
      setSourceKind(s.kind);
      const maxDim = 1440;
      const scale = Math.min(1, maxDim / Math.max(s.w, s.h));
      const rw = Math.max(2, Math.round(s.w * scale));
      const rh = Math.max(2, Math.round(s.h * scale));
      setAspect(rw / rh);
      rendererRef.current?.setSize(rw, rh);
      renderNow(performance.now() / 1000);
    },
    [renderNow]
  );

  const loadScene = useCallback(
    (id: SceneId) => {
      const gen = ++uploadGenRef.current;
      stopCamera();
      setError(null);
      setActiveScene(id);
      if (id === "chart") {
        const pattern = makeTestPattern();
        applyStaticSource({
          el: pattern,
          url: pattern.toDataURL("image/png"),
          w: pattern.width,
          h: pattern.height,
          kind: "pattern",
        });
        return;
      }
      const def = BUILT_IN_SCENES.find((s) => s.id === id)!;
      setSceneLoading(true);
      const img = new Image();
      img.onload = () => {
        if (gen !== uploadGenRef.current) return;
        setSceneLoading(false);
        applyStaticSource({
          el: img,
          url: def.src!,
          w: img.naturalWidth,
          h: img.naturalHeight,
          kind: "scene",
        });
      };
      img.onerror = () => {
        if (gen !== uploadGenRef.current) return;
        setSceneLoading(false);
        setError("Could not load built-in scene. Showing calibration chart instead.");
        const pattern = makeTestPattern();
        applyStaticSource({
          el: pattern,
          url: pattern.toDataURL("image/png"),
          w: pattern.width,
          h: pattern.height,
          kind: "pattern",
        });
      };
      img.src = def.src!;
    },
    [applyStaticSource, stopCamera]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: HumanConditionRendererLike;
    try {
      renderer = createHumanConditionRenderer(canvas);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Could not initialize renderer.";
      queueMicrotask(() => setError(msg));
      return;
    }
    rendererRef.current = renderer;
    queueMicrotask(() => {
      setCompatMode(renderer.isCompat);
      setReady(true);
      loadScene("meadow");
    });

    // Animate floaters smoothly or live camera continuously
    let active = true;
    const loop = (now: number) => {
      if (!active) return;
      if (cameraOnRef.current || conditionRef.current.shader.floaters) {
        renderNow(now / 1000);
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      active = false;
      cancelAnimationFrame(rafRef.current);
      stopCamera();
      if (staticUrlRef.current) {
        URL.revokeObjectURL(staticUrlRef.current);
        staticUrlRef.current = null;
      }
      renderer.dispose();
      rendererRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-render whenever severity, axis, or condition changes
  useEffect(() => {
    if (!ready) return;
    renderNow(performance.now() / 1000);
  }, [ready, severity, axisDeg, condition, renderNow]);

  const startCamera = async (nextFacing: "user" | "environment") => {
    setCameraBusy(true);
    setCameraError(null);
    stopCamera();
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera access is not supported in this browser.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: nextFacing }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      facingRef.current = nextFacing;
      setFacing(nextFacing);
      const vid = videoRef.current;
      if (vid) {
        vid.srcObject = stream;
        await vid.play();
        const w = vid.videoWidth || 1280;
        const h = vid.videoHeight || 720;
        setAspect(w / h);
        rendererRef.current?.setSize(w, h);
        sourceRef.current = vid;
      }
      cameraOnRef.current = true;
      setCameraOn(true);
      setSourceKind("camera");
      setActiveScene(null);
    } catch (e) {
      setCameraError(
        e instanceof Error ? e.message : "Could not open camera. Check permissions and try again."
      );
    } finally {
      setCameraBusy(false);
    }
  };

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const gen = ++uploadGenRef.current;
    stopCamera();
    setActiveScene(null);
    setError(null);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (gen !== uploadGenRef.current) {
        URL.revokeObjectURL(url);
        return;
      }
      applyStaticSource({
        el: img,
        url,
        w: img.naturalWidth,
        h: img.naturalHeight,
        kind: "image",
        isObjectUrl: true,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      if (gen !== uploadGenRef.current) return;
      setError("Could not read that file as an image. Try JPG, PNG, or WebP.");
    };
    img.src = url;
    e.target.value = "";
  };

  const flashNotice = (msg: string) => {
    setShareNotice(msg);
    setTimeout(() => setShareNotice((prev) => (prev === msg ? null : prev)), 4000);
  };

  const buildExport = async (kind: ExportMode) => {
    const simCanvas = canvasRef.current;
    if (!rendererRef.current || !simCanvas) return null;
    renderNow(performance.now() / 1000);
    if (kind === "photo") {
      const blob = await buildConditionPhotoBlob({
        condition,
        severityLabel,
        simCanvas,
      });
      return blob ? { blob, filename: `${condition.id}-vision-through-their-eyes.png` } : null;
    }
    const blob = await buildConditionCardBlob({
      condition,
      severityLabel,
      origSource: sourceRef.current,
      simCanvas,
      flipOriginal: cameraOnRef.current && facingRef.current === "user",
    });
    return blob ? { blob, filename: `20-20-vs-${condition.id}-vision.png` } : null;
  };

  const onDownload = async (kind: ExportMode) => {
    setExportBusy(kind);
    try {
      const res = await buildExport(kind);
      if (!res) {
        setError("Image export failed in this browser.");
        return;
      }
      triggerDownload(res.blob, res.filename);
      flashNotice(
        kind === "photo"
          ? "Saved watermarked photo!"
          : "Saved watermarked comparison card!"
      );
    } finally {
      setExportBusy(null);
    }
  };

  const onShareImage = async () => {
    setExportBusy("share");
    try {
      const exportKind: ExportMode = mode === "sim" ? "photo" : "card";
      const res = await buildExport(exportKind);
      if (!res) return;
      const pageUrl = typeof window !== "undefined" ? window.location.href : "";
      const outcome = await shareImageOrDownload({
        blob: res.blob,
        filename: res.filename,
        title: `${condition.name} — Through Their Eyes`,
        text: `See how ${condition.name.toLowerCase()} (${severityLabel}) affects vision. Interactive on-device simulator:`,
        url: pageUrl,
      });
      if (outcome === "shared") flashNotice("Shared!");
      else if (outcome === "downloaded")
        flashNotice("Image saved with watermark — attach it to any chat or post!");
    } finally {
      setExportBusy(null);
    }
  };

  const shareOnX = () => {
    const pageUrl = typeof window !== "undefined" ? window.location.href : "";
    const text = `Ever wondered how ${condition.name.toLowerCase()} actually looks? Try this interactive on-device simulator (${severityLabel}) 👀`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(pageUrl)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  };

  const updateSliderFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setSliderPos(Math.min(98, Math.max(2, ((clientX - rect.left) / rect.width) * 100)));
  };

  const isCameraSource = sourceKind === "camera";

  const originalMedia = isCameraSource ? (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      className={`absolute inset-0 h-full w-full object-cover ${facing === "user" ? "-scale-x-100" : ""}`}
      aria-label="Original live camera feed"
    />
  ) : imgUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={imgUrl} alt="Baseline 20/20 view" className="absolute inset-0 h-full w-full object-cover" />
  ) : null;

  return (
    <div className="min-w-0">
      {/* Scene & mode toolbar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-400">
            Scene
          </span>
          {BUILT_IN_SCENES.map((s) => {
            const Icon = sceneIcon(s.id);
            const active = activeScene === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => loadScene(s.id)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                  active
                    ? "border-transparent bg-amber-300 text-stone-950"
                    : "border-stone-900/12 bg-white/75 text-stone-700 hover:border-amber-600/50 dark:border-stone-100/15 dark:bg-stone-900/65 dark:text-stone-200 dark:hover:border-amber-300/50"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {s.label}
              </button>
            );
          })}
        </div>

        <div className="inline-flex rounded-full border border-stone-900/12 bg-white/75 p-1 dark:border-stone-100/15 dark:bg-stone-900/65">
          {(
            [
              { id: "slider", label: "Slider", Icon: SlidersHorizontal },
              { id: "side", label: "Split", Icon: Columns2 },
              { id: "sim", label: "Sim only", Icon: MonitorPlay },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${
                mode === id
                  ? "bg-stone-900 text-white dark:bg-amber-300 dark:text-stone-950"
                  : "text-stone-600 hover:text-stone-950 dark:text-stone-300 dark:hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Viewport */}
      <div
        ref={containerRef}
        className={
          mode === "side"
            ? "grid gap-3 sm:grid-cols-2"
            : "relative w-full select-none overflow-hidden rounded-3xl border border-stone-900/15 bg-black shadow-2xl dark:border-stone-100/15"
        }
        onPointerDown={(e) => {
          if (mode !== "slider") return;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateSliderFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (mode !== "slider" || e.buttons !== 1) return;
          updateSliderFromClientX(e.clientX);
        }}
      >
        {/* Baseline pane */}
        <div
          className={
            mode === "slider"
              ? "pointer-events-none absolute inset-0 z-10 overflow-hidden"
              : mode === "side"
                ? "relative w-full min-w-0 overflow-hidden rounded-3xl border border-stone-900/15 bg-black shadow-xl dark:border-stone-100/15"
                : "pointer-events-none absolute h-px w-px overflow-hidden opacity-0"
          }
          style={{
            aspectRatio: mode === "side" ? `${aspect}` : undefined,
            clipPath: mode === "slider" ? `inset(0 ${100 - sliderPos}% 0 0)` : undefined,
          }}
          aria-hidden={mode === "sim"}
        >
          {originalMedia}
          {(mode === "side" || mode === "slider") && (
            <span className="absolute left-3.5 top-3.5 z-20 rounded-full border border-white/15 bg-black/55 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-md">
              20/20 · baseline
            </span>
          )}
        </div>

        {/* Simulated condition pane */}
        <div
          className={
            mode === "side"
              ? "relative w-full min-w-0 overflow-hidden rounded-3xl border border-stone-900/15 bg-black shadow-xl dark:border-stone-100/15"
              : "relative w-full"
          }
          style={{ aspectRatio: `${aspect}` }}
        >
          <canvas
            ref={canvasRef}
            role="img"
            className="absolute inset-0 h-full w-full"
            aria-label={`Simulation of ${condition.name}`}
          />
          {(!ready || sceneLoading) && !error && (
            <div className="absolute inset-0 flex items-center justify-center bg-stone-950/70 text-sm text-stone-200 backdrop-blur-sm">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-amber-300" aria-hidden="true" />
              {ready ? "Loading scene…" : "Starting simulator…"}
            </div>
          )}
          <span className="absolute right-3.5 top-3.5 rounded-full border border-amber-300/30 bg-black/65 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-200 backdrop-blur-md">
            {condition.shortName} · {severityLabel}
          </span>
          <span
            className="pointer-events-none absolute bottom-2.5 right-3 z-20 rounded-full border border-white/10 bg-black/45 px-2.5 py-0.5 font-mono text-[9px] font-medium tracking-[0.06em] text-white/75 backdrop-blur-sm"
            aria-hidden="true"
          >
            Through Their Eyes · through-their-eyes-lime.vercel.app
          </span>
          {mode === "slider" && (
            <>
              <div
                className="pointer-events-none absolute inset-y-0 z-20 w-[2px] bg-white/95 shadow-[0_0_16px_rgba(0,0,0,0.75)]"
                style={{ left: `${sliderPos}%` }}
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute top-1/2 z-20 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-stone-950/75 text-amber-200 shadow-2xl backdrop-blur-md"
                style={{ left: `${sliderPos}%` }}
                aria-hidden="true"
              >
                <ChevronsLeftRight className="h-5 w-5" />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Comparison slider keyboard control */}
      {mode === "slider" && (
        <div className="mt-3 flex items-center gap-3 text-xs font-medium text-stone-500 dark:text-stone-400">
          <span className="shrink-0">20/20</span>
          <input
            type="range"
            min={2}
            max={98}
            value={Math.round(sliderPos)}
            onChange={(e) => setSliderPos(Number(e.target.value))}
            className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-stone-300 accent-amber-500 dark:bg-stone-700"
            aria-label="Compare 20/20 baseline and simulated condition"
          />
          <span className="shrink-0">{condition.shortName}</span>
          <span className="w-10 text-right font-mono text-[11px]">{Math.round(sliderPos)}%</span>
        </div>
      )}

      {/* Interactive diopter / severity control */}
      {condition.id !== "normal" && condition.diopterScale ? (
        <div className="glass mt-4 rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <label
                htmlFor="diopter-slider"
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400"
              >
                Adjust prescription (exact 0.25 D steps)
              </label>
              <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                <span className="font-serif text-2xl font-medium text-amber-800 dark:text-amber-300">
                  {severityLabel}
                </span>
                {condition.id === "myopia" && (
                  <span className="rounded-full border border-sky-300/50 bg-sky-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sky-900 dark:border-sky-400/30 dark:bg-sky-400/10 dark:text-sky-200">
                    {approxMyopiaSnellen(diopterVal)} approx.
                  </span>
                )}
              </div>
            </div>

            {/* Direct -0.25 / typed value / +0.25 stepper */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setExactDiopter(diopterVal - 0.25)}
                disabled={diopterVal <= 0}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-900/15 bg-white/80 font-mono text-sm font-bold text-stone-800 transition-colors hover:border-amber-500 disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-stone-100"
                aria-label="Decrease strength by 0.25 diopters"
              >
                −
              </button>
              <input
                type="number"
                inputMode="decimal"
                step={0.25}
                min={0}
                max={condition.diopterScale.max}
                value={diopterVal.toFixed(2)}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  if (!Number.isNaN(v)) setExactDiopter(v);
                }}
                aria-label="Diopter strength magnitude"
                className="h-9 w-20 rounded-full border border-stone-900/15 bg-white/90 px-2 text-center font-mono text-xs font-semibold text-stone-900 outline-none focus:border-amber-500 dark:border-white/20 dark:bg-stone-900/80 dark:text-stone-100"
              />
              <button
                type="button"
                onClick={() => setExactDiopter(diopterVal + 0.25)}
                disabled={diopterVal >= condition.diopterScale.max}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-900/15 bg-white/80 font-mono text-sm font-bold text-stone-800 transition-colors hover:border-amber-500 disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-stone-100"
                aria-label="Increase strength by 0.25 diopters"
              >
                +
              </button>
            </div>
          </div>

          <input
            id="diopter-slider"
            type="range"
            min={0}
            max={condition.diopterScale.max}
            step={0.25}
            value={diopterVal}
            onChange={(e) => setExactDiopter(Number(e.target.value))}
            className="mt-3.5 h-2 w-full cursor-pointer appearance-none rounded-full bg-stone-300 accent-amber-500 dark:bg-stone-700"
          />

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setExactDiopter(0)}
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                diopterVal === 0
                  ? "border-amber-400 bg-amber-300 text-stone-950"
                  : "border-stone-900/12 bg-white/60 text-stone-600 hover:border-amber-500/60 dark:border-white/15 dark:bg-white/5 dark:text-stone-300"
              }`}
            >
              0.00 D
            </button>
            {diopterPresets(condition).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setExactDiopter(p)}
                className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                  Math.abs(diopterVal - p) < 0.05
                    ? "border-amber-400 bg-amber-300 text-stone-950"
                    : "border-stone-900/12 bg-white/60 text-stone-600 hover:border-amber-500/60 dark:border-white/15 dark:bg-white/5 dark:text-stone-300"
                }`}
              >
                {condition.diopterScale!.sign}
                {p.toFixed(2)} D
              </button>
            ))}
          </div>

          {condition.id === "astigmatism" && (
            <div className="mt-4 border-t border-stone-900/10 pt-3.5 dark:border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="axis-slider"
                  className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400"
                >
                  Cylinder axis
                </label>
                <div className="flex items-center gap-1.5">
                  {[0, 45, 90, 135, 180].map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => setAxisDeg(deg)}
                      className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                        axisDeg === deg
                          ? "border-amber-400 bg-amber-300 text-stone-950"
                          : "border-stone-900/12 bg-white/60 text-stone-600 hover:border-amber-500/60 dark:border-white/15 dark:bg-white/5 dark:text-stone-300"
                      }`}
                    >
                      {deg}°
                    </button>
                  ))}
                  <span className="ml-1 font-mono text-xs font-bold text-amber-800 dark:text-amber-300">
                    {axisDeg}°
                  </span>
                </div>
              </div>
              <input
                id="axis-slider"
                type="range"
                min={0}
                max={180}
                step={1}
                value={axisDeg}
                onChange={(e) => setAxisDeg(Number(e.target.value))}
                className="mt-2.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-stone-300 accent-amber-500 dark:bg-stone-700"
              />
            </div>
          )}
        </div>
      ) : condition.id !== "normal" ? (
        <div className="glass mt-4 rounded-2xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="severity-slider"
              className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400"
            >
              Condition severity
            </label>
            <div className="flex items-center gap-1.5">
              {(
                [
                  { label: "Mild", v: 0.3 },
                  { label: "Moderate", v: 0.62 },
                  { label: "Severe", v: 0.95 },
                ] as const
              ).map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setSeverity(preset.v)}
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                    Math.abs(severity - preset.v) < 0.08
                      ? "border-amber-400 bg-amber-300 text-stone-950"
                      : "border-stone-900/12 bg-white/60 text-stone-600 hover:border-amber-500/60 dark:border-white/15 dark:bg-white/5 dark:text-stone-300"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
              <span className="ml-2 font-mono text-xs font-bold text-amber-800 dark:text-amber-300">
                {severityLabel}
              </span>
            </div>
          </div>
          <input
            id="severity-slider"
            type="range"
            min={0}
            max={100}
            value={Math.round(severity * 100)}
            onChange={(e) => setSeverity(Number(e.target.value) / 100)}
            className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-stone-300 accent-amber-500 dark:bg-stone-700"
          />
        </div>
      ) : null}

      {/* Action buttons */}
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <input ref={fileRef} type="file" accept="image/*" onChange={onUpload} className="hidden" />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="btn-primary min-h-[44px] !px-4 !py-2.5 text-xs"
        >
          <ImagePlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Upload your photo
        </button>

        {cameraOn ? (
          <button
            type="button"
            onClick={() => {
              stopCamera();
              loadScene(activeScene ?? "meadow");
            }}
            className="btn-outline min-h-[44px] !px-4 !py-2.5 text-xs"
          >
            <CameraOff className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Stop camera
          </button>
        ) : (
          <button
            type="button"
            disabled={cameraBusy}
            onClick={() => void startCamera(facing)}
            className="btn-outline min-h-[44px] !px-4 !py-2.5 text-xs disabled:opacity-60"
          >
            {cameraBusy ? (
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Camera className="mr-1.5 h-4 w-4" aria-hidden="true" />
            )}
            Use live camera
          </button>
        )}

        {cameraOn && (
          <button
            type="button"
            disabled={cameraBusy}
            onClick={() => void startCamera(facing === "user" ? "environment" : "user")}
            className="btn-ghost min-h-[44px] !px-3 !py-2.5 text-xs"
          >
            <SwitchCamera className="mr-1.5 h-4 w-4" aria-hidden="true" /> Flip camera
          </button>
        )}

        <button
          type="button"
          onClick={() => void onShareImage()}
          disabled={!ready || exportBusy !== null}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-amber-300 px-4 py-2.5 text-xs font-semibold text-stone-950 shadow-sm transition-all hover:bg-amber-200 active:scale-[0.98] disabled:opacity-50"
        >
          {exportBusy === "share" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          Share image
        </button>

        <button
          type="button"
          onClick={() => void onDownload("card")}
          disabled={!ready || exportBusy !== null}
          className="btn-outline min-h-[44px] !px-4 !py-2.5 text-xs disabled:opacity-50"
        >
          {exportBusy === "card" ? (
            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Download className="mr-1.5 h-4 w-4" aria-hidden="true" />
          )}
          Download card
        </button>

        <button
          type="button"
          onClick={() => void onDownload("photo")}
          disabled={!ready || exportBusy !== null}
          className="btn-outline min-h-[44px] !px-4 !py-2.5 text-xs disabled:opacity-50"
        >
          {exportBusy === "photo" ? (
            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <ImageDown className="mr-1.5 h-4 w-4" aria-hidden="true" />
          )}
          Download photo
        </button>

        <button
          type="button"
          onClick={shareOnX}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-stone-900/20 bg-stone-900 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-stone-700 dark:border-white/20 dark:bg-white dark:text-stone-950 dark:hover:bg-stone-200"
        >
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" /> Post on X
        </button>

        <button type="button" onClick={() => void copyLink()} className="btn-ghost min-h-[44px] !px-3 !py-2.5 text-xs">
          {copied ? (
            <>
              <Check className="mr-1 h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
              Copy link
            </>
          )}
        </button>
      </div>

      {shareNotice && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 rounded-xl border border-emerald-300/60 bg-emerald-50/90 px-4 py-2 text-xs font-medium text-emerald-900 dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-200"
        >
          {shareNotice}
        </p>
      )}

      {compatMode && (
        <p className="mt-3 text-xs text-sky-700 dark:text-sky-300">
          Running in CPU compatibility mode (WebGL2 unavailable in this browser).
        </p>
      )}
      {error && (
        <p className="mt-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200" role="alert">
          {error}
        </p>
      )}
      {cameraError && (
        <p className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200" role="alert">
          {cameraError}
        </p>
      )}
    </div>
  );
}
