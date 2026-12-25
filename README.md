# Through Their Eyes — Animal Vision Simulator

An interactive **animal vision simulator** built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and **WebGL2** (with automatic CPU Canvas 2D fallback).

Explore how **68 species** — mammals, birds, reptiles, amphibians, fish, insects, and five inferred dinosaurs — perceive color, visual acuity, low light, and field of view. Everything runs **100% locally on your device** (zero image uploads).

**Live site:** [through-their-eyes-lime.vercel.app](https://through-their-eyes-lime.vercel.app/)

## Features

- **68 Species Atlas** with photorealistic wildlife photography, searchable by common or scientific name, filterable by class + Dinosaurs, and mini photoreceptor spectrum markers (`UV` → `Red`).
- **Real-Time WebGL2 Simulator** with automatic CPU Canvas 2D fallback:
  - White-preserving cone sensitivity matrices (monochromacy, dichromacy, trichromacy/tetrachromacy, UV-tail insects)
  - Multi-pass separable Gaussian blur calibrated to species visual acuity (never artificially sharpening species above human acuity)
  - Shadow-weighted low-light gain & shot noise so daylight scenes stay clean
- **4 Built-In Test Scenes** (`Meadow`, `Coral reef`, `Night forest`, `Color chart`) plus **photo upload** and **live webcam** support (front/back flip).
- **Comparison Modes:** Drag slider, 50/50 split view, or simulation-only mode.
- **Download & Share Anywhere (Watermarked):**
  - **Share image** — native Web Share API sends the actual watermarked PNG directly to WhatsApp, Instagram, Telegram, Messages, X, or AirDrop (gracefully downloads when file sharing isn't supported).
  - **Download card** — `1600×940` side-by-side comparison PNG (`Human vs [Species]`) with branded bottom watermark bar (spectral iris emblem + site URL + credit).
  - **Download photo** — aspect-ratio-preserving single animal-vision PNG with subtle corner pill and proportional bottom watermark bar.
  - **Post on X** & **Copy link**, plus a subtle watermark pill inside the live viewer for direct screenshots.
- **Complete Technical & Social SEO:**
  - Dynamic `1200×630` Open Graph & Twitter share cards prerendered for all 68 species (`/view/[id]/opengraph-image`)
  - Auto-generated `/sitemap.xml` (69 URLs), `/robots.txt`, `/manifest.webmanifest`, `/icon.svg`, and `/llms.txt`
  - JSON-LD structured data (`WebSite`, `WebApplication`, `CollectionPage`, `FAQPage`, `BreadcrumbList`, `Taxon`, and `ScholarlyArticle` DOI citations)
  - Bespoke spectral iris brand logo (`<BrandLogo />`) and favicon
- **Scientific Transparency:** Every species page shows an SVG cone sensitivity chart vs. human reference, polar FOV radar arc, confidence badges (`MEASURED`, `ESTIMATED`, `INFERRED`, `UNKNOWN`), honest UV/IR explanations, and **68/68 Crossref-verified peer-reviewed DOI links** (metadata confirmed against publisher records; full-text parameter values remain subject to ongoing manual review).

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

Optional: set `NEXT_PUBLIC_SITE_URL` in your deployment environment if you connect a custom domain so canonical URLs, `sitemap.xml`, `robots.txt`, and Open Graph cards automatically use it.

## Author

Built by **Ishan Makkar** — [github.com/iishanmakkar](https://github.com/iishanmakkar)

## Disclaimer

Simulations are scientific approximations translated for human eyes, not the animal's subjective experience. UV, infrared thermal sensing, and polarization are explained rather than faked on ordinary RGB photos. Verify every cited DOI directly against the publisher before relying on specific parameter values.
