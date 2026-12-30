/* For visualizers of binary trees, with board.js: real nodes that an engine can work on the way Java does, and where they stand.
   A node is { id, val, left, right, up, deep }, id being its block, up the node above it and deep how many are above it. A tree is typed the way
   LeetCode writes it: level by level, with null where a child is missing. What would hang below a missing one is not in the list. */
function treeOf(list) {
  const nodes = [], make = (val, up) => { const node = { val, left: null, right: null, up, deep: up ? up.deep + 1 : 0 }; nodes.push(node); return node; };
  if (list.length) make(list[0], null);
  for (let i = 1, k = 0; i < list.length; i++) {
    const up = nodes[k >> 1], side = k++ % 2 ? 'right' : 'left';
    if (list[i] !== null) up[side] = make(list[i], up);
  }
  return nodes;                                       // level by level, so the first one is the root
}
function treeList(root) {
  const list = [], queue = [root];
  for (const node of queue) { list.push(node ? node.val : null); if (node) queue.push(node.left, node.right); }
  while (list.length && list.at(-1) === null) list.pop();
  return list;
}

// how many nodes are on the longest way down from a node, and which ones. If both sides are equally high, it goes to the left
const heightOf = node => node ? 1 + Math.max(heightOf(node.left), heightOf(node.right)) : 0;
const wayDown = node => node ? [node, ...wayDown(heightOf(node.left) >= heightOf(node.right) ? node.left : node.right)] : [];

// a node with all that is below it, itself first and its left side before the right one, and a node with all that is above it
const everyNode = node => node ? [node, ...everyNode(node.left), ...everyNode(node.right)] : [], wayUp = node => node ? [node, ...wayUp(node.up)] : [];

// the nodes in order: all on the left of a node, then the node, then all on its right. In a binary search tree, these are its numbers from the smallest
// to the largest
const inOrder = node => node ? [...inOrder(node.left), node, ...inOrder(node.right)] : [];

/* Where the nodes stand: a parent in the middle above its two children, an only child half a column further to its side, and no two nodes of a
   level closer than one column. As narrow as that allows. */
function seatTree(root) {
  const shape = node => {
    const parts = [node.left, node.right].map(child => child && shape(child)), [a, b] = parts, seats = new Map([[node, 0]]), ends = [[0, 0]];
    const apart = a && b ? Math.max(1, ...a.ends.slice(0, b.ends.length).map(([, right], k) => right - b.ends[k][0] + 1)) : 1;
    parts.forEach((part, side) => {
      if (!part) return;
      const move = (side - .5) * apart;
      part.seats.forEach((x, child) => seats.set(child, x + move));
      part.ends.forEach(([left, right], k) => { const [l, r] = ends[k + 1] || [Infinity, -Infinity]; ends[k + 1] = [Math.min(l, left + move), Math.max(r, right + move)]; });
    });
    return { seats, ends };                           // ends has the first and the last place of every level
  };
  const { seats, ends } = shape(root), least = Math.min(...ends.map(([left]) => left));
  return { cols: Math.max(...ends.map(([, right]) => right)) - least + 1, rows: ends.length, seat: node => ({ col: seats.get(node) - least, row: node.deep }) };
}

/* Where they stand if a left child is one column further to the left than its parent, and a right one further to the right. Every node gets its
   column, 0 being that of the root. Some can share a place, so each column is as wide as the most of them. starts and widths say where it lies */
function seatColumns(nodes) {
  for (const node of nodes) node.column = node.up ? node.up.column + (node.up.left === node ? -1 : 1) : 0;
  const least = Math.min(...nodes.map(({ column }) => column)), mates = node => nodes.filter(other => other.column === node.column && other.deep === node.deep);
  const widths = Array.from({ length: Math.max(...nodes.map(({ column }) => column)) - least + 1 }, (_, k) => Math.max(...nodes.filter(({ column }) => column === k + least).map(node => mates(node).length)) * .95 + .25), starts = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b, 0));
  const seat = node => { const k = node.column - least, all = mates(node); return { col: starts[k] + widths[k] / 2 - .5 + (all.indexOf(node) - (all.length - 1) / 2) * .95, row: node.deep }; };
  return { cols: starts.at(-1) + widths.at(-1), rows: Math.max(...nodes.map(({ deep }) => deep)) + 1, seat, starts, widths };
}

