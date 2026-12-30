/* For visualizers whose blocks stand in cells: arrays, stacks, heaps, tables. It has the tape an engine records its steps on,
   and the layout that says where those cells are in 3D, so a page that uses it needs no layout.js.
   An engine's run is { kind, steps, calls, blocks, board }, and board is
     sheets   [{ name, cols, rows, pitch, start, index }], back to front, each one step lower than the one behind it. pitch is how deep
              a row is, start the step the sheet fills in, index prints 0, 1, 2 along its front, and print has words that stand in
              cells of it, [[col, text, row, room]], or along its front if there is no row. room is how many cells wide a word can be.
              One that is beside stands on the right of the one before it and just as high
     fence    how high the clear pane across all sheets is, on pages that have one, or a list of how high it is on each, 0 being none
     close    how many columns wide the view is when it follows the blocks of a step. It only does so if the whole scene is much smaller, so
              with more of them it is shown as a whole for longer
   In a step, at[id] is where a block is: { sheet, col, row, level, lane, gone, text, w, h }, level being how high it stands in a pile, text a
   new number on it, and w and h how wide and how tall it is now, if that changes. The rest is up to the step:
     trays    { sheet: [[lane, from, to, row, last]] }, tinted places from one column up to another, in one row, in all from row to last,
              or in every row if there is no row
     tags     { name, side, lane } with the id of a block or a cell [sheet, col, row]
     line     the column the pane stands before
     edges    [[id, id]], lines between blocks on the sheet, as in a tree. With [id, id, lane, true] one has a colour, and a head on its way to
              the second block
     ids, on  the blocks to follow when the scene is too small to read, and the sheet with the outline
     stale    nodes of a linked list whose next pointer is left over from before */
