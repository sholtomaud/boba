# Changelog

Notable changes to Boba. Versions follow [Semantic Versioning](https://semver.org); what counts as the public API is described under [Stability and Upgrades](README.md#stability-and-upgrades).

## [1.0.2](https://github.com/sholtomaud/boba/compare/v1.0.1...v1.0.2) (2026-12-29)


### Bug Fixes

* give the sub-path preview server its own Vite mode ([fb7e345](https://github.com/sholtomaud/boba/commit/fb7e345b74ad674e27878abc3c60c916acaf9c4d))
* give the sub-path preview server its own Vite mode ([29150cf](https://github.com/sholtomaud/boba/commit/29150cf5a6627b25fac68d9de197c843e9d90fd1))

## [1.0.1](https://github.com/sholtomaud/boba/compare/v1.0.0...v1.0.1) (2026-11-30)


### Bug Fixes

* let the Makefile and git hooks work without Node on the host ([e45ff87](https://github.com/sholtomaud/boba/commit/e45ff87cd2161306dbde62e7a9cfcf2313e1e4c4))
* let the Makefile and git hooks work without Node on the host ([a9269f6](https://github.com/sholtomaud/boba/commit/a9269f62ec9537da922352e3e1965f814d7d318a)), closes [#174](https://github.com/sholtomaud/boba/issues/174)

## 1.0.0 (2026-11-21)

First stable release.

### The app you get

- A neutral starter: a home page, navigation, and two worked examples — a to-do list (`Store`, `<template>` rendering, delegated events) and a users page (service, API call, native form validation, route parameters).
- `BaseComponent`: light-DOM Custom Elements with `:host`-scoped styles, once-only `init()`, a `connected()` hook for re-subscribing on reconnect, and `delegate()` for event delegation.
- `Router`: History API routing with lazy-loaded components, `:param` segments, query strings, `beforeEnter` guards, a `navigate` event, a configurable not-found component, and handling of in-app link clicks. Works at a domain root, or under a sub-path when built with `--base`, including deep links.
- `Store`: `EventTarget`-based state.
- Installable and offline-capable without a plugin: web manifest, icons and a network-first service worker.
- A Content Security Policy that allows scripts only from the app's own origin.
- `npm run boba`: `generate component`, `generate service`, `add route`, `manifest`, and an MCP server.
- Unit tests with `node --test`; Playwright end-to-end tests against the dev server and the production build in Chromium, and against the production build in Firefox and WebKit.
- Type-checking with `tsc`, linting with oxlint, formatting with Prettier.

### Requirements

- Node.js 26 or higher.