// Where they stand if every node has a column of its own, in order. Whatever is below a node then stands in columns side by side, with none of the others
// between them
function seatOrder(nodes) { const order = inOrder(nodes[0]); return { cols: order.length, rows: Math.max(...nodes.map(({ deep }) => deep)) + 1, seat: node => ({ col: order.indexOf(node), row: node.deep }) }; }

/* a tree on a sheet, from the nodes that treeOf() made. hidden says that its nodes are not there yet, and wide is how many columns its sheet has at
   least. It stands in the middle of them, and a small one has more room between its nodes, so that the lines between them show. room is how large the
   sheet has to be, and edges() has these lines, as long as both nodes are there. With seats, the nodes stand there instead.
   If the engine gives a node other children, arrange() puts all nodes below the root where they belong now. For the widest tree that comes of this,
   most is how many columns seatTree() needs */
function makeTree(tape, sheet, nodes, { hidden = false, wide = 0, most = 0, seats } = {}) {
  const now = seats || seatTree(nodes[0]), widest = Math.max(now.cols, most), loose = seats ? 1 : Math.max(1.2, Math.min(1.8, 9 / widest)), cols = Math.max((widest - 1) * loose + 1, wide);
  const spot = ({ cols: tight, seat }, node) => ({ col: seat(node).col * loose + (cols - (tight - 1) * loose - 1) / 2, row: seat(node).row });
  for (const node of nodes) node.id = tape.add(node.val, { sheet, ...spot(now, node), gone: hidden });
  return {
    nodes, root: nodes[0], room: { cols, rows: now.rows, pitch: now.rows > 4 ? 1.3 : 1.45 },
    get ids() { return nodes.map(({ id }) => id); },
    paint(lane) { for (const { id } of nodes) tape.at[id].lane = lane; },
    arrange() { const now = seatTree(nodes[0]), go = node => { if (node) { Object.assign(tape.at[node.id], spot(now, node)); go(node.left); go(node.right); } }; go(nodes[0]); },
    // lane(node) can say that the line down to a node has a colour
    edges: (lane = () => []) => nodes.flatMap(node => node.up && !tape.at[node.id].gone && !tape.at[node.up.id].gone ? [[node.up.id, node.id, ...[lane(node)].flat()]] : [])
  };
}

// a tree of n numbers for the buttons that fill the box, with up to deep levels. A thin one goes down as far as it can
function anyTree(pick, n, deep, thin = false, value = () => pick(1, 30)) {
  const nodes = [{ deep: 0, kids: [null, null] }];
  while (nodes.length < n) {
    const open = nodes.filter(node => node.deep < deep - 1 && node.kids.includes(null)), low = Math.max(...open.map(node => node.deep)), from = thin ? open.filter(node => node.deep === low) : open;
    const up = from[pick(0, from.length - 1)], side = up.kids[0] ? 1 : up.kids[1] ? 0 : pick(0, 1);
    nodes.push(up.kids[side] = { deep: up.deep + 1, kids: [null, null] });
  }
  const list = [], queue = [nodes[0]];
  for (const node of queue) { list.push(node ? value() : null); if (node) queue.push(...node.kids); }
  while (list.at(-1) === null) list.pop();
  return list;
}
// a binary search tree
function sortedTree(pick, n, deep, thin) {
  const nodes = treeOf(anyTree(pick, n, deep, thin)), values = mixed(pick, Array.from({ length: Math.max(20, n) }, (_, i) => i + 1)).slice(0, n).sort((a, b) => a - b);
  inOrder(nodes[0]).forEach((node, i) => { node.val = values[i]; });
  return treeList(nodes[0]);
}
// one in which no number comes twice
const onceTree = (pick, n, deep, thin) => { const left = mixed(pick, Array.from({ length: Math.max(20, n) }, (_, i) => i + 1)); return anyTree(pick, n, deep, thin, () => left.pop()); };
// for settle(): what is wrong with the numbers p and q of two nodes, which have to be in the tree. from is the box that was typed in
function fitPair(list, p, q, from) {
  for (const [box, v] of [['p', p], ['q', q]]) if (!list.includes(v)) return { box: from === 'list' ? from : box, why: `The tree has no node ${v}. ${box} has to be one of its numbers.` };
  if (p === q) return { box: from, why: 'p and q have to be two different nodes.' };
}

