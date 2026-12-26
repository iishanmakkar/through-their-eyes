# Through Their Eyes — Animal & Human Vision Simulator

An interactive **animal and human vision simulator** built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and **WebGL2** (with automatic CPU Canvas 2D fallback).

Explore how **68 animal species** — mammals, birds, reptiles, amphibians, fish, insects, and five inferred dinosaurs — perceive color, sharpness, low light, and field of view, **plus 17 human eye conditions** including myopia, hyperopia (hypermetropia), astigmatism, presbyopia, color blindness, and major eye diseases. Everything runs **100% locally on your device** (zero image uploads).

**Live site:** [through-their-eyes-lime.vercel.app](https://through-their-eyes-lime.vercel.app/)

## Features

### 1. Animal Vision Atlas (68 Species)
- Searchable by common or scientific name, filterable by class + Dinosaurs, with photorealistic wildlife photography and mini photoreceptor spectrum markers (`UV` → `Red`).
- Real-time WebGL2 simulator (with CPU Canvas 2D fallback):
  - White-preserving cone sensitivity matrices (monochromacy, dichromacy, trichromacy/tetrachromacy, UV-tail insects)
  - Multi-pass separable Gaussian blur calibrated to species visual acuity (never artificially sharpening species above human acuity)
  - Shadow-weighted low-light gain & shot noise so daylight scenes stay clean
- Scientific transparency panel with SVG cone sensitivity chart vs. human reference, polar FOV radar arc, confidence badges (`MEASURED`, `ESTIMATED`, `INFERRED`, `UNKNOWN`), honest UV/IR explanations, and **68/68 Crossref-verified peer-reviewed DOI links**.

### 2. Human Vision & Eye Conditions Simulator (17 Conditions)
- **Refractive Errors with an exact `0.25 D` diopter dial** (`−`/`+` steppers, typeable input, smooth slider, and preset buttons):
  - **Normal Vision (20/20)** baseline
  - **Myopia (Nearsightedness)** — `0.00 D` to `-12.00 D` (with approximate Snellen acuity estimate)
  - **Hyperopia (Hypermetropia / Farsightedness)** — `0.00 D` to `+8.00 D`
  - **Astigmatism** — `0.00 D cyl` to `-6.00 D cyl` **+ live `0°–180°` cylinder axis slider**
  - **Presbyopia** — `0.00 D add` to `+4.00 D add`
- **Color Vision Deficiencies (exact Machado, Oliveira & Fernandes 2009 linearized sRGB matrices, DOI `10.1109/TVCG.2009.113`):** Protanopia, Deuteranopia, Tritanopia, Protanomaly, Deuteranomaly, and Achromatopsia.
- **Eye Diseases & Retinal Conditions:** Cataracts (clouding, yellowing, haze, glare), Glaucoma (soft peripheral tunnel vision), Macular Degeneration / AMD (central scotoma + wavy metamorphopsia warp), Diabetic Retinopathy (patchy dark/blurred blotches), Retinitis Pigmentosa (night blindness + steep tunnel vision), and Eye Floaters (animated drifting vitreous opacities).
- Clinical references sourced from Machado (2009), Holden et al. (2016) (`10.1016/j.ophtha.2016.01.006`), WHO *World report on vision* (2019), and NEI / NIH.

### 3. Interactive Scenes, Camera & Watermarked Sharing
- **4 Built-In Test Scenes** (`Meadow`, `Coral reef`, `Night forest`, `Color chart`) plus **photo upload** and **live webcam** support (front/back flip).
- **Comparison Modes:** Drag slider, 50/50 split view, or simulation-only mode.
- **Download & Share Anywhere (Watermarked):**
  - **Share image** — native Web Share API sends the watermarked PNG directly to WhatsApp, Instagram, Telegram, Messages, X, or AirDrop (falls back to download when file sharing isn't supported).
  - **Download card** — `1600×940` side-by-side comparison PNG (`Human vs [Species]` or `20/20 vs [Condition]`) with branded bottom watermark bar (spectral iris emblem + site URL + credit).
  - **Download photo** — aspect-ratio-preserving single simulated PNG with subtle corner pill and proportional bottom watermark bar.
  - **Post on X** & **Copy link**, plus a subtle watermark pill inside the live viewer for direct screenshots.

### 4. Brand, SEO & AI Discovery
- Bespoke spectral iris brand logo (`<BrandLogo />`) and SVG favicon (`/icon.svg`).
- **85 dynamic `1200×630` Open Graph & Twitter cards** prerendered at build time (68 animals + 17 human eye conditions).
- Auto-generated `/sitemap.xml` (**86 URLs**), RFC-valid `/robots.txt`, `/manifest.webmanifest`, `/llms.txt`, Google Search Console verification, and IndexNow instant indexing key.
- Structured data (`WebSite`, `WebApplication`, `CollectionPage`, `FAQPage`, `BreadcrumbList`, `Taxon`, `ScholarlyArticle`, and `MedicalWebPage`).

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

Built by **Ishan Makkar** — [github.com/iishanmakkar](https://github.com/iishanmakkar) · Repository: [through-their-eyes](https://github.com/iishanmakkar/through-their-eyes)

## Disclaimer

Simulations are educational visual approximations translated for human eyes — **not** an animal's literal subjective experience and **not** a medical diagnosis, eye exam, or lens prescription. UV, infrared thermal sensing, and polarization are explained rather than faked on ordinary RGB photos. Consult a licensed optometrist or ophthalmologist for any vision concerns, and verify cited DOIs directly against the publisher before relying on specific parameter values.
