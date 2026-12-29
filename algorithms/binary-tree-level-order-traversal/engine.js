/* Binary Tree Level Order Traversal, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the tree that LeetCode writes
   as this list, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { queue: {}, deep: {}, size: {}, nulls: {} };

const queueJava = kind => `import java.util.*;

class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {§root
        List<List<Integer>> levels = new ArrayList<>();§levels
        if (root == null) return levels;
        Queue<TreeNode> queue = new ${kind === 'nulls' ? 'LinkedList' : 'ArrayDeque'}<>();§queue
        queue.add(root);§first
        while (!queue.isEmpty()) {§loop
${kind === 'size' ? '' : `            // Everything in the queue now is one level
            int size = queue.size();§size
`}            List<Integer> level = new ArrayList<>();§level
${kind === 'size' ? `            // Mistake: the size changes with every node that leaves or joins
            for (int i = 0; i < queue.size(); i++) {§for` : `            for (int i = 0; i < size; i++) {§for`}
                TreeNode node = queue.remove();§take
                level.add(node.val);§add
${kind === 'nulls' ? `                // Mistake: a missing child gets into the queue as well
                queue.add(node.left);§left
                queue.add(node.right);§right` : `                if (node.left != null) queue.add(node.left);§left
                if (node.right != null) queue.add(node.right);§right`}
            }
            levels.add(level);§next
        }
        return levels;§ret
    }
}`;
const deepJava = `import java.util.*;

class Solution {
    private final List<List<Integer>> levels = new ArrayList<>();§levels

    public List<List<Integer>> levelOrder(TreeNode root) {§root
        visit(root, 0);§first
        return levels;§ret
    }

    private void visit(TreeNode node, int depth) {§visit
        if (node == null) return;
        // The first node at this depth starts a new list
        if (depth == levels.size()) levels.add(new ArrayList<>());§new
        levels.get(depth).add(node.val);§add
        visit(node.left, depth + 1);§left
        visit(node.right, depth + 1);§right
    }
}`;
const listing = kind => javaLines(kind === 'deep' ? deepJava : queueJava(kind));

// the nodes of every list that a version makes
function listsOf(root, kind) {
  const lists = [], queue = [root];
  while (queue.length) {
    const list = [], { length } = queue;
    for (let i = 0; i < (kind === 'size' ? queue.length : length); i++) { const node = queue.shift(); list.push(node); queue.push(...[node.left, node.right].filter(Boolean)); }
    lists.push(list);
  }
  return lists;
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), deep = kind === 'deep', OUT = deep ? 1 : 2, queue = deep ? null : makeQueue(tape, 1);
  const nodes = treeOf(list), want = listsOf(nodes[0]), lists = listsOf(nodes[0], kind), fits = (k, i) => lists[k].length === want[k]?.length && lists[k][i] === want[k][i], right = kind !== 'nulls' && lists.every((list, k) => list.every((_, i) => fits(k, i)));
  const out = makeLists(tape, OUT, lists.map(({ length }) => length)), tree = makeTree(tape, 0, nodes, { wide: out.sheet.cols }), { root } = tree;
  const board = { sheets: [{ name: 'root', ...tree.room }, ...deep ? [] : [{ name: 'queue', cols: 2, start: 1 }], { name: 'levels', ...out.sheet, start: 1 }] };
  const step = (lines, say, more) => snap(lines, say, { done: out.size, made: out.made, edges: tree.edges(), ...more }), level = k => ({ trays: { 0: [[KEPT, 0, tree.room.cols, k]] } });
  const end = more => { tape.close(whole); if (queue) board.sheets[1].cols = Math.max(2, queue.most); return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: lists.map(list => list.map(({ val }) => val)), right, broken: false, levels: want.length, ...more }; };
  function finish() {
    for (const key of Object.keys(vars)) if (key !== 'levels') delete vars[key];
    tree.paint(DONE);
    out.ids.forEach((ids, k) => ids.forEach((id, i) => { at[id].lane = fits(k, i) ? KEPT : BAD; }));
    step(['ret'], right ? `${kind === 'size' ? 'Right by luck: the size was the same in the end. ' : 'Done. '}The tree has ${count(want.length, 'level')}, so there ${want.length === 1 ? 'is 1 list' : `are ${want.length} lists`}.`
      : `Wrong answer: ${w(BAD, count(lists.length, 'list'))}, ${lists.length === want.length ? 'but the levels are mixed up' : `but the tree has ${count(want.length, 'level')}`}.`, { bad: !right, on: OUT });
    return end();
  }

  step(['root'], 'Every level of the tree becomes a list of its own, from left to right.');

  if (deep) {
    const path = [];
    const visit = (node, side) => {
      const { val, deep: k } = node, bar = tape.open(NOW, k + 1), first = !out.ids[k].length, id = out.put(k, out.ids[k].length, node.id, NOW);
      path.forEach(up => { at[up.id].lane = KEPT; });
      at[node.id].lane = NOW;
      vars.levels = out.text(); vars.visit = `node = ${val}, depth = ${k}`;
      step(['add', ...first ? ['new'] : [], 'visit', side], `${w(NOW, val)} is at depth ${k}. ${first ? 'It is the first one there, so it starts a new list.' : `So it joins list ${k}, behind the others.`}`, { depth: k + 1, on: OUT, ids: [node.id, id], ...level(k) });
      at[id].lane = KEPT;
      path.push(node);
      if (node.left) visit(node.left, 'left');
      if (node.right) visit(node.right, 'right');
      path.pop();
      at[node.id].lane = DONE;
      tape.close(bar);
    };
    visit(root, 'first');
    return finish();
  }

  // a missing child has no block to come from, so it comes from the node above it
  const add = (node, up) => { if (node) at[node.id].lane = KEPT; return queue.push(node ? node.id : up.id, node, node ? { lane: KEPT } : { mark: 'null', lane: BAD }); };
  const show = () => { vars.queue = `[${queue.items.map(({ item }) => item ? item.val : 'null').join(', ')}]`; vars.levels = out.text(); };
  add(root);
  show();
  step(['first', 'queue'], `${w(KEPT, root.val)} joins the queue, which keeps the nodes that come next.`, { on: 1, ids: [root.id, ...queue.ids] });
  for (let k = 0; queue.size; k++) {
    const bar = tape.open(KEPT, 1), size = queue.size, first = queue.items[0].item, asks = kind !== 'size' && first;      // asks for the size before the loop
    let lower = false;                                // the first node that is not of this level any more has come
    if (asks) {
      const gone = queue.items.filter(({ item }) => !item).length;
      vars.size = `size = ${size}`;
      step(['size', 'level', 'loop'], `The queue has ${w(KEPT, count(size - gone, 'node'))}${gone ? ` and ${gone > 1 ? `${gone} nulls` : 'a null'}` : ''} now, and ${size === 1 ? 'that is' : 'they are'} all of level ${k}.`, { on: 1, ids: queue.ids, ...level(first.deep) });
    }
    for (let i = 0; i < (kind === 'size' ? queue.size : size); i++) {
      const had = queue.size, node = queue.shift(), depth = asks || i ? 2 : 1, head = i || asks ? ['for'] : ['for', 'level', 'loop'];
      vars.for = `i = ${i}`;
      if (!node) {
        bar.lane = BAD;
        show();
        step(['add', 'take', ...head], `${w(BAD, 'null')} leaves the queue. It has no value, so Java stops with ${w(BAD, 'an error')}.`, { depth, on: 1, bad: true, ids: queue.ids });
        tape.close(bar);
        return end({ answer: null, right: false, broken: true });
      }
      const kids = [node.left, node.right].filter(kid => kid || kind === 'nulls'), holes = kids.filter(kid => !kid).length, strays = !lower && node.deep > first.deep, lane = strays ? BAD : NOW, id = out.put(k, i, node.id, lane);
      at[node.id].lane = lane;
      if (strays || holes) bar.lane = BAD;
      const joined = kids.map(kid => add(kid, node)), names = kids.filter(Boolean).map(kid => w(KEPT, kid.val)).join(' and ');
      vars.take = `node = ${node.val}`;
      show();
      step(['add', 'take', ...node.left || holes ? ['left'] : [], ...node.right || holes ? ['right'] : [], ...head],
        strays ? `${w(BAD, node.val)} joins this list too, because the queue had ${had} nodes when i was ${i}. But it is ${w(BAD, 'a level lower')}.`
        : holes ? `${w(NOW, node.val)} joins its list. ${holes === 2 ? 'It has no children' : `Its ${node.left ? 'right' : 'left'} child is missing`}, but ${w(BAD, `null joins the queue${holes === 2 ? ' twice' : ''}`)}.`
        : `${w(NOW, node.val)} leaves the queue and joins its list. ${!kids.length ? 'It has no children.' : kids.length === 1 ? `Its child ${names} joins the queue.` : `Its children ${names} join the queue.`}`,
        { depth, on: 1, ids: [node.id, id, ...joined], bad: strays || holes > 0, ...level(node.deep) });
      lower ||= strays;
      at[id].lane = strays ? BAD : KEPT; at[node.id].lane = DONE;
    }
    delete vars.for; delete vars.take; delete vars.size;
    tape.close(bar);
  }
  return finish();
}