/* For searches that go down a binary search tree one way, on its sheet with the seats of seatOrder(). What is still possible is blue, what is ruled out is
   white, and the node that the search looks at is amber.
     part(node)        a tray around everything from a node down
     look(now, rest)   paints the tree: now is the node to look at, and rest the one from which on everything is still possible, or null if nothing is.
                       Gives what the step needs: the tray, and the blocks to follow
     left              how many nodes are still possible, and seen how many the search has looked at */
function makeDescent(tape, tree, sheet = 0) {
  const { at } = tape, { nodes } = tree, seen = new Set, columns = node => inOrder(node).map(({ id }) => at[id].col);
  const search = {
    left: nodes.length, get seen() { return seen.size; },
    part: (node, lane = LESS) => { const all = columns(node); return [lane, Math.min(...all), Math.max(...all) + 1, node.deep, Math.max(...everyNode(node).map(({ deep }) => deep))]; },
    look(now, rest, lane = GREATER) {
      const open = everyNode(rest);
      if (now) seen.add(now);
      search.left = open.length;
      nodes.forEach(node => { at[node.id].lane = node === now ? lane : open.includes(node) ? LESS : DONE; });
      return { trays: rest ? { [sheet]: [search.part(rest)] } : {}, ids: [now, rest].filter(Boolean).map(({ id }) => id) };
    }
  };
  return search;
}

/* The numbers of a tree in the order in which they come up, in a row on a sheet in front of it. With the seats of seatOrder(), each stands right below its
   node. nodes are those that have come, and ids their blocks in this row */
function makeRow(tape, sheet, tree) {
  const nodes = [], ids = [];
  return {
    nodes, ids, sheet: { cols: tree.room.cols },
    add(node, lane = GREATER) { const id = tape.copy(node.id); Object.assign(tape.at[id], { sheet, row: 0, col: tape.at[node.id].col, gone: false, lane }); nodes.push(node); ids.push(id); return id; },
    paint(lane = DONE) { ids.forEach(id => { tape.at[id].lane = lane; }); }
  };
}

/* For going through a tree in order with a stack, with recursion.js. The stack stands beside the tree, and whatever comes off it goes into the row in front.
   In the tree, what is on the stack is blue, the node that came off it amber, and those before it white */
function makeWalk(tape, tree) {
  const open = makeOpen(tape, 1, ['stack']), row = makeRow(tape, 2, tree);
  const walk = {
    row, get size() { return open.size; }, get ids() { return open.ids; }, get text() { return `[${open.calls.map(({ item }) => item.val).reverse().join(', ')}]`; },
    paint(now, lane = GREATER) {
      const waiting = open.calls.map(({ item }) => item);
      open.paint(LESS);
      for (const node of tree.nodes) tape.at[node.id].lane = node === now ? lane : waiting.includes(node) ? LESS : row.nodes.includes(node) ? DONE : IN;
      row.nodes.forEach((node, i) => { tape.at[row.ids[i]].lane = node === now ? lane : DONE; });
    },
    add(node) { open.push([node.id], node); },
    // a node goes on the stack, and then all that is further and further to its left
    push(node) { const all = []; for (; node; node = node.left) { all.push(node); walk.add(node); } walk.paint(); return all; },
    // the one on top comes off
    pop() { const node = open.top.item; open.back(); row.add(node); walk.paint(node); return node; },
    get sheets() { return [{ name: 'stack', ...open.sheet, beside: true }, { name: 'in order', ...row.sheet }]; }
  };
  return walk;
}
