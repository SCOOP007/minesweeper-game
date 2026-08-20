# Minesweeper 💣

A tiny, **dependency-free** Minesweeper built with **Vite + TypeScript (strict)**.
The game *logic* lives in a pure, framework-free engine; the *UI* is a
mobile-friendly DOM grid. Mine placement guarantees the classic
**“first click is always safe”** rule, and a flood-fill reveal makes opening
large empty areas satisfying.

It is intentionally small and complete: it runs, it has unit tests, and it is
easy to demo — a good piece for a student résumé that shows clean
separation of concerns.

## Features

- Three difficulties: Beginner (9×9, 10), Intermediate (16×16, 40), Expert (16×30, 99).
- First-click safety: the opened cell and its 8 neighbours are never mines.
- Flood-fill reveal for connected empty regions.
- Flagging via right-click **or long-press** (mobile friendly).
- Win / lose detection, mine counter, and a live timer.
- Per-difficulty best times saved in `localStorage`.
- Zero runtime dependencies — the engine is plain TypeScript.

## Architecture

The engine (`src/engine`) has **no DOM access** and is fully unit-tested.
The UI (`src/ui`) only renders engine state and forwards input.

```mermaid
flowchart TD
  UI["UI layer (src/ui)"] -->|revealAt / toggleFlagAt| ENGINE["Game engine (src/engine)"]
  ENGINE -->|Board state| UI
  subgraph engine["Pure TypeScript — no DOM"]
    GAME["MinesweeperGame\n(state machine)"]
    BOARD["board.ts\nplaceMines / reveal / flood-fill"]
    RNG["rng.ts\nseedable PRNG"]
    GAME --> BOARD
    BOARD --> RNG
  end
  subgraph ui["DOM + Vite"]
    MAIN["main.ts\nwiring + timer"]
    RENDER["render.ts\nCSS grid"]
    INPUT["input.ts\nclick / right-click / long-press"]
    STORE["storage.ts\nbest times"]
    MAIN --> RENDER
    MAIN --> INPUT
    MAIN --> STORE
  end
  UI --> MAIN
```

| Layer | Files | Responsibility |
| --- | --- | --- |
| Engine | `src/engine/types.ts`, `rng.ts`, `board.ts`, `game.ts` | Board model, mine placement, flood-fill, win/lose. No DOM. |
| UI | `src/ui/*.ts` | Render the grid, capture input, manage timer & best scores. |

## How to run

```bash
npm install
npm run dev      # start the Vite dev server, open the printed URL
```

Build a static, deployable bundle:

```bash
npm run build    # type-checks then outputs dist/
npm run preview  # preview the production build locally
```

## How to test

```bash
npm test         # run the Vitest suite once
npm run test:watch
```

The engine is covered by unit tests (`test/board.test.ts`, `test/game.test.ts`,
`test/rng.test.ts`): first-click safety across 60+ seeds, flood-fill, flag
tracking, win/lose transitions, and deterministic RNG.

```bash
npm run lint     # ESLint
npm run typecheck# tsc --noEmit
```

## How to extend

- **New difficulty:** add an entry to `DIFFICULTIES` in `src/engine/game.ts`
  and a matching `<option>` in `src/ui/main.ts`.
- **Chord / quick-reveal:** in `src/ui/main.ts`, on a numbered cell, if the
  surrounding flags equal its number, reveal the remaining neighbours (call
  `game.revealAt` for each). The engine already supports revealing arbitrary cells.
- **Fixed seed for sharing:** pass `{ ..., seed: 12345 }` to `MinesweeperGame`
  to reproduce a board.
- **Different renderer:** swap `src/ui/render.ts` for a Canvas/SVG renderer —
  the engine API stays identical.
- **Question-mark flags, 3D, themes:** all UI-only changes; the engine is untouched.

## How to deploy

The app is a static SPA — no backend required.

- **GitHub Pages / Netlify / Vercel / Cloudflare Pages:** deploy the `dist/`
  folder produced by `npm run build`. Set the build command to
  `npm run build` and the publish directory to `dist`.
- **Docker (optional):** serve `dist/` with any static server, e.g.
  `npx serve dist`.

## Tech stack

Vite · TypeScript (strict) · Vitest · ESLint · Prettier — no runtime libraries.

## License

MIT
