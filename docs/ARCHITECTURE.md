# Architecture

## Current decision

Keep the application **small and local-first** while retaining React because the working runner already depends on it.

The source is split only enough to make VS Code/GitHub iteration sane. The shipping product remains one static HTML file.

```text
source files
   ↓
scripts/build.py
   ↓
dist/onslaught-runner-v1.html
   ↓
phone / tablet / Azure Static Web Apps
```

## Why not plain hand-written DOM JavaScript?

That is a valid future direction, but converting the current V1 would be a rewrite. It creates regression risk without improving the tabletop experience.

## Why not Vite now?

Vite/JSX would make component-level editing and testing easier, but it adds Node/npm and a generated build pipeline to a personal/friends-scale app. The present structure captures most of the maintainability benefit without that overhead.

Reconsider Vite when one or more is true:
- `src/app.js` becomes difficult for agents/humans to navigate;
- expansion content needs substantial component reuse;
- automated rule tests need importable game functions;
- multiple people are making code changes regularly.

If that happens, preserve the user-facing contract: the deployable release should still be a static/local-first app, preferably still exportable as one HTML file.

## Persistence

V1 uses browser local storage for state that needs to survive refresh/reopen. Cloud persistence is explicitly a later-phase concern.

## Expansion boundary

The V1 core is a codification of Onslaught. Future Cain/Hermiatus/Space-Crusade-style work should be layered as new content or clearly marked rules extensions, not hidden modifications of base behavior.
