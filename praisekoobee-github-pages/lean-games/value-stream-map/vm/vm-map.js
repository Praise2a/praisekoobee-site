/* Value stream map drawing. Returns an SVG string from a state and its analysis. No DOM, no randomness.
   Symbols follow the common value stream mapping set (Rother and Shook, Learning to See): customer and supplier, process box with data box,
   inventory triangle, push arrow, supermarket, FIFO lane, truck, kanban, load levelling box, kaizen burst, production control, information flow. */
(function (g) {
  "use strict";
  var MAP = {}, VM = g.VM;
  var W = 1560, H = 690, BG = "#1A1816", PANEL = "#2A2622", LINE = "#C5BDB2", INK = "#E8E2D6", MUTE = "#A39B90", GOLD = "#C9A961", YEL = "#E3B341", GRN = "#6FB58A", BLU = "#6BA7D6", RED = "#E0705A";
  var PX = [285, 500, 715, 930, 1145], PY = 270, GAPX = [177, 392, 607, 822, 1037];   // process centres; stock x on the arrow after each (index 0 is in front of cut)
  MAP.W = W - 12; MAP.H = H - 74; MAP.PX = PX;
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function t(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + Math.round((o.size || 12) * 1.14 * 10) / 10 + '" fill="' + (o.fill || INK) + '" text-anchor="' + (o.anchor || "middle") + '" font-weight="' + (o.bold ? 600 : 400) + '" font-family="IBM Plex Sans,Arial,sans-serif"' + (o.cls ? ' class="' + o.cls + '"' : "") + '>' + esc(s) + "</text>"; }
  function r(x, y, w, h, fill, stroke, rx, sw) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + (fill || "none") + '" stroke="' + (stroke || "none") + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function ln(x1, y1, x2, y2, c, w, extra) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || LINE) + '" stroke-width="' + (w || 1.5) + '" ' + (extra || "") + "/>"; }
  function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }
  var DEFS = '<defs><marker id="mA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + LINE + '"/></marker><marker id="mB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + BLU + '"/></marker><marker id="mG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + GRN + '"/></marker><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="' + LINE + '" stroke-width="2"/></pattern></defs>';

  function factory(x, y, name, sub, hl) {
    return '<g data-sym="' + (hl || "") + '">' + '<path d="M' + (x - 36) + " " + (y + 26) + "L" + (x - 36) + " " + (y - 4) + "L" + (x - 19) + " " + (y - 15) + "L" + (x - 19) + " " + (y - 4) + "L" + (x - 2) + " " + (y - 15) + "L" + (x - 2) + " " + (y - 4) + "L" + (x + 15) + " " + (y - 15) + "L" + (x + 15) + " " + (y - 26) + "L" + (x + 24) + " " + (y - 26) + "L" + (x + 24) + " " + (y + 26) + 'Z" fill="' + PANEL + '" stroke="' + LINE + '" stroke-width="1.6"/>' + t(x, y + 44, name, { size: 12, bold: 1 }) + (sub ? t(x, y + 58, sub, { size: 10.5, fill: YEL }) : "") + "</g>";
  }
  function lbl2(x, y, txt, col) {   // a label of up to two lines, split near the middle at a space
    var w = String(txt), i = w.length > 22 ? w.lastIndexOf(" ", Math.ceil(w.length / 2) + 4) : -1;
    if (i < 8) return t(x, y + 6, w, { size: 10.5, fill: col });
    return t(x, y, w.slice(0, i), { size: 10.5, fill: col }) + t(x, y + 13, w.slice(i + 1), { size: 10.5, fill: col });
  }
  function bolt(x1, y, x2, y2) {   // electronic information: line with a lightning kink in the middle, head at x2
    var mx = (x1 + x2) / 2, d = x2 < x1 ? -1 : 1;
    return '<path d="M' + x1 + " " + y + "L" + (mx + 14 * d) + " " + y + "L" + (mx + 4 * d) + " " + (y - 9) + "L" + (mx - 4 * d) + " " + (y + 9) + "L" + (mx - 14 * d) + " " + y + "L" + (x2 + 4 * d) + " " + y + '" fill="none" stroke="' + BLU + '" stroke-width="1.7" marker-end="url(#mB)"/>';
  }
  function sched(sx, sy, tx, lvl, ty, box) {   // electronic arrow from the control box to one process; with a load levelling box in the line when box is its top y
    var yk = ty - 17, p = "M" + sx + " " + sy, out = "";
    if (!lvl) lvl = sy;
    p += "L" + sx + " " + lvl; if (tx !== sx) p += "L" + tx + " " + lvl;
    if (box) {
      out += '<path d="' + p + "L" + tx + " " + box + '" fill="none" stroke="' + BLU + '" stroke-width="1.5" marker-end="url(#mB)"/>';
      out += '<g>' + r(tx - 32, box, 64, 24, PANEL, GOLD, 2, 1.6) + ln(tx - 16, box, tx - 16, box + 24, GOLD, 1.2) + ln(tx, box, tx, box + 24, GOLD, 1.2) + ln(tx + 16, box, tx + 16, box + 24, GOLD, 1.2) + t(tx - 38, box + 16, "Load levelling", { size: 9.5, fill: GOLD, anchor: "end" }) + "</g>";
      p = "M" + tx + " " + (box + 24);
    }
    p += "L" + tx + " " + (yk - 8) + "L" + (tx + 6) + " " + (yk - 2) + "L" + (tx - 6) + " " + (yk + 2) + "L" + tx + " " + (yk + 8) + "L" + tx + " " + ty;
    return out + '<path d="' + p + '" fill="none" stroke="' + BLU + '" stroke-width="1.5" marker-end="url(#mB)"/>';
  }
  function truck(x, y, label, sub) {
    return '<g>' + r(x - 34, y - 14, 42, 26, PANEL, LINE, 3, 1.6) + r(x + 8, y - 6, 22, 18, PANEL, LINE, 3, 1.6) + '<circle cx="' + (x - 20) + '" cy="' + (y + 14) + '" r="4.5" fill="' + INK + '"/><circle cx="' + (x + 18) + '" cy="' + (y + 14) + '" r="4.5" fill="' + INK + '"/>' + t(x, y + 36, label, { size: 10.5 }) + (sub ? t(x, y + 49, sub, { size: 10, fill: MUTE }) : "") + "</g>";
  }
  function vbar(x, y1, y2, head) {   // vertical striped shipment bar, optional arrowhead at the top
    var h = 8, top = head ? y1 + 13 : y1, s = '<rect x="' + (x - h) + '" y="' + top + '" width="' + (2 * h) + '" height="' + (y2 - top) + '" fill="url(#hatch)" stroke="' + LINE + '" stroke-width="1.3"/>';
    if (head) s += '<path d="M' + (x - h - 5) + " " + (y1 + 13) + "L" + x + " " + y1 + "L" + (x + h + 5) + " " + (y1 + 13) + 'Z" fill="url(#hatch)" stroke="' + LINE + '" stroke-width="1.3"/>';
    return s;
  }
  function hbar(x1, x2, ya, yb) { return '<rect x="' + x1 + '" y="' + ya + '" width="' + (x2 - x1) + '" height="' + (yb - ya) + '" fill="url(#hatch)" stroke="' + LINE + '" stroke-width="1.3"/>'; }
  function truckOn(x, y, label, sub, anc) {   // truck symbol on the shipment line; label to the left of it
    return '<g data-sym="truck">' + truckBody(x + 2, y) + t(x - 42, y - 2, label, { size: 10.5, anchor: "end" }) + t(x - 42, y + 11, sub, { size: 9.5, fill: MUTE, anchor: "end" }) + "</g>";
  }
  function truckBody(x, y) { return r(x - 34, y - 14, 42, 26, PANEL, LINE, 3, 1.6) + r(x + 8, y - 6, 22, 18, PANEL, LINE, 3, 1.6) + '<circle cx="' + (x - 20) + '" cy="' + (y + 14) + '" r="4.5" fill="' + INK + '"/><circle cx="' + (x + 18) + '" cy="' + (y + 14) + '" r="4.5" fill="' + INK + '"/>'; }
  function tri(x, y, qty, days, label, hot) {
    return '<g>' + '<path d="M' + x + " " + (y - 21) + "L" + (x + 23) + " " + (y + 18) + "L" + (x - 23) + " " + (y + 18) + 'Z" fill="' + PANEL + '" stroke="' + (hot ? GOLD : YEL) + '" stroke-width="' + (hot ? 2.6 : 1.8) + '"/>' + t(x, y + 11, "I", { size: 14, bold: 1, fill: YEL }) + t(x, y + 34, qty == null ? "?" : fmt(qty), { size: 11.5, bold: 1 }) + t(x, y + 47, days == null ? "" : f1(days) + " d", { size: 10.5, fill: MUTE }) + "</g>";
  }
  function pushArrow(x1, x2, y) {   // striped block arrow
    var h = 8, hd = 12;
    return '<path d="M' + x1 + " " + (y - h) + "L" + (x2 - hd) + " " + (y - h) + "L" + (x2 - hd) + " " + (y - h - 5) + "L" + x2 + " " + y + "L" + (x2 - hd) + " " + (y + h + 5) + "L" + (x2 - hd) + " " + (y + h) + "L" + x1 + " " + (y + h) + 'Z" fill="url(#hatch)" stroke="' + LINE + '" stroke-width="1.3"/>';
  }
  function flowArrow(x1, x2, y) { return ln(x1, y, x2, y, LINE, 2.2, 'marker-end="url(#mA)"'); }
  function supermarket(x, y, qty, max, hot, dem) {
    return '<g><path d="M' + (x - 24) + " " + (y - 22) + "L" + (x + 24) + " " + (y - 22) + "L" + (x + 24) + " " + (y + 22) + "L" + (x - 24) + " " + (y + 22) + "M" + (x - 24) + " " + (y - 7) + "L" + (x + 24) + " " + (y - 7) + "M" + (x - 24) + " " + (y + 8) + "L" + (x + 24) + " " + (y + 8) + '" stroke="' + (hot ? GOLD : GRN) + '" stroke-width="2.4" fill="none"/>' + t(x, y - 28, "max " + fmt(max), { size: 11, bold: 1 }) + t(x, y - 41, f1(max / dem) + " d", { size: 10.5, fill: MUTE }) + "</g>";
  }
  function fifo(x, y, max) {
    return '<g>' + ln(x - 42, y - 12, x + 42, y - 12, GRN, 2.6) + ln(x - 42, y + 12, x + 42, y + 12, GRN, 2.6) + ln(x - 34, y, x + 34, y, GRN, 1.6, 'marker-end="url(#mG)"') + t(x, y - 17, "FIFO", { size: 10.5, bold: 1, fill: GRN }) + t(x, y + 30, "max " + fmt(max), { size: 11, bold: 1 }) + "</g>";
  }
  function kanbanCard(x, y, kind) { var c = kind === "w" ? BLU : GRN; return '<path d="M' + (x - 11) + " " + (y - 9) + "L" + (x + 5) + " " + (y - 9) + "L" + (x + 11) + " " + (y - 3) + "L" + (x + 11) + " " + (y + 9) + "L" + (x - 11) + " " + (y + 9) + 'Z" fill="#232A22" stroke="' + c + '" stroke-width="1.6"/>' + t(x, y + 5, kind === "w" ? "W" : "P", { size: 11, bold: 1 }); }
  function burstSize(lines) { var m = 0; lines.forEach(function (l) { m = Math.max(m, l.length); }); return { rx: Math.max(62, m * 3.3 + 30), ry: 17 + lines.length * 8 }; }
  function burst(x, y, lines) {   // text sits inside the star: the star is sized from its longest line
    var z = burstSize(lines), n = lines.length, rx = z.rx, ry = z.ry, pts = [], i, a, rr;
    for (i = 0; i < 20; i++) { a = Math.PI * i / 10; rr = i % 2 ? 0.8 : 1; pts.push((x + Math.cos(a) * rx * rr).toFixed(1) + "," + (y + Math.sin(a) * ry * rr).toFixed(1)); }
    var s = '<polygon points="' + pts.join(" ") + '" fill="#3A2F1A" stroke="' + GOLD + '" stroke-width="1.6"/>';
    lines.forEach(function (l, k) { s += t(x, y - (n - 1) * 5.5 + k * 11 + 3.5, l, { size: 9.5, fill: "#F0E4C8" }); });
    return s;
  }
  function person(x, y) { return '<g><circle cx="' + x + '" cy="' + (y - 9) + '" r="4" fill="none" stroke="' + LINE + '" stroke-width="1.5"/><path d="M' + (x - 6) + " " + (y + 8) + "Q" + x + " " + (y - 8) + " " + (x + 6) + " " + (y + 8) + 'Z" fill="none" stroke="' + LINE + '" stroke-width="1.5"/></g>'; }
  function zig(x1, y1, x2, y2) { var mx = (x1 + x2) / 2; return '<path d="M' + x1 + " " + y1 + "L" + (mx + 12) + " " + y1 + "L" + (mx - 12) + " " + y2 + "L" + x2 + " " + y2 + '" fill="none" stroke="' + BLU + '" stroke-width="1.7" marker-end="url(#mB)"/>'; }

  /* o.reveal says what the player has drawn so far. o.vals holds what they typed into the data boxes. */
  MAP.render = function (s, A, o) {
    o = o || {};
    var R = o.reveal || { all: true }, all = !!R.all, V = o.vals || null, fut = !!o.future;
    function has(k, i) { if (all) return true; var v = R[k]; return i == null ? !!v : !!(v && v[i]); }
    var b = DEFS + r(0, 0, W, H, BG);
    var hl = o.hl || "";
    // customer, supplier, production control
    var D = A.demand, unit = s.unit || "chairs", cn = s.custName || VM.PLANT.customer.name, sn = s.supName || VM.PLANT.supplier.name, pn = s.ctrlName || "Production control";
    if (has("cust")) b += factory(1470, 95, cn, D + " " + unit + " a day", "cust");
    if (has("sup")) b += factory(120, 95, sn, null, "sup");
    var ctrlX = 700, ctrlY = 62;
    if (has("ctrl")) b += '<g>' + r(ctrlX - 95, ctrlY - 22, 190, 38, PANEL, BLU, 3, 1.8) + r(ctrlX - 105, ctrlY + 16, 210, 10, PANEL, BLU, 2, 1.8) + t(ctrlX, ctrlY + 2, pn, { size: 12.5, bold: 1 }) + "</g>";
    // shipment lines: supplier to first stock, last stock to customer. The truck sits on each line, with its frequency beside it.
    var y0s = PY, ship = "";
    if (has("truck")) {
      var inEvery = s.supplier.every, outEvery = Math.max(1, Math.round(s.shipEvery || 1));
      function every(n, w) { return n === 1 ? "1 truck a day" : (n === 5 && w ? "1 truck a week" : "1 truck every " + n + " days"); }
      var pushIn = s.links[0].type === "push", pushOut = s.links[5].type === "push", ty1 = 192;
      if (pushIn) ship += vbar(120, 172, y0s + 8, null); else ship += ln(120, 172, 120, y0s, LINE, 2.2);
      if (pushOut) ship += vbar(1470, 172, y0s + 8, "up") + hbar(1200, 1478, y0s - 8, y0s + 8); else ship += ln(1470, y0s, 1470, 172, LINE, 2.2, 'marker-end="url(#mA)"') + ln(1200, y0s, 1470, y0s, LINE, 2.2);
      ship += truckOn(120, ty1, "Delivery in", every(inEvery, true), "end") + truckOn(1470, ty1, "Shipment out", every(outEvery, true), "end");
      b += ship;
    }
    // information flow. Straight thin arrow = manual information, bolt arrow = electronic information. Every arrow ends in a head at the receiver.
    if (has("info")) {
      var ctl = "Production control";
      b += bolt(1425, 62, ctrlX + 105, 62, "inf") + lbl2(1262, 38, (s.lblFc || "Forecast and firm orders, daily"), BLU);
      b += ln(ctrlX - 105, 62, 176, 62, LINE, 1.5, 'marker-end="url(#mA)"') + lbl2(400, 36, (s.lblOrd || (s.supplier.every === 5 ? "Order to supplier, weekly" : (s.supplier.every === 1 ? "Order to supplier, daily" : "Order to supplier, every " + s.supplier.every + " days"))), LINE);
      var tgt = s.control.mode === "mrp" ? [0, 1, 2, 3, 4] : [s.control.pace];
      var st = { 0: [630, 106], 1: [662, 120], 2: [715, 0], 3: [768, 120], 4: [800, 106] }, ptop = PY - 20, lx, ly, lan;
      tgt.forEach(function (i) {
        var sp = s.control.mode === "mrp" ? st[i] : [PX[i] < ctrlX - 20 ? 660 : (PX[i] > ctrlX + 20 ? 745 : PX[i]), 118];
        var box = (s.control.mode !== "mrp" && fut && s.level) ? 150 : 0;
        b += sched(sp[0], 88, PX[i], sp[1], ptop, box);
        if (s.control.mode !== "mrp") { lx = (sp[0] + PX[i]) / 2; ly = sp[1] - 7; lan = "middle"; }
      });
      if (s.control.mode === "mrp") b += t(ctrlX - 120, 100, s.lblSch || "Weekly schedule to every process", { size: 10.5, anchor: "end", fill: BLU });
      else b += t(Math.max(lx, ctrlX + 60), ly, s.lblSch || "One schedule, to the pacemaker only", { size: 10.5, anchor: "middle", fill: BLU });
    }
    // stock points and arrows
    var links = s.links, qty = A.stocks;
    function stockAt(k) { return all || (R.stock && R.stock[k]); }
    var sx = [180, 392, 607, 822, 1037, 1262];                        // x of stock symbol k
    var ax = [[125, 225], [340, 445], [555, 660], [770, 875], [985, 1090], [1200, 1335]]; var tk = has("truck"); // arrows after stock point ... into the next thing
    var arrowsOn = all || R.flow, y0 = PY, kan = false;
    for (var k = 0; k < 6; k++) {
      var l = links[k], sy = y0 - 81, shipIn = k === 0 && tk, shipOut = k === 5 && tk;
      var showQty = all || (R.stock && R.stock[k]);
      var q = (V && V.stock) ? V.stock[k] : qty[k];
      var xl = k === 0 ? (tk ? 128 : 125) : PX[k - 1] + 56, xr = k === 5 ? (tk ? 1462 : 1335) : PX[k] - 56;   // left and right ends of the slot on the flow line
      if (l.type === "super") {
        // the supermarket sits on the line: process, supermarket, process. Withdrawal kanban runs from the downstream side back to it, production kanban from it back to the upstream process.
        if (arrowsOn) {
          b += flowArrow(xl - (k === 0 && tk ? 2 : 0), sx[k] - 25, y0);
          b += flowArrow(sx[k] + 25, xr, y0);
        }
        if (showQty) {
          b += supermarket(sx[k], y0, q, l.max, hl === "stock" + k, D);
          if (arrowsOn) {
            kan = true;
            var wx = k === 5 ? 1385 : PX[k] - 56, px = k === 0 ? 136 : PX[k - 1] + 56;
            if (k === 5) b += '<line x1="1385" y1="' + (y0 + 8) + '" x2="1385" y2="' + (y0 + 31) + '" stroke="' + BLU + '" stroke-width="1.5"/>';
            b += '<path d="M' + wx + " " + (y0 + 31) + "L" + (sx[k] + 10) + " " + (y0 + 31) + "L" + (sx[k] + 10) + " " + (y0 + 24) + '" fill="none" stroke="' + BLU + '" stroke-width="1.5" marker-end="url(#mB)"/>';
            b += '<path d="M' + (sx[k] - 10) + " " + (y0 + 24) + "L" + (sx[k] - 10) + " " + (y0 + 49) + "L" + px + " " + (y0 + 49) + '" fill="none" stroke="' + BLU + '" stroke-width="1.5" marker-end="url(#mB)"/>';
            b += kanbanCard((sx[k] + wx) / 2 + 4, y0 + 31, "w") + kanbanCard((sx[k] + px) / 2 - 4, y0 + 49, "p");
          }
        }
      } else if (l.type === "fifo") {
        if (arrowsOn) { b += flowArrow(xl, sx[k] - 44, y0); b += flowArrow(sx[k] + 44, xr, y0); }
        if (showQty) b += fifo(sx[k], y0, l.max);
      } else {
        if (arrowsOn && !shipIn && !shipOut) b += pushArrow(xl, xr, y0);
        else if (arrowsOn && shipIn) b += pushArrow(112, xr, y0);
        if (showQty) b += tri(sx[k], sy, q, q / D, "", hl === "stock" + k);
      }
    }
    if (kan && (all || R.flow)) b += '<g>' + kanbanCard(60, 640, "w") + t(76, 644, "Withdrawal kanban", { size: 10, anchor: "start", fill: BLU }) + kanbanCard(230, 640, "p") + t(246, 644, "Production kanban", { size: 10, anchor: "start", fill: BLU }) + "</g>";
    // process boxes and data boxes
    for (var i = 0; i < 5; i++) {
      var p = s.procs[i], x = PX[i], bn = !!(o.mark && o.mark.bottleneck === i) && !!o.showCap && A.caps[i] < D;
      if (has("proc", i)) {
        b += '<g data-sym="proc' + i + '">' + r(x - 56, PY - 17, 112, 34, PANEL, hl === "proc" + i ? GOLD : (bn ? RED : LINE), 3, hl === "proc" + i ? 2.8 : 1.8) + t(x, PY + 5, p.name, { size: p.name.length > 14 ? 9.2 : 11.5, bold: 1 }) + "</g>";
        b += person(x - 40, PY - 34) + t(x - 30, PY - 31, "x" + p.ops, { size: 10.5, anchor: "start", fill: MUTE });
        if (s.control.mode !== "mrp" && s.control.pace === i && has("info")) b += '<path d="M' + (x + 30) + " " + (PY - 17) + "L" + (x + 30) + " " + (PY - 44) + "L" + (x + 52) + " " + (PY - 37) + "L" + (x + 30) + " " + (PY - 30) + '" fill="' + GOLD + '" stroke="' + GOLD + '" stroke-width="1.5"/>' + t(x + 31, PY - 49, "Pacemaker", { size: 10, anchor: "start", fill: GOLD, bold: 1 });
      }
      if (has("data", i)) {
        var v = (V && V.data && V.data[i]) || null, rows = [["C/T", v ? v.ct : p.ct, " s"], ["C/O", v ? v.co : p.co, " s"], ["Uptime", v ? v.up : Math.round(p.up * 100), " %"], ["Operators", v ? v.ops : p.ops, ""], ["Lot", v ? v.batch : p.batch, " pcs"]];
        b += r(x - 56, PY + 17, 112, 6 + rows.length * 15 + (o.showCap ? 16 : 0), "none", hl === "data" + i ? GOLD : (bn ? RED : LINE), 0, hl === "data" + i ? 2.8 : 1.6);
        rows.forEach(function (row, j) { b += t(x - 50, PY + 34 + j * 15, row[0], { size: 10.5, anchor: "start", fill: MUTE }) + t(x + 50, PY + 34 + j * 15, (row[1] === "" || row[1] == null ? "—" : fmt(row[1])) + (row[1] === "" || row[1] == null ? "" : row[2]), { size: 11, anchor: "end", bold: 1 }); });
        if (o.showCap) b += t(x - 50, PY + 34 + 5 * 15 + 1, "Per day", { size: 10.5, anchor: "start", fill: MUTE }) + t(x + 50, PY + 34 + 5 * 15 + 1, fmt(A.caps[i]) + "/d", { size: 11, anchor: "end", bold: 1, fill: A.caps[i] >= D ? GRN : RED });
      }
    }
    // kaizen bursts: each one touches the bottom of the data box of the process it improves
    if (fut) {
      var by = {}; (s.kaizen || []).forEach(function (kz) { var m = /^p(\d)$/.exec(kz.at); var key = m ? +m[1] : "L0"; (by[key] = by[key] || []).push(kz.text); });
      var dbot = PY + 17 + 6 + 5 * 15 + (o.showCap ? 16 : 0);
      Object.keys(by).forEach(function (key) {
        var lines = by[key], z = burstSize(lines);
        if (key === "L0") b += burst(110, 372, lines) ;
        else b += burst(PX[+key], dbot + z.ry * 0.75 + 16, lines);
      });
    }
    // timeline
    if (has("time")) {
      var ty = 520, up = 34, tx0 = 115, b2 = "", cx = tx0, d = A.stockDays, pcs = s.procs;
      var pts = [[tx0, ty]];
      b += ln(tx0, ty + 28, 1450, ty + 28, "#4a443d", 1);
      var xs = [172, 285, 392, 500, 607, 715, 822, 930, 1037, 1145, 1262];
      var seq = [["w", d[0], 180], ["p", pcs[0].ct, 285], ["w", d[1], 392], ["p", pcs[1].ct, 500], ["w", d[2], 607], ["p", pcs[2].ct, 715], ["w", d[3], 822], ["p", pcs[3].ct, 930], ["w", d[4], 1037], ["p", pcs[4].ct, 1145], ["w", d[5], 1262]];
      var path = "M" + tx0 + " " + (ty + 28), x0;
      seq.forEach(function (e, j) {
        var xc = e[2], x1 = xc - 40, x2 = xc + 40;
        if (e[0] === "w") { path += "L" + x1 + " " + (ty + 28) + "L" + x1 + " " + ty + "L" + x2 + " " + ty + "L" + x2 + " " + (ty + 28); b2 += t(xc, ty - 8, f1(e[1]) + " d", { size: 11.5, bold: 1, fill: RED }); }
        else { path += "L" + x1 + " " + (ty + 28) + "L" + x1 + " " + (ty + 28 + 14) + "L" + x2 + " " + (ty + 28 + 14) + "L" + x2 + " " + (ty + 28); b2 += t(xc, ty + 28 + 30, e[1] + " s", { size: 11.5, bold: 1, fill: GRN }); }
      });
      path += "L1450 " + (ty + 28);
      b += '<path d="' + path + '" fill="none" stroke="' + LINE + '" stroke-width="1.8"/>' + b2;
      b += r(1398, 490, 148, 84, "#0f0e0d", GOLD, 2, 1.4) + t(1408, 509, "Lead time", { size: 10.5, anchor: "start", fill: MUTE }) + t(1538, 509, f1(A.ltDays) + " days", { size: 12, anchor: "end", bold: 1 }) + t(1408, 529, "Process time", { size: 10.5, anchor: "start", fill: MUTE }) + t(1538, 529, A.ptSec + " s", { size: 12, anchor: "end", bold: 1 }) + t(1408, 549, "Value-adding", { size: 10.5, anchor: "start", fill: MUTE }) + t(1538, 549, (A.vaPct < 1 ? A.vaPct.toFixed(2) : f1(A.vaPct)) + " %", { size: 12, anchor: "end", bold: 1 }) + t(1408, 568, "Takt", { size: 10.5, anchor: "start", fill: MUTE }) + t(1538, 568, f1(A.takt) + " s", { size: 12, anchor: "end", bold: 1 });
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 24 ' + (W - 12) + " " + (H - 74) + '" role="img" aria-label="' + esc((fut ? "Future" : "Current") + " state value stream map. Lead time " + f1(A.ltDays) + " days, process time " + A.ptSec + " seconds, takt time " + f1(A.takt) + " seconds.") + '">' + b + "</svg>";
  };
  g.MAP = MAP;
})(typeof window !== "undefined" ? window : globalThis);
