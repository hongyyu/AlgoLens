/* Where things stand in 3D: x is list order, and every nested call is a sheet one step lower and one row further forward.
   ../shared/scene.js draws it. */
const ROW = 3.2, BACK = .8, FRONT = 2.4;
const layout = {
  sheets: run => run.calls.filter(c => c.level !== null).map(c => ({
    id: c.id, level: c.level, tone: c.drop, x: c.lo, y: -c.drop * DROP, z: c.level * ROW, w: c.n, d: ROW, high: c.level ? .4 : 1.7,
    start: c.start, end: c.end, hold: run.kind === 'bottom' ? 0 : .4, zoneStart: c.zoneStart,
    zones: c.zones.map(([lane, lo, n, row]) => [lane, lo - c.lo, lo - c.lo + n, row ? ROW / 2 : 0, row ? ROW : ROW / 2])
  })),
  blocks(run) {                                       // a taller block is a larger number
    const lo = Math.min(...run.values), hi = Math.max(...run.values);
    return run.values.map(v => ({ w: BLOCK.wide, d: BLOCK.wide, h: hi === lo ? (BLOCK.low + BLOCK.high) / 2 : BLOCK.low + (BLOCK.high - BLOCK.low) * (v - lo) / (hi - lo), marks: [v] }));
  },
  place(run, s, id) {
    const [level, drop, row, slot, lane] = s.at[id];
    return { x: slot + .5, y: -drop * DROP, z: level * ROW + (row ? FRONT : BACK), lane };
  },
  focus(run, i) {                                     // the running call, or the nodes it has just handed back
    const s = run.steps[i], c = run.calls[s.call], back = i === c.end - 1 && c.parent && c.parent.level !== null;
    if (back) return { on: c.id, blocks: s.at.flatMap(([level, , , slot], id) => level === c.parent.level && slot >= c.lo && slot < c.lo + c.n ? id : []) };
    return { on: c.id, sheets: c.level !== null ? [c.id] : run.calls.filter(k => k.level === s.level).map(k => k.id) };
  }
};
