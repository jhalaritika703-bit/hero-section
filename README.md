# Atelier — Cinematic Gallery Hero

An original, scroll-driven 3D hero section for a luxury fine-art e-commerce
site. Built with React, Vite, React Three Fiber, GSAP-ready structure,
Framer Motion, and Lenis for smooth scrolling.

**Design note on originality:** this project uses the *interaction language*
of premium editorial/luxury websites (slow cinematic camera moves, scroll
storytelling, soft depth-of-field lighting) purely as a genre reference.
No code, shaders, 3D models, textures, or assets from any third-party site
were extracted or reused. All geometry is primitive-based (boxes, planes,
cones, torus knots), all textures are generated procedurally at runtime via
`<canvas>`, and the camera path/easing curves are authored from scratch in
`CameraRig.jsx`.

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL (default `http://localhost:5173`).

To build for production:

```bash
npm run build
npm run preview
```

## Folder structure

```
src/
  components/
    Camera/
      CameraRig.jsx        # scroll-driven spline camera + damping
      PointerParallax.jsx  # subtle mouse-based rotational parallax
    Gallery/
      Experience.jsx       # <Canvas> wrapper, renderer + postprocessing
      GalleryScene.jsx     # composes hall + artworks + sculptures + lights
      GalleryHall.jsx      # architecture: floor/walls/ceiling
      GallerySpotlight.jsx # reusable warm spotlight
      LightingRig.jsx      # ambient/hemisphere/environment lighting
      DustParticles.jsx    # atmospheric floating particles
      VolumetricRay.jsx    # lightweight volumetric light shaft approximation
    Objects/
      ArtworkFrame.jsx     # reusable framed canvas w/ procedural art + parallax
      Sculpture.jsx        # reusable plinth + abstract sculpture
    UI/
      HeroOverlay.jsx      # DOM nav, hero copy, chapter index (Framer Motion)
      ScrollTrack.jsx      # invisible spacer defining scroll length
      LoadingScreen.jsx    # minimal preloader
  hooks/
    useLenisScroll.js      # Lenis init + scroll progress -> zustand store
    useDeviceTier.js        # perf heuristics for graceful degradation
  lib/
    scrollStore.js          # zustand store: single source of scroll truth
  styles/
    global.css               # luxury visual language (type, spacing, motion)
  App.jsx
  main.jsx
```

## How the cinematic scroll works

1. `ScrollTrack` renders a tall, invisible DOM element (5 sections ≈ 500vh)
   purely to give the page real scrollable height.
