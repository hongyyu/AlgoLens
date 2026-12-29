/* For visualizers of graphs, with board.js: a block for every node, and where to put them so that the lines between them are easy to follow.
   links are pairs of nodes [a, b], from 0 to n - 1. With directed, a line goes from a to b, and most of them lead from left to right. */
const ACROSS = 1.75;                                  // how many columns lie between two nodes that stand side by side

/* the place of every node: [column, row], in a grid of so many columns and rows. It tries out many of them, and keeps the one with the fewest
   lines that cross or run under another node, and the shortest ones. The same graph always gets the same places. forward are the links that should lead
   from left to right, which are all of a directed graph if nothing else is said */
const seatsOf = new Map;
function seatGraph(n, links, { directed = false, forward, rows = n < 3 ? 1 : n < 6 && links.length < 2 * n - 2 ? 2 : n < 13 ? 3 : 4, cols = Math.max(2, Math.ceil(n / rows) + (n > 3 ? directed || forward ? 2 : 1 : 0)) } = {}) {
  const key = JSON.stringify([n, links, directed, forward, rows, cols]);
  if (seatsOf.has(key)) return seatsOf.get(key);
  const lines = [...new Map(links.filter(([a, b]) => a !== b).map(([a, b]) => [`${Math.min(a, b)} ${Math.max(a, b)}`, [a, b]])).values()], group = Array.from({ length: n }, (_, i) => i);
  for (let k = 0; k < n; k++) for (const [a, b] of lines) group[a] = group[b] = Math.min(group[a], group[b]);
  // what turns a circle of arrows round does not have to lead to the right
  const state = Array(n).fill(0), back = new Set, visit = a => { state[a] = 1; for (const [x, y] of links) if (x === a && x !== y) { if (state[y] === 1) back.add(`${x} ${y}`); else if (!state[y]) visit(y); } state[a] = 2; };
  if (directed && !forward) for (const first of [true, false]) for (let a = 0; a < n; a++) if (!state[a] && !(first && links.some(([, b]) => b === a))) visit(a);
  forward ||= directed ? links.filter(([a, b]) => a !== b && !back.has(`${a} ${b}`)) : [];
  const spot = s => [s % cols + (Math.floor(s / cols) % 2 ? .5 : 0), Math.floor(s / cols)], spots = Array.from({ length: cols * rows }, (_, s) => spot(s)), turn = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const near = (p, a, b) => { const [x, y] = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y))); return Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y); };
  // stops as soon as it is clear that this is no better than limit
  const cost = (at, limit = Infinity) => {
    const p = at.map(s => spots[s]);
    let sum = p.reduce((all, [x, y]) => all + .04 * (Math.abs(x - (cols - 1) / 2) + Math.abs(y - (rows - 1) / 2)), 0);
    for (const [a, b] of forward) sum += 5 * Math.max(0, .5 - (p[b][0] - p[a][0]));
    for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) if (group[a] !== group[b]) sum += .5 / ((p[a][0] - p[b][0]) ** 2 + (p[a][1] - p[b][1]) ** 2);
    for (const [a, b] of lines) sum += .5 * Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]) ** 1.5;
    for (let i = 0; i < lines.length && sum < limit; i++) {
      const [a, b] = lines[i];
      for (let c = 0; c < n; c++) if (c !== a && c !== b) { const far = near(p[c], p[a], p[b]); if (far < .45) sum += 14 - 20 * far; }
      for (let j = 0; j < i; j++) { const [c, d] = lines[j]; if (c !== a && c !== b && d !== a && d !== b && turn(p[a], p[b], p[c]) * turn(p[a], p[b], p[d]) < 0 && turn(p[c], p[d], p[a]) * turn(p[c], p[d], p[b]) < 0) sum += 2.5; }
    }
    return sum;
  };
  let seed = 7, best = null, least = Infinity;
  const random = () => (seed = Math.imul(seed, 48271) >>> 0) / 2 ** 32;
  for (let round = 0; round < 14; round++) {
    const free = spots.map((_, s) => s);
    let at = Array.from({ length: n }, (_, i) => round ? free.splice(Math.floor(random() * free.length), 1)[0] : i), now = cost(at);
    for (let better = true; better;) {
      better = false;
      for (let a = 0; a < n; a++) for (let s = 0; s < spots.length; s++) {
        if (s === at[a]) continue;
        const other = at.indexOf(s), next = [...at];
        if (other >= 0) next[other] = at[a];
        next[a] = s;
        const c = cost(next, now);
        if (c < now - 1e-9) { at = next; now = c; better = true; }
      }
    }
    if (now < least - 1e-9) { least = now; best = at; }
  }
  const p = best.map(s => spots[s]), [left, top] = [0, 1].map(k => Math.min(...p.map(q => q[k]))), seats = p.map(([x, y]) => [x - left, y - top]);
  seatsOf.set(key, seats);
  return seats;
}

