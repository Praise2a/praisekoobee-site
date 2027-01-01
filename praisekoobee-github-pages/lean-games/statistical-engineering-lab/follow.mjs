import { trial, guide, settings, caseInfo, lessonCheck } from "./cases.mjs";
const post = [
  "Predict",
  "Factorial Plots",
  "Contour Plot",
  "Surface Plot",
  "Overlaid Contour Plot",
  "Response Optimizer",
];
const defs = {
  reg: [
    "Regression → Regression",
    "Fit Regression Model",
    "Estimate a numeric response from two continuous settings.",
    post,
  ],
  binary: [
    "Regression → Binary Logistic Regression",
    "Fit Binary Logistic Model",
    "Estimate event probability from individual 0/1 observations.",
    post,
  ],
  poisson: [
    "Regression → Poisson Regression",
    "Fit Poisson Model",
    "Estimate counts for independent runs with equal exposure.",
    post,
  ],
  stability: [
    "Regression → Stability Study",
    "Stability Study",
    "Estimate a linear change over time for one batch.",
    ["Predict"],
  ],
  glm: [
    "ANOVA → General Linear Model",
    "Fit General Linear Model",
    "Compare two fixed grades while adjusting for two numeric settings.",
    ["Comparisons", ...post],
  ],
  mixed: [
    "ANOVA → Mixed Effects Model",
    "Fit Mixed Effects Model",
    "Compare two settings measured once each in every randomly sampled batch.",
    ["Comparisons", "Predict", "Factorial Plots"],
  ],
};
const tips = {
  Predict: "Estimate a response at specified operating conditions.",
  Comparisons:
    "Estimate the adjusted difference between two fixed levels with a 95% interval.",
  "Factorial Plots":
    "Inspect how changing one setting affects the response at low and high levels of another.",
  "Contour Plot":
    "Find combinations of two settings that give the same fitted response.",
  "Surface Plot":
    "Inspect slope and interactions in a three-dimensional fitted response.",
  "Overlaid Contour Plot":
    "Find settings meeting two upper limits simultaneously.",
  "Response Optimizer": "Find the tested grid point closest to a target.",
};
const sum = (v) => v.reduce((a, b) => a + b, 0),
  mean = (v) => sum(v) / v.length;
