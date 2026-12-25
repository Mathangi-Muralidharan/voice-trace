# Competitor Teardown

**Question:** How do teams turn customer feedback into requirements today, and where does the chain break?

**Method:** Desk research, December 2026: vendor pages, review sites (Capterra, GetApp, AWS Marketplace/G2 reviews) and public requirements-writing guidance. No interviews.

## 1. Two kinds of tools, with a gap between them

| Category | Examples | Strong at | Weak at, for this job |
|---|---|---|---|
| **Research repositories** | Dovetail, Condens, Marvin | Storing and tagging interviews, transcripts and feedback; finding "what do we know about X" | Stop at insights. They don't produce testable requirements. Dovetail now lists only Free and custom-priced Enterprise plans ([Featurebase](https://www.featurebase.app/blog/dovetail-pricing), Oct 2026). |
| **Product management tools** | Productboard, Jira Product Discovery, Aha! | Linking feedback to feature ideas and roadmaps | Link feedback to *features*, not to requirement statements with acceptance criteria. Paid tiers are per user ([GetApp](https://www.getapp.com/marketing-software/a/productboard/)). |
| **Requirements management tools** | Jama Connect, IBM DOORS, Innoslate | Formal requirements, quality checks, traceability to tests, common in regulated engineering | Start *after* discovery: the customer's voice usually isn't in the tool. Enterprise pricing and setup. |
| **Spreadsheets and docs** | Excel, Google Sheets, Confluence | Free and flexible | Links between quotes, needs and requirements are manual and break as documents change |

**The gap:** research tools end at "insight," and requirements tools begin at "requirement." Few tools connect the customer's actual words to a testable requirement in one lightweight place, especially for B2B and industrial teams that write formal specs.

## 2. What reviewers say

| Theme | Example (with link) |
|---|---|
| Linking feedback to features is valued | Productboard reviewer: "Love being able to associate customer feedback with specific features." ([AWS Marketplace](https://aws.amazon.com/marketplace/reviews/reviews-list/prodview-ezio7yiw65hus?page=22)) |
| …but the link can still be manual | Productboard reviewer: insights capture "does not link to the process of evaluating potential features… requiring this tracking to be performed manually." ([AWS Marketplace](https://aws.amazon.com/marketplace/reviews/reviews-list/prodview-ezio7yiw65hus?page=13)) |
| Tagging and grouping is hard | Dovetail reviewer: "Tag taxonomy is tricky to nail down and there could be more support for this in the tool." ([Capterra UK](https://www.capterra.co.uk/software/132065/dovetail)) |
| Repositories help reuse | Dovetail reviewer: past research is "just a few clicks away instead of trying to remember what dusty archive it was stored in." ([Capterra](https://www.capterra.com/p/174077/Dovetail/pricing/)) |

## 3. What makes a requirement testable (the standard I built the checker on)

- **NASA Systems Engineering Handbook, Appendix C:** requirements should be free of unverifiable terms such as *flexible, easy, sufficient, adequate, user-friendly, appropriate, fast, robust, quickly, maximize, minimize*, and of ambiguous phrases like *"as appropriate," "etc.," "and/or"* ([NASA](https://nasa.gov/reference/appendix-c-how-to-write-a-good-requirement), [NASA](https://www.nasa.gov/seh/appendix-c-how-to-write-a-good-requirement)).
- **INCOSE Guide to Writing Requirements:** version 4 (June 2023) defines 42 rules and 15 quality characteristics, including rules against vague terms ([Jama Software summary](https://www.jamasoftware.com/requirements-management-guide/writing-requirements/incose-requirements-writing-guide/)).
- **Karl Wiegers, *Software Requirements*:** a widely used list of ambiguous terms (*acceptable, adequate, robust, seamless, transparent…*) with ways to replace them ([list](https://www.oir.caltech.edu/twiki_oir/pub/Keck/NGAO/SystemsEngineeringGroup/Wiegers_Words_to_Avoid_Requirements.pdf)).

VoiceTrace applies a small, transparent subset of these rules: vague terms, optional language ("should"), missing measurable values, compound statements, missing acceptance criteria, and missing customer evidence. It is not a full INCOSE checker.

## 4. Positioning

| Need | Research repository | PM tool | Requirements tool | VoiceTrace |
|---|---|---|---|---|
| Free, ready in minutes | ⚠️ free tier | ⚠️ free tier | ❌ | ✅ |
| Customer quotes kept with each need | ✅ | ✅ | ❌ | ✅ |
| Ranks needs by breadth, not volume | ❌ | ⚠️ | ❌ | ✅ |
| Testable requirement with acceptance criteria | ❌ | ❌ | ✅ | ✅ |
| Quote → need → requirement trace in one view | ❌ | ⚠️ | ⚠️ | ✅ |
| Integrations, collaboration, scale | ✅ | ✅ | ✅ | ❌ (out of scope) |

**VoiceTrace is the bridge**, not a replacement: a lightweight place to go from raw customer words to requirements engineering will accept, with the evidence still attached.

## 5. Limits

- Review quotes are individual opinions; review-site summaries can be partly machine-generated.
- Pricing pages change often; figures are as reported on the dates above.
- The gap is my interpretation, to be tested with practitioners and testers ([hypotheses.md](hypotheses.md)).
