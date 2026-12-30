/* Construct Binary Tree from Preorder and Inorder Traversal, with no drawing in this file. trace(kind, { pre, mid }) runs the real algorithm on both rows of
   numbers, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { split: {}, stack: {}, size: {}, right: {} };

const splitJava = kind => `import java.util.*;

class Solution {
    private final Map<Integer, Integer> place = new HashMap<>();§place

    public TreeNode buildTree(int[] preorder, int[] inorder) {§root
        for (int i = 0; i < inorder.length; i++) place.put(inorder[i], i);§put
        return build(preorder, 0, 0, inorder.length - 1);§start
    }

    // The tree of inorder[low] to inorder[high], and preorder[first] is its root
    private TreeNode build(int[] preorder, int first, int low, int high) {§visit
        if (low > high) return null;§none
        TreeNode node = new TreeNode(preorder[first]);§make
        int mid = place.get(node.val);§mid
${kind === 'size' ? `        // Mistake: this also counts what is in front of low
        int left = mid;§count` : `        // How many numbers are on the left side
        int left = mid - low;§count`}
        node.left = build(preorder, first + 1, low, mid - 1);§left
        node.right = build(preorder, first + 1 + left, mid + 1, high);§right
        return node;§ret
    }
}`;
const rightJava = `import java.util.*;

class Solution {
    private final Map<Integer, Integer> place = new HashMap<>();§place
    private int next = 0;§next

    public TreeNode buildTree(int[] preorder, int[] inorder) {§root
        for (int i = 0; i < inorder.length; i++) place.put(inorder[i], i);§put
        return build(preorder, 0, inorder.length - 1);§start
    }

    // The tree of inorder[low] to inorder[high]
    private TreeNode build(int[] preorder, int low, int high) {§visit
        if (low > high) return null;§none
        TreeNode node = new TreeNode(preorder[next++]);§make
        int mid = place.get(node.val);§mid
        // Mistake: in preorder, the left side comes first
        node.right = build(preorder, mid + 1, high);§right
        node.left = build(preorder, low, mid - 1);§left
        return node;§ret
    }
}`;
const stackJava = `import java.util.*;

class Solution {
    public TreeNode buildTree(int[] preorder, int[] inorder) {§root
        TreeNode root = new TreeNode(preorder[0]);§make
        Deque<TreeNode> stack = new ArrayDeque<>(List.of(root));§stack
        int i = 0;§zero
        for (int k = 1; k < preorder.length; k++) {§loop
            TreeNode node = new TreeNode(preorder[k]), up = stack.peek();§next
            if (up.val != inorder[i]) up.left = node;§left
            else {
                // Nothing more comes on the left of these, so it hangs on the right of the last one
                while (!stack.isEmpty() && stack.peek().val == inorder[i]) {§while
                    up = stack.pop();§pop
                    i++;§more
                }
                up.right = node;§right
            }
            stack.push(node);§push
        }
        return root;§ret
    }
}`;
const listing = kind => javaLines(kind === 'stack' ? stackJava : kind === 'right' ? rightJava : splitJava(kind));

// the right tree of both rows, as a list. And whether there is one: whatever is on the left in inorder has to come first in preorder
const treeOfRows = (pre, mid) => { const build = (from, low, high) => { if (low > high) return null; const at = mid.indexOf(pre[from]); return at < low || at > high ? undefined : [pre[from], build(from + 1, low, at - 1), build(from + 1 + at - low, at + 1, high)]; }; return build(0, 0, mid.length - 1); };
const fitRows = shape => shape === null || shape !== undefined && fitRows(shape[1]) && fitRows(shape[2]);

function trace(kind, { pre, mid: ino }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), n = pre.length, stacked = kind === 'stack', first = kind === 'right';
  const plain = shape => shape && { val: shape[0], left: plain(shape[1]), right: plain(shape[2]) }, want = plain(treeOfRows(pre, ino)), wantList = JSON.stringify(treeList(want));
  // what a version makes, call by call: { val, from, low, high, at, left, right }, or nothing for a place that is not in preorder
  let next = 0, broken = false, calls = 0;
  const build = (from, low, high, up, side) => {
    if (low > high || broken) return null;
    const k = first ? next++ : from, val = pre[k], node = { val, from: k, low, high, left: null, right: null, up, side, deep: up ? up.deep + 1 : 0, at: ino.indexOf(val) };
    calls++;
    if (val === undefined || calls > 200) { broken = true; node.missing = true; return node; }
    const left = kind === 'size' ? node.at : node.at - low;
    if (first) { node.right = build(0, node.at + 1, high, node, 'right'); node.left = build(0, low, node.at - 1, node, 'left'); }
    else { node.left = build(k + 1, low, node.at - 1, node, 'left'); node.right = build(k + 1 + left, node.at + 1, high, node, 'right'); }
    return node;
  };
  const made = stacked ? (function copy(node, up) { return node && (node.up = up, node.deep = up ? up.deep + 1 : 0, node.low = 0, node.high = 0, node.at = ino.indexOf(node.val), node.from = pre.indexOf(node.val), copy(node.left, node), copy(node.right, node), node); })(want, null) : build(0, 0, n - 1, null, null);
  const all = everyNode(made), real = all.filter(node => !node.missing), order = [...all].sort((a, b) => a.from - b.from), answer = broken ? null : treeList(made), right = !broken && JSON.stringify(answer) === wantList;
  // two blocks for every number, one in each row, and the nodes that come out of the first row
  const wide = Math.max(n, 5), PRE = 1, INO = 2, shift = (wide - n) / 2, tops = pre.map((v, i) => tape.add(v, { sheet: PRE, col: shift + i })), lows = ino.map((v, i) => tape.add(v, { sheet: INO, col: shift + i }));
  const seats = seatTree(made), tree = makeTree(tape, 0, [made, ...real.filter(node => node !== made)], { hidden: true, wide }), done = new Set, path = [], print = pre.map((_, i) => [shift + i, i]);
  const board = { close: 24, sheets: [{ name: 'tree', ...tree.room }, { name: 'preorder', cols: wide, print }, { name: 'inorder', cols: wide, print }] };
  let count1 = 0, told = right;
  const step = (lines, say, more) => snap(lines, say, { made: count1, deep: Math.max(0, ...[...done].map(({ deep }) => deep + 1)), edges: tree.edges(node => path.includes(node) && path.includes(node.up) ? [KEPT] : [IN]), ...more });
  const paint = () => { for (const node of real) at[node.id].lane = path.includes(node) ? KEPT : done.has(node) ? DONE : IN; }, range = (low, high, lane = KEPT) => low <= high ? { trays: { [INO]: [[lane, shift + Math.max(0, low), shift + Math.min(n - 1, high) + 1]] } } : {};
  // a node comes out of its number in preorder
  const show = (node, lane) => { const before = tape.steps.at(-1); if (before) before.at[node.id] = { ...at[tops[node.from]], gone: true }; at[node.id].gone = false; done.add(node); count1++; paint(); at[node.id].lane = lane; };
  function finish() {
    for (const key of Object.keys(vars)) delete vars[key];
    vars.ret = `[${answer.map(String).join(', ')}]`;
    path.length = 0;
    const fits = (node, good) => { if (!node) return []; const ok = !!good && good.val === node.val; return [...ok ? [] : [node], ...fits(node.left, ok ? good.left : null), ...fits(node.right, ok ? good.right : null)]; }, off = fits(made, want);
    real.forEach(node => { at[node.id].lane = off.includes(node) ? BAD : KEPT; });
    for (const id of [...tops, ...lows]) at[id].lane = DONE;
    step(['ret'], right ? `${stacked || kind === 'split' ? 'Done. ' : `Right by luck: ${first ? 'no node has two sides' : 'nothing came in front of a right side'}. `}Both rows are the rows of this tree.` : `Wrong answer: ${w(BAD, off[0].val)} is in the wrong place. Read from left to right, this tree is not inorder.`, { bad: !right });
    return end({ answer, right });
  }
  const end = more => { tape.close(whole); return { kind, pre, mid: ino, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: null, right: false, broken, ...more }; };

  step(['root'], 'Preorder has a node before its two sides, and inorder has it between them. Which tree is it?');

  if (stacked) {
    const stack = makeQueue(tape, 3), items = [], push = node => { items.push(node); return stack.push(node.id, node, { lane: KEPT }); }, find = v => real.find(({ val }) => val === v), root = find(pre[0]);
    board.sheets.push({ name: 'stack', cols: 2, start: 1 });
    let i = 0, most = 1;
    const say = k => { vars.zero = `i = ${i}`; vars.stack = `[${[...items].reverse().map(({ val }) => val).join(', ')}]`; if (k) vars.loop = `k = ${k}`; };
    at[tops[0]].lane = NOW;
    show(root, NOW);
    let id = push(root);
    at[lows[0]].lane = KEPT;
    say(0);
    step(['zero', 'stack', 'make'], `${w(NOW, root.val)} is the first in preorder, so it is the root. The left end of the tree is ${w(KEPT, ino[0])}.`, { on: PRE, ids: [root.id, tops[0], id] });
    for (let k = 1; k < n; k++) {
      const bar = tape.open(NOW, 1), node = find(pre[k]), popped = [];
      let up = items.at(-1);
      tops.forEach((id, j) => { at[id].lane = j < k ? DONE : j === k ? NOW : IN; });
      if (up.val === ino[i]) while (items.length && items.at(-1).val === ino[i]) {
        up = items.pop(); popped.push(up);
        const gone = stack.items.pop();
        gone.ids.forEach(id => Object.assign(at[id], { ...at[up.id], gone: true }));
        i++;
      }
      path.splice(0, path.length, ...items, up);
      show(node, NOW);
      at[up.id].lane = KEPT;
      id = push(node);
      most = Math.max(most, items.length);
      lows.forEach((id, j) => { at[id].lane = j < i ? DONE : j === i ? KEPT : IN; });
      say(k);
      vars.next = `node = ${node.val}, up = ${up.val}`;
      step(popped.length ? ['push', 'right', 'more', 'pop', 'while', 'next', 'loop'] : ['push', 'left', 'next', 'loop'], popped.length ? `${popped.length > 4 ? `These ${popped.length} numbers` : popped.map(({ val }) => val).join(' ')} ${popped.length === 1 ? 'comes' : 'come'} next in inorder. So ${popped.length === 1 ? 'it is' : 'they are'} done, and ${w(NOW, node.val)} goes to the right of ${w(KEPT, up.val)}.` : `The left end, ${w(KEPT, ino[i])}, has not come yet. So ${w(NOW, node.val)} goes to the left of ${w(KEPT, up.val)}.`, { on: PRE, ids: [node.id, up.id, tops[k], id] });
      tape.close(bar);
    }
    board.sheets[3].cols = Math.max(2, most);
    // the ones that are still on the stack leave with the last step
    stack.items.forEach(({ ids }) => ids.forEach(id => { at[id].lane = DONE; }));
    return finish();
  }

  vars.put = count(n, 'place');
  const visit = (node, line) => {
    const { val, low, high, from, missing } = node, depth = path.length + 1, bar = tape.open(NOW, depth), numbers = high - low + 1, stray = !missing && (node.at < low || node.at > high), odd = stray && !told, late = !told && missing;
    if (odd || late) { told = true; bar.lane = BAD; }
    tops.forEach((id, i) => { at[id].lane = i === from ? stray ? BAD : NOW : real.some(one => done.has(one) && one.from === i) ? DONE : IN; });
    lows.forEach((id, i) => { at[id].lane = i === node.at ? stray ? BAD : NOW : i >= low && i <= high ? KEPT : IN; });
    vars.visit = first ? `low = ${low}, high = ${high}` : `first = ${from}, low = ${low}, high = ${high}`;
    if (first) vars.next = `next = ${from + 1}`;
    if (missing) {
      paint();
      bar.lane = BAD;
      for (const key of ['make', 'mid', 'count']) delete vars[key];
      const ids = lows.slice(Math.max(0, low), high + 1);
      if (late) step(['visit', line], `${numbers === 1 ? 'One number is' : `${numbers} numbers are`} still missing here. But preorder ${w(BAD, `ends before place ${from}`)}.`, { depth, on: PRE, bad: true, ids, ...range(low, high, BAD) });
      step(['make', 'visit'], `There is ${w(BAD, `no place ${from}`)} in preorder, so Java stops with ${w(BAD, 'an error')}.`, { depth, on: PRE, bad: true, ids: tops });
      tape.close(bar);
      return false;
    }
    path.push(node);
    show(node, stray ? BAD : NOW);
    vars.make = `node = ${val}`; vars.mid = `mid = ${node.at}`;
    if (!first) vars.count = `left = ${kind === 'size' ? node.at : node.at - low}`;
    const left = node.at - low, other = high - node.at;
    step([...first ? ['mid'] : ['count', 'mid'], 'make', 'visit', line], odd ? first ? `Next in preorder is ${w(BAD, val)}. But that is from the left side, and ${w(BAD, 'the left side comes first')}.` : `Place ${from} of preorder has ${w(BAD, val)}. But that is ${w(BAD, numbers === 1 ? 'not the number' : `not one of the ${numbers} numbers`)} that should come here.`
      : stray ? `The next one is ${w(BAD, val)}, which does not belong here either.` : `${w(NOW, val)} is ${node.up ? 'the root here' : 'the root'}. In inorder, ${left || other ? `${left ? count(left, 'number is', 'numbers are') : 'nothing is'} on its left, and ${other ? other : 'nothing'} on its right` : 'nothing else is left, so it is a leaf'}.`, { depth, on: INO, ids: [node.id, tops[from], ...lows.slice(Math.max(0, low), high + 1)], bad: odd, ...range(low, high, odd ? BAD : KEPT) });
    for (const [kid, side] of first ? [[node.right, 'right'], [node.left, 'left']] : [[node.left, 'left'], [node.right, 'right']]) if (kid && !visit(kid, side)) { tape.close(bar); return false; }
    path.pop();
    tape.close(bar);
    return true;
  };
  return visit(made, 'start') ? finish() : end();
}
