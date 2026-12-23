/* 5S Workplace Transformation: drawing. Pure functions that return SVG markup. P is a per-scene id prefix. */
(function (root) {
  "use strict";
  const FS = root.FS; const A = FS.Art = {};
  const O = "stroke=\"#15191c\" stroke-opacity=\".55\" stroke-width=\"1\"";

  A.defs = (P) => `
<linearGradient id="${P}st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f2"/><stop offset=".5" stop-color="#a3abb0"/><stop offset="1" stop-color="#cfd5d8"/></linearGradient>
<linearGradient id="${P}sd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7b848a"/><stop offset=".55" stop-color="#454c52"/><stop offset="1" stop-color="#626b71"/></linearGradient>
<linearGradient id="${P}br" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e5bf68"/><stop offset="1" stop-color="#8a6420"/></linearGradient>
<linearGradient id="${P}rd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e65a4d"/><stop offset="1" stop-color="#8a2219"/></linearGradient>
<linearGradient id="${P}bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b92d6"/><stop offset="1" stop-color="#1f4678"/></linearGradient>
<linearGradient id="${P}yl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5d64e"/><stop offset="1" stop-color="#b58d17"/></linearGradient>
<linearGradient id="${P}wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bb8450"/><stop offset="1" stop-color="#6a4122"/></linearGradient>
<linearGradient id="${P}gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#939a9f"/><stop offset="1" stop-color="#4e5459"/></linearGradient>
<linearGradient id="${P}or" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f59443"/><stop offset="1" stop-color="#ad4a10"/></linearGradient>
<linearGradient id="${P}bk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4a4a"/><stop offset="1" stop-color="#171717"/></linearGradient>
<linearGradient id="${P}wh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfbf8"/><stop offset="1" stop-color="#c9c7bf"/></linearGradient>
<linearGradient id="${P}cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c6b82"/><stop offset="1" stop-color="#22394a"/></linearGradient>
<linearGradient id="${P}wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aab4b8"/><stop offset=".62" stop-color="#8c979c"/><stop offset=".63" stop-color="#4f5d65"/><stop offset="1" stop-color="#43515a"/></linearGradient>
<linearGradient id="${P}fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5a57"/><stop offset="1" stop-color="#7d7c77"/></linearGradient>
<linearGradient id="${P}glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<radialGradient id="${P}oil" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#4a3b22"/><stop offset=".55" stop-color="#150f08"/><stop offset="1" stop-color="#0a0704"/></radialGradient>
<pattern id="${P}peg" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#c9cdcd"/><circle cx="7" cy="7" r="1.8" fill="#6f7677"/></pattern>
<pattern id="${P}mesh" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0L10 10M10 0L0 10" stroke="#9aa2a6" stroke-width=".8" fill="none"/></pattern>
<pattern id="${P}haz" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="#e8b923"/><rect width="8" height="16" fill="#1a1a1a"/></pattern>
<filter id="${P}sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="1.5" dy="3" stdDeviation="2.2" flood-color="#000" flood-opacity=".45"/></filter>
<filter id="${P}ish" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="1" dy="2" stdDeviation="1.2" flood-color="#000" flood-opacity=".5"/></filter>
<filter id="${P}blur"><feGaussianBlur stdDeviation="2.2"/></filter>
<filter id="${P}noise" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .13 0"/></filter>`;

  /* Tool glyphs. Each is drawn about (0,0) inside the box in FS.DIM. */
  const G = {
    wrench: (P) => `<rect x="-46" y="-4.5" width="68" height="9" rx="4.5" fill="url(#${P}st)" ${O}/><path d="M18 -11 Q22 -13 30 -13 L47 -13 L47 -5.5 L35 -5.5 L35 5.5 L47 5.5 L47 13 L30 13 Q22 13 18 11 Z" fill="url(#${P}st)" ${O}/><path d="M-40 -2h50" stroke="#fff" stroke-opacity=".6" stroke-width="1.2"/><circle cx="-39" cy="0" r="2" fill="#40474c"/>`,
    driver: (P) => `<rect x="-48" y="-8" width="38" height="16" rx="7" fill="url(#${P}or)" ${O}/><path d="M-40 -5v10M-34 -5v10M-28 -5v10M-22 -5v10" stroke="#5a2605" stroke-opacity=".5"/><rect x="-10" y="-2.4" width="44" height="4.8" fill="url(#${P}st)" ${O}/><path d="M34 -2.4 L48 -1 L48 1 L34 2.4Z" fill="#8a9298" ${O}/>
      <rect x="-48" y="-9" width="3" height="18" fill="#222" opacity=".15"/>`,
    hammer: (P) => `<rect x="-46" y="-3.8" width="70" height="7.6" rx="3" fill="url(#${P}wd)" ${O}/><rect x="14" y="-12" width="22" height="24" rx="2" fill="url(#${P}sd)" ${O}/><path d="M36 -9 Q47 -9 47 0 Q47 9 36 9Z" fill="url(#${P}sd)" ${O}/><path d="M16 -9h18" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>`,
    caliper: (P) => `<rect x="-50" y="-4" width="100" height="9" fill="url(#${P}st)" ${O}/><rect x="-50" y="-14" width="6" height="26" fill="url(#${P}st)" ${O}/><rect x="-14" y="-12" width="30" height="22" rx="2" fill="url(#${P}sd)" ${O}/><rect x="-10" y="-9" width="22" height="9" fill="#a9c9a5"/><path d="M-8 -6h18" stroke="#2a3a2a" stroke-width="2" stroke-dasharray="3 1.5"/><rect x="-22" y="-14" width="4" height="26" fill="url(#${P}st)" ${O}/><path d="M-40 -4v-3M-30 -4v-3M-20 -4v-3" stroke="#222" stroke-width="1"/>`,
    micro: (P) => `<path d="M-22 18 L-22 -4 Q-22 -22 0 -22 Q22 -22 22 -4 L22 4" fill="none" stroke="url(#${P}sd)" stroke-width="7" stroke-linecap="round"/><rect x="-6" y="10" width="14" height="8" fill="url(#${P}st)" ${O}/><rect x="2" y="-3" width="34" height="9" rx="2" fill="url(#${P}st)" transform="rotate(-8 20 0)" ${O}/><rect x="-26" y="-2" width="8" height="8" fill="#555"/>`,
    gauge: (P) => `<circle cx="0" cy="-2" r="20" fill="url(#${P}st)" ${O}/><circle cx="0" cy="-2" r="16" fill="#e8e5dc"/><path d="M-12 8 A15 15 0 1 1 12 8" fill="none" stroke="#444" stroke-width="1"/><path d="M0 -2 L8 -12" stroke="#b22" stroke-width="1.6"/><circle cx="0" cy="-2" r="2" fill="#333"/><rect x="-5" y="18" width="10" height="9" fill="url(#${P}br)" ${O}/>`,
    rag: (P) => `<path d="M-28 6 Q-30 -8 -14 -12 Q-4 -18 8 -12 Q26 -12 28 2 Q30 14 8 15 Q-10 18 -28 6Z" fill="#3a3430" ${O}/><path d="M-18 -2 Q-6 -8 6 -2 Q18 4 22 -1" stroke="#7a5d2d" stroke-opacity=".7" fill="none" stroke-width="2"/><ellipse cx="-4" cy="2" rx="10" ry="5" fill="#0d0a07" opacity=".6"/>`,
    box: (P) => `<path d="M-34 -14 L-18 -22 L34 -22 L34 18 L-34 18 Z" fill="#b99363" ${O}/><path d="M-34 -14 L34 -14" stroke="#7d6240"/><path d="M-6 -22 L-6 -14" stroke="#7d6240"/><rect x="-24" y="2" width="22" height="8" fill="#d9d2c0" opacity=".8"/><path d="M-30 -18 L-34 -14" stroke="#7d6240"/>`,
    glasses: (P) => `<ellipse cx="-14" cy="0" rx="12" ry="9" fill="#bfe3ea" fill-opacity=".55" stroke="#222" stroke-width="2"/><ellipse cx="14" cy="0" rx="12" ry="9" fill="#bfe3ea" fill-opacity=".55" stroke="#222" stroke-width="2"/><path d="M-2 -1 Q0 -4 2 -1" stroke="#222" stroke-width="2" fill="none"/><path d="M-26 -2 L-30 -6M26 -2 L30 -6" stroke="#222" stroke-width="2"/>`,
    bolts: (P) => `<g fill="url(#${P}sd)" ${O}><polygon points="-26,6 -20,-3 -10,-3 -4,6 -10,15 -20,15"/><polygon points="6,-4 12,-12 22,-12 28,-4 22,4 12,4"/><rect x="-14" y="-16" width="5" height="22" rx="1" transform="rotate(30 -12 -5)"/><polygon points="-6,8 0,2 8,2 12,8 8,14 0,14"/><rect x="10" y="4" width="4.5" height="19" rx="1" transform="rotate(-50 12 14)"/><circle cx="-24" cy="-8" r="6"/></g><g fill="#fff" opacity=".3"><circle cx="-24" cy="-10" r="2"/></g>`,
    oilcan: (P) => `<rect x="-16" y="-16" width="32" height="30" rx="4" fill="url(#${P}bl)" ${O}/><rect x="-11" y="-6" width="22" height="12" fill="#e9e6dc"/><path d="M-8 0h16" stroke="#333"/><path d="M12 -12 L34 -22 L36 -19 L14 -6Z" fill="url(#${P}st)" ${O}/><rect x="-6" y="-21" width="12" height="6" rx="2" fill="url(#${P}st)"/>`,
    sealkit: (P) => `<rect x="-26" y="-14" width="52" height="30" rx="2" fill="url(#${P}bl)" ${O}/><rect x="-26" y="-14" width="52" height="8" fill="#12315b" opacity=".6"/><rect x="-20" y="-2" width="40" height="11" fill="#eeeae0"/><text x="0" y="6.5" font-family="IBM Plex Sans,Arial" font-size="8" font-weight="700" text-anchor="middle" fill="#13294a">SEAL KIT</text>`,
    torque: (P) => `<rect x="-48" y="-5" width="66" height="10" rx="5" fill="url(#${P}bk)" ${O}/><rect x="-30" y="-6" width="30" height="12" fill="url(#${P}st)" opacity=".85"/><path d="M-26 -6v12M-20 -6v12M-14 -6v12M-8 -6v12" stroke="#222" stroke-width=".8"/><rect x="18" y="-9" width="22" height="18" rx="3" fill="url(#${P}st)" ${O}/><circle cx="34" cy="0" r="5" fill="#3a4147"/><rect x="38" y="-3" width="10" height="6" fill="url(#${P}sd)"/>`,
    jug: (P) => `<path d="M-14 24 L-16 -8 Q-16 -18 -6 -20 L-4 -26 L8 -26 L10 -20 Q16 -18 16 -8 L14 24Z" fill="url(#${P}wh)" ${O}/><rect x="-5" y="-30" width="12" height="6" rx="1" fill="url(#${P}rd)"/><rect x="-10" y="-4" width="20" height="18" fill="#fff" stroke="#999"/><path d="M0 -2 l6 8 l-6 8 l-6 -8z" fill="#d8462f"/><path d="M13 -14 Q22 -10 14 -2" stroke="#aaa" fill="none" stroke-width="2"/>`,
    cord: (P) => `<ellipse cx="0" cy="2" rx="24" ry="17" fill="none" stroke="#e48a2c" stroke-width="6"/><ellipse cx="0" cy="2" rx="14" ry="9" fill="none" stroke="#c8731c" stroke-width="5"/><path d="M-8 -14 l-4 4 M0 -16 l2 5" stroke="#fff" stroke-width="2"/><rect x="22" y="-20" width="14" height="12" rx="2" fill="url(#${P}bk)"/><path d="M-26 6 L-20 16" stroke="#b33" stroke-width="2"/>`,
    filters: (P) => `<g ${O}><rect x="-30" y="-10" width="18" height="26" rx="3" fill="url(#${P}or)"/><rect x="-9" y="-12" width="18" height="28" rx="3" fill="url(#${P}or)"/><rect x="12" y="-10" width="18" height="26" rx="3" fill="url(#${P}or)"/></g><path d="M-28 0h14M-7 0h14M14 0h14" stroke="#fff" stroke-opacity=".5"/><ellipse cx="0" cy="-11" rx="9" ry="2.5" fill="#6b3a1a"/>`,
    bearbox: (P) => `<rect x="-26" y="-14" width="52" height="30" rx="2" fill="url(#${P}yl)" ${O}/><rect x="-18" y="-6" width="36" height="16" fill="#f8f5ea"/><text x="0" y="6" font-family="IBM Plex Sans,Arial" font-size="9" font-weight="700" text-anchor="middle" fill="#222">6205</text><circle cx="-17" cy="-10" r="3" fill="#333" opacity=".35"/>`,
    jar: (P) => `<rect x="-14" y="-20" width="28" height="42" rx="6" fill="#d8ecef" fill-opacity=".6" stroke="#6c8c92" stroke-width="2"/><rect x="-12" y="-4" width="24" height="24" rx="4" fill="#b8e0c6" fill-opacity=".55"/><rect x="-15" y="-26" width="30" height="8" rx="2" fill="url(#${P}sd)"/><rect x="-7" y="-6" width="14" height="10" fill="#f3e9a8" transform="rotate(-6)"/><text x="0" y="2.5" font-family="IBM Plex Sans,Arial" font-size="9" font-weight="700" text-anchor="middle" fill="#7a2a1a" transform="rotate(-6)">?</text>`,
    gloves: (P) => `<rect x="-26" y="-14" width="52" height="30" rx="3" fill="url(#${P}bl)" ${O}/><rect x="-18" y="-8" width="36" height="18" fill="#dfe9f6"/><path d="M-6 -6 q6 2 6 8 q0 5 6 6" stroke="#2a4b7a" fill="none" stroke-width="2"/><rect x="-6" y="-17" width="12" height="5" rx="1" fill="#dfe9f6"/>`,
    jack: (P) => `<path d="M-18 28 L-20 8 L-14 -8 L14 -8 L20 8 L18 28Z" fill="url(#${P}rd)" ${O}/><rect x="-6" y="-22" width="12" height="16" fill="url(#${P}st)" ${O}/><rect x="-8" y="-28" width="16" height="7" rx="2" fill="url(#${P}sd)"/><rect x="20" y="4" width="22" height="5" fill="url(#${P}sd)" transform="rotate(-18 20 6)"/><rect x="-22" y="24" width="44" height="6" rx="1" fill="url(#${P}sd)"/><path d="M-12 8h24" stroke="#fff" stroke-opacity=".3"/>`,
    gearbox: (P) => `<path d="M-38 20 L-40 -8 Q-40 -22 -26 -24 L26 -24 Q40 -22 40 -8 L38 20Z" fill="url(#${P}gr)" ${O}/><rect x="-46" y="-6" width="10" height="12" fill="url(#${P}st)" ${O}/><rect x="36" y="-6" width="8" height="12" fill="url(#${P}st)" ${O}/><circle cx="0" cy="-2" r="12" fill="url(#${P}sd)" ${O}/><circle cx="0" cy="-2" r="5" fill="#222"/><rect x="-16" y="-30" width="10" height="6" fill="url(#${P}sd)"/><path d="M-30 14h60" stroke="#222" stroke-opacity=".35"/>`,
    puller: (P) => `<rect x="-5" y="-26" width="10" height="38" fill="url(#${P}sd)" ${O}/><rect x="-24" y="-24" width="48" height="8" rx="2" fill="url(#${P}st)" ${O}/><path d="M-20 -16 L-26 16 L-20 18" fill="none" stroke="url(#${P}sd)" stroke-width="6"/><path d="M20 -16 L34 10 L42 6" fill="none" stroke="url(#${P}sd)" stroke-width="6"/><circle cx="0" cy="-30" r="4" fill="url(#${P}sd)"/>`,
    grinder: (P) => `<rect x="-42" y="-8" width="52" height="16" rx="7" fill="url(#${P}bl)" ${O}/><rect x="8" y="-11" width="22" height="22" rx="4" fill="url(#${P}gr)" ${O}/><circle cx="34" cy="0" r="14" fill="url(#${P}or)" opacity=".85"/><circle cx="34" cy="0" r="3" fill="#222"/><rect x="-12" y="8" width="8" height="18" rx="3" fill="url(#${P}bk)" transform="rotate(10 -8 8)"/>`,
    meter: (P) => `<rect x="-20" y="-28" width="40" height="56" rx="7" fill="url(#${P}yl)" ${O}/><rect x="-14" y="-22" width="28" height="15" rx="2" fill="#b9d0b5"/><text x="0" y="-11" font-family="IBM Plex Sans,Arial" font-size="9" text-anchor="middle" fill="#273">0.00</text><circle cx="0" cy="8" r="10" fill="url(#${P}sd)"/><path d="M0 8 L4 3" stroke="#fff" stroke-width="1.5"/><rect x="-16" y="20" width="32" height="6" fill="#222" opacity=".6"/><rect x="-6" y="-26" width="16" height="6" fill="#fff" opacity=".9"/>`,
    toolbox: (P) => `<rect x="-36" y="-14" width="72" height="34" rx="3" fill="url(#${P}rd)" ${O}/><path d="M-34 -14 Q-34 -26 -22 -26 L22 -26 Q34 -26 34 -14" fill="none" stroke="url(#${P}sd)" stroke-width="4"/><rect x="-36" y="-2" width="72" height="3" fill="#000" opacity=".3"/><rect x="-6" y="-5" width="12" height="8" fill="url(#${P}br)"/><path d="M-30 20 l4 -34" stroke="#fff" stroke-opacity=".15"/>`,
    feeler: (P) => `<g ${O}><path d="M-6 14 L-30 -14 L-24 -18 L2 10Z" fill="url(#${P}st)"/><path d="M-4 14 L-14 -20 L-7 -22 L4 10Z" fill="url(#${P}st)"/><path d="M-2 14 L6 -22 L13 -20 L6 12Z" fill="url(#${P}st)"/></g><circle cx="0" cy="14" r="6" fill="url(#${P}sd)" ${O}/><circle cx="0" cy="14" r="2" fill="#ddd"/>`,
    grease: (P) => `<rect x="-30" y="-14" width="40" height="20" rx="3" fill="url(#${P}rd)" ${O}/><rect x="10" y="-10" width="22" height="9" fill="url(#${P}st)" ${O}/><path d="M32 -8 L40 -8 L40 -3 L32 -3" fill="url(#${P}sd)"/><rect x="-18" y="6" width="9" height="16" rx="2" fill="url(#${P}bk)" transform="rotate(8 -14 6)"/><rect x="-32" y="-8" width="6" height="12" fill="url(#${P}sd)"/>`
  };
  A.glyph = (g, P) => (G[g] || G.wrench)(P);

  /* Item group (glyph + condition marks + tag). */
  A.item = function (id, P) {
    const d = FS.Engine.def(id); const dm = FS.dim(d.g); const w = dm[0], h = dm[1]; let x = A.glyph(d.g, P);
    if (/Damaged|Unsafe|Out of calib/.test(d.cond)) x += `<path d="M${-w * 0.2} ${-h * 0.45} l7 9 l-6 6 l8 10" stroke="#e3453a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    if (/Obsolete/.test(d.cond)) x += `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#d9d2c2" opacity=".35"/>`;
    if (/Contaminated/.test(d.cond)) x += `<ellipse cx="0" cy="${h * 0.15}" rx="${w * 0.32}" ry="${h * 0.14}" fill="#0b0805" opacity=".5"/>`;
    return x;
  };
  A.tagMark = function (kind, w, h) {
    const c = kind === "red" ? "#d6392b" : kind === "repair" ? "#e8892a" : "#2b2b2b"; const t = kind === "red" ? "RED TAG" : kind === "repair" ? "REPAIR" : "DISPOSE";
    return `<g transform="translate(${-w / 2 + 2},${-h / 2 - 2}) rotate(-12)"><path d="M0 0 L6 8" stroke="#ddd" stroke-width="1"/><rect x="2" y="6" width="26" height="14" rx="1.5" fill="${c}" stroke="#fff" stroke-width="1"/><text x="15" y="16" font-family="IBM Plex Sans,Arial" font-size="5.6" font-weight="700" text-anchor="middle" fill="#fff">${t}</text></g>`;
  };

  /* Static background: the room, fixtures and machines. */
  A.bg = function (P) {
    const L = FS.LOCS; let s = "";
    s += `<rect width="1200" height="430" fill="url(#${P}wall)"/><rect width="1200" height="430" fill="url(#${P}glow)" opacity=".7"/>`;
    for (let x = 0; x < 1200; x += 120) s += `<path d="M${x} 0V430" stroke="#000" stroke-opacity=".07"/>`;
    s += `<rect y="262" width="1200" height="4" fill="#2f3a41" opacity=".5"/>`;
    // ceiling lights
    [200, 600, 1000].forEach((x) => { s += `<rect x="${x - 70}" y="0" width="140" height="9" fill="#f4f7f6"/><path d="M${x - 70} 9 L${x - 150} 90 L${x + 150} 90 L${x + 70} 9Z" fill="#fff" opacity=".07"/>`; });
    // floor
    s += `<rect y="430" width="1200" height="290" fill="url(#${P}fl)"/><rect y="430" width="1200" height="290" filter="url(#${P}noise)"/>`;
    for (let x = -600; x <= 1800; x += 150) s += `<path d="M${x} 720 L${600 + (x - 600) * 0.5} 430" stroke="#2c2c2a" stroke-opacity=".35"/>`;
    [470, 520, 585, 665].forEach((y) => { s += `<path d="M0 ${y}H1200" stroke="#2c2c2a" stroke-opacity=".3"/>`; });
    s += `<rect y="428" width="1200" height="6" fill="#222" opacity=".35"/>`;
    // tool cabinet (doors open)
    s += `<g filter="url(#${P}sh)"><rect x="38" y="140" width="198" height="292" rx="3" fill="url(#${P}cb)" ${O}/><rect x="50" y="154" width="174" height="272" fill="#24384a"/>`;
    for (let k = 1; k <= 4; k++) s += `<rect x="50" y="${160 + 64.5 * k - 5}" width="174" height="5" fill="url(#${P}sd)"/><rect x="50" y="${160 + 64.5 * k}" width="174" height="2" fill="#000" opacity=".4"/>`;
    s += `<path d="M38 140 L14 150 L14 424 L38 432Z" fill="url(#${P}cb)" ${O}/><path d="M236 140 L256 150 L256 424 L236 432Z" fill="url(#${P}cb)" ${O}/><rect x="44" y="132" width="186" height="10" fill="#2c4a60"/></g>`;
    s += `<rect x="30" y="432" width="214" height="6" fill="#000" opacity=".3"/>`;
    // shadow board
    s += `<g filter="url(#${P}sh)"><rect x="268" y="96" width="344" height="200" rx="3" fill="#7a8286"/><rect x="274" y="102" width="332" height="188" fill="url(#${P}peg)"/></g><rect x="268" y="96" width="344" height="200" rx="3" fill="none" stroke="#464e52" stroke-width="3"/>`;
    // bench
    s += `<g filter="url(#${P}sh)"><rect x="268" y="338" width="396" height="14" fill="url(#${P}wd)" ${O}/><rect x="268" y="352" width="396" height="12" fill="url(#${P}sd)"/><rect x="280" y="364" width="14" height="66" fill="url(#${P}sd)"/><rect x="640" y="364" width="14" height="66" fill="url(#${P}sd)"/><rect x="294" y="404" width="346" height="7" fill="url(#${P}st)" ${O}/></g>`;
    s += `<rect x="470" y="352" width="176" height="58" fill="#11161a"/><rect x="470" y="352" width="176" height="6" fill="url(#${P}sd)"/><rect x="474" y="404" width="168" height="6" fill="url(#${P}st)" ${O}/>`;
    s += `<rect x="300" y="372" width="160" height="30" fill="#000" opacity=".18"/>`;
    s += `<rect x="460" y="340" width="3" height="70" fill="#000" opacity=".25"/>`;
    // shelves
    s += `<g filter="url(#${P}sh)"><rect x="680" y="104" width="10" height="326" fill="url(#${P}sd)"/><rect x="940" y="104" width="10" height="326" fill="url(#${P}sd)"/>`;
    [190, 308, 424].forEach((y) => { s += `<rect x="680" y="${y}" width="270" height="9" fill="url(#${P}st)" ${O}/>`; });
    s += `</g>`;
    for (let i = 0; i < 4; i++) s += `<path d="M${694 + i * 60} 190 L${694 + i * 60} 132 L${744 + i * 60} 132 L${744 + i * 60} 190" fill="url(#${P}bl)" ${O} opacity=".92"/><rect x="${700 + i * 60}" y="172" width="38" height="14" fill="#f2efe4" opacity=".9"/>`;
    // chemical cabinet
    s += `<g filter="url(#${P}sh)"><rect x="958" y="204" width="104" height="228" fill="url(#${P}yl)" ${O}/><rect x="968" y="222" width="84" height="196" fill="#4a3d12"/>`;
    for (let k = 1; k < 4; k++) s += `<rect x="968" y="${222 + 49 * k - 3}" width="84" height="4" fill="url(#${P}sd)"/>`;
    s += `<path d="M958 204 L940 214 L940 420 L958 430Z" fill="url(#${P}yl)" ${O}/><path d="M1062 204 L1078 212 L1078 422 L1062 430Z" fill="url(#${P}yl)" ${O}/><rect x="960" y="206" width="100" height="12" fill="#2a2208"/><text x="1010" y="215.5" font-family="IBM Plex Sans,Arial" font-size="8" font-weight="700" text-anchor="middle" fill="#f2d44a">FLAMMABLE</text></g>`;
    // stores room doorway
    s += `<g filter="url(#${P}sh)"><rect x="1068" y="130" width="126" height="302" fill="#4c5459"/><rect x="1078" y="142" width="112" height="288" fill="#323c41"/>`;
    for (let k = 1; k < 4; k++) s += `<rect x="1078" y="${150 + 67 * k - 4}" width="112" height="4" fill="url(#${P}sd)"/>`;
    s += `<rect x="1068" y="112" width="126" height="18" fill="#2e3a40"/><text x="1131" y="125" font-family="IBM Plex Sans,Arial" font-size="9" font-weight="700" text-anchor="middle" fill="#fff">STORES ROOM  25 m</text></g>`;
    // floor items: cleaning station
    s += `<rect x="40" y="440" width="190" height="94" fill="#2f4a3c" opacity=".35"/><rect x="42" y="534" width="180" height="7" fill="url(#${P}st)" ${O}/><rect x="42" y="441" width="180" height="16" fill="#2e8b57"/><text x="132" y="453" font-family="IBM Plex Sans,Arial" font-size="9" font-weight="700" text-anchor="middle" fill="#fff">CLEANING STATION</text>`;
    s += `<path d="M62 560 h46 l-4 56 h-38z" fill="url(#${P}yl)" ${O}/><ellipse cx="85" cy="560" rx="23" ry="5" fill="#222"/><path d="M85 552 L150 470" stroke="url(#${P}wd)" stroke-width="5"/><path d="M144 470 l14 -4 l6 16 l-18 4z" fill="#c9a24a" ${O}/><rect x="152" y="570" width="14" height="38" rx="4" fill="url(#${P}bl)"/><rect x="172" y="574" width="14" height="34" rx="4" fill="url(#${P}or)"/><rect x="154" y="563" width="8" height="8" fill="#eee"/>`;
    // waste area
    s += `<rect x="268" y="566" width="62" height="112" rx="3" fill="url(#${P}gr)" ${O}/><rect x="338" y="566" width="62" height="112" rx="3" fill="url(#${P}rd)" ${O}/><rect x="268" y="560" width="62" height="10" rx="2" fill="#222"/><rect x="338" y="560" width="62" height="10" rx="2" fill="#222"/><text x="299" y="660" font-family="IBM Plex Sans,Arial" font-size="8" font-weight="700" text-anchor="middle" fill="#fff">WASTE</text><text x="369" y="660" font-family="IBM Plex Sans,Arial" font-size="8" font-weight="700" text-anchor="middle" fill="#fff">OILY WASTE</text>`;
    // drill press M-01
    s += `<g filter="url(#${P}sh)"><rect x="448" y="664" width="144" height="26" rx="2" fill="url(#${P}sd)" ${O}/><rect x="506" y="520" width="20" height="146" fill="url(#${P}st)" ${O}/><rect x="462" y="600" width="108" height="16" fill="url(#${P}gr)" ${O}/><rect x="498" y="603" width="26" height="4" fill="#222"/><rect x="470" y="448" width="98" height="74" rx="6" fill="url(#${P}gr)" ${O}/><rect x="532" y="450" width="40" height="46" rx="14" fill="url(#${P}bl)" ${O}/><rect x="510" y="522" width="12" height="52" fill="url(#${P}sd)"/><rect x="505" y="574" width="22" height="20" rx="3" fill="url(#${P}st)" ${O}/><path d="M566 528 L604 528 M604 520 L604 536" stroke="#3a4147" stroke-width="4" stroke-linecap="round"/><rect x="474" y="458" width="56" height="52" rx="3" fill="url(#${P}or)" ${O}/><circle cx="480" cy="464" r="2.6" fill="#333"/><circle cx="524" cy="464" r="2.6" fill="#333"/><circle cx="480" cy="504" r="2.6" fill="#333"/><circle cx="524" cy="504" r="2.6" fill="#333"/><text x="502" y="487" font-family="IBM Plex Sans,Arial" font-size="7" font-weight="700" text-anchor="middle" fill="#2b1604">BELT GUARD</text><rect x="478" y="448" width="12" height="6" fill="#222"/></g><text x="520" y="708" font-family="IBM Plex Sans,Arial" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" opacity=".0">M-01</text>`;
    // hydraulic pack M-02
    s += `<g filter="url(#${P}sh)"><rect x="744" y="664" width="150" height="24" rx="2" fill="url(#${P}sd)" ${O}/><rect x="752" y="578" width="124" height="88" rx="3" fill="url(#${P}bl)" ${O}/><path d="M752 600 H876 M752 640 H876" stroke="#0f2a4c" stroke-opacity=".5"/><rect x="838" y="540" width="50" height="62" rx="12" fill="url(#${P}gr)" ${O}/><path d="M846 548 V596 M858 548 V596 M870 548 V596" stroke="#222" stroke-opacity=".4"/><rect x="760" y="494" width="22" height="86" fill="url(#${P}sd)"/><rect x="750" y="484" width="44" height="52" rx="3" fill="url(#${P}wh)" ${O}/><circle cx="772" cy="504" r="12" fill="#e8e5dc" stroke="#333"/><path d="M772 504 L779 497" stroke="#b22" stroke-width="1.8"/><circle cx="772" cy="524" r="5" fill="#cc2b22"/><path d="M804 580 Q824 556 840 580" fill="none" stroke="url(#${P}bk)" stroke-width="7"/><rect x="812" y="598" width="12" height="14" fill="url(#${P}br)" ${O}/></g>`;
    // red-tag cage
    s += `<rect x="930" y="484" width="258" height="214" fill="#6b1f19" opacity=".22"/><rect x="934" y="490" width="250" height="204" fill="url(#${P}mesh)" opacity=".7"/><rect x="930" y="484" width="258" height="8" fill="#c8392b"/><rect x="930" y="484" width="8" height="214" fill="#c8392b"/><rect x="1180" y="484" width="8" height="214" fill="#c8392b"/>`;
    [563, 622, 681].forEach((y) => { s += `<rect x="938" y="${y}" width="242" height="5" fill="url(#${P}st)" ${O}/>`; });
    s += `<rect x="960" y="468" width="198" height="18" fill="#c8392b"/><text x="1059" y="481" font-family="IBM Plex Sans,Arial" font-size="9.5" font-weight="700" text-anchor="middle" fill="#fff">RED-TAG AREA  HOLD FOR DECISION</text>`;
    // cart
    s += `<g filter="url(#${P}sh)"><rect x="596" y="500" width="128" height="6" fill="url(#${P}st)" ${O}/><rect x="596" y="536" width="128" height="6" fill="url(#${P}st)" ${O}/><rect x="600" y="462" width="5" height="96" fill="url(#${P}sd)"/><rect x="714" y="500" width="5" height="58" fill="url(#${P}sd)"/><path d="M600 462 H574 V500" fill="none" stroke="url(#${P}sd)" stroke-width="5"/><circle cx="610" cy="566" r="7" fill="#222"/><circle cx="708" cy="566" r="7" fill="#222"/></g>`;
    // wall signs
    s += `<rect x="624" y="108" width="50" height="14" fill="#2e8b57"/><text x="649" y="118" font-family="IBM Plex Sans,Arial" font-size="7" font-weight="700" text-anchor="middle" fill="#fff">5S AREA</text>`;
    return s;
  };

  A.lblPos = { sboard: [282, 83], bdrawer: [478, 410], cabinet: [52, 128], bins: [690, 108], shelfMid: [690, 197], shelfLow: [690, 314], chem: [968, 190], cart: [598, 446], rstore: [1076, 96], clean: [48, 458], bench: [285, 276] };
  A.symbol = function (k) {
    const c = { tool: "#3a6fb5", prec: "#7b4fb0", chem: "#e0a31a", heavy: "#c8392b", spare: "#2e8b57", clean: "#2e8b57", ppe: "#2f6fb5" }[k] || "#555";
    return c;
  };
})(typeof window !== "undefined" ? window : globalThis);
