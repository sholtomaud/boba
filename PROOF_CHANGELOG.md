# Proof Attestation Changelog

Append-only cryptographic proof ledger. Each entry chains its attestation digest to the previous entry so editing or removing historical proof records breaks the chain. Entries before the SHA-384 migration are SHA-256 and stay verifiable; the chain cannot return to SHA-256 once it has moved on.

## 2026-11-30T07:26:58Z — `abda537` (PASS)

- **Commit:** `abda537`
- **Timestamp:** `2026-11-30T07:26:58Z`
- **Proof Lock Root SHA-256:** `3999d9c576c82ccbc1191210ba31225fc59deccc302e99ba28a2f6d7740a3aff`
- **Verdict:** `PASS`
- **Summary:** Initial verified seal: boba adopts agentic-uplift proof lock
- **Previous Attestation:** `0000000000000000000000000000000000000000000000000000000000000000`
- **Attestation SHA-256:** `dfe5430c9d8928693ffd1dc27017aa1779566aded7544c5cd3a8c1afc38024f9`

## 2026-11-30T09:38:59Z — `a9269f6` (PASS)

- **Commit:** `a9269f6`
- **Timestamp:** `2026-11-30T09:38:59Z`
- **Proof Lock Root SHA-256:** `64974ae785eea6a0474e78c85dc55d685d706671561e2cb2dffec643d4db2254`
- **Verdict:** `PASS`
- **Summary:** Hooks fall back to the Makefile container when Node is not installed (allow-harness-change)
- **Previous Attestation:** `dfe5430c9d8928693ffd1dc27017aa1779566aded7544c5cd3a8c1afc38024f9`
- **Attestation SHA-256:** `2e404f8d0eb5a2fc00fb081bb82e8ec686a87c5df709be047130498f3f0d3132`

## 2026-12-29T23:21:55Z — `6741c7a` (PASS)

- **Commit:** `6741c7a`
- **Timestamp:** `2026-12-29T23:21:55Z`
- **Hash Algorithm:** `sha384`
- **Proof Lock Root SHA-384:** `55472238f061d72193c55b52b009fb4d90b338edd5a5c2d3abe7119ee2589a242bd92e90499c0afef6d8b533db969d2f`
- **Verdict:** `PASS`
- **Summary:** Boba 2.0 removes Vite and Tailwind: tsconfig.json drops the vite/client types; cli.test.ts expects the new serve and build scripts instead of postcss.config.js; playwright-servers.test.ts, which checked a Vite-only limit, is removed (allow-harness-change, allow-test-change)
- **Previous Attestation:** `2e404f8d0eb5a2fc00fb081bb82e8ec686a87c5df709be047130498f3f0d3132`
- **Attestation SHA-384:** `6e686eefdd35191562465e6050e3af6ce7abf1bed6f3fb220134d28657e17511d6e12b59b70bcffaa123ff86c70d2783`
