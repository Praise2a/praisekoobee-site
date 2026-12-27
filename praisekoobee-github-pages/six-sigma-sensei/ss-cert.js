/* Six Sigma Sensei: certificates of completion.
   One certificate per belt. It stays locked until every released lesson in that belt reads Complete
   in this browser's saved progress, then the learner types a name and can download or print it.
   Mount points: <div data-ss-cert="yellow"></div> (one belt) or <div data-ss-cert="all"></div> (every belt). */
(function () {
  'use strict';
  var C = window.SSCore, D = window.SSDATA;
  if (!C || !D) return;
  var NAME_KEY = 'pk-ssz-cert-name';

  var BELT = {
    yellow: { colour: '#E3C14B', edge: '#B8952A', ink: '#8A6410', on: '#0b3247', seal: 'YELLOW BELT' },
    green: { colour: '#4E9A62', edge: '#2F6B41', ink: '#2F6B41', on: '#ffffff', seal: 'GREEN BELT' },
    black: { colour: '#15130F', edge: '#15130F', ink: '#15130F', on: '#E9D9AE', seal: 'BLACK BELT' },
    master: { colour: '#B4332E', edge: '#7E1F1B', ink: '#8E2622', on: '#ffffff', seal: 'MASTER BLACK BELT' }
  };

  function lessonsOf(b) { return C.allLessons(b); }
  function status(b) {
    var ls = lessonsOf(b), done = 0, last = '';
    ls.forEach(function (l) {
      var r = C.rec(l.id);
      if (r && r.status === 'complete') { done++; var t = r.reviewedAt || r.updated || ''; if (t > last) last = t; }
    });
    return { total: ls.length, done: done, open: ls.length > 0 && done === ls.length, when: last };
  }
  function longDate(iso) {
    var d = iso ? new Date(iso) : new Date();
    if (isNaN(d)) d = new Date();
    try { return d.toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return d.toISOString().slice(0, 10); }
  }
  function readName() { try { return localStorage.getItem(NAME_KEY) || ''; } catch (e) { return ''; } }
  function keepName(v) { try { localStorage.setItem(NAME_KEY, v); } catch (e) {} }

  /* Draws the certificate on an 1800 x 1200 canvas. Same frame, palette and type as the Plant Manager Simulator certificate. */
  /* Three looks: 'classic' (matches the Plant Manager Simulator), 'modern' (belt-colour band and seal)
     'badge' (grey panel with a faint sigma, round belt seal, belt-colour band along the bottom)
     'sigma' (a shaded normal curve across the top and the four belts down the right)
     'prestige' (deep navy with gold, a script name, a tied belt and a rosette seal)
     and 'prestige-bright' (the same layout on white).
     The page picks one with window.SSCERT_DESIGN; classic is the default. */
  function draw(b, name, st, sample, design) {
    var d = design || window.SSCERT_DESIGN;
    if (d === 'prestige-bright') return drawPrestige(b, name, st, sample, true);
    return (d === 'modern' ? drawModern : d === 'badge' ? drawBadge : d === 'sigma' ? drawSigma : d === 'prestige' ? drawPrestige : drawClassic)(b, name, st, sample, false);
  }
  function watermark(g) {
    g.save(); g.translate(900, 620); g.rotate(-0.42); g.globalAlpha = 0.11; g.fillStyle = '#0b3247';
    g.font = 'bold 260px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SAMPLE', 0, 0); g.restore();
  }
  var SCRIPT = '"Great Vibes", "Segoe Script", "Brush Script MT", "Lucida Handwriting", "Caveat", "URW Chancery L", cursive';
  function drawModern(b, name, st, sample) {
    var c = document.createElement('canvas'); c.width = 1800; c.height = 1200;
    var g = c.getContext('2d'), info = BELT[b.id] || BELT.yellow, serif = 'Georgia, "Times New Roman", serif';
    g.fillStyle = '#fdfbf6'; g.fillRect(0, 0, 1800, 1200);
    /* Belt band down the left edge, with a gold rule beside it. */
    g.fillStyle = info.colour; g.fillRect(0, 0, 250, 1200);
    g.fillStyle = '#ac762b'; g.fillRect(250, 0, 8, 1200);
    g.save(); g.translate(125, 600); g.rotate(-Math.PI / 2); g.fillStyle = info.on; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 40px Arial'; g.fillText(b.name.toUpperCase(), 0, -28, 1000);
    g.font = '24px Arial'; g.fillText('SIX SIGMA SENSEI', 0, 30, 1000); g.restore();
    g.strokeStyle = '#0b3247'; g.lineWidth = 4; g.strokeRect(290, 32, 1478, 1136);
    function text(t, x, y, size, colour, font, weight, max, align) {
      g.textAlign = align || 'left'; g.fillStyle = colour || '#0b3247'; g.font = (weight || 'bold') + ' ' + size + 'px ' + (font || 'Arial'); g.fillText(t, x, y, max || 1330);
    }
    var X = 370;
    text('SIX SIGMA SENSEI   \u00b7   PRAISEKOOBEE.COM', X, 150, 28, '#007768');
    text('Independent Six Sigma learning programme', X, 196, 30, '#49636c', serif, 'normal');
    text('Certificate of Completion', X, 320, 96, '#0b3247', serif);
    text('This certifies that', X, 420, 32, '#49636c', 'Arial', 'normal');
    text(name || 'Your name', X, 530, 96, '#007768', serif);
    g.fillStyle = '#ac762b'; g.fillRect(X, 560, 1000, 3);
    text('has completed every lesson in the Six Sigma Sensei course', X, 640, 36, '#0b3247');
    text(b.name, X, 735, 72, info.ink);
    text(b.domains.length + ' domains   \u2022   ' + st.total + ' lessons   \u2022   Completed ' + longDate(st.when), X, 805, 32, '#0b3247', 'Arial', 'normal');
    /* Signature, left. */
    text('Praise Koobee', X, 950, 80, '#123b51', SCRIPT, 'normal', 560);
    g.fillStyle = '#0b3247'; g.fillRect(X, 972, 560, 2);
    text('Praise Koobee \u00b7 Course author, Six Sigma Sensei', X, 1012, 28, '#0b3247', 'Arial', 'bold', 900);
    /* Seal, right. */
    var cx = 1530, cy = 900;
    g.beginPath(); g.arc(cx, cy, 150, 0, 2 * Math.PI); g.fillStyle = '#ac762b'; g.fill();
    g.beginPath(); g.arc(cx, cy, 136, 0, 2 * Math.PI); g.fillStyle = '#fdfbf6'; g.fill();
    g.beginPath(); g.arc(cx, cy, 124, 0, 2 * Math.PI); g.fillStyle = info.colour; g.fill();
    g.lineWidth = 3; g.strokeStyle = info.edge; g.stroke();
    g.beginPath(); g.arc(cx, cy, 104, 0, 2 * Math.PI); g.lineWidth = 2; g.strokeStyle = info.on; g.globalAlpha = 0.7; g.stroke(); g.globalAlpha = 1;
    g.fillStyle = info.on; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 17px Arial'; g.fillText('SIX SIGMA SENSEI', cx, cy - 56, 150);
    g.font = 'bold 48px ' + serif; g.fillText('\u03c3', cx, cy - 14, 190);
    var words = info.seal.split(' '), l1 = words.length > 2 ? words.slice(0, 2).join(' ') : words[0], l2 = words.length > 2 ? words[2] : words.slice(1).join(' ');
    g.font = 'bold 26px Arial'; g.fillText(l1, cx, cy + 34, 180); g.fillText(l2, cx, cy + 66, 180);
    g.textBaseline = 'alphabetic';
    text('Completion recorded in the learner\u2019s own browser. Not independently verified.', X, 1090, 22, '#49636c', 'Arial', 'bold', 1330);
    text('Training course only \u00b7 Not an ASQ certification \u00b7 No professional qualification conferred', X, 1126, 22, '#0b3247', 'Arial', 'bold', 1330);
    if (sample) watermark(g);
    return c;
  }
  function drawBadge(b, name, st, sample) {
    var c = document.createElement('canvas'); c.width = 1800; c.height = 1200;
    var g = c.getContext('2d'), info = BELT[b.id] || BELT.yellow, serif = 'Georgia, "Times New Roman", serif';
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1800, 1200);
    /* Grey panel with a curved right edge and a faint sigma behind the text. */
    g.save();
    g.beginPath(); g.moveTo(0, 0); g.lineTo(1010, 0); g.bezierCurveTo(1190, 300, 1190, 860, 1050, 1135); g.lineTo(0, 1135); g.closePath();
    g.fillStyle = '#EDEDEA'; g.fill(); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.font = 'bold 1250px ' + serif; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillText('\u03c3', 640, 1010);
    g.restore();
    /* Belt-colour band along the bottom. */
    g.fillStyle = info.colour; g.fillRect(0, 1135, 1800, 65);
    g.fillStyle = '#ac762b'; g.fillRect(0, 1129, 1800, 6);
    function text(t, x, y, size, colour, font, weight, max, align) {
      g.textAlign = align || 'left'; g.fillStyle = colour || '#1d1d1b'; g.font = (weight || 'bold') + ' ' + size + 'px ' + (font || 'Arial'); g.fillText(t, x, y, max || 900);
    }
    var X = 110;
    text('CERTIFICATE OF COMPLETION', X, 120, 26, '#007768');
    text(name || 'Your name', X, 230, 68, '#1d1d1b', 'Arial', 'bold', 900);
    text('has completed every lesson of the Six Sigma Sensei', X, 340, 34, '#2b2b2b', 'Arial', 'normal');
    text('independent training course for the', X, 386, 34, '#2b2b2b', 'Arial', 'normal');
    text(b.name.toUpperCase(), X, 505, 70, '#1d1d1b', 'Arial', 'normal', 900);
    g.fillStyle = info.colour; g.fillRect(X, 535, 240, 12); g.strokeStyle = info.edge; g.lineWidth = 2; g.strokeRect(X, 535, 240, 12);
    function pair(label, value, y) {
      g.textAlign = 'left'; g.fillStyle = '#2b2b2b'; g.font = 'normal 32px Arial'; g.fillText(label, X, y);
      var w = g.measureText(label).width; g.fillStyle = '#1d1d1b'; g.font = 'bold 32px Arial'; g.fillText(value, X + w + 8, y, 760);
    }
    pair('Completed:', longDate(st.when), 640);
    pair('Lessons:', st.total + ' across ' + b.domains.length + ' domains', 690);
    pair('Course author:', 'Praise Koobee', 740);
    /* Six Sigma Sensei mark, bottom left. */
    g.beginPath(); g.arc(X + 62, 975, 62, 0, 2 * Math.PI); g.fillStyle = '#007768'; g.fill();
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 84px ' + serif; g.fillText('\u03c3', X + 62, 966); g.textBaseline = 'alphabetic';
    text('Six Sigma Sensei', X + 150, 975, 66, '#007768', 'Arial', 'bold', 700);
    text('praisekoobee.com', X + 152, 1028, 30, '#5b6b70', 'Arial', 'normal', 700);
    /* Round belt seal, top right. */
    var cx = 1500, cy = 290;
    g.beginPath(); g.arc(cx, cy, 200, 0, 2 * Math.PI); g.fillStyle = info.edge; g.fill();
    g.beginPath(); g.arc(cx, cy, 190, 0, 2 * Math.PI); g.fillStyle = info.colour; g.fill();
    g.beginPath(); g.arc(cx, cy, 160, 0, 2 * Math.PI); g.fillStyle = '#ffffff'; g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0b3247';
    g.font = 'bold 46px Arial'; g.fillText('SIX SIGMA', cx, cy - 74, 240);
    g.font = 'bold 34px Arial'; g.fillText('SENSEI', cx, cy - 30, 280);
    g.fillStyle = info.colour; g.fillRect(cx - 160, cy + 2, 320, 74);
    g.fillStyle = info.on; g.font = 'bold ' + (info.seal.length > 12 ? 30 : 38) + 'px Arial'; g.fillText(info.seal, cx, cy + 40, 300);
    g.fillStyle = '#0b3247'; g.font = 'bold 22px Arial'; g.fillText('COURSE COMPLETE', cx, cy + 104, 200);
    g.textBaseline = 'alphabetic';
    /* What this certificate is, where a credential would show a verification code. */
    text('Training course certificate', cx, 640, 38, '#1d1d1b', 'Arial', 'bold italic', 560, 'center');
    ['Not an ASQ certification', 'No professional qualification conferred', 'Completion recorded in the learner\u2019s own browser.', 'Not independently verified.'].forEach(function (t, i) {
      text(t, cx, 692 + i * 34, 24, '#49636c', 'Arial', 'normal', 600, 'center');
    });
    /* Signature, bottom right. */
    text('Praise Koobee', cx, 975, 82, '#123b51', SCRIPT, 'normal', 480, 'center');
    g.fillStyle = '#1d1d1b'; g.fillRect(cx - 230, 998, 460, 2);
    text('Praise Koobee, Course author', cx, 1040, 28, '#1d1d1b', 'Arial', 'normal', 460, 'center');
    if (sample) watermark(g);
    return c;
  }
  function drawSigma(b, name, st, sample) {
    var c = document.createElement('canvas'); c.width = 1800; c.height = 1200;
    var g = c.getContext('2d'), info = BELT[b.id] || BELT.yellow, serif = 'Georgia, "Times New Roman", serif';
    var NAVY = '#0b3247', GOLD = '#ac762b';
    g.fillStyle = '#fbf9f4'; g.fillRect(0, 0, 1800, 1200);
    g.strokeStyle = NAVY; g.lineWidth = 10; g.strokeRect(30, 30, 1740, 1140);
    g.strokeStyle = GOLD; g.lineWidth = 2; g.strokeRect(50, 50, 1700, 1100);
    /* A normal curve across the top, shaded by sigma band in the belt colour. */
    var L = 140, R = 1660, base = 300, h = 200, zMax = 3.6;
    function px(z) { return L + (z + zMax) / (2 * zMax) * (R - L); }
    function py(z) { return base - h * Math.exp(-z * z / 2); }
    [[3, 0.12], [2, 0.22], [1, 0.4]].forEach(function (band) {
      g.beginPath(); g.moveTo(px(-band[0]), base);
      for (var z = -band[0]; z <= band[0] + 1e-9; z += 0.02) g.lineTo(px(z), py(z));
      g.lineTo(px(band[0]), base); g.closePath();
      g.globalAlpha = band[1]; g.fillStyle = info.colour; g.fill(); g.globalAlpha = 1;
    });
    g.beginPath(); for (var z = -zMax; z <= zMax + 1e-9; z += 0.02) { if (z === -zMax) g.moveTo(px(z), py(z)); else g.lineTo(px(z), py(z)); }
    g.strokeStyle = NAVY; g.lineWidth = 4; g.stroke();
    g.fillStyle = NAVY; g.fillRect(L, base, R - L, 2);
    g.textAlign = 'center'; g.font = 'bold 20px Arial';
    [-3, -2, -1, 0, 1, 2, 3].forEach(function (k) {
      g.fillStyle = NAVY; g.fillRect(px(k) - 1, base, 2, 12);
      g.fillStyle = '#49636c'; g.fillText(k === 0 ? '\u03bc' : (k > 0 ? '+' : '\u2212') + Math.abs(k) + '\u03c3', px(k), base + 36);
    });
    function text(t, x, y, size, colour, font, weight, max, align) {
      g.textAlign = align || 'left'; g.fillStyle = colour || NAVY; g.font = (weight || 'bold') + ' ' + size + 'px ' + (font || 'Arial'); g.fillText(t, x, y, max || 1000);
    }
    var X = 140;
    text('CERTIFICATE OF COMPLETION', X, 408, 26, '#007768');
    text(name || 'Your name', X, 500, 84, NAVY, serif, 'bold', 1020);
    g.fillStyle = GOLD; g.fillRect(X, 530, 960, 3);
    text('has completed every lesson of the Six Sigma Sensei training course', X, 595, 32, '#2b2b2b', 'Arial', 'normal', 1000);
    text(b.name, X, 690, 72, info.ink, 'Arial', 'bold', 1000);
    text('Completed ' + longDate(st.when) + '   \u00b7   ' + st.total + ' lessons   \u00b7   ' + b.domains.length + ' domains', X, 760, 28, NAVY, 'Arial', 'normal', 1000);
    /* Signature, bottom left. */
    text('Praise Koobee', X, 960, 82, '#123b51', SCRIPT, 'normal', 560);
    g.fillStyle = NAVY; g.fillRect(X, 985, 540, 2);
    text('Praise Koobee \u00b7 Course author', X, 1025, 28, NAVY, 'Arial', 'bold', 700);
    text('Training course certificate \u00b7 No professional qualification conferred', X, 1088, 22, NAVY, 'Arial', 'bold', 1000);
    text('Completion recorded in the learner\u2019s own browser. Not independently verified.', X, 1120, 22, '#49636c', 'Arial', 'normal', 1000);
    /* The four belts down the right, this one filled. */
    var BX = 1270, BW = 380;
    text('SIX SIGMA SENSEI BELTS', BX, 408, 22, '#007768', 'Arial', 'bold', BW);
    ['yellow', 'green', 'black', 'master'].forEach(function (id, i) {
      var bi = BELT[id], y = 440 + i * 92, mine = id === b.id, nm = (C.beltById(id) || { name: id }).name;
      if (mine) {
        g.fillStyle = bi.colour; g.fillRect(BX, y, BW, 70); g.strokeStyle = bi.edge; g.lineWidth = 2; g.strokeRect(BX, y, BW, 70);
        g.fillStyle = bi.on; g.font = 'bold 30px Arial'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(nm, BX + 24, y + 36, BW - 90);
        g.font = 'bold 34px Arial'; g.textAlign = 'right'; g.fillText('\u2713', BX + BW - 22, y + 36); g.textBaseline = 'alphabetic';
      } else {
        g.fillStyle = bi.colour; g.fillRect(BX, y, 14, 70);
        g.strokeStyle = '#d6d1c6'; g.lineWidth = 2; g.strokeRect(BX, y, BW, 70);
        g.fillStyle = '#8a8478'; g.font = 'normal 28px Arial'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(nm, BX + 36, y + 36, BW - 60); g.textBaseline = 'alphabetic';
      }
    });
    /* Six Sigma Sensei mark, bottom right. */
    g.beginPath(); g.arc(BX + 52, 980, 52, 0, 2 * Math.PI); g.fillStyle = '#007768'; g.fill();
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 70px ' + serif; g.fillText('\u03c3', BX + 52, 972); g.textBaseline = 'alphabetic';
    text('Six Sigma Sensei', BX + 124, 982, 36, '#007768', 'Arial', 'bold', 300);
    text('praisekoobee.com', BX + 126, 1024, 24, '#5b6b70', 'Arial', 'normal', 260);
    if (sample) watermark(g);
    return c;
  }
  function drawPrestige(b, name, st, sample, bright) {
    var c = document.createElement('canvas'); c.width = 1800; c.height = 1200;
    var g = c.getContext('2d'), info = BELT[b.id] || BELT.yellow, serif = 'Georgia, "Times New Roman", serif';
    var GOLD = bright ? '#b8892c' : '#d4af5f', GOLD2 = bright ? '#c9a24f' : '#a8843e', CREAM = bright ? '#0b3247' : '#f3ead6';
    var NAMEC = bright ? '#a77a22' : GOLD, SOFT = bright ? 'rgba(11,50,71,0.75)' : 'rgba(243,234,214,0.75)', FOOT = bright ? 'rgba(11,50,71,0.8)' : 'rgba(243,234,214,0.8)', SEALIN = bright ? '#ffffff' : '#0e2c40';
    var bg = g.createLinearGradient(0, 0, 1800, 1200); if (bright) { bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#ffffff'); } else { bg.addColorStop(0, '#0a1f2e'); bg.addColorStop(1, '#14405a'); }
    g.fillStyle = bg; g.fillRect(0, 0, 1800, 1200);
    g.strokeStyle = GOLD; g.lineWidth = 6; g.strokeRect(40, 40, 1720, 1120);
    g.strokeStyle = GOLD2; g.lineWidth = 2; g.strokeRect(62, 62, 1676, 1076);
    /* Corner brackets. */
    [[62, 62, 1, 1], [1738, 62, -1, 1], [62, 1138, 1, -1], [1738, 1138, -1, -1]].forEach(function (k) {
      g.beginPath(); g.moveTo(k[0] + k[2] * 90, k[1] + k[3] * 18); g.lineTo(k[0] + k[2] * 18, k[1] + k[3] * 18); g.lineTo(k[0] + k[2] * 18, k[1] + k[3] * 90);
      g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.arc(k[0] + k[2] * 18, k[1] + k[3] * 18, 7, 0, 2 * Math.PI); g.fillStyle = GOLD; g.fill();
    });
    function text(t, x, y, size, colour, font, weight, max, align) {
      g.textAlign = align || 'center'; g.fillStyle = colour || CREAM; g.font = (weight || 'normal') + ' ' + size + 'px ' + (font || 'Arial'); g.fillText(t, x, y, max || 1500);
    }
    function spaced(t, y, size, colour, gap) {
      g.font = 'bold ' + size + 'px Arial'; var w = 0, i; for (i = 0; i < t.length; i++) w += g.measureText(t[i]).width + gap; w -= gap;
      var x = 900 - w / 2; g.textAlign = 'left'; g.fillStyle = colour;
      for (i = 0; i < t.length; i++) { g.fillText(t[i], x, y); x += g.measureText(t[i]).width + gap; }
    }
    /* Monogram and programme name. */
    g.beginPath(); g.arc(900, 150, 44, 0, 2 * Math.PI); g.strokeStyle = GOLD; g.lineWidth = 3; g.stroke();
    g.fillStyle = GOLD; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 54px ' + serif; g.fillText('\u03c3', 900, 144); g.textBaseline = 'alphabetic';
    spaced('SIX SIGMA SENSEI', 240, 26, GOLD, 9);
    text('Certificate of Completion', 900, 345, 96, CREAM, serif, 'italic');
    spaced('THIS IS PRESENTED TO', 420, 22, CREAM, 6);
    text(name || 'Your name', 900, 545, 132, NAMEC, SCRIPT, 'normal', 1300);
    var lg = g.createLinearGradient(450, 0, 1350, 0); lg.addColorStop(0, 'rgba(212,175,95,0)'); lg.addColorStop(0.5, GOLD); lg.addColorStop(1, 'rgba(212,175,95,0)');
    g.fillStyle = lg; g.fillRect(450, 578, 900, 2);
    text('for completing every lesson of the Six Sigma Sensei training course', 900, 640, 30, CREAM, 'Arial', 'normal', 1300);
    spaced(b.name.toUpperCase(), 718, 46, CREAM, 8);
    /* A tied belt in the belt colour. */
    var by = 758, bw = 620, bx = 900 - bw / 2;
    g.fillStyle = info.colour; g.fillRect(bx, by, bw, 26);
    g.strokeStyle = GOLD; g.lineWidth = 2; g.strokeRect(bx, by, bw, 26);
    [[-1, -0.35], [1, 0.35]].forEach(function (t) {
      g.save(); g.translate(900 + t[0] * 18, by + 22); g.rotate(t[1]);
      g.fillStyle = info.colour; g.fillRect(-11, 0, 22, 52); g.strokeStyle = GOLD; g.strokeRect(-11, 0, 22, 52); g.restore();
    });
    g.fillStyle = info.colour; g.fillRect(876, by - 8, 48, 42); g.strokeStyle = GOLD; g.lineWidth = 2; g.strokeRect(876, by - 8, 48, 42);
    /* Bottom row: date, rosette, signature. */
    var rowY = 965;
    text(longDate(st.when), 430, rowY, 34, CREAM, serif, 'normal', 460);
    g.fillStyle = GOLD2; g.fillRect(230, rowY + 22, 400, 2);
    spaced2('DATE COMPLETED', 430, rowY + 58);
    text(st.total + ' lessons \u00b7 ' + b.domains.length + ' domains', 430, rowY + 92, 22, SOFT, 'Arial', 'normal', 460);
    text('Praise Koobee', 1370, rowY - 4, 84, bright ? '#123b51' : GOLD, SCRIPT, 'normal', 460);
    g.fillStyle = GOLD2; g.fillRect(1170, rowY + 22, 400, 2);
    spaced2('COURSE AUTHOR', 1370, rowY + 58);
    text('Praise Koobee', 1370, rowY + 92, 22, SOFT, 'Arial', 'normal', 460);
    function spaced2(t, cx, y) {
      g.font = 'bold 18px Arial'; var w = 0, i, gap = 5; for (i = 0; i < t.length; i++) w += g.measureText(t[i]).width + gap; w -= gap;
      var x = cx - w / 2; g.textAlign = 'left'; g.fillStyle = GOLD;
      for (i = 0; i < t.length; i++) { g.fillText(t[i], x, y); x += g.measureText(t[i]).width + gap; }
    }
    var cx = 900, cy = 975, n = 28, i;
    g.beginPath();
    for (i = 0; i <= 2 * n; i++) { var a = Math.PI * i / n, r = i % 2 ? 104 : 120; g[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), cy + r * Math.sin(a)); }
    g.closePath(); g.fillStyle = GOLD; g.fill();
    g.beginPath(); g.arc(cx, cy, 92, 0, 2 * Math.PI); g.fillStyle = SEALIN; g.fill();
    g.beginPath(); g.arc(cx, cy, 84, 0, 2 * Math.PI); g.strokeStyle = GOLD; g.lineWidth = 2; g.stroke();
    g.beginPath(); g.arc(cx, cy, 62, 0, 2 * Math.PI); g.fillStyle = info.colour; g.fill(); g.strokeStyle = GOLD; g.lineWidth = 2; g.stroke();
    g.fillStyle = info.on; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 64px ' + serif; g.fillText('\u03c3', cx, cy - 6); g.textBaseline = 'alphabetic';
    text('Training course certificate \u00b7 No professional qualification conferred \u00b7 Completion recorded in the learner\u2019s own browser, not independently verified', 900, 1112, 20, FOOT, 'Arial', 'normal', 1560);
    if (sample) watermark(g);
    return c;
  }
  function drawClassic(b, name, st, sample) {
    var c = document.createElement('canvas'); c.width = 1800; c.height = 1200;
    var g = c.getContext('2d'), info = BELT[b.id] || BELT.yellow;
    g.fillStyle = '#f8faf6'; g.fillRect(0, 0, 1800, 1200);
    [[35, '#0b3247', 16], [63, '#ac762b', 3]].forEach(function (f) { g.strokeStyle = f[1]; g.lineWidth = f[2]; g.strokeRect(f[0], f[0], 1800 - 2 * f[0], 1200 - 2 * f[0]); });
    function label(text, y, size, colour, font, weight) {
      g.textAlign = 'center'; g.fillStyle = colour || '#0b3247'; g.font = (weight || 'bold') + ' ' + size + 'px ' + (font || 'Arial'); g.fillText(text, 900, y, 1520);
    }
    var serif = 'Georgia, "Times New Roman", serif';
    label('SIX SIGMA SENSEI   /   PRAISEKOOBEE.COM', 151, 31, '#007768');
    label('Independent Six Sigma learning programme', 211, 41, '#0b3247', serif);
    label('Certificate of Completion', 337, 83, '#0b3247', serif);
    label('Awarded to', 425, 33);
    label(name || 'Your name', 537, 90, '#007768', serif);
    label('for completing every lesson in the Six Sigma Sensei course', 624, 37);
    label(b.name, 718, 66, '#996316');
    /* The belt itself: a short band in the belt's colour, under the belt name. */
    g.fillStyle = info.colour; g.fillRect(760, 742, 280, 16);
    g.strokeStyle = info.edge; g.lineWidth = 2; g.strokeRect(760, 742, 280, 16);
    label(b.domains.length + ' domains     \u2022     ' + st.total + ' lessons     \u2022     ' + longDate(st.when), 820, 34);
    label('Praise Koobee', 918, 76, '#123b51', SCRIPT, 'normal');
    g.beginPath(); g.moveTo(620, 931); g.lineTo(1180, 931); g.strokeStyle = '#ac762b'; g.lineWidth = 2; g.stroke();
    label('Praise Koobee \u00b7 Course author, Six Sigma Sensei', 974, 32);
    label('Completion recorded in the learner\u2019s own browser. Not independently verified.', 1017, 23, '#49636c');
    label('Training course only \u00b7 Not an ASQ certification \u00b7 No professional qualification conferred', 1090, 24);
    if (sample) watermark(g);
    return c;
  }

  function fileName(b) { return 'six-sigma-sensei-' + b.id + '-belt-certificate.png'; }
  function download(b, canvas) {
    var a = document.createElement('a'); a.href = canvas.toDataURL('image/png'); a.download = fileName(b);
    document.body.appendChild(a); a.click(); a.remove();
  }
  function printIt(canvas) {
    var host = document.getElementById('ssc-print');
    if (!host) { host = document.createElement('div'); host.id = 'ssc-print'; document.body.appendChild(host); }
    host.innerHTML = '';
    var img = new Image(); img.alt = 'Certificate of completion'; img.src = canvas.toDataURL('image/png'); host.appendChild(img);
    document.documentElement.classList.add('ssc-printing');
    var done = function () { document.documentElement.classList.remove('ssc-printing'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(function () { window.print(); setTimeout(done, 1500); }, 80);
  }

  function tile(b, single) {
    var st = status(b), info = BELT[b.id] || BELT.yellow;
    var box = C.el('div', { class: 'ssc-tile' + (st.open ? ' ssc-open' : ' ssc-locked'), style: '--bc:' + info.colour, 'data-cert': b.id });
    var head = C.el('div', { class: 'ssc-head' }, [
      C.el('span', { class: 'ssc-dot', 'aria-hidden': 'true' }),
      C.el(single ? 'h3' : 'h3', { text: b.name + ' certificate' }),
      C.el('span', { class: 'ssc-state', text: st.open ? 'Unlocked' : 'Locked' })
    ]);
    box.appendChild(head);
    var fig = C.el('div', { class: 'ssc-fig' });
    var img = new Image(); img.className = 'ssc-img'; img.width = 1800; img.height = 1200;
    fig.appendChild(img);
    box.appendChild(fig);

    if (!st.open) {
      img.alt = ''; img.setAttribute('aria-hidden', 'true');
      img.src = draw(b, 'Your name', st, true).toDataURL('image/png');
      fig.appendChild(C.el('span', { class: 'ssc-lock', 'aria-hidden': 'true' }, [svgLock()]));
      var left = st.total - st.done;
      box.appendChild(C.el('p', { class: 'ssc-msg', text: 'Locked until every ' + b.name + ' lesson is complete. ' + st.done + ' of ' + st.total + ' complete, ' + left + ' to go.' }));
      var tr = C.el('span', { class: 'ssc-track', 'aria-hidden': 'true' }, [C.el('i', { style: 'width:' + (st.total ? Math.round(100 * st.done / st.total) : 0) + '%' })]);
      box.appendChild(tr);
      return box;
    }

    var id = 'ssc-name-' + b.id;
    var inp = C.el('input', { id: id, type: 'text', maxlength: '48', autocomplete: 'name', placeholder: 'Name as it should appear' });
    inp.value = readName();
    var field = C.el('div', { class: 'ssc-field' }, [C.el('label', { for: id, text: 'Your name' }), inp]);
    var dl = C.el('button', { type: 'button', class: 'btn btn-solid ss-sm', text: 'Download PNG' });
    var pr = C.el('button', { type: 'button', class: 'btn btn-ghost ss-sm', text: 'Print' });
    var row = C.el('div', { class: 'ssc-actions' }, [dl, pr]);
    box.appendChild(C.el('p', { class: 'ssc-msg', text: 'All ' + st.total + ' lessons complete, finished ' + longDate(st.when) + '. Type your name, then download or print.' }));
    box.appendChild(field); box.appendChild(row);
    function render() { var n = inp.value.trim(); img.alt = b.name + ' certificate of completion for ' + (n || 'your name'); img.src = draw(b, n || 'Your name', st, false).toDataURL('image/png'); }
    var t = null;
    inp.addEventListener('input', function () { keepName(inp.value.trim()); clearTimeout(t); t = setTimeout(function () { render(); syncOthers(inp); }, 160); });
    function need() { if (inp.value.trim()) return true; inp.focus(); C.say('Type your name first, so it appears on the certificate.'); inp.setAttribute('aria-invalid', 'true'); return false; }
    inp.addEventListener('change', function () { inp.removeAttribute('aria-invalid'); });
    dl.addEventListener('click', function () { if (need()) download(b, draw(b, inp.value.trim(), st, false)); });
    pr.addEventListener('click', function () { if (need()) printIt(draw(b, inp.value.trim(), st, false)); });
    box._render = render; box._inp = inp;
    render();
    return box;
  }
  function syncOthers(src) {
    C.$$('.ssc-open').forEach(function (t) { if (t._inp && t._inp !== src) { t._inp.value = src.value; t._render(); } });
  }
  function svgLock() {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', '30'); s.setAttribute('height', '30');
    s.innerHTML = '<rect x="5" y="10.5" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.2"/>';
    return s;
  }

  function mount() {
    C.$$('[data-ss-cert]').forEach(function (host) {
      var which = host.getAttribute('data-ss-cert');
      var belts = which === 'all' ? D.belts : D.belts.filter(function (b) { return b.id === which; });
      host.innerHTML = '';
      var grid = C.el('div', { class: 'ssc-grid' + (belts.length === 1 ? ' ssc-one' : '') });
      belts.forEach(function (b) { grid.appendChild(tile(b, belts.length === 1)); });
      host.appendChild(grid);
    });
  }
  /* Wait briefly for the signature font, so the first drawing already uses it. */
  function boot() {
    var go = function () { if (!boot.done) { boot.done = true; mount(); } };
    try { if (document.fonts && document.fonts.load) { document.fonts.load('76px "Great Vibes"').then(go, go); setTimeout(go, 1500); return; } } catch (e) {}
    go();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.SSCert = { draw: draw, status: status, mount: mount };
})();
