export const example = {
  previous: [
    {
      old: "O1",
      source: "At dawn we sailed.",
      target: "FR-1",
    },
    {
      old: "O2",
      source: "The harbor",
      target: "FR-2",
    },
    {
      old: "O3",
      source: "at dusk",
      target: "FR-3",
    },
    {
      old: "O4",
      source: "A gull circled.",
      target: "FR-4",
    },
    {
      old: "O5",
      source: "We dropped anchor.",
      target: "FR-5",
    },
  ],
  revised: [
    {
      new: "N1",
      source: "At dawn",
    },
    {
      new: "N2",
      source: "we sailed.",
    },
    {
      new: "N3",
      source: "The harbor at dusk",
    },
    {
      new: "N4",
      source: "A gull circled.",
    },
    {
      new: "N5",
      source: "We weighed anchor.",
    },
  ],
};

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function ids(rows, key) {
  const map = new Map();
  for (const row of rows) {
    fields(row, key);
    check(!map.has(row[key]), "Duplicate " + key + " " + row[key]);
    map.set(row[key], row);
  }
  return map;
}

function group(rows, key) {
  const out = new Map();
  for (const row of rows) {
    const k = key(row);
    if (!out.has(k)) out.set(k, []);
    out.get(k).push(row);
  }
  return out;
}

function fields(row, names) {
  for (const key of names.split(" ")) check(row[key].trim().length > 0, "Enter a nonblank " + key);
}

function normalized(rows) {
  return rows.map((r) => {
    fields(r, "source");
    return r.source.trim().replace(/\s+/gu, " ");
  });
}
// Directions in preference order. Every move consumes at least one source.
const moves = [
  ["Exact", 1, 1, 0],
  ["Split", 1, 2, 1],
  ["Join", 2, 1, 1],
  ["Changed", 1, 1, 3],
  ["Removed", 1, 0, 2],
  ["Added", 0, 1, 2],
];
export function analyze(input) {
  const { previous, revised } = input;
  ids(previous, "old");
  ids(revised, "new");
  const n = previous.length,
    m = revised.length;
  check(n <= 600 && m <= 600, "Align chapters of at most 600 segments per edition");
  const left = normalized(previous),
    right = normalized(revised);
  const oldCount = group(left, (x) => x),
    newCount = group(right, (x) => x);
  const pairs = (a) => a.map((s, i) => (i ? a[i - 1] + " " + s : ""));
  const leftPair = pairs(left),
    rightPair = pairs(right);
  const width = m + 1,
    cost = new Uint16Array((n + 1) * width),
    direction = new Uint8Array(cost.length);
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= m; j++) {
      if (i === 0 && j === 0) continue;
      let best = Infinity,
        choice = -1;
      for (let k = 0; k < moves.length; k++) {
        const [, a, b, penalty] = moves[k];
        if (i < a || j < b) continue;
        if (k === 0 && left[i - 1] !== right[j - 1]) continue;
        if (k === 1 && left[i - 1] !== rightPair[j - 1]) continue;
        if (k === 2 && leftPair[i - 1] !== right[j - 1]) continue;
        const value = cost[(i - a) * width + j - b] + penalty;
        if (value < best) {
          best = value;
          choice = k;
        }
      }
      cost[i * width + j] = best;
      direction[i * width + j] = choice;
    }
  const alignment = [],
    aligned = new Map();
  for (let i = n, j = m; i || j; ) {
    const [change, a, b, penalty] = moves[direction[i * width + j]];
    const before = previous.slice(i - a, i),
      after = revised.slice(j - b, j);
    if (change === "Exact") aligned.set(j - 1, i - 1);
    const repeated =
      left.slice(i - a, i).some((x) => oldCount.get(x).length > 1) ||
      right.slice(j - b, j).some((x) => newCount.get(x).length > 1);
    const missing = before.some((x) => !x.target.trim());
    const reasons = [];
    if (change !== "Exact") reasons.push(change);
    if (missing) reasons.push("Missing target");
    if (repeated) reasons.push("Repeated source");
    alignment.push({
      change,
      oldIds: before.map((r) => r.old).join(" | "),
      newIds: after.map((r) => r.new).join(" | "),
      targets: before.map((r) => (r.target.trim() ? r.target : "[missing]")).join(" | "),
      oldText: before.map((r) => r.source).join(" | "),
      newText: after.map((r) => r.source).join(" | "),
      cost: penalty,
      reuseCandidate: !reasons.length,
      decision: reasons.join(" | ") || "Check direct reuse",
    });
    i -= a;
    j -= b;
  }
  alignment.reverse();
  const { context, tiedCandidates } = contextReview(previous, revised, left, right, aligned);
  return {
    alignment,
    review: alignment.filter((x) => !x.reuseCandidate).map((x) => ({ ...x })),
    context,
    tiedCandidates,
  };
}

