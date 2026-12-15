# Segment Kin

Trace a revised source manuscript through earlier translation segments and identify splits, joins and passages eligible for exact reuse.

As a translation editor, you receive a new edition that breaks one sentence into two and combines two captions. A neighboring paragraph is unchanged. Determine which existing translations can be checked for direct reuse and which need a translator to reconsider the boundaries.

## Check neighboring translation segments

The context table checks adjacent wording and chapter boundaries across every exact historical source, independently of the chosen alignment. N4 matches O4 exactly, but the join before it and the changed text after it affect both neighbors. Restoring N5 restores the right match.

Equally supported historical segments now have separate rows with their IDs, translations and neighboring matches.

![Segment Kin offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `context` in Results. Read the previous and next context for each exact historical source. Compare bestOld with the ordered alignment and review conflicting targets. A tie leaves the proposed reference empty.

Find the revised ID in tiedCandidates and compare each oldRow and target with the alignment. Check omittedTies before choosing a translation.

Neighbors provide local evidence only. A speaker change or reference elsewhere in the chapter can still affect meaning. The preview follows historical input order and allows up to 12 ties per revised segment within four million characters overall.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**Restore the anchor sentence** — Restore N5 to “We dropped anchor.” The match to O5 becomes eligible for direct reuse review, leaving only the split and join in the review queue.

Choose **Compare examples** to load the second case and inspect `review`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Check each side of a join for a missing translation. A complete source match can still leave part of the target sentence blank.

## Input reference

- **`previous`** · List each unique old segment in manuscript order with source text and a target reference to the earlier translation. Leave target blank if none exists.
  
  Headers — `old`, `source`, `target`
- **`revised`** · List each unique new segment in reading order with source text. Both lists cover the same chapter.
  
  Headers — `new`, `source`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `alignment` · 4 sample rows
- `review` · 3 sample rows
- `context` · 1 sample rows
- `tiedCandidates` · 0 sample rows

First row of `context` from the included example

```json
{
  "new": "N4",
  "shownTies": 0,
  "omittedTies": 0,
  "tiePreview": "",
  "source": "A gull circled.",
  "alignedOld": "O4",
  "bestOld": "O4",
  "agrees": true,
  "candidates": 1,
  "topCandidates": 1,
  "matchingSides": 0,
  "previousContext": "Changed",
  "nextContext": "Changed",
  "distinctTargets": 1,
  "missingTargets": 0,
  "target": "FR-4",
  "action": "Review changed neighbors"
}
```

The editor checks alignment for old and new identifiers and target references. Use review to isolate changes, repeated source text and missing targets. Restore a disputed sentence boundary and compare reuse candidates.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv context
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace previous=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `segment-kin --demo`. Remove it with `npm uninstall --global segment-kin`.

## Method and limits

Compare ordered prefixes using a minimum-cost alignment. An unchanged single pair costs zero. Joining two adjacent sources on either side with a space to form an equal passage costs one. A changed pair costs three and each addition or removal costs two. Normalize whitespace only. Prefer exact pairs, then boundary changes on ties. Limit each chapter to 600 segments.

Reused wording may change meaning in context. Reordered passages and equally plausible substitutions require review.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
