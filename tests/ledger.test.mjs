import test from "node:test";
import assert from "node:assert/strict";
import { createMemoryLedger } from "../core/ledger.mjs";

test("commit chain, verify integrity, and rollback", () => {
  const ledger = createMemoryLedger();
  const c1 = ledger.commit({ patch: { goal: "ship-v1", risk: "low" }, source: "planner", contractRef: "c1" });
  const c2 = ledger.commit({ patch: { goal: "broken-rewrite", risk: "high" }, source: "agent", contractRef: "c2" });
  assert.equal(c2.parent, c1.id);
  assert.equal(ledger.verifyChain().ok, true);

  const rb = ledger.checkout(c1.id);
  assert.equal(rb.ok, true);
  assert.equal(ledger.getState().goal, "ship-v1");
  assert.equal(ledger.verifyChain().ok, true);
});

test("detects tampered state_hash", () => {
  const rec = { id: "x", parent: null, ts: "2026-12-29T00:00:00Z", source: "s", contract_ref: "c", patch: { a: 1 }, state_hash: "wrong" };
  assert.throws(() => createMemoryLedger([rec]));
});
