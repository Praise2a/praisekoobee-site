const charts = [
  [
    "Scatterplot",
    2,
    "Check whether two measurements move together. Look for curves and isolated points.",
  ],
  [
    "Binned Scatterplot",
    2,
    "Find dense regions in overlapping data. Darker cells contain more readings.",
  ],
  [
    "Matrix Plot",
    3,
    "Inspect all pairs of three measured variables for curvature or clusters.",
  ],
  [
    "Correlogram",
    3,
    "Compare Pearson correlations. Values near ±1 indicate strong linear association.",
  ],
  ["Bubble Plot", 3, "Show a third nonnegative measure using bubble area."],
  [
    "Marginal Plot",
    2,
    "Compare the relationship with the individual distributions along the margins.",
  ],
  ["Histogram", 1, "Inspect the shape and spread of one measurement."],
  ["Dotplot", 1, "See repeated measurements stacked at the same value."],
  [
    "Stem-and-Leaf",
    1,
    "Inspect individual digits while retaining a sense of distribution.",
  ],
  [
    "Probability Plot",
    1,
    "Check normality. Tail departures from the fitted line suggest a poor normal fit. For other families use Individual Distribution Identification.",
  ],
  [
    "Empirical CDF",
    1,
    "Read the proportion at or below a threshold from the step height.",
  ],
  [
    "Probability Distribution Plot",
    1,
    "Explore the fitted normal density. Probability is area under the curve.",
  ],
  ["Boxplot", 1, "Check the median, middle half and potential outliers."],
  [
    "Interval Plot",
    1,
    "Estimate the mean and its 95% t interval for independent, approximately normal readings.",
  ],
  [
    "Individual Value Plot",
    1,
    "Inspect individual readings for unusual values. Horizontal jitter separates points.",
  ],
  [
    "Line Plot",
    2,
    "Track Y against increasing X. Equal X values retain worksheet order.",
  ],
  [
    "Parallel Coordinates Plot",
    3,
    "Follow each observation across three measurement scales.",
  ],
  [
    "Bar Chart",
    1,
    "Compare category counts. Use a column with a small number of distinct values.",
  ],
  [
    "Pie Chart",
    1,
    "Compare shares of a whole using a few mutually exclusive categories.",
  ],
  [
    "Heatmap",
    3,
    "Compare mean Z across bins of X and Y. Empty cells have no observations.",
  ],
  [
    "Time Series Plot",
    1,
    "Look for shifts and trends in worksheet order. Keep time intervals equal.",
  ],
  [
    "Area Graph",
    1,
    "Review magnitude relative to zero across consecutive worksheet rows.",
  ],
  ["Contour Plot", 3, "Trace equal heights on an estimated response surface."],
  ["3D Scatterplot", 3, "Rotate three measured variables to examine clusters."],
  [
    "3D Surface Plot",
    3,
    "Rotate an estimated response surface to explore peaks and valleys.",
  ],
];
let loading;
const seq = (n) => Array.from({ length: n }, (_, i) => i);
const num = (x) => String(+x.toPrecision(5));
function plot(i, a, labels) {
  const [x, y, z] = a,
    n = x.length,
    order = seq(n),
    sorted = x.slice().sort((a, b) => a - b),
    m = jStat.mean(x),
    s = jStat.stdev(x, true);
  const scatter = { type: "scatter", mode: "markers", x, y };
  const layout = {
    height: 420,
    margin: { l: 60, r: 25, b: 65, t: 28 },
    showlegend: false,
    colorway: ["#2365ac", "#b85b31"],
    xaxis: { title: { text: labels[0] } },
    yaxis: { title: { text: labels[1] || "Count" } },
  };
  const scale = [
    [0, "#fbf2d9"],
    [0.5, "#65b8af"],
    [1, "#103555"],
  ];
  let data = [scatter],
    note = "";
  const axes = (u, v) => {
    layout.xaxis.title.text = u;
    layout.yaxis.title.text = v;
  };
  const dimensions = a.map((values, k) => ({ values, label: labels[k] }));
  if (i === 1) data = [{ type: "histogram2d", x, y, colorscale: scale }];
  if (i === 2 || i === 16) {
    data = [{ type: i === 2 ? "splom" : "parcoords", dimensions }];
    delete layout.xaxis;
    delete layout.yaxis;
  }
  if (i === 3) {
    if (a.some((v) => !jStat.stdev(v)))
      throw Error("Choose varying columns for correlation.");
    axes("", "");
    data = [
      {
        type: "heatmap",
        x: labels,
        y: labels,
        z: a.map((u) => a.map((v) => jStat.corrcoeff(u, v))),
        zmin: -1,
        zmax: 1,
        colorscale: "RdBu",
        texttemplate: "%{z:.2f}",
      },
    ];
  }
  if (i === 4) {
    if (Math.min(...z) < 0 || !Math.max(...z))
      throw Error(
        "Bubble area needs a nonnegative Z with at least one positive value.",
      );
    scatter.marker = {
      size: z,
      sizemode: "area",
      sizeref: (2 * Math.max(...z)) / 36 ** 2,
      sizemin: 1,
    };
  }
  if (i === 5) {
    layout.xaxis.domain = [0, 0.8];
    layout.yaxis.domain = [0, 0.8];
    layout.xaxis2 = { domain: [0.82, 1], showticklabels: false };
    layout.yaxis2 = { domain: [0.82, 1], showticklabels: false };
    data.push(
      { type: "histogram", x, yaxis: "y2" },
      { type: "histogram", y, xaxis: "x2" },
    );
  }
  if (i === 6) data = [{ type: "histogram", x }];
  if (i === 7) {
    const counts = new Map();
    scatter.y = x.map((v) => {
      counts.set(v, (counts.get(v) || 0) + 1);
      return counts.get(v);
    });
  }
  if (i === 8) {
    const unit =
      10 ** Math.floor(Math.log10((sorted[n - 1] - sorted[0] || 1) / 30));
    const stems = new Map();
    for (const v of sorted) {
      const r = Math.round(v / unit),
        stem = (r < 0 ? "-" : "") + Math.floor(Math.abs(r) / 10);
      if (!stems.has(stem)) stems.set(stem, []);
      stems.get(stem).push(Math.abs(r) % 10);
    }
    return {
      text:
        "Rounded leaf unit " +
        num(unit) +
        " · 1 | 2 means " +
        num(12 * unit) +
        "\n\n" +
        [...stems]
          .map(([k, v]) => k.padStart(7) + " | " + v.join(" "))
          .join("\n"),
    };
  }
  if ([9, 11].includes(i) && !s)
    throw Error("A normal fit needs varying data.");
  if (i === 9) {
    axes(labels[0], "Percent");
    const q = order.map((j) =>
      jStat.normal.inv((j + 0.625) / (n + 0.25), 0, 1),
    );
    data = [
      {
        ...scatter,
        x: sorted,
        y: q,
        customdata: order.map((j) => (100 * (j + 0.625)) / (n + 0.25)),
        hovertemplate: "%{x} · %{customdata:.2f}%<extra></extra>",
      },
      { y: q, x: q.map((t) => m + s * t), mode: "lines", hoverinfo: "skip" },
    ];
  }
  if (i === 10) {
    axes(labels[0], "Percent");
    data = [
      {
        x: [sorted[0], ...sorted],
        y: seq(n + 1).map((j) => (100 * j) / n),
        mode: "lines",
        line: { shape: "hv" },
      },
    ];
  }
  if (i === 11) {
    axes(labels[0], "Density");
    const u = seq(201).map((j) => m + s * (j / 25 - 4));
    data = [
      {
        x: u,
        y: u.map((v) => jStat.normal.pdf(v, m, s)),
        mode: "lines",
        fill: "tozeroy",
      },
    ];
    note = "Mean " + num(m) + " · sample SD " + num(s);
  }
  if (i >= 12 && i <= 14) {
    axes("", labels[0]);
    if (i === 13) {
      const h = (jStat.studentt.inv(0.975, n - 1) * s) / Math.sqrt(n);
      data = [
        {
          x: ["Mean"],
          y: [m],
          mode: "markers",
          error_y: { type: "data", array: [h] },
        },
      ];
      note =
        "Mean " +
        num(m) +
        " · 95% interval " +
        num(m - h) +
        " to " +
        num(m + h);
    } else
      data = [
        {
          type: "box",
          y: x,
          name: labels[0],
          ...(i === 14
            ? {
                boxpoints: "all",
                jitter: 0.65,
                pointpos: 0,
                line: { width: 0 },
                marker: { color: "#2365ac" },
                fillcolor: "transparent",
              }
            : {}),
        },
      ];
  }
  if (i === 15) {
    order.sort((j, k) => x[j] - x[k]);
    data = [
      {
        x: order.map((j) => x[j]),
        y: order.map((j) => y[j]),
        mode: "lines+markers",
      },
    ];
  }
  if (i === 17 || i === 18) {
    const c = new Map();
    for (const v of x) c.set(v, (c.get(v) || 0) + 1);
    if (c.size > 40)
      throw Error("Choose a category column with at most 40 levels.");
    const keys = [...c.keys()],
      values = [...c.values()];
    layout.xaxis.type = "category";
    data =
      i === 17
        ? [{ type: "bar", x: keys, y: values }]
        : [{ type: "pie", labels: keys, values, textinfo: "label+percent" }];
  }
  if (i === 20 || i === 21) {
    axes("Worksheet row", labels[0]);
    data = [
      {
        x: order.map((j) => j + 1),
        y: x,
        mode: "lines",
        fill: i === 21 ? "tozeroy" : "none",
      },
    ];
  }
  if (i === 19 || i === 22 || i === 24) {
    const grid = (v, b) => {
      const lo = Math.min(...v),
        span = Math.max(...v) - lo;
      if (!span) throw Error("Choose varying X and Y.");
      return seq(b).map((j) => lo + (span * (j + 0.5)) / b);
    };
    const b = i === 19 ? 10 : 25,
      u = grid(x, b),
      v = grid(y, b),
      dx = u[1] - u[0],
      dy = v[1] - v[0];
    const matrix = v.map((r) =>
      u.map((c) => {
        let sum = 0,
          total = 0;
        for (let j = 0; j < n; j++) {
          const h = (x[j] - c) / dx,
            k = (y[j] - r) / dy;
          const w =
            i === 19
              ? +(
                  Math.min(
                    b - 1,
                    Math.max(0, Math.floor((x[j] - u[0] + dx / 2) / dx)),
                  ) === u.indexOf(c) &&
                  Math.min(
                    b - 1,
                    Math.max(0, Math.floor((y[j] - v[0] + dy / 2) / dy)),
                  ) === v.indexOf(r)
                )
              : 1 / Math.max(1e-10, h * h + k * k);
          sum += z[j] * w;
          total += w;
        }
        return total ? sum / total : null;
      }),
    );
    data = [
      {
        type: i === 19 ? "heatmap" : i === 22 ? "contour" : "surface",
        x: u,
        y: v,
        z: matrix,
        colorscale: scale,
      },
    ];
    note =
      i === 19
        ? "Cell color shows mean " + labels[2]
        : "Inverse-distance weighting on normalized axes. Estimates outside the sampled region can mislead. Verify peaks with measured runs.";
  }
  if (i === 23)
    data = [
      {
        ...scatter,
        type: "scatter3d",
        z,
        marker: { size: 4, color: z, colorscale: scale },
      },
    ];
  if (i >= 23)
    layout.scene = {
      xaxis: { title: { text: labels[0] } },
      yaxis: { title: { text: labels[1] } },
      zaxis: { title: { text: labels[2] } },
    };
  const small = window.innerWidth < 640;
  const name = charts[i][0];
  const caption =
    labels.length === 1
      ? labels[0]
      : labels.length === 2
        ? labels[1] + " vs " + labels[0]
        : [2, 3, 16].includes(i)
          ? labels.join(", ")
          : labels[2] + " vs " + labels[0] + ", " + labels[1];
  const title = name + " of " + caption;
  const lines = [];
  const limit = small ? 30 : 65;
  let rest = title;
  while (rest.length > limit) {
    const split = rest.lastIndexOf(" ", limit);
    const cut = split > limit / 3 ? split : limit;
    lines.push(rest.slice(0, cut));
    rest = rest.slice(cut).trim();
  }
  lines.push(rest);
  const subtitle = i === 9 ? "Normal" : i === 13 ? "95% CI for the Mean" : "";
  if (subtitle)
    lines.push('<span style="font-size:13px">' + subtitle + "</span>");
  Object.assign(layout, {
    paper_bgcolor: "#eeeeee",
    plot_bgcolor: "#ffffff",
    font: { family: "Arial, sans-serif", size: small ? 11 : 13, color: "#222" },
    title: {
      text: lines.join("<br>"),
      x: 0.5,
      xanchor: "center",
      y: 0.97,
      yanchor: "top",
      font: { size: small ? 15 : 20 },
    },
    height: (small ? 325 : 455) + 22 * (lines.length - 1),
    margin: {
      l: small ? 53 : 76,
      r: small ? 18 : 34,
      b: small ? 54 : 64,
      t: 55 + 23 * (lines.length - 1),
    },
    colorway: [
      "#2365ac",
      "#b02e26",
      "#31844d",
      "#8051a1",
      "#df9227",
      "#378b99",
    ],
  });
  for (const key of ["xaxis", "yaxis", "xaxis2", "yaxis2"]) {
    const axis = layout[key];
    if (!axis) continue;
    Object.assign(axis, {
      showline: true,
      linecolor: "#777",
      mirror: true,
      ticks: "outside",
      tickcolor: "#666",
      ticklen: 4,
      zeroline: false,
      gridcolor: "#dedede",
      showgrid: true,
      automargin: true,
    });
    if (axis.title)
      Object.assign(axis.title, {
        font: { size: small ? 12 : 15 },
        standoff: 10,
      });
  }
  for (const trace of data) {
    if (trace.mode?.includes("markers") && !trace.marker)
      trace.marker = {
        size: n > 250 ? 5 : 8,
        color: "#2365ac",
        line: { color: "#154778", width: 0.6 },
      };
    if (["bar", "histogram"].includes(trace.type))
      trace.marker = { color: "#80a9d5", line: { color: "#334962", width: 1 } };
  }
  if (i === 6) axes(labels[0], "Frequency");
  if (i === 9) {
    const pct = [0.1, 1, 5, 10, 25, 50, 75, 90, 95, 99, 99.9];
    const ticks = pct.map((p) => jStat.normal.inv(p / 100, 0, 1));
    Object.assign(layout.yaxis, { tickvals: ticks, ticktext: pct.map(String) });
    note = "Normal fit · Mean " + num(m) + " · StDev " + num(s) + " · N " + n;
  }
  return { data, layout, note };
}
export function graphs(current) {
  const example = {
    columns: ["Line speed (m/min)", "Temperature (°C)", "Yield (%)", "Shift"],
    rows: seq(96).map((i) => {
      const x = 70 + 3 * (i % 12),
        y = 185 + 4 * Math.floor(i / 12);
      return [
        x,
        y,
        +(
          98 -
          0.016 * (x - 87) ** 2 -
          0.024 * (y - 202) ** 2 +
          Math.sin(i * 1.31)
        ).toFixed(2),
        ["Day", "Evening", "Night"][i % 3],
      ];
    }),
  };
  const source = () => (sample.checked ? example : current());

  const d = document.createElement("dialog");
  d.id = "builder";
  d.setAttribute("aria-labelledby", "graphTitle");
  d.innerHTML =
    '<header><h2 id="graphTitle">Graph Builder</h2><button type="button">Close</button></header><label><input type="checkbox" style="width:auto" id="chartExample"> Use simulated mill data for all 25 charts</label><div class="fields"><label>Chart<select></select></label>' +
    ["X / Measurement", "Y", "Z"]
      .map((t) => "<label>" + t + "<select></select></label>")
      .join("") +
    '</div><p></p><div role="status"></div><div class="canvas"></div><button type="button" id="chartSave" hidden>Download PNG</button>';
  document.body.append(d);
  const sample = d.querySelector("#chartExample"),
    [type, ...selectors] = d.querySelectorAll("select"),
    status = d.querySelector("[role=status]"),
    canvas = d.querySelector(".canvas");
  charts.forEach(([name], i) => type.add(new Option(name, i)));
  const save = d.querySelector("#chartSave");
  let token = 0;
  function clear() {
    save.hidden = true;
    if (canvas.firstChild?.data) window.Plotly.purge(canvas.firstChild);
    canvas.replaceChildren();
  }
  async function render() {
    const ticket = ++token,
      i = +type.value,
      [name, count, tip] = charts[i],
      { rows, columns } = source();
    selectors.forEach((el, j) => (el.parentElement.hidden = j >= count));
    d.querySelector("p").textContent = tip;
    clear();
    try {
      const ids = selectors.slice(0, count).map((el) => +el.value);
      if (new Set(ids).size < count)
        throw Error("Choose " + count + " distinct columns.");
      const a = ids.map((id) =>
        rows.map((r, j) => {
          const value = String(r[id] ?? "").trim();
          if (!value) throw Error("Missing value in row " + (j + 1));
          if (i === 17 || i === 18) return value.replaceAll("<", "&lt;");
          if (!Number.isFinite(+value))
            throw Error("Choose numeric columns. Check row " + (j + 1) + ".");
          return +value;
        }),
      );
      if (rows.length < 2) throw Error("Use at least two observations.");
      const labels = ids.map((id) => columns[id].replaceAll("<", "&lt;"));
      const { data, layout, note, text } = plot(i, a, labels);
      if (text) {
        const pre = document.createElement("pre");
        pre.textContent = text;
        canvas.append(pre);
        status.textContent = name;
        return;
      }
      status.textContent = "Drawing " + name + "…";
      if (!loading)
        loading = new Promise((ok, fail) => {
          const script = document.createElement("script");
          script.src = "./plotly-3.1.0.min.js";
          script.onload = ok;
          script.onerror = () => {
            loading = null;
            fail(Error("Chart library could not load. Try again."));
          };
          document.head.append(script);
        });
      await loading;
      if (ticket !== token) return;
      if (
        [2, 16, 23, 24].includes(i) &&
        !document.createElement("canvas").getContext("webgl2")
      )
        throw Error(
          "This chart needs WebGL 2. Enable hardware acceleration or choose a 2D chart.",
        );
      const pane = document.createElement("div");
      canvas.append(pane);
      await Plotly.newPlot(pane, data, layout, {
        responsive: true,
        displaylogo: false,
        displayModeBar: "hover",
        scrollZoom: false,
      });
      if (ticket !== token) return;
      save.hidden = false;
      save.onclick = () =>
        Plotly.downloadImage(pane, {
          format: "png",
          scale: 2,
          filename: name,
        }).catch(() => {
          status.textContent = "Download failed. Try again.";
        });
      if (ticket === token)
        status.textContent =
          rows.length + " rows · " + name + (note ? " · " + note : "");
    } catch (e) {
      if (ticket === token) status.textContent = e.message;
    }
  }
  d.onchange = (e) => {
    if (e.target === sample) setup();
    if (sample.checked && e.target === type)
      selectors[0].value = [17, 18].includes(+type.value) ? 3 : 0;
    render();
  };
  d.querySelector("button").onclick = () => d.close();
  d.onclose = () => {
    token++;
    clear();
  };
  function setup() {
    const { columns, rows } = source();
    const numeric = columns
      .map((_, j) => j)
      .filter((j) =>
        rows.every((r) => String(r[j]).trim() && Number.isFinite(+r[j])),
      );
    selectors.forEach((el, j) => {
      el.replaceChildren();
      columns.forEach((c, k) => el.add(new Option(c, k)));
      el.value = numeric[j] ?? j % columns.length;
    });
    type.value = numeric.length >= 2 ? "0" : numeric.length ? "6" : "17";
  }
  document.getElementById("graphs").onclick = () => {
    sample.checked = false;
    setup();
    d.showModal();
    render();
  };
}
