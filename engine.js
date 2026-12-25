/* VoiceTrace engine: pure functions, no DOM. Browser: window.VTEngine. Node: module.exports. */
(function (root) {
  "use strict";

  /* ---------- Text processing for suggestions ---------- */
  const STOP = new Set(("a an the and or but if then so to of in on at for with from by as is are was were be been being it its this that these those " +
    "i we you they he she our your their my me us them have has had do does did can could would should will just not no very really " +
    "when what which who how all any some more most other into out up down over about than too also only get got make made need needs " +
    "want wants like there here one two every each still even much many lot lots because while after before during").split(" "));

  function stem(w) {
    if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
    if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2);
    if (w.length > 4 && w.endsWith("es")) return w.slice(0, -2);
    if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
    return w;
  }
  function tokens(text) {
    return String(text || "").toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/[\s-]+/)
      .filter((w) => w.length > 2 && !STOP.has(w) && !/^\d+$/.test(w)).map(stem);
  }

  /* TF-IDF vectors over a set of documents. */
  function vectorize(docs) {
    const toks = docs.map(tokens);
    const df = new Map();
    toks.forEach((t) => new Set(t).forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
    const N = docs.length || 1;
    return toks.map((t) => {
      const tf = new Map();
      t.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1));
      const v = new Map();
      tf.forEach((c, w) => v.set(w, c * Math.log(1 + N / df.get(w))));
      return v;
    });
  }
  function cosine(a, b) {
    let dot = 0, na = 0, nb = 0;
    a.forEach((x, w) => { na += x * x; if (b.has(w)) dot += x * b.get(w); });
    b.forEach((x) => { nb += x * x; });
    return na && nb ? dot / Math.sqrt(na * nb) : 0;
  }

  /* For each unassigned item, suggest the closest existing need (if similar enough). */
  function suggestAssignments(project, threshold = 0.18) {
    const needs = project.needs;
    if (!needs.length) return [];
    const needDocs = needs.map((n) => [n.title, n.statement, ...project.feedback.filter((f) => f.needId === n.id).map((f) => f.text)].join(" "));
    const items = project.feedback.filter((f) => !f.needId);
    const vecs = vectorize([...needDocs, ...items.map((f) => f.text)]);
    const nv = vecs.slice(0, needs.length), iv = vecs.slice(needs.length);
    const out = [];
    items.forEach((f, i) => {
      let best = -1, bestScore = 0;
      nv.forEach((v, j) => { const s = cosine(iv[i], v); if (s > bestScore) { bestScore = s; best = j; } });
      if (best >= 0 && bestScore >= threshold) out.push({ feedbackId: f.id, needId: needs[best].id, score: bestScore });
    });
    return out.sort((a, b) => b.score - a.score);
  }

  /* Group unassigned items into candidate new needs (greedy clustering), named by shared keywords. */
  function suggestNewNeeds(project, threshold = 0.12, minSize = 2) {
    const items = project.feedback.filter((f) => !f.needId);
    if (items.length < minSize) return [];
    const vecs = vectorize(items.map((f) => f.text));
    const used = new Set(), clusters = [];
    items.forEach((f, i) => {
      if (used.has(i)) return;
      const members = [i];
      items.forEach((g, j) => { if (j !== i && !used.has(j) && cosine(vecs[i], vecs[j]) >= threshold) members.push(j); });
      if (members.length >= minSize) {
        members.forEach((m) => used.add(m));
        const weight = new Map();
        members.forEach((m) => vecs[m].forEach((x, w) => weight.set(w, (weight.get(w) || 0) + x)));
        const words = [...weight.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([w]) => w);
        clusters.push({ keywords: words, feedbackIds: members.map((m) => items[m].id) });
      }
    });
    return clusters.sort((a, b) => b.feedbackIds.length - a.feedbackIds.length);
  }

  /* ---------- Need ranking ---------- */
  function needStats(project, need) {
    const items = project.feedback.filter((f) => f.needId === need.id);
    const customers = new Map();
    items.forEach((f) => customers.set(f.customer || "Unknown", (customers.get(f.customer || "Unknown") || 0) + 1));
    const segments = new Set(items.map((f) => f.segment).filter(Boolean));
    const severity = items.length ? items.reduce((s, f) => s + (Number(f.severity) || 2), 0) / items.length : 0;
    const reach = customers.size;
    const breadth = segments.size ? 1 + 0.5 * (segments.size - 1) : 0;
    const score = reach * severity * breadth;
    let top = null, topCount = 0;
    customers.forEach((c, k) => { if (c > topCount) { topCount = c; top = k; } });
    const concentration = items.length ? topCount / items.length : 0;
    const loud = items.length >= 3 && concentration >= 0.5;
    return { id: need.id, mentions: items.length, reach, segments: [...segments], severity, breadth, score, topCustomer: top, topCount, concentration, loud, items };
  }
  function rankNeeds(project) {
    return project.needs.map((n) => ({ need: n, ...needStats(project, n) })).sort((a, b) => b.score - a.score || b.mentions - a.mentions);
  }

  /* ---------- Requirement testability check ---------- */
  const VAGUE = ["fast", "faster", "quick", "quickly", "easy", "easily", "user-friendly", "user friendly", "intuitive", "simple", "simply", "robust",
    "flexible", "efficient", "efficiently", "seamless", "seamlessly", "adequate", "appropriate", "as needed", "as required", "as appropriate",
    "etc", "and/or", "minimal", "minimize", "maximize", "optimal", "optimize", "state-of-the-art", "reliable", "sufficient", "approximately",
    "some", "several", "many", "few", "best", "better", "improved", "modern", "smooth", "clean", "nice", "good", "normal", "typical", "support"];
  const WEAK = ["should", "may", "might", "could", "will try", "can"];
  const UNIT = /\b\d+(\.\d+)?\s*(%|percent|ms|milliseconds?|s|sec|seconds?|min|minutes?|hours?|hrs?|days?|weeks?|clicks?|taps?|steps?|items?|users?|alarms?|mb|gb|kb|px|°|degrees?|times?|x)\b|\b\d+(\.\d+)?\b/i;

  function lintRequirement(req, project) {
    const text = String(req.text || "").trim();
    const lower = " " + text.toLowerCase().replace(/[.,;:()]/g, " ") + " ";
    const issues = [];
    if (!text) { issues.push({ level: "error", rule: "empty", msg: "Write the requirement." }); return { issues, testable: false }; }
    if (!/\b(shall|must)\b/i.test(text)) {
      const weak = WEAK.find((w) => lower.includes(" " + w + " "));
      issues.push({ level: "warn", rule: "modal", msg: weak ? `"${weak}" is optional language. Use "shall" or "must" for a binding requirement.` : `State it as a binding requirement with "shall" or "must".` });
    }
    const vague = VAGUE.filter((w) => lower.includes(" " + w + " "));
    if (vague.length) issues.push({ level: "error", rule: "vague", msg: `Vague term${vague.length > 1 ? "s" : ""} that can't be tested: ${vague.map((v) => `"${v}"`).join(", ")}. Replace with a measurable threshold.` });
    if (!UNIT.test(text)) issues.push({ level: "warn", rule: "measure", msg: "No measurable value. Add a number, limit or unit so a tester knows when it passes." });
    const modals = (text.match(/\b(shall|must)\b/gi) || []).length;
    if (modals > 1) issues.push({ level: "warn", rule: "compound", msg: "Contains more than one requirement. Split it so each can pass or fail on its own." });
    if (!String(req.acceptance || "").trim()) issues.push({ level: "error", rule: "acceptance", msg: "Add acceptance criteria (for example Given / When / Then)." });
    if (!req.needId || !project.needs.some((n) => n.id === req.needId)) issues.push({ level: "error", rule: "trace", msg: "Not linked to a customer need: no evidence behind it." });
    else if (!project.feedback.some((f) => f.needId === req.needId)) issues.push({ level: "warn", rule: "evidence", msg: "Its need has no customer feedback attached yet." });
    const errors = issues.filter((i) => i.level === "error").length, warns = issues.filter((i) => i.level === "warn").length;
    return { issues, testable: errors === 0 && warns <= 1 };
  }

  /* ---------- Coverage ---------- */
  function coverage(project) {
    const fb = project.feedback.length;
    const assigned = project.feedback.filter((f) => f.needId).length;
    const needsWithReq = project.needs.filter((n) => project.requirements.some((r) => r.needId === n.id)).length;
    const lints = project.requirements.map((r) => lintRequirement(r, project));
    const testable = lints.filter((l) => l.testable).length;
    const orphans = project.requirements.filter((r) => !project.needs.some((n) => n.id === r.needId)).length;
    return { feedback: fb, assigned, assignedPct: fb ? assigned / fb : 0, needs: project.needs.length, needsWithReq,
      requirements: project.requirements.length, testable, orphans };
  }

  /* ---------- CSV ---------- */
  function parseCSV(text) {
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
      else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter((r) => r.some((c) => c.trim()));
  }
  const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

  /* Export ranked needs in PriorityPilot's CSV import format (title, problem, requestedBy, status, notes, ...). */
  function toPriorityPilotCSV(project) {
    const head = ["title", "problem", "requestedBy", "status", "reach", "impact", "confidence", "effort", "iceImpact", "iceConfidence", "iceEase", "moscow", "notes"];
    const rows = rankNeeds(project).map((s) => {
      const impact = s.severity >= 2.5 ? 2 : s.severity >= 1.75 ? 1 : 0.5;
      const conf = s.reach >= 4 ? 1 : s.reach >= 2 ? 0.8 : 0.5;
      const reqs = project.requirements.filter((r) => r.needId === s.id).length;
      return [s.need.title, s.need.statement, "Customer", "Prioritize", s.reach, impact, conf, 1, Math.round(s.severity * 3), Math.round(conf * 10), 5, "Should",
        `From VoiceTrace: ${s.mentions} mentions from ${s.reach} customers across ${s.segments.length} segment(s); ${reqs} requirement(s). Effort is a placeholder.`].map(csvCell).join(",");
    });
    return [head.join(","), ...rows].join("\n");
  }

  const api = { tokens, vectorize, cosine, suggestAssignments, suggestNewNeeds, needStats, rankNeeds, lintRequirement, coverage, parseCSV, csvCell, toPriorityPilotCSV, VAGUE };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.VTEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
