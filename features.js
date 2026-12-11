/* OGI Genomics Core — interactive features: workflow, planner, checklists,
   readiness checker, Find Us map, site search. Loads after app.js. */
(function () {
  "use strict";
  const O = window.OGI; if (!O) return;
  const { S, KB, $, $$, esc, money, copy, toast, store, addToCart } = O;
  const P = id => S.prices.find(p => p.id === id);
  const pr = id => { const p = P(id); return p ? p.p[O.tier()] : null; };
  const tierName = () => S.tiers[O.tier()];

  /* =============== 1. WORKFLOW EXPLORER =============== */
  const STAGES = [
    { e: "📥", n: "Receive", t: "Receive & accession", d: "Every sample is accessioned into our Progeny LIMS and barcoded on arrival, so it can be tracked through the whole workflow.", pts: ["Drop-off Monday–Friday, 9:00 AM – 4:30 PM", "Barcode tracking from arrival to data", "Freezers monitored 24/7"], inst: "Progeny LIMS", price: () => `Retrieval from storage: ${money(pr("retrieval"))} / sample`, go: "processing" },
    { e: "🧪", n: "Extract", t: "Nucleic acid extraction", d: "Automated purification on the QIAsymphony SP for DNA from whole blood and RNA from PAXgene tubes, plus plasma, serum and buffy coat processing.", pts: ["EDTA (purple-top) tubes for DNA", "RNA processed in batches of 48", "At least 20 ng/µL or 2 µg per aliquot confirmed"], inst: "QIAsymphony SP/AS", price: () => `DNA from blood ${money(pr("dna-blood"))} · RNA ${money(pr("rna-pax"))} · plasma/serum ${money(pr("plasma"))}`, go: "processing" },
    { e: "📏", n: "QC", t: "Quality control", d: "Size, integrity and concentration checks before and after library prep, so problems are caught before they cost you a run.", pts: ["Fluorometric quantification (Qubit)", "Size and integrity on TapeStation 4200", "Libraries should be at least 2 nM"], inst: "TapeStation 4200 · Qubit 4.0 · NanoDrop 8000 · Varioskan LUX", price: () => `Post-library QC: ${money(pr("postqc"))} / sample`, go: "instruments" },
    { e: "🧫", n: "Library", t: "Library preparation", d: "Amplicon, whole plasmid, RNA, whole genome and GEDi eye-disease panel libraries, with automated liquid handling.", pts: ["NEB Ultra II, KAPA HyperPrep, Agilent SureSelect XT", "Shearing on Covaris, size selection on PippinHT", "Minimum 10 µL per sample"], inst: "Agilent Bravo · Covaris LE220-plus · PippinHT", price: () => `From ${money(pr("lib-amp"))} / sample (amplicon)`, go: "libprep" },
    { e: "🧬", n: "Sequence", t: "Sequencing", d: "Next-day Sanger on the SeqStudio Flex, and Illumina short-read sequencing on MiSeq and NovaSeq 6000, sold by flow cell with shared runs available.", pts: ["Sanger: mean QV 50.1, >1000 bp plasmid reads", "MiSeq: Nano to v3 kits", "NovaSeq 6000: SP, S1, S2, S4"], inst: "SeqStudio Flex 24 · MiSeq · NovaSeq 6000", price: () => `Sanger ${money(pr("sanger"))} · MiSeq from ${money(pr("mi-nano-300"))} · NovaSeq from ${money(pr("nv-sp-100"))}`, go: "sequencing" },
    { e: "💾", n: "Data", t: "Data & analysis", d: "Data is delivered by secure cloud link or Dropbox. DRAGEN v4 handles secondary analysis, and the MEEI Bioinformatics Center offers custom analysis.", pts: ["Secure cloud or Dropbox delivery", "DRAGEN v4 pipelines: WGS, RNA, amplicon, methylation and more", "Custom analysis through MBC"], inst: "Illumina DRAGEN v4", price: () => "Custom analysis: contact MBC", go: "ngs" }
  ];
  let wfI = 0, wfAuto = true, wfTimer;
  function renderWF() {
    const tr = $("#wfTrack"); if (!tr) return;
    tr.innerHTML = `<div class="fill" style="width:${(84 * wfI / (STAGES.length - 1)).toFixed(1)}%"></div>` +
      STAGES.map((s, i) => `<button class="wf-step ${i === wfI ? "on" : i < wfI ? "done" : ""}" role="tab" aria-selected="${i === wfI}" data-wf="${i}"><span class="b">${s.e}</span><span>${s.n}</span></button>`).join("");
    const s = STAGES[wfI];
    $("#wfPanel").innerHTML = `<div><h3>${wfI + 1}. ${s.t}</h3><p>${s.d}</p><ul>${s.pts.map(p => `<li>${p}</li>`).join("")}</ul>
      <div class="wf-nav"><button class="btn btn-ghost-dark" data-wfstep="-1" ${wfI === 0 ? "disabled" : ""}>← Back</button><button class="btn btn-primary" data-wfstep="1">${wfI === STAGES.length - 1 ? "Start over" : "Next stage →"}</button></div></div>
      <div class="wf-side"><p><b>Instruments</b><br>${s.inst}</p><p><b>${tierName()} pricing</b><br>${s.price()}</p><p><a href="#${s.go}" data-go="${s.go}">Go to this service →</a></p></div>`;
  }
  function wfGo(i) { wfI = (i + STAGES.length) % STAGES.length; renderWF(); }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-wf]"); if (b) { wfAuto = false; wfGo(+b.dataset.wf); }
    const n = e.target.closest("[data-wfstep]"); if (n) { wfAuto = false; wfGo(wfI + +n.dataset.wfstep); }
  });
  renderWF();
  wfTimer = setInterval(() => { const v = $("#v-home"); if (wfAuto && v && !v.hidden && !document.hidden) wfGo(wfI + 1); }, 5000);
  $("#workflow") && $("#workflow").addEventListener("mouseenter", () => { wfAuto = false; });

  /* =============== 2. PROJECT PLANNER =============== */
  const START = [
    { id: "blood", e: "🩸", t: "Whole blood", s: "EDTA (purple-top) tubes" },
    { id: "pax", e: "🧪", t: "PAXgene RNA tubes", s: "Blood for RNA" },
    { id: "na", e: "🧬", t: "Extracted DNA or RNA", s: "Ready for library prep" },
    { id: "sanger", e: "🔬", t: "PCR products or plasmids", s: "For Sanger sequencing" },
    { id: "lib", e: "⚡", t: "A prepared library or pool", s: "Sequencing only" }
  ];
  const GOALS = {
    blood: [
      { id: "b-dna", e: "🧬", t: "Extract DNA", items: ["dna-blood"], path: ["Drop-off", "DNA extraction", "QC", "Stored in biobank"] },
      { id: "b-plasma", e: "💧", t: "Plasma or serum", items: ["plasma"], path: ["Drop-off (tell staff)", "Processed within ~1 h", "−80 °C storage"] },
      { id: "b-buffy", e: "🧫", t: "Buffy coat", items: ["buffy"], path: ["Drop-off (tell staff)", "Buffy coat collection", "−80 °C storage"] },
      { id: "b-wgs", e: "🌐", t: "DNA + whole genome sequencing", items: ["dna-blood", "wgs"], path: ["DNA extraction", "QC", "WGS library", "Sequencing", "Data"] },
      { id: "b-gedi", e: "👁️", t: "DNA + GEDi eye-disease panel", items: ["dna-blood", "gedi"], path: ["DNA extraction", "QC", "GEDi capture", "Sequencing", "Data"] }
    ],
    pax: [
      { id: "p-rna", e: "🧪", t: "Extract RNA only", items: ["rna-pax"], path: ["Drop-off", "−80 °C hold", "Batch extraction (48)", "QC"] },
      { id: "p-polya", e: "📈", t: "RNA + RNA-seq (poly(A))", items: ["rna-pax", "lib-rna-polya"], seq: { r: 20, L: 200 }, path: ["RNA extraction", "QC", "Directional library", "Sequencing", "Data"] },
      { id: "p-rrna", e: "📉", t: "RNA + RNA-seq (rRNA depletion)", items: ["rna-pax", "lib-rna-rrna"], seq: { r: 20, L: 200 }, path: ["RNA extraction", "QC", "Directional library", "Sequencing", "Data"] }
    ],
    na: [
      { id: "n-amp", e: "🎯", t: "Amplicon sequencing", sub: "180–240 bp amplicons", items: ["lib-amp"], shared: true, req: "Amplicons", path: ["QC", "Amplicon library", "Shared MiSeq run", "Data"] },
      { id: "n-ampf", e: "🎯", t: "Long amplicons (>400 bp)", items: ["lib-ampfrag"], shared: true, req: "Amplicons (fragmented)", path: ["QC", "Fragmentation library", "Shared run", "Data"] },
      { id: "n-plas", e: "⭕", t: "Whole plasmid sequencing", items: ["lib-plasmid"], shared: true, req: "Plasmid", path: ["QC", "Plasmid library", "Shared run", "Data"] },
      { id: "n-rna", e: "📈", t: "RNA-seq", sub: "poly(A) enrichment", items: ["lib-rna-polya"], seq: { r: 20, L: 200 }, req: "RNA", path: ["QC", "Directional library", "Sequencing", "Data"] },
      { id: "n-wgs", e: "🌐", t: "Whole genome sequencing", sub: "30× · includes sequencing", items: ["wgs"], req: "Whole genome (WGS)", path: ["QC", "PCR-free library", "NovaSeq", "Data"] },
      { id: "n-gedi", e: "👁️", t: "GEDi eye-disease panel", sub: "includes sequencing", items: ["gedi"], req: "GEDi panel", path: ["QC", "SureSelect capture", "Sequencing", "Data"] }
    ],
    sanger: [
      { id: "s-std", e: "🔬", t: "Standard templates", items: ["sanger"], plate: "sanger-plate", path: ["In by 9 AM / 4 PM", "Sequencing run", "Results"] },
      { id: "s-diff", e: "🧗", t: "Difficult templates", sub: "GC-rich, repeats, hairpins", items: ["sanger-diff"], plate: "sanger-diff-plate", path: ["In by 9 AM / 4 PM", "Difficult-template chemistry", "Results"] }
    ],
    lib: [
      { id: "l-seq", e: "⚡", t: "Sequence my pool", sub: "We'll suggest a flow cell", items: [], seq: { r: 20, L: 300 }, path: ["Pool QC & quantification", "Denature & load", "Sequencing", "Data"] }
    ]
  };
  let pl = store.get("planner", { step: 0 });
  const plSave = () => store.set("planner", pl);
  function bestFlowcell(n, r, L) {
    const total = n * r, single = L === 50, out = [];
    S.flowcells.forEach(f => {
      const kit = S.prices.filter(p => p.fc === f.fc && p.cat === f.inst && p.cycles >= L).sort((a, b) => a.cycles - b.cycles)[0];
      if (!kit || kit.p[O.tier()] == null) return;
      const cap = single ? f.se[0] : f.pe[0], k = Math.ceil(total / cap);
      out.push({ kit, k, cost: k * kit.p[O.tier()], f });
    });
    return out.sort((a, b) => a.cost - b.cost)[0];
  }
  function planLines() {
    const g = (GOALS[pl.start] || []).find(x => x.id === pl.goal); if (!g) return { g, lines: [] };
    const n = pl.n || 1, lines = [];
    g.items.forEach(id => {
      if (g.plate && n >= 96) {
        const plates = Math.floor(n / 96), rem = n % 96;
        const a = plates * pr(g.plate) + rem * pr(id), b = n * pr(id);
        if (a < b) { lines.push({ id: g.plate, q: plates }); if (rem) lines.push({ id, q: rem }); return; }
      }
      lines.push({ id, q: n });
    });
    let fc = null;
    if (g.seq) { fc = bestFlowcell(n, pl.r || g.seq.r, pl.L || g.seq.L); if (fc) lines.push({ id: fc.kit.id, q: fc.k, fc: true }); }
    return { g, lines, fc };
  }
  function renderPlanner() {
    const body = $("#plBody"); if (!body) return;
    const step = pl.step;
    $("#plSteps").innerHTML = [0, 1, 2, 3].map(i => `<div class="${i <= step ? "on" : ""}"></div>`).join("");
    const back = step ? `<button class="pl-back" data-plback>← Back</button>` : "";
    if (step === 0) {
      body.innerHTML = `<p class="pl-q">What are you starting with?</p><div class="pl-opts">${START.map(s => `<button class="pl-opt" data-start="${s.id}"><span class="e">${s.e}</span><b>${s.t}</b><small>${s.s}</small></button>`).join("")}</div>`;
    } else if (step === 1) {
      body.innerHTML = `<p class="pl-q">What do you need?</p><div class="pl-opts">${GOALS[pl.start].map(g => `<button class="pl-opt" data-goal="${g.id}"><span class="e">${g.e}</span><b>${g.t}</b>${g.sub ? `<small>${g.sub}</small>` : ""}</button>`).join("")}</div>${back}`;
    } else if (step === 2) {
      const g = GOALS[pl.start].find(x => x.id === pl.goal);
      const n = pl.n || (g.items.includes("wgs") ? 24 : g.items.includes("gedi") ? 6 : 12);
      body.innerHTML = `<p class="pl-q">How many samples?</p>
        <div class="pl-count"><output id="plOut">${n}</output><input type="range" id="plRange" min="1" max="384" value="${n}" aria-label="Number of samples"><input type="number" id="plNum" min="1" max="5000" value="${n}" aria-label="Number of samples"></div>
        ${g.seq ? `<div class="row3" style="margin-top:18px;max-width:560px"><label class="tool" style="margin:0;padding:12px;box-shadow:none">Reads per sample (M)<input type="number" id="plR" step="0.1" min="0.01" value="${pl.r || g.seq.r}"></label>
        <label class="tool" style="margin:0;padding:12px;box-shadow:none">Read length<select id="plL">${[[50, "1 × 50"], [150, "2 × 75"], [200, "2 × 100"], [300, "2 × 150"], [500, "2 × 250"], [600, "2 × 300"]].map(([v, t]) => `<option value="${v}" ${v === (pl.L || g.seq.L) ? "selected" : ""}>${t}</option>`).join("")}</select></label></div><p class="muted tiny">Defaults are typical starting points. Change them to fit your project.</p>` : ""}
        <div style="margin-top:20px"><button class="btn btn-primary" data-plnext>See my plan →</button></div>${back}`;
      const sync = v => { v = Math.max(1, +v || 1); $("#plOut").textContent = v; $("#plRange").value = Math.min(384, v); $("#plNum").value = v; pl.n = v; };
      $("#plRange").addEventListener("input", e => sync(e.target.value));
      $("#plNum").addEventListener("input", e => sync(e.target.value));
      pl.n = n;
    } else {
      const { g, lines, fc } = planLines(), n = pl.n;
      const total = lines.reduce((s, l) => s + (pr(l.id) || 0) * l.q, 0);
      const req = g.req ? S.libraryReqs.find(r => r.app === g.req) : null;
      const minP = g.items.map(P).find(p => p && p.min && n < p.min);
      const notes = [];
      if (req) notes.push(`<b>Submit:</b> ${req.mat} in ${req.vol} per sample (${req.kit}).`);
      if (pl.start === "blood") notes.push("Use <b>EDTA (purple-top) tubes</b>. Drop them off in Room 822, 8th floor, and fill out the drop-off sheet.");
      if (pl.goal === "b-plasma" || pl.goal === "b-buffy") notes.push("<b>Tell staff when you drop off.</b> Samples are processed right away, ideally within an hour of the draw.");
      if (pl.start === "pax") notes.push("PAXgene tubes are held at −80 °C and extracted in <b>batches of 48</b>.");
      if (pl.start === "sanger") notes.push(`${n < 48 ? "Use <b>8-strip PCR tubes</b>." : "Use a <b>96-well plate</b> and leave <b>H12 empty</b>."} 10 µL template + 10 µL primer at 3.2 pmol. In the red “Sanger” bin by <b>9:00 AM</b> for next-business-day results, or by <b>4:00 PM</b> for results after 1 business day.`);
      if (pl.start === "na" || pl.start === "lib" || pl.start === "pax") notes.push("Minimum <b>10 µL</b> per sample. Sample IDs: <code>Initials_001</code>.");
      if (g.shared) notes.push("Small amplicon and plasmid projects usually go on a <b>shared run</b>. Ask the core about sequencing cost; only library prep is shown here.");
      if (fc) notes.push(`Sequencing suggestion: <b>${fc.k} × ${fc.f.inst} ${fc.f.fc}</b> (${fc.kit.cycles} cycles). Sharing a flow cell can lower cost; the wait is usually 2–3 weeks.`);
      if (minP) notes.push(`<span class="warn"><b>${esc(P(minP.id).name.split("(")[0])}</b> needs at least ${minP.min} samples. Contact the core to batch with others.</span>`);
      const title = (START.find(s => s.id === pl.start).t) + " → " + g.t;
      body.innerHTML = `<div class="pl-result">
        <div class="pl-rh"><p class="crumb" style="margin:0 0 6px">Your plan · ${n} sample${n > 1 ? "s" : ""}</p><h2>${esc(title)}</h2>
          <div class="pl-path">${g.path.map((p, i) => `${i ? "<i>→</i>" : ""}<span>${p}</span>`).join("")}</div></div>
        <div class="pl-rb">
          <div><h3>What to know</h3><ul>${notes.map(x => `<li>${x}</li>`).join("")}</ul>
            <div class="cart-actions"><button class="btn btn-primary" data-pladd>Add to my estimate</button><a class="btn btn-ghost-dark" href="${S.orderUrl}" target="_blank" rel="noopener">Order on MGB ↗</a></div>
            <button class="pl-back" data-plreset>↺ Plan another project</button> ${back}</div>
          <div class="pl-cost"><b>Estimated cost · ${tierName()}</b>
            <div class="tier-mini" style="margin-top:8px">${S.tiers.map((t, i) => `<button data-tier="${i}" class="${i === O.tier() ? "on" : ""}">${t}</button>`).join("")}</div>
            <table>${lines.map(l => { const p = P(l.id); return `<tr><td>${esc(p.name)}<br><small class="muted">${l.q} × ${money(pr(l.id))}</small></td><td>${money((pr(l.id) || 0) * l.q)}</td></tr>`; }).join("")}</table>
            <div class="tot">${money(total)}</div><p class="muted tiny">Estimate only. Final charges are set when the core processes your order.</p></div>
        </div></div>`;
    }
    plSave();
  }
  document.addEventListener("click", e => {
    const s = e.target.closest("[data-start]"); if (s) { pl = { step: 1, start: s.dataset.start }; if (pl.start === "lib") { pl.goal = "l-seq"; pl.step = 2; } renderPlanner(); }
    const g = e.target.closest("[data-goal]"); if (g) { pl.goal = g.dataset.goal; pl.step = 2; pl.n = 0; pl.r = 0; pl.L = 0; renderPlanner(); }
    if (e.target.closest("[data-plnext]")) { const r = $("#plR"), L = $("#plL"); if (r) pl.r = Math.max(.01, +r.value || .01); if (L) pl.L = +L.value; pl.step = 3; renderPlanner(); }
    if (e.target.closest("[data-plback]")) { pl.step = pl.start === "lib" && pl.step === 2 ? 0 : Math.max(0, pl.step - 1); renderPlanner(); }
    if (e.target.closest("[data-plreset]")) { pl = { step: 0 }; renderPlanner(); }
    if (e.target.closest("[data-pladd]")) { planLines().lines.forEach(l => addToCart(l.id, l.q)); toast("Plan added to your estimate"); setTimeout(() => { location.hash = "pricing"; }, 500); }
  });
  renderPlanner();
  O.onTier.push(renderPlanner, renderWF);

  /* =============== 3. CHECKLISTS =============== */
  const LISTS = {
    sanger: { t: "Sanger submission checklist", items: [
      "PCR products purified (no leftover dNTPs or primers)", "Diluted in water or EDTA-free Tris, not TE",
      "Template amount matches the table for my sample type", "10 µL template + 10 µL primer at 3.2 pmol (2.5 µM)",
      "One sequencing primer per reaction", "Sample IDs on tube tops, underscores only (e.g. HS_M13_1F)",
      "Strip tubes for fewer than 48; 96-well plate with H12 empty for more", "Printed submission form in the bag (no loose tubes)",
      "Dropped off in Room 822 by 9:00 AM (next-day results) or 4:00 PM (after 1 business day)"] },
    ngs: { t: "NGS submission checklist", items: [
      "At least 10 µL per sample, and amount/volume match the requirements table", "Quantified fluorometrically (Qubit) if possible",
      "Sample IDs in Initials_001 format, unique across all my submissions", "Tube lids labeled and matching the submission form",
      "Every required field on the Sample Submission Form filled in", "Printed form included, samples bagged",
      "QC traces (TapeStation/Bioanalyzer) emailed with the form (recommended)", "Contacted staff first if a sample is below requirements"] }
  };
  function renderChecklists() {
    $$("[data-checklist]").forEach(box => {
      const key = box.dataset.checklist, L = LISTS[key], st = store.get("cl_" + key, []);
      const done = L.items.filter((_, i) => st[i]).length;
      box.innerHTML = `<div class="cl-top"><div class="tool-h" style="margin:0"><span>✅</span><h3>${L.t}</h3></div><span class="cl-prog">${done}/${L.items.length}</span></div>
        <div class="bar"><i style="width:${100 * done / L.items.length}%"></i></div>
        ${L.items.map((it, i) => `<label class="cl-item ${st[i] ? "done" : ""}"><input type="checkbox" data-cl="${key}" data-i="${i}" ${st[i] ? "checked" : ""}><span>${it}</span></label>`).join("")}
        ${done === L.items.length ? `<div class="cl-done">🎉 All set. Your submission is ready to drop off.</div>` : ""}
        <button class="cl-reset" data-clreset="${key}">Reset checklist</button>`;
    });
  }
  document.addEventListener("change", e => {
    const c = e.target.closest("[data-cl]"); if (!c) return;
    const k = c.dataset.cl, st = store.get("cl_" + k, []); st[+c.dataset.i] = c.checked; store.set("cl_" + k, st); renderChecklists();
  });
  document.addEventListener("click", e => { const r = e.target.closest("[data-clreset]"); if (r) { store.set("cl_" + r.dataset.clreset, []); renderChecklists(); } });
  renderChecklists();

  /* =============== 4. SAMPLE READINESS CHECKER =============== */
  const RQ = [
    { app: "Amplicons", min: 150, vol: 20 }, { app: "Amplicons (fragmented)", min: 100, vol: 20 }, { app: "Plasmid", min: 100, vol: 20 },
    { app: "RNA", min: 850, vol: 50, rna: true }, { app: "Whole genome (WGS)", min: 2000, vol: 50, n: 24 }, { app: "GEDi panel", min: 5000, vol: 100, n: 6 }
  ];
  $$("[data-ready]").forEach((box, bi) => {
    const id = "rd" + bi;
    box.innerHTML = `<div class="tool-h"><span>🔎</span><h3>Is my sample ready?</h3></div>
      <div class="row3"><label>Application<select id="${id}a">${RQ.map((r, i) => `<option value="${i}">${r.app}</option>`).join("")}</select></label>
      <label>Concentration (ng/µL)<input type="number" step="0.1" id="${id}c" value="25"></label>
      <label>Volume (µL)<input type="number" step="1" id="${id}v" value="20"></label></div>
      <div class="row3" style="margin-top:10px"><label>Quantified by<select id="${id}q"><option>Qubit</option><option>NanoDrop</option><option>Not measured</option></select></label>
      <label>Number of samples<input type="number" id="${id}n" min="1" value="8"></label>
      <label id="${id}rl">RQS (RNA only)<input type="number" step="0.1" id="${id}r" value="8"></label></div>
      <div class="ready-verdict" id="${id}vd"></div><div class="ready-res" id="${id}out"></div>`;
    const run = () => {
      const r = RQ[+$("#" + id + "a").value], c = +$("#" + id + "c").value, v = +$("#" + id + "v").value, q = $("#" + id + "q").value, n = +$("#" + id + "n").value, rqs = +$("#" + id + "r").value;
      $("#" + id + "rl").style.opacity = r.rna ? 1 : .4; $("#" + id + "r").disabled = !r.rna;
      const amt = c * v, res = [];
      const add = (s, t) => res.push({ s, t });
      add(v >= 10 ? "pass" : "fail", v >= 10 ? `Volume ${v} µL meets the 10 µL minimum.` : `Volume ${v} µL is below the 10 µL minimum. We can't accept it.`);
      if (v >= 10) add(v >= r.vol ? "pass" : "warnr", v >= r.vol ? `Volume matches the ${r.vol} µL recommended for ${r.app}.` : `${r.vol} µL is recommended for ${r.app}. Contact staff before submitting.`);
      add(amt >= r.min ? "pass" : "fail", `Total material is about <b>${amt >= 1000 ? (amt / 1000).toFixed(2) + " µg" : amt.toFixed(0) + " ng"}</b>. ${amt >= r.min ? "That meets" : "That's below"} the ${r.min >= 1000 ? r.min / 1000 + " µg" : r.min + " ng"} needed.`);
      add(c >= 10 ? "pass" : "warnr", c >= 10 ? "Concentration is at least 10 ng/µL." : "Below 10 ng/µL: failed preps won't be redone free of charge. Coordinate with staff first.");
      if (q !== "Qubit") add("warnr", q === "NanoDrop" ? "NanoDrop can overestimate DNA. A fluorometric (Qubit) reading is preferred." : "Measure the concentration before submitting. Qubit is preferred.");
      if (r.rna) add(rqs >= 7 ? "pass" : rqs > 5.5 ? "warnr" : "fail", rqs >= 7 ? `RQS ${rqs}: good integrity.` : rqs > 5.5 ? `RQS ${rqs} is acceptable (above 5.5), but above 7 is preferred.` : `RQS ${rqs} is too low. Above 5.5 is required.`);
      if (r.n) add(n >= r.n ? "pass" : "warnr", n >= r.n ? `${n} samples meets the ${r.n}-sample minimum.` : `${r.app} needs at least ${r.n} samples. Ask the core about batching.`);
      const bad = res.some(x => x.s === "fail"), warn = res.some(x => x.s === "warnr");
      const vd = $("#" + id + "vd"); vd.className = "ready-verdict " + (bad ? "bad" : warn ? "warn" : "ok");
      vd.textContent = bad ? "✗ Not ready yet" : warn ? "⚠ Ready, but check the notes" : "✓ Looks ready to submit";
      $("#" + id + "out").innerHTML = res.map(x => `<div class="rr ${x.s}"><span class="s">${x.s === "pass" ? "✅" : x.s === "fail" ? "❌" : "⚠️"}</span><span>${x.t}</span></div>`).join("");
    };
    $$("input,select", box).forEach(el => el.addEventListener("input", run)); run();
  });

  /* =============== 5. FIND US: step-by-step walk =============== */
  const WALKS = [
    { steps: [
        ["Arrive at 243 Charles Street", "Enter Mass Eye and Ear. You are headed for the 8th floor."],
        ["Head to the back of the building", "The elevators are at the back of the building. Make your way there."],
        ["Take the elevator to 8", "Press 8 and ride up. Drop-off is Room 822, on the 8th floor."],
        ["Find Room 822", "Either side of the elevators leads to the room numbers. Follow them to 822. Room 830, where staff can show you the facility, is across the hall."],
        ["Drop off your samples", "Review the submission guidelines first and bring a hard copy of your form. Place bagged samples in the bin labeled Sanger. No loose tubes. Extra bags are on the rolling cart beside the freezer."]
      ],
      draw(cur) {
        const pts = [[28, 78], [96, 78], [164, 78], [232, 38], [304, 38]], lab = ["Street", "Back of building", "Elevators", "8th floor", "Room 822"];
        let h = `<path d="M28 78 L164 78" class="rl"/><path d="M164 78 C190 78 200 38 232 38 L304 38" class="rl"/><path d="M164 78 C190 78 200 108 232 108 L304 108 L304 38" class="rl dot"/>`;
        h += `<path d="${["M28 78", "L96 78", "L164 78", "C190 78 200 38 232 38", "L304 38"].slice(0, cur + 1).join(" ")}" class="rl done"/>`;
        pts.forEach((p, i) => { const ly = i >= 3 ? p[1] - 17 : p[1] + 24; h += `<g class="${i === cur ? "on" : ""}"><circle cx="${p[0]}" cy="${p[1]}" r="${i === cur ? 11 : 8}" class="${i < cur ? "c-done" : i === cur ? "c-on" : "c-off"}"/>${i === 1 ? `<text x="${p[0]}" y="${ly}">Back of</text><text x="${p[0]}" y="${ly + 13}">building</text>` : `<text x="${p[0]}" y="${ly}">${lab[i]}</text>`}</g>`; });
        return h + `<text x="248" y="126" class="hint">either side leads to 822</text>`;
      } },
    { steps: [
        ["Reach Schepens at 20 Staniford Street", "Enter the Schepens Eye Research Institute. You are headed for the 3rd floor."],
        ["Take the elevators", "Head to the elevators in the building."],
        ["Go to the 3rd floor", "Press 3 and ride up."],
        ["Find Room 364 and drop off", "Follow the room numbers to 364. Review the submission guidelines first and bring a hard copy of your form. No loose tubes."]
      ],
      draw(cur) {
        const xs = [40, 127, 214, 300], lab = ["Street", "Elevators", "3rd floor", "Room 364"];
        let h = `<path d="M40 50 L300 50" class="rl"/><path d="M40 50 L${xs[cur]} 50" class="rl done"/>`;
        xs.forEach((x, i) => { h += `<g class="${i === cur ? "on" : ""}"><circle cx="${x}" cy="50" r="${i === cur ? 11 : 8}" class="${i < cur ? "c-done" : i === cur ? "c-on" : "c-off"}"/><text x="${x}" y="84">${lab[i]}</text></g>`; });
        return h;
      } }
  ];
  function paintWalk(box) {
    const W = WALKS[+box.dataset.walk], cur = +(box.dataset.i || 0), n = W.steps.length;
    $(".wroute", box).innerHTML = W.draw(cur);
    $(".bar i", box).style.width = ((cur + 1) / n * 100) + "%";
    $(".wk", box).textContent = `Step ${cur + 1} of ${n}`;
    $("h3", $(".wstep", box)).textContent = W.steps[cur][0];
    $("p", $(".wstep", box)).textContent = W.steps[cur][1];
    $("[data-wnext]", box).textContent = cur === n - 1 ? "Start over" : "I'm here, next step";
    $("[data-wback]", box).disabled = cur === 0;
  }
  $$("[data-walk]").forEach(paintWalk);
  document.addEventListener("click", e => {
    const box = e.target.closest("[data-walk]");
    if (box) {
      const n = WALKS[+box.dataset.walk].steps.length, cur = +(box.dataset.i || 0);
      if (e.target.closest("[data-wnext]")) { box.dataset.i = (cur + 1) % n; paintWalk(box); }
      if (e.target.closest("[data-wback]") && cur > 0) { box.dataset.i = cur - 1; paintWalk(box); }
    }
    const sw = e.target.closest("[data-loc]");
    if (sw) { $$("#locSwitch [data-loc]").forEach(b => b.setAttribute("aria-selected", b === sw)); $$("[data-locpanel]").forEach(p => { p.hidden = p.dataset.locpanel !== sw.dataset.loc; }); }
  });
  if ($("#stuckList")) $("#stuckList").innerHTML = S.staff.map(p => `<p><b>${esc(p.name)}</b>, ${esc(p.role)}<br><a href="mailto:${p.email}">${p.email}</a></p>`).join("") + `<p><b>OGI Genomics Core</b><br><a href="mailto:${S.email}">${S.email}</a></p>`;
  const fs = () => { const t = $("#statusText"); if (t && $("#findStatus")) $("#findStatus").textContent = "Right now: " + t.textContent.toLowerCase() + " (Monday–Friday, 9:00 AM – 4:30 PM)."; };
  fs(); setInterval(fs, 30000);

  /* =============== 6. SITE SEARCH =============== */
  const PAGES = [
    ["home", "Home", "start today drop-off"], ["about", "About Us", "mission history clia acknowledgement"], ["processing", "Sample Processing", "dna rna extraction blood plasma serum buffy biobank storage drop-off"],
    ["sequencing", "Sequencing overview", "sanger ngs illumina"], ["sanger", "Sanger Sequencing", "primer template plate drop-off cutoff"], ["ngs", "NGS Sequencing", "illumina data analysis dragen bioinformatics"],
    ["seqonly", "Sequencing Only", "miseq novaseq flow cell loading pool share"], ["libprep", "Library Prep & Sequencing", "requirements amplicon plasmid rna wgs gedi submission"],
    ["instruments", "Instrumentation", "tapestation qubit nanodrop covaris pippin qpcr thermocycler training"], ["planner", "Project Planner", "plan wizard start recommend"],
    ["pricing", "Pricing & Cost Estimator", "price cost quote estimate"], ["tools", "Lab Tools", "calculator molarity flow cell sample id screentape checklist ready"],
    ["find", "How to Find Us", "directions map parking t red line address location"], ["contact", "Contact", "email phone staff faq"]
  ];
  const IDX = [
    ...PAGES.map(([go, t, k]) => ({ k: "Page", c: "", t, h: (t + " " + k).toLowerCase(), act: () => { location.hash = go; } })),
    ...KB.map(q => ({ k: "Question", c: "q", t: q.q, h: (q.q + " " + q.k.join(" ")).toLowerCase(), act: () => O.ask(q.q) })),
    ...S.prices.map(p => ({ k: "Price", c: "p", t: p.name, sub: p.cat + " · per " + p.unit, v: () => money(p.p[O.tier()]), h: (p.name + " " + p.cat + " price cost").toLowerCase(), act: () => { location.hash = "pricing"; setTimeout(() => { const s = $("#priceSearch"); s.value = p.fc || p.name.split(" ")[0]; s.dispatchEvent(new Event("input")); }, 60); } })),
    ...S.instruments.map(i => ({ k: "Instrument", c: "i", t: i.name, sub: i.group + " · " + i.mode, h: (i.name + " " + i.group + " " + i.text).toLowerCase(), act: () => { location.hash = "instruments"; } }))
  ];
  let palSel = 0, palRes = [];
  function palRender() {
    const q = $("#palInput").value.toLowerCase().trim(), words = q.split(/\s+/).filter(Boolean);
    palRes = (words.length ? IDX.filter(x => words.every(w => x.h.includes(w))) : IDX.filter(x => x.k === "Page")).slice(0, 12);
    palSel = Math.min(palSel, Math.max(0, palRes.length - 1));
    $("#palList").innerHTML = palRes.length ? palRes.map((r, i) => `<div class="pal-item ${i === palSel ? "on" : ""}" data-pi="${i}"><span class="k ${r.c}">${r.k}</span><span class="t">${esc(r.t)}${r.sub ? `<small>${esc(r.sub)}</small>` : ""}</span>${r.v ? `<span class="v">${r.v()}</span>` : ""}</div>`).join("")
      : `<div class="pal-item" data-ask-pal><span class="k q">Ask</span><span class="t">Ask the assistant: “${esc(q)}”</span></div>`;
  }
  function palOpen() { $("#palette").hidden = false; $("#palInput").value = ""; palSel = 0; palRender(); setTimeout(() => $("#palInput").focus(), 20); }
  function palClose() { $("#palette").hidden = true; }
  function palGo(i) { const r = palRes[i]; palClose(); if (r) r.act(); }
  $("#searchBtn").addEventListener("click", palOpen);
  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("#palette").hidden ? palOpen() : palClose(); return; }
    if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName) && $("#palette").hidden) { e.preventDefault(); palOpen(); return; }
    if ($("#palette").hidden) return;
    if (e.key === "Escape") palClose();
    else if (e.key === "ArrowDown") { palSel = Math.min(palRes.length - 1, palSel + 1); palRender(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { palSel = Math.max(0, palSel - 1); palRender(); e.preventDefault(); }
    else if (e.key === "Enter") { if (palRes.length) palGo(palSel); else { const q = $("#palInput").value; palClose(); O.ask(q); } }
  });
  $("#palInput").addEventListener("input", () => { palSel = 0; palRender(); });
  $("#palette").addEventListener("click", e => {
    const it = e.target.closest("[data-pi]"); if (it) return palGo(+it.dataset.pi);
    if (e.target.closest("[data-ask-pal]")) { const q = $("#palInput").value; palClose(); O.ask(q); return; }
    if (e.target.id === "palette") palClose();
  });

  /* =============== 7. TOOL DISCOVERY =============== */
  const TOOLS = [
    { id: "planner", e: "🗺️", n: "Project planner", what: "Answer 3 questions and get the right service, what to submit and an estimated cost.", when: "Starting a new project", go: "planner" },
    { id: "ready", e: "🔎", n: "Is my sample ready?", what: "Enter your concentration and volume. It tells you whether the sample meets the core's requirements.", when: "Before you drop off NGS samples" },
    { id: "flowcell", e: "🧭", n: "Flow cell finder", what: "Tell it how many samples and reads you need. It picks the cheapest MiSeq or NovaSeq flow cell that fits.", when: "Planning a sequencing run" },
    { id: "molarity", e: "⚗️", n: "ng/µL → nM converter", what: "Turns your Qubit reading into molarity and gives the dilution for your pool.", when: "Pooling or normalizing libraries" },
    { id: "ids", e: "🏷️", n: "Sample ID generator", what: "Makes correctly formatted sample IDs (HS_001, or plate wells for Sanger) to copy or download.", when: "Filling in the submission form" },
    { id: "sanger", e: "🧮", n: "Sanger template helper", what: "Pick your template type and see how many ng to add to the 10 µL template.", when: "Setting up Sanger reactions" },
    { id: "tape", e: "📏", n: "ScreenTape picker", what: "Choose DNA or RNA, fragment size and concentration. It names the right TapeStation tape.", when: "Booking TapeStation QC" },
    { id: "cl-sanger", e: "✅", n: "Sanger checklist", what: "Tick-box list of everything a Sanger submission needs. Your progress is saved.", when: "Right before drop-off" },
    { id: "cl-ngs", e: "✅", n: "NGS checklist", what: "Tick-box list for NGS submissions, from volume to labels to forms.", when: "Right before drop-off" },
    { id: "ack", e: "📝", n: "Acknowledgement text", what: "One-click copy of the required grant acknowledgement for papers and posters.", when: "Writing up your results" }
  ];
  const TT = id => TOOLS.find(t => t.id === id);
  const toolCard = t => `<button class="tcard" data-tool="${t.id}"><span class="tc-e">${t.e}</span><span class="tc-t"><b>${t.n}</b><span>${t.what}</span><small>Use it: ${t.when}</small></span><span class="tc-go">Open →</span></button>`;
  const picker = $("#toolPicker");
  if (picker) picker.innerHTML = `<h2>What do you need to do?</h2><div class="tgrid">${TOOLS.map(toolCard).join("")}</div>`;
  $$("[data-toolstrip]").forEach(el => {
    const ids = el.dataset.toolstrip.split(",");
    el.innerHTML = `<div class="tstrip"><div class="tstrip-h"><h3>🧰 ${esc(el.dataset.title || "Helpful tools")}</h3><a href="#tools" data-go="tools">See all lab tools →</a></div><div class="tgrid">${ids.map(TT).filter(Boolean).map(toolCard).join("")}</div></div>`;
  });
  function decorateTools() {
    TOOLS.forEach(t => {
      const box = $("#t-" + t.id); if (!box) return;
      if (!$(".tool-what", box)) { const h = $(".cl-top", box) || $(".tool-h", box); if (h) h.insertAdjacentHTML("afterend", `<p class="tool-what"><b>What it does:</b> ${t.what} <span>Use it when: ${t.when.toLowerCase()}.</span></p>`); }
    });
  }
  decorateTools();
  const _rc = renderChecklists; document.addEventListener("change", () => setTimeout(decorateTools, 0)); document.addEventListener("click", e => { if (e.target.closest("[data-clreset]")) setTimeout(decorateTools, 0); });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-tool]"); if (!b) return;
    const t = TT(b.dataset.tool);
    if (t.go) { location.hash = t.go; return; }
    const target = () => { const el = $("#t-" + t.id); if (!el) return; el.scrollIntoView({ behavior: "smooth", block: "start" }); el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); };
    if (location.hash !== "#tools") { location.hash = "tools"; setTimeout(target, 120); } else target();
  });

  /* =============== 8. BEGINNER LAYER: glossary tooltips, Start Here, glossary page =============== */
  const G = window.GLOSSARY || [];
  const defOf = {}; G.forEach(g => [g.t, ...(g.a || [])].forEach(n => { defOf[n.toLowerCase()] = g; }));
  const reEsc = x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const names = Object.keys(defOf).sort((a, b) => b.length - a.length);
  const orig = {}; G.forEach(g => [g.t, ...(g.a || [])].forEach(n => { orig[n.toLowerCase()] = n; }));
  const csNames = names.filter(n => /[A-Z]/.test(orig[n])).map(n => orig[n]);
  const ciNames = names.filter(n => !/[A-Z]/.test(orig[n]));
  const RX = !G.length ? /$^/ : new RegExp(`(?<![\\w-])(${[...csNames.map(reEsc)].join("|")})(?![\\w-])|(?<![\\w-])(${ciNames.map(reEsc).join("|")})(?![\\w-])`, "gi");
  const SKIP = "a,button,code,abbr,h1,h2,h3,h4,label,select,option,input,textarea,script,style,.msg,th,.tool-out,.pr,.k,aside,.chips,.tier-mini,.pal-box";
  function glossify(root) {
    if (!G.length || !root || root.dataset.gl) return; root.dataset.gl = 1;
    const used = new Set();
    const zones = $$(".content, .start, .plain, .tool-what, .tabpanel, .accordion, .callout, .wf-panel", root);
    const walker = n => {
      const tw = document.createTreeWalker(n, NodeFilter.SHOW_TEXT, { acceptNode: t => (t.parentElement.closest(SKIP) || !t.nodeValue.trim()) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
      const list = []; while (tw.nextNode()) list.push(tw.currentNode);
      list.forEach(t => {
        const s = t.nodeValue; let m, last = 0, frag = null; RX.lastIndex = 0;
        while ((m = RX.exec(s))) {
          const word = m[0], g = defOf[word.toLowerCase()];
          if (!g || used.has(g.t)) continue;
          if (m[1] && !csNames.includes(word)) continue;
          used.add(g.t); frag = frag || document.createDocumentFragment();
          frag.appendChild(document.createTextNode(s.slice(last, m.index)));
          const ab = document.createElement("abbr"); ab.className = "gl"; ab.tabIndex = 0; ab.dataset.term = g.t; ab.textContent = word; frag.appendChild(ab);
          last = m.index + word.length;
        }
        if (frag) { frag.appendChild(document.createTextNode(s.slice(last))); t.parentNode.replaceChild(frag, t); }
      });
    };
    (zones.length ? zones : [root]).forEach(walker);
  }
  const tipEl = document.createElement("div"); tipEl.className = "gl-tip"; tipEl.setAttribute("role", "tooltip"); document.body.appendChild(tipEl);
  let tipFor = null;
  function showTip(ab) {
    const g = G.find(x => x.t === ab.dataset.term);
    tipEl.innerHTML = g ? `<b>${esc(g.t)}</b>${esc(g.d)}` : esc(ab.dataset.def || "");
    const r = ab.getBoundingClientRect(); tipEl.style.left = "0px"; tipEl.style.top = "0px"; tipEl.classList.add("show");
    const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    let x = Math.min(innerWidth - w - 10, Math.max(10, r.left + r.width / 2 - w / 2)), y = r.top - h - 10; if (y < 10) y = r.bottom + 10;
    tipEl.style.left = x + "px"; tipEl.style.top = y + "px"; tipFor = ab;
  }
  const hideTip = () => { tipEl.classList.remove("show"); tipFor = null; };
  document.addEventListener("mouseover", e => { const a = e.target.closest("abbr.gl"); if (a) showTip(a); else if (tipFor && !e.target.closest(".gl-tip")) hideTip(); });
  document.addEventListener("focusin", e => { const a = e.target.closest("abbr.gl"); if (a) showTip(a); });
  document.addEventListener("focusout", e => { if (e.target.closest("abbr.gl")) hideTip(); });
  document.addEventListener("click", e => { const a = e.target.closest("abbr.gl"); if (a) { e.preventDefault(); tipFor === a ? hideTip() : showTip(a); } else hideTip(); });
  addEventListener("scroll", hideTip, { passive: true });

  function glossCurrent() { const v = $(".view:not([hidden])"); if (v && !/^(glossary|pricing)$/.test(v.dataset.view)) glossify(v); }
  addEventListener("hashchange", () => setTimeout(glossCurrent, 30));

  // data-price fills
  const fillPrices = () => $$("[data-price]").forEach(el => { el.textContent = money(pr(el.dataset.price)); });
  fillPrices(); O.onTier.push(fillPrices);

  // Which service do I need?
  const NEEDS = [
    { q: "I want to check that my plasmid or PCR product has the right sequence.", a: "You need <b>Sanger sequencing</b>. It's cheap and fast (next-day results). Use the template helper to work out how much DNA to send.", links: [["sanger", "Go to Sanger"], ["tool:sanger", "Template helper"]] },
    { q: "I have blood samples and need DNA, RNA, plasma or serum from them.", a: "You need <b>Sample Processing</b>. Use purple-top EDTA tubes for DNA and PAXgene tubes for RNA. Tell staff if it's for plasma, serum or buffy coat.", links: [["processing", "Go to Sample Processing"]] },
    { q: "I have DNA or RNA and want to read many genes, a whole genome, or see which genes are active.", a: "You need <b>Library Prep + NGS</b>. We make the library and sequence it. First check that your sample meets the requirements.", links: [["libprep", "Go to Library Prep"], ["tool:ready", "Is my sample ready?"]] },
    { q: "I already made my own sequencing library and just need it run.", a: "You need <b>Sequencing Only</b>. Pick a flow cell size based on how many reads you need.", links: [["seqonly", "Go to Sequencing Only"], ["tool:flowcell", "Flow cell finder"]] },
    { q: "I want to measure how much DNA/RNA I have, or check that it's intact.", a: "Use our <b>QC instruments</b>: Qubit for amount, TapeStation for size and integrity. You can use them yourself after training, or our staff can run them.", links: [["instruments", "See instruments"], ["tool:tape", "ScreenTape picker"]] },
    { q: "I study inherited eye disease and want to test many eye-disease genes at once.", a: "Look at the <b>GEDi panel</b>, our eye-disease gene panel (6-sample minimum, 5 µg DNA).", links: [["libprep", "GEDi requirements"]] },
    { q: "Honestly, I'm not sure yet.", a: "That's fine. The <b>project planner</b> asks 3 simple questions, or you can email us and we'll help you plan.", links: [["planner", "Open the planner"], ["mail", "Email the core"]] }
  ];
  const linkHTML = ([to, txt]) => to === "mail" ? `<a href="mailto:${S.email}">${txt} →</a>` : to.startsWith("tool:") ? `<button class="linkish" data-tool="${to.slice(5)}">${txt} →</button>` : `<a href="#${to}" data-go="${to}">${txt} →</a>`;
  if ($("#needGrid")) {
    $("#needGrid").innerHTML = NEEDS.map((n, i) => `<div class="need" role="button" tabindex="0" data-need="${i}"><q>${n.q}</q><div class="ans">${n.a}<div>${n.links.map(linkHTML).join("")}</div></div></div>`).join("");
    $("#needGrid").addEventListener("click", e => { if (e.target.closest("a,button")) return; const c = e.target.closest("[data-need]"); if (c) { $$(".need.on").forEach(x => x !== c && x.classList.remove("on")); c.classList.toggle("on"); } });
    $("#needGrid").addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.dataset.need != null) { e.preventDefault(); e.target.click(); } });
  }
  const JOURNEY = [
    { h: "Plan", p: "Work out which service you need and roughly what it costs. Talking to us early saves time and money.", links: [["planner", "Project planner"], ["mail", "Email the core"]] },
    { h: "Prepare & check", p: "Prepare your samples to the requirements, label them and fill in the submission form.", links: [["tool:ready", "Is my sample ready?"], ["tool:cl-sanger", "Sanger checklist"], ["tool:cl-ngs", "NGS checklist"]] },
    { h: "Order on MGB", p: "Place the order on the MGB core site and enter your fund number (ask your PI or lab manager for it).", links: [["order", "Order on MGB"]] },
    { h: "Drop off", p: "Room 822, 8th floor, Mass Eye and Ear, or Room 364, Schepens.", links: [["find", "How to find us"]] },
    { h: "Get results", p: "Sanger: trace files the next business day. NGS: FASTQ files by secure link, plus analysis on request.", links: [["ngs", "Data & analysis"]] }
  ];
  if ($("#journey")) $("#journey").innerHTML = JOURNEY.map((j, i) => `<div class="jstep"><span class="jn">${i + 1}</span><h3>${j.h}</h3><p>${j.p}</p>${j.links.map(l => l[0] === "order" ? `<a href="${S.orderUrl}" target="_blank" rel="noopener">${l[1]} ↗</a>` : linkHTML(l)).join("")}</div>`).join("");

  // Glossary page
  function renderGloss() {
    const q = ($("#glossSearch").value || "").toLowerCase().trim();
    const list = G.slice().sort((a, b) => a.t.localeCompare(b.t, "en", { sensitivity: "base" })).filter(g => !q || (g.t + " " + g.d + " " + (g.a || []).join(" ")).toLowerCase().includes(q));
    $("#glossList").innerHTML = list.map(g => `<div class="gterm" id="g-${g.t.replace(/\W+/g, "-")}"><b>${esc(g.t)}</b><p>${esc(g.d)}</p></div>`).join("") || `<p class="muted">No term found. <button class="chip" data-open-chat>Ask the assistant</button></p>`;
    const letters = new Set(list.map(g => g.t[0].toUpperCase()));
    $("#glossAZ").innerHTML = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(L => `<button data-az="${L}" ${letters.has(L) ? "" : "disabled"}>${L}</button>`).join("");
  }
  if ($("#glossSearch")) {
    $("#glossSearch").addEventListener("input", renderGloss); renderGloss();
    $("#glossAZ").addEventListener("click", e => { const b = e.target.closest("[data-az]"); if (!b) return; const el = $$(".gterm").find(x => x.textContent.trim()[0].toUpperCase() === b.dataset.az); if (el) { el.scrollIntoView({ behavior: "smooth", block: "start" }); el.classList.remove("hl"); void el.offsetWidth; el.classList.add("hl"); } });
  }
  // add new pages + glossary terms to search
  G.forEach(g => IDX.push({ k: "Term", c: "i", t: g.t, sub: g.d.slice(0, 90) + (g.d.length > 90 ? "…" : ""), h: (g.t + " " + (g.a || []).join(" ") + " meaning define what is").toLowerCase(), act: () => { location.hash = "glossary"; setTimeout(() => { const s = $("#glossSearch"); s.value = g.t; renderGloss(); }, 60); } }));

  // assistant: answer "what is X" from the glossary
  const _ask = O.ask;
  O.ask = q => _ask(q);
  const form = $("#chatForm");
  form.addEventListener("submit", e => {
    const v = ($("#chatInput").value || "").trim(); const m = v.match(/^(what\s+(is|are|does)|define|meaning of|what's)\s+(an?\s+|the\s+)?(.+?)(\s+mean)?\??$/i);
    if (!m) return;
    const g = defOf[m[4].toLowerCase()] || G.find(x => m[4].toLowerCase().includes(x.t.toLowerCase()));
    if (!g) return;
    e.preventDefault(); e.stopImmediatePropagation(); $("#chatInput").value = "";
    const body = $("#chatBody"), me = document.createElement("div"); me.className = "msg me"; me.textContent = v; body.appendChild(me);
    const bot = document.createElement("div"); bot.className = "msg bot"; bot.innerHTML = `<b>${esc(g.t)}</b>: ${esc(g.d)}<div><a href="#glossary" data-go="glossary">See the full glossary →</a></div>`;
    setTimeout(() => { body.appendChild(bot); body.scrollTop = body.scrollHeight; }, 300);
  }, true);

  /* =============== 9. HOME PHOTO HUB HELIX =============== */
  (function hubHelix() {
    const c = $("#hubHelix"); if (!c) return; const ctx = c.getContext("2d");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w, h, t = 0, hot = null;
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    size(); addEventListener("resize", size);
    const tiles = $$("#hub .hub-tile");
    tiles.forEach(el => { el.addEventListener("mouseenter", () => { hot = el; }); el.addEventListener("mouseleave", () => { hot = null; }); el.addEventListener("focus", () => { hot = el; }); el.addEventListener("blur", () => { hot = null; }); });
    function rowsY() { const r = c.getBoundingClientRect(); return tiles.map(el => { const b = el.getBoundingClientRect(); return { y: b.top + b.height / 2 - r.top, left: el.closest(".left") != null, el }; }); }
    function draw() {
      if (!w || !h) size();
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, amp = Math.min(46, w * .32), rows = rowsY();
      // branches to every tile (faint), hovered one bright
      rows.forEach(rw => {
        const on = rw.el === hot;
        ctx.strokeStyle = on ? "#8fd0ff" : "rgba(255,255,255,.18)"; ctx.lineWidth = on ? 3 : 2;
        ctx.beginPath(); ctx.moveTo(cx, rw.y); ctx.lineTo(rw.left ? 0 : w, rw.y); ctx.stroke();
        ctx.fillStyle = on ? "#8fd0ff" : "rgba(255,255,255,.45)"; ctx.beginPath(); ctx.arc(cx, rw.y, on ? 7 : 4, 0, 7); ctx.fill();
      });
      const step = 12;
      for (let y = 0; y < h; y += step) {
        const ph = y * .035 + t, x1 = cx + Math.sin(ph) * amp, x2 = cx + Math.sin(ph + Math.PI) * amp, z = Math.cos(ph);
        const near = hot ? Math.max(0, 1 - Math.abs(rows.find(r => r.el === hot).y - y) / 70) : 0;
        if ((y / step) % 2 === 0) { ctx.strokeStyle = `rgba(${near > 0 ? "143,208,255" : "255,255,255"},${.12 + .18 * Math.abs(z) + near * .6})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke(); }
        [[x1, z], [x2, -z]].forEach(([x, zz], k) => { ctx.globalAlpha = .4 + .5 * (zz + 1) / 2 + near * .3; ctx.fillStyle = near > .2 ? "#8fd0ff" : (k ? "#3aa0ff" : "#ffffff"); ctx.beginPath(); ctx.arc(x, y, 2.4 + 2.4 * (zz + 1) / 2 + near * 1.5, 0, 7); ctx.fill(); });
        ctx.globalAlpha = 1;
      }
      t += hot ? .03 : .012;
      if (!reduce) requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  })();


  /* =============== 10. PICTORIAL DROP-OFF GUIDES (flyer style) =============== */
  const FLY = {
    sanger: { title: "Sanger submission", steps: [
      { a: "tubes", h: "Prepare", p: "10 µL template + 10 µL primer (3.2 pmol) per tube. Strip tubes for fewer than 48 samples; a 96-well plate for more (leave H12 empty)." },
      { a: "label", h: "Label", p: "Write the Sample ID on each lid, e.g. HS_M13_1F. Underscores only, no spaces." },
      { a: "order", h: "Order", p: "Place the order on the MGB core site with your fund number, then print the submission form.", order: true },
      { a: "bag", h: "Bag it", p: "Put the tubes or plate and the printed form in a bag. No loose tubes; spare bags are by the bin." },
      { a: "freezer", h: "Drop off", p: "Room 822, 8th floor, Mass Eye and Ear (elevators at the back): bin labeled Sanger. Or Room 364, 3rd floor, Schepens Eye Research Institute. Extra bags are on the rolling cart beside the freezer.", dates: true, walk: true },
      { a: "clock", h: "Get results", p: "Drop off by 9:00 AM: results the next business day. Drop off by 4:00 PM: results after 1 business day.", dates: true }
    ] },
    ngs: { title: "NGS submission", steps: [
      { a: "check", h: "Check", p: "At least 10 µL, with the amount and volume in the requirements table. Use the readiness checker if unsure.", tool: "ready" },
      { a: "label", h: "Label", p: "Sample IDs as Initials_001 (e.g. HS_001), matching the submission form.", tool: "ids" },
      { a: "order", h: "Order", p: "Place the order on the MGB core site with your fund number and fill in the Sample Submission Form.", order: true },
      { a: "bag", h: "Bag it", p: "Bag the tubes with a printed copy of the form. Email TapeStation or Bioanalyzer traces if you have them." },
      { a: "freezer", h: "Drop off", p: "Room 822, 8th floor, Mass Eye and Ear, or Room 364, 3rd floor, Schepens. Amplicon: Tuesdays by 11 AM · WGS: 1st & 3rd Monday by 11 AM · RNA-seq: 2nd & 4th Monday by 11 AM · Sequencing only: anytime.", dates: true },
      { a: "results", h: "Get data", p: "FASTQ files delivered by secure link or Dropbox. Custom analysis through MBC on request." }
    ] },
    blood: { title: "Blood sample drop-off", steps: [
      { a: "bloodtube", h: "Collect", p: "Purple-top EDTA tubes for DNA; PAXgene tubes for RNA." },
      { a: "order", h: "Order", p: "Place the order on the MGB core site with your fund number.", order: true },
      { a: "sheet", h: "Fill the sheet", p: "Complete the sample drop-off sheet with all requested information." },
      { a: "fridge", h: "Drop off", p: "Room 822, 8th floor, Mass Eye and Ear, Monday–Friday 9:00 AM – 4:30 PM." },
      { a: "bell", h: "Plasma / serum / buffy?", p: "Tell staff right away. These are processed on arrival, ideally within 1 hour of the draw." }
    ] }
  };
  function renderFlyer(box) {
    const F = FLY[box.dataset.flyer]; if (!F) return;
    const i = +(box.dataset.i || 0), st = F.steps[i];
    box.innerHTML = `<div class="flyer">
      <div class="fl-strip">${F.steps.map((x, j) => `<button class="fl-step ${j === i ? "on" : j < i ? "done" : ""}" data-fl="${j}" aria-label="Step ${j + 1}: ${esc(x.h)}"><span class="fl-pic">${ILLUS[x.a] || ""}</span><span class="fl-n">${j + 1}</span><b>${esc(x.h)}</b></button>`).join("")}</div>
      <div class="fl-detail">
        <div class="fl-big">${ILLUS[st.a] || ""}</div>
        <div class="fl-txt"><span class="fl-count">Step ${i + 1} of ${F.steps.length}</span><h3>${esc(st.h)}</h3><p>${st.p}</p>
          <div class="cart-actions">${st.order ? `<a class="btn btn-primary" target="_blank" rel="noopener" href="${S.orderUrl}">Order on MGB ↗</a>` : ""}${st.dates ? `<button class="btn btn-primary" data-open-dates>📅 Next submission dates</button>` : ""}${st.tool ? `<button class="btn btn-ghost-dark" data-tool="${st.tool}">Open tool →</button>` : ""}${st.walk || /Drop off/.test(st.h) ? `<a class="btn btn-ghost-dark" href="#find" data-go="find">📍 Walk me there</a>` : ""}</div>
          <div class="fl-nav"><button class="btn btn-ghost-dark" data-flmove="-1" ${i ? "" : "disabled"}>← Back</button><button class="btn btn-primary" data-flmove="1">${i === F.steps.length - 1 ? "Start over" : "Next step →"}</button><button class="btn btn-ghost-dark fl-print" data-flprint>🖨 Print guide</button></div>
        </div>
      </div>
      <div class="fl-printable">${F.steps.map((x, j) => `<div class="fl-pcard">${ILLUS[x.a] || ""}<b>${j + 1}. ${esc(x.h)}</b><p>${x.p}</p></div>`).join("")}</div>
    </div>`;
  }
  $$("[data-flyer]").forEach(renderFlyer);
  document.addEventListener("click", e => {
    const box = e.target.closest("[data-flyer]"); if (!box) return;
    const st = e.target.closest("[data-fl]"), mv = e.target.closest("[data-flmove]");
    const n = FLY[box.dataset.flyer].steps.length;
    if (st) { box.dataset.i = st.dataset.fl; renderFlyer(box); }
    if (mv) { box.dataset.i = ((+(box.dataset.i || 0) + +mv.dataset.flmove) % n + n) % n; renderFlyer(box); }
    if (e.target.closest("[data-flprint]")) { $$(".flyer.printing").forEach(x => x.classList.remove("printing")); $(".flyer", box).classList.add("printing"); document.body.classList.add("print-flyer"); try { window.print(); } catch (_) {} setTimeout(() => document.body.classList.remove("print-flyer"), 500); }
  });

  /* =============== 11. NEXT SUBMISSION DATES =============== */
  function nextRuleDates(sc, count) {
    const C = window.OGI_CAL, { date, mins } = C.nyToday(), out = []; const d = new Date(date);
    for (let i = 0; i < 120 && out.length < count; i++) {
      const dow = d.getUTCDay(), nth = Math.ceil(d.getUTCDate() / 7);
      if (sc.days.includes(dow) && (!sc.nth || sc.nth.includes(nth)) && C.isBiz(d) && (i > 0 || mins < sc.cut))
        out.push({ day: new Date(d), today: i === 0, left: i === 0 ? sc.cut - mins : null });
      d.setUTCDate(d.getUTCDate() + 1);
    }
    return out;
  }
  const left = m => (m >= 60 ? Math.floor(m / 60) + " h " : "") + (m % 60) + " min left";
  function schedHTML(compact) {
    const C = window.OGI_CAL; if (!C) return "";
    return S.schedules.map(sc => {
      let nx = "";
      if (sc.sanger) {
        const slots = C.sangerSlots(8);
        nx = S.sangerCutoffs.map(c => slots.find(x => x.c === c)).sort((p, q) => p.day - q.day || p.c.min - q.c.min).map(s => { const c = s.c; return `<div class="nx"><span>${s.today ? "Today" : C.fmtD(s.day, true)} by ${c.label}</span><em>→ results ${C.fmtD(s.res, true)}</em>${s.today ? `<i class="lft">${left(s.left)}</i>` : ""}</div>`; }).join("");
      } else if (sc.anytime) nx = `<div class="nx"><span>Any day</span><em>Monday–Friday, 9:00 AM – 4:30 PM</em></div>`;
      else {
        const ds = nextRuleDates(sc, compact ? 1 : 3);
        nx = ds.map((x, i) => `<div class="nx ${i ? "later" : ""}"><span>${x.today ? "Today" : C.fmtD(x.day, true)} by ${sc.t}</span>${x.today ? `<i class="lft">${left(x.left)}</i>` : ""}</div>`).join("");
      }
      return `<a class="sc sc-${sc.c}" href="#${sc.page}" data-go="${sc.page}"><h3>${sc.n}</h3><div class="sc-rule">${sc.rule}</div><div class="sc-next"><small>${sc.anytime ? "Drop off" : "Next drop-off"}</small>${nx}</div></a>`;
    }).join("");
  }
  const locsHTML = () => S.dropoff.map((l, i) => `<div class="loc"><span class="loc-n">${i + 1}</span><h3>${l.n}</h3><p class="loc-a">${l.addr}</p><ul>${l.tips.map(t => `<li>${t}</li>`).join("")}</ul></div>`).join("");
  function renderDates() {
    if ($("#datesBody")) $("#datesBody").innerHTML = schedHTML(false);
    if ($("#datesLocs")) $("#datesLocs").innerHTML = locsHTML();
    if ($("#datesNow")) $("#datesNow").textContent = "Worked out from today's date · Boston time · " + new Date().toLocaleString("en-US", { timeZone: "America/New_York", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  }
  function renderToday() {
    const el = $("#todayList"), C = window.OGI_CAL; if (!el || !C) return;
    const { date } = C.nyToday(), biz = C.isBiz(date);
    el.innerHTML = S.schedules.map(sc => {
      let state = "", sub = "", cls = "";
      if (sc.sanger) {
        const today = C.sangerSlots(4).filter(x => x.today).sort((p, q) => p.left - q.left);
        if (today.length) { const t = today[0]; state = `Today by ${t.c.label} · ${left(t.left)}`; sub = `Results ${C.fmtD(t.res, true)}`; cls = t.left < 60 ? "warn" : "ok"; }
        else { const n = C.sangerSlots(4).sort((p, q) => p.day - q.day || p.c.min - q.c.min)[0]; state = `Next: ${C.fmtD(n.day, true)} by ${n.c.label}`; sub = `Results ${C.fmtD(n.res, true)}`; }
      } else if (sc.anytime) { state = biz ? "Drop off any time today" : "Next weekday"; sub = "Monday–Friday, 9:00 AM – 4:30 PM"; cls = biz ? "ok" : ""; }
      else {
        const d = nextRuleDates(sc, 1)[0];
        if (d && d.today) { state = `Today by ${sc.t} · ${left(d.left)}`; cls = d.left < 60 ? "warn" : "ok"; sub = sc.rule; }
        else { state = d ? `Next: ${C.fmtD(d.day, true)} by ${sc.t}` : ""; sub = sc.rule; }
      }
      return `<a class="tl sc-${sc.c}" href="#${sc.page}" data-go="${sc.page}"><b>${sc.n}</b><span class="${cls}">${state}</span><small>${sub}</small></a>`;
    }).join("") + (() => { const { mins } = C.nyToday(), open = biz && mins >= 540 && mins < 990; return `<a class="tl sc-b" href="#processing" data-go="processing"><b>Sample processing</b><span class="${open ? "ok" : ""}">${open ? "Accepting samples now" : "Next weekday, 9:00 AM"}</span><small>Blood: tell staff for plasma, serum or buffy coat</small></a>`; })();
  }
  function renderFindTimes() {
    const el = $("#findTimes"), C = window.OGI_CAL; if (!el || !C) return;
    const rows = S.schedules.map(sc => {
      let nx = "";
      if (sc.sanger) { const s1 = C.sangerSlots(4).sort((p, q) => p.day - q.day || p.c.min - q.c.min)[0]; nx = `${s1.today ? "Today" : C.fmtD(s1.day)} by ${s1.c.label}`; }
      else if (sc.anytime) nx = "Any weekday";
      else { const d = nextRuleDates(sc, 1)[0]; nx = d ? `${d.today ? "Today" : C.fmtD(d.day)} by ${sc.t}` : ""; }
      const rule = sc.sanger ? "By 9 AM: next business day · By 4 PM: after 1 business day" : sc.rule;
      return `<a class="ft sc-${sc.c}" href="#${sc.page}" data-go="${sc.page}"><b>${sc.n}</b><span>${rule}</span><em>Next: ${nx}</em></a>`;
    });
    rows.push(`<a class="ft sc-b" href="#processing" data-go="processing"><b>Sample processing</b><span>Monday–Friday, 9:00 AM – 4:30 PM. Tell staff for plasma, serum or buffy coat.</span><em>Room 822</em></a>`);
    el.innerHTML = rows.join("");
  }
  function renderHomeDates() { const h = $("#homeDates"); if (h) h.innerHTML = schedHTML(true); const f = $("#findLocs"); if (f && !f.innerHTML) f.innerHTML = locsHTML(); }
  renderHomeDates(); renderFindTimes(); renderToday(); setInterval(() => { renderHomeDates(); renderFindTimes(); renderToday(); if (!$("#datesModal").hidden) renderDates(); }, 60000);
  $("#datesModal").addEventListener("click", e => { if (e.target.closest(".sc")) closeDates(); });
  const openDates = () => { renderDates(); $("#datesModal").hidden = false; };
  const closeDates = () => { $("#datesModal").hidden = true; };
  document.addEventListener("click", e => {
    if (e.target.closest("[data-open-dates]")) { e.preventDefault(); openDates(); }
    if (e.target.closest("[data-close-dates]") || e.target.id === "datesModal") closeDates();
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeDates(); });

  /* =============== 12. BACK / BREADCRUMB NAVIGATION =============== */
  const NAMES = { about: "About Us", processing: "Sample Processing", sequencing: "Sequencing", sanger: "Sanger", ngs: "NGS", seqonly: "Sequencing Only", libprep: "Library Prep", instruments: "Instrumentation", pricing: "Pricing", tools: "Lab Tools", planner: "Project Planner", find: "Find Us", contact: "Contact" };
  const PARENT = { sanger: "sequencing", ngs: "sequencing", seqonly: "ngs", libprep: "ngs" };
  $$(".view").forEach(v => {
    const name = v.dataset.view, ph = $(".page-hero .wrap", v); if (!ph || name === "home") return;
    const chain = []; let p = PARENT[name]; while (p) { chain.unshift(p); p = PARENT[p]; }
    ph.insertAdjacentHTML("afterbegin", `<nav class="crumbs" aria-label="Breadcrumb"><a href="#home" data-go="home" class="back-btn">🏠 Home</a><span class="crumb-trail">${chain.map(c => `<a href="#${c}" data-go="${c}">${NAMES[c]}</a> › `).join("")}<span>${NAMES[name] || ""}</span></span></nav>`);
    if (["processing", "sequencing", "sanger", "ngs", "seqonly", "libprep", "instruments", "planner", "tools"].includes(name)) ph.insertAdjacentHTML("beforeend", `<div class="hero-actions"><a class="btn btn-order-big" target="_blank" rel="noopener" href="${S.orderUrl}">🛒 Order on MGB ↗</a><a class="btn btn-ghost" href="#pricing" data-go="pricing">💲 Estimate cost</a><button class="btn btn-ghost" data-open-dates>📅 Next drop-off dates</button></div>`);
    v.insertAdjacentHTML("beforeend", `<div class="wrap page-end"><a href="#home" data-go="home" class="btn btn-ghost-dark">🏠 Back to Home</a>${chain.length ? `<a href="#${chain[chain.length - 1]}" data-go="${chain[chain.length - 1]}" class="btn btn-ghost-dark">← ${NAMES[chain[chain.length - 1]]}</a>` : ""}<a href="#top" class="btn btn-ghost-dark" data-top>↑ Top of page</a></div>`);
  });
  document.addEventListener("click", e => { if (e.target.closest("[data-top]")) { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); } });

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-play]"); if (!b) return;
    const v = b.closest("[data-yt]"), id = v.dataset.yt, th = $(".vid-thumb", v);
    th.outerHTML = `<div class="ratio"><iframe src="https://www.youtube.com/embed/${id}?autoplay=1" title="Illumina video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`;
    b.remove();
  });
  $$(".vid-thumb").forEach(t => t.addEventListener("click", () => { const b = $("[data-play]", t.closest(".vid")); if (b) b.click(); }));
  window.dispatchEvent(new Event("ogi:ready"));
  setTimeout(glossCurrent, 60);
})();
