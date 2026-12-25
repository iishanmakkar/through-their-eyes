# Through Their Eyes

An interactive **animal vision simulator** built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and **WebGL2** (with automatic CPU fallback).

Explore how **68 species** — mammals, birds, reptiles, amphibians, fish, insects, and five inferred dinosaurs — perceive color, visual acuity, low light, and field of view. Everything runs **100% locally on your device** (zero image uploads).

## Features

- **68 Species Atlas** with photorealistic wildlife photography, searchable by common or scientific name, filterable by class + Dinosaurs, and mini photoreceptor spectrum markers (`UV` → `Red`).
- **Real-Time WebGL2 Simulator** with automatic CPU Canvas 2D fallback:
  - White-preserving cone sensitivity matrices (monochromacy, dichromacy, trichromacy/tetrachromacy, UV-tail insects)
  - Multi-pass separable Gaussian blur scaled to species visual acuity (never artificially sharpening species above human acuity)
  - Low-light brightness & noise grain simulation
- **4 Built-In Test Scenes** (`Meadow`, `Coral reef`, `Night forest`, `Color chart`) plus **photo upload** and **live webcam** support (front/back flip).
- **Comparison Modes:** Drag slider, 50/50 split view, or simulation-only mode.
- **Shareable on X:** One-click **Save share card** exports a branded `1600×920` side-by-side PNG (`Human vs [Species]`), plus **Share on X**, **Copy link**, **Quick switch**, and OpenGraph / `summary_large_image` cards.
- **Scientific Transparency:** Every species page shows an SVG cone sensitivity chart vs. human reference, polar FOV radar arc, confidence badges (`MEASURED`, `ESTIMATED`, `INFERRED`, `UNKNOWN`), honest UV/IR explanations, and **68/68 Crossref-verified peer-reviewed DOI links** (metadata confirmed against publisher records; full-text parameter values remain pending manual review).

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To build and run in production:

```bash
npm run build
npm run start
```

Optional: set `NEXT_PUBLIC_SITE_URL` in your deployment environment so OpenGraph / X share card image URLs resolve to your live domain.

## Author

Built by **Ishan Makkar** — [github.com/iishanmakkar](https://github.com/iishanmakkar)

## Disclaimer

Simulations are scientific approximations translated for human eyes, not the animal's subjective experience. Verify every cited DOI directly against the publisher before relying on specific parameter values.
