/* For visualizers of linked lists, with board.js: real nodes that an engine can work on the way Java does, and where they stand.
   A node is { id, val, next }, id being its block. The arcs in the scene are the next pointers of these nodes. */
const NULL = 'null', val = node => node ? node.val : NULL;

// back is the place of the node that the last one points back to, or -1 if the list ends
function makeNodes(tape, values, seat = i => ({ col: i }), back = -1) {
  const nodes = values.map((val, i) => ({ id: tape.add(val, seat(i)), val, next: null }));
  nodes.forEach((node, i) => { node.next = nodes[i + 1] || nodes[back] || null; });
  tape.track(nodes);
  return nodes;
}

// a name tag on the block of a node, or in the cell `end`, [sheet, col, row], if it is null
const tagOn = (name, node, side, lane, end = [0, 0]) => ({ name, side, lane, ...node ? { id: node.id } : { cell: end } });

// the nodes from this one on, each of them once, and the one that the last of them points back to, if any
function follow(node) {
  const list = [];
  for (; node && !list.includes(node); node = node.next) list.push(node);
  return { list, back: node || null };
}

/* A list of n nodes whose last one points back to the node at place back: a row that runs into a ring. The ring is on a sheet
   with rows as deep as its columns are wide, pitch 1. Without a way back it is a row with null at its end. */
function ring(n, back) {
  if (back < 0) return { cols: n + 1, rows: 1, print: [[n, NULL, 0]], seat: i => ({ col: i, row: 0 }) };
  const round = n - back, r = round > 1 ? 1.4 / 2 / Math.sin(Math.PI / round) : 0, turn = i => (i - back) / round * Math.PI * 2;
  return { cols: back + r * 2 + 1, rows: r * 2 + 1, print: [], seat: i => i < back ? { col: i, row: r } : { col: back + r - r * Math.cos(turn(i)), row: r - r * Math.sin(turn(i)) } };
}