/* a graph on a sheet. names are what its blocks say, and wide is how many columns the sheet has at least, in which the graph stands in the middle.
   With seats from another graph it looks just like that one, and hidden says that its nodes are not there yet */
function makeGraph(tape, sheet, names, links, { directed = false, hidden = false, wide = 0, col = 0, seats = seatGraph(names.length, links, { directed }), high = .5 } = {}) {
  const across = (Math.max(...seats.map(([x]) => x)) * ACROSS) + 1, rows = Math.max(...seats.map(([, y]) => y)) + 1, shift = col + Math.max(0, wide - across) / 2;
  const ids = names.map((name, i) => tape.add(name, { sheet, col: shift + seats[i][0] * ACROSS, row: seats[i][1], gone: hidden }, high));
  return {
    ids, seats, links, room: { cols: Math.max(across, wide) + col, rows, pitch: 1.5 },
    paint(lane) { for (const id of ids) tape.at[id].lane = lane; },
    // the lines between the nodes that are there. lane(a, b, i) can say that one has a colour, or that it is not there with null
    lines: (lane = () => IN) => links.flatMap(([a, b], i) => { const c = lane(a, b, i); return c === null || a === b || [a, b].some(k => tape.at[ids[k]].gone) ? [] : [directed ? [ids[a], ids[b], c, true] : c === IN ? [ids[a], ids[b]] : [ids[a], ids[b], c]]; })
  };
}

// a number for every node of a graph, in a row with the names of the nodes along the front. Each of them comes out of its node
function makeRow(tape, sheet, { ids: nodes, room }, names, values) {
  const cols = Math.max(room.cols, names.length), shift = (cols - names.length) / 2, ids = nodes.map((node, i) => { const id = tape.copy(node, values[i]); Object.assign(tape.at[id], { sheet, row: 0, col: shift + i, h: .5 }); return id; });
  return { ids, sheet: { cols, print: names.map((name, i) => [shift + i, name]) }, set(i, value) { tape.at[ids[i]].text = value; }, paint(lane) { for (const id of ids) tape.at[id].lane = lane; } };
}

// the nodes beside each node, in the order of the links. A directed link only leads from its first node to its second
const besideOf = (n, links, directed = false) => { const beside = Array.from({ length: n }, () => []); for (const [a, b] of links) { beside[a].push(b); if (!directed) beside[b].push(a); } return beside; };
// a graph for the buttons that fill the box: about so many links between n nodes, none of them twice. joined says that all nodes hang together, and
// directed ones only lead from a node to one with a larger place in order, so that they never go round in a circle
function anyLinks(pick, n, many, { joined = false, order = null } = {}) {
  const links = new Map, put = (a, b) => { if (a !== b) links.set(`${Math.min(a, b)} ${Math.max(a, b)}`, order && order[a] > order[b] ? [b, a] : [a, b]); };
  if (joined) for (let b = 1; b < n; b++) put(pick(0, b - 1), b);
  for (let i = 0; i < 40 && links.size < Math.min(many, n * (n - 1) / 2); i++) put(pick(0, n - 1), pick(0, n - 1));
  return [...links.values()];
}
// for settle(): the links that fit n nodes, with none of them twice and none from a node to itself, or why they do not fit
function fitLinks(links, n, directed = false) {
  const high = Math.max(-1, ...links.flat()), seen = new Set, name = (a, b) => directed || a < b ? `${a} ${b}` : `${b} ${a}`;
  if (high >= n) return { why: `There is no node ${high}. With ${count(n, 'node')}, ${n === 1 ? 'that is node 0' : `they go from 0 to ${n - 1}`}.` };
  return { links: links.filter(([a, b]) => a !== b && !seen.has(name(a, b)) && seen.add(name(a, b))) };
}
