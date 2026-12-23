/* Gemba learning studio UI: seven modes, eight environments, learning score, scenarios and export. Everything is illustrative. */
(function (g) {
  var JD = g.JD = g.JD || {}, U = JD.ui, V = JD.viz, J = JD.jk, C = JD.calc, X = JD.simui = JD.simui || {}, esc = V.esc, h = U.h, KEY = 'jk.studio.v1', BUDGET = 16;
  var f = function (x, d) { return String(C.round(x, d == null ? 1 : d)); };
  function load() { try { return JSON.parse(g.localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(o) { try { g.localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }
  function dl(name, mime, data) { var b = new g.Blob([data], { type: mime }), a = g.document.createElement('a'); a.href = g.URL.createObjectURL(b); a.download = name; g.document.body.appendChild(a); a.click(); setTimeout(function () { g.document.body.removeChild(a); g.URL.revokeObjectURL(a.href); }, 500); }
  X.newState = function (envId) { return { env: envId, cycle: 1, hours: 0, observed: {}, obs: [], hearsayDone: false, data: {}, abn: {}, hyps: [], tests: [], applied: [], startApplied: [], pending: null, problem: { metric: 'th', text: '' }, reflections: {}, cycles: [], mode: 0 }; };
  function ctx(st) { return { cycle: st.cycle, applied: st.applied }; }
  function fx(env, id) { return J.fixes(env).concat(J.DECOYS).filter(function (x) { return x.id === id; })[0]; }
  function lossName(env, id) { var all = env.losses.concat(env.challenge && env.challenge.add || []); var l = all.filter(function (x) { return x.id === id; })[0]; return l ? l.name : id; }
  function metricRow(m, t, k) { var d = J.METRICS.filter(function (x) { return x[0] === k; })[0]; return d; }
  function seenLosses(env, st) { var s = {}; st.obs.forEach(function (o) { if (o.loss) s[o.loss] = 1; }); Object.keys(st.data).forEach(function (k) { st.data[k].rows.forEach(function (r) { if (r.loss) s[r.loss] = 1; }); }); return s; }
  function evidenceList(env, st) { var out = []; st.obs.forEach(function (o) { if (o.src !== 'Heard on the floor') out.push({ id: o.id, loss: o.loss, text: 'Observed: ' + o.text }); else out.push({ id: o.id, loss: o.loss, text: 'Heard: ' + o.text }); }); Object.keys(st.data).forEach(function (k) { var d = st.data[k]; d.rows.forEach(function (r, i) { out.push({ id: 'd:' + k + ':' + i, loss: r.loss, text: d.label + ': ' + r.station + ', ' + r.name + ' = ' + r.value + ' ' + r.unit }); }); }); return out; }

  X.mount = function (host, o) {
    o = o || {}; host.innerHTML = '';
    var all = load(), envId = (o.env && J.ENVS[o.env]) ? o.env : (all.current && J.ENVS[all.current] ? all.current : J.ORDER[0]);
    var st = (o.state && typeof o.state === 'object') ? o.state : (all.runs && all.runs[envId]) || X.newState(envId), env = J.ENVS[st.env], root = h('div', { class: 'jk-studio', role: 'region', 'aria-label': 'Gemba learning studio' }), msg = '';
    host.appendChild(root); var f3 = null;
    function persist() { if (o.noSave) return; var a = load(); a.current = st.env; a.runs = a.runs || {}; a.runs[st.env] = st; save(a); }
    function spend(hrs) { if (st.hours + hrs > BUDGET + 1e-9) { msg = 'Not enough study time left this cycle (' + f(BUDGET - st.hours) + ' h). Reflect, start the next cycle, or reset.'; return false; } st.hours += hrs; return true; }
    function curModel() { return J.model(env, ctx(st)); }
    function startModel() { return J.model(env, { cycle: st.cycle, applied: st.startApplied }); }
    function setEnv(id) { var a = load(); envId = id; st = (a.runs && a.runs[id]) || X.newState(id); env = J.ENVS[id]; msg = ''; render(); }
    function tabs() { return '<div class="jk-tabs" role="tablist" aria-label="Studio modes">' + J.MODES.map(function (m, i) { return '<button type="button" role="tab" class="jk-tab' + (st.mode === i ? ' on' : '') + '" aria-selected="' + (st.mode === i) + '" data-act="mode" data-i="' + i + '"><b>' + String.fromCharCode(65 + i) + '</b> ' + m + '</button>'; }).join('') + '</div>'; }
    function header() {
      var m = curModel(), t = J.targets(env, st.cycle), takt = C.takt(env.P, m.demand);
      return '<div class="jk-head"><div class="cx-f"><label for="jk-env">Environment</label><select id="jk-env" data-act="env">' + J.ORDER.map(function (id) { return '<option value="' + id + '"' + (id === st.env ? ' selected' : '') + '>' + esc(J.ENVS[id].name) + '</option>'; }).join('') + '</select></div><div class="jk-kpis"><div class="cx-kpi"><b>' + st.cycle + '</b><span>Cycle</span></div><div class="cx-kpi"><b>' + f(BUDGET - st.hours) + ' h</b><span>Study time left</span></div><div class="cx-kpi"><b>' + f(takt, 1) + ' s</b><span>Takt time</span></div></div></div><p class="jk-blurb">' + esc(env.blurb) + ' <b>Illustrative data, not a real plant.</b></p><div class="jk-row"><button type="button" class="jd-btn" data-act="save">Save study</button><button type="button" class="jd-btn" data-act="export">Export results</button><button type="button" class="jd-btn" data-act="reset">Reset scenario</button></div>' + (msg ? '<p class="jd-flash" role="alert">' + esc(msg) + '</p>' : '');
    }
    /* ---- A observe ---- */
    function panelA() {
      var m = curModel(), t = J.targets(env, st.cycle), s = '<h3>A. Observe before you change anything</h3><p>Walk the line. Each visit costs 0.5 h of study time and records what you can see. Do not change anything yet.</p>';
      s += '<div class="fig">' + V.flow({ names: env.stations.map(function (x) { return x.name; }), ops: env.stations.map(function (x) { return x.ops; }), queue: m.stations.map(function (x) { return x.queue; }), buf: env.stations.map(function (x) { return x.buf; }), rho: m.stations.map(function (x) { return x.rho; }), constraint: null }) + '<figcaption>Operators are the blue dots. The bar above each station shows work waiting. The line makes ' + f(m.th, 0) + ' good ' + esc(env.unit) + ' a day against a demand of ' + m.demand + '.</figcaption></div>';
      s += '<div class="jk-btns">' + env.stations.map(function (x, i) { return '<button type="button" class="jd-btn' + (st.observed[i] ? ' done' : '') + '" data-act="observe" data-i="' + i + '">' + (st.observed[i] ? '✓ ' : '') + 'Observe: ' + esc(x.name) + '</button>'; }).join('') + '<button type="button" class="jd-btn' + (st.hearsayDone ? ' done' : '') + '" data-act="hear">' + (st.hearsayDone ? '✓ ' : '') + 'Ask people and read the shift notes</button></div>';
      if (st.obs.length) {
        s += '<h4>What you recorded: tag each statement</h4><p class="jd-sub">Fact: seen or measured directly. Inference: a conclusion drawn from something seen. Assumption: believed without evidence. The first tag counts toward your observation score; the feedback explains it.</p><div class="jk-obs">';
        st.obs.forEach(function (ob, i) { var tg = ob.tag, ok = tg && tg === ob.type; s += '<div class="jk-ob"><p>' + esc(ob.text) + ' <small>(' + esc(ob.src || 'Observed at the station') + ')</small></p><div class="jk-tags" role="radiogroup" aria-label="Tag this statement">' + ['fact', 'inference', 'assumption'].map(function (k) { return '<button type="button" role="radio" aria-checked="' + (tg === k) + '" class="jd-opt' + (tg === k ? (ok ? ' right' : ' wrong') : '') + '" data-act="tag" data-i="' + i + '" data-k="' + k + '">' + k + '</button>'; }).join('') + '</div>' + (tg ? '<p class="jd-fb ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓ ' : '✕ ') + 'This is ' + (ob.type === 'fact' ? 'a fact: it was seen or measured.' : ob.type === 'inference' ? 'an inference: a conclusion that needs checking against data.' : 'an assumption: nothing shown supports it yet.') + '</p>' : '') + '</div>'; });
        s += '</div>';
      }
      return s;
    }
    /* ---- B understand ---- */
    function panelB() {
      var m = curModel(), takt = C.takt(env.P, m.demand), s = '<h3>B. Understand the current condition</h3><p>Review the standards, collect data and find where actual differs from standard. One shift is quick and noisy; five days costs more and is steadier.</p>';
      s += '<div class="jd-scroll"><table class="jd-table"><caption>Standards and demand (illustrative)</caption><thead><tr><th>Station</th><th>Standard time (s)</th><th>Share of takt</th><th>Operators</th></tr></thead><tbody>' + env.stations.map(function (x) { return '<tr><th scope="row">' + esc(x.name) + '</th><td>' + x.ct + '</td><td>' + f(x.ct / takt * 100, 0) + '%</td><td>' + x.ops + '</td></tr>'; }).join('') + '</tbody></table></div><p class="jd-sub">Planned time ' + env.P + ' min a day, demand ' + m.demand + ' ' + esc(env.unit) + ', takt ' + f(takt, 1) + ' s. The standard time is what the station does with nothing going wrong.</p>';
      s += '<h4>Collect data</h4><div class="jk-req">' + J.REQS.map(function (r) { var d1 = st.data[r.id + '|1|' + st.cycle], d2 = st.data[r.id + '|2|' + st.cycle]; return '<div class="jk-rq"><b>' + esc(r.name) + '</b><button type="button" class="jd-btn' + (d1 ? ' done' : '') + '" data-act="collect" data-r="' + r.id + '" data-d="1">One shift (' + r.h1 + ' h)</button><button type="button" class="jd-btn' + (d2 ? ' done' : '') + '" data-act="collect" data-r="' + r.id + '" data-d="2">Five days (' + r.h2 + ' h)</button></div>'; }).join('') + '</div>';
      var keys = Object.keys(st.data).filter(function (k) { return +k.split('|')[2] === st.cycle; });
      keys.forEach(function (k) { var d = st.data[k]; s += '<div class="jd-scroll"><table class="jd-table"><caption>' + esc(d.label) + ' (collected data, illustrative)</caption><thead><tr><th>Flag</th><th>Station</th><th>Item</th><th>Value</th></tr></thead><tbody>' + d.rows.map(function (r, i) { var id = 'd:' + k + ':' + i; return '<tr><td><input type="checkbox" aria-label="Flag as abnormal" data-act="abn" data-id="' + id + '"' + (st.abn[id] ? ' checked' : '') + '></td><th scope="row">' + esc(r.station) + '</th><td>' + esc(r.name) + '</td><td>' + r.value + ' ' + esc(r.unit) + '</td></tr>'; }).join('') + '</tbody></table></div>'; });
      if (st.cycle >= 1) { var wp = J.WIPREQ(env, ctx(st)); s += '<p class="jd-sub">Work waiting in front of each station today: ' + wp.map(function (x) { return esc(x.station) + ' ' + x.queue; }).join('; ') + '.</p>'; }
      var covered = {}; Object.keys(st.data).forEach(function (k) { covered[k.split('|')[0]] = 1; });
      var gaps = J.REQS.filter(function (r) { return !covered[r.id] && (r.kind === 'cv' || env.losses.some(function (l) { return l.kind === r.kind; })); });
      s += '<h4>Information gaps</h4>' + (gaps.length ? '<ul>' + gaps.map(function (r) { return '<li>No data yet from: ' + esc(r.name) + '.</li>'; }).join('') + '</ul>' : '<p>Every kind of data has been collected at least once. Check the one-shift data: is it stable enough to rely on?</p>') + '<p class="jd-sub">Flagged abnormalities: ' + Object.keys(st.abn).filter(function (k) { return st.abn[k]; }).length + '.</p>';
      return s;
    }
    /* ---- C investigate ---- */
    function panelC() {
      var b = startModel(), t = J.targets(env, st.cycle), seen = seenLosses(env, st), ev = evidenceList(env, st), s = '<h3>C. Investigate</h3><p>Define the problem from the gap, then state hypotheses that cite evidence. A hypothesis needs at least two pieces of evidence that point to the cause you name before it can be tested.</p>';
      s += '<div class="cx-f"><label for="jk-metric">Problem metric</label><select id="jk-metric" data-act="metric">' + J.METRICS.map(function (mm) { return '<option value="' + mm[0] + '"' + (st.problem.metric === mm[0] ? ' selected' : '') + '>' + mm[1] + '</option>'; }).join('') + '</select></div>';
      var pm = metricRow(b, t, st.problem.metric), bv = b[st.problem.metric], tv = t[st.problem.metric];
      s += '<p>Baseline <b>' + f(bv, pm[3]) + ' ' + pm[2] + '</b>, target <b>' + f(tv, pm[3]) + '</b>, gap <b>' + f(Math.abs(tv - bv), pm[3]) + '</b>.</p><div class="cx-f"><label for="jk-prob">Problem statement (what, where, how big, since when; at least 10 words with a number)</label><textarea id="jk-prob" rows="2" data-act="prob">' + esc(st.problem.text) + '</textarea></div>';
      s += '<h4>New hypothesis</h4>';
      if (!ev.length) s += '<p class="jd-flash">You have no evidence yet. Go back to Observe and Understand first.</p>'; else {
        s += '<div class="cx-f"><label for="jk-hyp">Hypothesis (at least 8 words): what is causing the gap, and why?</label><textarea id="jk-hyp" rows="2"></textarea></div>';
        s += '<div class="cx-f"><label for="jk-loss">The cause you are pointing at</label><select id="jk-loss"><option value="">Something I have not found yet</option>' + Object.keys(seen).map(function (id) { return '<option value="' + id + '">' + esc(lossName(env, id)) + '</option>'; }).join('') + '</select></div>';
        s += '<fieldset class="jd-fs"><legend>Evidence you rely on (select all that apply)</legend>' + ev.map(function (e, i) { return '<label class="jd-rd"><input type="checkbox" name="jk-ev" value="' + i + '"> ' + esc(e.text) + '</label>'; }).join('') + '</fieldset>';
        s += '<div class="cx-f"><label for="jk-dis">What would show this hypothesis is wrong?</label><textarea id="jk-dis" rows="2"></textarea></div><div class="cx-f"><label for="jk-pred">Predicted share of the gap closed if this cause is removed (0 to 150, in percent)</label><input id="jk-pred" type="number" min="0" max="150" step="1" value="40"></div><button type="button" class="jd-btn solid" data-act="addhyp">Add hypothesis</button>';
      }
      s += '<h4>Your hypotheses</h4>' + (st.hyps.length ? st.hyps.map(function (hy, i) { var rel = (hy.ev || []).filter(function (e) { return e.loss && e.loss === hy.loss; }).length, ready = rel >= 2; return '<div class="jk-hy"><p><b>H' + (i + 1) + '.</b> ' + esc(hy.text) + (hy.revisedFrom ? ' <i>(revised from H' + (hy.revisedFrom) + ')</i>' : '') + '</p><p class="jd-sub">Cause named: ' + esc(hy.loss ? lossName(env, hy.loss) : 'not yet found') + '. Evidence cited: ' + (hy.ev || []).length + ', of which ' + rel + ' point to that cause. Prediction: ' + hy.pred + '% of the gap. Would be shown wrong by: ' + esc(hy.dis || 'not stated') + '.</p><p class="jd-fb ' + (ready ? 'ok' : 'bad') + '">' + (ready ? '✓ Ready to test.' : 'Not ready: you need at least two pieces of evidence that point to the cause you named. Collect more data or revise the hypothesis.') + '</p>' + (hy.status ? '<p class="jd-sub">Status: <b>' + esc(hy.status) + '</b></p>' : '') + '</div>'; }).join('') : '<p class="jd-sub">None yet.</p>');
      return s;
    }
    /* ---- D experiment ---- */
    function panelD() {
      var s = '<h3>D. Experiment</h3><p>Test one hypothesis at a time. Choose at most two countermeasures, predict the share of the gap they will close, then run it. Each experiment costs 2 h. You see only the countermeasures for stations you have studied.</p>', ready = st.hyps.map(function (hy, i) { return [hy, i]; }).filter(function (x) { return (x[0].ev || []).filter(function (e) { return e.loss && e.loss === x[0].loss; }).length >= 2; });
      if (!ready.length) return s + '<p class="jd-flash">No hypothesis is ready. A hypothesis needs two pieces of evidence that point to the cause it names. Go to Investigate.</p>';
      var seenSt = {}; Object.keys(st.observed).forEach(function (k) { seenSt[k] = 1; }); var sl = seenLosses(env, st); var catalog = J.fixes(env).filter(function (x) { var l = env.losses.concat(env.challenge && env.challenge.add || []).filter(function (q) { return q.id === x.loss; })[0]; return l && (seenSt[l.st] || sl[l.id]) && (!(env.challenge && env.challenge.add || []).some(function (c) { return c.id === l.id; }) || st.cycle >= 2); });
      s += '<div class="cx-f"><label for="jk-th">Hypothesis to test</label><select id="jk-th">' + ready.map(function (x) { return '<option value="' + x[1] + '">H' + (x[1] + 1) + ': ' + esc(x[0].text.slice(0, 70)) + '</option>'; }).join('') + '</select></div>';
      var modes = {}; catalog.concat(J.DECOYS).forEach(function (x) { (modes[x.mode] = modes[x.mode] || []).push(x); });
      s += '<fieldset class="jd-fs"><legend>Countermeasures (choose one or two)</legend>' + Object.keys(modes).sort().map(function (mo) { return '<p class="jk-mode"><b>' + esc(mo) + '</b></p>' + modes[mo].map(function (x) { var on = st.applied.indexOf(x.id) >= 0; return '<label class="jd-rd"><input type="checkbox" name="jk-cm" value="' + x.id + '"' + (on ? ' disabled' : '') + '> ' + esc(x.name) + (on ? ' (already in place)' : '') + (x.note && /^d-/.test(x.id) ? ' <small>' + esc(x.note) + '</small>' : '') + '</label>'; }).join(''); }).join('') + '</fieldset>';
      s += '<div class="cx-f"><label for="jk-ep">Predicted share of the gap closed on ' + esc(metricRow(null, null, st.problem.metric)[1]) + ' (percent, 0 to 150)</label><input id="jk-ep" type="number" min="0" max="150" step="1" value="40"></div><button type="button" class="jd-btn solid" data-act="run">Run experiment</button>';
      if (st.pending) s += '<p class="jd-fb ok" role="status">Experiment run. Open Evaluate to see the result and decide whether to keep it.</p>';
      return s;
    }
    /* ---- E evaluate ---- */
    function cell(k, v) { var d = J.METRICS.filter(function (x) { return x[0] === k; })[0]; return f(v, d[3]); }
    function panelE() {
      var s = '<h3>E. Evaluate</h3>', b = startModel(), t = J.targets(env, st.cycle), cur = curModel(), pend = st.pending;
      s += '<div class="jd-scroll"><table class="jd-table"><caption>Baseline, target and simulated result (illustrative)</caption><thead><tr><th>Metric</th><th>Baseline (cycle start)</th><th>Target</th><th>Kept so far</th>' + (pend ? '<th>Last experiment</th>' : '') + '<th>Gap closed</th></tr></thead><tbody>' + J.METRICS.map(function (mm) { var k = mm[0], gc = t[k] === b[k] ? '–' : f(C.gapClosed(b[k], t[k], cur[k]), 0) + '%'; return '<tr><th scope="row">' + mm[1] + ' <small>(' + mm[2] + ')</small></th><td>' + cell(k, b[k]) + '</td><td>' + cell(k, t[k]) + '</td><td>' + cell(k, cur[k]) + '</td>' + (pend ? '<td>' + cell(k, pend.after[k]) + '</td>' : '') + '<td>' + gc + '</td></tr>'; }).join('') + '</tbody></table></div>';
      if (cur.demandLimited) s += '<p class="jd-sub">Output is limited by demand, not capacity: extra capacity shows as spare capacity and lower utilisation, not as more output.</p>';
      cur.notes.forEach(function (n) { s += '<p class="jd-sub">' + esc(n) + '</p>'; });
      if (pend) {
        var tt = st.tests[st.tests.length - 1];
        s += '<section class="jd-box"><h4>Last experiment</h4><p>Changes: ' + tt.cms.map(function (id) { return esc(fx(env, id).name); }).join('; ') + '.</p><p>You predicted <b>' + tt.pred + '%</b> of the gap on ' + esc(metricRow(null, null, tt.metric)[1]) + '. The simulation closed <b>' + f(tt.actual, 0) + '%</b>. Hypothesis H' + (tt.hyp + 1) + ' is <b>' + (tt.supported ? 'supported' : 'not supported') + '</b> by this test.</p><p class="jd-sub">' + (tt.supported ? 'The change moved the measure close to what you expected. One test supports a hypothesis; it does not prove it. Check it holds on another cycle.' : 'The result did not match your expectation. That is information: look at what you assumed, and revise the hypothesis rather than defend it.') + '</p>' + (tt.side ? '<p class="jd-sub">' + esc(tt.side) + '</p>' : '') + '<div class="jk-row"><button type="button" class="jd-btn solid" data-act="keep">Keep it (standardise)</button><button type="button" class="jd-btn" data-act="discard">Discard it</button></div></section>';
      }
      s += '<h4>Operational result and learning are scored separately</h4>' + learningHtml();
      var sc = load().scen || []; var mine = (all.scen || sc);
      s += '<h4>Compare saved studies</h4>' + compareHtml();
      return s;
    }
    function learningHtml() {
      var L = J.learning(env, st), tot = C.learningScore(L), lab = { obs: 'Observation quality', evid: 'Evidence collected and linked', hyp: 'Hypothesis quality', exp: 'Experiment design and prediction', refl: 'Reflection quality', rev: 'Revising after a miss' };
      return '<div class="jd-scroll"><table class="jd-table"><caption>Learning score: ' + f(tot, 0) + ' out of 100. Rules shown; this is a mechanical check, not a judgment of insight.</caption><thead><tr><th>Dimension</th><th>Weight</th><th>Earned</th><th>How it is scored</th></tr></thead><tbody>' + Object.keys(lab).map(function (k) { var how = { obs: 'Half for stations visited, half for tagging fact, inference and assumption correctly.', evid: 'Share of hypotheses with two or more evidence items that point to the cause named, and whether you used five-day data.', hyp: 'Hypotheses with at least 8 words, cited evidence and a prediction.', exp: 'Predictions made before each run, one or two changes per test, and how close the prediction was.', refl: 'All six questions answered with enough detail, numbers in the expected and actual answers.', rev: 'Whether you wrote a revised hypothesis after a test that missed.' }[k]; return '<tr><th scope="row">' + lab[k] + '</th><td>' + C.LEARN_W[k] + '</td><td>' + f(C.LEARN_W[k] * L[k], 0) + '</td><td>' + how + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }
    function compareHtml() {
      var a = load(), sc = a.scen || []; if (sc.length < 2) return '<p class="jd-sub">Save at least two studies (use Save study) to compare them side by side. Saved so far: ' + sc.length + '.</p>';
      var opts = sc.map(function (x, i) { return '<option value="' + i + '">' + esc(x.name) + '</option>'; }).join('');
      return '<div class="jk-row"><div class="cx-f"><label for="jk-ca">Study A</label><select id="jk-ca">' + opts + '</select></div><div class="cx-f"><label for="jk-cb">Study B</label><select id="jk-cb">' + opts.replace('value="0"', 'value="0"') + '</select></div><button type="button" class="jd-btn" data-act="cmp">Compare</button></div><div id="jk-cmp"></div>';
    }
    /* ---- F reflect ---- */
    var QS = [['q1', 'What did you expect to happen?'], ['q2', 'What actually happened? Give numbers.'], ['q3', 'What did the evidence show? Cite the data you used.'], ['q4', 'Which of your assumptions turned out to be incorrect?'], ['q5', 'What did you learn about the process and about your own thinking?'], ['q6', 'What should be studied next, and why?']];
    function panelF() {
      var r = st.reflections[st.cycle] || {}, s = '<h3>F. Reflect (Hansei)</h3><p>Answer all six questions for cycle ' + st.cycle + ' in your own words. At least 12 words each; the second and third should contain numbers.</p>';
      if (st.tests.length) s += '<section class="jd-box"><h4>Your own record this cycle</h4><ul>' + st.tests.filter(function (t) { return t.cycle === st.cycle; }).map(function (t) { return '<li>H' + (t.hyp + 1) + ': predicted ' + t.pred + '%, actual ' + f(t.actual, 0) + '%, ' + (t.supported ? 'supported' : 'not supported') + '. Changes: ' + t.cms.map(function (id) { return esc(fx(env, id).name); }).join('; ') + '.</li>'; }).join('') + '</ul></section>';
      QS.forEach(function (q, i) { s += '<div class="cx-f"><label for="jk-' + q[0] + '">' + (i + 1) + '. ' + q[1] + '</label><textarea id="jk-' + q[0] + '" rows="3" data-act="refl" data-q="' + q[0] + '">' + esc(r[q[0]] || '') + '</textarea></div>'; });
      s += '<button type="button" class="jd-btn solid" data-act="savref">Save reflection</button>' + (st.reflections[st.cycle] && st.reflections[st.cycle].saved ? ' <span class="jd-tick">✓ Saved</span>' : '');
      s += '<h4>Learning score so far</h4>' + learningHtml();
      return s;
    }
    /* ---- G repeat ---- */
    function panelG() {
      var s = '<h3>G. Repeat</h3>', done = st.reflections[st.cycle] && st.reflections[st.cycle].saved;
      if (st.cycle >= 2 && st.cycle >= 3) s += '<p>You are in cycle ' + st.cycle + '. Keep going with the remaining losses, or reset to try another environment.</p>';
      s += '<p>Cycle ' + st.cycle + ' ' + (done ? 'is reflected.' : 'is not yet reflected: save your reflection first.') + ' A new cycle keeps what you standardised and starts from that result. ' + (st.cycle === 1 ? 'The next one brings a new challenge: <b>' + esc(env.challenge.text) + '</b>' : 'Study time resets; your earlier notes stay.') + '</p><button type="button" class="jd-btn solid" data-act="next"' + (done ? '' : ' disabled') + '>Start cycle ' + (st.cycle + 1) + '</button>';
      if (st.cycles.length) s += '<h4>Cycle history</h4><ul>' + st.cycles.map(function (c) { return '<li>Cycle ' + c.cycle + ': output ' + f(c.th, 0) + ' of ' + c.demand + ' ' + esc(env.unit) + ' a day, ' + c.kept + ' countermeasure(s) kept, learning score ' + f(c.learn, 0) + '.</li>'; }).join('') + '</ul>';
      return s;
    }
    function render() {
      persist(); var panels = [panelA, panelB, panelC, panelD, panelE, panelF, panelG]; root.innerHTML = header() + tabs() + '<div class="jk-panel" role="tabpanel">' + panels[st.mode]() + '</div><details class="jd-vars"><summary>Simulation assumptions</summary><ul>' + J.ASSUME.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul></details>';
      msg = ''; bind(); if (f3) f3.update();
    }
    function sel(id) { return root.querySelector(id); }
    function bind() {
      root.querySelectorAll('[data-act]').forEach(function (el) {
        var act = el.getAttribute('data-act');
        if (act === 'env') el.onchange = function () { setEnv(el.value); };
        else if (act === 'abn') el.onchange = function () { st.abn[el.getAttribute('data-id')] = el.checked; persist(); };
        else if (act === 'metric') el.onchange = function () { st.problem.metric = el.value; render(); };
        else if (act === 'prob') el.oninput = function () { st.problem.text = el.value; persist(); };
        else if (act === 'refl') el.oninput = function () { var r = st.reflections[st.cycle] = st.reflections[st.cycle] || {}; r[el.getAttribute('data-q')] = el.value; r.saved = false; persist(); };
        else el.onclick = function (e) { handle(act, el); };
      });
    }
    function handle(act, el) {
      var i = +el.getAttribute('data-i');
      if (act === 'mode') { st.mode = i; render(); return; }
      if (act === 'observe') { if (!st.observed[i] && spend(0.5)) { st.observed[i] = true; J.stationFacts(env, i, st.cycle).forEach(function (fa) { if (!st.obs.some(function (o) { return o.id === fa.id; })) st.obs.push(fa); }); } render(); return; }
      if (act === 'hear') { if (!st.hearsayDone && spend(0.5)) { st.hearsayDone = true; J.hearsay(env).forEach(function (hs) { st.obs.push(hs); }); } render(); return; }
      if (act === 'tag') { var ob = st.obs[i]; if (!ob.tag) ob.tag = el.getAttribute('data-k'); render(); return; }
      if (act === 'collect') { var r = el.getAttribute('data-r'), d = +el.getAttribute('data-d'), key = r + '|' + d + '|' + st.cycle; if (!st.data[key]) { var req = J.REQS.filter(function (x) { return x.id === r; })[0]; if (spend(d === 1 ? req.h1 : req.h2)) st.data[key] = J.collect(env, req, d, ctx(st)); } render(); return; }
      if (act === 'addhyp') {
        var text = sel('#jk-hyp').value.trim(), loss = sel('#jk-loss').value, pred = parseFloat(sel('#jk-pred').value), ev = evidenceList(env, st), picked = Array.prototype.slice.call(root.querySelectorAll('input[name=jk-ev]:checked')).map(function (x) { return ev[+x.value]; });
        if (C.wordCount(text) < 8) { msg = 'Write the hypothesis in at least 8 words: what causes the gap, and why you think so.'; render(); return; }
        if (!isFinite(pred) || pred < 0 || pred > 150) { msg = 'The prediction must be a number from 0 to 150.'; render(); return; }
        if (!picked.length) { msg = 'Select at least one piece of evidence you rely on.'; render(); return; }
        var prev = st.hyps.filter(function (hy) { return hy.status === 'not supported' && !hy.revised; })[0], hy = { id: st.hyps.length + 1, text: text, loss: loss || null, ev: picked.map(function (x) { return { id: x.id, loss: x.loss }; }), dis: sel('#jk-dis').value.trim(), pred: pred, status: '' };
        if (prev) { hy.revisedFrom = prev.id; prev.revised = true; }
        st.hyps.push(hy); render(); return;
      }
      if (act === 'run') {
        var hi = +sel('#jk-th').value, cms = Array.prototype.slice.call(root.querySelectorAll('input[name=jk-cm]:checked')).map(function (x) { return x.value; }), pred2 = parseFloat(sel('#jk-ep').value);
        if (!cms.length || cms.length > 2) { msg = 'Choose one or two countermeasures to test together.'; render(); return; }
        if (!isFinite(pred2) || pred2 < 0 || pred2 > 150) { msg = 'The prediction must be a number from 0 to 150.'; render(); return; }
        if (st.pending) { msg = 'Keep or discard the last experiment (in Evaluate) before running another.'; render(); return; }
        if (!spend(2)) { render(); return; }
        var res = J.testResult(env, st, cms), met = st.problem.metric, actual = res.metrics[met].closed == null ? 0 : res.metrics[met].closed, side = cms.map(function (id) { var x = fx(env, id); return x && x.side ? x.side.name + ' adds ' + x.side.amt + (x.side.kind === 'ct' ? ' s per unit at ' + env.stations[x.side.st].name : '') + '.' : ''; }).filter(Boolean).join(' ');
        var supported = actual >= Math.max(10, 0.5 * pred2) ; st.tests.push({ cycle: st.cycle, hyp: hi, cms: cms, pred: pred2, actual: actual, metric: met, supported: supported, side: side }); st.hyps[hi].status = supported ? 'supported' : 'not supported'; st.pending = { after: res.after, cms: cms }; st.mode = 4; render(); return;
      }
      if (act === 'keep') { st.applied = st.applied.concat(st.pending.cms.filter(function (c) { return st.applied.indexOf(c) < 0; })); st.pending = null; render(); return; }
      if (act === 'discard') { st.pending = null; render(); return; }
      if (act === 'savref') { var rr = st.reflections[st.cycle] = st.reflections[st.cycle] || {}, bad = QS.filter(function (q) { return C.wordCount(rr[q[0]]) < 12; }); if (bad.length) { msg = 'Each answer needs at least 12 words. Still short: question ' + bad.map(function (q) { return q[0].slice(1); }).join(', ') + '.'; render(); return; } rr.saved = true; JD.store.markPractice('studio-' + st.env + '-' + st.cycle); render(); return; }
      if (act === 'next') { var cm = curModel(), lr = J.learning(env, st); st.cycles.push({ cycle: st.cycle, th: cm.th, demand: cm.demand, kept: st.applied.length, learn: C.learningScore(lr) }); st.cycle += 1; st.hours = 0; st.startApplied = st.applied.slice(); st.pending = null; st.mode = 0; render(); return; }
      if (act === 'save') { var a = load(); a.scen = a.scen || []; var cm2 = curModel(), lr2 = J.learning(env, st); a.scen.push({ name: env.name + ' · cycle ' + st.cycle + ' · ' + new Date().toISOString().slice(0, 16).replace('T', ' '), env: st.env, cycle: st.cycle, applied: st.applied.slice(), m: { th: cm2.th, lt: cm2.lt, scrap: cm2.scrap, rework: cm2.rework, wip: cm2.wip, oee: cm2.oee, down: cm2.down, ct: cm2.ct, laborUnit: cm2.laborUnit, cap: cm2.cap }, learn: C.learningScore(lr2) }); if (a.scen.length > 30) a.scen.shift(); save(a); msg = 'Study saved (' + a.scen.length + ' saved).'; render(); return; }
      if (act === 'cmp') { var sc = load().scen || [], A = sc[+sel('#jk-ca').value], Bq = sc[+sel('#jk-cb').value]; sel('#jk-cmp').innerHTML = '<div class="jd-scroll"><table class="jd-table"><caption>Saved studies side by side</caption><thead><tr><th>Measure</th><th>' + esc(A.name) + '</th><th>' + esc(Bq.name) + '</th></tr></thead><tbody>' + J.METRICS.map(function (mm) { return '<tr><th scope="row">' + mm[1] + '</th><td>' + f(A.m[mm[0]], mm[3]) + '</td><td>' + f(Bq.m[mm[0]], mm[3]) + '</td></tr>'; }).join('') + '<tr><th scope="row">Learning score</th><td>' + f(A.learn, 0) + '</td><td>' + f(Bq.learn, 0) + '</td></tr><tr><th scope="row">Countermeasures kept</th><td>' + A.applied.length + '</td><td>' + Bq.applied.length + '</td></tr></tbody></table></div>'; return; }
      if (act === 'reset') { if (!o.noConfirm && !g.confirm('Reset this scenario? Your notes and results for ' + env.name + ' will be cleared.')) return; st = X.newState(st.env); msg = 'Scenario reset.'; render(); return; }
      if (act === 'export') { var cm3 = curModel(), lr3 = J.learning(env, st), lines = ['# Gemba learning studio export', 'Environment: ' + env.name + ' (illustrative data)', 'Cycle: ' + st.cycle, '', '## Result (simulation)', J.METRICS.map(function (mm) { return mm[1] + ': ' + f(cm3[mm[0]], mm[3]) + ' ' + mm[2]; }).join('\n'), '', '## Learning score: ' + f(C.learningScore(lr3), 0) + '/100', Object.keys(lr3).map(function (k) { return k + ': ' + f(lr3[k] * 100, 0) + '%'; }).join('\n'), '', '## Hypotheses', st.hyps.map(function (hy, i) { return 'H' + (i + 1) + ' ' + hy.text + ' [' + (hy.status || 'untested') + ', predicted ' + hy.pred + '%]'; }).join('\n'), '', '## Experiments', st.tests.map(function (t) { return 'Cycle ' + t.cycle + ' H' + (t.hyp + 1) + ': ' + t.cms.join(', ') + ' predicted ' + t.pred + '% actual ' + f(t.actual, 0) + '%'; }).join('\n'), '', '## Reflections', Object.keys(st.reflections).map(function (c) { var r = st.reflections[c]; return 'Cycle ' + c + '\n' + QS.map(function (q) { return q[1] + ' ' + (r[q[0]] || ''); }).join('\n'); }).join('\n\n')]; dl('gemba-studio-' + st.env + '.md', 'text/markdown', lines.join('\n')); dl('gemba-studio-' + st.env + '.json', 'application/json', JSON.stringify(st, null, 2)); return; }
    }
    root.addEventListener('keydown', function (e) { if (e.key === 'Escape') { /* no modal */ } });
    X.state = function () { return st; };
    host.jkStudio = { get: function () { return st; }, set: function (s) { st = s; env = J.ENVS[st.env]; render(); }, render: render, setMode: function (i) { st.mode = i; render(); }, setEnv: setEnv, handle: handle, model: curModel };
    if (o.floor3d !== false && JD.line3d) { var f3h = h('div', { class: 'jk-f3-host' }); host.appendChild(f3h); f3 = JD.line3d(f3h, { state: function () { return st; }, env: function () { return env; } }); }
    render();
  };
})(typeof window !== 'undefined' ? window : globalThis);
