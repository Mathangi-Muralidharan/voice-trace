# Hypotheses to Validate (not interview data)

Before building, I wrote down what I *expect* is hard about turning customer input into requirements in B2B manufacturing. These are **assumptions**, drafted with an AI assistant and based on common patterns, not on interviews and not on a record of my own past projects. Each one needs real evidence before it counts as a finding.

| # | Hypothesis | Feature it led to | Evidence so far | Status |
|---|---|---|---|---|
| H1 | Customer input arrives scattered across emails, meeting notes, sales decks and informal conversations, often filtered through sales teams | One place to paste feedback with customer, segment and source | Reviewers of research and PM tools value centralizing feedback ([teardown](competitor-teardown.md)) | Partly supported (secondary) |
| H2 | Grouping raw feedback into needs is slow, manual work | Keyword-based grouping suggestions the PM accepts or rejects | Dovetail reviewer: "Tag taxonomy is tricky to nail down" | Partly supported (secondary) |
| H3 | The hardest step is turning qualitative wishes ("more durable," "easier to install") into measurable specifications | Requirement checker: vague terms, missing thresholds, missing acceptance criteria | NASA and INCOSE guidance exists precisely because vague terms are common ([teardown](competitor-teardown.md)) | Partly supported (secondary) |
| H4 | A strategic account can pull priorities toward a request the broader market doesn't share | Ranking by distinct customers, plus a "one loud customer" warning | None yet: a risk to watch for, not an observed event | To test |
| H5 | Months later, it's hard to trace a requirement back to the customer conversation behind it | Quote → need → requirement traceability table | Productboard reviewer: linking insights to features can still be manual | Partly supported (secondary) |

### Example that shaped the requirement checker (illustrative)

| What a customer says | What engineering needs |
|---|---|
| "Better moisture resistance" | Maximum water absorption under a specified test condition |
| "Easier installation" | Maximum installation time under defined conditions |
| "Lower environmental impact" | Measurable reduction in embodied carbon against a baseline |
| "Greater durability" | Minimum performance after a standardized aging test |

## How I'll test them

Talk to 3–5 people who turn customer input into specs: product managers, application engineers, R&D leads, or sales engineers in manufacturing.

1. Think of the last time customer feedback turned into a product requirement. Where did the feedback come from?
2. How did you go from raw feedback to a list of needs? What tools did you use?
3. Has engineering ever pushed back that a requirement was vague or untestable? What happened next?
4. Has one large customer's request ever jumped ahead of what most customers needed?
5. Could you trace a current requirement back to the customer who asked for it today? How long would it take?

**Rule:** a hypothesis moves to "supported" only when at least 2 real people describe it without being prompted.
