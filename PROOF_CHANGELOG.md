# Proof Attestation Changelog

Append-only cryptographic proof ledger. Each entry chains its `attestationSha256` to the previous entry so editing or removing historical proof records breaks the chain.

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

## 2026-12-29T23:22:26Z — `1510fc6` (PASS)

- **Commit:** `1510fc6`
- **Timestamp:** `2026-12-29T23:22:26Z`
- **Proof Lock Root SHA-256:** `761a0fe2d6a2e41150693cde7b6c503a55dfc3c9b48df2945c0cebfdc3d7ce7a`
- **Verdict:** `PASS`
- **Summary:** Boba 2.0 removes Vite and Tailwind: tsconfig.json drops the vite/client types; cli.test.ts expects the new serve and build scripts instead of postcss.config.js; playwright-servers.test.ts, which checked a Vite-only limit, is removed (allow-harness-change, allow-test-change)
- **Previous Attestation:** `2e404f8d0eb5a2fc00fb081bb82e8ec686a87c5df709be047130498f3f0d3132`
- **Attestation SHA-256:** `e8e63b15bb19fa83f6cb7efffc31e5dd8dff436e43306012fc7a5cbda53df717`
