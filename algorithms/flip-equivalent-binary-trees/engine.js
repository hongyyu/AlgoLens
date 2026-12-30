/* Flip Equivalent Binary Trees, with no drawing in this file. trace(kind, { one, two }) runs the real algorithm on the two trees that LeetCode writes as
   these lists, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. When a version looks at two sides
   the other way round, they change places in the second tree, although the Java only reads it. */
const KINDS = { deep: {}, order: {}, all: {}, gaps: {} };

const deepJava = kind => `class Solution {
    public boolean flipEquiv(TreeNode root1, TreeNode root2) {§root
        if (root1 == null || root2 == null) return root1 == root2;§none
        if (root1.val != root2.val) return false;§differ
${kind === 'gaps' ? `        if (root1.left == null && root2.left == null) return flipEquiv(root1.right, root2.right);§empty
        // Mistake: one of these two can still be missing
        if (root1.left.val == root2.left.val) return flipEquiv(root1.left, root2.left) && flipEquiv(root1.right, root2.right);§same` : `        if (flipEquiv(root1.left, root2.left) && flipEquiv(root1.right, root2.right)) return true;§same
        // They may still fit the other way round`}
        return flipEquiv(root1.left, root2.right) && flipEquiv(root1.right, root2.left);§flip
    }
}`;
const orderJava = `class Solution {
    public boolean flipEquiv(TreeNode root1, TreeNode root2) {§root
        tidy(root1);§one
        tidy(root2);§two
        return same(root1, root2);§ret
    }

    // The smaller child goes to the left, and so does an only child
    private void tidy(TreeNode node) {§tidy
        if (node == null) return;
        if (node.left == null || node.right != null && node.right.val < node.left.val) {§check
            TreeNode left = node.left;
            node.left = node.right;§turn
            node.right = left;
        }
        tidy(node.left);§goleft
        tidy(node.right);§goright
    }

    private boolean same(TreeNode a, TreeNode b) {§same
        if (a == null || b == null) return a == b;
        return a.val == b.val && same(a.left, b.left) && same(a.right, b.right);§both
    }
}`;
const allJava = `class Solution {
    public boolean flipEquiv(TreeNode root1, TreeNode root2) {§root
        // Mistake: at every node, it can be another way
        return fits(root1, root2, false) || fits(root1, root2, true);§ret
    }

    private boolean fits(TreeNode a, TreeNode b, boolean flip) {§visit
        if (a == null || b == null) return a == b;§none
        if (a.val != b.val) return false;§differ
        if (!fits(a.left, flip ? b.right : b.left, flip)) return false;§same
        return fits(a.right, flip ? b.left : b.right, flip);§flip
    }
}`;
const listing = kind => javaLines(kind === 'order' ? orderJava : kind === 'all' ? allJava : deepJava(kind));

const flipSides = node => { [node.left, node.right] = [node.right, node.left]; };
const flipFits = (a, b) => !a || !b ? a === b : a.val === b.val && (flipFits(a.left, b.left) && flipFits(a.right, b.right) || flipFits(a.left, b.right) && flipFits(a.right, b.left));

function trace(kind, { one, two }, record = true, most = null) {
  // how wide the trees get while sides change places. It takes a run without a picture to find out
  if (!most) most = trace(kind, { one, two }, false, [0, 0]).most;
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), first = makeTree(tape, 0, treeOf(one), { most: most[0] }), second = makeTree(tape, 1, treeOf(two), { most: most[1] }), [top, base] = [first.root, second.root];
  const want = flipFits(top, base), room = [seatTree(top).cols, seatTree(base).cols], open = kind === 'order' ? null : makeOpen(tape, 2, ['root1', 'root2'], { given: 2 }), lit = new Set, done = new Set, every = first.nodes.concat(second.nodes);
  let flips = 0, told = want ? kind === 'deep' || kind === 'order' : true, broken = false;
  const step = (lines, say, more) => snap(lines, say, { fit: [...done, ...lit].filter(node => first.nodes.includes(node)).length, flips, edges: [...first.edges(), ...second.edges()], ...more });
  const paint = () => every.forEach(node => { at[node.id].lane = lit.has(node) ? KEPT : done.has(node) ? DONE : IN; }), name = node => node ? node.val : 'null';
  // the two sides of a node change places in the picture
  const turn = (node, tree) => { flipSides(node); tree.arrange(); flips++; const k = tree === first ? 0 : 1; room[k] = Math.max(room[k], seatTree(tree.root).cols); };
  function finish(answer, lines) {
    const right = answer === want, all = kind === 'all';
    for (const key of Object.keys(vars)) delete vars[key];
    vars[lines[0]] = `${answer}`;
    lit.clear();
    every.forEach(node => { at[node.id].lane = !right ? DONE : answer ? KEPT : DONE; });
    step(lines, right ? `${kind === 'deep' || kind === 'order' ? 'Done. ' : `Right by luck: ${all ? answer ? 'one answer did for all nodes. ' : 'nothing fits anyway. ' : 'no gap was in the way. '}`}${answer ? 'With some flips, both trees are the same.' : 'No flips can make both trees the same.'}`
      : `Wrong answer: ${w(BAD, 'false')}. With some flips, both trees are the same.`, { bad: !right });
    return end({ answer, right });
  }
  const end = more => { tape.close(whole); return { kind, one, two, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board: { sheets: [{ name: 'root1', ...first.room }, { name: 'root2', ...second.room, beside: true }, ...open ? [{ name: 'calls', ...open.sheet, start: 1 }] : []] }, right: false, broken, flips, most: room, ...more }; };

  step(['root'], 'Flipping a node means that its two sides change places. Can flips make both trees the same?');

  if (kind === 'order') {
    for (const [tree, line] of [[first, 'one'], [second, 'two']]) {
      const parents = [], go = node => { if (node && (node.left || node.right)) { const { left, right } = node, change = !left || right && right.val < left.val; parents.push([node, change]); if (change) flipSides(node); go(node.left); go(node.right); if (change) flipSides(node); } };
      go(tree.root);
      for (const [node, change] of parents) {
        const bar = tape.open(change ? NOW : KEPT, 1), { left, right } = node, only = left || right;
        if (change) turn(node, tree);
        paint();
        at[node.id].lane = NOW;
        [node.left, node.right].forEach(kid => { if (kid) at[kid.id].lane = KEPT; });
        vars.tidy = `node = ${node.val}`;
        step([change ? 'turn' : 'check', ...change ? ['check'] : [], 'tidy', line], change ? left ? `${w(KEPT, right.val)} is smaller than ${w(KEPT, left.val)}, so the sides of ${w(NOW, node.val)} change places.` : `${w(KEPT, right.val)} is the only child of ${w(NOW, node.val)}, so it goes to the left.`
          : left && right ? `${w(KEPT, left.val)} is smaller than ${w(KEPT, right.val)}, so the sides of ${w(NOW, node.val)} stay.` : `${w(KEPT, only.val)} is the only child of ${w(NOW, node.val)}, and it is on the left already.`, { on: tree === first ? 0 : 1, ids: everyNode(node).map(({ id }) => id) });
        done.add(node);
        tape.close(bar);
      }
      done.clear();
    }
    const pairs = (a, b) => a && b && a.val === b.val ? pairs(a.left, b.left) || pairs(a.right, b.right) : a || b ? [a, b] : null, off = pairs(top, base), bar = tape.open(NOW, 1);
    delete vars.tidy;
    paint();
    if (off) off.forEach(node => { if (node) at[node.id].lane = NOW; });
    else { every.forEach(node => lit.add(node)); paint(); }
    step(['both', 'same', 'ret'], !off ? 'Now both trees are in order, and every node has an equal partner in the other one.' : off[0] && off[1] ? `Now both trees are in order. But ${w(NOW, off[0].val)} and ${w(NOW, off[1].val)} are in the same place.` : `Now both trees are in order. But ${w(NOW, (off[0] || off[1]).val)} has no partner in the ${off[0] ? 'second' : 'first'} one.`, { ids: every.map(({ id }) => id) });
    tape.close(bar);
    return finish(!off, ['ret']);
  }

  const words = (a, b) => `${kind === 'all' ? 'a' : 'root1'} = ${name(a)}, ${kind === 'all' ? 'b' : 'root2'} = ${name(b)}`, call = kind === 'all' ? 'visit' : 'root';
  // looks at two nodes and all below them, and says if they fit. flip is for the version that turns every node or none
  const visit = (a, b, line, flip) => {
    if (!a && !b) return true;
    const depth = open.size + 1, bar = tape.open(NOW, depth), fit = !!a && !!b && a.val === b.val, shown = [a, b].filter(Boolean), kids = fit && (a.left || a.right || b.left || b.right), ids = open.push([a ? a.id : [b.id, 'null'], b ? b.id : [a.id, 'null']], [a, b]), odd = kind === 'all' && !told && flip && !fit, hole = kind === 'gaps' && kids && !a.left !== !b.left;
    if (odd) told = true;
    if (odd || hole) bar.lane = BAD;
    open.paint(odd ? BAD : NOW);
    paint();
    shown.forEach(({ id }) => { at[id].lane = odd ? BAD : NOW; });
    vars[call] = words(a, b);
    step([!a || !b ? 'none' : fit ? kids ? 'same' : 'none' : 'differ', call, ...line ? [line] : []].filter((key, i, keys) => keys.indexOf(key) === i), hole ? `${w(NOW, a.val)} and ${w(NOW, b.val)} are equal. But on the left, ${w(BAD, 'only one of them')} has a child.`
      : fit ? `${w(NOW, a.val)} and ${w(NOW, b.val)} are equal${kids ? kind === 'gaps' ? '. Which of their sides belong together?' : kind === 'all' ? '. What about their sides?' : '. Do their sides fit as they are?' : ', and nothing is below them.'}`
      : `${a && b ? `${w(odd ? BAD : NOW, a.val)} and ${w(odd ? BAD : NOW, b.val)} are different` : `${w(odd ? BAD : NOW, shown[0].val)} has no partner here`}${odd ? `. But ${w(BAD, 'not every node')} has to be flipped.` : ', so this way does not fit.'}`, { depth, on: 2, ids: [...shown.map(({ id }) => id), ...ids], bad: odd || hole });
    let ok = fit;
    if (fit) {
      shown.forEach(node => lit.add(node));
      const leave = () => everyNode(a.left).concat(everyNode(a.right), everyNode(b.left), everyNode(b.right)).forEach(node => { lit.delete(node); done.delete(node); });
      if (hole) {
        broken = true;
        shown.forEach(({ id }) => { at[id].lane = BAD; });
        step(['same', 'empty', 'root'], `In the ${a.left ? 'second' : 'first'} tree, the left child of ${w(BAD, a.val)} is null. It has no number, so Java stops with ${w(BAD, 'an error')}.`, { depth, on: 2, ids: [...shown.map(({ id }) => id), ...ids], bad: true });
        ok = false;
      }
      else if (kids) {
        const straight = kind !== 'gaps' || !a.left || a.left.val === b.left.val;
        ok = straight && visit(a.left, b.left, 'same', flip) && !broken && visit(a.right, b.right, kind === 'all' ? 'flip' : 'same', flip);
        if (!ok && !broken && (kind === 'deep' || !straight)) {
          leave();
          turn(b, second);
          open.paint();
          paint();
          shown.forEach(({ id }) => { at[id].lane = NOW; });
          vars[call] = words(a, b);
          step(['flip', 'same', call], `${straight ? 'As they are, the sides do not fit' : `${a.left.val} is on the other side there`}. So the sides of ${w(NOW, b.val)} change places in the second tree.`, { depth, on: 2, ids: [...shown.map(({ id }) => id), ...everyNode(b).map(({ id }) => id), ...ids] });
          ok = visit(a.left, b.left, 'flip', flip) && !broken && visit(a.right, b.right, 'flip', flip);
          if (!ok && !broken) { turn(b, second); flips -= 2; }
        }
        if (!ok) leave();
      }
    }
    for (const node of shown) { lit.delete(node); if (ok) done.add(node); }
    open.back();
    if (open.size) open.paint(KEPT);
    tape.close(bar);
    return ok;
  };

  if (kind !== 'all') {
    const answer = visit(top, base, null);
    return broken ? end({ answer: null }) : finish(answer, ['root']);
  }
  if (visit(top, base, 'ret', false)) return finish(true, ['ret']);
  lit.clear(); done.clear();
  second.nodes.forEach(flipSides);
  second.arrange();
  flips = second.nodes.filter(node => node.left || node.right).length;
  room[1] = Math.max(room[1], seatTree(base).cols);
  paint();
  delete vars.visit;
  const bar = tape.open(KEPT, 1);
  second.nodes.forEach(({ id }) => { at[id].lane = KEPT; });
  step(['ret'], 'As it is, the second tree does not fit. So this version flips every node of it.', { on: 1, ids: second.ids });
  tape.close(bar);
  return finish(visit(top, base, 'ret', true), ['ret']);
}