const range = (n) => Array.from({ length: n }, (_, i) => i);
const f = (x) => +x.toPrecision(5);
const dot = (x, y) => sum(x.map((a, i) => a * y[i]));
function inverse(M) {
  const A = M.map((r, i) => [...r, ...M.map((_, j) => +(i === j))]);
  for (let i = 0; i < A.length; i++) {
    let k = i;
    for (let j = i + 1; j < A.length; j++)
      if (Math.abs(A[j][i]) > Math.abs(A[k][i])) k = j;
    [A[k], A[i]] = [A[i], A[k]];
    const d = A[i][i];
    if (Math.abs(d) < 1e-10)
      throw Error(
        "Predictors need independent variation. Check levels and separation.",
      );
    A[i] = A[i].map((x) => x / d);
    A.forEach((r, j) => {
      if (i !== j) A[j] = r.map((v, l) => v - r[i] * A[i][l]);
    });
  }
  return A.map((r) => r.slice(A.length));
}
const need = (a, msg) => {
  if (!a) throw Error(msg);
};
export function fit(type, data) {
  const binary = type === "binary",
    count = type === "poisson",
    glm = type === "glm",
    mixed = type === "mixed",
    time = type === "stability";
  const y = data.map((r) => r.at(-1));
  if (mixed) {
    const dif = data.map(([a, b]) => b - a),
      delta = mean(dif),
      v = jStat.variance(dif, true) / 2;
    return {
      b: [mean(data.map((r) => r[0])), delta],
      delta,
      se: Math.sqrt((2 * v) / y.length),
      df: y.length - 1,
      random: Math.max(0, jStat.variance(data.map(mean), true) - v / 2),
      predict: (x) => mean(y) + (x - 1) * delta,
    };
  }
  if (binary)
    need(
      y.every((v) => v === 0 || v === 1),
      "Use only 0 or 1 in the event column.",
    );
  if (count)
    need(
      y.every((v) => v >= 0 && Number.isInteger(v)),
      "Use nonnegative whole counts.",
    );
  if (glm)
    need(
      data.every((r) => [0, 1].includes(r[2])),
      "Grade must be 0 or 1.",
    );
  const terms = (x, z, g = 0) =>
    time ? [1, x] : [1, x, z, x * z, ...(glm ? [g] : [])];
  const X = data.map((r) => terms(...r)),
    cols = X[0].map((_, i) => X.map((r) => r[i]));
  const link = (v) =>
    binary ? 1 / (1 + Math.exp(-v)) : count ? Math.exp(v) : v;
  let b = cols.map(() => 0),
    inv,
    ok = false;
  if (count) b[0] = Math.log(Math.max(0.01, mean(y)));
  for (let step = 0; step < 60; step++) {
    const mu = X.map((r) => link(dot(r, b))),
      w = mu.map((t) => (binary ? t * (1 - t) : count ? t : 1));
    inv = inverse(
      cols.map((c) =>
        cols.map((r) =>
          dot(
            c,
            r.map((t, i) => t * w[i]),
          ),
        ),
      ),
    );
    const score = cols.map((c) =>
        dot(
          c,
          y.map((t, i) => t - mu[i]),
        ),
      ),
      change = inv.map((r) => dot(r, score));
    b = b.map((v, i) => v + change[i]);
    if (change.every((t) => Math.abs(t) < 1e-8)) {
      ok = true;
      break;
    }
  }
  need(
    ok && b.every(Number.isFinite),
    "No stable fit. Check data, sparse cells or separation.",
  );
  const df = y.length - b.length;
  const predict = (...args) => link(dot(terms(...args), b));
  const mse = sum(data.map((r, i) => (y[i] - predict(...r)) ** 2)) / df;
  return {
    b,
    predict,
    df,
    delta: b[4],
    se: glm ? Math.sqrt(mse * inv[4][4]) : 0,
  };
}
export function example(t) {
  if (t === "mixed")
    return range(10).map((i) =>
      [5 + i * 0.01, 5.04 + i * 0.01 + 0.015 * Math.sin(i)].map(f),
    );
  if (t === "stability")
    return range(15).map((i) => [i, f(100 - 0.45 * i + 0.25 * Math.sin(i))]);
  return range(100).map((i) => {
    const x = (i % 5) - 2,
      y = (Math.floor(i / 5) % 5) - 2,
      g = Math.floor(i / 25) % 2;
    const response =
      t === "binary"
        ? +(Math.sin(i * 17) + 0.31 * x - 0.21 * y > 0)
        : t === "poisson"
          ? Math.round(Math.exp(1 + 0.2 * x - 0.1 * y) + 0.7 * Math.cos(i))
          : f(
              5 +
                0.06 * x -
                0.03 * y +
                0.02 * x * y +
                0.01 * Math.sin(i) +
                (t === "glm" ? 0.05 * g : 0),
            );
    return [
      x,
      y,
      ...(t === "glm" ? [g] : []),
      response,
      f(40 + 3 * x + 4 * y + 0.5 * Math.cos(i)),
    ];
  });
}
const names = (t) =>
  t === "mixed"
    ? ["A", "B"]
    : t === "stability"
      ? ["Month", "Strength"]
      : [
          "Speed",
          "Heat",
          ...(t === "glm" ? ["Grade"] : []),
          t === "binary" ? "Defect" : t === "poisson" ? "Count" : "Wall",
          "Energy",
        ];
