/* Value stream map drawing. Returns an SVG string from a state and its analysis. No DOM, no randomness.
   Drawn as a paper map: black line work on a white sheet, labels in small boxes on the lines, colour only where it carries meaning
   (red for a process that cannot make the daily demand, yellow fill on kaizen bursts, gold for the item the guide is pointing at).
   Symbols and layout follow the usual current-state and future-state maps in Rother and Shook, Learning to See, and the
   Lean Enterprise Institute lexicon entry on value stream mapping: customer and supplier, production control with MRP, process box
   with data box, inventory triangle, push arrow, supermarket, FIFO lane, pull arrow, withdrawal and production kanban, shipment
   arrow with truck, shipping box, load levelling box, pacemaker, kaizen burst, manual and electronic information flow, timeline. */
(function (g) {
  "use strict";
  var MAP = {}, VM = g.VM;
  var W = 1560, BG = "#FFFFFF", PANEL = "#FFFFFF", LINE = "#1B1B1B", INK = "#1B1B1B", MUTE = "#555555", HIL = "#C28A00", RED = "#C0392B", BURST = "#FFE7A3";
  var PX = [285, 500, 715, 930, 1145], PY = 262, SH = 1370, SX = [178, 392, 607, 822, 1037, 1258];   // process centres, shipping box centre, stock x per slot
  var VBW = W - 12;
  MAP.W = VBW; MAP.H = 640; MAP.PX = PX;
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function t(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + Math.round((o.size || 12) * 1.14 * 10) / 10 + '" fill="' + (o.fill || INK) + '" text-anchor="' + (o.anchor || "middle") + '" font-weight="' + (o.bold ? 600 : 400) + '" font-family="IBM Plex Sans,Arial,sans-serif"' + (o.cls ? ' class="' + o.cls + '"' : "") + ">" + esc(s) + "</text>"; }
  function r(x, y, w, h, fill, stroke, rx, sw) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + (fill || "none") + '" stroke="' + (stroke || "none") + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function ln(x1, y1, x2, y2, c, w, extra) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || LINE) + '" stroke-width="' + (w || 1.5) + '" ' + (extra || "") + "/>"; }
  function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }
  var DEFS = '<defs><marker id="mA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + LINE + '"/></marker>' +
    '<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><line x1="0" y1="0" x2="0" y2="6" stroke="' + LINE + '" stroke-width="1.6"/></pattern>' +
    '<pattern id="hatchv" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><rect width="4.5" height="8" fill="' + LINE + '"/></pattern>' +
    '<pattern id="hatchl" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#fff"/><line x1="0" y1="0" x2="0" y2="4" stroke="' + LINE + '" stroke-width="1.1"/></pattern></defs>';

  /* ---------- symbols ---------- */
  function box(x, y, rows, w, hot) {   // small data box: rows of [label, value]
    var h = 8 + rows.length * 14, s = r(x - w / 2, y, w, h, PANEL, hot ? HIL : LINE, 0, hot ? 2.6 : 1.4);
    rows.forEach(function (rw, i) { s += t(x - w / 2 + 6, y + 15 + i * 14, rw[0], { size: 9.5, anchor: "start", fill: MUTE }) + t(x + w / 2 - 6, y + 15 + i * 14, rw[1], { size: 10, anchor: "end", bold: 1 }); });
    return s;
  }
  function factory(x, y, name, rows, hl) {   // customer or supplier: factory icon, name, data box
    var hot = hl && hl === "hot";
    return '<g data-sym="' + (hl || "") + '">' + '<path d="M' + (x - 36) + " " + (y + 18) + "L" + (x - 36) + " " + (y - 4) + "L" + (x - 19) + " " + (y - 15) + "L" + (x - 19) + " " + (y - 4) + "L" + (x - 2) + " " + (y - 15) + "L" + (x - 2) + " " + (y - 4) + "L" + (x + 15) + " " + (y - 15) + "L" + (x + 15) + " " + (y - 24) + "L" + (x + 26) + " " + (y - 24) + "L" + (x + 26) + " " + (y + 18) + 'Z" fill="' + PANEL + '" stroke="' + LINE + '" stroke-width="1.6"/>' + t(x, y + 36, name, { size: 11, bold: 1 }) + box(x, y + 43, rows, 118, hot) + "</g>";
  }
  function lbox(x, y, text, o) {   // a label in a small box, on a line
    o = o || {}; var w = Math.max(44, String(text).length * 6.1 + 14);
    return '<g>' + r(x - w / 2, y - 9, w, 18, "#fff", LINE, 0, 1.1) + t(x, y + 4, text, { size: 9.5, fill: o.fill || INK }) + "</g>";
  }
  function info(x1, y1, x2, y2, electronic, t0) {   // information arrow: straight thin line (paper) or the same line with a clear zigzag (electronic); the head touches the receiver at (x2, y2)
    if (!electronic) return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + LINE + '" stroke-width="1.5" marker-end="url(#mA)"/>';
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, m = L * (t0 == null ? 0.3 : t0), hl = 15, hw = 11;
    function P(a, n) { return (x1 + ux * (m + a) + nx * n).toFixed(1) + " " + (y1 + uy * (m + a) + ny * n).toFixed(1); }
    return '<path d="M' + x1 + " " + y1 + "L" + P(-hl, 0) + "L" + P(-hl * 0.3, -hw) + "L" + P(hl * 0.3, hw) + "L" + P(hl, 0) + "L" + x2 + " " + y2 + '" fill="none" stroke="' + LINE + '" stroke-width="1.6" stroke-linejoin="miter" marker-end="url(#mA)"/>';
  }
  function opath(pts, electronic, frac) {   // information arrow with straight horizontal and vertical runs; electronic has one bolt in its longest run
    var best = 0, bl = -1, i, L, d = "";
    for (i = 0; i < pts.length - 1; i++) { L = Math.abs(pts[i + 1][0] - pts[i][0]) + Math.abs(pts[i + 1][1] - pts[i][1]); if (L > bl) { bl = L; best = i; } }
    var p = pts[best], q = pts[best + 1], ux = Math.sign(q[0] - p[0]), uy = Math.sign(q[1] - p[1]), nx = -uy, ny = ux, m = bl * (frac || 0.5), hl = 14, hw = 10;
    function P(a, n) { return (p[0] + ux * (m + a) + nx * n).toFixed(1) + " " + (p[1] + uy * (m + a) + ny * n).toFixed(1); }
    for (i = 0; i <= best; i++) d += (i ? "L" : "M") + pts[i][0] + " " + pts[i][1];
    if (electronic && bl > 4 * hl) d += "L" + P(-hl, 0) + "L" + P(-hl * 0.3, -hw) + "L" + P(hl * 0.3, hw) + "L" + P(hl, 0);
    for (i = best + 1; i < pts.length; i++) d += "L" + pts[i][0] + " " + pts[i][1];
    return '<path d="' + d + '" fill="none" stroke="' + LINE + '" stroke-width="1.5" stroke-linejoin="miter" marker-end="url(#mA)"/>';
  }
  function arrow(x1, y1, x2, y2, extra) { return ln(x1, y1, x2, y2, LINE, 1.5, 'marker-end="url(#mA)" ' + (extra || "")); }
  function dashed(d, hot) { return '<path d="' + d + '" fill="none" stroke="' + (hot ? HIL : LINE) + '" stroke-width="1.5" marker-end="url(#mA)"/>'; }
  function vbar(x, y1, y2, head) {   // vertical striped shipment arrow, optional arrowhead at the top
    var h = 8, top = head ? y1 + 13 : y1, s = '<rect x="' + (x - h) + '" y="' + top + '" width="' + (2 * h) + '" height="' + (y2 - top) + '" fill="url(#hatch)" stroke="' + LINE + '" stroke-width="1.3"/>';
    if (head) s += '<path d="M' + (x - h - 5) + " " + (y1 + 13) + "L" + x + " " + y1 + "L" + (x + h + 5) + " " + (y1 + 13) + 'Z" fill="url(#hatch)" stroke="' + LINE + '" stroke-width="1.3"/>';
    return s;
  }
  function hbar(x1, x2, ya, yb) { return '<rect x="' + x1 + '" y="' + ya + '" width="' + (x2 - x1) + '" height="' + (yb - ya) + '" fill="url(#hatch)" stroke="' + LINE + '" stroke-width="1.3"/>'; }
  function truckBody(x, y) { return r(x - 34, y - 14, 42, 26, "#fff", LINE, 3, 1.6) + r(x + 8, y - 6, 22, 18, "#fff", LINE, 3, 1.6) + '<circle cx="' + (x - 20) + '" cy="' + (y + 14) + '" r="4.5" fill="' + LINE + '"/><circle cx="' + (x + 18) + '" cy="' + (y + 14) + '" r="4.5" fill="' + LINE + '"/>'; }
  function truckOn(x, y, label, sub) {   // the truck sits on the shipment arrow; its name and frequency are in a box beside it
    return '<g data-sym="truck">' + truckBody(x + 2, y) + r(x - 108, y - 20, 92, 34, "#fff", LINE, 0, 1.1) + t(x - 62, y - 5, label, { size: 10, bold: 1 }) + t(x - 62, y + 9, sub, { size: 9.5, fill: MUTE }) + "</g>";
  }
  function tri(x, y, qty, days, hot) {   // inventory triangle on the material line, quantity and time under it
    return '<g>' + '<path d="M' + x + " " + (y - 22) + "L" + (x + 24) + " " + (y + 17) + "L" + (x - 24) + " " + (y + 17) + 'Z" fill="' + PANEL + '" stroke="' + (hot ? HIL : LINE) + '" stroke-width="' + (hot ? 2.8 : 1.7) + '"/>' + t(x, y + 11, "I", { size: 13, bold: 1 }) + t(x, y + 36, qty == null ? "?" : fmt(qty), { size: 11, bold: 1 }) + t(x, y + 49, days == null ? "" : f1(days) + " d", { size: 10, fill: MUTE }) + "</g>";
  }
  function pushArrow(x1, x2, y) {   // striped shaft (vertical black and white stripes) with a plain white head
    var len = x2 - x1, sc = Math.max(0.55, Math.min(1, len / 40)), h = 7 * sc, hd = Math.min(11 * sc, len * 0.45), hx = 5 * sc;
    return '<rect x="' + x1 + '" y="' + (y - h) + '" width="' + Math.max(0, x2 - hd - x1) + '" height="' + (2 * h) + '" fill="url(#hatchv)" stroke="' + LINE + '" stroke-width="1.3"/><path d="M' + (x2 - hd) + " " + (y - h - hx) + "L" + x2 + " " + y + "L" + (x2 - hd) + " " + (y + h + hx) + 'Z" fill="#fff" stroke="' + LINE + '" stroke-width="1.3" stroke-linejoin="miter"/>';
  }
  function supermarket(x, y, q, max, hot, dem) {   // open on the left, towards the process that supplies it; the labels go under it
    return '<g><path d="M' + (x - 22) + " " + (y - 23) + "L" + (x + 22) + " " + (y - 23) + "L" + (x + 22) + " " + (y + 23) + "L" + (x - 22) + " " + (y + 23) + "M" + (x - 22) + " " + (y - 8) + "L" + (x + 22) + " " + (y - 8) + "M" + (x - 22) + " " + (y + 8) + "L" + (x + 22) + " " + (y + 8) + '" stroke="' + (hot ? HIL : LINE) + '" stroke-width="' + (hot ? 2.8 : 2) + '" fill="none"/>' + t(x, y + 40, "max " + fmt(max), { size: 10.5, bold: 1 }) + t(x, y + 53, f1(max / dem) + " d", { size: 10, fill: MUTE }) + "</g>";
  }
  function pullArrow(x1, x2, y, hot) {   // the circular pull arrow from Learning to See, between the supermarket and the process that withdraws, with a short stub each side
    var cx = (x1 + x2) / 2, r = 10.5, a0 = -35 * Math.PI / 180, a1 = a0 - 290 * Math.PI / 180, c = hot ? HIL : LINE;
    var sx = cx + r * Math.cos(a0), sy = y + r * Math.sin(a0), ex = cx + r * Math.cos(a1), ey = y + r * Math.sin(a1), tx = Math.sin(a1), ty = -Math.cos(a1), nx = -ty, ny = tx;
    var out = false;
    return '<g data-sym="pull">' + (out ? ln(x1, y, cx - r, y, c, 1.7) + ln(cx + r, y, x2, y, c, 1.7, 'marker-end="url(#mA)"') : "")
      + '<path d="M' + sx.toFixed(1) + " " + sy.toFixed(1) + "A" + r + " " + r + " 0 1 0 " + ex.toFixed(1) + " " + ey.toFixed(1) + '" fill="none" stroke="' + c + '" stroke-width="2.2"/>'
      + '<polygon points="' + (ex + tx * 5.5).toFixed(1) + "," + (ey + ty * 5.5).toFixed(1) + " " + (ex + nx * 4.5).toFixed(1) + "," + (ey + ny * 4.5).toFixed(1) + " " + (ex - nx * 4.5).toFixed(1) + "," + (ey - ny * 4.5).toFixed(1) + '" fill="' + c + '"/></g>';
  }
  function fifo(x1, x2, y, max) {   // the lane fills the whole gap between the two processes; the arrow inside shows the order
    var x = (x1 + x2) / 2, h = (x2 - x1) / 2 - 4;
    return '<g>' + ln(x - h, y - 12, x + h, y - 12, LINE, 2.4) + ln(x - h, y + 12, x + h, y + 12, LINE, 2.4) + ln(x - h + 10, y, x + h - 6, y, LINE, 1.5, 'marker-end="url(#mA)"') + t(x, y - 18, "FIFO", { size: 10, bold: 1 }) + t(x, y + 32, "max " + fmt(max), { size: 10.5, bold: 1 }) + "</g>";
  }
  function card(x, y, kind) {   // kanban card: withdrawal is hatched, production is plain
    return '<g><path d="M' + (x - 11) + " " + (y - 9) + "L" + (x + 5) + " " + (y - 9) + "L" + (x + 11) + " " + (y - 3) + "L" + (x + 11) + " " + (y + 9) + "L" + (x - 11) + " " + (y + 9) + 'Z" fill="' + (kind === "w" ? "url(#hatchl)" : "#fff") + '" stroke="' + LINE + '" stroke-width="1.5"/>' + r(x - 5, y - 6, 10, 12, "#fff", "none", 0) + t(x, y + 4.5, kind === "w" ? "W" : "P", { size: 10, bold: 1 }) + "</g>";
  }
  function wrap(txts, n) {   // wrap each kaizen entry to lines of at most n characters
    var out = [];
    txts.forEach(function (tx) { var w = String(tx).replace(/(\d) (s|min)\b/g, "$1\u00a0$2").split(" "), cur = ""; w.forEach(function (word) { if (cur && (cur + " " + word).length > n) { out.push(cur); cur = word; } else cur = cur ? cur + " " + word : word; }); if (cur) out.push(cur); });
    return out.map(function (l) { return l.replace(/\u00a0/g, " "); }).slice(0, 6);
  }
  function burstSize(lines) { return { rx: 50, ry: 12 + lines.length * 7.5 }; }
  function burst(x, y, lines) {   // the star is as wide as a process box; text is wrapped to fit inside it
    var z = burstSize(lines), n = lines.length, rx = z.rx, ry = z.ry, pts = [], i, a, rr;
    for (i = 0; i < 20; i++) { a = Math.PI * i / 10; rr = i % 2 ? 0.8 : 1; pts.push((x + Math.cos(a) * rx * rr).toFixed(1) + "," + (y + Math.sin(a) * ry * rr).toFixed(1)); }
    var s = '<polygon points="' + pts.join(" ") + '" fill="' + BURST + '" stroke="' + LINE + '" stroke-width="1.5"/>';
    lines.forEach(function (l, k) { s += t(x, y - (n - 1) * 5 + k * 10 + 3.5, l, { size: 9 }); });
    return s;
  }
  function person(x, y) { return '<g><circle cx="' + x + '" cy="' + (y - 8) + '" r="4" fill="none" stroke="' + LINE + '" stroke-width="1.4"/><path d="M' + (x - 6) + " " + (y + 7) + "Q" + x + " " + (y - 7) + " " + (x + 6) + " " + (y + 7) + 'Z" fill="none" stroke="' + LINE + '" stroke-width="1.4"/></g>'; }

  /* o.reveal says what the player has drawn so far. o.vals holds what they typed into the data boxes. */
  MAP.render = function (s, A, o) {
    o = o || {};
    var R = o.reveal || { all: true }, all = !!R.all, V = o.vals || null, fut = !!o.future;
    function has(k, i) { if (all) return true; var v = R[k]; return i == null ? !!v : !!(v && v[i]); }
    var hl = o.hl || "", b = "", D = A.demand, unit = s.unit || "chairs", links = s.links, qty = A.stocks;
    var cn = s.custName || VM.PLANT.customer.name, sn = s.supName || VM.PLANT.supplier.name, pn = s.ctrlName || "Production control";
    var y0 = PY, ptop = PY - 28, dbot = PY + 28 + 6 + 5 * 15 + (o.showCap ? 16 : 0);
    var inEvery = s.supplier.every, outEvery = Math.max(1, Math.round(s.shipEvery || 1));
    function every(n, w) { return n === 1 ? "1 truck a day" : (n === 5 && w ? "1 truck a week" : "1 truck every " + n + " days"); }
    var tk = has("truck"), arrowsOn = all || R.flow, kan = false, pace = s.control.mode !== "mrp" ? s.control.pace : null;
    var cx0 = 120, cx1 = 1470, cy = 68;

    // customer and supplier, each with a small data box
    if (has("cust")) b += factory(cx1, cy, cn, [["Demand", fmt(D) + " /day"], ["Takt", f1(A.takt) + " s"]], "cust");
    if (has("sup")) b += factory(cx0, cy, sn, [["Delivery", inEvery === 1 ? "daily" : "every " + inEvery + " d"], ["Unit", unit]], "sup");
    // production control with its MRP box
    var ctrlX = Math.round((cx0 + cx1) / 2);   // centred between the supplier and the customer
    if (has("ctrl")) b += '<g data-sym="ctrl">' + r(ctrlX - 85, 38, 170, 32, PANEL, LINE, 0, 1.6) + t(ctrlX, 59, pn.toUpperCase(), { size: 11, bold: 1 }) + r(ctrlX - 85, 70, 170, 22, PANEL, LINE, 0, 1.6) + t(ctrlX, 85, "MRP", { size: 10.5, bold: 1 }) + "</g>";

    // shipment arrows with the truck on each: supplier down to the first stock, shipping box up to the customer
    var shipTop = 158, pushIn = links[0].type === "push", pushOut = links[5].type === "push";
    if (tk) {
      b += vbar(cx0, shipTop, y0 + 8, null) + vbar(cx1, shipTop, y0 + 8, "up") + hbar(SH + 56, cx1 + 8, y0 - 8, y0 + 8);
      b += truckOn(cx0, 205, "Delivery in", every(inEvery, true)) + truckOn(cx1, 205, "Shipment out", every(outEvery, true));
    }
    // shipping box, the last step before the customer
    if (has("cust")) b += '<g data-sym="ship">' + r(SH - 56, ptop, 112, 56, PANEL, LINE, 0, 1.8) + t(SH, ptop + 24, "Shipping", { size: 11.5, bold: 1 }) + t(SH, ptop + 41, "Staging", { size: 10, fill: MUTE }) + "</g>";

    // information flow: straight thin arrow = manual, arrow with a bolt = electronic. Every arrow ends in a head at the receiver, every label sits in a box on its line.
    if (has("info")) {
      var supOrd = s.lblOrd || (inEvery === 5 ? "Order, weekly" : (inEvery === 1 ? "Order, daily" : "Order, every " + inEvery + " d")), mn = s.paper || {};
      function el(k) { return !mn[k]; }   // electronic unless the plant has marked the flow as paper
      var cL = ctrlX - 85, cR = ctrlX + 85, sRight = cx0 + 28, cLeft = cx1 - 38;
      b += info(cLeft, 54, cR, 54, el("fc"), 0.18) + lbox(Math.round(cLeft - 0.6 * (cLeft - cR)), 54, s.lblFc || "Forecast, weekly");
      b += info(cLeft, 80, cR, 80, el("fo"), 0.18) + lbox(Math.round(cLeft - 0.6 * (cLeft - cR)), 80, s.lblFo || "Firm order, daily");
      b += info(cL, 54, sRight, 54, el("sf"), 0.18) + lbox(Math.round(cL - 0.6 * (cL - sRight)), 54, s.lblSf || "Forecast, monthly");
      b += info(cL, 80, sRight, 80, el("ord"), 0.18) + lbox(Math.round(cL - 0.6 * (cL - sRight)), 80, supOrd);
      var org = [ctrlX, 92], targets = pace != null ? [pace] : [0, 1, 2, 3, 4], esch = !mn.sch;
      if (pace != null && fut && s.level) {   // schedule to the load levelling box above the pacemaker, then straight down into it
        var tx = PX[pace] - 48, by = 150, bx = tx;
        b += opath([[org[0], org[1]], [org[0], 120], [bx, 120], [bx, by - 12]], esch, 0.88) + lbox(Math.round((org[0] + bx) / 2), 120, s.lblSch || "Schedule to pacemaker");
        b += '<g>' + r(bx - 32, by - 12, 64, 24, PANEL, LINE, 0, 1.5) + t(bx - 24, by + 5, "O", { size: 11, bold: 1 }) + t(bx - 8, by + 5, "X", { size: 11, bold: 1 }) + t(bx + 8, by + 5, "O", { size: 11, bold: 1 }) + t(bx + 24, by + 5, "X", { size: 11, bold: 1 }) + ln(bx - 16, by - 12, bx - 16, by + 12, LINE, 1) + ln(bx, by - 12, bx, by + 12, LINE, 1) + ln(bx + 16, by - 12, bx + 16, by + 12, LINE, 1) + t(bx - 38, by + 4, "Load levelling", { size: 9.5, anchor: "end" }) + "</g>";
        b += ln(bx, by + 12, bx, ptop - 1, LINE, 1.5, 'marker-end="url(#mA)"');
      } else if (pace != null) {   // one schedule to the pacemaker
        var tx2 = PX[pace] - 48;
        b += opath([[org[0], org[1]], [org[0], 120], [tx2, 120], [tx2, ptop - 1]], esch, 0.88) + lbox(Math.round((org[0] + tx2) / 2), 120, s.lblSch || "Schedule to pacemaker");
      } else {   // weekly schedule to every process: each line has its own run, the farthest ones highest so no line crosses another
        var L2 = targets.filter(function (i) { return PX[i] - 48 < org[0]; }).map(function (i) { return { tx: PX[i] - 48, el: esch }; }).sort(function (a, b3) { return a.tx - b3.tx; });
        var R2 = targets.filter(function (i) { return PX[i] - 48 >= org[0]; }).map(function (i) { return { tx: PX[i] - 48, el: esch }; }); R2.push({ tx: SH - 30, el: !mn.ship, ship: true }); R2.sort(function (a, b3) { return b3.tx - a.tx; });
        [L2, R2].forEach(function (grp, gi) { grp.forEach(function (e, rank) { var yb = 112 + rank * 13, sx = org[0] + (gi ? 1 : -1) * (6 + rank * 8); b += opath([[sx, org[1]], [sx, yb], [e.tx, yb], [e.tx, ptop - 1]], e.el); if (e.ship) b += lbox(Math.round((sx + e.tx) / 2) + 40, yb, s.lblShip || "Daily ship schedule"); }); });
        b += lbox(Math.round((org[0] + L2[L2.length - 1].tx) / 2), 112 + (L2.length - 1) * 13, s.lblSch || "Weekly schedule", { fill: INK });
      }
    }

    // material line: stock between the boxes. Triangle with push arrows through it, FIFO lane, or supermarket with pull arrow and kanban loops.
    for (var k = 0; k < 6; k++) {
      var l = links[k], shipIn = k === 0 && tk, xl = k === 0 ? (tk ? cx0 + 8 : 125) : PX[k - 1] + 56, xr = k === 5 ? SH - 56 : PX[k] - 56, sxk = SX[k] - (links[k].type === "super" && k > 0 ? 8 : 0);
      var showQty = all || (R.stock && R.stock[k]), q = (V && V.stock) ? V.stock[k] : qty[k], hot = hl === "stock" + k;
      if (k === 0 && shipIn) xl = cx0 + 8;
      if (l.type === "super") {
        if (arrowsOn) b += ln(xl, y0, sxk - 24, y0, LINE, 1.7, 'marker-end="url(#mA)"') + pullArrow(sxk + 24, xr, y0, hot);
        if (showQty) {
          b += supermarket(sxk, y0, q, l.max, hot, D);
          if (arrowsOn) {
            kan = true;
            var ce = k === 5 ? SH - 56 : PX[k] - 56, xv = ce - 16, yW = PY - 62, yP = PY - 86, ty8 = ptop + 8;
            b += dashed("M" + ce + " " + ty8 + "L" + xv + " " + ty8 + "L" + xv + " " + yW + "L" + (sxk + 10) + " " + yW + "L" + (sxk + 10) + " " + (y0 - 25), hot) + card(xv, (ty8 + yW) / 2, "w");
            if (k > 0) {
              var j = k - 1; while (j > 0 && j !== pace && links[j].type === "fifo") j--;   // the signal goes to the first process of the chain that feeds this supermarket
              var pe = PX[j] + 56, xp = pe + (j === k - 1 ? 13 : 10), ly = j === k - 1 ? yP : 132;
              b += dashed("M" + (sxk - 14) + " " + (y0 - 25) + "L" + (sxk - 14) + " " + ly + "L" + xp + " " + ly + "L" + xp + " " + ty8 + "L" + pe + " " + ty8, hot) + card(j === k - 1 ? xp : sxk - 14, j === k - 1 ? (ly + ty8) / 2 : (ly + y0 - 25) / 2, "p");
            } else b += dashed("M" + (sxk - 14) + " " + (y0 - 25) + "L" + (sxk - 14) + " 162L300 162L300 104L" + (ctrlX - 60) + " 104L" + (ctrlX - 60) + " 93") + card(232, 162, "p");
          }
        }
      } else if (l.type === "fifo") {
        if (showQty) b += fifo(xl, xr, y0, l.max);
        else if (arrowsOn) b += ln(xl, y0, xr, y0, LINE, 1.7, 'marker-end="url(#mA)"');
      } else {
        if (arrowsOn) { if (k === 5 && !has("cust")) b += pushArrow(xl, xr, y0); else { b += pushArrow(xl, sxk - 26, y0); b += pushArrow(sxk + 26, xr, y0); } }
        if (showQty) b += tri(sxk, y0 - 2, q, q / D, hot);
      }
    }

    // process boxes with the operator inside, and the data box directly under
    for (var i = 0; i < 5; i++) {
      var p = s.procs[i], x = PX[i], short = A.caps[i] < D, bn = !!(o.showCap) && short;
      if (has("proc", i)) {
        b += '<g data-sym="proc' + i + '">' + r(x - 56, ptop, 112, 56, PANEL, hl === "proc" + i ? HIL : (bn ? RED : LINE), 0, hl === "proc" + i ? 3 : (bn ? 2.6 : 1.8)) + t(x, ptop + 20, p.name, { size: p.name.length > 14 ? 9.4 : 11.5, bold: 1 }) + person(x - 38, ptop + 46) + t(x - 28, ptop + 49, "x" + p.ops, { size: 10, anchor: "start" }) + "</g>";
        if (pace === i && has("info")) b += '<path d="M' + (x + 38) + " " + (ptop + 50) + "L" + (x + 38) + " " + (ptop + 30) + "L" + (x + 52) + " " + (ptop + 36) + "L" + (x + 38) + " " + (ptop + 42) + '" fill="#222" stroke="' + LINE + '" stroke-width="1.3"/>';
      }
      if (has("data", i)) {
        var v = (V && V.data && V.data[i]) || null, rows = [["C/T", v ? v.ct : p.ct, " s"], ["C/O", v ? v.co : p.co, " s"], ["Uptime", v ? v.up : Math.round(p.up * 100), " %"], ["Operators", v ? v.ops : p.ops, ""], ["Lot", v ? v.batch : p.batch, " pcs"]];
        b += r(x - 56, PY + 28, 112, 6 + rows.length * 15 + (o.showCap ? 16 : 0), PANEL, hl === "data" + i ? HIL : (bn ? RED : LINE), 0, hl === "data" + i ? 3 : (bn ? 2.4 : 1.6));
        rows.forEach(function (row, j) { b += t(x - 50, PY + 45 + j * 15, row[0], { size: 10, anchor: "start", fill: MUTE }) + t(x + 50, PY + 45 + j * 15, (row[1] === "" || row[1] == null ? "—" : fmt(row[1])) + (row[1] === "" || row[1] == null ? "" : row[2]), { size: 10.5, anchor: "end", bold: 1 }); });
        if (o.showCap) b += t(x - 50, PY + 45 + 75 + 1, "Per day", { size: 10, anchor: "start", fill: MUTE }) + t(x + 50, PY + 45 + 75 + 1, fmt(A.caps[i]) + "/d", { size: 10.5, anchor: "end", bold: 1, fill: short ? RED : INK });
      }
    }

    // kaizen bursts sit on top of the process box they improve, centred over the box so the kanban loops in the gaps beside it stay clear
    if (fut) {
      var by = {}; (s.kaizen || []).forEach(function (kz) { var m = /^p(\d)$/.exec(kz.at); var key = m ? +m[1] : "L0"; (by[key] = by[key] || []).push(kz.text); });
      Object.keys(by).forEach(function (key) {
        var lines = wrap(by[key], 14), z = burstSize(lines);
        if (key === "L0") b += burst(cx0 - 20, 330, lines);
        else b += burst(PX[+key], ptop - z.ry + 4, lines);
      });
    }

    // timeline directly under the data boxes: days on the raised steps, seconds on the lowered steps
    var bottom = dbot + 60;
    if (has("time")) {
      var ty = dbot + 34, d = A.stockDays, pcs = s.procs, tx0 = 80, b2 = "", base = ty + 28;
      b += ln(tx0, base, VBW - 212, base, "#B5B5B5", 1);
      var seq = [["w", d[0], SX[0]], ["p", pcs[0].ct, PX[0]], ["w", d[1], SX[1]], ["p", pcs[1].ct, PX[1]], ["w", d[2], SX[2]], ["p", pcs[2].ct, PX[2]], ["w", d[3], SX[3]], ["p", pcs[3].ct, PX[3]], ["w", d[4], SX[4]], ["p", pcs[4].ct, PX[4]], ["w", d[5], SX[5]]];
      var path = "M" + tx0 + " " + base;
      seq.forEach(function (e) {
        var xc = e[2], x1 = xc - 40, x2 = xc + 40;
        if (e[0] === "w") { path += "L" + x1 + " " + base + "L" + x1 + " " + ty + "L" + x2 + " " + ty + "L" + x2 + " " + base; b2 += t(xc, ty - 7, f1(e[1]) + " d", { size: 11, bold: 1 }); }
        else { path += "L" + x1 + " " + base + "L" + x1 + " " + (base + 14) + "L" + x2 + " " + (base + 14) + "L" + x2 + " " + base; b2 += t(xc, base + 30, e[1] + " s", { size: 11, bold: 1 }); }
      });
      path += "L" + (VBW - 212) + " " + base;
      b += '<path d="' + path + '" fill="none" stroke="' + LINE + '" stroke-width="1.7"/>' + b2;
      var bw = 208, bx = VBW - bw - 4, bt = base - 52, rowY = function (j) { return bt + 22 + j * 20; };
      function row(j, lab, val, col) { return t(bx + 10, rowY(j), lab, { size: 10, anchor: "start", fill: MUTE }) + t(bx + bw - 10, rowY(j), val, { size: 11.5, anchor: "end", bold: 1, fill: col || INK }); }
      b += r(bx, bt, bw, 118, PANEL, LINE, 0, 1.5) + row(0, "Production lead time", f1(A.ltDays) + " days") + row(1, "Processing time", A.ptSec + " s") + row(2, "Value-adding share", (A.vaPct < 1 ? A.vaPct.toFixed(2) : f1(A.vaPct)) + " %") + ln(bx + 10, rowY(2) + 8, bx + bw - 10, rowY(2) + 8, "#B5B5B5", 0.8) + t(bx + 10, rowY(2) + 22, "Processing time as a share of lead time,", { size: 8.5, anchor: "start", fill: MUTE }) + t(bx + 10, rowY(2) + 33, "where lead time = " + f1(A.ltDays) + " days x " + fmt(A.avail) + " s", { size: 8.5, anchor: "start", fill: MUTE }) + t(bx + 10, rowY(2) + 44, "of available time a day", { size: 8.5, anchor: "start", fill: MUTE });
      bottom = Math.max(base + 52, bt + 130);
    }
    // key for the pull signals, only when the map has any
    if ((kan && arrowsOn) || (pace != null && fut)) {
      var kx = 30, kk = "<g>";
      if (kan && arrowsOn) kk += pullArrow(30, 70, bottom + 14) + t(76, bottom + 18, "Pull", { size: 10, anchor: "start" }) + card(140, bottom + 14, "w") + t(156, bottom + 18, "Withdrawal kanban", { size: 10, anchor: "start" }) + card(296, bottom + 14, "p") + t(312, bottom + 18, "Production kanban", { size: 10, anchor: "start" });
      if (pace != null && fut) kk += '<path d="M456 ' + (bottom + 22) + "L456 " + (bottom + 6) + "L468 " + (bottom + 11) + "L456 " + (bottom + 16) + '" fill="#222" stroke="' + LINE + '" stroke-width="1.3"/>' + t(474, bottom + 18, "Pacemaker", { size: 10, anchor: "start" });
      b += kk + "</g>"; bottom += 28;
    }
    bottom += 10;
    MAP.H = bottom - 30;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 30 ' + VBW + " " + (bottom - 30) + '" role="img" aria-label="' + esc((fut ? "Future" : "Current") + " state value stream map. Lead time " + f1(A.ltDays) + " days, process time " + A.ptSec + " seconds, takt time " + f1(A.takt) + " seconds.") + '">' + r(0, 0, W, bottom + 30, BG) + DEFS + b + "</svg>";
  };
  g.MAP = MAP;
})(typeof window !== "undefined" ? window : globalThis);
