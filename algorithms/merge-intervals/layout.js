/* Where things stand in 3D: x is the number line, and every interval has a row of its own on the sheet at the back.
   The answer is the sheet in front, one step lower. ../shared/scene.js draws it. */
const LONG = 13, SIDE = .5, LEAST = .36;                        // the longest number line, the margin at its ends, and the shortest stretch that still shows
const BACK = .35, RULE = .74, FRONT = 1.5;                      // the margins behind and in front of the rows, and the depth of the front sheet
const BAR = { d: .56, h: .5, corner: .15 };

/* The number line is to scale. Only when that would make a gap or a bar too small to see are those stretches widened,
   because whether two intervals touch is the whole point. */
function numberLine(list) {
  const ends = [...new Set(list.flat())].sort((a, b) => a - b), gaps = ends.slice(1).map((e, i) => e - ends[i]), lo = ends[0], hi = ends[ends.length - 1];
  const least = hi > 99 ? clamp(LONG * .8 / gaps.length, LEAST, .85) : LEAST;      // long numbers get room for themselves
  const long = clamp((hi - lo) * 1.5, Math.max(4.5, gaps.length * least), LONG), small = gaps.map(() => false);
  let unit = 0;
  for (let again = gaps.length > 0; again;) {
    again = false;
    unit = (long - small.filter(Boolean).length * least) / gaps.reduce((t, g, i) => t + (small[i] ? 0 : g), 0);
    gaps.forEach((g, i) => { if (!small[i] && g * unit < least - 1e-9) small[i] = again = true; });
  }
  const at = [gaps.length ? SIDE : SIDE + long / 2];
  gaps.forEach((g, i) => at.push(at[i] + (small[i] ? least : g * unit)));
  const x = v => at[ends.indexOf(v)], ticks = [];
  const room = SIDE * .9 + .2 * String(hi).length;              // what a printed number needs
  if (small.includes(true) || !gaps.length) ends.forEach((v, i) => { const clear = !ticks.some(k => k.v !== undefined && at[i] - k.x < room); ticks.push({ x: at[i], v: clear ? v : undefined }); });
  else {
    const by = [1, 2, 5].flatMap(k => [0, 1, 2, 3, 4].map(p => k * 10 ** p)).sort((a, b) => a - b).find(k => k * unit >= room);
    for (let v = Math.ceil(lo / by) * by; v <= hi; v += by) ticks.push({ x: SIDE + (v - lo) * unit, v });
  }
  const pitch = .8 - .03 * Math.max(0, list.length - 8);        // many rows stand a little closer
  return { w: long + SIDE * 2, d: BACK + list.length * pitch + RULE, x, ticks, row: i => BACK + pitch * (i + .5) };
}
const lineOf = run => run.line ||= numberLine(run.list);

const layout = {
  turn: [.14, .24], close: 22,                                  // seen more from the front than a sort, and further away, so places on the line are easy to compare
  sheets(run) {
    const { w, d } = lineOf(run), end = run.steps.length, any = { x: 0, w, tone: 0, end, hold: .4, zoneStart: 0 };
    return [{ ...any, id: 0, level: 0, y: 0, z: 0, d, high: .9, start: 0, trays: 12 }, { ...any, id: 1, level: 1, tone: 1, y: -DROP, z: d, d: FRONT, high: .4, start: run.opens, trays: 24 }];
  },
  blocks(run) {
    const { x } = lineOf(run);
    return run.list.map(([s, e]) => ({ ...BAR, w: Math.max(LEAST - .04, x(e) - x(s) - .06), marks: [s, e] }));
  },
  place(run, s, id) {
    const { x, d, row } = lineOf(run), [where, i, lane, , end] = s.at[id], start = run.list[id][0];
    return { x: (x(start) + x(end)) / 2, y: where ? -DROP : 0, z: where ? d + FRONT / 2 : row(i), lane, pale: lane === LAST, w: Math.max(LEAST - .04, x(end) - x(start) - .06), marks: [start, end], gone: where === 2 };
  },
  // the place an interval came from stays marked; on the front sheet, blue is what the blocks cover and pink is what a mistake lost
  trays(run, s) {
    const { x, row } = lineOf(run), box = (lane, a, b, z, deep, more) => [lane, x(a) - more, x(b) + more, z - deep, z + deep];
    const home = run.list.map(([a, b], id) => box(s.at[id][3], a, b, row(s.at[id][1]), BAR.d / 2 + .12, .12)), z = FRONT / 2, deep = BAR.d / 2 + .16;
    return { 0: home, 1: [...(s.merged || []).map(([a, b]) => box(LAST, a, b, z, deep, .1)), ...s.holes.map(([a, b]) => a === b ? box(LOST, a, b, z, .64, .15) : box(LOST, a, b, z, deep, .04))] };
  },
  line: (run, s) => s.line === null ? null : lineOf(run).x(s.line),
  fence(run) { const { d } = lineOf(run); return [[0, .74, .14, d - .14], [-DROP, .02, d + .14, d + FRONT - .14]]; },
  ruler(run) { const { d, ticks } = lineOf(run); return { ticks, lines: [[0, .16, d - RULE + .06], [-DROP, d + .16, d + FRONT - .16]], at: [0, d - RULE / 2 - .04] }; },
  tags(run, s) {
    const { d } = lineOf(run), sheet = (name, at, side) => ({ name, at, side, lane: IN, tier: 2 });
    return [...s.tags, sheet('intervals', [.4, 0, .1], 'up'), ...(s.merged ? [sheet('merged', [.4, -DROP, d + FRONT - .1], 'down')] : [])];
  },
  focus: (run, i) => { const s = run.steps[i]; return s.ids ? { on: s.on, blocks: s.ids } : { on: s.on, sheets: s.merged ? [0, 1] : [0] }; }
};
