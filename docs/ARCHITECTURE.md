# Architecture

## Current decision

Keep the application **small and local-first** while using the Vite + React + TypeScript workspace as the single implementation path.

The shipping product remains one static HTML file.

```text
web source files
   ↓
npm run build:web
   ↓
dist-vite/index.html
   ↓
phone / tablet / Azure Static Web Apps
```

## Why not plain hand-written DOM JavaScript?

That is a valid future direction, but converting the current V1 would be a rewrite. It creates regression risk without improving the tabletop experience.

## Why this shape

The Vite/TypeScript path is now the maintained codebase because it supports safer refactoring, typed engine logic, and automated tests while still producing a static local-first artifact.

## Persistence

V1 uses browser local storage for state that needs to survive refresh/reopen. Cloud persistence is explicitly a later-phase concern.

## Expansion boundary

The V1 core is a codification of Onslaught. Future Cain/Hermiatus/Space-Crusade-style work should be layered as new content or clearly marked rules extensions, not hidden modifications of base behavior.
