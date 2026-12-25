# PRD: VoiceTrace

**Author:** Mathangi Muralidharan · **Status:** MVP built, discovery still open · **Last updated:** December 2026

---

## 1. Problem

Customers describe what they want in their own words: "more durable," "easier to install," "the alarms are overwhelming." Engineering needs measurable specifications with acceptance criteria. Between the two sits a manual, error-prone step, and by the time a requirement reaches a design review, the customer evidence behind it is often hard to find.

**Problem statement:** PMs need a lightweight way to turn scattered customer feedback into prioritized, testable requirements without losing the link back to the customers who asked.

## 2. Evidence (and its limits)

| Source | What it shows | Strength |
|---|---|---|
| [Competitor teardown](competitor-teardown.md) | Research tools stop at "insight"; requirements tools start at "requirement"; PM tools link feedback to *features*, not testable requirements | Secondary |
| Published guidance (NASA Systems Engineering Handbook, INCOSE Guide to Writing Requirements, Wiegers) | Vague, unverifiable terms are a recognized, recurring cause of bad requirements | Secondary, authoritative |
| [Hypotheses](hypotheses.md) | Five expected pain points in B2B manufacturing | **Assumptions, not yet validated** |

**Honest gap:** there are no user interviews behind this yet. The hypotheses file lists what to test and how.

## 3. Users

**Primary: the PM or product owner** in a B2B or industrial company who collects input from customers, sales and service teams and has to hand engineering a spec.

**Secondary: the engineer or reviewer** who receives that spec and needs to know what "done" means and why the requirement exists.

## 4. Goals and success metrics

| Goal | Metric | Target |
|---|---|---|
| Faster synthesis | Time to group 25 feedback items into needs | Under 15 minutes |
| Testable specs | Share of requirements passing the checker before review | 80%+ |
| Evidence stays attached | Requirements traced to at least one customer quote | 100% |
| Avoid loud-customer bias | Testers who notice the single-customer warning on the sample | 80%+ |

## 5. Requirements, traced

| # | Feature | Why |
|---|---|---|
| F1 | Paste or import feedback with customer, segment, source and severity | H1: input is scattered |
| F2 | Grouping suggestions (keyword similarity), accepted or rejected by the PM, with the option to remove items from a suggested group | H2: grouping is manual |
| F3 | Rank needs by distinct customers × average severity × segment breadth | H4: volume isn't breadth |
| F4 | "One loud customer" warning when ≥ 50% of a need's mentions come from one account | H4 |
| F5 | Requirement checker: optional language, vague terms, missing threshold, compound statements, missing acceptance criteria, missing evidence | H3; NASA / INCOSE guidance |
| F6 | Traceability table: needs without requirements, untestable requirements, requirements with no evidence | H5 |
| F7 | Spec view: print, Markdown download | Hand-off to engineering |
| F8 | Export ranked needs as a CSV that imports into PriorityPilot | Connects discovery to prioritization |
| F9 | Two fictional sample projects (industrial and software); save, export, import | Try it in one click |

## 6. Out of scope (and why)

| Item | Reason |
|---|---|
| AI / LLM clustering | Would group better, but hides *why* items were grouped and costs money per use. Keyword suggestions are transparent and free. Revisit after testing. |
| Integrations (CRM, Zendesk, Jira) | CSV import covers the MVP |
| Full INCOSE rule set (42 rules) | The checker covers the most common, highest-impact problems |
| Collaboration and comments | Test the single-PM workflow first |

## 7. Key decision

**Suggest groupings, never apply them automatically.** Automatic grouping is faster, and it's what most AI-era tools advertise. But grouping is where meaning gets decided, and keyword matching proved it can be wrong: in testing it put "a firmware update takes the unit offline for a full *shift*" into a *shift handover* group. A wrong group silently corrupts the ranking and the trace. So every suggestion needs a click, items can be removed from a suggested group, and the panel says plainly that matches can be wrong.

## 8. Risks

- **Severity is subjective.** *Mitigation:* a 3-point scale with plain labels; it multiplies customers rather than replacing them.
- **Keyword grouping misses synonyms** ("colours" vs. "palette"). *Mitigation:* manual assignment is always available.
- **The checker can pass a bad requirement** that is measurable but wrong. *Mitigation:* it checks form, not substance, and says so.

## 9. Release plan

| Milestone | Contents |
|---|---|
| **MVP** | F1–F9 |
| **Discovery** | Validate H1–H5 with 3–5 practitioners |
| **v1.1** | Changes from testers |
| **v2** | Synonym-aware grouping, requirement revision history, link to test cases |
