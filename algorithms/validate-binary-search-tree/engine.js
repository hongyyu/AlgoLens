/* Validate Binary Search Tree, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the tree that LeetCode writes as this list, and
   records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { range: {}, order: {}, near: {}, equal: {} };

const rangeJava = kind => `class Solution {
    public boolean isValidBST(TreeNode root) {§root
        return fits(root, null, null);§first
    }

    // All from this node down has to be larger than low and smaller than high
    private boolean fits(TreeNode node, Integer low, Integer high) {§fits
        if (node == null) return true;§none
${kind === 'equal' ? `        // Mistake: a number that is equal does not fit either
        if (low != null && node.val < low) return false;§low
        if (high != null && node.val > high) return false;§high` : `        if (low != null && node.val <= low) return false;§low
        if (high != null && node.val >= high) return false;§high`}
        if (!fits(node.left, low, node.val)) return false;§left
        return fits(node.right, node.val, high);§right
    }
}`;
const nearJava = `class Solution {
    public boolean isValidBST(TreeNode root) {§root
        if (root == null) return true;§none
        // Mistake: all below has to fit too, and not only the children
        if (root.left != null && root.left.val >= root.val) return false;§low
        if (root.right != null && root.right.val <= root.val) return false;§high
        if (!isValidBST(root.left)) return false;§left
        return isValidBST(root.right);§right
    }
}`;
const orderJava = `class Solution {
    private TreeNode before = null;§before

    public boolean isValidBST(TreeNode root) {§root
        if (root == null) return true;§none
        if (!isValidBST(root.left)) return false;§left
        // In order, each number has to be larger than the one before it
        if (before != null && root.val <= before.val) return false;§check
        before = root;§now
        return isValidBST(root.right);§right
    }
}`;
const listing = kind => javaLines(kind === 'near' ? nearJava : kind === 'order' ? orderJava : rangeJava(kind));

// the first node, from the top down, that is not between its limits, and the limit that it breaks. These are the nearest nodes above it that have it on their
// right side and on their left side. With off() for the smallest and the largest difference that still fits, equal numbers can be let through
function flawOf(node, least = 1, low = null, high = null) {
  if (!node) return null;
  const limit = low && node.val - low.val < least ? low : high && high.val - node.val < least ? high : null;
  return limit ? { node, limit, side: limit === low ? 'right' : 'left' } : flawOf(node.left, least, low, node) || flawOf(node.right, least, node, high);
}
// the first child that is wrong next to its parent
const childOf = node => node && (node.left && node.left.val >= node.val ? { node: node.left, limit: node, side: 'left' } : node.right && node.right.val <= node.val ? { node: node.right, limit: node, side: 'right' } : childOf(node.left) || childOf(node.right));

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), order = kind === 'order', near = kind === 'near', equal = kind === 'equal', limits = kind === 'range' || equal, nodes = treeOf(list), tree = makeTree(tape, 0, nodes, { seats: seatOrder(nodes), wide: 4 }), { root } = tree, sorted = inOrder(root);
  const flaw = flawOf(root), found = near ? childOf(root) : equal ? flawOf(root, 0) : flaw, answer = !found, right = answer === !flaw, twin = sorted.findIndex((node, i) => i && node.val <= sorted[i - 1].val);
  const { part } = makeDescent(tape, tree), open = makeOpen(tape, 1, limits ? ['node', 'low', 'high'] : ['root'], limits ? { given: 3 } : {}), row = order ? makeRow(tape, 2, tree) : null, path = [], bars = [], done = new Set, less = side => side === 'left' ? 'smaller' : 'larger';
  let told = right, over = false, before = null;
  const step = (lines, say, more) => snap(lines, say, { seen: done.size, open: open.size, edges: tree.edges(node => path.includes(node) && path.includes(node.up) ? [KEPT] : []), ...more });
  const paint = (now, lane = NOW) => nodes.forEach(node => { at[node.id].lane = node === now ? lane : path.includes(node) ? KEPT : done.has(node) ? DONE : IN; });

  step(['root'], 'Is every number larger than all on its left, and smaller than all on its right?');

  // a call for a node, which starts at a line of the call before it. low and high are its limits
  const visit = (node, line, low = null, high = null) => {
    const { val, left, right: other } = node, bar = tape.open(NOW, node.deep + 1), depth = node.deep + 1, from = line ? [line] : [], name = limit => limit ? limit.val : 'null';
    path.push(node);
    bars.push(bar);
    const ids = [...open.push(limits ? [node.id, low ? low.id : [node.id, 'null'], high ? high.id : [node.id, 'null']] : [node.id], node)], go = left ? 'left' : 'right', trays = { 0: [part(node)] };
    open.paint();
    if (limits) vars.fits = `node = ${val}, low = ${name(low)}, high = ${name(high)}`; else vars.root = `root = ${val}`;
    if (order && left) {
      paint(node);
      step(['left', 'root', ...from], `First comes everything on the left of ${w(NOW, val)}.`, { depth, on: 1, ids: [node.id, left.id, ...ids] });
      visit(left, 'left');
      if (over) return;
      open.paint();
      vars.root = `root = ${val}`;
    }
    done.add(node);
    // what this version sees here, and what it does not see
    const stop = order ? sorted[twin] === node : near ? found?.limit === node : found?.node === node, odd = !told && flaw.node === (near ? node.left === flaw.node ? node.left : node.right : node), lane = odd ? BAD : NOW, here = w(lane, val);
    over = stop;
    paint(node, lane);
    if (odd) { told = true; bar.lane = BAD; at[flaw.node.id].lane = at[flaw.limit.id].lane = BAD; }
    let say, lines;
    if (order) {
      const copy = row.add(node);
      row.paint();
      at[copy].lane = NOW;
      ids.push(copy);
      if (stop) at[row.ids.at(-2)].lane = NOW; else vars.now = `before = ${val}`;
      lines = stop ? ['check'] : ['now', ...before ? ['check'] : []];
      say = !before ? `${here} is the first number in order.` : stop ? `${here} comes after ${before.val}, but is not larger. So this is no search tree.` : `${here} comes after ${before.val}, and is larger. So that fits.`;
      before = node;
    }
    else if (near) {
      const kids = [left, other].filter(Boolean);
      kids.forEach(({ id }) => { if (at[id].lane !== BAD) at[id].lane = NOW; });
      if (stop) lines = [found.side === 'left' ? 'low' : 'high', ...found.side === 'right' && left ? ['low'] : []];
      else lines = [go, ...other ? ['high'] : [], ...left ? ['low'] : []];
      say = !kids.length ? `${here} has no children, so nothing can be wrong here.` : stop ? `${w(NOW, found.node.val)} is on the ${found.side} of ${here}, but not ${less(found.side)}. So this is no search tree.`
        : odd ? `${kids.length > 1 ? 'Both children' : 'The child'} of ${here} ${kids.length > 1 ? 'fit' : 'fits'}. But ${w(BAD, flaw.node.val)} is also on the ${flaw.side} side of ${w(BAD, flaw.limit.val)}, and ${w(BAD, `not ${less(flaw.side)}`)}.`
        : kids.length > 1 ? `${left.val} is smaller than ${here}, and ${other.val} is larger. So both children fit.` : `${kids[0].val} is on the ${left ? 'left' : 'right'} of ${here}, and ${left ? 'smaller' : 'larger'}. So that fits.`;
      ids.push(...kids.map(({ id }) => id));
    }
    else {
      const has = low && high ? `between ${low.val} and ${high.val}` : low ? `larger than ${low.val}` : high ? `smaller than ${high.val}` : '';
      lines = stop ? [found.side === 'right' ? 'low' : 'high', ...found.side === 'left' && low ? ['low'] : []] : [go, ...high ? ['high'] : [], ...low ? ['low'] : []];
      say = !has ? `${here} is at the top, so it has no limits.` : stop ? `${here} has to be ${has}. But it is not, so this is no search tree.` : odd ? `${here} has to be ${has}. But it is ${w(BAD, 'equal')} to ${w(BAD, flaw.limit.val)}, and this version lets that pass.` : `${here} has to be ${has}, and it is.`;
    }
    step([...lines, limits ? 'fits' : 'root', ...from], say, { depth, on: order ? 2 : 1, ids: [node.id, ...ids], bad: odd, trays: limits ? trays : {} });
    delete vars.now;
    if (stop) return;
    if (left && !order) { visit(left, 'left', low, node); if (over) return; }
    if (other) { visit(other, 'right', node, high); if (over) return; }
    path.pop();
    open.back();
    if (open.size) open.paint(KEPT);
    tape.close(bars.pop());
  };
  visit(root, limits ? 'first' : null);
  // a wrong number ends all calls at once
  while (open.size) open.back();
  bars.forEach(tape.close);

  for (const key of Object.keys(vars)) delete vars[key];
  const last = limits ? 'first' : answer ? 'right' : order ? 'check' : found.side === 'left' ? 'low' : 'high', wrong = near || equal ? found || flaw : flaw;
  vars[last] = `${answer}`;
  path.length = 0;
  const pair = answer && !flaw ? [] : order ? [sorted[twin], sorted[twin - 1]] : [wrong.node, wrong.limit];
  nodes.forEach(node => { at[node.id].lane = pair.length ? pair.includes(node) ? right ? KEPT : BAD : IN : KEPT; });
  if (row) row.nodes.forEach((node, i) => { at[row.ids[i]].lane = pair.length ? pair.includes(node) ? KEPT : DONE : KEPT; });
  step([last], !right ? `Wrong answer: ${w(BAD, 'true')}. But ${w(BAD, flaw.node.val)} is on the ${flaw.side} side of ${w(BAD, flaw.limit.val)}, and not ${less(flaw.side)}.`
    : near || equal ? answer ? 'Right by luck: this is a search tree, so there was nothing to miss.' : `Right by luck: this version has found a wrong number, ${w(KEPT, found.node.val)}. So this is no search tree.`
    : answer ? `Done. Every number is ${order ? 'larger than the one before it' : 'between its limits'}, so this is a search tree.` : order ? `Done. In order, ${w(KEPT, sorted[twin].val)} comes after ${w(KEPT, sorted[twin - 1].val)}, but is not larger. So the answer is false.` : `Done. ${w(KEPT, flaw.node.val)} is on the ${flaw.side} side of ${w(KEPT, flaw.limit.val)}, but not ${less(flaw.side)}. So the answer is false.`,
    { bad: !right, trays: pair.length && !order ? { 0: [part(wrong.limit, right ? KEPT : BAD)] } : {} });
  tape.close(whole);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board: { close: 22, sheets: [{ name: 'tree', ...tree.room }, { name: 'calls', ...open.sheet, beside: true }, ...order ? [{ name: 'in order', ...row.sheet }] : []] }, answer, right };
}
