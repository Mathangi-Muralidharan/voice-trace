/* VoiceTrace UI. Plain JavaScript, no build step. Depends on engine.js (VTEngine) and samples.js (VTSamples). */
(() => {
  "use strict";
  const E = window.VTEngine, S = window.VTSamples;
  const KEY = "voicetrace.v1";
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const SEV = { 1: "Nice to have", 2: "Painful", 3: "Blocking" };

  /* ---------- State ---------- */
  let store = load(), P = store.projects[store.current];
  let filter = "all", query = "", lastSuggest = null;

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const s = JSON.parse(raw); if (s && s.projects && s.projects[s.current]) return s; }
    } catch (_) { /* storage unavailable */ }
    const projects = {}; S.ALL.forEach((p) => { projects[p.id] = clone(p); });
    return { current: "industrial", projects, tab: "feedback" };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (_) { /* ignore */ } }
  const needById = (id) => P.needs.find((n) => n.id === id);

  /* ---------- Project-level render ---------- */
  function renderProject() {
    $("#projectPicker").innerHTML = Object.values(store.projects).map((p) => `<option value="${esc(p.id)}" ${p.id === P.id ? "selected" : ""}>${esc(p.name)}</option>`).join("") + `<option value="__new">+ New blank project</option>`;
    $("#projectTag").textContent = P.tag;
    $("#projectName").value = P.name;
    $("#projectSummary").value = P.summary;
    $("#fSegment").innerHTML = P.segments.map((s) => `<option>${esc(s)}</option>`).join("");
    lastSuggest = null; $("#suggestions").hidden = true;
    setTab(store.tab || "feedback");
    renderAll();
  }

  function renderAll() { renderKpis(); renderFeedback(); renderNeeds(); renderReqs(); renderTrace(); renderSpec(); save(); }

  function renderKpis() {
    const c = E.coverage(P);
    const customers = new Set(P.feedback.map((f) => f.customer)).size;
    const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
    $("#kpis").innerHTML = `
      <div class="kpi ${c.assignedPct < 0.8 ? "warn" : ""}"><div class="label">Feedback grouped</div><div class="value">${c.assigned}/${c.feedback}</div><div class="sub">from ${customers} customers</div><div class="bar"><i style="width:${pct(c.assigned, c.feedback)}%"></i></div></div>
      <div class="kpi"><div class="label">Needs</div><div class="value">${c.needs}</div><div class="sub">${E.rankNeeds(P).filter((s) => s.loud).length} driven mostly by one customer</div></div>
      <div class="kpi ${c.needsWithReq < c.needs ? "warn" : ""}"><div class="label">Needs with requirements</div><div class="value">${c.needsWithReq}/${c.needs}</div><div class="sub">${c.needs - c.needsWithReq} still to specify</div><div class="bar"><i style="width:${pct(c.needsWithReq, c.needs)}%"></i></div></div>
      <div class="kpi ${c.testable < c.requirements ? "warn" : ""}"><div class="label">Testable requirements</div><div class="value">${c.testable}/${c.requirements}</div><div class="sub">${c.orphans} with no customer evidence</div><div class="bar"><i style="width:${pct(c.testable, c.requirements)}%"></i></div></div>`;
  }

  /* ---------- 1. Feedback ---------- */
  function needOptions(sel) {
    return `<option value="">— Unassigned —</option>` + E.rankNeeds(P).map((s) => `<option value="${esc(s.id)}" ${s.id === sel ? "selected" : ""}>${esc(s.need.title)}</option>`).join("");
  }
  function renderFeedback() {
    const q = query.toLowerCase();
    const rows = P.feedback.filter((f) => (filter === "all" || !f.needId) && (!q || [f.text, f.customer, f.segment, f.source].join(" ").toLowerCase().includes(q)));
    $("#fbEmpty").hidden = rows.length > 0;
    $("#fbBody").innerHTML = rows.map((f) => `
      <tr data-id="${esc(f.id)}" class="${f.needId ? "" : "unassigned"}">
        <td class="q">${esc(f.text)}</td>
        <td><div class="who">${esc(f.customer)}</div><div class="meta">${esc(f.segment)} · ${esc(f.source)}</div></td>
        <td><select data-f="severity" aria-label="Severity">${[1, 2, 3].map((v) => `<option value="${v}" ${+f.severity === v ? "selected" : ""}>${v} · ${SEV[v]}</option>`).join("")}</select></td>
        <td><select data-f="needId" aria-label="Need">${needOptions(f.needId)}</select></td>
        <td><button class="icon-btn" data-del aria-label="Delete feedback">✕</button></td>
      </tr>`).join("");
  }

  function renderSuggestions() {
    const box = $("#suggestions");
    const { assign, clusters } = lastSuggest;
    const fb = (id) => P.feedback.find((f) => f.id === id);
    const liveAssign = assign.filter((a) => fb(a.feedbackId) && !fb(a.feedbackId).needId && needById(a.needId));
    const removed = lastSuggest.removed || (lastSuggest.removed = new Set());
    const liveClusters = clusters.map((c, ci) => ({ ...c, ci, feedbackIds: c.feedbackIds.filter((id) => fb(id) && !fb(id).needId && !removed.has(ci + ":" + id)) })).filter((c) => c.feedbackIds.length >= 2);
    if (!liveAssign.length && !liveClusters.length) {
      box.innerHTML = `<div class="sg-head"><h3>No more suggestions</h3><button class="btn small ghost" data-close>Close</button></div><p class="hint" style="margin:0">Remaining unassigned items don't clearly match an existing need or each other. Assign them by hand, or create a new need.</p>`;
      return;
    }
    box.innerHTML = `
      <div class="sg-head"><h3>Suggestions: you decide</h3><button class="btn small ghost" data-close>Close</button></div>
      <p class="hint" style="margin:0">Based on shared keywords, not AI, so they can be wrong (a "shift" can be a work shift or a full-shift outage). Remove items that don't belong, then accept what's right.</p>
      ${liveAssign.length ? `<div><h3 style="margin-bottom:4px">Fits an existing need (${liveAssign.length})</h3>${liveAssign.map((a) => {
        const f = fb(a.feedbackId);
        return `<div class="sg-row"><div><div class="sg-quote">"${esc(f.text)}"</div><div class="sg-meta">${esc(f.customer)} → <strong>${esc(needById(a.needId).title)}</strong></div></div>
          <div class="panel-actions"><button class="btn small primary" data-accept="${esc(a.feedbackId)}" data-need="${esc(a.needId)}">Accept</button><button class="btn small ghost" data-skip="${esc(a.feedbackId)}">Skip</button></div></div>`;
      }).join("")}</div>` : ""}
      ${liveClusters.length ? `<div><h3 style="margin-bottom:6px">Possible new needs (${liveClusters.length})</h3><div style="display:grid;gap:8px">${liveClusters.map((c, i) => {
        const custs = new Set(c.feedbackIds.map((id) => fb(id).customer));
        return `<div class="sg-cluster"><div class="sg-head"><div>${c.keywords.map((k) => `<span class="kw">${esc(k)}</span>`).join("")} <span class="sg-meta">${c.feedbackIds.length} items · ${custs.size} customer${custs.size > 1 ? "s" : ""}</span></div>
          <button class="btn small primary" data-cluster="${i}">Create need</button></div>
          <ul>${c.feedbackIds.map((id) => `<li>"${esc(fb(id).text)}" <span class="sg-meta">— ${esc(fb(id).customer)}</span> <button class="link-btn" data-unclust="${c.ci}:${esc(id)}" title="This item doesn't belong here">remove</button></li>`).join("")}</ul></div>`;
      }).join("")}</div></div>` : ""}`;
    lastSuggest.liveClusters = liveClusters;
  }

  /* ---------- 2. Needs ---------- */
  function renderNeeds() {
    const ranked = E.rankNeeds(P);
    if (!ranked.length) { $("#needList").innerHTML = `<p class="empty">No needs yet. Group feedback on the Feedback tab, or add a need.</p>`; return; }
    $("#needList").innerHTML = ranked.map((s, i) => {
      const reqs = P.requirements.filter((r) => r.needId === s.id).length;
      const flag = s.loud
        ? `<div class="flag loud">⚠ <span><strong>${s.topCount} of ${s.mentions}</strong> mentions come from <strong>${esc(s.topCustomer)}</strong>. Loud, but not broad: validate with other customers before committing.</span></div>`
        : s.reach === 1 && s.mentions ? `<div class="flag single">Only one customer so far. Check whether others share it.</div>` : "";
      return `<div class="need" data-id="${esc(s.id)}">
        <div class="need-top">
          <div class="rank">${i + 1}</div>
          <div><input class="title" data-nf="title" value="${esc(s.need.title)}" aria-label="Need title"><textarea class="stmt" rows="2" data-nf="statement" aria-label="Need statement" placeholder="As a [who], I need [what], so that [why].">${esc(s.need.statement)}</textarea></div>
          <div class="score-box"><div class="lbl">Score</div><div class="score">${s.score.toFixed(1)}</div></div>
        </div>
        <div class="stats"><span><b>${s.reach}</b> customer${s.reach === 1 ? "" : "s"}</span><span><b>${s.mentions}</b> mention${s.mentions === 1 ? "" : "s"}</span><span>severity <b>${s.severity ? s.severity.toFixed(1) : "–"}</b></span><span><b>${reqs}</b> requirement${reqs === 1 ? "" : "s"}</span><span>${s.segments.map((g) => `<span class="chip">${esc(g)}</span>`).join("") || "no segments yet"}</span></div>
        ${flag}
        ${s.items.length ? `<details class="quotes"><summary>Show ${s.items.length} quote${s.items.length === 1 ? "" : "s"}</summary><ul>${s.items.map((f) => `<li>"${esc(f.text)}" <span>— ${esc(f.customer)}, ${esc(f.segment)} · ${esc(f.source)} · severity ${f.severity}</span></li>`).join("")}</ul></details>` : ""}
        <div class="need-actions"><button class="btn small" data-addreq="${esc(s.id)}">+ Requirement</button><button class="btn small ghost" data-delneed="${esc(s.id)}">Delete need</button></div>
      </div>`;
    }).join("");
  }

  /* ---------- 3. Requirements ---------- */
  function reqLabel(r) { return "R" + (P.requirements.indexOf(r) + 1); }
  function lintBox(r) {
    const l = E.lintRequirement(r, P);
    return `<div class="lint ${l.testable ? "ok" : "bad"}"><div class="verdict">${l.testable ? "✓ Testable" : "✗ Needs work"}</div>${l.issues.length ? `<ul>${l.issues.map((i) => `<li class="${i.level}">${esc(i.msg)}</li>`).join("")}</ul>` : `<span>Binding, measurable, single, with acceptance criteria and evidence.</span>`}</div>`;
  }
  function reqHtml(r) {
    return `<div class="req" data-id="${esc(r.id)}">
      <div class="req-fields">
        <div class="req-row"><span class="req-id">${reqLabel(r)}</span>
          <select data-rf="priority" aria-label="Priority">${["Must", "Should", "Could"].map((p) => `<option ${r.priority === p ? "selected" : ""}>${p}</option>`).join("")}</select>
          <span>for</span><select data-rf="needId" aria-label="Linked need">${needOptions(r.needId).replace("— Unassigned —", "— No need linked —")}</select>
          <button class="icon-btn" data-delreq aria-label="Delete requirement">✕</button></div>
        <textarea rows="2" data-rf="text" placeholder="The system shall …" aria-label="Requirement">${esc(r.text)}</textarea>
        <textarea rows="2" data-rf="acceptance" placeholder="Given … when … then …" aria-label="Acceptance criteria">${esc(r.acceptance)}</textarea>
      </div>
      <div class="lint-slot">${lintBox(r)}</div>
    </div>`;
  }
  function renderReqs() {
    const ranked = E.rankNeeds(P);
    const orphans = P.requirements.filter((r) => !needById(r.needId));
    $("#reqList").innerHTML = ranked.map((s, i) => {
      const reqs = P.requirements.filter((r) => r.needId === s.id);
      return `<div class="req-group"><div class="rg-head"><div><h3>${i + 1}. ${esc(s.need.title)}</h3><div class="sub">${s.reach} customers · ${s.mentions} mentions · score ${s.score.toFixed(1)}</div></div><button class="btn small" data-addreq="${esc(s.id)}">+ Requirement</button></div>
        ${reqs.map(reqHtml).join("") || `<p class="hint" style="margin:0">No requirements yet.</p>`}</div>`;
    }).join("") + (orphans.length ? `<div class="req-group unlinked"><div class="rg-head"><div><h3>Not linked to any need</h3><div class="sub">Requirements with no customer evidence behind them</div></div></div>${orphans.map(reqHtml).join("")}</div>` : "")
      || `<p class="empty">Create needs first, then write requirements for them.</p>`;
  }

  /* ---------- 4. Traceability ---------- */
  function renderTrace() {
    const c = E.coverage(P), ranked = E.rankNeeds(P);
    const customers = new Set(P.feedback.map((f) => f.customer)).size;
    $("#flow").innerHTML = `
      <div class="step"><div class="l">Feedback</div><div class="n">${c.feedback}</div><div class="s">${customers} customers · ${c.feedback - c.assigned} not yet grouped</div></div>
      <div class="step"><div class="l">Needs</div><div class="n">${c.needs}</div><div class="s">${c.needs - c.needsWithReq} without requirements</div></div>
      <div class="step"><div class="l">Requirements</div><div class="n">${c.requirements}</div><div class="s">${c.testable} testable · ${c.orphans} untraced</div></div>`;
    const rows = ranked.map((s, i) => {
      const reqs = P.requirements.filter((r) => r.needId === s.id);
      const lints = reqs.map((r) => E.lintRequirement(r, P));
      const testable = lints.filter((l) => l.testable).length;
      const st = !reqs.length ? `<span class="st bad">No requirement</span>` : testable < reqs.length ? `<span class="st warn">${reqs.length - testable} not testable</span>` : `<span class="st ok">Covered</span>`;
      return `<tr><td>${i + 1}</td><td><strong>${esc(s.need.title)}</strong>${s.loud ? ` <span class="st warn">one loud customer</span>` : ""}</td><td class="num">${s.reach}</td><td class="num">${s.mentions}</td>
        <td>${reqs.map((r, k) => `<span class="rid" title="${esc(r.text)}">${reqLabel(r)}${lints[k].testable ? "" : "*"}</span>`).join("") || "–"}</td><td>${st}</td></tr>`;
    }).join("");
    const orphanRows = P.requirements.filter((r) => !needById(r.needId)).map((r) => `<tr><td>–</td><td><em>No need</em></td><td class="num">0</td><td class="num">0</td><td><span class="rid">${reqLabel(r)}</span></td><td><span class="st bad">No evidence</span></td></tr>`).join("");
    $("#traceTable").innerHTML = `<thead><tr><th>#</th><th>Need</th><th class="num">Customers</th><th class="num">Mentions</th><th>Requirements</th><th>Status</th></tr></thead><tbody>${rows}${orphanRows}</tbody>`;
  }

  /* ---------- 5. Spec ---------- */
  function specModel() {
    const ranked = E.rankNeeds(P), c = E.coverage(P);
    const customers = new Set(P.feedback.map((f) => f.customer));
    const sources = [...new Set(P.feedback.map((f) => f.source))];
    return { ranked, c, customers, sources };
  }
  function renderSpec() {
    const { ranked, c, customers, sources } = specModel();
    const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    const issues = [];
    ranked.filter((s) => !P.requirements.some((r) => r.needId === s.id)).forEach((s) => issues.push(`No requirement yet for "${s.need.title}".`));
    P.requirements.forEach((r) => { if (!E.lintRequirement(r, P).testable) issues.push(`${reqLabel(r)} isn't testable yet.`); });
    ranked.filter((s) => s.loud).forEach((s) => issues.push(`"${s.need.title}" is driven mostly by ${s.topCustomer} (${s.topCount} of ${s.mentions} mentions).`));
    if (c.feedback - c.assigned) issues.push(`${c.feedback - c.assigned} feedback item(s) not yet grouped into a need.`);
    $("#spec").innerHTML = `
      <h1>${esc(P.name)}</h1>
      <p class="meta">Requirements spec · ${today} · ${esc(P.tag)}</p>
      <p>${esc(P.summary)}</p>
      <h2>Evidence base</h2>
      <p>${c.feedback} pieces of feedback from ${customers.size} customers across ${P.segments.length} segments (${esc(P.segments.join(", "))}). Sources: ${esc(sources.join(", ") || "none")}.</p>
      <h2>Customer needs, ranked</h2>
      ${ranked.map((s, i) => `<h3>${i + 1}. ${esc(s.need.title)}</h3><p style="margin:0">${esc(s.need.statement)}</p>
        <p style="margin:2px 0;color:var(--muted);font-size:13px">${s.reach} customers · ${s.mentions} mentions · ${esc(s.segments.join(", ") || "no segment")} · avg severity ${s.severity ? s.severity.toFixed(1) : "–"} · score ${s.score.toFixed(1)}${s.loud ? ` · ⚠ mostly ${esc(s.topCustomer)}` : ""}</p>
        ${s.items.slice().sort((a, b) => b.severity - a.severity).slice(0, 2).map((f) => `<blockquote>"${esc(f.text)}" — ${esc(f.customer)}, ${esc(f.segment)}</blockquote>`).join("")}`).join("") || "<p>No needs yet.</p>"}
      <h2>Requirements</h2>
      ${P.requirements.map((r) => { const n = needById(r.needId), l = E.lintRequirement(r, P); const ev = n ? P.feedback.filter((f) => f.needId === n.id) : [];
        return `<div class="req-spec"><strong>${reqLabel(r)} (${esc(r.priority)})</strong> ${esc(r.text)}<div class="acc"><em>Acceptance:</em> ${esc(r.acceptance || "not defined")}</div><div class="acc"><em>Trace:</em> ${n ? `${esc(n.title)} · ${ev.length} quotes from ${new Set(ev.map((f) => f.customer)).size} customers` : "no linked need"} · ${l.testable ? "testable" : "<strong>not yet testable</strong>"}</div></div>`; }).join("") || "<p>No requirements yet.</p>"}
      <h2>Open issues</h2>
      ${issues.length ? `<ul>${issues.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "<p>None. Every need has testable requirements and every item is grouped.</p>"}
      <p class="note">Prepared with VoiceTrace. Need score = customers × average severity × segment breadth (1 + 0.5 per extra segment).</p>`;
  }
  function specMarkdown() {
    const { ranked, c, customers, sources } = specModel();
    const L = [`# ${P.name}`, "", `_Requirements spec · ${new Date().toISOString().slice(0, 10)} · ${P.tag}_`, "", P.summary, "", "## Evidence base", "",
      `${c.feedback} pieces of feedback from ${customers.size} customers across ${P.segments.length} segments. Sources: ${sources.join(", ")}.`, "", "## Customer needs, ranked", ""];
    ranked.forEach((s, i) => {
      L.push(`### ${i + 1}. ${s.need.title}`, "", s.need.statement, "", `${s.reach} customers · ${s.mentions} mentions · segments: ${s.segments.join(", ") || "–"} · score ${s.score.toFixed(1)}${s.loud ? ` · mostly ${s.topCustomer}` : ""}`, "");
      s.items.slice().sort((a, b) => b.severity - a.severity).slice(0, 2).forEach((f) => L.push(`> "${f.text}" — ${f.customer}, ${f.segment}`, ""));
    });
    L.push("## Requirements", "", "| ID | Priority | Requirement | Acceptance criteria | Need | Evidence | Testable |", "|---|---|---|---|---|---|---|");
    P.requirements.forEach((r) => {
      const n = needById(r.needId), ev = n ? P.feedback.filter((f) => f.needId === n.id).length : 0, t = E.lintRequirement(r, P).testable;
      const cell = (x) => String(x || "").replace(/\|/g, "\\|").replace(/\n/g, " ");
      L.push(`| ${reqLabel(r)} | ${r.priority} | ${cell(r.text)} | ${cell(r.acceptance) || "–"} | ${cell(n ? n.title : "none")} | ${ev} quotes | ${t ? "Yes" : "No"} |`);
    });
    L.push("", "_Prepared with VoiceTrace._");
    return L.join("\n");
  }

  /* ---------- Tabs ---------- */
  function setTab(t) {
    store.tab = t;
    document.querySelectorAll(".tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === t)));
    document.querySelectorAll(".tabpanel").forEach((p) => { p.hidden = p.dataset.panel !== t; });
    save();
  }
  document.querySelectorAll(".tabs button").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));

  /* ---------- Events: feedback ---------- */
  $("#fbBody").addEventListener("change", (e) => {
    const tr = e.target.closest("tr[data-id]"); if (!tr) return;
    const f = P.feedback.find((x) => x.id === tr.dataset.id), k = e.target.dataset.f;
    f[k] = k === "severity" ? +e.target.value : e.target.value || null;
    renderAll(); if (lastSuggest) renderSuggestions();
  });
  $("#fbBody").addEventListener("click", (e) => {
    if (!e.target.closest("[data-del]")) return;
    const id = e.target.closest("tr").dataset.id;
    P.feedback = P.feedback.filter((f) => f.id !== id); renderAll(); toast("Feedback deleted");
  });
  document.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => {
    filter = b.dataset.filter; document.querySelectorAll("[data-filter]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); renderFeedback();
  }));
  $("#search").addEventListener("input", (e) => { query = e.target.value; renderFeedback(); });
  $("#addFeedback").addEventListener("click", () => {
    const text = $("#fText").value.trim(); if (!text) { $("#fText").focus(); return; }
    P.feedback.unshift({ id: uid("f"), text, customer: $("#fCustomer").value.trim() || "Unknown", segment: $("#fSegment").value, source: $("#fSource").value.trim() || "Note", severity: +$("#fSeverity").value, needId: null });
    $("#fText").value = ""; renderAll(); toast("Feedback added");
  });
  $("#importCsv").addEventListener("change", async (e) => {
    const file = e.target.files[0]; e.target.value = ""; if (!file) return;
    const txt = await file.text();
    const rows = E.parseCSV(txt); let added = [];
    const head = rows[0] ? rows[0].map((h) => h.trim().toLowerCase()) : [];
    if (head.includes("text")) {
      added = rows.slice(1).map((r) => { const o = Object.fromEntries(head.map((h, i) => [h, (r[i] || "").trim()]));
        return { id: uid("f"), text: o.text, customer: o.customer || "Unknown", segment: o.segment || P.segments[0] || "", source: o.source || "Import", severity: [1, 2, 3].includes(+o.severity) ? +o.severity : 2, needId: null }; }).filter((f) => f.text);
    } else {
      added = txt.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((text) => ({ id: uid("f"), text, customer: "Unknown", segment: P.segments[0] || "", source: "Import", severity: 2, needId: null }));
    }
    added.forEach((f) => { if (f.segment && !P.segments.includes(f.segment)) P.segments.push(f.segment); });
    P.feedback.unshift(...added); renderProject(); toast(`Imported ${added.length} item${added.length === 1 ? "" : "s"}`);
  });
  $("#editSegments").addEventListener("click", () => {
    const v = prompt("Customer segments, separated by commas:", P.segments.join(", "));
    if (v === null) return;
    const segs = v.split(",").map((s) => s.trim()).filter(Boolean); if (!segs.length) return;
    P.segments = segs; renderProject(); toast("Segments updated");
  });

  /* ---------- Suggestions ---------- */
  $("#suggestBtn").addEventListener("click", () => {
    lastSuggest = { assign: E.suggestAssignments(P), clusters: E.suggestNewNeeds(P) };
    $("#suggestions").hidden = false; renderSuggestions();
    $("#suggestions").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  $("#suggestions").addEventListener("click", (e) => {
    const t = e.target;
    if (t.closest("[data-close]")) { $("#suggestions").hidden = true; lastSuggest = null; return; }
    if (t.dataset.accept) { P.feedback.find((f) => f.id === t.dataset.accept).needId = t.dataset.need; renderAll(); renderSuggestions(); toast("Assigned"); return; }
    if (t.dataset.unclust) { lastSuggest.removed.add(t.dataset.unclust); renderSuggestions(); return; }
    if (t.dataset.skip) { lastSuggest.assign = lastSuggest.assign.filter((a) => a.feedbackId !== t.dataset.skip); renderSuggestions(); return; }
    if (t.dataset.cluster !== undefined) {
      const c = lastSuggest.liveClusters[+t.dataset.cluster];
      const id = uid("n"), title = c.keywords.map((k, i) => (i ? k : k[0].toUpperCase() + k.slice(1))).join(" / ");
      P.needs.push({ id, title: `${title} (rename me)`, statement: "" });
      c.feedbackIds.forEach((fid) => { P.feedback.find((f) => f.id === fid).needId = id; });
      renderAll(); renderSuggestions(); toast("Need created. Rename it on the Needs tab");
    }
  });

  /* ---------- Events: needs ---------- */
  $("#needList").addEventListener("input", (e) => {
    const box = e.target.closest(".need"); if (!box || !e.target.dataset.nf) return;
    needById(box.dataset.id)[e.target.dataset.nf] = e.target.value;
    renderKpis(); renderFeedback(); renderReqs(); renderTrace(); renderSpec(); save();
  });
  function addReq(needId) {
    P.requirements.push({ id: uid("r"), needId, priority: "Should", text: "", acceptance: "" });
    renderAll(); setTab("reqs");
    const last = [...document.querySelectorAll(`#reqList .req textarea[data-rf="text"]`)].find((t) => !t.value);
    last && last.focus();
  }
  $("#needList").addEventListener("click", (e) => {
    const t = e.target;
    if (t.dataset.addreq) addReq(t.dataset.addreq);
    if (t.dataset.delneed) {
      const n = needById(t.dataset.delneed);
      if (!confirm(`Delete "${n.title}"? Its feedback becomes unassigned and its requirements lose their link.`)) return;
      P.needs = P.needs.filter((x) => x.id !== n.id);
      P.feedback.forEach((f) => { if (f.needId === n.id) f.needId = null; });
      renderAll(); toast("Need deleted");
    }
  });
  $("#addNeed").addEventListener("click", () => {
    P.needs.push({ id: uid("n"), title: "New need", statement: "" }); renderAll();
    const inputs = document.querySelectorAll("#needList input.title"); const last = [...inputs].find((i) => i.value === "New need"); last && last.select();
  });

  /* ---------- Events: requirements ---------- */
  $("#reqList").addEventListener("input", (e) => {
    const box = e.target.closest(".req"); if (!box || !e.target.dataset.rf) return;
    const r = P.requirements.find((x) => x.id === box.dataset.id), k = e.target.dataset.rf;
    r[k] = e.target.value || (k === "needId" ? null : "");
    if (k === "needId") { renderAll(); return; }
    box.querySelector(".lint-slot").innerHTML = lintBox(r);
    renderKpis(); renderNeeds(); renderTrace(); renderSpec(); save();
  });
  $("#reqList").addEventListener("change", (e) => {
    const box = e.target.closest(".req"); if (!box || e.target.tagName !== "SELECT") return;
    const r = P.requirements.find((x) => x.id === box.dataset.id); r[e.target.dataset.rf] = e.target.value || null; renderAll();
  });
  $("#reqList").addEventListener("click", (e) => {
    if (e.target.dataset.addreq) { addReq(e.target.dataset.addreq); return; }
    if (!e.target.closest("[data-delreq]")) return;
    const id = e.target.closest(".req").dataset.id;
    P.requirements = P.requirements.filter((r) => r.id !== id); renderAll(); toast("Requirement deleted");
  });

  /* ---------- Project events ---------- */
  $("#projectName").addEventListener("input", (e) => {
    P.name = e.target.value; const o = document.querySelector(`#projectPicker option[value="${CSS.escape(P.id)}"]`); if (o) o.textContent = P.name || "Untitled project"; renderSpec(); save();
  });
  $("#projectSummary").addEventListener("input", (e) => { P.summary = e.target.value; renderSpec(); save(); });
  function switchTo(id) { store.current = id; P = store.projects[id]; renderProject(); }
  function newProject() { const p = clone(S.BLANK); p.id = uid("p"); store.projects[p.id] = p; store.tab = "feedback"; switchTo(p.id); $("#adder").open = true; $("#projectName").select(); toast("New project created"); }
  $("#projectPicker").addEventListener("change", (e) => (e.target.value === "__new" ? newProject() : switchTo(e.target.value)));
  $("#newProject").addEventListener("click", newProject);
  $("#resetProject").addEventListener("click", () => {
    const orig = S.ALL.find((x) => x.id === P.id);
    if (!confirm(orig ? "Reset this sample to its original state?" : "Delete this project? Export it first if you want a copy.")) return;
    if (orig) { store.projects[orig.id] = clone(orig); switchTo(orig.id); toast("Project reset"); }
    else { delete store.projects[P.id]; switchTo("industrial"); toast("Project deleted"); }
  });

  function download(name, text, type) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const slug = () => (P.name || "project").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "project";
  $("#exportJson").addEventListener("click", () => { download(`${slug()}.voicetrace.json`, JSON.stringify(P, null, 2), "application/json"); toast("Project downloaded"); });
  $("#importJson").addEventListener("change", async (e) => {
    const file = e.target.files[0]; e.target.value = ""; if (!file) return;
    try {
      const p = JSON.parse(await file.text());
      if (!p || !Array.isArray(p.feedback) || !Array.isArray(p.needs) || !Array.isArray(p.requirements)) throw new Error("bad");
      p.id = uid("p"); p.name = p.name || "Imported project"; p.tag = p.tag || "Imported"; p.summary = p.summary || "";
      p.segments = Array.isArray(p.segments) && p.segments.length ? p.segments : [...new Set(p.feedback.map((f) => f.segment).filter(Boolean))];
      store.projects[p.id] = p; switchTo(p.id); toast("Project imported");
    } catch (_) { toast("That file isn't a VoiceTrace project"); }
  });
  $("#dlMd").addEventListener("click", () => { download(`${slug()}-spec.md`, specMarkdown(), "text/markdown"); toast("Spec downloaded"); });
  $("#dlPP").addEventListener("click", () => { download(`${slug()}-for-prioritypilot.csv`, E.toPriorityPilotCSV(P), "text/csv"); toast("CSV ready to import into PriorityPilot"); });
  $("#printBtn").addEventListener("click", () => window.print());

  let tt; function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2200); }

  renderProject();
})();
