# Segment Kin

Creative production · Product report · Version 0.2.0 · 15 December 2026

**Trace a revised source manuscript through earlier translation segments and identify splits, joins and passages eligible for exact reuse.**

## Who would open it

As a translation editor, you receive a new edition that breaks one sentence into two and combines two captions. A neighboring paragraph is unchanged. Determine which existing translations can be checked for direct reuse and which need a translator to reconsider the boundaries.

## Check neighboring translation segments

A translator deciding whether to reuse an exact sentence must also check its neighbors. Segment Kin allows a unique unchanged source with an existing target into the direct-reuse review group even if both adjacent segments changed. Conversely, repeated wording can have one clearly matching context worth investigating.

The context table checks adjacent wording and chapter boundaries across every exact historical source, independently of the chosen alignment.

Select `context` in **Results**. Read the previous and next context for each exact historical source. Compare bestOld with the ordered alignment and review conflicting targets. A tie leaves the proposed reference empty.

**Worked example** — N4 matches O4 exactly, but the join before it and the changed text after it affect both neighbors. Restoring N5 restores the right match.

## Research and comparison

* [memoQ translation memory match rates](https://docs.memoq.com/current/en/Concepts/concepts-match-rates-from-translation-m.html) — memoQ distinguishes an exact text match from one with matching context. In running text it uses the preceding and following source segments to assess that context.

* [OmegaT alternative translations](https://omegat.sourceforge.io/manual-standard/en/chapter.menus.html) — OmegaT describes how identical segments can carry different translations based on identifiers or neighboring text. When both neighbors also repeat, context alone cannot distinguish the occurrences.

Translation memories can store neighboring context. These two source inventories already supply it. Comparing neighborhoods complements the minimum-cost alignment, particularly when a repeated source has several possible older target references.

## Design and verification for version 0.2

Add a context review for revised segments with an exact historical source. Compare preceding and following text independently, show the strongest historical match, conflicting or missing target evidence and whether its identity agrees with the alignment. Withhold a single recommendation on ties.

Index older segments by whitespace-normalized text. For each revised segment inspect all exact candidates and compare the immediate neighbors with explicit chapter boundaries. Distinguish boundary agreement from shared words. Prefer more matching sides, count equally supported candidates and retain missing targets as unresolved. The existing 600-by-600 chapter limit bounds comparisons.

**Check this case** — N4 matches O4, yet its previous segment is now a join and its following sentence has changed. Flag both neighbors. Restoring N5 restores only the right match. Two old copies of an identical three-segment passage should leave the middle sentence ambiguous, even if the alignment chose one.

Context agreement is a review signal. A local match can miss a change of speaker or a reference many paragraphs earlier, and a join can change boundaries without changing meaning.

**Implementation limits** — Neighbors provide local evidence only. A speaker change or reference elsewhere in the chapter can still affect meaning.

## Follow-up review

Equally supported historical segments now have separate rows with their IDs, translations and neighboring matches.

Find the revised ID in tiedCandidates and compare each oldRow and target with the alignment. Check omittedTies before choosing a translation.

**Regression case** — When 48 historical middle segments tie, the preview shows 12 and counts 36 omissions. A pipe inside an older ID stays part of that ID.

The preview follows historical input order and allows up to 12 ties per revised segment within four million characters overall.

## Alternate example · Restore the anchor sentence

Restore N5 to “We dropped anchor.” The match to O5 becomes eligible for direct reuse review, leaving only the split and join in the review queue.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `review` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Check each side of a join for a missing translation. A complete source match can still leave part of the target sentence blank.

## Why build a separate tool

Align successive source editions with bounded groups of neighboring segments, carrying previous target references and flagging changed text for review.

Try that task with [bfsujason/bertalign](https://github.com/bfsujason/bertalign) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`translation alignment stars:>=1000`](https://github.com/search?type=repositories&q=translation+alignment+stars%3A%3E%3D1000) returned 1 of up to 12 leads. [`translation alignment in:name,description,topics stars:1..999`](https://github.com/search?type=repositories&q=translation+alignment+in%3Aname%2Cdescription%2Ctopics+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`previous`** — List each unique old segment in manuscript order with source text and a target reference to the earlier translation. Leave target blank if none exists.

* **`revised`** — List each unique new segment in reading order with source text. Both lists cover the same chapter.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Compare ordered prefixes using a minimum-cost alignment. An unchanged single pair costs zero. Joining two adjacent sources on either side with a space to form an equal passage costs one. A changed pair costs three and each addition or removal costs two. Normalize whitespace only. Prefer exact pairs, then boundary changes on ties. Limit each chapter to 600 segments.

## What to do with the result

The editor checks alignment for old and new identifiers and target references. Use review to isolate changes, repeated source text and missing targets. Restore a disputed sentence boundary and compare reuse candidates.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`previous`** — `old` (string), `source` (string), `target` (string)

* **`revised`** — `new` (string), `source` (string)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`alignment`** · 4 → 4 rows. `change`, `oldIds`, `newIds`, `targets`, `oldText`, `newText`, `cost`, `reuseCandidate`, `decision`.

* **`review`** · 3 → 2 rows. `change`, `oldIds`, `newIds`, `targets`, `oldText`, `newText`, `cost`, `reuseCandidate`, `decision`.

* **`context`** · 1 → 2 rows. `new`, `shownTies`, `omittedTies`, `tiePreview`, `source`, `alignedOld`, `bestOld`, `agrees`, `candidates`, `topCandidates`, `matchingSides`, `previousContext`, `nextContext`, `distinctTargets`, `missingTargets`, `target`, `action`.

* **`tiedCandidates`** · 0 → 0 rows. Empty in both examples.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

Reused wording may change meaning in context. Reordered passages and equally plausible substitutions require review.

## Acceptance cases

A unique identical pair with a target qualifies for review as reusable. A one-to-two match preserves its old reference without automatic reuse. Repeated identical sources remain ambiguous.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Differentiate splits, joins, exact reuse and changed wording
* Restoring boundaries preserves an exact match despite whitespace
* A repeated earlier sentence blocks automatic reuse
* Empty chapters are additions or removals
* Reject duplicate source identifiers
* Blank targets use a visible marker without trimming real translations
* N4 has changed neighbors despite an exact match
* Matching neighbors disambiguate a repeated segment while equal contexts stay unresolved
* A missing target stays visible despite a unique source and both boundaries
* Changed order is distinct from a missing exact historical candidate
* Tied IDs are individually addressable and missing targets remain visible
* A long list of tied passages reports exact omissions per revised segment

## Pilot before broader release

Run two chapter editions through the existing translation workflow. Compare accepted reuse, overlooked boundary changes and rework minutes.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
