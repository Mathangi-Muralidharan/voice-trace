/* Sample projects. Both companies, customers and quotes are fictional, written to show typical feedback patterns. */
(function (root) {
  "use strict";
  let n = 0;
  const F = (customer, segment, source, severity, text, needId = null) => ({ id: "f" + (++n), customer, segment, source, severity, text, needId });

  const INDUSTRIAL = {
    id: "industrial",
    name: "Gridline Controls: operator console for gas-turbine plants",
    tag: "Fictional sample · industrial B2B",
    summary: "A fictional controls company is planning the next release of its plant operator console (the HMI screen operators use to run gas turbines). Feedback comes from site visits, service tickets, a user-group meeting and sales calls.",
    segments: ["Plant operators", "Maintenance engineers", "Plant managers", "OEM integrators"],
    needs: [
      { id: "n1", title: "Cut alarm floods during trips", statement: "As a plant operator, I need to see the few alarms that matter during a turbine trip, so that I can act before the situation escalates." },
      { id: "n2", title: "Get trend data out without IT help", statement: "As a maintenance engineer, I need to export sensor trends myself, so that I can investigate failures without waiting days for IT." },
      { id: "n3", title: "Safe remote access for engineers", statement: "As a maintenance engineer, I need secure remote access to diagnostics, so that I can troubleshoot without driving to site at night." },
    ],
    feedback: [
      F("Riverbend Power", "Plant operators", "Site visit", 3, "During the last trip we got over 300 alarms in ten minutes. Nobody could tell which one actually mattered.", "n1"),
      F("Northgate Energy", "Plant operators", "Service ticket", 3, "Alarm flood after a trip again. Operators acknowledged everything just to clear the screen and missed the low lube oil alarm.", "n1"),
      F("Summit Utilities", "Plant managers", "User group", 3, "Our incident review blamed alarm overload. We need alarm priorities that actually mean something.", "n1"),
      F("Eastfield Cogeneration", "Plant operators", "Site visit", 2, "Nuisance alarms that chatter on and off all shift. Operators tune them out.", "n1"),
      F("Riverbend Power", "Maintenance engineers", "Service ticket", 2, "To pull a week of vibration trends I have to file an IT ticket and wait three days.", "n2"),
      F("Delta OEM Systems", "OEM integrators", "Sales call", 2, "Customers keep asking us how to export historian trends to Excel. There's no simple way.", "n2"),
      F("Summit Utilities", "Maintenance engineers", "User group", 2, "Exporting trend data takes too many steps and the CSV loses the timestamps.", "n2"),
      F("Northgate Energy", "Maintenance engineers", "Site visit", 3, "I drove two hours at 2 a.m. to read a diagnostic screen. Remote access would have taken five minutes.", "n3"),
      F("Eastfield Cogeneration", "Plant managers", "Sales call", 2, "We want remote diagnostics, but our security team will only approve it with multi-factor login and an audit trail.", "n3"),
      // Unassigned, to show suggestions
      F("Coastal Peakers", "Plant managers", "Sales call", 1, "Can the console use our corporate colour scheme instead of the default grey?"),
      F("Coastal Peakers", "Plant managers", "Email", 1, "Following up again on the custom colour scheme for our console screens."),
      F("Coastal Peakers", "Plant managers", "User group", 1, "Our executives really want the screens in our brand colours before the plant tour."),
      F("Coastal Peakers", "Plant operators", "Site visit", 1, "Asked again about changing the screen colours to the corporate palette."),
      F("Riverbend Power", "Plant operators", "Site visit", 3, "New operators take months before they can run a start-up alone. Our experienced people retire next year."),
      F("Summit Utilities", "Plant managers", "User group", 3, "We're losing senior operators. Training new ones on the console takes too long and there's no practice mode."),
      F("Delta OEM Systems", "OEM integrators", "Sales call", 2, "A simulator or training mode on the console would help our customers onboard new operators."),
      F("Eastfield Cogeneration", "Plant operators", "Site visit", 2, "Shift handover is on paper. Notes about what happened overnight get lost between shifts."),
      F("Northgate Energy", "Plant operators", "Service ticket", 2, "The night shift wrote the issue in the paper handover log and the day shift never saw it."),
      F("Riverbend Power", "Plant managers", "User group", 2, "We'd like shift handover notes inside the console, tied to the alarms and events they describe."),
      F("Summit Utilities", "Maintenance engineers", "Service ticket", 3, "Every firmware update means taking the unit offline for a full shift. That's lost generation."),
      F("Delta OEM Systems", "OEM integrators", "Sales call", 2, "Customers delay security patches because the update needs a unit outage."),
      F("Northgate Energy", "Maintenance engineers", "User group", 2, "Applying updates without an outage would let us stay current on cybersecurity patches."),
      F("Eastfield Cogeneration", "Plant operators", "Site visit", 2, "During start-up I can't see which step of the sequence we're on or what it's waiting for."),
      F("Riverbend Power", "Plant operators", "Service ticket", 3, "The start-up sequence stalled and the screen gave no reason. It took 40 minutes to find the blocking permissive."),
      F("Delta OEM Systems", "Plant operators", "Sales call", 2, "Operators want a start-up sequence view that shows the current step and what's holding it."),
      F("Summit Utilities", "Plant operators", "Site visit", 2, "Alarm screens should group related alarms so a single fault doesn't show up twenty times."),
    ],
    requirements: [
      { id: "r1", needId: "n1", priority: "Must", text: "During a unit trip, the console shall display no more than 10 high-priority alarms in the first 10 minutes, with related alarms grouped under their root cause.", acceptance: "Given a recorded trip event from a pilot plant, when it is replayed on the console, then at most 10 high-priority alarms are shown in the first 10 minutes and each grouped alarm links to its root cause." },
      { id: "r2", needId: "n2", priority: "Should", text: "The system should make exporting trend data fast and easy.", acceptance: "" },
      { id: "r3", needId: "n3", priority: "Must", text: "Every remote diagnostic session shall require multi-factor authentication and record the user, start time and end time in the audit log within 1 minute.", acceptance: "Given an engineer outside the plant network, when they open a remote session, then they are asked for a second factor and the session start, end and user appear in the audit log within 1 minute." },
    ],
  };

  n = 100;
  const SOFTWARE = {
    id: "software",
    name: "Ledgerly: budgeting app for freelancers",
    tag: "Fictional sample · consumer software",
    summary: "A fictional budgeting and invoicing app for freelancers is choosing what to build next. Feedback comes from app-store reviews, support tickets, a customer survey and churn interviews.",
    segments: ["Freelancers", "Small agencies", "Accountants"],
    needs: [
      { id: "n1", title: "Bank sync that doesn't break", statement: "As a freelancer, I need my bank transactions to sync reliably, so that my budget is accurate without manual fixes." },
      { id: "n2", title: "Know what to set aside for taxes", statement: "As a freelancer, I need an estimate of quarterly taxes, so that I'm not surprised by a big bill." },
    ],
    feedback: [
      F("Priya S.", "Freelancers", "App review", 3, "Bank sync disconnects every week and I have to log in again. Missing transactions ruin my budget.", "n1"),
      F("Marcus T.", "Freelancers", "Support ticket", 3, "My bank stopped syncing three days ago. Half my expenses are missing.", "n1"),
      F("Northlight Studio", "Small agencies", "Churn interview", 3, "We left because the bank connection kept failing and we couldn't trust the numbers.", "n1"),
      F("Dana K.", "Freelancers", "Survey", 2, "Duplicate transactions appear after every sync and I have to delete them by hand.", "n1"),
      F("Ama O.", "Freelancers", "Survey", 3, "I never know how much to set aside for quarterly taxes. Last year the bill was a shock.", "n2"),
      F("Leo R.", "Freelancers", "App review", 2, "Would love an estimate of quarterly taxes based on what I've earned so far.", "n2"),
      F("Brightside CPA", "Accountants", "Support ticket", 2, "Clients come to us with no idea what they owe. A tax set-aside estimate in the app would help.", "n2"),
      // Unassigned
      F("Sam W.", "Freelancers", "App review", 1, "Please add dark mode!"),
      F("Sam W.", "Freelancers", "Support ticket", 1, "Any update on dark mode? Still waiting."),
      F("Sam W.", "Freelancers", "Survey", 1, "Dark mode please, my eyes hurt at night."),
      F("Northlight Studio", "Small agencies", "Churn interview", 2, "Clients pay late and the app doesn't send invoice reminders. We chased everything by email."),
      F("Ama O.", "Freelancers", "Support ticket", 2, "Can invoices send an automatic reminder when they're overdue?"),
      F("Pixel & Pine", "Small agencies", "Survey", 3, "Late payments are our biggest cash-flow problem. Automatic overdue invoice reminders would save hours."),
      F("Brightside CPA", "Accountants", "Survey", 3, "Exporting to our accounting software is painful. The export is missing categories and receipt links."),
      F("Ledger & Co Accountants", "Accountants", "Support ticket", 2, "We need a clean export for the accountant at year end with categories intact."),
      F("Dana K.", "Freelancers", "App review", 2, "Taking photos of receipts and matching them to expenses is clunky. Receipt capture fails half the time."),
      F("Marcus T.", "Freelancers", "Survey", 2, "Receipt photos don't attach to the right expense, so I keep a shoebox of paper receipts."),
      F("Pixel & Pine", "Small agencies", "Support ticket", 2, "We bill clients in euros and dollars. Multi-currency invoices aren't supported."),
      F("Leo R.", "Freelancers", "App review", 2, "I work with clients abroad and need invoices in their currency."),
    ],
    requirements: [
      { id: "r1", needId: "n1", priority: "Must", text: "The app shall reconnect an expired bank connection without data loss and shall flag any transaction gap longer than 24 hours.", acceptance: "Given a bank connection that expires, when the user re-authenticates, then no transactions from the gap are missing and a banner shows any gap over 24 hours." },
      { id: "r2", needId: "n2", priority: "Should", text: "The app should show a user-friendly tax estimate.", acceptance: "Shows estimate" },
    ],
  };

  const BLANK = {
    id: "blank", name: "Untitled project", tag: "Your project",
    summary: "What product is this feedback about, and what decision are you trying to make?",
    segments: ["Segment A", "Segment B"], needs: [], feedback: [], requirements: [],
  };

  const api = { INDUSTRIAL, SOFTWARE, BLANK, ALL: [INDUSTRIAL, SOFTWARE] };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.VTSamples = api;
})(typeof window !== "undefined" ? window : globalThis);
