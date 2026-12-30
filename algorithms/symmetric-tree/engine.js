/* Symmetric Tree, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the tree that LeetCode writes as this list, and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { deep: {}, queue: {}, same: {}, alone: {} };

const deepJava = kind => `class Solution {
    public boolean isSymmetric(TreeNode root) {§root
        return root == null || mirrored(root.left, root.right);§first
    }

    private boolean mirrored(TreeNode a, TreeNode b) {§visit
        if (a == null || b == null) return a == b;§none
        if (a.val != b.val) return false;§differ
${kind === 'same' ? `        // Mistake: a mirror turns left into right
        if (!mirrored(a.left, b.left)) return false;§outer
        return mirrored(a.right, b.right);§inner` : `        // The two on the outside, and then the two on the inside
        if (!mirrored(a.left, b.right)) return false;§outer
        return mirrored(a.right, b.left);§inner`}
    }
}`;
const aloneJava = `class Solution {
    public boolean isSymmetric(TreeNode root) {§root
        if (root == null) return true;§none
        TreeNode a = root.left, b = root.right;§visit
        if (a == null || b == null) return a == b;§gap
        if (a.val != b.val) return false;§differ
        // Mistake: a side does not have to be symmetric by itself
        if (!isSymmetric(a)) return false;§outer
        return isSymmetric(b);§inner
    }
}`;
const queueJava = `import java.util.*;

class Solution {
    public boolean isSymmetric(TreeNode root) {§root
        // A LinkedList, because null gets into it for a missing child
        Queue<TreeNode> queue = new LinkedList<>();§queue
        queue.add(root.left);§first
        queue.add(root.right);§second
        while (!queue.isEmpty()) {§loop
            TreeNode a = queue.remove(), b = queue.remove();§visit
            if (a == null && b == null) continue;§none
            if (a == null || b == null || a.val != b.val) return false;§differ
            queue.add(a.left);§outer
            queue.add(b.right);§outer2
            queue.add(a.right);§inner
            queue.add(b.left);§inner2
        }
        return true;§ret
    }
}`;
const listing = kind => javaLines(kind === 'queue' ? queueJava : kind === 'alone' ? aloneJava : deepJava(kind));

const fitsMirror = (a, b) => !a || !b ? a === b : a.val === b.val && fitsMirror(a.left, b.right) && fitsMirror(a.right, b.left);

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), queued = kind === 'queue', alone = kind === 'alone', nodes = treeOf(list), tree = makeTree(tape, 0, nodes), { root } = tree, want = fitsMirror(root.left, root.right);
  // the pairs that a version compares, in this order, until two of them do not fit
  const fits = kind === 'same' ? (a, b) => !a || !b ? a === b : a.val === b.val && fits(a.left, b.left) && fits(a.right, b.right) : alone ? (a, b) => !a || !b ? a === b : a.val === b.val && fits(a.left, a.right) && fits(b.left, b.right) : fitsMirror, answer = fits(root.left, root.right), right = answer === want;
  const open = queued ? null : makeOpen(tape, 1, alone ? ['root'] : ['a', 'b'], alone ? {} : { given: 2 }), queue = queued ? makeQueue(tape, 1) : null, mirror = at[root.id].col + .5;
  // which node or empty place is on the other side of the mirror
  const wayTo = node => node.up ? [...wayTo(node.up), node.up.left === node ? 'left' : 'right'] : [], partner = node => wayTo(node).reduce((up, side) => up && up[side === 'left' ? 'right' : 'left'], root);
  const lit = new Set, done = new Set;
  let pairs = 0, equal = 0, told = right, apart = null;
  const step = (lines, say, more) => snap(lines, say, { pairs, equal, edges: tree.edges(), line: mirror, tags: [{ name: 'mirror', id: 'fence', side: 'up', lane: IN }], ...more });
  const paint = (now = [], lane = NOW) => nodes.forEach(node => { at[node.id].lane = now.includes(node) ? lane : lit.has(node) ? KEPT : done.has(node) ? DONE : IN; }), name = node => node ? node.val : 'null';
  // what comes of comparing two nodes, of which one can be missing
  const words = (a, b) => a && b ? a.val === b.val ? `${w(NOW, a.val)} and ${w(NOW, b.val)} are equal${a.left || a.right || b.left || b.right ? '.' : ', and nothing is below them.'}` : `${w(NOW, a.val)} and ${w(NOW, b.val)} are different, so the tree is not symmetric.` : `${w(NOW, (a || b).val)} has no partner on the other side, so the tree is not symmetric.`;

  step(['root'], 'Does the left side of the tree look like the right side in a mirror?');

  if (queued) {
    const add = (node, up) => { if (node) lit.add(node); return queue.push(node ? node.id : up.id, node, node ? { lane: KEPT } : { mark: 'null', lane: KEPT }); }, show = () => { vars.queue = `[${queue.items.map(({ item }) => name(item)).join(', ')}]`; };
    done.add(root);
    const first = [root.left, root.right].map(kid => add(kid, root));
    paint();
    show();
    step(['second', 'first', 'queue'], `The two sides of ${root.val} join the queue. From now on, two leave it at a time.`, { on: 1, ids: [root.id, ...first] });
    let ends = false;
    while (queue.size && !ends) {
      const bar = tape.open(NOW, 1);
      let skipped = 0;
      // two empty places are a pair as well, but there is nothing to look at
      while (queue.size && !queue.items[0].item && !queue.items[1].item) { queue.shift(); queue.shift(); skipped++; }
      if (!queue.size) {
        show(); paint();
        step(['none', 'visit', 'loop'], `The ${skipped === 1 ? 'last pair is empty on both sides' : `last ${skipped} pairs are empty on both sides`}, so they fit.`, { on: 1, ids: [root.id] });
        tape.close(bar);
        break;
      }
      const a = queue.shift(), b = queue.shift(), fit = a && b && a.val === b.val;
      pairs++;
      ends = !fit;
      for (const node of [a, b]) if (node) { lit.delete(node); done.add(node); }
      if (fit) equal++; else apart = [a, b];
      const joined = fit ? [[a.left, a], [b.right, b], [a.right, a], [b.left, b]].map(([kid, up]) => add(kid, up)) : [];
      paint([a, b]);
      vars.visit = `a = ${name(a)}, b = ${name(b)}`;
      show();
      step([...fit ? ['inner2', 'inner', 'outer2', 'outer'] : ['differ'], 'visit', 'loop'], `${skipped ? 'After some empty places: ' : ''}${words(a, b)}${fit && (a.left || a.right || b.left || b.right) ? ' Their children join, the outer two first.' : ''}`, { on: 1, ids: [a, b].filter(Boolean).map(({ id }) => id).concat(joined) });
      tape.close(bar);
    }
  }
  else {
    // compares a and b, which are both sides of up in the version that looks at every side alone. Returns whether they and all below them fit
    const visit = (a, b, side, up) => {
      if (!a && !b && !(alone && up === root)) return true;
      const depth = open.size + 1, bar = tape.open(NOW, depth), fit = !!a && !!b && a.val === b.val, less = side === 'outer' ? 'left' : 'right', shown = [a, b].filter(Boolean);
      pairs++;
      if (fit) equal++;
      const source = [a, b].map((node, i) => node ? node.id : [shown[0].id, 'null']), ids = open.push(alone ? [up.id] : source, [a, b]), strange = kind === 'same' && a && partner(a) !== b || kind === 'same' && b && partner(b) !== a || alone && up !== root;
      const odd = !told && strange && (want ? !fit : true);
      open.paint(odd ? BAD : NOW);
      if (odd) { told = true; bar.lane = BAD; }
      if (alone) lit.add(up);
      paint(shown, odd ? BAD : NOW);
      vars[alone ? 'root' : 'visit'] = alone ? `root = ${up.val}` : `a = ${name(a)}, b = ${name(b)}`;
      if (alone) vars.visit = `a = ${name(a)}, b = ${name(b)}`;
      const more = fit && (a.left || a.right || b.left || b.right);
      step([...!a || !b ? [alone ? 'gap' : 'none'] : fit ? ['outer'] : ['differ'], 'visit', ...alone ? ['root'] : [], ...side ? [side] : alone ? [] : ['first']], odd ? alone ? `The sides of ${up.val} ${fit ? 'fit each other' : 'are no mirror image'}. But ${w(BAD, `${up.val} does not have to be symmetric`)} by itself.`
        : `This version compares ${name(a)} and ${name(b)}, both on the ${less}. But ${w(BAD, 'a mirror turns left into right')}.`
        : `${alone && up ? `The sides of ${up.val}: ` : ''}${words(a, b)}${more ? alone ? ' Now each side by itself.' : kind === 'same' ? ' Now the two on the left.' : ' First the two on the outside.' : ''}`, { depth, on: 1, ids: [...shown.map(({ id }) => id), ...ids], bad: odd });
      let ok = fit;
      if (ok) {
        for (const node of shown) lit.add(node);
        ok = alone ? visit(a.left, a.right, 'outer', a) && visit(b.left, b.right, 'inner', b) : kind === 'same' ? visit(a.left, b.left, 'outer') && visit(a.right, b.right, 'inner') : visit(a.left, b.right, 'outer') && visit(a.right, b.left, 'inner');
      }
      else apart ||= [a, b];
      for (const node of [...shown, ...alone ? [up] : []]) { lit.delete(node); done.add(node); }
      open.back();
      if (open.size) open.paint(KEPT);
      tape.close(bar);
      return ok;
    };
    if (root.left || root.right) visit(root.left, root.right, null, root);
  }

  for (const key of Object.keys(vars)) delete vars[key];
  const last = queued && answer ? 'ret' : alone ? 'root' : queued ? 'differ' : 'first', off = nodes.find(node => { const other = partner(node); return node !== root && (!other || other.val !== node.val); });
  vars[last] = `${answer}`;
  lit.clear();
  nodes.forEach(node => { at[node.id].lane = !right ? want ? KEPT : DONE : answer ? KEPT : DONE; });
  const wrongs = want ? [] : [off, partner(off)].filter(Boolean);
  wrongs.forEach(({ id }) => { at[id].lane = right ? NOW : BAD; });
  const lucky = kind === 'same' || alone ? 'Right by luck: ' : 'Done. ', why = off && (partner(off) ? `${off.val} and ${partner(off).val} are different` : `${off.val} has no partner`);
  step([last], right ? want ? `${lucky}${lucky === 'Done. ' ? 'Every' : 'every'} node has an equal partner on the other side of the mirror.` : `${lucky}${lucky === 'Done. ' ? 'The' : 'the'} tree is not symmetric, because ${why}.`
    : want ? `Wrong answer: ${w(BAD, 'false')}. Every node has an equal partner on the other side of the mirror.` : `Wrong answer: ${w(BAD, 'true')}. But ${why}.`, { bad: !right });
  tape.close(whole);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board: { fence: [1, 0], sheets: [{ name: 'root', ...tree.room }, queued ? { name: 'queue', cols: Math.max(2, queue.most), start: 1 } : { name: 'calls', ...open.sheet, start: 1 }] }, answer, right, pairs };
}
