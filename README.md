# GODAVARI — The Village Ride

**Type:** Interactive WebGL2 Experience · Self-Contained JavaScript & Web Audio

*One balcony ticket, eight places, a road to a Telugu first show.*

A self-contained WebGL2 and Web Audio cycling journey inspired by the canals, rice fields, birds, and coconut groves of Konaseema (with fictional village *Velugupalli* and *Sri Lakshmi Theatre*, showing the fictional *Velugu*). Built directly from source with **Node.js and zero external dependencies**.

> [!NOTE]
> The repository's default branch is **`chiru/godavari-ui-polish`**. Full creative and technical direction is documented in [`DESIGN.md`](DESIGN.md) and [`PROJECT_STATE.md`](PROJECT_STATE.md).

## Screenshot

![Godavari — The Village Ride](screenshots/godavari-1440.png)

## Technical Highlights

- **Self-contained WebGL2 + Web Audio:** Zero external packages or CDN imports.
- **8 scenes, 32 m stretches:** Two foliage densities, cached visible geometry, capped pixel ratio, and adaptive resolution targeting 30 fps at medium on integrated graphics.
- **Offline software renderer:** Shares game geometry and cameras for automated verification and capture.
- **Bounded steering:** Road steering assistance, bounded shoulders, and level camera when the rider leans.

## Project Structure

```text
godavari-village-ride/
├── dist/             # Prebuilt self-contained WebGL2 bundle (index.html)
├── src/              # Scene geometry, shaders, audio & ride controller source
├── public/           # Static assets
├── scripts/
│   ├── build.cjs     # Zero-dependency Node build script
│   └── serve.cjs     # Local HTTP preview server
├── tests/
│   ├── check.cjs     # Headless route & state checks
│   └── browser.cjs   # Browser test harness
├── DESIGN.md         # Visual & technical design specification
└── PROJECT_STATE.md  # Reconstruction milestones
```

## Run Locally

Requires Node.js (zero `npm install` needed):

```bash
npm start
```

Run checks and rebuild:

```bash
npm test
npm run build
```

## References & Credits

Design references and inspiration notes are documented directly in [`DESIGN.md`](DESIGN.md). Velugupalli is fictional; no showcase code or assets from external references are included.
