# Validation

## 1. Logic checks (Node.js, on both sample projects)

| Check | Result |
|---|---|
| Need score = distinct customers × average severity × segment breadth | Matches hand calculation for every sample need |
| Loud-customer flag (≥ 3 mentions, ≥ 50% from one customer) | Fires on "brand colours" (Coastal Peakers, 3 of 3) and "dark mode" (Sam W., 3 of 3); doesn't fire on broad needs |
| Testability checker on the sample requirements | Catches the deliberately vague ones ("should make exporting trend data fast and easy"; "user-friendly tax estimate") and passes the measurable ones |
| Suggested groupings | Finds the shift-handover, start-up sequence, training, patching and colour-scheme clusters in the industrial sample, and the dark-mode, reminders, export, receipts and currency clusters in the software sample |

## 2. A finding that shaped the product

The keyword matching put *"Every firmware update means taking the unit offline for a full **shift**"* into the **shift handover** group. Same word, different meaning. That's exactly why suggestions are never applied automatically: the PM can remove an item from a suggested group before creating the need, and the suggestion panel says the matches can be wrong.

## 3. Interface tests (automated browser run)

| Check | Result |
|---|---|
| Industrial sample loads with no script errors | Pass |
| Accept a suggested assignment; create needs from clusters; remove a wrong item from a cluster | Pass |
| Rewriting a vague requirement with a threshold and acceptance criteria turns it "Testable" | Pass |
| New requirement "The console should be intuitive" is flagged "Needs work" | Pass |
| Traceability table marks needs without requirements and untestable requirements | Pass |
| Spec downloads as Markdown; ranked needs export as a PriorityPilot-compatible CSV | Pass |
| Add feedback by hand; import CSV (quoted commas, new segments); export and re-import a project | Pass |
| Edits survive reload; reset restores the sample | Pass |
| Print shows only the spec | Pass |
| Phone width (390px), dark mode, all five tabs: no sideways scrolling | Pass |

## 4. Not yet validated

- **Real users.** No outside testers yet; results will go in [feedback.md](feedback.md).
- **Grouping quality on real data.** Keyword matching works on short, concrete feedback; long interview transcripts would need a smarter method. That's a deliberate trade-off for transparency (see the PRD).
