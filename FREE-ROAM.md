# Godavari — The Village Ride

## Play

Open the standalone HTML in a WebGL 2 browser. With Node installed, run `npm run build` and then `npm start` from this branch. Open http://127.0.0.1:4186/ while the server is running. The build writes only to `preview/index.html`. Phase 1 stays in `dist/index.html`. For a private static preview use just the generated index, with inline CSS, scripts and a data image allowed. No backend, API keys or downloaded assets are required.

Choose Explore. Ride straight through the coconut grove for the view. Turn left at the lane for the western paddy bund and its wind pump. The east road goes past the temple. Cross the rice or the orchard to find another way back. A new outing clears the four stops. Reset keeps discoveries and returns to the village. Theatre Ride is the original eight-stage route to Sri Lakshmi. Tour starts its automatic camera.

- W or Up pedals. A/D or Left/Right steer, even at rest. S or Down brakes. Hold it after stopping to reverse in Explore.
- Touch supports two fingers. Use Turn or U to face back the other way. Reset or R restores safe ground. Space turns in Explore and toggles Cruise in Theatre Ride.
- Esc pauses. C changes the view, P opens photo mode and H hides the Explore display. H or a scene tap brings it back. N opens the journal, E visits a nearby stop. Settings include reduced camera motion and adaptive resolution.

## Observation and provenance

The live reference page exposed a compact speed and distance display, separate pedal, steering and braking controls, and optional trail-follow, camera and hide-display actions. Read-only inspection of the supplied HTML showed damping, textured layers of cloud and mist, vegetation shading, distant terrain and reflected water. No attachment code ran. No video was supplied. Exact steering response, frame rate, parallax, wind strength, reflection quality and camera timing were not observed in motion. The quietness of a short HUD and the effectiveness of emerging from shade were design hypotheses tested in Godavari.

Reference only — https://sunwind-cycling-h7k9.tokengremlin.chatgpt.site/

The rider, bike, WebGL renderer, procedural plants, houses, boat, sign atlas, Telugu artwork and synthesized sound originate in the private Phase 1 project at 8f11c86. This expansion uses original world coordinates, code-drawn ground and shadows, shrine, wind pump, birds, ferry, flowers and controls. It uses system fonts and no new third-party runtime assets.

## Verification, 18 December 2026

- Captured a moving baseline from the rebuilt Phase 1 file. Its Git blob matched d41c13f477b511d8db7988b13244a72679886ac1.
- Run `npm test`, `npm run test:browser` and `node tests/district.cjs` after building. Browser tests require Playwright and a WebGL 2 browser. GAME_TEST_SHELL may point at Playwright's headless Chromium shell. The district suite builds a temporary copy with manual time stepping, sends keyboard and touch input and renders checkpoints without teleporting the rider. It removes the test copy on exit.
- Windows, Playwright Chromium 160.0.8195.19, ANGLE SwiftShader. Desktop 1152×648 with High and reduced motion on the loop. Tested road exit and re-entry, four discoveries, river and wall stops, reverse, turn, recovery with steering, blur, pause, restart, HUD and settings persistence. The separate Theatre Ride reached its ticket and restarted. Long journeys used accelerated simulation. Unmodified standalone play was also checked in real time.
- Emulated 844×390 and 390×844 at Low. Tested layout bounds, two-finger pedal/steer and brake/steer, cancellation, restart and the theatre finish. No page errors, console errors or failed asset requests in the route tests. No physical phone, Radeon benchmark or separate hardware audio assessment.
- Delivered Windows build 444,057 bytes including the embedded sign image. The offline load used one file, zero network requests. Local gzip size 281,317 bytes, no measured HTTP transfer. Line endings can change the byte count on rebuild.
- A moving eight-second Low sample at 1024×576 with adaptive resolution reached 19.7 animation callbacks per second, median 45.4 ms, 95th percentile 80.1 ms. Before batching and culling the sample was 14.2. These software measurements do not predict hardware frame rates. On the target device, enable Show frame rate in Settings and ride through the grove. The loopback browser check timed out in the restricted session. The standalone build needs no server.

Hosting remains off. Keep the review separate from production. No character redesign or chase sequence is included.
