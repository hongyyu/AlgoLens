/* Search in a Binary Search Tree, with no drawing in this file. trace(kind, { list, val }) runs the real algorithm on the tree that LeetCode writes as this
   list, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { loop: {}, deep: {}, lost: {}, turned: {} };

const loopJava = kind => `class Solution {
    public TreeNode searchBST(TreeNode root, int val) {§root
        while (root != null && root.val != val) {§loop
${kind === 'turned' ? `            // Mistake: smaller numbers are on the left
            root = val < root.val ? root.right : root.left;§go` : `            root = val < root.val ? root.left : root.right;§go`}
        }
        return root;§ret
    }
}`;
const deepJava = `class Solution {
    public TreeNode searchBST(TreeNode root, int val) {§root
        if (root == null || root.val == val) return root;§found
        return val < root.val ? searchBST(root.left, val) : searchBST(root.right, val);§go
    }
}`;
const lostJava = `class Solution {
    public TreeNode searchBST(TreeNode root, int val) {§root
        if (root == null || root.val == val) return root;§found
        // Mistake: nobody keeps what these calls find
        if (val < root.val) searchBST(root.left, val);§left
        else searchBST(root.right, val);§right
        return null;§ret
    }
}`;
const listing = kind => javaLines(kind === 'deep' ? deepJava : kind === 'lost' ? lostJava : loopJava(kind));

function trace(kind, { list, val }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), deep = kind === 'deep', lost = kind === 'lost', turned = kind === 'turned', nodes = treeOf(list), tree = makeTree(tape, 0, nodes, { seats: seatOrder(nodes), wide: 3 }), { root } = tree;
  const search = makeDescent(tape, tree), open = deep || lost ? makeOpen(tape, 1, ['root', 'found']) : null, want = nodes.find(node => node.val === val) || null, way = [], side = node => val < node.val === !turned ? 'left' : 'right';
  let told = !want || want === root;                  // whether the mistake was shown, or does not matter
  const step = (lines, say, more) => snap(lines, say, { seen: search.seen, left: search.left, edges: tree.edges(node => way.includes(node) && way.includes(node.up) ? [KEPT] : []), ...more });
  const point = node => ({ tags: [{ name: 'root', id: node.id, side: 'up', lane: NOW }] }), than = (node, lane = NOW) => `${val} is ${val < node.val ? 'smaller' : 'larger'} than ${w(lane, node.val)}`;
  function finish(answer) {
    const right = answer === want, part = everyNode(want);
    for (const key of Object.keys(vars)) delete vars[key];
    const line = !deep ? 'ret' : root === want ? 'found' : 'go';
    vars[line] = answer ? `node ${answer.val}` : 'null';
    nodes.forEach(node => { at[node.id].lane = part.includes(node) ? right ? KEPT : BAD : IN; });
    way.length = 0;
    step([line], right ? want ? `${lost || turned ? `Right by luck: ${val} is at the top. ` : 'Done. '}The answer is the part from ${w(KEPT, val)} down, with ${count(part.length, 'node')}.`
      : lost || turned ? `Right by luck: ${val} is not in the tree anyway, so the answer is null.` : `Done. The answer is null, because ${val} is not in the tree.`
      : `Wrong answer: null. But ${w(BAD, val)} is in the tree${turned ? `, on the ${val < root.val ? 'left' : 'right'} of ${root.val}` : ', and one of the calls has found it'}.`, { bad: !right, trays: want ? { 0: [search.part(want, right ? KEPT : BAD)] } : {} });
    tape.close(whole);
    return { kind, list, val, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board: { sheets: [{ name: 'tree', ...tree.room }, ...open ? [{ name: 'calls', ...open.sheet, start: 1 }] : []] }, answer: answer ? treeList(answer) : [], right, size: part.length };
  }

  step(['root'], 'In a search tree, all on the left of a node is smaller than it, and all on its right is larger.');

  if (open) {
    const visit = (node, line) => {
      const where = side(node), next = node[where], bar = tape.open(NOW, node.deep + 1), depth = node.deep + 1, from = line ? [line] : [], go = lost ? where : 'go';
      way.push(node);
      const ids = open.push([node.id], node), here = node === want, look = search.look(node, here ? node : next);
      open.paint();
      vars.root = `root = ${node.val}`;
      step([here ? 'found' : go, 'root', ...from], here ? `This is ${w(NOW, val)}, so this call returns it.` : next ? `${than(node)}, so the ${where} side has to find it.` : `${than(node)}. But nothing is on its ${where}, so that gives null.`, { ...point(node), trays: look.trays, ids: [...look.ids, ...ids], on: 1, depth });
      if (here) { way.pop(); open.back(1, val); tape.close(bar); return true; }
      let found = false;
      if (next) found = visit(next, go);
      else open.tell(1, 'null');
      if (next || lost) {
        const odd = lost && found && !told;
        search.look(node, next && found ? want : null, odd ? BAD : NOW);
        open.paint();
        if (odd) { told = true; bar.lane = BAD; at[open.top.ids[0]].lane = at[open.top.ids[1]].lane = BAD; }
        vars.root = `root = ${node.val}`;
        vars[lost ? 'ret' : 'go'] = found && deep ? `node ${val}` : 'null';
        step(lost ? ['ret', 'root'] : ['go', 'root'], deep ? `${w(NOW, node.val)} returns what its ${where} side has found: ${found ? w(KEPT, val) : 'null'}.` : odd ? `The ${where} side of ${w(BAD, node.val)} has found ${val}. But this version ${w(BAD, 'returns null')} here.` : `${w(NOW, node.val)} returns null${told ? ' as well' : ''}.`,
          { ...point(node), trays: found ? { 0: [search.part(want)] } : {}, ids: [node.id, ...ids], on: 1, depth, bad: odd });
        delete vars.ret; delete vars.go;
      }
      way.pop();
      open.back(1, found && deep ? val : 'null');
      tape.close(bar);
      return found && deep;
    };
    return finish(visit(root) ? want : null);
  }

  let node = root;
  while (node && node !== want) {
    const where = side(node), next = node[where], odd = turned && !told, bar = tape.open(odd ? BAD : where === 'left' ? NOW : KEPT, 1), look = search.look(node, next, odd ? BAD : NOW);
    way.push(node);
    told ||= odd;
    vars.go = `root = ${next ? next.val : 'null'}`;
    step(['go', 'loop'], odd ? `${than(node, BAD)}, but this version goes to the ${w(BAD, where)}. ${val < node.val ? 'Smaller' : 'Larger'} numbers are on the ${where === 'left' ? 'right' : 'left'}.`
      : next ? turned ? `${than(node)}, so this version goes to the ${where}.` : `${than(node)}, so it can only be on the ${where}.` : `${than(node)}. But nothing is on its ${where}, so the search is over.`, { ...look, ...point(node), bad: odd });
    tape.close(bar);
    node = next;
  }
  if (node) {
    const bar = tape.open(NOW, 1), look = search.look(node, node);
    way.push(node);
    vars.go = `root = ${val}`;
    step(['loop'], `This is ${w(NOW, val)}, so the search is over.`, { ...look, ...point(node) });
    tape.close(bar);
  }
  return finish(node);
}
