import React from "react";

/**
 * Bespoke "Through Their Eyes" emblem: a precision optical field-guide ring
 * framing a sculpted wildlife eye with a living amber-emerald-violet spectral
 * iris (nodding to UV → visible vision) and twin catchlights.
 */
export function BrandLogo({
  className = "h-10 w-10",
  variant = "auto",
}: {
  className?: string;
  /** "dark" forces dark-surface glow, "auto" adapts to light/dark theme */
  variant?: "dark" | "auto";
}) {
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const irisGrad = `tte-iris-${id}`;
  const ringGrad = `tte-ring-${id}`;
  const rimGrad = `tte-rim-${id}`;
  const bgGrad = `tte-bg-${id}`;
  const clipEye = `tte-eye-${id}`;

  const isDark = variant === "dark";

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        {/* Subtle dark obsidian medallion backing */}
        <radialGradient id={bgGrad} cx="50%" cy="38%" r="65%">
          <stop offset="0%" stopColor={isDark ? "#241f18" : "#221e19"} />
          <stop offset="100%" stopColor={isDark ? "#0d0b09" : "#110f0d"} />
        </radialGradient>

        {/* Gold-to-emerald-to-violet precision outer ring */}
        <linearGradient id={ringGrad} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="45%" stopColor="#f59e0b" />
          <stop offset="78%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#a78bfa" />
        </linearGradient>

        {/* Living spectral iris gradient (predator gold + emerald + violet UV rim) */}
        <radialGradient id={irisGrad} cx="46%" cy="40%" r="58%">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="28%" stopColor="#fbbf24" />
          <stop offset="56%" stopColor="#d97706" />
          <stop offset="80%" stopColor="#059669" />
          <stop offset="100%" stopColor="#6d28d9" />
        </radialGradient>

        {/* Soft luminous lid stroke */}
        <linearGradient id={rimGrad} x1="10" y1="32" x2="54" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.95" />
        </linearGradient>

        <clipPath id={clipEye}>
          <path d="M10.5 32C16.2 22.8 23.8 18.8 32 18.8C40.2 18.8 47.8 22.8 53.5 32C47.8 41.2 40.2 45.2 32 45.2C23.8 45.2 16.2 41.2 10.5 32Z" />
        </clipPath>
      </defs>

      {/* Medallion disc */}
      <circle cx="32" cy="32" r="29" fill={`url(#${bgGrad})`} />

      {/* Outer precision spectral ring */}
      <circle
        cx="32"
        cy="32"
        r="29"
        stroke={`url(#${ringGrad})`}
        strokeWidth="2.1"
        strokeOpacity="0.92"
      />

      {/* Subtle inner dashed calibration ring */}
      <circle
        cx="32"
        cy="32"
        r="24.5"
        stroke="#fef3c7"
        strokeOpacity="0.16"
        strokeWidth="0.9"
        strokeDasharray="1.5 3.5"
      />

      {/* Cardinal optical ticks (field-guide lens aesthetic) */}
      <g stroke="#fde68a" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.65">
        <line x1="32" y1="4.8" x2="32" y2="8.2" />
        <line x1="32" y1="55.8" x2="32" y2="59.2" />
        <line x1="4.8" y1="32" x2="8.2" y2="32" />
        <line x1="55.8" y1="32" x2="59.2" y2="32" />
      </g>

      {/* Clipped eye interior */}
      <g clipPath={`url(#${clipEye})`}>
        {/* Deep velvety sclera vignette */}
        <path
          d="M10.5 32C16.2 22.8 23.8 18.8 32 18.8C40.2 18.8 47.8 22.8 53.5 32C47.8 41.2 40.2 45.2 32 45.2C23.8 45.2 16.2 41.2 10.5 32Z"
          fill="#0b0d0e"
        />

        {/* Living spectral iris */}
        <circle cx="32" cy="32" r="12.6" fill={`url(#${irisGrad})`} />

        {/* Delicate radial iris striations */}
        <g stroke="#1c1914" strokeOpacity="0.28" strokeWidth="0.7" strokeLinecap="round">
          <line x1="32" y1="20.4" x2="32" y2="25.2" />
          <line x1="32" y1="38.8" x2="32" y2="43.6" />
          <line x1="20.6" y1="32" x2="25.4" y2="32" />
          <line x1="38.6" y1="32" x2="43.4" y2="32" />
          <line x1="24" y1="24" x2="27.4" y2="27.4" />
          <line x1="36.6" y1="36.6" x2="40" y2="40" />
          <line x1="40" y1="24" x2="36.6" y2="27.4" />
          <line x1="27.4" y1="36.6" x2="24" y2="40" />
        </g>

        {/* Limbal ring depth */}
        <circle cx="32" cy="32" r="12.4" stroke="#090a0b" strokeOpacity="0.55" strokeWidth="1.3" />

        {/* Sculpted wildlife pupil (slightly oval for natural animal character) */}
        <ellipse cx="32" cy="32" rx="4.4" ry="6.2" fill="#09090b" />

        {/* Twin living catchlights */}
        <circle cx="29.4" cy="28.3" r="2.1" fill="#ffffff" fillOpacity="0.96" />
        <circle cx="35.3" cy="35.1" r="0.95" fill="#fde68a" fillOpacity="0.85" />
      </g>

      {/* Tapered sculpted eye aperture outline */}
      <path
        d="M10.5 32C16.2 22.8 23.8 18.8 32 18.8C40.2 18.8 47.8 22.8 53.5 32C47.8 41.2 40.2 45.2 32 45.2C23.8 45.2 16.2 41.2 10.5 32Z"
        stroke={`url(#${rimGrad})`}
        strokeWidth="2.1"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
