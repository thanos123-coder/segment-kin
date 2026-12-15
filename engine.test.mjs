import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, example } from "./engine.mjs";

test("Differentiate splits, joins, exact reuse and changed wording", () => {
  const input = structuredClone(example);
  const r = analyze(input);
  assert.deepEqual(
    r.alignment.map((x) => x.change),
    ["Split", "Join", "Exact", "Changed"],
  );
  assert.equal(r.alignment[1].targets, "FR-2 | FR-3");
  assert.equal(r.review.length, 3);
  assert.equal(r.alignment[2].reuseCandidate, true);
});

test("Restoring boundaries preserves an exact match despite whitespace", () => {
  const input = structuredClone(example);
  input.revised.splice(0, 2, { new: "N0", source: " At dawn   we sailed. " });
  assert.equal(analyze(input).alignment[0].reuseCandidate, true);
  input.previous[0].target = "";
  assert.equal(analyze(input).alignment[0].decision, "Missing target");
});

test("A repeated earlier sentence blocks automatic reuse", () => {
  const input = structuredClone(example);
  input.previous.push({ ...input.previous[3], old: "O6" });
  assert.equal(analyze(input).alignment.find((r) => r.newIds === "N4").reuseCandidate, false);
});

test("Empty chapters are additions or removals", () => {
  const input = structuredClone(example);
  input.previous = [];
  assert.ok(analyze(input).alignment.every((r) => r.change === "Added"));
  input.revised = [];
  assert.deepEqual(analyze(input).review, []);
});

test("Reject duplicate source identifiers", () => {
  const input = structuredClone(example);
  input.revised[0].new = "N2";
  assert.throws(() => analyze(input), /Duplicate/);
});

test("Blank targets use a visible marker without trimming real translations", () => {
  const x = structuredClone(example);
  x.previous[3].target = "   ";
  const y = analyze(x).review.find((r) => r.oldIds === "O4");
  assert.equal(y.targets, "[missing]");
  assert.equal(y.decision, "Missing target");
  x.previous[3].target = " real ";
  assert.equal(analyze(x).alignment[2].targets, " real ");
});

test("N4 has changed neighbors despite an exact match", () => {
  const x = structuredClone(example);
  const [row] = analyze(x).context;
  assert.deepEqual(
    [row.new, row.bestOld, row.previousContext, row.nextContext, row.agrees],
    ["N4", "O4", "Changed", "Changed", true],
  );
  x.revised[4].source = x.previous[4].source;
  const [r, t] = analyze(x).context;
  assert.equal(r.nextContext, "Same words");
  assert.equal(t.nextContext, "Shared boundary");
});
function editions(before, after) {
  return {
    previous: before.map((source, i) => ({ old: "o" + i, target: "t" + i, source })),
    revised: after.map((source, i) => ({ new: "n" + i, source })),
  };
}
test("Matching neighbors disambiguate a repeated segment while equal contexts stay unresolved", () => {
  const after = ["A", "line", "B"];
  const r = analyze(editions(["A", "line", "B", "X", "line", "Y"], after)).context[1];
  assert.deepEqual([r.bestOld, r.topCandidates, r.target, r.distinctTargets], ["o1", 1, "t1", 2]);
  const t = analyze(editions([...after, ...after], after)).context[1];
  assert.deepEqual([t.bestOld, t.topCandidates, t.target, t.agrees], ["", 2, "", ""]);
});
test("A missing target stays visible despite a unique source and both boundaries", () => {
  const x = editions(["One"], ["  One "]);
  x.previous[0].target = " ";
  const [c] = analyze(x).context;
  assert.equal(c.action, "Find missing target");
  assert.equal(c.missingTargets, 1);
  assert.equal(c.target, "");
  assert.deepEqual(analyze(editions([], ["Nothing"])).context, []);
});
test("Changed order is distinct from a missing exact historical candidate", () => {
  const r = analyze(editions(["A", "B", "C"], ["C", "A", "B"]));
  const c = r.context.find((x) => x.new === "n0");
  assert.equal(c.bestOld, "o2");
  assert.equal(c.agrees, false);
  assert.equal(c.action, "Review alignment difference");
});

test("Tied IDs are individually addressable and missing targets remain visible", () => {
  const seq = ["A", "line", "B"],
    x = editions([...seq, ...seq], seq);
  x.previous[1].old = "O | 1";
  x.previous[4].target = " ";
  const y = analyze(x);
  assert.deepEqual(
    y.tiedCandidates.filter((r) => r.new === "n1").map((r) => [r.old, r.oldRow, r.missingTarget]),
    [
      ["O | 1", 2, false],
      ["o4", 5, true],
    ],
  );
  assert.equal(y.context[1].bestOld, "");
});
test("A long list of tied passages reports exact omissions per revised segment", () => {
  const r = analyze(editions(Array(50).fill("yes"), Array(3).fill("yes")));
  const row = r.context[1];
  assert.deepEqual([row.topCandidates, row.shownTies, row.omittedTies], [48, 12, 36]);
  assert.match(row.tiePreview, /limited/);
});
