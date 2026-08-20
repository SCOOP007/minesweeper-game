# Contributing

Thanks for wanting to improve Minesweeper! This project follows a few simple
rules to keep the code small, clean, and testable.

## Architecture rules

- **Engine / UI separation is sacred.** `src/engine/**` must never import or
  touch the DOM, `window`, `document`, or `localStorage`. Keep all game logic
  pure and framework-free so it stays unit-testable in Node.
- UI code lives in `src/ui/**` and only *reads* engine state and calls engine
  methods (`revealAt`, `toggleFlagAt`, `reset`).
- New game behaviour belongs in the engine first; the UI just reflects it.

## Coding standards

- **TypeScript strict mode** is on (`tsconfig.json`). No `any` without reason;
  `tsc --noEmit` must pass with zero errors.
- Follow **Prettier** formatting (`npm run format`).
- Keep functions small and single-purpose. Prefer pure functions in the engine.
- Use clear, descriptive names. Comments explain *why*, not *what*.

## Tests

- Every change to engine logic **must** come with or update a unit test in
  `test/`. Run `npm test` and make sure it is green before opening a PR.
- The engine tests run in a Node environment (no DOM) by design.

## Workflow

1. Fork / branch off `main`.
2. Make your change, add tests.
3. Run the quality gates locally:
   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```
4. Open a pull request describing the *why* and the *what*.

## Commit messages

- Use short, imperative summaries: `add chord reveal`, `fix flood-fill edge`.
- Keep each commit focused; squashing is fine before merge.
