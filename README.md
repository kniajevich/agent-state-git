# agent-state-git

Auditable, git-like memory ledger for AI agents without a heavy database or dedicated VPS.

## Core Idea
- **Content-addressed snapshots:** every state commit computes a SHA-256 digest linked to its `parent`.
- **Contract provenance:** records why a fact changed (`source`, `contract_ref`, `confidence`).
- **Deterministic rollback:** reconstructs any historical state and detects silent drift or tampering.

## Repository Layout
- `core/ledger.mjs` — append-only state ledger, diff builder, integrity checker, and rollback.
- `docs/SPEC.md` — record format and verification rules.
- `tests/ledger.test.mjs` — native `node:test` suite.

## Limits
- Designed for structured state and decision records, not raw multi-gigabyte vector blobs.
- Ensure `main` exists in the repository before the first `github-scaffold-agent` push.

## License
GNU GPLv3 (see `LICENSE`).