function contextReview(previous, revised, left, right, aligned) {
  const byText = new Map(),
    result = [],
    tiedCandidates = [];
  let previewBudget = 4000000;
  left.forEach((text, i) => {
    if (!byText.has(text)) byText.set(text, []);
    byText.get(text).push(i);
  });
  for (const [j, text] of right.entries()) {
    const candidates = byText.get(text);
    if (!candidates) continue;
    let score = -1,
      winners = [],
      missingTargets = 0;
    const targets = new Set();
    function side(i, step) {
      const a = left[i + step],
        b = right[j + step];
      if (a !== b) return "Changed";
      return a === undefined ? "Shared boundary" : "Same words";
    }
    for (const i of candidates) {
      const target = previous[i].target;
      if (!target.trim()) missingTargets++;
      else targets.add(target);
      const n = Number(left[i - 1] === right[j - 1]) + Number(left[i + 1] === right[j + 1]);
      if (n > score) {
        score = n;
        winners = [i];
      } else if (n === score) winners.push(i);
    }
    const unique = winners.length === 1,
      pick = winners[0];
    const best = unique ? previous[pick] : null;
    const chosen = aligned.get(j),
      agrees = unique ? chosen === pick : "";
    const target = best?.target.trim() ? best.target : "";
    const action = !unique
      ? "Compare tied contexts"
      : !target
        ? "Find missing target"
        : !agrees
          ? "Review alignment difference"
          : score < 2
            ? "Review changed neighbors"
            : targets.size > 1 || missingTargets
              ? "Compare historical targets"
              : "Check contextual reuse";
    let shownTies = 0;
    if (!unique)
      for (const i of winners) {
        const size = revised[j].new.length + previous[i].old.length + previous[i].target.length;
        if (shownTies >= 12 || size > previewBudget) break;
        previewBudget -= size;
        tiedCandidates.push({
          new: revised[j].new,
          newRow: j + 1,
          old: previous[i].old,
          oldRow: i + 1,
          target: previous[i].target,
          missingTarget: !previous[i].target.trim(),
          aligned: chosen === i,
          previousContext: side(i, -1),
          nextContext: side(i, 1),
        });
        shownTies++;
      }
    const omittedTies = unique ? 0 : winners.length - shownTies;
    result.push({
      new: revised[j].new,
      shownTies,
      omittedTies,
      tiePreview: omittedTies ? "Tied candidate preview limited" : unique ? "" : "All ties shown",
      source: revised[j].source,
      alignedOld: previous[chosen]?.old ?? "",
      bestOld: best?.old ?? "",
      agrees,
      candidates: candidates.length,
      topCandidates: winners.length,
      matchingSides: score,
      previousContext: unique ? side(pick, -1) : "Tie",
      nextContext: unique ? side(pick, 1) : "Tie",
      distinctTargets: targets.size,
      missingTargets,
      target,
      action,
    });
  }
  return { context: result, tiedCandidates };
}
