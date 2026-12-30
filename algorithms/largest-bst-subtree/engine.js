/* Largest BST Subtree, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the tree that LeetCode writes as this list, and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { once: {}, each: {}, near: {}, part: {} };

const onceJava = `class Solution {
    private int best = 0;§best

    public int largestBSTSubtree(TreeNode root) {§root
        check(root);§first
        return best;§end
    }

    // The smallest number, the largest one and how many there are, or null if this is no search tree
    private int[] check(TreeNode node) {§visit
        if (node == null) return new int[] { Integer.MAX_VALUE, Integer.MIN_VALUE, 0 };§none
        int[] left = check(node.left);§left
        int[] right = check(node.right);§right
        if (left == null || right == null) return null;§broken
        if (node.val <= left[1] || node.val >= right[0]) return null;§unfit
        int size = left[2] + 1 + right[2];§size
        best = Math.max(best, size);§more
        return new int[] { Math.min(left[0], node.val), Math.max(right[1], node.val), size };§ret
    }
}`;
const eachJava = `class Solution {
    public int largestBSTSubtree(TreeNode root) {§root
        if (root == null) return 0;§none
        if (fits(root, null, null)) return count(root);§fits
        return Math.max(largestBSTSubtree(root.left), largestBSTSubtree(root.right));§below
    }

    private boolean fits(TreeNode node, Integer low, Integer high) {
        if (node == null) return true;
        if (low != null && node.val <= low || high != null && node.val >= high) return false;
        return fits(node.left, low, node.val) && fits(node.right, node.val, high);
    }

    private int count(TreeNode node) {
        return node == null ? 0 : count(node.left) + 1 + count(node.right);
    }
}`;
const nearJava = `class Solution {
    private int best = 0;§best

    public int largestBSTSubtree(TreeNode root) {§root
        check(root);§first
        return best;§end
    }

    // How many nodes there are from this one down, or -1 if this is no search tree
    private int check(TreeNode node) {§visit
        if (node == null) return 0;§none
        int left = check(node.left);§left
        int right = check(node.right);§right
        if (left < 0 || right < 0) return -1;§broken
        // Mistake: everything on both sides has to fit, and not only the children
        if (node.left != null && node.left.val >= node.val) return -1;§unfit
        if (node.right != null && node.right.val <= node.val) return -1;§unfit2
        int size = left + 1 + right;§size
        best = Math.max(best, size);§more
        return size;§ret
    }
}`;
const partJava = `class Solution {
    private static final int[] NOTHING = { Integer.MAX_VALUE, Integer.MIN_VALUE, 0 };
    private int best = 0;§best

    public int largestBSTSubtree(TreeNode root) {§root
        check(root);§first
        return best;§end
    }

    // The smallest number, the largest one and how many there are
    private int[] check(TreeNode node) {§visit
        if (node == null) return NOTHING;§none
        int[] left = check(node.left);§left
        int[] right = check(node.right);§right
        // Mistake: a subtree has everything below its root
        if (node.val <= left[1]) left = NOTHING;§unfit
        if (node.val >= right[0]) right = NOTHING;§unfit2
        int size = left[2] + 1 + right[2];§size
        best = Math.max(best, size);§more
        return new int[] { Math.min(left[0], node.val), Math.max(right[1], node.val), size };§ret
    }
}`;
const listing = kind => javaLines({ once: onceJava, each: eachJava, near: nearJava, part: partJava }[kind]);

// what each version makes of a node with all that is below it: the smallest number, the largest one, how many there are, and whether that is a search tree.
// flaw is the first number that does not fit, with its side, and out are the sides that are left out
function judge(kind, node, facts = new Map) {
  const { val, left, right } = node, near = kind === 'near', [a, b] = [left, right].map(kid => kid && (judge(kind, kid, facts), facts.get(kid)));
  const low = a && (near ? left.val : a.high) >= val ? { side: 'left', val: near ? left.val : a.high } : null, high = b && (near ? right.val : b.low) <= val ? { side: 'right', val: near ? right.val : b.low } : null, flaw = low || high;
  if (kind === 'part') facts.set(node, { ok: true, flaw, out: [low, high].filter(Boolean), low: a && !low ? a.low : val, high: b && !high ? b.high : val, size: 1 + (a && !low ? a.size : 0) + (b && !high ? b.size : 0) });
  else { const broken = a && !a.ok ? 'left' : b && !b.ok ? 'right' : ''; facts.set(node, { ok: !broken && !flaw, broken, flaw, low: a ? a.low : val, high: b ? b.high : val, size: 1 + (a ? a.size : 0) + (b ? b.size : 0) }); }
  return facts;
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), each = kind === 'each', near = kind === 'near', part = kind === 'part', nodes = treeOf(list), tree = makeTree(tape, 0, nodes, { seats: seatOrder(nodes), wide: 3 }), { root } = tree;
  // the first of the largest search trees, and the one that this version takes for the largest
  const facts = judge(kind, root), real = judge('once', root), top = all => nodes.reduce((best, node) => all.get(node).ok && (!best || all.get(node).size > all.get(best).size) ? node : best, null), want = top(real), size = real.get(want).size, found = each ? want : top(facts), answer = facts.get(found).size, right = answer === size;
  const around = makeDescent(tape, tree).part, open = makeOpen(tape, 1, ['node', 'left', 'right']), cells = makeCells(tape, 2, ['best']), path = [], done = new Set, better = side => side === 'left' ? 'smaller' : 'larger', nodesText = n => count(n, 'node');
  let told = right, best = 0;
  const step = (lines, say, more) => snap(lines, say, { seen: done.size, best, edges: tree.edges(node => path.includes(node) && path.includes(node.up) ? [KEPT] : []), ...more });
  const paint = (now, lane = NOW) => nodes.forEach(node => { at[node.id].lane = node === now ? lane : path.includes(node) ? KEPT : done.has(node) ? DONE : IN; });
  // a new largest one, or the old one
  const keep = (n, lane = NOW) => { const more = n > best; best = Math.max(best, n); cells.set('best', best, more ? lane : KEPT); if (!each) vars.best = `best = ${best}`; return more; };
  const know = (node, more) => { for (const key of ['visit', 'root', 'left', 'right', 'fits', 'size', 'ret', 'below']) delete vars[key]; vars[each ? 'root' : 'visit'] = `${each ? 'root' : 'node'} = ${node.val}`; Object.assign(vars, more); };

  step(['root'], 'Which is the largest search tree in here, if it has to have everything below its root?');

  const visit = (node, from) => {
    const { val, left, right: other } = node, fact = facts.get(node), truth = real.get(node), bar = tape.open(NOW, node.deep + 1), depth = node.deep + 1, up = path.at(-1), lines = [each ? 'root' : 'visit', ...from ? [from] : []], ids = open.push([node.id], node), trays = lane => ({ 0: [around(node, lane)] }), wrong = fact.flaw;
    // a number that does not fit, in the words of the scene
    const misfit = flaw => `${flaw.val} is on the ${flaw.side} side of ${w(NOW, val)}, but not ${better(flaw.side)}`;
    let value;
    path.push(node);
    open.paint();
    if (each) {
      done.add(node);
      paint(node);
      if (truth.ok) {
        value = truth.size;
        keep(value);
        know(node, { fits: `${value}` });
        step(['fits', ...lines], value === 1 ? `Nothing is below ${w(NOW, val)}, so it is a search tree of 1 node.` : `Everything from ${w(NOW, val)} down fits. So these ${value} nodes are a search tree.`, { depth, on: 2, ids: [node.id, ...ids, cells.ids.best], trays: trays(KEPT) });
      }
      else {
        // the reason can be further down
        const at1 = everyNode(node).find(one => real.get(one).flaw), flaw = real.get(at1).flaw;
        know(node);
        step(['below', 'fits', ...lines], `${flaw.val} is on the ${flaw.side} side of ${at1 === node ? w(NOW, val) : at1.val}, but not ${better(flaw.side)}. So both sides of ${val} are looked at alone.`, { depth, on: 1, ids: [node.id, ...ids], trays: trays(IN) });
        const [a, b] = [[left, 1], [other, 2]].map(([kid, row]) => { if (kid) { const n = visit(kid, 'below'); open.paint(); return n; } open.tell(row, 0); return 0; });
        value = Math.max(a, b);
        paint(node);
        know(node, { below: `${value}` });
        step(['below', ...lines], a && b ? `${w(NOW, val)} takes the larger one of ${a} and ${b}, so it says ${w(KEPT, value)}.` : `Only one side of ${w(NOW, val)} has nodes, so it says ${w(KEPT, value)} as well.`, { depth, on: 1, ids: [node.id, ...ids] });
      }
    }
    else {
      const sides = [[left, 'left', 1], [other, 'right', 2]];
      if (left || other) {
        paint(node);
        if (!left) open.tell(1, 0);
        know(node);
        step([left ? 'left' : 'right', ...lines], left && other ? `First come both sides of ${w(NOW, val)}, and the left one before the right one.` : `First comes the ${left ? 'left' : 'right'} side of ${w(NOW, val)}. Nothing is on its ${left ? 'right' : 'left'}.`, { depth, on: 1, ids: [node.id, (left || other).id, ...ids] });
      }
      const said = sides.map(([kid, side, row]) => { const n = kid ? visit(kid, side) : 0; open.paint(); if (!kid) open.tell(row, 0); return kid && !facts.get(kid).ok ? 'no' : n; });
      done.add(node);
      const odd = !told && fact.ok && (part ? fact.out.length > 0 : !truth.ok), lane = odd ? BAD : NOW, here = w(lane, val), n = fact.size;
      if (odd) { told = true; bar.lane = BAD; }
      paint(node, lane);
      value = fact.ok ? n : 'no';
      const more = fact.ok && keep(n, lane), out = part ? fact.out : [], a = left && !out.some(({ side }) => side === 'left') && facts.get(left), b = other && !out.some(({ side }) => side === 'right') && facts.get(other);
      know(node, { left: `left = ${said[0] === 'no' ? near ? -1 : 'null' : said[0]}`, right: `right = ${said[1] === 'no' ? near ? -1 : 'null' : said[1]}`, ...fact.ok ? { size: `size = ${n}`, ret: `${n}` } : {} });
      const flawLine = flaw => flaw.side === 'right' && listing(kind).some(({ key }) => key === 'unfit2') ? 'unfit2' : 'unfit', makes = `So these ${n} nodes are a search tree.`, deep = odd && near && real.get(everyNode(node).find(one => real.get(one).flaw)).flaw;
      const say = fact.broken ? `The ${fact.broken} side of ${here} is no search tree, so this is none either.`
        : !fact.ok ? `${misfit(wrong)}. So this is no search tree.`
        : odd ? near ? `${left && other ? 'Both children' : 'The child'} of ${here} ${left && other ? 'fit' : 'fits'}. But ${w(BAD, `${deep.val} on its ${deep.side} side`)} is not ${better(deep.side)}.` : `${out[0].val} is not ${better(out[0].side)} than ${here}, so the ${out[0].side} side is left out here. But it ${w(BAD, 'belongs to the subtree')}.`
        : n === 1 && !out.length ? `Nothing is below ${here}, so it is a search tree of 1 node.`
        : out.length ? `This version leaves out the ${out.map(({ side }) => side).join(' and the ')} side of ${here} and counts ${nodesText(n)}.`
        : near ? `${left && other ? 'Both children' : 'The child'} of ${here} ${left && other ? 'fit' : 'fits'}${truth.ok ? `. ${makes}` : `, so this version takes these ${n} nodes for a search tree too.`}`
        : a && b ? `${here} is between ${a.high} on its left and ${b.low} on its right. ${makes}` : a ? `${here} is larger than ${a.high} on its left. ${makes}` : `${here} is smaller than ${b.low} on its right. ${makes}`;
      step([...fact.broken ? ['broken'] : !fact.ok ? [flawLine(wrong)] : ['ret', 'more', 'size', ...out.map(flawLine)], ...lines], say, { depth, on: more ? 2 : 1, ids: [node.id, ...ids, ...more ? [cells.ids.best] : []], bad: odd, trays: fact.ok ? trays(odd ? BAD : KEPT) : trays(IN) });
    }
    path.pop();
    open.back(up && (up.left === node ? 1 : 2), value, value === 'no' ? IN : KEPT);
    if (open.size) open.paint(KEPT);
    tape.close(bar);
    return value;
  };
  visit(root, each ? '' : 'first');

  for (const key of Object.keys(vars)) delete vars[key];
  const last = each ? real.get(root).ok ? 'fits' : 'below' : 'end';
  vars[last] = `${answer}`;
  if (!each) vars.best = `best = ${answer}`;
  best = answer;
  cells.set('best', answer, right ? KEPT : BAD);
  const inside = everyNode(right ? want : found);
  nodes.forEach(node => { at[node.id].lane = inside.includes(node) ? right ? KEPT : BAD : IN; });
  step([last], right ? `${near ? 'Right by luck: the children were enough. ' : part ? 'Right by luck: no such part was larger. ' : 'Done. '}The largest search tree has ${w(KEPT, nodesText(size))}, from ${want.val} down.` : `Wrong answer: ${w(BAD, nodesText(answer))}. The largest search tree has only ${size}, from ${want.val} down.`, { bad: !right, trays: { 0: [around(right ? want : found, right ? KEPT : BAD)] } });
  tape.close(whole);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board: { close: 21, sheets: [{ name: 'tree', ...tree.room }, { name: 'calls', ...open.sheet, beside: true }, { ...cells.sheet, start: 1 }] }, answer, right };
}
