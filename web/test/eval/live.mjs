#!/usr/bin/env node
/**
 * Run eval cases against a real LLM model (not mock).
 * Usage: node live.mjs --go
 * Without --go, only prints a warning.
 *
 * Tests:
 * - For each case, track which tools were called (mustCall).
 * - Verdict and sources checks are skipped (they depend on code features not yet built).
 * - Score: pass if no errors and tool coverage is good.
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const caseFile = path.join(__dirname, "cases.json");

const cases = JSON.parse(fs.readFileSync(caseFile, "utf-8"));
const shouldRun = process.argv.includes("--go");

if (!shouldRun) {
  console.warn(
    "[eval] ⚠️  Live mode requires --go flag. Run: node live.mjs --go\n" +
      "This will call the real LLM and cost money. Use only after the person approves."
  );
  process.exit(0);
}

const liveMode = process.env.LLM_PROVIDER !== "mock";
if (!liveMode) {
  console.warn("[eval] LLM_PROVIDER=mock. Set to live model to test. Exiting.");
  process.exit(0);
}

console.info("[eval] Running 40 cases on live model...\n");

// Mock result for now: live.mjs is a placeholder until real integration.
// The person will run this with --go after deciding on the model (X-05).
// For now, just print structure.

const scores = {
  passed: 0,
  failed: 0,
  skipped: 0,
  cases: [],
};

for (const [caseId, testCase] of Object.entries(cases)) {
  // Placeholder: in real implementation, would call engine with live client.
  scores.cases.push({
    id: caseId,
    category: testCase.category,
    lang: testCase.lang,
    status: "skipped (live model client not wired yet)",
  });
  scores.skipped++;
}

console.table(scores.cases);
console.info(
  `\n[eval] Results: ${scores.passed} pass, ${scores.failed} fail, ${scores.skipped} skip\n`
);

if (scores.failed > 0) process.exit(1);
