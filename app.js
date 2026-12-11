/* OGI Genomics Core — site behaviour. Content lives in data.js. */
(function () {
  "use strict";
  const S = window.SITE, KB = window.KB;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = v => v == null ? "—" : "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const store = {
    get(k, d) { try { const v = localStorage.getItem("ogi_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("ogi_" + k, JSON.stringify(v)); } catch (e) {} }
  };
  function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove("show"), 2200); }
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (_) {} ta.remove(); }
    toast(msg || "Copied");
  }

  /* ---------- global links & static text ---------- */
  $$("[data-order]").forEach(a => { a.href = S.orderUrl; });
  $("#ackText").textContent = "“" + S.acknowledgement + "”";
  $("#ackText2").textContent = "“" + S.acknowledgement + "”";
  $$("[data-ack]").forEach(el => { el.textContent = "“" + S.acknowledgement + "”"; });
  $("#yr").textContent = new Date().getFullYear();
  const mbc = $("#mbcEmail"); mbc.href = "mailto:" + S.bioinformatics.email; mbc.textContent = S.bioinformatics.email;
  document.addEventListener("click", e => {
    if (e.target.closest(".copy-ack")) copy(S.acknowledgement, "Acknowledgement copied");
    if (e.target.closest("[data-open-chat]")) openChat();
  });

  /* ---------- sidebar ---------- */
  const sideHTML = () => `
    <div class="side-card side-order">
      <h4>Order &amp; billing</h4>
      <p>Orders, instrument booking and fund numbers are handled on the MGB core site.</p>
      <a class="btn btn-light" target="_blank" rel="noopener" href="${S.orderUrl}">Order on MGB ↗</a>
    </div>
    <div class="side-card side-nav">
      <h4>Genomics Core</h4>
      <a href="#home" data-go="home">🏠 Home</a>
      <a href="#about" data-go="about">About us</a>
      <a href="#processing" data-go="processing">Sample processing</a>
      <a href="#sequencing" data-go="sequencing">Sequencing</a>
      <a class="sub" href="#sanger" data-go="sanger">Sanger</a>
      <a class="sub" href="#ngs" data-go="ngs">NGS</a>
      <a class="sub" href="#seqonly" data-go="seqonly">Sequencing only</a>
      <a class="sub" href="#libprep" data-go="libprep">Library prep</a>
      <a href="#instruments" data-go="instruments">Instrumentation</a>
      <a href="#pricing" data-go="pricing">Pricing &amp; estimator</a>
      <a href="#tools" data-go="tools">Free lab tools</a>
    </div>
    <div class="side-card">
      <h4>Core staff</h4>
      ${S.staff.map(p => `<div class="side-person"><b>${esc(p.name)}</b>${esc(p.role)}</div>`).join("")}
    </div>
    <div class="side-card">
      <h4>Contact us</h4>
      <p><a href="mailto:${S.email}">${S.email}</a></p>
      <p>${S.address.map(esc).join("<br>")}</p>
    </div>
`;
  $$("[data-sidebar]").forEach(el => { el.innerHTML = sideHTML(); });

  /* ---------- router ---------- */
  const views = $$(".view").map(v => v.dataset.view);
  const parentOf = { sanger: "sequencing", ngs: "sequencing", seqonly: "sequencing", libprep: "sequencing", pricing: "planner" };
  function show(name, scroll = true) {
    if (!views.includes(name)) name = "home";
    $$(".view").forEach(v => { v.hidden = v.dataset.view !== name; });
    $$("[data-go]").forEach(a => {
      const g = a.dataset.go;
      a.classList.toggle("active", g === name || (a.closest(".nav") && g === parentOf[name]));
    });
    const titles = { home: "About", processing: "Sample Processing", sequencing: "Sequencing", sanger: "Sanger Sequencing", ngs: "NGS Sequencing", seqonly: "Sequencing Only", libprep: "Library Preparation", instruments: "Instrumentation", pricing: "Pricing & Cost Estimator", tools: "Lab Tools", contact: "Contact", about: "About Us", planner: "Project Planner", find: "How to Find Us", start: "Start Here", glossary: "Glossary" };
    document.title = (titles[name] || "About") + " | OGI Genomics Core · Mass Eye and Ear";
    $$(`#v-${name} iframe`).forEach(f => { if (!f.getAttribute("src")) f.src = f.dataset.src || S.youtubeSBS; });
    $(".nav").classList.remove("open"); $(".burger").setAttribute("aria-expanded", "false");
    if (scroll) window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    observeReveals();
  }
  window.addEventListener("hashchange", () => show(location.hash.slice(1)));
  document.addEventListener("click", e => {
    const a = e.target.closest("a[data-go]");
    if (a && a.getAttribute("href") === location.hash) { e.preventDefault(); show(a.dataset.go); }
  });

  /* ---------- header ---------- */
  window.addEventListener("scroll", () => $(".header").classList.toggle("scrolled", scrollY > 10), { passive: true });
  $(".burger").addEventListener("click", () => { const n = $(".nav"); n.classList.toggle("open"); $(".burger").setAttribute("aria-expanded", n.classList.contains("open")); });

  /* ---------- reveal on scroll ---------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .08 }) : null;
  function observeReveals() { $$(".view:not([hidden]) .reveal:not(.in)").forEach(el => io ? io.observe(el) : el.classList.add("in")); }

  /* ---------- counters ---------- */
  const cio = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || "", start = end > 1900 ? end - 40 : 0, t0 = performance.now();
    (function tick(t) { const p = Math.min(1, (t - t0) / 1200), v = start + (end - start) * (1 - Math.pow(1 - p, 3)); el.textContent = v.toFixed(dec) + (p === 1 ? suf : ""); if (p < 1) requestAnimationFrame(tick); })(t0);
  }), { threshold: .5 }) : null;
  if (cio) $$("[data-count]").forEach(el => cio.observe(el));

  /* ---------- hours / today ---------- */
  function nyNow() {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "numeric", minute: "numeric", hour12: false, year: "numeric", month: "short", day: "numeric" }).formatToParts(new Date());
    const g = t => (parts.find(p => p.type === t) || {}).value;
    const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday"));
    return { wd, h: +g("hour") % 24, m: +g("minute"), label: `${g("weekday")}, ${g("month")} ${g("day")}` };
  }
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const nextBiz = wd => { let d = (wd + 1) % 7; while (d === 0 || d === 6) d = (d + 1) % 7; return d; };
  const fmtLeft = mins => mins >= 60 ? `${Math.floor(mins / 60)} h ${mins % 60} min` : `${mins} min`;
  /* business-day calendar (Boston time, holidays from data.js) */
  const ymd = d => d.toISOString().slice(0, 10);
  const isBiz = d => { const w = d.getUTCDay(); return w > 0 && w < 6 && !(S.holidays || []).includes(ymd(d)); };
  const addBiz = (d, n) => { const x = new Date(d); while (n > 0) { x.setUTCDate(x.getUTCDate() + 1); if (isBiz(x)) n--; } return x; };
  const fmtD = (d, long) => d.toLocaleDateString("en-US", { timeZone: "UTC", weekday: long ? "long" : "short", month: "short", day: "numeric" });
  function nyToday() {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    const g = t => +(parts.find(p => p.type === t) || {}).value;
    return { date: new Date(Date.UTC(g("year"), g("month") - 1, g("day"), 12)), mins: (g("hour") % 24) * 60 + g("minute") };
  }
  /* next submission slots: [{day, cutoff, results}] */
  function sangerSlots(count) {
    const { date, mins } = nyToday(), out = []; let d = new Date(date), first = true;
    while (out.length < count) {
      if (isBiz(d)) S.sangerCutoffs.forEach(c => { if (!first || mins < c.min) out.push({ day: new Date(d), c, res: addBiz(d, c.days), today: first, left: first ? c.min - mins : null }); });
      d.setUTCDate(d.getUTCDate() + 1); first = false;
    }
    return out.slice(0, count);
  }
  window.OGI_CAL = { sangerSlots, fmtD, nyToday, isBiz };
  function updateStatus() {
    const n = nyNow(), { date, mins } = nyToday(), biz = isBiz(date);
    const open = biz && mins >= 540 && mins < 990;
    const pill = $("#statusPill"); pill.classList.toggle("open", open);
    $("#statusText").textContent = open ? "Drop-off open now" : "Drop-off closed";
    $("#todayDate").textContent = n.label + " · Boston time";
    const ds = $("#dropStatus"), dsub = $("#dropSub");
    if (open) { ds.textContent = "Open now"; ds.className = "ok"; dsub.textContent = `Closes 4:30 PM (${fmtLeft(990 - mins)} left)`; }
    else { ds.textContent = "Closed"; ds.className = "bad"; let d = new Date(date); if (!(biz && mins < 540)) do { d.setUTCDate(d.getUTCDate() + 1); } while (!isBiz(d)); dsub.textContent = `Opens ${ymd(d) === ymd(date) ? "today" : fmtD(d, true)} at 9:00 AM`; }
    S.sangerCutoffs.forEach((c, i) => {
      const st = $(i ? "#sangerStatus2" : "#sangerStatus"), sub = $(i ? "#sangerSub2" : "#sangerSub"); if (!st) return;
      const slot = sangerSlots(12).find(x => x.c === c);
      if (slot.today) { st.textContent = fmtLeft(slot.left) + " left"; st.className = slot.left < 60 ? "warn" : "ok"; }
      else { st.textContent = "Next: " + fmtD(slot.day) + ", " + c.label; st.className = ""; }
      sub.textContent = "Results " + fmtD(slot.res, true);
    });
  }
  updateStatus(); setInterval(updateStatus, 30000);

  /* ---------- DNA helix hero ---------- */
  (function helix() {
    const c = $("#helix"); if (!c) return; const ctx = c.getContext("2d");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w, h, dpr, t = 0, mx = .5;
    function size() { dpr = Math.min(2, devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    c.parentElement.addEventListener("mousemove", e => { const r = c.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; });
    const cols = ["#8fd0ff", "#ffffff", "#3aa0ff", "#bfe6ff"];
    function draw() {
      ctx.clearRect(0, 0, w, h);
      const n = Math.ceil(w / 16), amp = h * .22, cy = h * .55, speed = .6 + mx * .8;
      for (let i = 0; i < n; i++) {
        const x = i * 16 + 8, ph = i * .23 + t * speed;
        const y1 = cy + Math.sin(ph) * amp, y2 = cy + Math.sin(ph + Math.PI) * amp;
        const z1 = Math.cos(ph), z2 = -z1;
        if (i % 2 === 0) { ctx.strokeStyle = `rgba(255,255,255,${.08 + .1 * Math.abs(z1)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke(); }
        [[y1, z1], [y2, z2]].forEach(([y, z], k) => { ctx.fillStyle = cols[(i + k) % 4]; ctx.globalAlpha = .35 + .5 * (z + 1) / 2; ctx.beginPath(); ctx.arc(x, y, 2 + 2.2 * (z + 1) / 2, 0, 7); ctx.fill(); });
        ctx.globalAlpha = 1;
      }
      t += .012; if (!reduce) requestAnimationFrame(draw);
    }
    draw();
  })();

  /* ---------- price tables ---------- */
  let tier = store.get("tier", 0);
  function setTier(i) { tier = i; store.set("tier", i); renderPriceTables(); renderCatalog(); renderCart(); renderTierToggle(); runFC(); }
  function renderPriceTables() {
    $$("[data-pricetable]").forEach(box => {
      const rows = S.prices.filter(p => p.cat === box.dataset.pricetable);
      box.innerHTML = `<div class="price-bar"><div class="tier-mini">${S.tiers.map((t, i) => `<button data-tier="${i}" class="${i === tier ? "on" : ""}">${t}</button>`).join("")}</div><div class="price-acts"><a class="btn btn-ghost-dark" href="#pricing" data-go="pricing">💲 Estimate cost</a><a class="btn btn-primary" target="_blank" rel="noopener" href="${S.orderUrl}">🛒 Order on MGB ↗</a></div></div>
      <div class="tbl-wrap"><table class="tbl ptable"><thead><tr><th>Service</th><th>Unit</th>${S.tiers.map((t, i) => `<th class="num">${t}</th>`).join("")}<th></th></tr></thead><tbody>
      ${rows.map(r => `<tr><td>${esc(r.name)}</td><td>${r.unit}</td>${r.p.map((v, i) => `<td class="num ${v == null ? "na" : ""} ${i === tier ? "sel" : ""}">${v == null ? "N/A" : money(v)}</td>`).join("")}<td><button class="add" title="Add to estimate" aria-label="Add ${esc(r.name)} to estimate" data-add="${r.id}" ${r.p[tier] == null ? "disabled" : ""}>+</button></td></tr>`).join("")}
      </tbody></table></div>`;
    });
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-tier]"); if (b) setTier(+b.dataset.tier);
    const a = e.target.closest("[data-add]"); if (a) { addToCart(a.dataset.add); }
  });

  /* ---------- estimator ---------- */
  let cart = store.get("cart", []);
  const byId = id => S.prices.find(p => p.id === id);
  function renderTierToggle() { $("#tierToggle").innerHTML = S.tiers.map((t, i) => `<button role="radio" aria-checked="${i === tier}" class="${i === tier ? "on" : ""}" data-tier="${i}">${t}</button>`).join(""); }
  function renderCatalog() {
    const q = ($("#priceSearch").value || "").toLowerCase().trim();
    const cats = [...new Set(S.prices.map(p => p.cat))];
    $("#priceCatalog").innerHTML = cats.map(c => {
      const items = S.prices.filter(p => p.cat === c && (!q || (p.name + " " + p.cat).toLowerCase().includes(q)));
      if (!items.length) return "";
      return `<div class="cat"><h3>${c}</h3>${items.map(p => `<div class="svc"><div class="nm">${esc(p.name)}<small>per ${p.unit}${p.min ? ` · ${p.min}-sample minimum` : ""}</small></div><div class="pr">${p.p[tier] == null ? "N/A" : money(p.p[tier])}</div><button class="add" data-add="${p.id}" aria-label="Add ${esc(p.name)}" ${p.p[tier] == null ? "disabled" : ""}>+</button></div>`).join("")}</div>`;
    }).join("") || `<p class="muted">No services match “${esc(q)}”. <button class="chip" data-open-chat>Ask the assistant</button></p>`;
  }
  $("#priceSearch").addEventListener("input", renderCatalog);
  function addToCart(id, qty) {
    const p = byId(id); if (!p) return;
    const it = cart.find(c => c.id === id);
    if (it) it.q += qty || 1; else cart.push({ id, q: qty || p.min || 1 });
    store.set("cart", cart); renderCart(); toast("Added to estimate: " + p.name);
  }
  function cartTotal() { return cart.reduce((s, c) => s + (byId(c.id).p[tier] || 0) * c.q, 0); }
  function renderCart() {
    const box = $("#cartItems");
    if (!cart.length) { box.innerHTML = `<p class="muted">Add services with <b>+</b> to build an estimate.</p>`; }
    else box.innerHTML = cart.map((c, i) => {
      const p = byId(c.id), v = p.p[tier];
      return `<div class="ci"><div>${esc(p.name)}</div><button class="x" data-rm="${i}" aria-label="Remove">×</button>
      <div class="q"><input type="number" min="1" value="${c.q}" data-q="${i}" aria-label="Quantity"> × ${v == null ? "N/A" : money(v)} / ${p.unit}</div><div class="sub">${v == null ? "N/A" : money(v * c.q)}</div>
      ${p.min && c.q < p.min ? `<div class="minwarn">Minimum ${p.min} samples for this service.</div>` : ""}${v == null ? `<div class="minwarn">Not offered at the ${S.tiers[tier]} tier.</div>` : ""}</div>`;
    }).join("");
    $("#cartTotal").textContent = money(cartTotal());
    $("#mailEst").href = "mailto:" + S.email + "?subject=" + encodeURIComponent("Quote request: OGI Genomics Core") + "&body=" + encodeURIComponent(summary(true));
  }
  $("#cartItems").addEventListener("input", e => { const i = e.target.dataset.q; if (i != null) { cart[i].q = Math.max(1, parseInt(e.target.value) || 1); store.set("cart", cart); $("#cartTotal").textContent = money(cartTotal()); clearTimeout(renderCart._t); renderCart._t = setTimeout(renderCart, 600); } });
  $("#cartItems").addEventListener("click", e => { const i = e.target.dataset.rm; if (i != null) { cart.splice(+i, 1); store.set("cart", cart); renderCart(); } });
  function summary(forEmail) {
    const lines = cart.map(c => { const p = byId(c.id); return `- ${p.name}: ${c.q} ${p.unit}(s) × ${money(p.p[tier])} = ${money((p.p[tier] || 0) * c.q)}`; });
    let s = `OGI Genomics Core estimate (${S.tiers[tier]} pricing)\n${lines.join("\n") || "- (no services added)"}\nEstimated total: ${money(cartTotal())}\n`;
    if (forEmail) s = `Investigator name:\nPhone number:\nEmail address:\nProject details (as much as possible):\n\n` + s;
    return s;
  }
  $("#copyEst").addEventListener("click", () => copy(summary(false), "Estimate copied"));

  /* ---------- library requirements ---------- */
  function renderReqs() {
    const q = ($("#reqFilter").value || "").toLowerCase();
    $("#reqTable tbody").innerHTML = S.libraryReqs.filter(r => !q || Object.values(r).join(" ").toLowerCase().includes(q))
      .map(r => `<tr><td><b>${esc(r.app)}</b></td><td>${r.min}</td><td>${esc(r.kit)}</td><td>${r.mat}</td><td>${r.vol}</td><td>${r.insert}</td><td>${r.idx}</td></tr>`).join("") || `<tr><td colspan="7" class="muted">No match.</td></tr>`;
  }
  $("#reqFilter").addEventListener("input", renderReqs);

  /* ---------- instruments ---------- */
  const ICONS = {
    sanger: '<path d="M3 12h3l2-6 3 12 3-9 2 3h5"/>', seq: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    robot: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 8V4M8 14h.01M16 14h.01M9 18h6"/>',
    tape: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M11 9h6M11 13h4"/>', plate: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="10" r="1"/><circle cx="16" cy="10" r="1"/><circle cx="8" cy="14" r="1"/><circle cx="12" cy="14" r="1"/><circle cx="16" cy="14" r="1"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>', wave: '<path d="M2 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0"/><path d="M2 17c2-4 4-4 6 0s4 4 6 0 4-4 6 0" opacity=".5"/>',
    gel: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h3M13 7h3M8 11h3M13 13h3M8 16h3"/>', pcr: '<path d="M4 20V10l4-4h8l4 4v10z"/><path d="M8 14h8M8 17h8"/>'
  };
  let instFilter = "All";
  function renderInst() {
    const groups = ["All", ...new Set(S.instruments.map(i => i.group)), "Self-service"];
    $("#instFilters").innerHTML = groups.map(g => `<button class="chip ${g === instFilter ? "on" : ""}" data-if="${g}">${g}</button>`).join("");
    $("#instGrid").innerHTML = S.instruments.filter(i => instFilter === "All" || i.group === instFilter || (instFilter === "Self-service" && /Self/.test(i.mode)))
      .map(i => `<div class="inst" tabindex="0" role="button" aria-expanded="false">${i.img ? `<div class="inst-art photo"><img src="${i.img}" alt="${esc(i.name)}" loading="lazy"><span class="inst-hint">Click for details</span></div>` : window.ILLUS && ILLUS[i.art] ? `<div class="inst-art">${ILLUS[i.art]}<span class="inst-hint">Click for details</span></div>` : `<div class="ic"><svg viewBox="0 0 24 24">${ICONS[i.icon] || ICONS.seq}</svg></div>`}<div class="inst-txt"><span class="tag">${i.group}</span><h4>${esc(i.name)}</h4><span class="mode">${i.mode}</span>
      <div class="body"><p>${esc(i.text)}</p>${i.link ? `<a href="${i.link}" target="_blank" rel="noopener">Manufacturer info ↗</a>` : ""}</div></div></div>`).join("");
  }
  $("#instFilters").addEventListener("click", e => { const b = e.target.closest("[data-if]"); if (b) { instFilter = b.dataset.if; renderInst(); } });
  $("#instGrid").addEventListener("click", e => { if (e.target.closest("a")) return; const c = e.target.closest(".inst"); if (c) { c.classList.toggle("open"); c.setAttribute("aria-expanded", c.classList.contains("open")); } });
  $("#instGrid").addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("inst")) { e.preventDefault(); e.target.click(); } });

  function renderTapes() {
    const T = S.screentapes;
    $("#tapeTable").innerHTML = `<thead><tr><th></th>${T.map(t => `<th>${t.tape}</th>`).join("")}</tr></thead><tbody>
      <tr><td><b>Sizing range</b></td>${T.map(t => `<td>${t.lo ? `${t.lo.toLocaleString()}–${t.hi.toLocaleString()} bp` : "—"}</td>`).join("")}</tr>
      <tr><td><b>Sensitivity</b></td>${T.map(t => `<td>${t.sens}</td>`).join("")}</tr>
      <tr><td><b>Quantitative range</b></td>${T.map(t => `<td>${t.qr}</td>`).join("")}</tr>
      <tr><td><b>Sample volume</b></td>${T.map(t => `<td>${t.vol}</td>`).join("")}</tr></tbody>`;
  }

  /* ---------- tools ---------- */
  function fillSanger(sel, out) {
    const s = $(sel); s.innerHTML = S.sangerTemplates.map((t, i) => `<option value="${i}">${t.t}</option>`).join("");
    const go = () => { const t = S.sangerTemplates[s.value]; $(out).innerHTML = `<b class="big">${t.ng} of template</b>in <b>10 µL</b> (water or Tris without EDTA) + <b>10 µL primer</b> at 3.2 pmol (2.5 µM). Total: 20 µL per reaction.`; };
    s.addEventListener("change", go); go();
  }
  fillSanger("#sangerType", "#sangerOut"); fillSanger("#sangerType2", "#sangerOut2");

  function runFC() {
    const N = Math.max(1, +$("#fcN").value || 1), R = Math.max(0.001, +$("#fcR").value || 0), L = +$("#fcL").value, total = N * R;
    const single = L === 50, opts = [];
    S.flowcells.forEach(f => {
      const kits = S.prices.filter(p => p.fc === f.fc && (p.cat === f.inst) && p.cycles >= L).sort((a, b) => a.cycles - b.cycles);
      if (!kits.length) return;
      const kit = kits[0], cap = single ? f.se[0] : f.pe[0], n = Math.ceil(total / cap), price = kit.p[tier];
      if (price == null) return;
      opts.push({ f, kit, cap, n, cost: n * price, util: total / (n * cap) });
    });
    opts.sort((a, b) => a.cost - b.cost);
    const fmtM = m => m >= 1000 ? (m / 1000).toFixed(m % 1000 ? 1 : 0) + "B" : m + "M";
    if (!opts.length) { $("#fcOut").innerHTML = "No standard kit matches that read length. Contact the core."; return; }
    const b = opts[0];
    $("#fcOut").innerHTML = `<small>You need about <b>${fmtM(+total.toFixed(1))}</b> ${single ? "single" : "paired-end"} reads.</small>
      <b class="big">${b.n} × ${b.f.inst} ${b.f.fc} · ${b.kit.cycles} cycles</b>
      ${money(b.cost)} at ${S.tiers[tier]} pricing · ≥${fmtM(b.cap * b.n)} reads
      <div class="bar"><i style="width:${Math.min(100, b.util * 100).toFixed(0)}%"></i></div><small>${(b.util * 100).toFixed(0)}% of guaranteed output used${b.util < .3 ? " · consider sharing a flow cell to cut cost" : ""}</small>
      ${opts.slice(1, 3).map(o => `<div class="fc-alt">Also fits: ${o.n} × ${o.f.fc} (${o.kit.cycles} cycles), ${money(o.cost)}</div>`).join("")}
      <div class="cart-actions"><button class="btn btn-ghost-dark" data-fcadd="${b.kit.id}" data-n="${b.n}">Add to estimate</button></div>`;
  }
  ["#fcN", "#fcR", "#fcL"].forEach(s => $(s).addEventListener("input", runFC));
  $("#fcOut").addEventListener("click", e => { const b = e.target.closest("[data-fcadd]"); if (b) addToCart(b.dataset.fcadd, +b.dataset.n); });

  function runMol() {
    const c = +$("#molC").value, bp = +$("#molS").value, t = +$("#molT").value;
    if (!(c > 0 && bp > 0)) { $("#molOut").textContent = "Enter a concentration and fragment size."; return; }
    const nM = c * 1e6 / (660 * bp);
    let html = `<b class="big">${nM.toFixed(2)} nM</b>`;
    if (nM < 2) html += `<span class="warn">Below the 2 nM minimum for sequencing.</span>`;
    if (t > 0 && nM >= t) { const v = t * 10 / nM; html += `<div>To make 10 µL at ${t} nM: <b>${v.toFixed(2)} µL library</b> + <b>${(10 - v).toFixed(2)} µL</b> buffer.</div>`; }
    else if (t > 0) html += `<div class="muted">Library is below the ${t} nM target. Don't dilute it.</div>`;
    $("#molOut").innerHTML = html;
  }
  ["#molC", "#molS", "#molT"].forEach(s => $(s).addEventListener("input", runMol));

  let ids = [];
  function runIDs() {
    const ini = ($("#idI").value || "").toUpperCase().replace(/[^A-Z0-9]/g, "") || "XX";
    $("#idI").value = ini;
    const s = Math.max(1, +$("#idS").value || 1), n = Math.min(384, Math.max(1, +$("#idN").value || 1));
    const fmt = ($('input[name="idFmt"]:checked') || {}).value;
    ids = [];
    if (fmt === "sanger") {
      const wells = []; "ABCDEFGH".split("").forEach(r => { for (let c = 1; c <= 12; c++) if (!(r === "H" && c === 12)) wells.push(r + String(c).padStart(2, "0")); });
      ids = wells.slice(0, Math.min(n, 95)).map(w => `${ini}_${w}`);
    } else for (let i = 0; i < n; i++) ids.push(`${ini}_${String(s + i).padStart(3, "0")}`);
    $("#idOut").innerHTML = ids.map(i => `<code>${i}</code>`).join("") + (fmt === "sanger" && n > 95 ? `<span class="muted tiny">One plate holds 95 samples (H12 is the control).</span>` : "");
  }
  ["#idI", "#idS", "#idN"].forEach(s => $(s).addEventListener("input", runIDs));
  $$('input[name="idFmt"]').forEach(r => r.addEventListener("change", runIDs));
  $("#idCopy").addEventListener("click", () => copy(ids.join("\n"), `${ids.length} IDs copied`));
  $("#idCsv").addEventListener("click", () => {
    const blob = new Blob(["Sample ID\n" + ids.join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "sample_ids.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  function runTape() {
    const k = $("#tpK").value, mx = +$("#tpMax").value, c = $("#tpC").value;
    let name;
    if (k === "RNA") name = c === "hs" ? "HS RNA" : "RNA";
    else if (c === "gdna" || mx > 5000) name = "Genomic DNA";
    else if (mx <= 1000) name = c === "hs" ? "HS D1000" : "D1000";
    else name = c === "hs" ? "HS D5000" : "D5000";
    const t = S.screentapes.find(x => x.tape === name);
    $("#tpOut").innerHTML = `<b class="big">${t.tape} ScreenTape</b>${t.lo ? `Sizing ${t.lo}–${t.hi.toLocaleString()} bp · ` : ""}sensitivity ${t.sens} · quantitative range ${t.qr} · ${t.vol} sample`;
  }
  ["#tpK", "#tpMax", "#tpC"].forEach(s => $(s).addEventListener("input", runTape));

  /* ---------- contact ---------- */
  $("#people").innerHTML = S.staff.map(p => `<div class="person"><div class="avatar">${p.name.split(/[ ,]/).filter(Boolean).slice(0, 2).map(w => w[0]).join("")}</div><div><b>${esc(p.name)}</b><small>${esc(p.role)} · ${esc(p.room)}</small><a href="mailto:${p.email}">${p.email}</a><br><small>${esc(p.phone)}</small></div></div>`).join("")
    + `<div class="person"><div class="avatar">✉</div><div><b>General inquiries</b><small>Orders, quotes, training, consultations</small><a href="mailto:${S.email}">${S.email}</a><br><small>${S.mainPhone}</small></div></div>`;
  $("#addr").innerHTML = "Mass Eye and Ear<br>" + S.address.map(esc).join("<br>");
  $("#hrs").textContent = S.hours;
  const FAQ = ["When can I drop off samples?", "Sanger cutoff time", "Sanger concentration", "How much does it cost?", "How do I order and pay?", "DNA extraction from blood", "NGS sample requirements", "Can I share a flow cell?", "How do I get my data?", "Can I use the instruments myself?", "Where do I park?", "How do I acknowledge the core?"];
  $("#faq").innerHTML = KB.filter(k => FAQ.includes(k.q)).map(k => `<details><summary>${esc(k.q)}</summary><div>${k.a}</div></details>`).join("");

  /* ---------- assistant ---------- */
  const chat = $("#chat"), body = $("#chatBody");
  let greeted = false;
  function openChat() {
    chat.hidden = false; $("#chatFab").hidden = true;
    if (!greeted) { greeted = true; bot(`Hi! I can answer common questions about the OGI Genomics Core: prices, drop-off, sample requirements, flow cells and more.`, ["How much is Sanger?", "When can I drop off samples?", "Which flow cell do I need?", "How do I order and pay?"]); }
    setTimeout(() => $("#chatInput").focus(), 50);
  }
  function closeChat() { chat.hidden = true; $("#chatFab").hidden = false; }
  $("#chatFab").addEventListener("click", openChat); $("#chatClose").addEventListener("click", closeChat);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !chat.hidden) closeChat(); });
  function add(html, who) { const d = document.createElement("div"); d.className = "msg " + who; d.innerHTML = html; body.appendChild(d); body.scrollTop = body.scrollHeight; return d; }
  function bot(html, chips) {
    const t = add(`<span class="typing"><span></span><span></span><span></span></span>`, "bot");
    setTimeout(() => { t.innerHTML = html + (chips && chips.length ? `<div class="chips-row">${chips.map(c => `<button class="chip" data-ask="${esc(c)}">${esc(c)}</button>`).join("")}</div>` : ""); body.scrollTop = body.scrollHeight; }, 380);
  }
  body.addEventListener("click", e => {
    const c = e.target.closest("[data-ask]"); if (c) { ask(c.dataset.ask); return; }
    const g = e.target.closest("a[data-go]"); if (g && innerWidth < 820) closeChat();
  });
  $("#chatForm").addEventListener("submit", e => { e.preventDefault(); const v = $("#chatInput").value.trim(); if (!v) return; $("#chatInput").value = ""; ask(v); });

  const STOP = new Set("a an the is are do does i my me we you your can how what when where which of for to in on with and or it be at by from about please get there this that should".split(" "));
  const norm = s => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9$.\s-]/g, " ");
  const toks = s => norm(s).split(/\s+/).filter(w => w && !STOP.has(w));
  const PRICE_RE = /\b(price|prices|cost|costs|how much|rate|rates|fee|fees|charge|\$)/;

  function priceAnswer(q) {
    const qt = toks(q).filter(w => !/^(price|prices|cost|costs|much|rate|rates|fee|fees|charge|per|sample|samples|external|academic|industry|mgb|internal)$/.test(w));
    if (!qt.length) return null;
    let t = tier;
    if (/industry|company|commercial/.test(q)) t = 2; else if (/external|academic|university/.test(q)) t = 1; else if (/\bmgb\b|internal/.test(q)) t = 0;
    const scored = S.prices.map(p => {
      const nt = toks(p.name + " " + p.cat + " " + (p.fc || "")).map(w => w.replace(/[()·,]/g, ""));
      let s = 0; qt.forEach(w => { if (nt.includes(w)) s += 2; else if (w.length > 3 && nt.some(x => x.startsWith(w) || w.startsWith(x) && x.length > 3)) s += 1; });
      return { p, s };
    }).filter(x => x.s > 0);
    if (!scored.length) return null;
    const best = Math.max(...scored.map(x => x.s));
    const hits = scored.filter(x => x.s === best).slice(0, 8).map(x => x.p);
    return `${S.tiers[t]} pricing:<table>${hits.map(p => `<tr><td>${esc(p.name)} <small>/${p.unit}</small></td><td>${p.p[t] == null ? "N/A" : money(p.p[t])}</td></tr>`).join("")}</table>
      <small>Other tiers are on the <a href="#pricing" data-go="pricing">pricing page</a>. Orders and billing go through the <a href="${S.orderUrl}" target="_blank" rel="noopener">MGB core site ↗</a>.</small>`;
  }
  function kbAnswer(q) {
    const n = " " + norm(q) + " ", tk = new Set(toks(q));
    let best = null, bs = 0;
    KB.forEach(k => {
      let s = 0;
      k.k.forEach(kw => {
        if (kw.includes(" ")) { if (n.includes(" " + kw + " ") || n.includes(kw)) s += 3; }
        else if (tk.has(kw)) s += 2;
        else if (kw.length > 4) { for (const w of tk) if (w.length > 3 && (w.startsWith(kw) || kw.startsWith(w))) { s += 1; break; } }
      });
      if (norm(k.q).trim() === norm(q).trim()) s += 10;
      if (s > bs) { bs = s; best = k; }
    });
    return bs >= 2 ? best : null;
  }
  function ask(q) {
    add(esc(q), "me");
    const n = norm(q);
    if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(n.trim()) && n.trim().split(/\s+/).length < 4) { bot("Hello! What can I help you with?", ["How much is Sanger?", "Sample requirements for NGS", "Where is the core?"]); return; }
    if (/\b(thanks|thank you|thx)\b/.test(n)) { bot("You're welcome! Anything else?"); return; }
    if (PRICE_RE.test(n)) { const pa = priceAnswer(q); if (pa) { bot(pa, ["How do I order and pay?", "Request a quote"]); return; } }
    const k = kbAnswer(q);
    if (k) { bot(k.a + (k.go && k.go !== "home" ? `<div><a href="#${k.go}" data-go="${k.go}">Open the related page →</a></div>` : ""), k.chips); return; }
    const pa = priceAnswer(q);
    if (pa && /sanger|miseq|novaseq|nano|micro|s1|s2|s4|sp|wgs|gedi|plasma|buffy|library|plasmid|amplicon|rna/.test(n)) { bot(pa); return; }
    bot(`I'm not sure about that one. For project-specific questions, email <a href="mailto:${S.email}">${S.email}</a> or call ${S.mainPhone}. Here are some things I can help with:`, ["Sample requirements for NGS", "Which ScreenTape should I use?", "Can I use the instruments myself?", "How do I acknowledge the core?"]);
  }

  /* ---------- tabs ---------- */
  $$("[data-tabs]").forEach(t => {
    const btns = $$(".tablist button", t), panels = $$(".tabpanel", t);
    btns.forEach((b, i) => b.addEventListener("click", () => {
      btns.forEach((x, j) => x.setAttribute("aria-selected", i === j)); panels.forEach((p, j) => { p.hidden = i !== j; });
    }));
  });

  /* ---------- init ---------- */
  renderPriceTables(); renderTierToggle(); renderCatalog(); renderCart(); renderReqs(); renderInst(); renderTapes();
  runFC(); runMol(); runIDs(); runTape();
  window.OGI = { S, KB, $, $$, esc, money, copy, toast, store, show, addToCart, openChat, ask: q => { openChat(); ask(q); }, tier: () => tier, onTier: [] , updateStatus };
  const _setTier = setTier; setTier = i => { _setTier(i); window.OGI.onTier.forEach(f => f()); };
  window.addEventListener("ogi:ready", () => show(location.hash.slice(1) || "home", false));
  if (!document.querySelector('script[src="features.js"]')) show(location.hash.slice(1) || "home", false);
})();
