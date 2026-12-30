# Changelog

Notable changes to Boba. Versions follow [Semantic Versioning](https://semver.org); what counts as the public API is described under [Stability and Upgrades](README.md#stability-and-upgrades).

## [2.0.0](https://github.com/sholtomaud/boba/compare/v1.1.0...v2.0.0) (2026-12-30)


### ⚠ BREAKING CHANGES

* finish the move off Vite and Tailwind

### Features

* finish the move off Vite and Tailwind ([6741c7a](https://github.com/sholtomaud/boba/commit/6741c7a44a6eaa15f381de8ef0f939c61db1b600))

## [1.1.0](https://github.com/sholtomaud/boba/compare/v1.0.2...v1.1.0) (2026-12-29)


### Features

* add `boba add <extension>` to copy optional features into an app ([bd4263a](https://github.com/sholtomaud/boba/commit/bd4263aaaeed457fa052eaefb18067f4496d4ef9))
* add the sync extension for offline data ([75e8b2e](https://github.com/sholtomaud/boba/commit/75e8b2e024646684fa46cd86baba8a72ea21342e)), refs [#197](https://github.com/sholtomaud/boba/issues/197)
* bind markup to a store with data-bind ([c8ab5c7](https://github.com/sholtomaud/boba/commit/c8ab5c70d0b0f1cf4651d24f75b5d5e66ec2da29))
* bind markup to a store with data-bind ([4ba0861](https://github.com/sholtomaud/boba/commit/4ba08618966bf5de5a96758834a635d8ebcd77bc)), refs [#196](https://github.com/sholtomaud/boba/issues/196)
* sync data changed offline with a sync extension ([4a6d52e](https://github.com/sholtomaud/boba/commit/4a6d52e400e7aaa5b90cb330efa48bd13e9c67fc))


### Bug Fixes

* avoid exponential backtracking when reading routes ([c9145cc](https://github.com/sholtomaud/boba/commit/c9145cc91043e8c17bc6d4580d473446da6d9462))
* list guarded routes in `boba manifest` and correct the docs ([7f47aab](https://github.com/sholtomaud/boba/commit/7f47aabb93d0b99b6ce87d39e44f2fb1f326d812))
* list guarded routes in `boba manifest` and correct the docs ([5c9f972](https://github.com/sholtomaud/boba/commit/5c9f9726810ebe12aa378603b6bd33492dcb972a)), refs [#195](https://github.com/sholtomaud/boba/issues/195)
* make the to-do example work with a keyboard ([cc8a59b](https://github.com/sholtomaud/boba/commit/cc8a59b1fbfadf24f424aaad323b5babd44b8c1f))
* make the to-do example work with a keyboard ([e6e6989](https://github.com/sholtomaud/boba/commit/e6e6989d31b0d873cbcb8452edbe47fcfcb04ed2)), refs [#194](https://github.com/sholtomaud/boba/issues/194)
* show the right page for overlapping, hash and trailing-slash links ([6e6e5f1](https://github.com/sholtomaud/boba/commit/6e6e5f16cd2015bd2eed2fc3ae275e48d9a36882))
* show the right page for overlapping, hash and trailing-slash links ([d5f6231](https://github.com/sholtomaud/boba/commit/d5f6231c00be58fd8f4ec13ea20f21bbd9530c6d)), refs [#193](https://github.com/sholtomaud/boba/issues/193)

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
