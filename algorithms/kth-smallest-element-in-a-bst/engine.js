/* Kth Smallest Element in a BST, with no drawing in this file. trace(kind, { list, k }) runs the real algorithm on the tree that LeetCode writes as this list,
   and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { stack: {}, count: {}, front: {}, same: {} };

const stackJava = `import java.util.*;

class Solution {
    public int kthSmallest(TreeNode root, int k) {§root
        Deque<TreeNode> stack = new ArrayDeque<>();§stack
        while (true) {§loop
            for (; root != null; root = root.left) stack.push(root);§push
            root = stack.pop();§pop
            if (--k == 0) return root.val;§found
            root = root.right;§right
        }
    }
}`;
const frontJava = `import java.util.*;

class Solution {
    public int kthSmallest(TreeNode root, int k) {§root
        Deque<TreeNode> stack = new ArrayDeque<>();§stack
        stack.push(root);§first
        while (true) {§loop
            root = stack.pop();§pop
            // Mistake: all on its left is smaller, and has to come first
            if (--k == 0) return root.val;§found
            if (root.right != null) stack.push(root.right);§right
            if (root.left != null) stack.push(root.left);§left
        }
    }
}`;
const countJava = kind => `class Solution {
    public int kthSmallest(TreeNode root, int k) {§root
        int left = count(root.left);§count
        if (k <= left) return kthSmallest(root.left, k);§left
        if (k == left + 1) return root.val;§found
${kind === 'same' ? `        // Mistake: those on the left and the root come before all of these
        return kthSmallest(root.right, k);§right` : `        // Those on the left and the root come before all of these
        return kthSmallest(root.right, k - left - 1);§right`}
    }

    private int count(TreeNode node) {
        return node == null ? 0 : count(node.left) + 1 + count(node.right);
    }
}`;
const listing = kind => javaLines(kind === 'stack' ? stackJava : kind === 'front' ? frontJava : countJava(kind));

function trace(kind, { list, k }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), sums = kind === 'count' || kind === 'same', front = kind === 'front', same = kind === 'same', nodes = treeOf(list), tree = makeTree(tape, 0, nodes, { seats: seatOrder(nodes), wide: 4 }), { root } = tree, sorted = inOrder(root);
  const want = sorted[k - 1], size = node => everyNode(node).length, walk = sums ? null : makeWalk(tape, tree), search = sums ? makeDescent(tape, tree) : null, cells = sums ? makeCells(tape, 1, ['k', 'left']) : null, ranks = sorted.map((node, i) => [at[node.id].col, i + 1]);
  // what this version returns: number k with every node before its sides, or what the wrong k leads to
  let answer = front ? everyNode(root)[k - 1] : want;
  if (same) for (answer = root; answer; ) { const left = size(answer.left); if (k === left + 1) break; answer = k <= left ? answer.left : answer.right; }
  const right = answer === want;
  let told = right, counted = 0, seen = 0;
  const step = (lines, say, more) => snap(lines, say, { counted, seen, edges: tree.edges(), ...more });
  const end = () => {
    tape.close(whole);
    return { kind, list, k, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board: { close: 22, sheets: sums ? [{ name: 'tree', ...tree.room, print: ranks }, { ...cells.sheet, start: 1 }] : [{ name: 'tree', ...tree.room }, ...walk.sheets.map((sheet, i) => i ? { ...sheet, name: 'counted', print: ranks } : sheet)] }, answer: answer ? answer.val : null, right, broken: !answer };
  };
  function finish() {
    for (const name of Object.keys(vars)) delete vars[name];
    vars.found = `${answer.val}`;
    nodes.forEach(node => { at[node.id].lane = node === answer ? right ? KEPT : BAD : node === want ? KEPT : IN; });
    if (walk) walk.row.nodes.forEach((node, i) => { at[walk.row.ids[i]].lane = node === answer ? right ? KEPT : BAD : DONE; });
    step(['found'], right ? front ? `Right by luck: ${w(KEPT, want.val)} is number ${k} in the right order too.` : `${same ? 'Right by luck: the search never went to the right. ' : 'Done. '}${w(KEPT, want.val)} is number ${k} in order.` : `Wrong answer: ${w(BAD, answer.val)} is number ${sorted.indexOf(answer) + 1} in order. Number ${k} is ${w(KEPT, want.val)}.`, { bad: !right });
    return end();
  }

  step(['root'], `Which one is number ${k} if all numbers stand in order, from the smallest to the largest?`);

  if (sums) {
    const bars = [];
    let rest = k, last = null;
    for (let node = root; ;) {
      const { val } = node, left = size(node.left), found = rest === left + 1, where = rest <= left ? 'left' : 'right', next = found ? null : node[where], odd = !told && where === 'right' && !found, bar = tape.open(odd ? BAD : where === 'left' || found ? NOW : KEPT, bars.length + 1), look = search.look(node, next, odd ? BAD : NOW), here = w(odd ? BAD : NOW, val), then = same || where === 'left' ? rest : rest - left - 1;
      bars.push(bar);
      seen++;
      if (found) counted = k; else if (where === 'right') counted += left + 1;
      told ||= odd;
      cells.set('k', rest, NOW); cells.set('left', left, KEPT);
      vars.root = `root = ${val}, k = ${rest}`; vars.count = `left = ${left}`;
      if (found) vars.found = `${val}`; else vars[where] = `k = ${then}`;
      const many = left ? `${count(left, 'number')} ${left === 1 ? 'is' : 'are'}` : 'Nothing is';
      step([found ? 'found' : where, 'count', 'root', ...last ? [last] : []], found ? `${many} on the left of ${here}, so ${val} itself is number ${rest}${bars.length > 1 ? ' here' : ''}.`
        : where === 'left' ? `${many} on the left of ${here}, so ${left === 1 ? `that is number ${rest}` : `number ${rest} has to be one of them`}.`
        : odd ? `${count(left + 1, 'number')} ${left ? 'come' : 'comes'} before the right side of ${here}. But this version ${w(BAD, `still looks for number ${rest}`)} there.`
        : same ? `This version looks for number ${rest} on the right of ${here} too.` : `${count(left + 1, 'number')} ${left ? 'come' : 'comes'} before the right side of ${here}. So number ${rest} here is number ${then} over there.`,
        { ...look, ids: [...look.ids, cells.ids.k, cells.ids.left], depth: bars.length, bad: odd });
      delete vars[where];
      if (found) break;
      if (!next) {
        at[node.id].lane = BAD;
        vars[where] = `k = ${then}`;
        step([where, 'root'], `Nothing is on the right of ${w(BAD, val)}. So root is null in the next call, and Java stops with ${w(BAD, 'an error')}.`, { bad: true, ids: [node.id], depth: bars.length });
        bars.forEach(tape.close);
        return end();
      }
      rest = then;
      last = where;
      node = next;
    }
    bars.forEach(tape.close);
    return finish();
  }

  const shift = at[sorted[0].id].col;
  let node = root;
  if (front) {
    walk.add(root);
    walk.paint();
    vars.stack = walk.text;
    step(['first', 'stack'], `${w(KEPT, root.val)} goes on the stack.`, { on: 1, ids: [root.id, ...walk.ids] });
    node = null;
  }
  for (;;) {
    if (node) {
      const bar = tape.open(KEPT, 1), all = walk.push(node);
      vars.stack = walk.text;
      delete vars.pop;
      step(['push', 'loop', 'stack'], `${all.map(({ val }) => w(KEPT, val)).join(' ')} ${all.length === 1 ? 'goes' : 'go'} on the stack. ${all.length === 1 ? 'Nothing is on its left' : 'Each has the next one on its left'}.`, { on: 1, ids: [...all.map(({ id }) => id), ...walk.ids] });
      tape.close(bar);
    }
    const now = walk.pop(), smaller = size(now.left), odd = !told && smaller > 0, bar = tape.open(odd ? BAD : NOW, 1), found = ++counted === k, copy = walk.row.ids.at(-1);
    seen++;
    if (front) {
      at[copy].col = shift + counted - 1;             // side by side, in the order in which they are counted
      if (!found) for (const side of [now.right, now.left]) if (side) walk.add(side);
      walk.paint(now, odd ? BAD : NOW);
    }
    told ||= odd;
    const here = w(odd ? BAD : NOW, now.val), kids = front && !found ? [now.right && 'right', now.left && 'left'].filter(Boolean) : [];
    vars.stack = walk.text; vars.pop = `root = ${now.val}`; vars.found = found ? `${now.val}` : `k = ${k - counted}`;
    step([found ? 'found' : front ? kids.at(-1) || 'found' : 'right', ...kids.slice(0, -1), 'found', 'pop', 'loop'], odd ? `${here} is counted as number ${counted}. But ${w(BAD, smaller === 1 ? `${now.left.val} on its left` : `the ${smaller} numbers on its left`)} ${smaller === 1 ? 'is' : 'are'} smaller.`
      : front ? `${here} is counted as number ${counted}${found ? ', so this version returns it' : kids.length === 2 ? '. Its two sides go on the stack, the left one on top' : kids.length ? `. Its ${kids[0]} side goes on the stack` : ''}.` : `${here} comes next in order, as number ${counted}. ${found ? 'So this is the answer' : `So k is ${k - counted} now`}.`, { on: 2, ids: [now.id, copy], bad: odd });
    tape.close(bar);
    if (found) return finish();
    node = front ? null : now.right;
  }
}
