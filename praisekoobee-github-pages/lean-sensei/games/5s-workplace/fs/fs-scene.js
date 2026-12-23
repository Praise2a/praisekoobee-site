/* 5S Workplace Transformation: scene. Draws any saved state into an SVG. The same code draws the live view and every comparison view. */
(function (root) {
  "use strict";
  const FS = root.FS; const A = FS.Art; const NS = "http://www.w3.org/2000/svg";
  let UID = 0;
  const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

  function Scene(host, opt) {
    opt = opt || {}; this.opt = opt; this.P = "s" + (++UID) + "-"; const P = this.P;
    this.host = host; this.itemEls = {}; this.spotEls = {}; this.sig = {};
    host.innerHTML = `<svg xmlns="${NS}" viewBox="0 0 1200 720" role="img" aria-label="${esc(opt.label || "The maintenance workshop")}" preserveAspectRatio="xMidYMid meet" class="fs-svg${opt.animate === false ? " noanim" : ""}"><defs>${A.defs(P)}</defs><g class="L-bg">${A.bg(P)}</g><g class="L-floor"></g><g class="L-fix"></g><g class="L-items"></g><g class="L-spots"></g><g class="L-over"></g><g class="L-mark"></g><g class="L-hot"></g></svg>`;
    this.svg = host.firstChild; const q = (c) => this.svg.querySelector(".L-" + c);
    this.gFloor = q("floor"); this.gFix = q("fix"); this.gSpots = q("spots"); this.gItems = q("items"); this.gOver = q("over"); this.gMark = q("mark"); this.gHot = q("hot");
    this.view = [0, 0, 1200, 720];
    if (opt.interactive) this.buildHot();
  }
  Scene.prototype.mk = function (tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };

  Scene.prototype.buildHot = function () {
    this.hotLoc = {}; this.hotZone = {};
    FS.HOMES.concat(["redtag", "waste"]).forEach((k) => { const L = FS.LOCS[k]; const g = this.mk("g", { class: "hot hot-loc", "data-loc": k, tabindex: "-1", role: "button", "aria-label": L.name, "aria-hidden": "true" }, this.gHot); this.mk("rect", { x: L.x - 4, y: L.y - 4, width: L.w + 8, height: L.h + 8, rx: 4 }, g); this.hotLoc[k] = g; });
    Object.keys(FS.ZONES).forEach((k) => { const Z = FS.ZONES[k]; const g = this.mk("g", { class: "hot hot-zone", "data-zone": k }, this.gHot); this.mk("rect", { x: Z.x, y: Z.y, width: Z.w, height: Z.h, rx: 6 }, g); this.hotZone[k] = g; });
  };

  Scene.prototype.setView = function (v, animate) {
    const to = v.slice(); const from = this.view.slice(); const svg = this.svg; const self = this;
    if (!animate || this.opt.animate === false || matchMedia("(prefers-reduced-motion: reduce)").matches) { this.view = to; svg.setAttribute("viewBox", to.join(" ")); return; }
    const t0 = performance.now(), dur = 520; cancelAnimationFrame(this.raf);
    const step = (t) => { let p = Math.min(1, (t - t0) / dur); p = p * p * (3 - 2 * p); const cur = from.map((f, i) => f + (to[i] - f) * p); self.view = cur; svg.setAttribute("viewBox", cur.join(" ")); if (p < 1) self.raf = requestAnimationFrame(step); };
    this.raf = requestAnimationFrame(step);
  };
  Scene.VIEWS = { all: [0, 0, 1200, 720], bench: [250, 70, 470, 330], cabinet: [10, 110, 290, 330], shelves: [660, 90, 540, 350], floor: [20, 440, 900, 280], machines: [420, 430, 520, 290], tags: [900, 440, 300, 280] };
  Scene.prototype.svgPoint = function (ev) { const pt = this.svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const m = this.svg.getScreenCTM(); return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 }; };

  function blob(id, r, squash) {
    const R = rng(hash(id)); const n = 10; let d = "";
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; const rr = r * (0.72 + R() * 0.42); const x = Math.cos(a) * rr, y = Math.sin(a) * rr * squash; d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }
    return d + "Z";
  }
  Scene.prototype.spotEl = function (s) {
    const P = this.P; const g = this.mk("g", { class: "spot k-" + s.k, "data-spot": s.id, transform: `translate(${s.x} ${s.y})`, tabindex: "-1" }, this.gSpots);
    const sq = s.z === "cabinet" || s.z === "shelves" ? 0.55 : 0.5; const R = rng(hash(s.id + "x"));
    let h = "";
    if (s.k === "dust") h = `<path d="${blob(s.id, s.r, sq)}" fill="#6a5a44" opacity=".42"/><path d="${blob(s.id + "b", s.r * 0.6, sq)}" fill="#3d3326" opacity=".35"/>`;
    else if (s.k === "oil") h = `<path d="${blob(s.id, s.r * 0.9, sq * 0.7)}" fill="url(#${P}oil)" opacity=".8"/><ellipse cx="${-s.r * 0.15}" cy="${-s.r * 0.05}" rx="${s.r * 0.35}" ry="${s.r * 0.1}" fill="#b9a46a" opacity=".22"/>`;
    else if (s.k === "debris") { for (let i = 0; i < 9; i++) { const x = (R() - 0.5) * s.r * 1.8, y = (R() - 0.5) * s.r * 0.8, w = 3 + R() * 6; h += `<path d="M${x} ${y} l${w} ${-w * 0.3} l${-w * 0.2} ${w * 0.5}z" fill="${i % 3 ? "#2c2a28" : "#a6803a"}" opacity=".92"/>`; } }
    else if (s.k === "residue") h = `<path d="${blob(s.id, s.r, sq)}" fill="#e7e1cf" opacity=".85"/><path d="M-8 -2 l5 4 l4 -5 M4 1 l6 3 M-2 6 l-4 -3" stroke="#a79e84" fill="none"/>`;
    g.innerHTML = h + `<circle r="${Math.max(18, s.r)}" fill="transparent" class="hit"/><path class="gloss" d="M${-s.r * 0.6} 0 L${s.r * 0.6} ${-s.r * 0.15}" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    return g;
  };
  Scene.prototype.itemEl = function (id) {
    const P = this.P; const d = FS.Engine.def(id); const dm = FS.dim(d.g);
    const g = this.mk("g", { class: "it", "data-id": id }, this.gItems);
    if (this.opt.interactive) { g.setAttribute("tabindex", "-1"); g.setAttribute("role", "button"); g.setAttribute("aria-label", d.name); }
    g.innerHTML = `<rect class="selbox" x="${-dm[0] / 2 - 4}" y="${-dm[1] / 2 - 4}" width="${dm[0] + 8}" height="${dm[1] + 8}" rx="4"/><ellipse class="ring" rx="${dm[0] / 2 + 6}" ry="${dm[1] / 2 + 6}"/><g class="ig" filter="url(#${P}ish)">${A.item(id, P)}</g><g class="tg"></g><rect class="hit" x="${-dm[0] / 2 - 4}" y="${-dm[1] / 2 - 4}" width="${dm[0] + 8}" height="${dm[1] + 8}" fill="transparent"/>`;
    g.__dm = dm; return g;
  };
  function tf(x, y, r, s) { return `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`; }

  Scene.prototype.update = function (st, o) {
    o = o || {}; const P = this.P; const self = this; this.st = st;
    // items
    const ids = {}; st.order.forEach((id) => { ids[id] = 1; const it = st.items[id]; let el = this.itemEls[id] || (this.itemEls[id] = this.itemEl(id));
      el.style.transform = tf(it.x, it.y, it.rot, it.sc); el.dataset.loc = it.loc;
      el.classList.toggle("out", !!it.out); el.classList.toggle("flag", it.flag === "wrong"); el.classList.toggle("pend", !!it.pend && !it.final);
      const tag = it.tag || ""; if (el.dataset.tag !== tag) { el.dataset.tag = tag; el.querySelector(".tg").innerHTML = tag ? A.tagMark(tag, el.__dm[0], el.__dm[1]) : ""; }
      el.style.zIndex = Math.round(it.y); });
    Object.keys(this.itemEls).forEach((id) => { if (!ids[id]) { this.itemEls[id].remove(); delete this.itemEls[id]; } });
    // z-order by y (stable sort of DOM)
    const order = Object.keys(this.itemEls).sort((a, b) => st.items[a].y - st.items[b].y); const sig = order.join(",");
    if (sig !== this.sig.order) { this.sig.order = sig; order.forEach((id) => this.gItems.appendChild(this.itemEls[id])); }
    // dirt
    Object.keys(st.s3.spots).forEach((id) => { const s = FS.SPOTS.find((x) => x.id === id); let el = this.spotEl && this.spotEls[id]; if (!el) { el = this.spotEls[id] = this.spotEl(s); } el.classList.toggle("clean", !!st.s3.spots[id]);
      const showRes = s.k === "residue" && st.s3.inspected[id]; el.classList.toggle("insp", !!showRes); });
    // static-ish layers rebuilt on signature
    const f = JSON.stringify([st.locs, st.s4.floor, st.s4.outlines, st.s4.done, st.s4.photo ? 1 : 0, st.s5.temp.length, st.s5.pins, st.s5.staging]);
    if (f !== this.sig.fix) { this.sig.fix = f; this.drawFixtures(st); }
    const m = JSON.stringify([st.s3.found, st.s3.resp, st.s3.iso, st.level, o.hints]);
    if (m !== this.sig.mark) { this.sig.mark = m; this.drawMarks(st, o); }
  };

  Scene.prototype.drawFixtures = function (st) {
    const P = this.P; let fl = "", fx = "", ov = "";
    Object.keys(FS.FLOORZ).forEach((k) => { const c = st.s4.floor[k]; if (!c) return; const r = FS.FLOORZ[k].rect; const col = c === "hazard" ? `url(#${P}haz)` : FS.COLORS[c];
      if (k === "aisle") fl += `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="4" fill="${col}"/><rect x="${r.x}" y="${r.y + r.h - 4}" width="${r.w}" height="4" fill="${col}"/>`;
      else fl += `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="none" stroke="${col}" stroke-width="${c === "hazard" ? 9 : 4.5}" ${k === "work" || k === "machines" ? 'stroke-dasharray="26 10"' : ""} opacity=".95"/>`; });
    this.gFloor.innerHTML = fl;
    // shadow board outlines (silhouettes of tools that live there)
    if (st.s4.outlines) Object.keys(st.items).forEach((id) => { const it = st.items[id]; const h = it.out && it.prev ? it.prev : it; if (h.loc !== "sboard" || h.slot < 0) return; const p = FS.Engine.slotPos("sboard", h.slot, FS.Engine.def(id).g);
      fx += `<g transform="translate(${p.x} ${p.y}) scale(${p.sc})" style="filter:brightness(0)" opacity=".55">${A.glyph(FS.Engine.def(id).g, P)}</g><rect x="${p.x - 51 * p.sc}" y="${p.y - 22 * p.sc}" width="${102 * p.sc}" height="${44 * p.sc}" rx="5" fill="none" stroke="#1d2428" stroke-opacity=".45" stroke-dasharray="3 3"/>`; });
    // label plates
    Object.keys(st.locs).forEach((k) => { const l = st.locs[k]; if (!l.label || !A.lblPos[k]) return; const p = A.lblPos[k]; const txt = (l.code + "  " + l.label.split(" - ")[0]).slice(0, 34); const w = 28 + txt.length * 5.1;
      fx += `<g transform="translate(${p[0]} ${p[1]})${l.faded ? " rotate(-3)" : ""}" opacity="${l.faded ? ".45" : "1"}"><rect width="${w}" height="16" rx="2" fill="#f6f3ea" stroke="#262c30" stroke-width="1" ${l.faded ? 'stroke-dasharray="3 2"' : ""}/><circle cx="9" cy="8" r="5" fill="${A.symbol(l.sym)}"/><text x="18" y="11.5" font-family="IBM Plex Sans,Arial" font-size="8.4" font-weight="700" fill="#1b2125">${esc(txt)}</text></g>`; });
    // schedule board, photo frame, status light
    if (st.s4.done[2]) fx += `<g><rect x="620" y="200" width="52" height="66" fill="#f4f1e6" stroke="#444"/><rect x="620" y="200" width="52" height="9" fill="#2e8b57"/><text x="646" y="207.5" font-family="IBM Plex Sans,Arial" font-size="5.5" font-weight="700" text-anchor="middle" fill="#fff">CLEAN</text>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M624 ${216 + i * 8}h44" stroke="#666" stroke-width=".7"/><rect x="${628 + (i % 3) * 14}" y="${212 + i * 8}" width="6" height="6" fill="#2e8b57"/>`).join("")}</g>`;
    if (st.s4.photo) fx += `<g><rect x="620" y="128" width="52" height="62" fill="#fff" stroke="#444" stroke-width="2"/><rect x="624" y="134" width="44" height="34" fill="#7f8a90"/><path d="M624 160 l12 -10 l8 6 l10 -12 l14 16z" fill="#4c5a62"/><text x="646" y="180" font-family="IBM Plex Sans,Arial" font-size="5.5" font-weight="700" text-anchor="middle" fill="#111">STANDARD</text><text x="646" y="187" font-family="IBM Plex Sans,Arial" font-size="5.5" text-anchor="middle" fill="#111">CONDITION</text></g>`;
    if (st.s4.done[3]) fx += `<circle cx="1150" cy="48" r="8" fill="#37b36b"/><circle cx="1150" cy="48" r="13" fill="#37b36b" opacity=".2"/>`;
    if (st.s5.staging) ov += `<rect x="280" y="296" width="380" height="2" fill="#2f6fb5"/><rect x="760" y="696" width="130" height="2" fill="#2f6fb5"/><text x="830" y="686" font-family="IBM Plex Sans,Arial" font-size="8" font-weight="700" text-anchor="middle" fill="#2f6fb5">STAGING</text>`;
    st.s5.temp.forEach((t) => { ov += `<g transform="translate(${t.x} ${t.y}) scale(.9)" filter="url(#${P}ish)">${A.glyph("box", P)}</g>`; });
    if (st.s5.pins) fx += `<g><rect x="620" y="272" width="52" height="40" fill="#c9a36a" stroke="#6c4f26"/>${[0, 1, 2, 3].map((i) => `<circle cx="${630 + i * 12}" cy="${284 + (i % 2) * 14}" r="3" fill="#d6392b"/><rect x="${627 + i * 12}" y="${288 + (i % 2) * 14}" width="7" height="9" fill="#fff"/>`).join("")}</g>`;
    this.gFix.innerHTML = fx; this.gOver.innerHTML = ov;
  };

  Scene.prototype.drawMarks = function (st, o) {
    let m = ""; const lv = FS.LEVELS[st.level];
    FS.Engine.abnList(st).forEach((a) => { const A_ = FS.ABN[a]; const found = st.s3.found[a]; const r = st.s3.resp[a];
      if (found) { const done = r && r.ok; m += `<g class="abn ${done ? "done" : "open"}" data-ab="${a}" transform="translate(${A_.x + 20} ${A_.y - 26})" tabindex="-1" role="button" aria-label="${esc(A_.name)}"><path d="M0 -14 L13 10 L-13 10Z" fill="${done ? "#2e8b57" : A_.crit ? "#d6392b" : "#e0a31a"}" stroke="#fff" stroke-width="1.6"/><text y="7.5" text-anchor="middle" font-family="IBM Plex Sans,Arial" font-size="13" font-weight="700" fill="#fff">${done ? "\u2713" : "!"}</text><circle r="22" fill="transparent"/></g>`;
        if (done) m += A.tagMark ? `<g transform="translate(${A_.x - 6} ${A_.y - 6})">${A.tagMark("red", 0, 0)}</g>` : ""; }
      else if (lv.markers && o.hints !== false) { const sp = FS.SPOTS.find((s) => s.ab === a); if (sp) m += `<g class="hintring" transform="translate(${sp.x} ${sp.y})"><circle r="${Math.max(20, sp.r + 6)}" fill="none" stroke="#e0c786" stroke-width="2" stroke-dasharray="4 4"/><text y="5" text-anchor="middle" font-family="IBM Plex Sans,Arial" font-size="15" font-weight="700" fill="#e0c786">?</text></g>`; } });
    Object.keys(st.s3.iso).forEach((z) => { if (!st.s3.iso[z]) return; const p = z === "m01" ? [592, 470] : [900, 520]; m += `<g transform="translate(${p[0]} ${p[1]})"><rect x="-4" y="-6" width="28" height="30" rx="2" fill="#d6392b" stroke="#fff" stroke-width="1.5"/><rect x="2" y="-12" width="12" height="9" rx="4" fill="none" stroke="#c9ced1" stroke-width="2.4"/><text x="10" y="8" text-anchor="middle" font-family="IBM Plex Sans,Arial" font-size="5.5" font-weight="700" fill="#fff">LOCKED</text><text x="10" y="15" text-anchor="middle" font-family="IBM Plex Sans,Arial" font-size="5.5" font-weight="700" fill="#fff">OUT</text></g>`; });
    this.gMark.innerHTML = m;
  };

  /* Interaction highlights: classes on hot areas and items. */
  Scene.prototype.setHot = function (opts) {
    opts = opts || {}; const svg = this.svg;
    ["hot-on", "hot-ok", "hot-bad"].forEach((c) => svg.querySelectorAll("." + c).forEach((e) => e.classList.remove(c)));
    (opts.locs || []).forEach((k) => { const e = this.hotLoc[k.id]; if (e) { e.classList.add("hot-on"); if (k.ok != null) e.classList.add(k.ok ? "hot-ok" : "hot-bad"); e.setAttribute("aria-hidden", "false"); } });
    (opts.zones || []).forEach((k) => { const e = this.hotZone[k]; if (e) e.classList.add("hot-on"); });
    svg.classList.toggle("mode-clean", !!opts.clean); svg.classList.toggle("mode-sel", !!opts.sel);
  };
  Scene.prototype.select = function (id) { Object.keys(this.itemEls).forEach((k) => this.itemEls[k].classList.toggle("sel", k === id)); };
  Scene.prototype.destroy = function () { cancelAnimationFrame(this.raf); this.host.innerHTML = ""; };
  FS.Scene = Scene;
})(typeof window !== "undefined" ? window : globalThis);
