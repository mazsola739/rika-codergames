CG.visual("2026-5", (root, d, { h, s, stats, player, segmented, button }) => {
  const LOOP = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    [7, 8, 9, 10, 11, 12, 13, 0, 1, 2, 3, 4, 5],
  ];
  // One deploy, as in the solution; also reports where the last unit landed and what happened.
  function deploy(p, team, sector) {
    const q = p.slice();
    const own = team * 7;
    const opp = 7 - own;
    let units = q[own + sector];
    q[own + sector] = 0;
    let at = sector;
    while (units-- > 0) {
      at = (at + 1) % 13;
      q[LOOP[team][at]]++;
    }
    const last = LOOP[team][at];
    let event = at === 6 ? "slipstream" : "";
    let taken = -1;
    if (at < 6 && q[own + at] === 1 && q[opp + 5 - at] > 0) {
      taken = opp + 5 - at;
      event = "overtake";
      q[own + 6] += q[taken] + 1;
      q[taken] = 0;
      q[own + at] = 0;
    }
    const left = (side) => q.slice(side, side + 6).reduce((a, b) => a + b, 0);
    const r = left(0);
    const y = left(7);
    if (r === 0 || y === 0) {
      q[6] += r;
      q[13] += y;
      for (let i = 0; i < 6; i++) q[i] = q[7 + i] = 0;
      event = event ? event + "+flag" : "flag";
    }
    return { q, last, taken, event };
  }

  // ----- the board: rival sectors right to left on top, ours left to right below -----
  const W = 640;
  const H = 230;
  const PW = 66;
  const GAP = 8;
  const X0 = 96;
  const pos = [];
  for (let i = 0; i < 6; i++) pos[i] = [X0 + (5 - i) * (PW + GAP), 24]; // rival sector i
  pos[6] = [16, 24]; // rival battery, left
  for (let i = 0; i < 6; i++) pos[7 + i] = [X0 + i * (PW + GAP), 124]; // our sector i
  pos[13] = [X0 + 6 * (PW + GAP) + 4, 24]; // our battery, right
  const svg = s("svg", { class: "vis-svg", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": CG.t("The circuit: twelve sectors and two batteries", "A pálya: tizenkét szektor és két akkumulátor") });
  const boxes = [];
  const nums = [];
  for (let k = 0; k < 14; k++) {
    const battery = k === 6 || k === 13;
    const [x, y] = pos[k];
    const w = battery ? 72 : PW;
    const hgt = battery ? 182 : 82;
    const rect = s("rect", { x, y, width: w, height: hgt, rx: 10, class: "f-cell", stroke: "var(--line)", "stroke-width": 1.5 });
    const num = s("text", { x: x + w / 2, y: y + hgt / 2 + 9, "text-anchor": "middle", "font-size": battery ? 30 : 24, "font-weight": 600, class: "f-fg", text: "" });
    const tag = s("text", {
      x: x + w / 2,
      y: battery ? y + 18 : k < 6 ? y - 6 : y + hgt + 16,
      "text-anchor": "middle",
      "font-size": 11,
      class: "t-label",
      text: battery ? (k === 6 ? CG.t("rival", "ellenfél") : CG.t("us", "mi")) : String(k % 7),
    });
    svg.append(rect, num, tag);
    boxes.push(rect);
    nums.push(num);
  }

  const stintStats = stats([[CG.t("Rival battery", "Ellenfél akku"), ""], [CG.t("Our battery", "Saját akku"), ""], [CG.t("Our deploys", "Bevetéseink"), ""], [CG.t("Telemetry", "Telemetria"), ""]]);
  const letters = h("div", { class: "vis-row", style: { gap: "4px" } });
  const status = h("p", { class: "vis-note" });
  let stint = null;
  let states = [];
  const show = (c) => (c === "\n" ? "↵" : c === " " ? "␣" : c);

  function describe(k) {
    if (k === 0) return CG.t("The start of the stint. The rival moves first.", "A szakasz kezdete. Az ellenfél kezd.");
    const [who, sector] = stint.moves[k - 1];
    const { event } = states[k];
    if (who === 0 && sector < 0) return CG.t(`Rival command ${-1 - sector}: that sector is empty, skipped.`, `Az ellenfél ${-1 - sector}-es parancsa: az a szektor üres, kimarad.`);
    const head = who === 0 ? CG.t(`Rival command ${sector}`, `Az ellenfél ${sector}-es parancsa`) : CG.t(`We deploy sector ${sector}`, `Bevetjük a ${sector}-es szektort`);
    const parts = [];
    if (event.includes("slipstream")) parts.push(CG.t("slipstream, the same team goes again", "szélárnyék, ugyanaz a csapat jön újra"));
    if (event.includes("overtake")) parts.push(CG.t("overtake", "előzés"));
    if (event.includes("flag")) parts.push(CG.t("chequered flag", "kockás zászló"));
    return head + (parts.length ? ": " + parts.join(", ") : "") + ".";
  }

  function render(k) {
    const { q, last, taken, mover } = states[k];
    for (let i = 0; i < 14; i++) {
      nums[i].textContent = String(q[i]);
      const box = boxes[i];
      box.setAttribute("class", i === mover ? "f-accent" : "f-cell");
      box.setAttribute("fill-opacity", i === mover ? 0.25 : 1);
      box.setAttribute("stroke", i === last ? "var(--accent)" : i === taken ? "var(--bad)" : "var(--line)");
      box.setAttribute("stroke-width", i === last || i === taken ? 3.5 : 1.5);
    }
    const ours = stint.moves.slice(0, k).filter(([w]) => w === 1).length;
    stintStats.set(0, String(q[6]));
    stintStats.set(1, String(q[13]));
    stintStats.set(2, String(ours));
    stintStats.set(3, k === states.length - 1 ? `${stint.code} = ${show(String.fromCharCode(stint.code))}` : "…");
  }
  const p = player({ count: 1, render: (k) => states.length && render(k), interval: 700, label: (k) => (states.length ? describe(k) : "") });

  function pick(list, i) {
    stint = list[i];
    states = [{ q: stint.start, last: -1, taken: -1, mover: -1, event: "" }];
    for (const [who, sector] of stint.moves) {
      const prev = states[states.length - 1].q;
      if (sector < 0) states.push({ q: prev, last: -1, taken: -1, mover: -1, event: "skip" });
      else states.push({ ...deploy(prev, who, sector), mover: who * 7 + sector });
    }
    [...letters.children].forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
    const total = (stint.lead + 48) * 5 + 11 * stint.deploys;
    const ch = show(String.fromCharCode(stint.code));
    status.textContent = CG.t(
      `Best line: lead ${stint.lead} with ${stint.deploys} deploys. (${stint.lead} + 48) × 5 + 11 × ${stint.deploys} = ${total}, and ${total} mod 128 = ${stint.code}, the character “${ch}”.`,
      `A legjobb játék: ${stint.lead} előny ${stint.deploys} bevetéssel. (${stint.lead} + 48) × 5 + 11 × ${stint.deploys} = ${total}, ennek 128-as maradéka ${stint.code}, a „${ch}” karakter.`,
    );
    p.reset(states.length);
  }

  function useSet(name) {
    const list = d[name];
    letters.textContent = "";
    list.forEach((st, i) => letters.append(button(show(String.fromCharCode(st.code)), { class: "vis-btn vis-mono", "aria-pressed": "false", "aria-label": CG.t(`Stint ${i + 1}`, `${i + 1}. szakasz`), onclick: () => pick(list, i) })));
    pick(list, 0);
  }

  root.append(
    segmented(
      [
        { value: "example", label: CG.t("The example: “Coder Games”", "A példa: „Coder Games”") },
        { value: "input", label: CG.t(`The input: first ${d.input.length} stints`, `A bemenet: az első ${d.input.length} szakasz`) },
      ],
      useSet,
      "example",
      CG.t("Which stints", "Mely szakaszok"),
    ),
    letters,
    stintStats,
    h("div", { class: "vis-frame" }, svg),
    p.el,
    status,
  );
  useSet("example");
});