const w = (lane, word) => `<b class="${LANE[lane]}">${word}</b>`;
const count = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`;
// how tall the block of a number is, so that the largest of these is the tallest
const tallness = values => { const least = Math.min(...values), most = Math.max(...values); return v => most === least ? .7 : .45 + .75 * (v - least) / (most - least); };
// where a bar stands that is so many columns wide, with a small gap to the one that comes after it, and the shape of a block that is never
// narrower than that
const span = (from, width, gap = Math.min(.06, width / 4)) => ({ col: from + width / 2 - .5, w: width - gap });
const barShape = (width, long = 1) => { const { w } = span(0, width), least = w / 2 - .005; return { w, corner: Math.min(.14, least), edge: Math.min(.09, least), ...long > 1 ? { long } : {} }; };
const javaLines = text => text.split('\n').map(line => { const [text, key] = line.split('§'); return { text, key }; });     // §name marks a line that steps can point at

function makeTape(record = true) {
  const at = [], blocks = [], steps = [], calls = [], vars = {}, linked = [];
  const join = (step, place) => { step.at.push({ ...place, gone: true }); step.next?.push(-1); };       // a block that joins later was there all along, but unseen
  let now = 0;
  const tape = {
    at, blocks, steps, calls, vars,
    get now() { return now; },
    // more can have w, corner and edge, from barShape(), and long, how many times wider than a number the text on it can be
    add(mark, place, h = .5, more = {}) {
      for (const s of steps) if (s.at.length === at.length) join(s, { sheet: 0, col: 0, row: 0, lane: IN, ...place });
      at.push({ sheet: 0, col: 0, row: 0, lane: IN, gone: false, ...place });
      return blocks.push({ marks: [mark], h, ...more }) - 1;
    },
    // a second block for a value that is written somewhere else: until now it was hidden inside the one it is copied from
    copy(from, mark = blocks[from].marks[0]) {
      const { marks, h, ...more } = blocks[from];
      for (const s of steps) join(s, s.at[from]);
      return tape.add(mark, at[from], h, more);
    },
    // from now on every step has the next pointers of these nodes, { id, next }, id being their block
    track(nodes) { for (const node of nodes) linked[node.id] = node; },
    // the line that runs, and then those that led there. In a recursion that can be the same one
    snap(lines, say, { stale = [], ...more } = {}) {
      if (record) {
        steps.push({ lines: [...new Set(lines)], say, depth: 1, on: 0, tags: [], trays: {}, edges: [], line: null, bad: false, ...more, ids: more.ids ? [...more.ids] : null, i: now, vars: { ...vars }, at: at.map(place => ({ ...place })) });       // ids can be a list that the engine goes on changing
        if (linked.length) Object.assign(steps.at(-1), { next: at.map((place, id) => !place.gone && linked[id]?.next ? linked[id].next.id : -1), stale: stale.map(node => node.id) });
      }
      now++;
    },
    // a bar of the timeline, from the next step until close()
    open(lane, depth) { const call = { start: now, end: now, depth, lane }; calls.push(call); return call; },
    close(call) { call.end = now; }
  };
  return tape;
}

// a pile of blocks, such as a stack: the last of ids is on top
function makePile(tape, sheet, col = 0, row = 0) {
  const ids = [], seat = () => ids.forEach((id, level) => Object.assign(tape.at[id], { sheet, col, row, level }));
  return {
    ids, get top() { return ids.at(-1); }, pop: () => ids.pop(),
    push(id, level = ids.length) { ids.splice(level, 0, id); seat(); return id; },             // with a level, it goes in between
    take(id) { ids.splice(ids.indexOf(id), 1); seat(); return id; }                            // out of the middle, and what stood on it comes down
  };
}

/* a queue: what joins stands at its end, and when the first one leaves, the others move up. Everything in it is a copy of a block, from which it
   comes, and it goes back there when it leaves. high is how tall the copies are, front those of the rows in front, and most how long the queue has been,
   for the size of its sheet. A long one goes on in the next row after so many */
function makeQueue(tape, sheet, { row = 0, col = 0, high = .5, front = high, across = Infinity } = {}) {
  const { at } = tape, items = [], seat = () => items.forEach(({ ids }, i) => ids.forEach((id, k) => Object.assign(at[id], { sheet, col: col + (across < Infinity ? i % across : i), row: row + k + Math.floor(i / across), level: 0 })));
  const queue = {
    items, most: 0, get size() { return items.length; }, get ids() { return items.flatMap(({ ids }) => ids); },
    // item is whatever the engine wants to know about it, and mark another text than that of the block. more has other numbers that belong to it, for
    // the rows in front
    push(from, item, { mark, lane = IN, more = [] } = {}) {
      const ids = [mark, ...more].map((text, k) => { const id = tape.copy(from, text); Object.assign(at[id], { gone: false, lane, h: k ? front : high, ...text === undefined ? {} : { text } }); return id; });
      items.push({ id: ids[0], ids, from, item });
      seat();
      queue.most = Math.max(queue.most, items.length);
      return ids[0];
    },
    // takes the first one out
    shift() { const { ids, from, item } = items.shift(), { sheet, col, row, level = 0, h } = at[from]; for (const id of ids) Object.assign(at[id], { gone: true, sheet, col, row, level, h }); seat(); return item; },
    // puts them in this order, for a priority queue that shows who comes next
    sort(before) { items.sort((a, b) => before(a.item, b.item)); seat(); }
  };
  return queue;
}

/* a hash map: the keys stand side by side in a row, and each has its value in the row in front of it. With no values it is a set.
   New keys go to the end, and when one leaves, those behind it move up. The sheet needs a column more, for the names of the rows */
function makeMap(tape, sheet, { row = 0, col = 1 } = {}) {
  const cells = new Map, seat = () => [...cells.values()].forEach(({ ids }, i) => ids.forEach((id, k) => Object.assign(tape.at[id], { sheet, col: col + i, row: row + k, level: 0 })));
  return {
    seat, keys: () => [...cells.keys()], has: key => cells.has(key), get: key => cells.get(key)?.value, ids: key => cells.get(key)?.ids || [], get size() { return cells.size; },
    get all() { return [...cells.values()].flatMap(({ ids }) => ids); },
    // the key can be a copy of a block, which it comes from
    put(key, value, from) {
      const old = cells.get(key);
      if (old) { old.value = value; if (old.ids[1] !== undefined) tape.at[old.ids[1]].text = value; return old.ids; }
      const place = { sheet, col: col + cells.size, row }, ids = [from === undefined ? tape.add(key, place) : tape.copy(from, key), ...value === undefined ? [] : [tape.add(value, { ...place, row: row + 1 })]];
      Object.assign(tape.at[ids[0]], { gone: false, text: undefined });
      cells.set(key, { value, ids });
      seat();
      return ids;
    },
    remove(key) { const { ids } = cells.get(key); ids.forEach(id => { tape.at[id].gone = true; }); cells.delete(key); seat(); return ids; },
    // as Java writes it: {2=0, 7=1}, or [2, 7]
    text: () => { const all = [...cells], set = all.every(([, { value }]) => value === undefined); return set ? `[${all.map(([key]) => key).join(', ')}]` : `{${all.map(([key, { value }]) => `${key}=${value}`).join(', ')}}`; }
  };
}

// numbers with a name, each in a cell of a sheet of its own with the name before it. An empty name leaves a gap, and wide is how many columns a
// cell has, for long numbers
function makeCells(tape, sheet, names, { wide = 1, show = String } = {}) {
  const { at } = tape, ids = {}, seat = name => names.indexOf(name) * wide + (wide - 1) / 2, shape = wide > 1 ? { w: wide - .26, long: (wide - .26) / .6 } : {};
  for (const name of names) if (name) ids[name] = tape.add('', { sheet, col: seat(name), gone: true }, .5, shape);
  return {
    ids, sheet: { cols: names.length * wide, print: names.flatMap(name => name ? [[seat(name), name, undefined, Math.min(wide, 1.6)]] : []) },
    set(name, value, lane = IN) { Object.assign(at[ids[name]], { text: typeof value === 'number' ? show(value) : value, lane, col: seat(name), gone: false }); },
    hide(...gone) { for (const name of gone) at[ids[name]].gone = true; }
  };
}

// groups of size numbers each, such as threes with the right sum. They stand side by side with a gap between them, and most is how many there
// will be, so that the sheet can be as large as it has to be
function makeGroups(tape, sheet, size, most) {
  const across = Math.max(1, Math.min(most, size > 3 ? 2 : 3)), groups = [];
  return {
    groups, sheet: { cols: across * (size + .5) - .5, rows: Math.max(1, Math.ceil(most / across)) },
    // the numbers are copies of these blocks
    add(from, lane) {
      const k = groups.length, ids = from.map((id, i) => { const copy = tape.copy(id); Object.assign(tape.at[copy], { sheet, col: (k % across) * (size + .5) + i, row: Math.floor(k / across), gone: false, lane }); return copy; });
      groups.push(ids);
      return ids;
    }
  };
}

// lists side by side in one row, with a gap between them. sizes says how long each of them will be
function makeLists(tape, sheet, sizes, gap = .6) {
  const starts = sizes.map((_, k) => sizes.slice(0, k).reduce((sum, size) => sum + size, 0) + k * gap), ids = sizes.map(() => []);
  return {
    ids, sheet: { cols: sizes.reduce((sum, size) => sum + size, 0) + Math.max(0, sizes.length - 1) * gap },
    get made() { return ids.filter(list => list.length).length; }, get size() { return ids.flat().length; },
    // a copy of a block goes to place i of list k
    put(k, i, from, lane = IN, mark) {
      const id = tape.copy(from, mark);
      Object.assign(tape.at[id], { sheet, row: 0, col: starts[k] + i, level: 0, lane, gone: false, ...mark === undefined ? {} : { text: mark } });
      return ids[k][i] = id;
    },
    text: () => `[${ids.filter(list => list.length).map(list => `[${list.filter(id => id !== undefined).map(id => tape.at[id].text ?? tape.blocks[id].marks[0]).join(', ')}]`).join(', ')}]`
  };
}

/* the order in which a java.util.HashMap goes through its keys, whole numbers or texts, after a call with each of these. The hash of a key
   gives it a place in a table, which gets twice as large when it is three quarters full, or when too many keys share a place. put() puts a
   new key behind those that share its place. merge() and computeIfAbsent() put it before them, and let the table grow at the next call */
function hashOrder(calls, put = false) {
  const hash = key => { let h = 0; if (typeof key === 'number') h = key | 0; else for (const c of key) h = Math.imul(31, h) + c.charCodeAt(0) | 0; return h ^ h >>> 16; };
  let table = Array.from({ length: 16 }, () => []), n = 0;
  const bin = key => table[hash(key) & table.length - 1], full = () => n > table.length * .75;
  const grow = () => { const keys = table.flat(); table = Array.from({ length: table.length * 2 }, () => []); keys.forEach(key => bin(key).push(key)); };
  for (const key of calls) {
    if (!put && full()) grow();
    const shared = bin(key), had = shared.length;
    if (shared.includes(key)) continue;
    if (put) shared.push(key); else shared.unshift(key);
    n++;
    if (had > (put ? 7 : 6)) grow();
    if (put && full()) grow();
  }
  return table.flat();
}

const CELL = { side: .4, back: .3, front: .3, index: .5, pitch: 1.1, level: .51, apart: .7 };
function plan(run) {                                  // where every sheet is, worked out once for a run
  if (run.plan) return run.plan;
  const tall = Math.max(.5, ...run.blocks.map(b => b.h), ...run.steps.flatMap(s => s.at.map(place => place.h || 0)));
  let z = 0, next = 0, last;
  return run.plan = run.board.sheets.map((sheet, id) => {
    const { cols, rows = 1, pitch = CELL.pitch, index, print = [], beside } = sheet, x0 = beside ? last.x0 + last.w + CELL.apart : 0, down = beside ? last.down : last ? last.down + 1 : 0, y = -down * DROP, at = beside ? last.z : next, foot = index || print.some(([, , row]) => row === undefined);
    const levels = Math.max(0, ...run.steps.flatMap(s => s.at.map(place => place.sheet === id && !place.gone && place.level || 0))) + 1;       // its highest pile
    const d = CELL.back + rows * pitch + (foot ? CELL.index : CELL.front), front = at + CELL.back + rows * pitch + .16;
    z = Math.max(z, at + d);
    if (!run.board.sheets[id + 1]?.beside) next = z;
    return last = { ...sheet, rows, high: tall + (levels - 1) * CELL.level, foot, front, print, x0, down, y, z: at, d, w: cols + CELL.side * 2, x: col => x0 + CELL.side + col + .5, row: row => at + CELL.back + pitch * (row + .5), deep: pitch };
  });
}
const cellAt = (run, [sheet, col, row = 0], side) => {
  const s = plan(run)[sheet];
  return side === 'up' ? [s.x(col), s.y + .5, s.row(row)] : [s.x(col), s.y, s.foot ? s.z + s.d - .06 : s.row(row) + .42];
};

const layout = {
  turn: [.14, .26], close: 17,
  sheets: run => plan(run).map(({ x0, y, z, w, d, start = 0, trays = 6, high }, id) => ({
    id, level: id, tone: id, x: x0, y, z, w, d, high: high + (run.steps[0]?.next ? .8 : .4), start, end: run.steps.length, hold: .4, zoneStart: 0, trays
  })),
  blocks: run => run.blocks.map(({ marks, h, ...more }) => ({ w: BLOCK.wide, d: BLOCK.wide, h, marks, ...more })),
  place(run, s, id) {
    const { sheet, col, row, level = 0, lane, gone, text, w, h } = s.at[id], on = plan(run)[sheet];
    return { x: on.x(col), y: on.y + level * CELL.level, z: on.row(row), up: level > 0, lane, pale: lane > IN && lane < DONE, gone, marks: [text ?? run.blocks[id].marks[0]], ...w && { w }, ...h && { h } };
  },
  trays: (run, s) => Object.fromEntries(Object.entries(s.trays).map(([id, trays]) => {
    const on = plan(run)[id], edge = z => z - on.z;
    // one with no width is turned inside out, so nothing of it shows until it opens
    return [id, trays.map(([lane, from, to, row, last = row]) => [lane, CELL.side + from + (from === to ? .2 : 0), CELL.side + to - (from === to ? .2 : 0), row === undefined ? edge(on.row(0)) - on.deep / 2 : edge(on.row(row)) - on.deep / 2, edge(on.row(last ?? on.rows - 1)) + on.deep / 2])];
  })),
  line: (run, s) => s.line === null ? null : CELL.side + s.line,
  fence: run => plan(run).flatMap(({ y, z, d }, id) => { const { fence = 0 } = run.board, high = fence[id] ?? fence; return high ? [[y + .02, y + high, z + .14, z + d - .14]] : []; }),
  ruler(run) {
    const sheets = plan(run), on = sheets.find(s => s.index), places = on ? Array.from({ length: on.cols }, (_, v) => ({ x: on.x(v), v })) : [];
    const words = sheets.flatMap(s => s.print.map(([col, v, row, room]) => ({ x: s.x(col), v, room, at: [s.y, row !== undefined ? s.row(row) : s.front - (typeof v === 'string' ? .06 : 0)] })));
    return { ticks: [...places, ...words], lines: [], at: on && [on.y, on.front] };
  },
  tags: (run, s) => [
    ...s.tags.map(({ cell, ...tag }) => {
      const id = cell && tag.side === 'up' ? s.at.findIndex(({ sheet, col, row, gone }) => !gone && sheet === cell[0] && col === cell[1] && row === (cell[2] || 0)) : -1;      // over the block that stands there
      return id >= 0 ? { tier: 0, ...tag, id } : cell ? { tier: 0, ...tag, at: cellAt(run, cell, tag.side) } : { tier: 0, ...tag };
    }),
    ...plan(run).flatMap(({ name, start = 0, x0, y, z, d, beside }, id) => { const under = id > 0 && !beside; return name && s.i >= start ? { name, at: [x0 + CELL.side, y, under ? z + d - .1 : z + .1], side: under ? 'down' : 'up', left: under, lane: IN, tier: 2 } : []; })
  ],
  edges: (run, s) => s.edges,
  focus: (run, i) => { const { on, ids } = run.steps[i]; return ids?.length ? { on, blocks: ids } : { on, sheets: plan(run).flatMap(({ start = 0 }, id) => i >= start ? id : []) }; }
};
