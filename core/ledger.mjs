import { createHash } from "node:crypto";

function sha256(value) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

export function createMemoryLedger(initialEntries = []) {
  const entries = [];
  let state = {};

  function head() {
    return entries.length ? entries[entries.length - 1] : null;
  }

  function commit({ patch = {}, source = "agent", contractRef = "v0", ts = new Date().toISOString() }) {
    const prev = head();
    const parent = prev ? prev.id : null;
    const nextState = { ...state, ...patch };
    const stateHash = sha256(nextState);
    const body = { parent, ts, source, contract_ref: contractRef, patch, state_hash: stateHash };
    const id = sha256(body);
    const record = { id, ...body };
    entries.push(record);
    state = nextState;
    return record;
  }

  function checkout(targetId) {
    const idx = entries.findIndex((e) => e.id === targetId);
    if (idx === -1) return { ok: false, reason: "not_found" };
    let rebuilt = {};
    for (let i = 0; i <= idx; i++) {
      rebuilt = { ...rebuilt, ...entries[i].patch };
    }
    const revertRecord = commit({
      patch: rebuilt,
      source: "rollback",
      contractRef: `rollback:${targetId.slice(0, 12)}`
    });
    state = rebuilt;
    return { ok: true, state: { ...state }, commit: revertRecord };
  }

  function verifyChain() {
    let rebuilt = {};
    let expectedParent = null;
    for (let i = 0; i < entries.length; i++) {
      const rec = entries[i];
      if (rec.parent !== expectedParent) {
        return { ok: false, index: i, reason: "broken_parent" };
      }
      rebuilt = { ...rebuilt, ...rec.patch };
      const recomputedStateHash = sha256(rebuilt);
      if (recomputedStateHash !== rec.state_hash) {
        return { ok: false, index: i, reason: "drift_or_tamper" };
      }
      const { id, ...body } = rec;
      if (sha256(body) !== id) {
        return { ok: false, index: i, reason: "bad_id_hash" };
      }
      expectedParent = id;
    }
    return { ok: true, count: entries.length, state_hash: sha256(rebuilt) };
  }

  if (Array.isArray(initialEntries) && initialEntries.length) {
    for (const r of initialEntries) entries.push(r);
    const check = verifyChain();
    if (!check.ok) throw new Error(`invalid initial ledger: ${check.reason}`);
    state = entries.reduce((acc, r) => ({ ...acc, ...r.patch }), {});
  }

  return {
    head,
    commit,
    checkout,
    verifyChain,
    list: () => entries.map((e) => ({ ...e })),
    getState: () => ({ ...state })
  };
}
