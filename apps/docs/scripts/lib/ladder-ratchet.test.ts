import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * The ds-architecture ladder is not a CI step (`pnpm check:ladder` exits 1 on
 * any unmet claim, and this registry carries some on purpose), so nothing
 * stopped a new unmet claim from landing. One did: `ag-ui-chat` shipped in
 * PR 129 without a data-slot or an exemption, and claim 10.1 went unmet with
 * every gate green. This test runs the checker and fails when a claim is unmet
 * that the committed baseline does not list. The baseline may only shrink:
 * when a claim is met, delete it from ladder-unmet.baseline.json.
 *
 * It reads files outside apps/docs (the repo-root config and tools/), so a
 * warm local turbo cache can replay a stale pass. CI starts cold.
 */

const ROOT = path.resolve(__dirname, "../../../..");
const BASELINE = path.resolve(__dirname, "ladder-unmet.baseline.json");

const CHECKER = path.resolve(ROOT, "tools/ds-architecture/scripts/conformance.mjs");

type Claim = { claim: string; why: string };
type Result = { unmet: Claim[]; summary: { exitCode: number; reason?: string } };

/** The checker exits 1 whenever any claim is unmet, so the exit code is not the
 *  verdict here; the JSON is. Exit 2 means it could not tell, which fails. */
function runConformance(): Result {
  const run = spawnSync(process.execPath, [CHECKER, ROOT, "--json"], { encoding: "utf8" });
  expect(run.status, run.stderr).not.toBe(2);
  return JSON.parse(run.stdout) as Result;
}

describe("ds-architecture ladder ratchet", () => {
  it("no claim is unmet that the baseline does not already carry", () => {
    const out = runConformance();
    expect(out.summary.exitCode, out.summary.reason ?? "").not.toBe(2);
    const baseline: string[] = JSON.parse(readFileSync(BASELINE, "utf8"));
    const added = out.unmet.filter((u) => !baseline.includes(u.claim));
    expect(
      added.map((u) => `${u.claim}: ${u.why}`),
      "New unmet ladder claims. Fix them; a deliberate one is a reviewed edit to ladder-unmet.baseline.json with its reason in tools/ds-architecture/VENDOR.md.",
    ).toEqual([]);
  }, 60_000);

  it("the baseline names no claim that is now met (it only shrinks)", () => {
    const out = runConformance();
    const unmet = new Set(out.unmet.map((u) => u.claim));
    const baseline: string[] = JSON.parse(readFileSync(BASELINE, "utf8"));
    expect(
      baseline.filter((c) => !unmet.has(c)),
      "These claims are met now. Delete them from ladder-unmet.baseline.json.",
    ).toEqual([]);
  }, 60_000);
});
