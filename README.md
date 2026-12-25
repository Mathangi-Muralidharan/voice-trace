# How do you keep the customer's voice attached to a requirement?

**VoiceTrace** · a product case study in turning customer feedback into testable requirements

🔗 **Try it:** https://mathangi-muralidharan.github.io/voice-trace/ · 📄 **Docs:** [PRD](docs/PRD.md) · [Hypotheses](docs/hypotheses.md) · [Competitor teardown](docs/competitor-teardown.md) · [Validation](docs/validation.md)

![VoiceTrace requirements view: each requirement checked for testability and linked to a customer need](docs/img/requirements.png)

> **In one line:** VoiceTrace takes what customers actually said, groups it into needs ranked by how many customers share them, and turns those needs into testable requirements that still link back to the original quotes.

---

## 1. The problem

Customers describe outcomes: *"more durable," "easier to install," "the alarm screen is overwhelming."* Engineering needs specifications: *maximum water absorption under a defined test, maximum installation time, no more than 10 high-priority alarms in the first 10 minutes of a trip.*

The translation between the two is usually manual. Feedback sits in emails, meeting notes, tickets and sales decks. Needs get grouped on a whiteboard. Requirements get written in a document. By the design review, it can be hard to answer the simplest question: **who asked for this, and how many of them?**

The tools on the market tend to cover one side of the gap ([teardown](docs/competitor-teardown.md)):

- **Research repositories** (e.g. Dovetail) store and tag feedback, but stop at "insight."
- **PM tools** (e.g. Productboard) link feedback to *features*, not to testable requirement statements.
- **Requirements tools** (e.g. Jama) manage formal specs, but the customer's actual words usually aren't in them.

## 2. Why I cared

Turning customer input into specifications has been central to my product work in manufacturing. I've run design workshops with automotive OEM engineers to turn their needs into a product spec, and used customer interviews and competitor benchmarking to reposition a product for a new market. The applications I'm making now, from industrial companies to software companies, describe the same core job: understand what customers need, rank it, and write requirements engineering can build and test.

I wanted to build a tool around that translation step, and to be honest about what I know and what I'm still assuming.

## 3. What I built

**Evidence I used.** I didn't run user interviews for this project. Instead:

| Source | What it gave me |
|---|---|
| **[Competitor teardown](docs/competitor-teardown.md)** | The gap between research tools, PM tools and requirements tools; reviewer comments about manual linking and hard-to-maintain tags |
| **Published requirements guidance** | NASA's Systems Engineering Handbook and the INCOSE Guide to Writing Requirements list unverifiable terms ("fast," "easy," "robust," "user-friendly") to avoid. They became the rules for the checker. |
| **[Hypotheses](docs/hypotheses.md)** | Five expected pain points, written down *before* building and clearly labeled as assumptions, with an interview guide to test them |

**What the tool does:**

| Step | Feature | Why |
|---|---|---|
| 1 · Feedback | Paste or import feedback with customer, segment, source and severity | Input is scattered across channels (H1) |
| 2 · Group | Grouping suggestions from shared keywords; you accept, skip, or remove items from a group | Grouping is slow and manual (H2) |
| 3 · Rank | Score = distinct customers × average severity × segment breadth, with a **one-loud-customer** warning | Ten requests from one account shouldn't outrank a problem many customers share (H4) |
| 4 · Specify | Requirement checker flags optional language, vague terms, missing thresholds, compound statements, missing acceptance criteria and missing evidence | Qualitative wishes must become measurable specs (H3) |
| 5 · Trace | Table showing needs without requirements, untestable requirements, and requirements with no customer evidence | Evidence gets lost between feedback and spec (H5) |
| 6 · Hand off | Printable spec, Markdown download, and a CSV that imports straight into **[PriorityPilot](https://github.com/Mathangi-Muralidharan/priority-pilot)** | Connects discovery to prioritization |

It's a free static web app (HTML, CSS and JavaScript, no login, no AI costs), vibe coded with AI assistance. It comes with two fictional sample projects: a gas-turbine control console (industrial B2B) and a freelancer budgeting app (software).

![A need flagged as coming mostly from one customer](docs/img/loud-customer.png)

## 4. One hard decision: should the tool group feedback automatically?

**The case for automatic grouping:** it's faster, it's what AI-era feedback tools advertise, and grouping is the most tedious step.

**The case against:** grouping is where *meaning* gets decided. If an item lands in the wrong need, the ranking is wrong and the trace is wrong, and nobody notices.

**What testing showed:** my keyword matching put *"Every firmware update means taking the unit offline for a full **shift**"* into a **shift handover** group. Same word, different meaning.

**What I chose:** suggest, never apply. Every suggestion needs a click, you can remove items from a suggested group before creating the need, and the panel says plainly that matches can be wrong. I also chose transparent keyword matching over an AI model, so a PM can always see *why* two items were grouped.

**What I gave up:** speed on large data sets, and smarter grouping of synonyms ("colours" vs. "palette"). That's on the roadmap if testers need it.

![Grouping suggestions, with the option to remove items that don't belong](docs/img/suggestions.png)

## 5. The result

**What exists today**
- A working, free tool with two sample projects, tested in an automated browser run on desktop and phone, light and dark mode ([validation](docs/validation.md)).
- On the samples, the checker catches the deliberately vague requirements (*"The system should make exporting trend data fast and easy"*) and passes measurable ones. The loud-customer warning fires on a request that came 3 of 3 times from one account.

**What I learned**
- **Same words, different meanings.** The "shift" mix-up made the case for keeping a human in the loop more convincingly than any argument.
- **Volume isn't breadth.** Counting distinct customers instead of mentions changes the ranking, and that's often the conversation a PM needs to have with sales.
- **A requirement checker checks form, not truth.** It can confirm a requirement is measurable, not that it's the *right* requirement. Only customer evidence does that.

**What's not proven yet (honestly)**
- **No user interviews yet.** The pain points are [hypotheses](docs/hypotheses.md), partly supported by secondary research. Next step: 3–5 conversations with PMs, application engineers and R&D leads in manufacturing.
- **No outside testers yet.** Results will go in [feedback.md](docs/feedback.md).

**What's next**
- **Discovery:** validate the five hypotheses.
- **v1.1:** changes from testers.
- **v2:** synonym-aware grouping, requirement revision history, links from requirements to test cases.

## Part of a set

| Project | Question it answers |
|---|---|
| **VoiceTrace** | What do customers need, and what exactly should we build? |
| [PriorityPilot](https://github.com/Mathangi-Muralidharan/priority-pilot) | Which of those should we build first, and why? |
| [BetSizer](https://github.com/Mathangi-Muralidharan/bet_sizer) | Is the investment worth it, and what must be true for it to pay off? |

---

<details>
<summary><strong>Run it yourself</strong></summary>

No install needed: download the repo and open `index.html` in a browser. Projects are saved in your browser; use Export to keep a copy.

</details>

**Note on sources:** This project uses no proprietary information from any employer. Sample companies, customers and quotes are fictional.

Built by **Mathangi Muralidharan** as a product management portfolio project.
