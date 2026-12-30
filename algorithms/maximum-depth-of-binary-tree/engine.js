/* Maximum Depth of Binary Tree, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the tree that LeetCode writes as this
   list, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { deep: {}, level: {}, sum: {}, links: {} };

const deepJava = kind => `class Solution {
    public int maxDepth(TreeNode root) {§root
        if (root == null) return 0;§none
${kind === 'links' ? `        // Mistake: a leaf is a level of its own
        if (root.left == null && root.right == null) return 0;§leaf
` : ''}        int left = maxDepth(root.left);§left
        int right = maxDepth(root.right);§right
${kind === 'sum' ? `        // Mistake: this counts the nodes on both sides
        return 1 + left + right;§ret` : `        return 1 + Math.max(left, right);§ret`}
    }
}`;
const levelJava = `import java.util.*;

class Solution {
    public int maxDepth(TreeNode root) {§root
        if (root == null) return 0;
        Queue<TreeNode> queue = new ArrayDeque<>();§queue
        queue.add(root);§first
        int depth = 0;§zero
        while (!queue.isEmpty()) {§loop
            depth++;§more
            // Everything in the queue now is one level
            for (int size = queue.size(); size > 0; size--) {§for
                TreeNode node = queue.remove();§take
                if (node.left != null) queue.add(node.left);§left
                if (node.right != null) queue.add(node.right);§right
            }
        }
        return depth;§ret
    }
}`;
const listing = kind => javaLines(kind === 'level' ? levelJava : deepJava(kind));

const depthOf = node => node ? 1 + Math.max(depthOf(node.left), depthOf(node.right)) : 0;

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), level = kind === 'level', nodes = treeOf(list), tree = makeTree(tape, 0, nodes), { root } = tree, want = depthOf(root);
  const open = level ? null : makeOpen(tape, 1, ['node', 'left', 'right']), queue = level ? makeQueue(tape, 1) : null, board = { sheets: [{ name: 'root', ...tree.room }, { start: 1 }] }, path = [], done = new Set;
  let deep = 0;
  const step = (lines, say, more) => snap(lines, say, { seen: done.size, deep, edges: tree.edges(node => path.includes(node) ? [KEPT] : []), ...more }), paint = () => nodes.forEach(node => { at[node.id].lane = path.includes(node) ? KEPT : done.has(node) ? DONE : IN; });
  function finish(answer) {
    const right = answer === want, way = [root];
    while (way.at(-1).left || way.at(-1).right) { const { left, right } = way.at(-1); way.push(depthOf(left) >= depthOf(right) ? left : right); }
    for (const key of Object.keys(vars)) delete vars[key];
    vars.ret = `${answer}`;
    path.splice(0, path.length, ...way);
    paint();
    step(['ret'], right ? `${kind === 'sum' ? 'Right by luck: no node has children on both sides.' : 'Done.'} The tree has ${w(KEPT, count(want, 'level'))}.`
      : `Wrong answer: ${w(BAD, count(answer, 'level'))}. ${kind === 'sum' ? `There are ${count(answer, 'node')}, but only ${count(want, 'level')}` : `The longest way down has ${count(answer, 'link')}, but ${count(want, 'level')}`}.`, { bad: !right });
    tape.close(whole);
    Object.assign(board.sheets[1], level ? { name: 'queue', cols: Math.max(2, queue.most) } : { name: 'calls', ...open.sheet, beside: true });
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, levels: want };
  }

  step(['root'], 'How many levels does the tree have? The longest way down has a node on each of them.');

  if (level) {
    const add = node => { at[node.id].lane = KEPT; return queue.push(node.id, node, { lane: KEPT }); }, show = () => { vars.queue = `[${queue.items.map(({ item }) => item.val).join(', ')}]`; };
    vars.zero = 'depth = 0';
    add(root);
    show();
    step(['first', 'zero', 'queue'], `${w(KEPT, root.val)} joins the queue. It is all of the first level.`, { on: 1, ids: [root.id, ...queue.ids] });
    while (queue.size) {
      const bar = tape.open(KEPT, 1), now = queue.items.map(({ item }) => item);
      nodes.forEach(({ id }) => { if (at[id].lane === NOW) at[id].lane = DONE; });
      deep++;
      for (const node of now) { queue.shift(); at[node.id].lane = NOW; done.add(node); }
      const kids = now.flatMap(({ left, right }) => [left, right].filter(Boolean)), joined = kids.map(add);
      vars.more = `depth = ${deep}`;
      show();
      step(['more', ...kids.length ? ['left', 'right'] : [], 'take', 'for', 'loop'], `${w(NOW, count(now.length, 'node'))} ${now.length === 1 ? 'leaves' : 'leave'} the queue, so depth is ${deep} now. ${kids.length ? `The next level joins: ${kids.map(({ val }) => w(KEPT, val)).join(' ')}.` : `Nothing is below ${now.length === 1 ? 'it' : 'them'}.`}`,
        { on: 1, ids: [...now, ...kids].map(({ id }) => id).concat(joined), trays: { 0: [[NOW, 0, tree.room.cols, deep - 1]] } });
      tape.close(bar);
    }
    return finish(deep);
  }

  let told = false;
  const visit = (node, side) => {
    const { val, left, right } = node, bar = tape.open(NOW, node.deep + 1), stops = kind === 'links' && !left && !right, depth = node.deep + 1;
    path.push(node);
    deep = Math.max(deep, depth);
    done.add(node);
    const ids = open.push([node.id], node);
    if (!left && !stops) open.tell(1, 0);
    if (!left && !right && !stops) open.tell(2, 0);
    open.paint();
    paint();
    at[node.id].lane = NOW;
    for (const key of ['left', 'right']) delete vars[key];
    vars.root = `root = ${val}`;
    if (!left && !stops) vars.left = 'left = 0';
    if (!left && !right && !stops) vars.right = 'right = 0';
    const from = side ? [side] : [];
    step(stops ? ['leaf', 'root', ...from] : left ? ['left', 'root', ...from] : right ? ['right', 'none', 'left', 'root', ...from] : ['right', 'none', 'left', 'root', ...from],
      stops ? `${w(NOW, val)} has no children, so this version stops here.` : left ? `${w(NOW, val)} has to know how deep both of its sides are. The left one comes first.` : right ? `Nothing is on the left of ${w(NOW, val)}, so that is ${w(KEPT, 0)}. Now it asks its right side.` : `${w(NOW, val)} has no children, so both of its sides are ${w(KEPT, 0)} levels deep.`, { depth, on: 1, ids: [node.id, ...ids] });
    const a = left ? visit(left, 'left') : 0, b = right ? visit(right, 'right') : 0, value = stops ? 0 : kind === 'sum' ? 1 + a + b : 1 + Math.max(a, b), odd = !told && value !== depthOf(node), lane = odd ? BAD : NOW, up = path.at(-2);
    path.pop();
    open.paint();
    open.back(up && (up.left === node ? 1 : 2), value, odd ? BAD : KEPT);
    open.paint(KEPT);
    paint();
    at[node.id].lane = lane;
    if (odd) { told = true; bar.lane = BAD; }
    for (const key of ['left', 'right']) delete vars[key];
    vars.root = `root = ${val}`;
    if (!stops) { vars.left = `left = ${a}`; vars.right = `right = ${b}`; }
    vars.ret = `${value}`;
    step(stops ? ['leaf'] : ['ret', 'right', 'left'], stops ? odd ? `This version says 0 for ${w(BAD, val)}. But a leaf is ${w(BAD, 'a level of its own')}.` : `For ${w(NOW, val)}, it says 0 again.`
      : odd ? `This version says 1 + ${a} + ${b} = ${value} for ${w(BAD, val)}. But only ${w(BAD, 'the deeper side')} counts.`
      : kind !== 'deep' ? `${w(NOW, val)} gets 1 + ${kind === 'sum' ? `${a} + ${b}` : Math.max(a, b)} = ${value}.` : `${w(NOW, val)} is ${count(value, 'level')} deep: 1 for itself, and ${a === b ? `${a} on both sides` : `${Math.max(a, b)} on its deeper side`}.`, { depth, on: 1, ids: [node.id, ...ids, ...up ? open.top.ids : []], bad: odd });
    delete vars.ret;
    tape.close(bar);
    return value;
  };
  return finish(visit(root));
}
