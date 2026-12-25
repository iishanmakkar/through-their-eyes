"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Species } from "@/types/species";
import { createVisionRenderer, type VisionRendererLike } from "@/lib/gl/vision-renderer";
import { buildConeMatrix, blurSigmaPx } from "@/lib/vision-math";
import {
  buildComparisonCardBlob,
  buildSinglePhotoBlob,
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

const IDENTITY = [1, 0, 0, 0, 1, 0, 0, 0, 1];

const BUILT_IN_SCENES: {
  id: SceneId;
  label: string;
  src?: string;
  icon: React.ElementType;
}[] = [
  { id: "meadow", label: "Meadow", src: "/images/scene-meadow.jpg", icon: Flower2 },
  { id: "reef", label: "Coral reef", src: "/images/scene-reef.jpg", icon: Waves },
  { id: "night", label: "Night forest", src: "/images/scene-night.jpg", icon: MoonStar },
  { id: "chart", label: "Color chart", icon: Palette },
];

const NOCTURNAL_IDS = new Set([
  "barn-owl",
  "great-horned-owl",
  "bat",
  "gecko",
  "cat",
  "house-mouse",
  "rat",
  "firefly",
  "toad",
]);

function defaultSceneFor(species: Species): SceneId {
  if (species.category === "fish" || species.id === "sea-turtle" || species.id === "mantis-shrimp" || species.id === "common-cuttlefish") {
    return "reef";
  }
  if (NOCTURNAL_IDS.has(species.id)) return "night";
  return "meadow";
}

function makePatternCanvas(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 1280;
  c.height = 720;
  const ctx = c.getContext("2d")!;
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, "#38bdf8");
  sky.addColorStop(0.55, "#fef9c3");
  sky.addColorStop(1, "#4ade80");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 720);
  // Sun + clouds
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.arc(1080, 120, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  for (const [x, y, s] of [
    [220, 100, 1],
    [760, 80, 0.8],
  ] as const) {
    ctx.beginPath();
    ctx.arc(x, y, 42 * s, 0, Math.PI * 2);
    ctx.arc(x + 48 * s, y + 8 * s, 34 * s, 0, Math.PI * 2);
    ctx.arc(x - 48 * s, y + 10 * s, 30 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  // Color bars
  const colors = [
    "#ef4444",
    "#f97316",
    "#facc15",
    "#22c55e",
    "#06b6d4",
    "#3b82f6",
    "#8b5cf6",
    "#ec4899",
  ];
  colors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(50 + i * 74, 240, 62, 220);
  });
  // Neutral grayscale calibration strip
  for (let i = 0; i < 8; i++) {
    const v = Math.round((i / 7) * 255);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(50 + i * 74, 480, 62, 48);
  }
  // Circles + petals
  colors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(135 + i * 145, 610, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.beginPath();
    ctx.arc(135 + i * 145, 610, 15, 0, Math.PI * 2);
    ctx.fill();
  });
  // Labels
  ctx.fillStyle = "#0f172a";
  ctx.font = "700 38px system-ui, sans-serif";
  ctx.fillText("Red   Orange   Yellow   Green   Blue   Violet", 50, 200);
  ctx.font = "600 22px system-ui, sans-serif";
  ctx.fillStyle = "rgba(15,23,42,0.72)";
  ctx.fillText("Synthetic calibration chart — white stays white", 50, 690);
  // Crisp architectural silhouette for acuity check
  ctx.fillStyle = "#78350f";
  ctx.fillRect(940, 330, 250, 180);
  ctx.fillStyle = "#451a03";
  ctx.beginPath();
  ctx.moveTo(918, 330);
  ctx.lineTo(1065, 232);
  ctx.lineTo(1212, 330);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e0f2fe";
  ctx.fillRect(980, 372, 52, 52);
  ctx.fillRect(1098, 372, 52, 52);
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

