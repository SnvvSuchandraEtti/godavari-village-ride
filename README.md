<p align="center">
  <img src="assets/hero-banner.svg" alt="GODAVARI — The Village Ride" width="100%" />
</p>

<p align="center">
  <strong>Self-Contained WebGL2 &amp; Web Audio Cycling Journey · Zero Dependencies</strong><br />
  <sub>
    <a href="#preview">Preview</a> ·
    <a href="#what-it-is">What It Is</a> ·
    <a href="#what-it-has">What It Has</a> ·
    <a href="#how-it-works">How It Works</a> ·
    <a href="#run-locally">Run Locally</a>
  </sub>
</p>

---

## Preview

![GODAVARI — The Village Ride rendered live in WebGL2](screenshots/godavari-1440.png)

## What It Is

*One balcony ticket, eight places, a road to a Telugu first show.*

**GODAVARI — The Village Ride** is a self-contained **WebGL2, JavaScript, and Web Audio** 3D cycling experience inspired by the canals, emerald paddy fields, egrets, coconut groves, and village theatre cutouts of Konaseema, Andhra Pradesh (featuring the fictional *Velugupalli* and *Sri Lakshmi Theatre* showing *Velugu*).

> [!NOTE]
> The repository's default branch is **`chiru/godavari-ui-polish`**. Creative &amp; technical direction lives in [`DESIGN.md`](DESIGN.md) and [`PROJECT_STATE.md`](PROJECT_STATE.md).

## What It Has

- **8 Hand-Crafted Scenes in 32 m Stretches:** Rural roads, paddy fields, canal balustrades, village muggu patterns, rail crossing interruption, river opening, marigold garlands, and cinema finale.
- **Zero-Dependency Bundle (`dist/`):** Prebuilt standalone WebGL2 app requiring **no `npm install`** and **no CDN imports**.
- **Automated Verification (`tests/`):** `node tests/check.cjs` verifies route, return, brakes, shoulders, rail, discovery, geometry, and camera invariants (**passing**).
- **Offline Software Renderer:** Shares the exact live geometry and camera rigs for automated frame capture.

## How It Works

```mermaid
flowchart LR
    Src["src/\n(Geometry · Shaders · Audio · Physics)"] -->|node scripts/build.cjs| Dist["dist/index.html\n(Standalone WebGL2 + Web Audio)"]
    Dist --> GPU["Adaptive Resolution\n32m Cached Stretches · Two Foliage Densities"]
    Src --> Tests["tests/check.cjs\n(Route · Brakes · Rail · Cameras)"]
```

- **Performance-first:** Caches visible geometry, caps pixel ratio, uses two foliage densities, and adapts resolution targeting 30 fps on integrated graphics.
- **Rider-friendly feel:** Road steering assistance, bounded shoulders, and a horizon-level camera when leaning.

## Run Locally

Requires only **Node.js**:

```bash
npm start
```

Verify invariants or rebuild from source:

```bash
npm test
npm run build
```

## Credits &amp; Inspiration

Design inspiration and external references are listed in [`DESIGN.md`](DESIGN.md). Velugupalli and Velugu are fictional; no external showcase code or assets are bundled.