2. `useLenisScroll` initializes [Lenis](https://github.com/darkroomengineering/lenis)
   for inertia-based smooth scrolling and, on every animation frame, computes
   `scrollY / maxScroll` and writes it into a shared `zustand` store
   (`scrollStore.js`) as `progress` (0 → 1).
3. `CameraRig` reads `progress` from the store, **damps** it (critically
   damped exponential smoothing via `THREE.MathUtils.damp`), then samples a
   `CatmullRomCurve3` spline built from hand-authored camera "stations" to
   get a target position/look-at/FOV. The camera is then damped again toward
   that target every frame — this double-damping is what removes all jitter
   and produces the "never snaps" cinematic glide.
4. `PointerParallax` layers a very small, separately-damped rotational
   offset based on cursor position, for a subtle "head turn" feeling.
5. Individual `ArtworkFrame` instances read the same `progress` value to
   apply their own differential depth parallax (`depthFactor` prop) — pieces
   closer to the camera path move a little more than distant ones, selling
   scale and depth exactly like the "foreground moves faster" brief.
6. `HeroOverlay` (DOM, not WebGL) also reads `progress` to fade the intro
   copy and highlight the active "chapter" in the index — kept perfectly in
   sync with the 3D scene because everything shares one store.

## Performance & responsiveness

- `useDeviceTier` uses `navigator.hardwareConcurrency`, `deviceMemory`, and
  pointer type to classify the device and reduce `dpr`, particle count, and
  disable bloom post-processing on lower-tier hardware.
- All per-frame motion happens inside `useFrame` (outside React's render
  cycle) — no React re-renders are triggered by scrolling.
- `GalleryScene` is wrapped in `React.memo` since its own props rarely
  change; all animation is imperative via refs.
- Textures are generated once via `useMemo` and are small (512×640 /
  1024×1024 canvas), keeping GPU memory low without needing compressed
  texture files.
- `prefers-reduced-motion` is respected for the scroll-cue animation and
  factored into `useDeviceTier`.
- Layout gracefully simplifies on mobile: the chapter index is hidden, and
  copy reflows via `clamp()`-based responsive typography in `global.css`.

## Extending

- **Real artwork imagery:** swap `ArtworkFrame`'s canvas-generated `texture`
  for a `useTexture('/images/piece-01.jpg')` call from drei.
  - **More rooms:** add more entries to the `STATIONS` array in
  `CameraRig.jsx` and mirror new content blocks inside `GalleryScene.jsx`.
- **GSAP timelines:** the `progress` value in `scrollStore` is a perfect
  driver for `gsap.timeline({ paused: true }).progress(progress)` if you
  want to choreograph more complex multi-property animations (e.g. artwork
  spotlights dimming/rising) beyond what `useFrame` handles here.

## Redesign pass: from "3D demo" to private exhibition

A second pass rebuilt the visual language around ultra-luxury reference
points (Cartier/Bvlgari flagship spaces, Tadao Ando architecture, modern
museum design) rather than a generic Three.js gallery demo:

- **Architecture** (`GalleryHall.jsx`): board-formed concrete walls, a
  warm travertine feature wall, a dark polished stone floor with a real
  planar reflection (`MeshReflectorMaterial`), a 6.6-unit ceiling with a
  recessed skylight strip, and two free-standing "floating" partition
  walls suspended on slim bronze fins — detached from floor and ceiling,
  the way partitions hang in real gallery architecture.
- **Centerpiece** (`Sculpture.jsx`): the old spinning torus-knot "toy" is
  gone. In its place: a single restrained stone monolith on a travertine
  plinth with one precise bronze inlay reveal, turning at ~0.006 rad/s —
  slow enough that you'd only notice it had moved if you looked away and
  back.
- **Lighting** (`LightingRig.jsx`, `GallerySpotlight.jsx`): a wide,
  low-intensity `RectAreaLight` stands in for the overhead skylight;
  hemisphere/ambient fill is neutral and unsaturated; per-piece spotlights
  are warm but static — the earlier "breathing" intensity animation was
  removed in favor of stillness.
- **Artwork** (`ArtworkFrame.jsx`): wider ivory mat reveal, a brushed
  bronze/aluminium frame, and a near-invisible "museum glass" pane with a
  faint clearcoat reflection. The idle floating bob is gone; the only
  motion left is the scroll-driven depth parallax.
- **Camera** (`CameraRig.jsx`): every damping constant was slowed for a
  heavier, more deliberate dolly move, and pointer parallax strength was
  cut to roughly a third of its previous value — the camera should
  barely acknowledge the cursor.
- **Scroll** (`useLenisScroll.js`): longer duration, gentler cubic
  easing, and a softer wheel multiplier for an "effortless" rather than
  snappy feel.
- **Palette**: the artwork hue spread was narrowed to warm, tonal
  neighbors rather than spanning the full color wheel, so the art
  supplies the only real color in an otherwise stone/concrete/bronze
  space.

## Enhancement pass changelog

- **Fixed a camera drift bug:** the old `PointerParallax` component mutated
  `camera.rotation` with `+=` every frame, which integrates over time
  instead of settling — holding the pointer off-center would slowly spin
  the camera away from its intended path. Its logic now lives inside
  `CameraRig`, applied via `rotateY`/`rotateX` immediately after `lookAt()`
  each frame, so it can never accumulate.
- **Cinematic color grading:** explicit ACES Filmic tone mapping, a lifted
  exposure, a slight desaturated/contrast grade, and a very fine film-grain
  pass (`Experience.jsx`) — the render now reads as graded photography
  rather than a flat 3D scene.
- **Architectural detail:** a brushed-gold picture rail and dark skirting
  board along both walls (`GalleryHall.jsx`), and a proper ivory mat board
  between frame and canvas on every `ArtworkFrame` — small cues that read
  as "museum" rather than "empty room".
- **Living light:** spotlights now breathe with a slow, per-instance
  phase-offset intensity variation (`GallerySpotlight.jsx`) instead of a
  flat, static value.
- **New UI layer:** a damped gold-ring `CustomCursor`, a `GrainOverlay`,
  a slim `scroll-rail` progress indicator, an "Enter the gallery" magnetic
  CTA, and an underline-reveal hover on nav links — all progressive
  enhancements that fail safely on touch devices or reduced-motion
  preferences.
- **Loading screen:** the wordmark now tracks in from a wide letter-spacing
  on entrance, with a numeric percentage counter alongside the progress
  bar.
- **Housekeeping:** removed a stray malformed directory left over from a
  bad shell glob in the original archive; added SEO/social meta tags and
  an inline SVG favicon to `index.html`.