export function VisionViewer({ species }: { species: Species }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<VisionRendererLike | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sourceRef = useRef<TexImageSource | null>(null);
  const staticRef = useRef<StaticSource | null>(null);
  const uploadedUrlRef = useRef<string | null>(null);
  const dirtyRef = useRef(true);
  const draggingRef = useRef<number | null>(null);
  const rafRef = useRef<number>(0);
  const uploadGenRef = useRef(0);
  const camGenRef = useRef(0);
  const sceneGenRef = useRef(0);
  const lastCamSrcSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const lastCamRenderRef = useRef(0);

  const initialScene = useMemo(() => defaultSceneFor(species), [species]);

  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [sourceKind, setSourceKind] = useState<SourceKind>("scene");
  const [activeScene, setActiveScene] = useState<SceneId | null>(initialScene);
  const [sceneLoading, setSceneLoading] = useState(false);
  const [imgUrl, setImgUrl] = useState<string>("");
  const [aspect, setAspect] = useState(16 / 9);
  const [mode, setMode] = useState<ViewMode>("slider");
  const [sliderPos, setSliderPos] = useState(50);
  const [facing, setFacing] = useState<"user" | "environment">("user");
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [compatMode, setCompatMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exportBusy, setExportBusy] = useState<null | "card" | "photo" | "share">(null);
  const [shareNotice, setShareNotice] = useState<string | null>(null);

  const params = useMemo(() => {
    const colorOn =
      species.effects.color.enabled &&
      species.effects.color.label !== "UNKNOWN" &&
      species.id !== "human";
    const sharpOn =
      species.effects.sharpness.enabled &&
      species.effects.sharpness.label !== "UNKNOWN" &&
      species.id !== "human";
    const lowOn =
      species.effects.lowLight.enabled &&
      species.effects.lowLight.label !== "UNKNOWN" &&
      species.id !== "human";
    return {
      colorOn,
      sharpOn,
      lowOn,
      matrix: colorOn ? buildConeMatrix(species.cones) : IDENTITY,
      brightness: lowOn ? species.lowLight.brightness : 1,
      noise: lowOn ? species.lowLight.noise : 0,
    };
  }, [species]);

  const paramsRef = useRef(params);
  const facingRef = useRef(facing);
  const cameraOnRef = useRef(cameraOn);
  const sourceKindRef = useRef(sourceKind);

  useEffect(() => {
    paramsRef.current = params;
    facingRef.current = facing;
    cameraOnRef.current = cameraOn;
    sourceKindRef.current = sourceKind;
  }, [params, facing, cameraOn, sourceKind]);

  const renderNow = useCallback(
    (time: number) => {
      const r = rendererRef.current;
      const src = sourceRef.current;
      if (!r || !src) return;
      const p = paramsRef.current;
      r.render({
        coneMatrix: p.matrix,
        blurSigmaPx: p.sharpOn ? blurSigmaPx(species.acuity.value, r.width) : 0,
        brightness: p.brightness,
        noise: p.noise,
        flipX: cameraOnRef.current && facingRef.current === "user",
        time,
      });
    },
    [species.acuity.value]
  );

  const applyStatic = useCallback((s: StaticSource) => {
    const r = rendererRef.current;
    if (s.isObjectUrl) {
      if (uploadedUrlRef.current && uploadedUrlRef.current !== s.url) {
        URL.revokeObjectURL(uploadedUrlRef.current);
      }
      uploadedUrlRef.current = s.url;
    }
    setError(null);
    staticRef.current = s;
    sourceRef.current = s.el;
    setImgUrl(s.url);
    setAspect(s.w / s.h);
    setSourceKind(s.kind);
    if (r) {
      r.setSize(s.w, s.h);
      r.uploadSource(s.el);
    }
    dirtyRef.current = true;
  }, []);

  const stopCamera = useCallback(() => {
    camGenRef.current++;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    lastCamSrcSizeRef.current = { w: 0, h: 0 };
    setCameraOn(false);
    if (staticRef.current) {
      const s = staticRef.current;
      sourceRef.current = s.el;
      setImgUrl(s.url);
      setAspect(s.w / s.h);
      setSourceKind(s.kind);
      const r = rendererRef.current;
      if (r) {
        r.setSize(s.w, s.h);
        r.uploadSource(s.el);
      }
    }
    dirtyRef.current = true;
  }, []);

  const loadBuiltInScene = useCallback(
    (sceneId: SceneId) => {
      if (cameraOnRef.current) stopCamera();
      const gen = ++sceneGenRef.current;
      const meta = BUILT_IN_SCENES.find((s) => s.id === sceneId);
      setActiveScene(sceneId);
      if (!meta || sceneId === "chart" || !meta.src) {
        const pattern = makePatternCanvas();
        applyStatic({
          el: pattern,
          url: pattern.toDataURL("image/png"),
          w: pattern.width,
          h: pattern.height,
          kind: "pattern",
        });
        setSceneLoading(false);
        return;
      }
      setSceneLoading(true);
      const img = new Image();
      img.onload = () => {
        if (gen !== sceneGenRef.current) return;
        applyStatic({
          el: img,
          url: meta.src!,
          w: img.naturalWidth,
          h: img.naturalHeight,
          kind: "scene",
        });
        setSceneLoading(false);
      };
      img.onerror = () => {
        if (gen !== sceneGenRef.current) return;
        // Fallback to calibration chart if scene image fails to load
        const pattern = makePatternCanvas();
        applyStatic({
          el: pattern,
          url: pattern.toDataURL("image/png"),
          w: pattern.width,
          h: pattern.height,
          kind: "pattern",
        });
        setSceneLoading(false);
      };
      img.src = meta.src;
    },
    [applyStatic, stopCamera]
  );

  const startCamera = useCallback(async (face: "user" | "environment") => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        "Camera is not available here. Browsers allow camera access only on HTTPS or localhost — upload a photo or explore the built-in scenes instead."
      );
      return;
    }
    setCameraBusy(true);
    setCameraError(null);
    const gen = ++camGenRef.current;

    // On iOS Safari & Android, two cameras cannot be held open at once;
    // stop the current stream before requesting the switched lens.
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      lastCamSrcSizeRef.current = { w: 0, h: 0 };
    }

    let stream: MediaStream | null = null;
    try {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: face },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } catch (constraintErr) {
        // Retry with minimal constraints if a device rejects ideal 720p/facingMode
        if (
          constraintErr instanceof DOMException &&
          (constraintErr.name === "OverconstrainedError" ||
            constraintErr.name === "ConstraintNotSatisfiedError")
        ) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        } else {
          throw constraintErr;
        }
      }

      if (gen !== camGenRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      // Detect actual facingMode from the granted track so mirror matches reality
      const videoTrack = stream.getVideoTracks()[0];
      const reportedFacing = videoTrack?.getSettings?.().facingMode;
      const resolvedFacing: "user" | "environment" =
        reportedFacing === "environment" || reportedFacing === "user"
          ? reportedFacing
          : face;

      // Cleanly fall back if the OS/user disconnects or revokes the camera
      videoTrack?.addEventListener("ended", () => {
        if (streamRef.current === stream) {
          stopCamera();
          setCameraError("Camera disconnected. Restart the camera or pick a scene to continue.");
        }
      });

      streamRef.current = stream;
      lastCamSrcSizeRef.current = { w: 0, h: 0 };
      setFacing(resolvedFacing);
      facingRef.current = resolvedFacing;
      setActiveScene(null);
      setSourceKind("camera");
      setCameraOn(true);

      const v = videoRef.current;
      if (v) {
        v.srcObject = stream;
        try {
          await v.play();
        } catch {
          if (gen !== camGenRef.current) return;
          stream.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
          setCameraOn(false);
          if (staticRef.current) setSourceKind(staticRef.current.kind);
          setCameraError(
            "Camera opened, but video playback failed in this browser. Try uploading a photo instead."
          );
          return;
        }
      }
    } catch (e) {
      if (gen !== camGenRef.current) return;
      setCameraOn(false);
      if (staticRef.current) setSourceKind(staticRef.current.kind);
      const name = e instanceof DOMException ? e.name : "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setCameraError(
          "Camera permission was denied. Allow camera access in your browser address bar/settings, or upload a photo instead."
        );
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        setCameraError(
          "No camera was detected on this device. Upload a photo or try one of the built-in scenes instead."
        );
      } else if (name === "NotReadableError" || name === "TrackStartError") {
        setCameraError(
          "Your camera appears to be in use by another app or tab. Close it and try again."
        );
      } else {
        setCameraError(
          "Could not open the camera. Upload a photo or use a built-in scene instead."
        );
      }
    } finally {
      if (gen === camGenRef.current) setCameraBusy(false);
    }
  }, [stopCamera]);

  // Re-attach live stream whenever <video> mounts (first camera start or mode switch).
  useEffect(() => {
    if (sourceKind !== "camera") return;
    const v = videoRef.current;
    const stream = streamRef.current;
    if (!v || !stream) return;
    if (v.srcObject !== stream) {
      v.srcObject = stream;
    }
    if (v.paused) {
      void v.play().catch(() => {
        if (streamRef.current === stream) {
          stream.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
          setCameraOn(false);
          if (staticRef.current) setSourceKind(staticRef.current.kind);
          setCameraError(
            "Camera opened, but autoplay was blocked. Tap Use live camera again or upload a photo."
          );
        }
      });
    }
  }, [sourceKind, mode]);

  // Renderer lifecycle + initial scene + RAF loop.
  // Safe under React StrictMode and Next.js 16 <Activity> hide/show cycles.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: VisionRendererLike | null = null;
    try {
      const forceCpu =
        typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("cpu") === "1";
      const created = createVisionRenderer(canvas, forceCpu);
      renderer = created.renderer;
      rendererRef.current = renderer;
      setCompatMode(!created.webgl2);
      setReady(true);

      // Re-upload previously active static source if resuming from <Activity>, else load default scene
      if (staticRef.current) {
        const s = staticRef.current;
        sourceRef.current = s.el;
        renderer.setSize(s.w, s.h);
        renderer.uploadSource(s.el);
        dirtyRef.current = true;
      } else {
        loadBuiltInScene(initialScene);
      }
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Rendering could not be initialized in this browser."
      );
      return;
    }

    const tick = (t: number) => {
      const r = rendererRef.current;
      if (r) {
        if (cameraOnRef.current && sourceKindRef.current === "camera") {
          const v = videoRef.current;
          if (v && v.readyState >= 2 && v.videoWidth > 0 && v.videoHeight > 0) {
            // Throttle camera texture upload + render together to ~30fps (saves GPU/battery).
            if (t - lastCamRenderRef.current >= 33) {
              lastCamRenderRef.current = t;
              // Track raw video dimensions (NOT capped r.width) so FBOs never thrash.
              if (
                lastCamSrcSizeRef.current.w !== v.videoWidth ||
                lastCamSrcSizeRef.current.h !== v.videoHeight
              ) {
                lastCamSrcSizeRef.current = { w: v.videoWidth, h: v.videoHeight };
                r.setSize(v.videoWidth, v.videoHeight);
                setAspect(v.videoWidth / v.videoHeight);
              }
              sourceRef.current = v;
              r.uploadSource(v);
              renderNow(t / 1000);
            }
          }
        } else if (dirtyRef.current) {
          renderNow(t / 1000);
          dirtyRef.current = false;
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      // Increment generation counters to cancel any in-flight async loads/camera requests.
      /* eslint-disable react-hooks/exhaustive-deps */
      camGenRef.current++;
      sceneGenRef.current++;
      uploadGenRef.current++;
      /* eslint-enable react-hooks/exhaustive-deps */
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
        lastCamSrcSizeRef.current = { w: 0, h: 0 };
        setCameraOn(false);
        if (staticRef.current) {
          setSourceKind(staticRef.current.kind);
        }
      }
      renderer?.destroy?.();
      if (rendererRef.current === renderer) {
        rendererRef.current = null;
      }
    };
  }, [initialScene, loadBuiltInScene, renderNow]);

  // Revoke any uploaded object URL only on full component unmount
  useEffect(() => {
    return () => {
      if (uploadedUrlRef.current) {
        URL.revokeObjectURL(uploadedUrlRef.current);
        uploadedUrlRef.current = null;
      }
    };
  }, []);

  // Mark dirty when species params change
  useEffect(() => {
    dirtyRef.current = true;
  }, [params, species.id]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (cameraOn) stopCamera();
    const gen = ++uploadGenRef.current;
    sceneGenRef.current++;
    setActiveScene(null);
    setSceneLoading(false);
    const url = URL.createObjectURL(file);

    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: "from-image",
      });
      if (gen !== uploadGenRef.current) {
        bitmap.close();
        URL.revokeObjectURL(url);
        return;
      }
      applyStatic({
        el: bitmap,
        url,
        w: bitmap.width,
        h: bitmap.height,
        kind: "image",
        isObjectUrl: true,
      });
      return;
    } catch {
      /* fall through to <img> decoding */
    }
    if (gen !== uploadGenRef.current) {
      URL.revokeObjectURL(url);
      return;
    }
    const img = new Image();
    img.onload = () => {
      if (gen !== uploadGenRef.current) {
        URL.revokeObjectURL(url);
        return;
      }
      applyStatic({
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
      setError("That file could not be read as an image. Try a JPG, PNG, or WebP.");
    };
    img.src = url;
  };

  const flashNotice = (msg: string) => {
    setShareNotice(msg);
    setTimeout(() => setShareNotice((prev) => (prev === msg ? null : prev)), 4000);
  };

  const buildExport = async (kind: ExportMode): Promise<{ blob: Blob; filename: string } | null> => {
    const r = rendererRef.current;
    const simCanvas = canvasRef.current;
    if (!r || !simCanvas) return null;
    renderNow(performance.now() / 1000);

    if (kind === "photo") {
      const blob = await buildSinglePhotoBlob({ species, simCanvas });
      if (!blob) return null;
      return { blob, filename: `${species.id}-vision-through-their-eyes.png` };
    }
    const blob = await buildComparisonCardBlob({
      species,
      origSource: sourceRef.current,
      simCanvas,
      flipOriginal: cameraOnRef.current && facingRef.current === "user",
    });
    if (!blob) return null;
    return { blob, filename: `human-vs-${species.id}-eyes.png` };
  };

  const onDownload = async (kind: ExportMode) => {
    setExportBusy(kind);
    try {
      const res = await buildExport(kind);
      if (!res) {
        setError("Image export failed in this browser. Try taking a screenshot.");
        return;
      }
      triggerDownload(res.blob, res.filename);
      flashNotice(
        kind === "photo"
          ? "Saved watermarked animal-vision photo!"
          : "Saved watermarked side-by-side comparison card!"
      );
    } catch {
      setError("Could not create the PNG image. Try again or take a screenshot.");
    } finally {
      setExportBusy(null);
    }
  };

  const onShareImage = async () => {
    setExportBusy("share");
    try {
      // Export the comparison card in slider/side modes, or the single animal photo in sim-only mode
      const exportKind: ExportMode = mode === "sim" ? "photo" : "card";
      const res = await buildExport(exportKind);
      if (!res) {
        setError("Could not prepare the image to share. Try taking a screenshot.");
        return;
      }
      const pageUrl = typeof window !== "undefined" ? window.location.href : "";
      const outcome = await shareImageOrDownload({
        blob: res.blob,
        filename: res.filename,
        title: `Human vs ${species.name} — Through Their Eyes`,
        text: `See how a ${species.name.toLowerCase()} sees the world (${species.cones.length} cone${species.cones.length === 1 ? "" : "s"}, ${species.acuity.value} cpd, ${species.fieldOfView.horizontal}° FOV). Try it yourself:`,
        url: pageUrl,
      });
      if (outcome === "shared") {
        flashNotice("Shared!");
      } else if (outcome === "downloaded") {
        flashNotice("Image saved with watermark — attach it to WhatsApp, Instagram, X, or any chat!");
      }
    } catch {
      setError("Could not share the image. Try downloading it instead.");
    } finally {
      setExportBusy(null);
    }
  };

  const shareOnX = () => {
    const pageUrl = typeof window !== "undefined" ? window.location.href : "";
    const text = `Ever wondered how a ${species.name.toLowerCase()} actually sees the world? Try this free on-device animal vision simulator (${species.cones.length} cone${species.cones.length === 1 ? "" : "s"}, ${species.acuity.value} cpd, ${species.fieldOfView.horizontal}° FOV) 👀`;
    const intent = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(pageUrl)}`;
    window.open(intent, "_blank", "noopener,noreferrer");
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
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.min(98, Math.max(2, pct)));
  };

  const isCameraSource = sourceKind === "camera";

  const originalMedia = isCameraSource ? (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      className={`absolute inset-0 h-full w-full object-cover ${
        facing === "user" ? "-scale-x-100" : ""
      }`}
      aria-label="Your live camera feed (original)"
    />
  ) : imgUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imgUrl}
      alt={
        sourceKind === "pattern"
          ? "Synthetic color calibration chart (original)"
          : sourceKind === "scene"
            ? "Selected wild reference scene (original)"
            : "Your uploaded photo (original)"
      }
      className="absolute inset-0 h-full w-full object-cover"
      draggable={false}
    />
  ) : (
    <div
      className="absolute inset-0 bg-gradient-to-br from-emerald-950 via-stone-900 to-amber-950"
      aria-hidden="true"
    />
  );

  const sharpState = !params.sharpOn
    ? species.id === "human"
      ? "reference"
      : "skipped"
    : species.acuity.value >= 60
      ? "no blur needed"
      : "applied";

  const appliedChips = [
    {
      label: "Color",
      text: params.colorOn ? "applied" : species.id === "human" ? "reference" : "skipped",
      on: params.colorOn,
    },
    { label: "Sharpness", text: sharpState, on: sharpState === "applied" },
    {
      label: "Low-light",
      text: params.lowOn ? "applied" : species.id === "human" ? "reference" : "skipped",
      on: params.lowOn,
    },
  ];

  return (
    <div>
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
        >
          {error} Try a recent version of Chrome, Edge, Firefox, or Safari.
        </div>
      )}

      {/* Scene selector pills */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Built-in test scenes">
          <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
            Scene
          </span>
          {BUILT_IN_SCENES.map((s) => {
            const Icon = s.icon;
            const active = activeScene === s.id && sourceKind !== "camera" && sourceKind !== "image";
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => loadBuiltInScene(s.id)}
                aria-pressed={active}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "border-transparent bg-stone-900 text-[#faf8f3] shadow-sm dark:bg-amber-300 dark:text-stone-950"
                    : "border-stone-900/15 bg-white/75 text-stone-700 hover:border-stone-900/35 hover:bg-white dark:border-stone-100/15 dark:bg-stone-900/65 dark:text-stone-200 dark:hover:border-stone-100/40"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {s.label}
              </button>
            );
          })}
        </div>

        {/* Comparison mode segmented switch */}
        <div
          className="inline-flex rounded-full border border-stone-900/15 bg-white/80 p-1 backdrop-blur-sm dark:border-stone-100/15 dark:bg-stone-900/80"
          role="group"
          aria-label="Comparison mode"
        >
          {(
            [
              { id: "slider", label: "Slider", icon: SlidersHorizontal },
              { id: "side", label: "Split", icon: Columns2 },
              { id: "sim", label: "Sim only", icon: MonitorPlay },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              onClick={() => setMode(m.id)}
              className={`flex min-h-[34px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                mode === m.id
                  ? "bg-stone-900 text-[#faf8f3] dark:bg-amber-300 dark:text-stone-950"
                  : "text-stone-500 hover:text-foreground dark:text-stone-400"
              }`}
            >
              <m.icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Viewer stage */}
      <div
        ref={containerRef}
        className={
          mode === "side"
            ? "grid grid-cols-1 gap-4 md:grid-cols-2"
            : "relative select-none overflow-hidden rounded-3xl border border-stone-900/15 bg-black shadow-2xl shadow-stone-950/20 dark:border-stone-100/15 dark:shadow-black/60"
        }
        style={mode === "slider" ? { touchAction: "pan-y", cursor: "ew-resize" } : undefined}
        onPointerDown={(e) => {
          if (mode !== "slider" || draggingRef.current !== null) return;
          draggingRef.current = e.pointerId;
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          updateSliderFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current === e.pointerId && mode === "slider") {
            updateSliderFromClientX(e.clientX);
          }
        }}
        onPointerUp={(e) => {
          if (draggingRef.current === e.pointerId) draggingRef.current = null;
        }}
        onPointerCancel={(e) => {
          if (draggingRef.current === e.pointerId) draggingRef.current = null;
        }}
      >
        {/* Original pane: stays mounted (not display:none) in sim mode so live <video> keeps decoding */}
        <div
          className={
            mode === "slider"
              ? "absolute inset-0 z-10"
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
              Human · before
            </span>
          )}
        </div>

        {/* Simulation pane (WebGL canvas never remounts across mode changes) */}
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
            aria-label={`Simulation of ${species.name} vision`}
          />
          {(!ready || sceneLoading) && !error && (
            <div className="absolute inset-0 flex items-center justify-center bg-stone-950/70 text-sm text-stone-200 backdrop-blur-sm">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-amber-300" aria-hidden="true" />
              {ready ? "Loading scene…" : "Starting WebGL renderer…"}
            </div>
          )}
          <span className="absolute right-3.5 top-3.5 rounded-full border border-amber-300/30 bg-black/60 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-200 backdrop-blur-md">
            {species.name} · approx.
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

      {/* Accessible keyboard slider control */}
      {mode === "slider" && (
        <div className="mt-3 flex items-center gap-3 text-xs font-medium text-stone-500 dark:text-stone-400">
          <span className="shrink-0">Human</span>
          <input
            type="range"
            min={2}
            max={98}
            value={sliderPos}
            onChange={(e) => setSliderPos(Number(e.target.value))}
            className="w-full accent-amber-600 dark:accent-amber-300"
            aria-label="Before and after comparison slider position"
          />
          <span className="shrink-0">{species.name}</span>
          <span className="w-10 shrink-0 text-right font-mono tabular-nums">
            {Math.round(sliderPos)}%
          </span>
        </div>
      )}

      {/* Action buttons */}
      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="btn-primary min-h-[44px] !px-5 !py-2.5 text-xs"
        >
          <ImagePlus className="mr-1.5 h-4 w-4" aria-hidden="true" /> Upload your photo
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          aria-label="Upload an image"
          onChange={(e) => {
            void onFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        {cameraOn ? (
          <button
            type="button"
            onClick={stopCamera}
            className="btn-outline min-h-[44px] !px-4 !py-2.5 text-xs"
          >
            <CameraOff className="mr-1.5 h-4 w-4" aria-hidden="true" /> Stop camera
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
            onClick={() => {
              const next = facing === "user" ? "environment" : "user";
              void startCamera(next);
            }}
            className="btn-ghost min-h-[44px] !px-3 !py-2.5 text-xs disabled:opacity-40"
            aria-label="Switch between front and back camera"
          >
            <SwitchCamera className="mr-1.5 h-4 w-4" aria-hidden="true" /> Flip camera
          </button>
        )}

        <button
          type="button"
          onClick={() => void onShareImage()}
          disabled={!ready || exportBusy !== null}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-amber-300 px-4 py-2.5 text-xs font-semibold text-stone-950 shadow-sm transition-all hover:bg-amber-200 active:scale-[0.98] disabled:opacity-50"
          title="Share watermarked PNG to WhatsApp, Instagram, Telegram, Messages, X, or save it"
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
          title="Download watermarked side-by-side Human vs animal comparison PNG"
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
          title="Download watermarked animal-vision photo only"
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
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-stone-900/20 bg-stone-900 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-stone-700 active:scale-[0.98] dark:border-white/20 dark:bg-white dark:text-stone-950 dark:hover:bg-stone-200"
        >
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" /> Post on X
        </button>

        <button
          type="button"
          onClick={() => void copyLink()}
          className="btn-ghost min-h-[44px] !px-3 !py-2.5 text-xs"
          aria-label="Copy link to this species view"
        >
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

      {/* Effect status chips */}
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        {appliedChips.map((c) => (
          <span
            key={c.label}
            className={`rounded-full border px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider ${
              c.on
                ? "border-emerald-300/60 bg-emerald-50 text-emerald-800 dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-300"
                : "border-stone-900/10 bg-stone-900/[0.04] text-stone-500 dark:border-stone-100/10 dark:bg-white/[0.05] dark:text-stone-400"
            }`}
          >
            {c.label}: {c.text}
          </span>
        ))}
        {compatMode && (
          <span className="rounded-full border border-sky-300/60 bg-sky-50 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-800 dark:border-sky-700/60 dark:bg-sky-950/50 dark:text-sky-300">
            CPU compatibility mode
          </span>
        )}
        <span className="text-[11px] text-stone-500 dark:text-stone-400">
          On-device processing · nothing uploaded
        </span>
      </div>

      {cameraError && (
        <p
          className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
          role="alert"
        >
          {cameraError}
        </p>
      )}
    </div>
  );
}
