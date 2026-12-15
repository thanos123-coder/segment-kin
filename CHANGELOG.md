# Changes

## 0.2.0 · 15 December 2026

The context table checks adjacent wording and chapter boundaries across every exact historical source, independently of the chosen alignment.

N4 matches O4 exactly, but the join before it and the changed text after it affect both neighbors. Restoring N5 restores the right match.

Equally supported historical segments now have separate rows with their IDs, translations and neighboring matches.

When 48 historical middle segments tie, the preview shows 12 and counts 36 omissions. A pipe inside an older ID stays part of that ID.

Added file column mapping, row-level comparisons, redo, sortable results, static HTML reports and CLI comparisons. The original workspace schema is unchanged.

## 0.1.0 · Initial local edition

Trace a revised source manuscript through earlier translation segments and identify splits, joins and passages eligible for exact reuse. Includes offline editing, example inputs, CLI, result exports and automated checks.
