# Portfolio v2 — the game-shell build (PRISM)

A new site, not a rework of the Next.js app at the repo root. It ships nothing to
https://yasar-ameen-portfolio.netlify.app/ until it is cut over deliberately; this folder is
inert as far as the current deploy is concerned.

## Run it

```bash
cd v2
npm install
npm run dev     # http://127.0.0.1:5175/
npm run build   # static output in dist/
```

## What is in it

- One scroll loop for the whole page (`src/shared/engine.js`, Lenis advanced from a single
  rAF loop). Sections read their own progress; nothing goes through React state while scrolling.
- The hero stage: an octahedron agent, a query node, five tool nodes and a recombine beam,
  drawn in WebGL (three.js + react-three-fiber), with DOM HUD chrome over it.
- The visitor: a low-poly figure walking the pipeline route in three legs, driven by scroll
  progress, walk speed driven by scroll velocity and easing to idle when the page stops.
  Desktop only; the phone hero is a still frame.
- Reveals for the sections below the hero (`src/shared/reveals.js`), honouring
  `prefers-reduced-motion`.
- All copy lives in `src/shared/content.js`.

## Credits and licences

- Character: Kenney "Animated Characters Protagonists" pack, CC0 1.0.
  https://kenney.nl/assets/animated-characters-protagonists
  `public/models/runner.glb` is the pack's `character-medium.glb` merged with its `walk.glb`
  and `idle.glb` clips, constant translation/scale tracks pruned, no skin texture applied
  (the figure is rendered near-black with a red rim light on purpose).
- Scroll engine, drawn-path and reveal patterns follow the scrolltide-ai-studio skill
  (MIT). The palette, layout and content are this site's own.
- Fonts: Archivo, Instrument Sans, IBM Plex Mono (SIL Open Font License).