export function workflows() {
  const out = [];
  for (const [type, [group, title, use, actions]] of Object.entries(defs)) {
    const add = (title, use, action) =>
      out.push({ id: type + title, group, title, use, type, action });
    if (type === "stability")
      add(
        "Create Stability Study Worksheet",
        "Plan measurements at regular storage times for a single batch.",
        "plan",
      );
    add(title, use, "fit");
    for (const action of actions) add(action, tips[action], action);
  }
  return out;
}
const state = new Map();
export function ready(e) {
  const fit = state.get(e.type)?.model;
  return (
    ["fit", "plan"].includes(e.action) ||
    (!!fit && (e.action !== post[4] || !!fit.second))
  );
}
export function prerequisite(e) {
  return e.action === post[4]
    ? "Fit both responses"
    : defs[e.type][1] + " first";
}
export function workspace(e, body, download, worked = false) {
  const t = e.type,
    [group, title, use, actions] = defs[t],
    time = t === "stability",
    mixed = t === "mixed",
    glm = t === "glm",
    surface = !time && !mixed;
  const source = worked ? trial(e, actions) : example(t);
  const store = worked ? new Map() : state;
  if (!store.has(t))
    store.set(t, {
      data: source.map((r) => r.join(",")).join("\n"),
      dual: worked && e.action === post[4],
    });
  const s = store.get(t),
    $ = (q) => body.querySelector(q),
    csv = (head, data) =>
      download(
        (worked ? t + "-" + e.action.replaceAll(" ", "-") : t) + ".csv",
        Papa.unparse([head, ...data]),
        "text/csv",
      );
  body.innerHTML =
    '<div class="mt-path">Stat → ' +
    group +
    '</div><h3 tabindex="-1">' +
    title +
    "</h3><p><b>When to use</b> · " +
    use +
    '</p><p class="mt-note">' +
    (time
      ? "Single-batch ordinary least squares. Predictions estimate mean strength, not validated shelf life."
      : mixed
        ? "Balanced random-intercept model. Each row is a batch with two paired responses. Inference uses independent batch differences. Predictions are population means."
        : "Use coded numeric settings. Model terms are intercept, speed, heat, speed × heat" +
          (glm ? ", grade indicator" : "") +
          ". " +
          (t === "binary"
            ? "Logit link."
            : t === "poisson"
              ? "Log link."
              : "Identity link.") +
          " Optional energy response uses least squares. Check model assumptions and verify settings experimentally.") +
    " This practice sheet is separate from the main workbook.</p>" +
    (time
      ? '<details id="plan"><summary>Create Stability Study Worksheet</summary><label>Number of visits<input type="number" min="8" max="100" value="12"></label><label>Months between visits<input type="number" min="1" max="24" value="1"></label><button>Download blank schedule</button></details>'
      : "") +
    '<details id="mfData"><summary>Worksheet · ' +
    names(t).join(", ") +
    '</summary><label>Paste complete numeric rows without headings<textarea rows="6"></textarea></label><button id="mfReset">Restore example</button> <button id="mfCsv">Download worksheet</button></details>' +
    (surface
      ? '<label><input style="display:inline;width:auto;vertical-align:middle" type="checkbox"> Also fit Energy for an overlaid contour</label>'
      : "") +
    '<button class="mt-run" id="mfFit">' +
    title +
    '</button><p role="status"></p><div id="mfActions" class="mt-grid"></div><div id="mfOut"></div>';
  if (worked) body.insertAdjacentHTML("afterbegin", guide(e, actions, title));
  const area = $("textarea"),
    out = $("#mfOut"),
    status = $("[role=status]"),
    dual = $("input[type=checkbox]");
  area.value = s.data;
  if (dual) dual.checked = s.dual;
  $("#mfData").open = !s.model && e.action !== "plan";
  if (time) {
    $("#plan").open = e.action === "plan";
    if (worked && e.action === "plan") {
      const plan = $("#plan"),
        dates = [...plan.querySelectorAll("input")];
      function preview() {
        plan.querySelector(".answer")?.remove();
        if (!dates.every((v) => v.validity.valid && v.value)) return;
        const visits = range(+dates[0].value).map((i) => i * dates[1].value);
        lessonCheck(
          plan,
          e,
          visits.at(-1),
          "Which month ends the schedule?",
          visits.length +
            " visits start at zero, so the last date is month " +
            visits.at(-1) +
            ".",
          "Reserve samples at every date, including the baseline.",
          visits,
        );
      }
      dates.forEach((el) => (el.oninput = preview));
      preview();
      for (const q of [
        "#mfData",
        "#mfFit",
        "#mfActions",
        "#mfOut",
        "[role=status]",
      ])
        $(q).hidden = true;
      body.closest("dialog").scrollTop = 0;
      return;
    }
    $("#plan button").onclick = () => {
      let inputs = [...body.querySelectorAll("#plan input")];
      if (inputs.every((v) => v.reportValidity() && v.value))
        csv(
          names(t),
          range(+inputs[0].value).map((i) => [i * inputs[1].value, ""]),
        );
    };
  }
  function parse() {
    const rows = area.value
      .trim()
      .split(/\r?\n/)
      .map((r) => r.split(/[,\t]/).map((v) => (v.trim() ? Number(v) : NaN)));
    need(
      rows.length >= 8 &&
        rows.length <= 500 &&
        rows.every(
          (r) => r.length === names(t).length && r.every(Number.isFinite),
        ),
      "Enter 8–500 complete numeric rows in the displayed order.",
    );
    return rows;
  }
  $("#mfCsv").onclick = () => {
    try {
      csv(names(t), parse());
    } catch (err) {
      status.textContent = err.message;
    }
  };
  function update() {
    out.replaceChildren();
    status.textContent = s.model
      ? "Fitted coefficients in term order · " +
        s.model.b.map(f).join(" / ") +
        (mixed ? " · Batch variance " + f(s.model.random) : "")
      : "Fit the model to unlock the grey commands.";
    $("#mfActions").replaceChildren();
    actions
      .filter((action) => !worked || e.action === action)
      .forEach((action) => {
        const btn = document.createElement("button");
        btn.disabled = !ready({ type: t, action });
        btn.textContent =
          action +
          (btn.disabled
            ? " · " + (action === post[4] ? "Fit both responses" : "Fit first")
            : "");
        btn.onclick = () => render(action);
        $("#mfActions").append(btn);
      });
  }
  function invalidate() {
    s.data = area.value;
    s.dual = !!dual?.checked;
    s.model = null;
    update();
  }
  area.oninput = invalidate;
  if (dual) dual.onchange = invalidate;
  $("#mfReset").onclick = () => {
    area.value = source.map((r) => r.join(",")).join("\n");
    invalidate();
  };
  $("#mfFit").onclick = () => {
    invalidate();
    try {
      const rows = parse(),
        m = fit(t, surface ? rows.map((r) => r.slice(0, -1)) : rows);
      if (s.dual)
        m.second = fit(
          "reg",
          rows.map((r) => [r[0], r[1], r.at(-1)]),
        );
      m.bounds = [0, 1].map((j) => [
        Math.min(...rows.map((r) => r[j])),
        Math.max(...rows.map((r) => r[j])),
      ]);
      if (worked && e.action === post[4] && !m.second)
        throw Error(
          "Select Energy to fit both responses before overlaying the contours.",
        );
      s.model = m;
      $("#mfData").open = false;
      update();
      if (worked) {
        if (e.action === "fit") {
          const v = m.b[1],
            unit =
              t === "binary"
                ? "log odds"
                : t === "poisson"
                  ? "log mean count"
                  : time
                    ? "MPa/month"
                    : "mm";
          lessonCheck(
            out,
            e,
            v,
            mixed
              ? "What is the estimated B minus A difference?"
              : time
                ? "What is the monthly strength slope?"
                : "What is the speed coefficient at heat zero?",
            (mixed ? "B minus A" : time ? "The time slope" : "The speed term") +
              " = " +
              f(v) +
              " " +
              unit +
              ". " +
              (t === "binary" || t === "poisson"
                ? "Exponentiating gives a multiplier of " +
                  f(Math.exp(v)) +
                  " for " +
                  (t === "binary" ? "odds" : "expected counts") +
                  " at heat zero."
                : "Check units before comparing this change with a tolerance."),
            "Review residual patterns and confirm the direction on an independent batch.",
            rows.map((r) => r.at(surface ? -2 : -1)),
          );
        } else render(e.action);
      }
    } catch (err) {
      status.textContent = err.message;
    }
  };
  function render(action) {
    const m = s.model,
      [[lo, hi], [low, high]] = m.bounds;
    const target = m.predict((lo + hi) / 2, (low + high) / 2);
    const field = (l, v) =>
      "<label>" +
      l +
      '<input type="number" step="any" required value="' +
      f(v) +
      '"></label>';
    const pred = action === "Predict",
      overlay = action === post[4],
      opt = action === post[5];
    out.innerHTML =
      '<h3 tabindex="-1">' +
      action +
      "</h3><p><b>When to use</b> · " +
      tips[action] +
      '</p><form><div class="mt-grid">' +
      (glm && action !== "Comparisons"
        ? "<label>Grade<select><option>0</option><option>1</option></select></label>"
        : "") +
      (pred
        ? mixed
          ? '<label>Setting<select><option value="0">A</option><option value="1">B</option></select></label>'
          : field(time ? "Month" : "Speed", (lo + hi) / 2) +
            (time ? "" : field("Heat", (low + high) / 2))
        : opt
          ? field("Target", target)
          : overlay
            ? field("Maximum response", target) + field("Maximum energy", 40)
            : "") +
      '</div><button>Update result</button></form><div class="mfResult" role="status"></div>';
    const form = $("#mfOut form"),
      result = $(".mfResult");
    if (worked) {
      const args = settings(t, action);
      form.querySelectorAll("input").forEach((i, j) => (i.value = args[j]));
      if (form.querySelector("select"))
        form.querySelector("select").value = "1";
    }
    function draw() {
      out.querySelector(".answer")?.remove();
      let checkResult;

      const [a, b] = [...form.querySelectorAll("input")].map(
          (i) => i.valueAsNumber,
        ),
        g = +(form.querySelector("select")?.value || 0);
      const predict = (x, y) => m.predict(x, y, g);
      if (pred) {
        const val = mixed ? m.predict(g) : predict(a, b);
        if (Number.isFinite(val)) {
          const threshold = {
            binary: 0.3,
            poisson: 3,
            reg: 5.1,
            stability: 96,
          }[t];
          const comparison = glm
            ? "Grade 1 minus grade 0 = " + f(m.delta) + " mm."
            : mixed
              ? "This is a population average. An unseen batch has its own random offset."
              : "The fitted value is " +
                (val > threshold
                  ? "above"
                  : val === threshold
                    ? "at"
                    : "below") +
                " the review threshold of " +
                threshold +
                ".";
          checkResult = [
            val,
            "What is the fitted mean on the response scale?",
            comparison,
            "Check a fresh observation and quantify prediction uncertainty before release.",
            mixed
              ? [m.predict(0), m.predict(1)]
              : range(11).map((i) => predict(lo + ((hi - lo) * i) / 10, b)),
          ];
        }
        result.textContent = Number.isFinite(val)
          ? "Fitted mean · " +
            f(val) +
            (!mixed && (a < lo || a > hi || (surface && (b < low || b > high)))
              ? " · Extrapolation outside the observed range"
              : "")
          : "Choose settings closer to the data.";
      } else if (action === "Comparisons") {
        const w = m.se * jStat.studentt.inv(0.975, m.df);
        checkResult = [
          m.delta - w,
          "Find the lower 95% endpoint.",
          "Subtract " +
            f(w) +
            " from the contrast of " +
            f(m.delta) +
            " mm. " +
            (Math.abs(m.delta) > w
              ? "The interval excludes zero."
              : "The interval includes zero."),
          "Assess the engineering allowance separately from statistical significance.",
          [m.delta - w, m.delta, m.delta + w],
        ];
        result.textContent =
          (glm ? "Grade 1 − 0" : "B − A") +
          " · " +
          f(m.delta) +
          " · 95% CI [" +
          f(m.delta - w) +
          ", " +
          f(m.delta + w) +
          "]" +
          (Math.abs(m.delta) > w ? " excludes zero." : " includes zero.");
      } else if (action === "Factorial Plots") {
        const lines = mixed
          ? [[m.predict(0), m.predict(1)]]
          : [low, high].map((v) => [predict(lo, v), predict(hi, v)]);
        const effects = lines.map((row) => row[1] - row[0]);
        checkResult = [
          effects[0],
          mixed
            ? "What is B minus A?"
            : "What is the high minus low speed effect at low heat?",
          "Endpoint changes on the fitted response scale are " +
            effects.map(f).join(" and ") +
            ".",
          mixed
            ? "Verify consistency on additional batches."
            : "Test the proposed setting at both heat extremes.",
        ];
        let min = Math.min(...lines.flat()),
          max = Math.max(...lines.flat()),
          Y = (v) => 145 - (120 * (v - min)) / (max - min || 1);
        result.innerHTML =
          "<p>" +
          (mixed
            ? "Setting A → B"
            : "Speed " + lo + " → " + hi + " at each heat level") +
          '</p><svg viewBox="0 0 440 170">' +
          lines
            .map(
              ([x, y], i) =>
                '<line x1="125" x2="320" y1="' +
                Y(x) +
                '" y2="' +
                Y(y) +
                '" stroke="' +
                (i ? "#aa5500" : "#075c57") +
                '" stroke-width="3"/><text x="10" y="' +
                Y(x) +
                '">' +
                f(x) +
                '</text><text x="328" y="' +
                Y(y) +
                '">' +
                f(y) +
                "</text>",
            )
            .join("") +
          "</svg>" +
          lines
            .map(
              (v, i) =>
                "<p>" +
                (mixed ? "Means" : "Heat " + [low, high][i]) +
                " · " +
                v.map(f).join(" → ") +
                "</p>",
            )
            .join("");
      } else {
        const n = 31,
          grid = range(n * n).map((i) => {
            const j = i % n,
              k = Math.floor(i / n),
              x = lo + ((hi - lo) * j) / (n - 1),
              y = low + ((high - low) * k) / (n - 1);
            return { j, k, x, y, v: predict(x, y) };
          });
        const min = Math.min(...grid.map((r) => r.v)),
          max = Math.max(...grid.map((r) => r.v));
        if (opt) {
          const best = grid.reduce((r, p) =>
            Math.abs(p.v - a) < Math.abs(r.v - a) ? p : r,
          );
          result.textContent =
            "Closest on a 31 × 31 grid · speed " +
            f(best.x) +
            " · heat " +
            f(best.y) +
            " · fitted response " +
            f(best.v) +
            ". Confirm with a trial.";
          checkResult = [
            Math.abs(best.v - a),
            "What is the absolute error at the selected point?",
            "Subtract the target from the full precision fitted value and take its magnitude. The difference is " +
              f(Math.abs(best.v - a)) +
              ".",
            "Compare nearby settings before a confirmation run.",
            grid.filter((r) => r.k === best.k).map((r) => r.v),
          ];
        } else {
          let count = 0;
          const surfacePlot = action === post[3];
          const image = grid
            .map(({ j, k, x, y, v }) => {
              const z = (v - min) / (max - min || 1),
                yes = overlay && v <= a && m.second.predict(x, y) <= b;
              if (yes) count++;
              const color = overlay
                ? yes
                  ? "#087668"
                  : "#e8dfce"
                : "hsl(174 60% " + (92 - 7 * Math.floor(9 * z)) + "%)";
              return surfacePlot
                ? '<path fill="' +
                    color +
                    '" stroke="#154944" stroke-width=".45" d="M' +
                    (160 + (j - k) * 5) +
                    " " +
                    (130 + (j + k) * 2 - z * 115) +
                    'l5 2 -5 2 -5 -2Z"/>'
                : '<rect x="' +
                    j * 10 +
                    '" y="' +
                    (30 - k) * 10 +
                    '" width="10.1" height="10.1" fill="' +
                    color +
                    '"/>';
            })
            .join("");
          result.innerHTML =
            '<svg style="max-width:420px" viewBox="0 0 320 ' +
            (surfacePlot ? 270 : 310) +
            '" role="img" aria-label="' +
            action +
            '">' +
            image +
            "</svg><p>Speed " +
            lo +
            " → " +
            hi +
            " · Heat " +
            low +
            " → " +
            high +
            (surfacePlot
              ? " (speed down-right, heat down-left, height = response)"
              : " (speed right, heat up)") +
            "</p><p>" +
            (overlay
              ? count + " of 961 points satisfy both limits (teal)."
              : "Response bands from " +
                f(min) +
                " (light) to " +
                f(max) +
                " (dark).") +
            "</p>";
          checkResult = overlay
            ? [
                count,
                "How many tested combinations meet both limits?",
                f((100 * count) / 961) +
                  "% of grid points satisfy both inequalities.",
                "Check lower limits and test an interior point with room for variation.",
              ]
            : [
                max - min,
                "What is the fitted range, maximum minus minimum?",
                "The fitted span is " +
                  f(max - min) +
                  " across the grid. The extremes occur among the tested points.",
                "Compare the fitted boundary with the trial threshold and confirm with fresh observations.",
              ];
        }
      }
      if (worked && checkResult) lessonCheck(out, e, ...checkResult);
    }
    form.oninput = () => {
      result.replaceChildren();
      out.querySelector(".answer")?.remove();
    };
    form.onsubmit = (ev) => {
      ev.preventDefault();
      draw();
    };
    draw();
    $("#mfOut h3").focus();
    $("#mfOut h3").scrollIntoView({ block: "start" });
  }
  update();
  if (worked) {
    $("#mfFit").click();
    $("#mfData").open = true;
    body.querySelector("h3").focus();
    body.closest("dialog").scrollTop = 0;
  } else if (ready(e) && actions.includes(e.action)) render(e.action);
  else {
    body.querySelector("h3").focus();
    body.closest("dialog").scrollTop = 0;
  }
}
