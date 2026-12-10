# Immersive portfolio rebuild

This is the isolated React + TypeScript + Vite application for the next portfolio generation. It is intentionally kept separate from the existing GitHub Pages site until content migration, functional parity, performance checks and browser QA are complete.

## Stack
- React + TypeScript + Vite
- Three.js + React Three Fiber + Drei
- Postprocessing (bloom and vignette)
- GSAP reserved for measured interface transitions
- Lucide React icons

## Development
`npm install`
`npm run dev`

## Production build
`npm run build`

The Vite base path is configured for GitHub Pages at `/mashal-portfolio/`. Build output is written to the repository-level `dist/` directory.

## Migration safeguards
- Existing multi-page HTML pages and the Python Learning Library remain untouched on this branch.
- The current production site is not switched to this app yet.
- Legacy pages must be copied into the production output and tested before deployment.
- 3D scene is lazy-loaded and capped at 1.5 device-pixel ratio; a reduced-motion and manual low-power fallback is provided.
- Custom Blender-authored GLB environments, asset licensing review, content parity and mobile-device profiling remain explicit later milestones.
