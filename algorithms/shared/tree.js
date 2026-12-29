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

/* a tree on a sheet, from the nodes that treeOf() made. hidden says that its nodes are not there yet, and wide is how many columns its sheet has at
   least. It stands in the middle of them, and a small one has more room between its nodes, so that the lines between them show. room is how large the
   sheet has to be, and edges() has these lines, as long as both nodes are there. With seats, the nodes stand there instead */
function makeTree(tape, sheet, nodes, { hidden = false, wide = 0, seats } = {}) {
  const { cols: tight, rows, seat } = seats || seatTree(nodes[0]), loose = seats ? 1 : Math.max(1.2, Math.min(1.8, 9 / tight)), cols = (tight - 1) * loose + 1, shift = Math.max(0, wide - cols) / 2;
  for (const node of nodes) { const { col, row } = seat(node); node.id = tape.add(node.val, { sheet, col: col * loose + shift, row, gone: hidden }); }
  return {
    nodes, root: nodes[0], room: { cols: Math.max(cols, wide), rows, pitch: rows > 4 ? 1.3 : 1.45 },
    get ids() { return nodes.map(({ id }) => id); },
    paint(lane) { for (const { id } of nodes) tape.at[id].lane = lane; },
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
