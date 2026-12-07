CG.visual("2026-4", (root, d, { h, s, scale, stats, segmented, fmt, button }) => {
  const { x0, x1, y0, y1, nx, ny } = d.grid;
  const W = 640;
  const H = 400;
  const M = { l: 52, r: 12, t: 12, b: 36 };
  const x = scale(x0, x1, M.l, W - M.r);
  const y = scale(y0, y1, H - M.b, M.t);
  const cw = (W - M.l - M.r) / nx;
  const ch = (H - M.t - M.b) / ny;
  const svg = s("svg", { class: "vis-svg", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": CG.t("Pit stops by slowest wheel and raw time", "Boxkiállások a leglassabb kerék és a nyers idő szerint") });
  for (let v = 1000; v <= x1; v += 1000) {
    svg.append(s("line", { x1: x(v), x2: x(v), y1: M.t, y2: H - M.b, class: "s-line" }));
    svg.append(s("text", { x: x(v), y: H - M.b + 16, "text-anchor": "middle", class: "t-label", "font-size": 11, text: fmt(v) }));
  }
  for (let v = 3000; v <= y1; v += 1000) {
    svg.append(s("line", { x1: M.l, x2: W - M.r, y1: y(v), y2: y(v), class: "s-line" }));
    svg.append(s("text", { x: M.l - 6, y: y(v) + 4, "text-anchor": "end", class: "t-label", "font-size": 11, text: fmt(v) }));
  }
  svg.append(s("text", { x: W - M.r, y: H - 4, "text-anchor": "end", class: "t-label", "font-size": 11, text: CG.t("slowest wheel (ms) →", "leglassabb kerék (ms) →") }));
  svg.append(s("text", { x: 4, y: M.t + 2, class: "t-label", "font-size": 11, transform: `rotate(-90 4 ${M.t + 2})`, "text-anchor": "end", dy: 10, text: CG.t("← raw time (ms)", "← nyers idő (ms)") }));
  const cells = s("g", {});
  svg.append(cells);
  // raw time = slowest wheel: below this line the car would leave before its last wheel is done
  svg.append(s("line", { x1: x(y0), y1: y(y0), x2: x(x1), y2: y(x1), class: "s-fg", "stroke-dasharray": "6 4", "stroke-width": 1.5 }));
  svg.append(s("text", { x: x(4300), y: y(4300) + 22, class: "t-label", "font-size": 11, "text-anchor": "middle", text: CG.t("leaves too early", "túl korán indul") }));
  const ring = s("circle", { r: 9, fill: "none", class: "s-accent", "stroke-width": 2.5 });
  svg.append(ring);

  function drawMap(which) {
    const counts = which === "ok" ? d.ok : d.bad;
    const max = Math.max(...counts);
    cells.textContent = "";
    counts.forEach((c, i) => {
      if (!c) return;
      const cx = i % nx;
      const cy = Math.floor(i / nx);
      cells.append(
        s("rect", { x: M.l + cx * cw, y: H - M.b - (cy + 1) * ch, width: cw + 0.3, height: ch + 0.3, class: which === "ok" ? "f-accent" : "f-muted", "fill-opacity": (0.15 + 0.85 * Math.log(c + 1) / Math.log(max + 1)).toFixed(2) }, s("title", { text: CG.t(`${c} stop${c === 1 ? "" : "s"}`, `${c} kiállás`) })),
      );
    });
  }

  // ----- the leaderboard and its rules -----
  const RULES = [
    ["status", CG.t("Status must be OK", "Csak OK állapot")],
    ["range", CG.t("Wheels 0–5,000 ms", "Kerekek 0–5000 ms")],
    ["slowest", CG.t("Release after the slowest wheel", "Indulás a leglassabb kerék után")],
    ["penalty", CG.t("Add the penalty", "Büntetés hozzáadása")],
    ["tie", CG.t("Slowest wheel breaks ties", "Holtversenyben a leglassabb kerék dönt")],
  ];
  const on = Object.fromEntries(RULES.map(([k]) => [k, true]));
  const STATUS = ["OK", "SENSOR_ERROR", "UNSAFE_RELEASE"];
  const rank = () =>
    d.top
      .filter(([, , , raw, , slowest, fastest, status, inRange]) => (!on.status || status === 0) && (!on.range || inRange) && raw >= (on.slowest ? slowest : fastest))
      .map((r) => ({ r, adjusted: r[3] + (on.penalty ? r[4] : 0) }))
      .sort((a, b) => a.adjusted - b.adjusted || (on.tie ? a.r[5] - b.r[5] : 0) || a.r[1] - b.r[1] || a.r[0] - b.r[0])
      .slice(0, 8);
  const correctWinner = (() => {
    const best = rank()[0].r;
    ring.setAttribute("cx", x(best[5]));
    ring.setAttribute("cy", y(best[3]));
    ring.append(s("title", { text: CG.t(`The best stop: ${best[0]}`, `A legjobb kiállás: ${best[0]}`) }));
    return best[0];
  })();
  const body = h("tbody", {});
  const note = h("p", { class: "vis-note" });
  function drawTable() {
    body.textContent = "";
    const list = rank();
    list.forEach(({ r, adjusted }, i) => {
      const [stop, car, lap, raw, pen, slowest, , status, inRange] = r;
      const flag = status !== 0 ? STATUS[status] : !inRange ? CG.t("wheel out of range", "kerék tartományon kívül") : "";
      body.append(
        h(
          "tr",
          { style: stop === correctWinner ? { fontWeight: "600", color: "var(--accent-text)" } : {} },
          h("td", { class: "num", text: String(i + 1) }),
          h("td", { class: "num", text: String(stop) }),
          h("td", { class: "num", text: String(car) }),
          h("td", { class: "num", text: String(lap) }),
          h("td", { class: "num", text: fmt(raw) }),
          h("td", { class: "num", text: pen ? `+${fmt(pen)}` : "" }),
          h("td", { class: "num", text: fmt(slowest) }),
          h("td", { class: "num", text: fmt(adjusted) }),
          h("td", { class: "vis-mono", text: flag }),
        ),
      );
    });
    const all = RULES.every(([k]) => on[k]);
    note.textContent = all
      ? CG.t(`All rules on: stop ${correctWinner} wins, the official answer.`, `Minden szabály be van kapcsolva: a ${correctWinner}-es kiállás nyer, ez a hivatalos válasz.`)
      : list[0].r[0] === correctWinner
        ? CG.t("Still the same winner: in this input the fastest stop of all is also a clean one. The rest of the table moves, though.", "A győztes ugyanaz: ebben a bemenetben a leggyorsabb kiállás egyben tiszta is. A táblázat többi része viszont mozog.")
        : CG.t(`With these rules stop ${list[0].r[0]} would win instead of ${correctWinner}.`, `Ezekkel a szabályokkal a ${list[0].r[0]}-es kiállás nyerne a ${correctWinner}-es helyett.`);
  }
  const toggles = h(
    "div",
    { class: "vis-row" },
    RULES.map(([k, label]) => {
      const b = button(label, { "aria-pressed": "true" });
      b.addEventListener("click", () => {
        on[k] = !on[k];
        b.setAttribute("aria-pressed", String(on[k]));
        drawTable();
      });
      return b;
    }),
  );
  const heads = CG.t(["#", "Stop", "Car", "Lap", "Raw", "Penalty", "Slowest", "Adjusted", ""], ["#", "Kiállás", "Autó", "Kör", "Nyers", "Büntetés", "Leglassabb", "Korrigált", ""]);
  const table = h("div", { class: "tablewrap" }, h("table", { class: "vis-table" }, h("thead", {}, h("tr", {}, heads.map((t, i) => h("th", { class: i > 0 && i < 8 ? "num" : undefined, text: t })))), body));

  const c = d.counts;
  root.append(
    stats([
      [CG.t("Stops", "Kiállások"), fmt(c.rows)],
      [CG.t("Sensor error", "Szenzorhiba"), fmt(c.sensor)],
      [CG.t("Unsafe release", "Veszélyes elengedés"), fmt(c.unsafe)],
      [CG.t("Wheel out of range", "Kerék tartományon kívül"), fmt(c.range)],
      [CG.t("Left too early", "Túl korán indult"), fmt(c.early)],
    ]),
    segmented(
      [
        { value: "ok", label: CG.t("Valid status", "Érvényes állapot") },
        { value: "bad", label: CG.t("Sensor error or unsafe release", "Szenzorhiba vagy veszélyes elengedés") },
      ],
      drawMap,
      "ok",
      CG.t("Which stops to show", "Mely kiállások látszanak"),
    ),
    h("div", { class: "vis-frame" }, svg),
    toggles,
    table,
    note,
  );
  drawMap("ok");
  drawTable();
});
