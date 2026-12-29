# agent-state-git Specification (v0.1)

## Record Fields
- `id`: SHA-256 hex digest of canonical commit payload.
- `parent`: previous commit `id` or `null` for genesis.
- `ts`: ISO-8601 timestamp.
- `source`: model/tool/agent identifier.
- `contract_ref`: policy, prompt, or schema version.
- `patch`: key-value state delta.
- `state_hash`: SHA-256 digest of resulting materialized state.

## Invariants
- Reject commits whose `parent` does not match current `HEAD`.
- Recompute `state_hash` on verification; flag any mismatch as `drift_or_tamper`.
- Rollback creates a new revert-style snapshot pointing to the target state rather than erasing history.
