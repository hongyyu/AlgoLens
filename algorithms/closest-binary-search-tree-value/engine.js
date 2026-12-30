/* Closest Binary Search Tree Value, with no drawing in this file. trace(kind, { list, target }) runs the real algorithm on the tree that LeetCode writes as
   this list, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { walk: {}, order: {}, last: {}, cut: {} };

const walkJava = `class Solution {
    public int closestValue(TreeNode root, double target) {§root
        int closest = root.val;§first
        while (root != null) {§loop
            double now = Math.abs(root.val - target), best = Math.abs(closest - target);§now
            // If both are equally close, the smaller one counts
            if (now < best || now == best && root.val < closest) closest = root.val;§closer
            root = target < root.val ? root.left : root.right;§go
        }
        return closest;§ret
    }
}`;
const cutJava = `class Solution {
    public int closestValue(TreeNode root, double target) {§root
        // Mistake: this cuts off what comes after the point
        int goal = (int) target, closest = root.val;§first
        while (root != null) {§loop
            int now = Math.abs(root.val - goal), best = Math.abs(closest - goal);§now
            if (now < best || now == best && root.val < closest) closest = root.val;§closer
            root = goal < root.val ? root.left : root.right;§go
        }
        return closest;§ret
    }
}`;
const lastJava = `class Solution {
    public int closestValue(TreeNode root, double target) {§root
        int closest = root.val;§first
        while (root != null) {§loop
            // Mistake: the last one on the way is not always the closest
            closest = root.val;§closer
            root = target < root.val ? root.left : root.right;§go
        }
        return closest;§ret
    }
}`;
const orderJava = `import java.util.*;

class Solution {
    public int closestValue(TreeNode root, double target) {§root
        Deque<TreeNode> stack = new ArrayDeque<>();§stack
        TreeNode before = null;§none
        while (root != null || !stack.isEmpty()) {§loop
            for (; root != null; root = root.left) stack.push(root);§push
            root = stack.pop();§pop
            // The first one that is not smaller, or the one before it
            if (root.val >= target) return before == null || root.val - target < target - before.val ? root.val : before.val;§past
            before = root;§before
            root = root.right;§right
        }
        return before.val;§ret
    }
}`;
const listing = kind => javaLines(kind === 'walk' ? walkJava : kind === 'cut' ? cutJava : kind === 'last' ? lastJava : orderJava);

// as short as it can be written, because 8 - 7.6 is 0.40000000000000036
const plain = (v, digits = 6) => String(+v.toFixed(digits));
// of two that are equally close, the smaller one is closer
const nearer = (a, b, goal) => { const [x, y] = [a, b].map(({ val }) => Math.abs(val - goal)); return x < y || x === y && a.val < b.val; };

function trace(kind, { list, target }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), order = kind === 'order', cut = kind === 'cut', last = kind === 'last', nodes = treeOf(list), tree = makeTree(tape, 0, nodes, { seats: seatOrder(nodes), wide: 3 }), { root } = tree, sorted = inOrder(root);
  const search = makeDescent(tape, tree), walk = order ? makeWalk(tape, tree) : null, cells = order ? null : makeCells(tape, 1, cut ? ['goal', 'closest', 'away'] : ['closest', 'away']), goal = cut ? Math.trunc(target) : target, away = (node, from = target) => plain(Math.abs(node.val - from)), want = nodes.reduce((best, node) => nearer(node, best, target) ? node : best);
  // where the pane stands for a number: between two columns, or in the middle of the one that has this number
  const place = v => { const k = sorted.findIndex(({ val }) => val >= v); return k < 0 ? at[sorted.at(-1).id].col + 1 : at[sorted[k].id].col + (sorted[k].val === v ? .5 : 0); };
  let closest = null, line = place(target), told = false;
  const step = (lines, say, { tags = [], ...more } = {}) => snap(lines, say, { seen: order ? walk.row.nodes.length : search.seen, closest: closest && closest.val, away: closest && away(closest), line, edges: tree.edges(), tags: [{ name: line === place(target) ? 'target' : 'goal', id: 'fence', side: 'up', lane: IN }, ...tags], ...more });
  function finish(key = 'ret') {
    const right = closest === want, far = away(want), twin = nodes.find(node => node !== want && away(node) === far);
    for (const name of Object.keys(vars)) delete vars[name];
    vars[key] = `${closest.val}`;
    line = place(target);
    nodes.forEach(node => { at[node.id].lane = node === closest ? right ? KEPT : BAD : node === want ? KEPT : IN; });
    if (cells) { cells.set('closest', closest.val, right ? KEPT : BAD); cells.set('away', plain(+away(closest), 2), right ? KEPT : BAD); }
    else walk.row.nodes.forEach((node, i) => { at[walk.row.ids[i]].lane = node === closest ? KEPT : DONE; });
    step([key], right ? `${last || cut ? 'Right by luck: ' : 'Done. '}${w(KEPT, want.val)} is ${twin ? `${far} away, and so is ${twin.val}. The smaller one of them counts` : far === '0' ? 'the target itself' : `the closest to ${plain(target)}, only ${far} away`}.`
      : `Wrong answer: ${w(BAD, closest.val)} is ${away(closest)} away from ${plain(target)}. But ${w(KEPT, want.val)} is ${far === away(closest) ? 'just as close, and smaller' : `only ${far} away`}.`, { bad: !right });
    tape.close(whole);
    return { kind, list, target, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board: { close: 22, fence: [1], sheets: [{ name: 'tree', ...tree.room }, ...order ? walk.sheets : [{ ...cells.sheet, start: 1 }]] }, answer: closest.val, right, far };
  }

  step(['root'], `Which number is the closest to ${plain(target)}? The pane shows where that would stand.`);

  if (order) {
    let node = root, before = null;
    for (;;) {
      if (node) {
        const bar = tape.open(KEPT, 1), all = walk.push(node);
        vars.stack = walk.text;
        delete vars.pop;
        step(['push', 'loop', 'stack'], `${all.map(({ val }) => w(KEPT, val)).join(' ')} ${all.length === 1 ? 'goes' : 'go'} on the stack. ${all.length === 1 ? 'Nothing is on its left' : 'Each has the next one on its left'}.`, { on: 1, ids: [...all.map(({ id }) => id), ...walk.ids] });
        tape.close(bar);
      }
      if (!walk.size) return finish();
      const bar = tape.open(NOW, 1), now = walk.pop(), past = now.val >= target;
      if (!before || !past || nearer(now, before, target)) closest = now;
      vars.stack = walk.text; vars.pop = `root = ${now.val}`;
      if (before) vars.before = `before = ${before.val}`;
      if (past) vars.past = `${closest.val}`; else vars.before = `before = ${now.val}`;
      step([past ? 'past' : 'before', 'pop', 'loop'], !past ? `${w(NOW, now.val)} is next in order. It is smaller than ${plain(target)}, so a closer one can still come.`
        : !before ? `${w(NOW, now.val)} is the first one, and not smaller than ${plain(target)}. So nothing can be closer.` : `${w(NOW, now.val)} is the first that is not smaller. It is ${away(now)} away, and ${before.val} before it ${away(before)}.`, { on: 2, ids: [now.id, walk.row.ids.at(-1)] });
      tape.close(bar);
      if (past) return finish('past');
      before = now;
      node = now.right;
    }
  }

  if (cut) {
    told = nearer(want, want, goal) || nodes.every(node => node === want || !nearer(node, want, goal));      // it does not matter
    line = place(goal);
    cells.set('goal', goal, told ? KEPT : BAD);
    vars.first = `goal = ${goal}`;
    step(['first'], goal === target ? `${plain(target)} has nothing after the point, so nothing is cut off.` : `This version ${told ? 'cuts off' : w(BAD, 'cuts off')} what comes after the point. So it looks for the closest to ${w(told ? KEPT : BAD, goal)}.`, { on: 1, bad: !told });
    told = true;
  }
  const lost = !last || sorted.length === 1;
  for (let node = root; node;) {
    const where = goal < node.val ? 'left' : 'right', next = node[where], look = search.look(node, next), first = !closest, better = first || last || nearer(node, closest, goal), odd = last && !told && closest === want && node !== want, bar = tape.open(odd ? BAD : where === 'left' ? NOW : KEPT, 1), old = closest;
    if (better) closest = node; else at[closest.id].lane = KEPT;                      // it can still be the answer
    if (odd) { told = true; at[node.id].lane = BAD; }
    cells.set('closest', closest.val, better ? odd ? BAD : NOW : KEPT);
    cells.set('away', plain(+away(closest, goal), 2), better ? odd ? BAD : NOW : KEPT);
    if (cut) vars.first = `goal = ${goal}, closest = ${closest.val}`; else vars.first = `closest = ${closest.val}`;
    if (!last) vars.now = `now = ${away(node, goal)}, best = ${away(old || node, goal)}`;
    vars.closer = `closest = ${closest.val}`;
    vars.go = `root = ${next ? next.val : 'null'}`;
    const far = away(node, goal), turn = goal === node.val ? '' : `${plain(goal)} is ${goal < node.val ? 'smaller' : 'larger'}, ${next ? `so it goes to the ${where}` : `but nothing is on its ${where}`}.`;
    step(['go', 'closer', ...last ? [] : ['now'], 'loop', ...first ? ['first'] : []], odd ? `${w(BAD, node.val)} takes the place of ${want.val}, because it comes later. But ${w(BAD, `${want.val} is closer`)}.` : last ? `${w(NOW, node.val)} is the last one so far, so it is kept. ${turn}`.trim() : far === '0' ? `This is ${w(NOW, node.val)} itself, so nothing can be closer${next ? '. But the loop still goes on' : ''}.` : `${w(NOW, node.val)} is ${far} away${better ? ', the closest so far' : ''}. ${turn}`,
      { ...look, on: 0, tags: [{ name: 'root', id: node.id, side: 'up', lane: NOW }], bad: odd });
    tape.close(bar);
    node = next;
  }
  return finish();
}
