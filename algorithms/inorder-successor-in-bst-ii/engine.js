/* Inorder Successor in BST II, with no drawing in this file. trace(kind, { list, p }) runs the real algorithm on the tree that LeetCode writes as this list,
   from the node with the number p on, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { up: {}, top: {}, parent: {}, down: {} };

const upJava = kind => `class Solution {
    public Node inorderSuccessor(Node node) {§root
        if (node.right != null) {§has
            // Once to the right, and then as far left as possible
            node = node.right;§right
            while (node.left != null) node = node.left;§left
            return node;§low
        }
${kind === 'parent' ? `        // Mistake: the parent can be smaller
` : `        // From the right side of a node, it goes further up
        while (node.parent != null && node.parent.right == node) node = node.parent;§up
`}        return node.parent;§ret
    }
}`;
const downJava = `class Solution {
    public Node inorderSuccessor(Node node) {§root
        node = node.right;§right
        // Mistake: a larger number can also be further up
        if (node == null) return null;§has
        while (node.left != null) node = node.left;§left
        return node;§low
    }
}`;
const topJava = `class Solution {
    public Node inorderSuccessor(Node node) {§root
        Node root = node, next = null;§start
        while (root.parent != null) root = root.parent;§climb
        // From there, down to the smallest number that is larger
        while (root != null) {§loop
            if (root.val > node.val) {§larger
                next = root;§next
                root = root.left;§left
            }
            else root = root.right;§right
        }
        return next;§ret
    }
}`;
const listing = kind => javaLines(kind === 'top' ? topJava : kind === 'down' ? downJava : upJava(kind));

function trace(kind, { list, p }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), top = kind === 'top', down = kind === 'down', nodes = treeOf(list), tree = makeTree(tape, 0, nodes, { seats: seatOrder(nodes), wide: 3 }), { root } = tree, sorted = inOrder(root);
  const start = nodes.find(({ val }) => val === p), want = sorted[sorted.indexOf(start) + 1] || null, search = makeDescent(tape, tree), line = at[start.id].col + 1, name = node => node ? String(node.val) : 'null', met = new Set([start]);
  const answer = start.right || top ? want : down ? null : kind === 'parent' ? start.up : want, right = answer === want;
  let now = start, moves = 0, trail = [];
  // the lines of the tree lead up here, because every node knows the one above it, and all that is larger than p stands behind the pane
  const step = (lines, say, { tags = [{ name: 'node', id: now.id, side: 'down', lane: NOW }], ...more } = {}) => snap(lines, say, { moves, known: met.size, line, tags: [{ name: 'start', id: start.id, side: 'up', lane: IN }, ...tags], edges: nodes.flatMap(node => node.up ? [[node.id, node.up.id, trail.includes(node) && trail.includes(node.up) ? KEPT : IN, true]] : []), ...more });
  const paint = (lane = NOW, part = null) => { const open = everyNode(part); nodes.forEach(node => { at[node.id].lane = node === now ? lane : met.has(node) ? DONE : open.includes(node) ? KEPT : IN; }); return part ? { trays: { 0: [search.part(part)] } } : {}; };
  const go = node => { now = node; met.add(node); trail = [...met]; moves++; };
  function finish(key, more) {
    for (const name of Object.keys(vars)) delete vars[name];
    vars[key] = answer ? `node ${answer.val}` : 'null';
    nodes.forEach(node => { at[node.id].lane = node === answer ? right ? KEPT : BAD : node === want ? KEPT : IN; });
    trail = [];
    step([key], right ? `${kind === 'parent' ? `Right by luck: ${start.right ? 'something was on its right' : start.up ? 'the parent is larger' : 'there is no parent'}. ` : down ? `Right by luck: ${start.right ? 'something was on its right' : 'nothing is larger'}. ` : 'Done. '}${want ? `${w(KEPT, want.val)} comes right after ${p}.` : `${p} is the largest, so nothing comes after it.`}`
      : `Wrong answer: ${w(BAD, name(answer))}. ${want ? `Right after ${p} comes ${w(KEPT, want.val)}.` : `${p} is the largest, so nothing comes after it.`}`, { bad: !right, tags: [], ...more });
    tape.close(whole);
    return { kind, list, p, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board: { fence: [1], sheets: [{ name: 'tree', ...tree.room }] }, answer: answer ? answer.val : null, right, moves };
  }

  paint();
  step(['root'], `Which number comes right after ${p}? Only this node is given, but every node knows its parent.`, { ids: tree.ids });

  if (top) {
    const way = wayUp(start), bar = tape.open(KEPT, 1);
    way.slice(1).forEach(go);
    trail = way;
    nodes.forEach(node => { at[node.id].lane = node === root ? NOW : way.includes(node) ? KEPT : IN; });
    vars.start = `root = ${p}, next = null`; vars.climb = `root = ${root.val}`;
    step(['climb', 'start'], way.length === 1 ? `${w(NOW, p)} has no parent, so it is the root itself.` : `${way.length === 2 ? `One step up from ${w(KEPT, p)}` : `The way up from ${w(KEPT, p)}`} leads to ${w(NOW, root.val)}, which is the root.`, { ids: way.map(({ id }) => id) });
    tape.close(bar);
    trail = [];
    let next = null;
    delete vars.climb;
    for (let node = root; node;) {
      const { val } = node, larger = val > p, where = larger ? 'left' : 'right', then = node[where], bar = tape.open(larger ? NOW : KEPT, 1), look = search.look(node, then), here = w(NOW, val);
      now = node;
      met.add(node);
      if (larger) next = node;
      else if (next) at[next.id].lane = KEPT;           // it can still be the answer
      vars.start = `root = ${name(then)}, next = ${name(next)}`;
      vars[where] = `root = ${name(then)}`;
      if (larger) vars.next = `next = ${val}`;
      step(larger ? ['left', 'next', 'larger', 'loop'] : ['right', 'loop'], larger ? `${here} is larger than ${p}, so it is next for now. ${then ? 'A smaller one can only be on its left' : 'Nothing smaller is on its left'}.`
        : node === start ? `This is ${here} itself${then ? ', so what comes next has to be on its right' : `. Nothing is on its right${next ? `, so ${w(KEPT, next.val)} stays the next one` : ''}`}.` : `${here} is smaller than ${p}, so the search goes to the right.`,
        { ...look, tags: [{ name: 'root', id: node.id, side: 'down', lane: NOW }, ...next && next !== node ? [{ name: 'next', id: next.id, side: 'up', lane: KEPT }] : []] });
      tape.close(bar);
      delete vars[where];
      delete vars.next;
      if (then) moves++;
      node = then;
    }
    return finish('ret');
  }

  if (start.right) {
    const bar = tape.open(NOW, 1), part = start.right;
    go(part);
    vars.right = `node = ${part.val}`;
    step(down ? ['right'] : ['right', 'has'], `All on the right of ${p} is larger. The smallest there comes next, so this goes on from ${w(NOW, part.val)}.`, { ...paint(NOW, part), ids: [start.id, part.id] });
    while (now.left) {
      const old = now;
      go(now.left);
      vars.left = `node = ${now.val}`;
      step(['left'], `${w(NOW, now.val)} is on the left of ${old.val}, so it is smaller.`, { ...paint(NOW, now), ids: [old.id, now.id], depth: 2 });
    }
    tape.close(bar);
    return finish('low');
  }
  const bar = tape.open(right ? KEPT : BAD, 1);
  if (down) {
    vars.right = 'node = null'; vars.has = 'null';
    paint(right ? NOW : BAD);
    step(['has', 'right'], right ? `Nothing is on the right of ${w(NOW, p)}, so this version returns null.` : `Nothing is on the right of ${w(BAD, p)}, so this version returns null. But ${w(BAD, `${want.val} further up`)} is larger.`, { bad: !right, ids: [start.id] });
    tape.close(bar);
    return finish('has');
  }
  if (kind === 'parent') {
    const { up } = start;
    vars.ret = up ? `node ${up.val}` : 'null';
    if (up) go(up);
    paint(right ? NOW : BAD);
    step(['ret', 'has'], !up ? `Nothing is on the right of ${p}, and it has no parent. So this version returns null.` : `Nothing is on the right of ${p}, so this version returns its parent, ${w(right ? NOW : BAD, up.val)}.${right ? '' : ` But ${w(BAD, 'that is smaller')}.`}`, { bad: !right, ids: [start.id, ...up ? [up.id] : []], tags: up ? undefined : [] });
    tape.close(bar);
    return finish('ret');
  }
  step(['has'], `Nothing is on the right of ${w(NOW, p)}, so the next one can only be further up.`, { ids: [start.id] });
  for (;;) {
    const { up, val } = now, from = now;
    if (!up) { step(['up'], `${w(NOW, val)} has no parent. ${nodes.length === 1 ? 'So there is no other number' : `So nothing is larger than ${p}`}.`, { depth: 2, ids: [now.id] }); break; }
    if (up.right !== now) { at[up.id].lane = KEPT; step(['ret', 'up'], `${w(NOW, val)} is on the left of ${w(KEPT, up.val)}. So ${up.val} is the first one on the way up that is larger.`, { depth: 2, ids: [now.id, up.id] }); break; }
    go(up);
    paint();
    vars.up = `node = ${up.val}`;
    step(['up'], `${from.val} is on the right of ${w(NOW, up.val)}. So ${up.val} is smaller, and it goes on from there.`, { depth: 2, ids: [from.id, up.id] });
  }
  tape.close(bar);
  return finish('ret');
}
