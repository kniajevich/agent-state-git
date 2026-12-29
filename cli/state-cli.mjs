import fs from "node:fs";
import { createMemoryLedger } from "../core/ledger.mjs";

const [cmd, ledgerPath, arg1, arg2, arg3] = process.argv.slice(2);

function loadLedger(filePath) {
  if (!fs.existsSync(filePath)) return createMemoryLedger();
  const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
  return createMemoryLedger(raw.entries || []);
}

function saveLedger(filePath, ledger) {
  fs.writeFileSync(filePath, JSON.stringify({ entries: ledger.list() }, null, 2) + "\n");
}

if (cmd === "init" && ledgerPath) {
  const ledger = createMemoryLedger();
  saveLedger(ledgerPath, ledger);
  process.stdout.write(JSON.stringify({ ok: true, file: ledgerPath }) + "\n");
  process.exit(0);
}

if (cmd === "commit" && ledgerPath && arg1) {
  const ledger = loadLedger(ledgerPath);
  const patch = JSON.parse(arg1);
  const rec = ledger.commit({ patch, source: arg2 || "cli", contractRef: arg3 || "v0" });
  saveLedger(ledgerPath, ledger);
  process.stdout.write(JSON.stringify(rec, null, 2) + "\n");
  process.exit(0);
}

if (cmd === "verify" && ledgerPath) {
  const ledger = loadLedger(ledgerPath);
  const res = ledger.verifyChain();
  process.stdout.write(JSON.stringify(res, null, 2) + "\n");
  process.exit(res.ok ? 0 : 1);
}

if (cmd === "checkout" && ledgerPath && arg1) {
  const ledger = loadLedger(ledgerPath);
  const res = ledger.checkout(arg1);
  if (res.ok) saveLedger(ledgerPath, ledger);
  process.stdout.write(JSON.stringify(res, null, 2) + "\n");
  process.exit(res.ok ? 0 : 1);
}

if (cmd === "export" && ledgerPath) {
  const ledger = loadLedger(ledgerPath);
  process.stdout.write(JSON.stringify({ state: ledger.getState(), head: ledger.head() }, null, 2) + "\n");
  process.exit(0);
}

console.error("usage: node cli/state-cli.mjs {init|commit <patch-json> [source] [contract]|verify|checkout <id>|export} <ledger.json>");
process.exit(2);
