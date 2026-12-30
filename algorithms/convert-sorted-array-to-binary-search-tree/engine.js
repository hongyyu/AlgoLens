/* Convert Sorted Array to Binary Search Tree, with no drawing in this file. trace(kind, { list }) runs the real algorithm on these numbers and records every
   step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { middle: {}, order: {}, line: {}, leaf: {} };

const buildJava = kind => `class Solution {
    public TreeNode sortedArrayToBST(int[] nums) {§root
        return build(nums, 0, nums.length - 1);§first
    }

    // A tree of all the numbers from low to high
    private TreeNode build(int[] nums, int low, int high) {§build
${kind === 'leaf' ? `        // Mistake: if low == high, one number is left
        if (low >= high) return null;§none` : `        if (low > high) return null;§none`}
${kind === 'line' ? `        // Mistake: all others end up below each other
        TreeNode node = new TreeNode(nums[low]);§node
        node.right = build(nums, low + 1, high);§right` : `        int mid = (low + high + 1) / 2;§mid
        TreeNode node = new TreeNode(nums[mid]);§node
        node.left = build(nums, low, mid - 1);§left
        node.right = build(nums, mid + 1, high);§right`}
        return node;§ret
    }
}`;
const orderJava = `class Solution {
    private int next = 0;§next

    public TreeNode sortedArrayToBST(int[] nums) {§root
        return build(nums, nums.length);§first
    }

    // A tree of so many numbers, from the next one on
    private TreeNode build(int[] nums, int size) {§build
        if (size == 0) return null;§none
        TreeNode left = build(nums, size / 2);§left
        TreeNode node = new TreeNode(nums[next++]);§node
        node.left = left;§join
        node.right = build(nums, size - size / 2 - 1);§right
        return node;§ret
    }
}`;
const listing = kind => javaLines(kind === 'order' ? orderJava : buildJava(kind));

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), order = kind === 'order', line = kind === 'line', leaf = kind === 'leaf', n = list.length;
  const row = list.map((v, col) => tape.add(v, { sheet: 2, col })), ids = [], ups = [], lost = [], bars = [];
  // the levels that a tree with so many numbers needs, and those of this one
  const low = size => size ? 1 + low(Math.floor(size / 2)) : 0, need = low(n), levels = line ? n : need, open = makeOpen(tape, 1, order ? ['size'] : ['low', 'high'], order ? {} : { given: 2 }), right = line ? n < 3 : !leaf;
  let told = right, deep = 0;
  // every number has its column, and its node rises from the row into the tree
  const step = (lines, say, more) => snap(lines, say, { placed: ids.filter(id => id !== undefined).length, deep, edges: list.flatMap((_, i) => ups[i] !== undefined && ids[i] !== undefined && ids[ups[i]] !== undefined ? [[ids[ups[i]], ids[i]]] : []), ...more });
  const paint = (now, from, to, lane = NOW) => list.forEach((_, i) => {
    at[row[i]].lane = i === now ? lane : lost.includes(i) ? BAD : ids[i] !== undefined ? DONE : i >= from && i <= to ? KEPT : IN;
    if (ids[i] !== undefined) at[ids[i]].lane = i === now ? lane : DONE;
  });
  const place = (i, depth, up) => { ids[i] = tape.copy(row[i]); Object.assign(at[ids[i]], { sheet: 0, col: i, row: depth, gone: false }); if (up !== undefined) ups[i] = up; deep = Math.max(deep, depth + 1); return ids[i]; };

  step(['root'], 'Which search tree has these numbers, with both sides of every node about equally high?');

  // everything from one place up to another becomes the part of the tree below the node at place up, on one side. side is also the line of its call
  const build = (from, to, depth, side, up) => {
    const size = to - from + 1, bar = tape.open(NOW, depth + 1), more = { depth: depth + 1, on: 0 }, lines = ['build', side || 'first'];
    bars.push(bar);
    const calls = [...open.push(order ? [[row[from], size]] : [[row[from], from], [row[to], to]])];
    open.paint();
    const trays = { 0: [[KEPT, from, to + 1, depth, levels - 1]], 2: [[KEPT, from, to + 1]] };
    vars.build = order ? `size = ${size}` : `low = ${from}, high = ${to}`;
    const back = () => { open.back(); if (open.size) open.paint(KEPT); tape.close(bars.pop()); };
    if (leaf && size === 1) {
      const odd = !told;
      lost.push(from);
      told = true;
      paint(from, from, to, BAD);
      bar.lane = BAD;
      step(['none', ...lines], odd ? `Only ${w(BAD, list[from])} is left here. But this version returns null, so ${w(BAD, 'it gets lost')}.` : `${w(BAD, list[from])} is alone here too, so it gets lost as well.`, { ...more, trays, ids: [row[from], ...calls], bad: odd });
      back();
      return;
    }
    const mid = line ? from : from + Math.floor(size / 2), here = w(NOW, list[mid]), where = up === undefined ? 'It is the root' : `It goes on the ${side} of ${list[up]}`;
    if (order && mid > from) {
      paint(-1, from, to);
      step(['left', ...lines], `${size} numbers are left for this part. The first ${mid - from === 1 ? 'one is' : `${mid - from} are`} for its left side.`, { ...more, trays, ids: [...row.slice(from, to + 1), ...calls] });
      build(from, mid - 1, depth + 1, 'left', mid);
      open.paint();
      vars.build = `size = ${size}`;
    }
    const id = place(mid, depth, order && side === 'left' ? undefined : up), odd = line && !told;
    if (order) { ups[mid] = up; vars.next = `next = ${mid + 1}`; } else if (!line) vars.mid = `mid = ${mid}`;
    if (odd) { told = true; bar.lane = BAD; }
    paint(mid, from, to, odd ? BAD : NOW);
    vars.node = `node = ${list[mid]}`;
    const left = mid - from, other = to - mid, kid = left ? list[from + Math.floor(left / 2)] : null;
    step(order ? ['node', ...left ? ['join'] : [], 'next', ...lines] : ['node', ...line ? [] : ['mid'], ...lines], order ? `${here} is the next number${left ? `, and gets ${kid} on its left` : ''}. ${up === undefined ? 'It is the root' : side === 'left' ? `It waits for ${list[up]}, which comes later` : where}.`
      : line ? odd ? `This version takes the first one, ${w(BAD, list[mid])}. So ${w(BAD, `all ${other} others`)} have to go to its right.` : `${here} is the first one that is left. ${where}.`
      : size === 1 ? `Only ${here} is left here. ${where}.` : `${here} is in the middle of these ${size}. ${where}.`, { ...more, trays, ids: [row[mid], id, ...calls, ...up !== undefined && ids[up] !== undefined ? [ids[up]] : []], bad: odd });
    delete vars.node; delete vars.mid;
    if (!order && left) build(from, mid - 1, depth + 1, 'left', mid);
    if (other) build(mid + 1, to, depth + 1, 'right', mid);
    back();
  };
  build(0, n - 1, 0);
  for (const key of Object.keys(vars)) delete vars[key];
  // the tree as a list, level by level
  const nodes = list.map((val, i) => ids[i] === undefined ? null : { val, left: null, right: null }), root = nodes.find((node, i) => node && ups[i] === undefined) || null;
  nodes.forEach((node, i) => { if (node && ups[i] !== undefined) nodes[ups[i]][i < ups[i] ? 'left' : 'right'] = node; });
  const answer = treeList(root);
  vars.first = root ? `node ${root.val}` : 'null';
  list.forEach((_, i) => { at[row[i]].lane = lost.includes(i) ? BAD : DONE; if (ids[i] !== undefined) at[ids[i]].lane = right ? KEPT : line ? BAD : DONE; });
  step(['first'], right ? line ? `Right by luck: with only ${n === 1 ? 'one number' : 'two numbers'}, every search tree is low enough.` : `Done. The tree has ${w(KEPT, count(deep, 'level'))}, and both sides of every node are about equally high.` : line ? `Wrong answer: the tree has ${w(BAD, count(deep, 'level'))}, but ${need} are enough.` : `Wrong answer: ${w(BAD, count(lost.length, 'number is', 'numbers are'))} not in the tree.`, { bad: !right });
  tape.close(whole);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board: { close: 20, sheets: [{ name: 'tree', cols: Math.max(2, n), rows: levels, pitch: levels > 5 ? 1.05 : 1.3 }, { name: 'calls', ...open.sheet, beside: true }, { name: 'nums', cols: Math.max(2, n), index: true }] }, answer, right, deep };
}
