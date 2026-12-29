# TODO

`v1.0.0` is released. The supported install path is `npx github:sholtomaud/boba <app>`; publishing to npm is not planned, so releases are git tags and GitHub Releases managed by Release Please in `.github/workflows/ci.yml`.

## Roadmap (after 1.0)

- `[ ]` **More extensions.** `npm run boba -- add <name>` copies an optional feature from `extensions/` into an app, in keeping with "an app is a copy, not a dependency". `sync` (offline data) is the first; still to do:
  - `tailwind` — Tailwind as an opt-in. Until then, `MIGRATING.md` shows how to run its own command.
  - `pwa` — the web manifest, icons and service worker, moved out of the starter.
- `[ ]` **Native binding and composition.** Close the gap with Mithril and fastn without adding a library:
  - attribute/property reflection (`observedAttributes`) so components can be configured from markup and from code;
  - `<template>` and `<slot>`-style children, so a parent can pass content to a child.

## Completed for 2.0.0

- `[x]` Removed the bundler (Vite) and Tailwind. `scripts/serve.ts` and `scripts/build.ts` remove the types, markup and styles load with text imports, and `@scope` limits a component's CSS to it. [`MIGRATING.md`](MIGRATING.md) covers moving a 1.x app.

## Completed for 1.0.0

- `[x]` Removed the stray `v1.0.1` tag and released `v1.0.0`.
- `[x]` Hardened `BaseComponent`: `init()` runs once, `connected()` handles re-subscriptions on reconnect, `delegate()` guards `event.target instanceof Element`, and lifecycle/delegation behaviour is covered by Playwright tests in `template/e2e/base-component.spec.js`.

## Releasing

Use Conventional Commit titles (`feat:`, `fix:`, `chore:`, etc.) on pull requests merged to `main`. The `release` job in `.github/workflows/ci.yml` runs Release Please to keep a release pull request open; merging it bumps versions, updates `CHANGELOG.md`, tags the release, and creates the GitHub Release.
