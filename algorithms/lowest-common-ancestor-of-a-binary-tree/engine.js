/* Lowest Common Ancestor of a Binary Tree, with no drawing in this file. trace(kind, { list, p, q }) runs the real algorithm on the tree that LeetCode
   writes as this list, for the nodes with the numbers p and q, and records every step on a tape from ../shared/board.js. listing(kind) is the Java
   shown beside it. */
const KINDS = { deep: {}, ways: {}, first: {}, order: {} };

const deepJava = kind => `class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {§root
        // Whatever is below p or q does not matter any more
        if (root == null || root == p || root == q) return root;§stop
        TreeNode left = lowestCommonAncestor(root.left, p, q);§left
${kind === 'first' ? `        // Mistake: the other one may be on the right side
        if (left != null) return left;§both
        return lowestCommonAncestor(root.right, p, q);§right` : `        TreeNode right = lowestCommonAncestor(root.right, p, q);§right
        // One of them on each side, so this is where they meet
        if (left != null && right != null) return root;§both
        return left != null ? left : right;§one`}
    }
}`;
const orderJava = `class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {§root
        // Mistake: only a search tree has the smaller numbers on the left
        if (p.val < root.val && q.val < root.val) return lowestCommonAncestor(root.left, p, q);§left
        if (p.val > root.val && q.val > root.val) return lowestCommonAncestor(root.right, p, q);§right
        return root;§one
    }
}`;
const waysJava = `import java.util.*;

class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {§root
        Map<TreeNode, TreeNode> parent = new HashMap<>();§parent
        parent.put(root, null);§first
        Queue<TreeNode> queue = new ArrayDeque<>(List.of(root));§queue
        while (!parent.containsKey(p) || !parent.containsKey(q)) {§loop
            TreeNode node = queue.remove();§take
            if (node.left != null) { parent.put(node.left, node); queue.add(node.left); }§left
            if (node.right != null) { parent.put(node.right, node); queue.add(node.right); }§right
        }
        // The way from p up to the root
        Set<TreeNode> way = new HashSet<>();§way
        for (TreeNode node = p; node != null; node = parent.get(node)) way.add(node);§up
        // The first one that is on it as well
        while (!way.contains(q)) q = parent.get(q);§climb
        return q;§ret
    }
}`;
const listing = kind => javaLines(kind === 'ways' ? waysJava : kind === 'order' ? orderJava : deepJava(kind));

const meet = (a, b) => wayUp(b).find(node => wayUp(a).includes(node));

function trace(kind, { list, p, q }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), ways = kind === 'ways', first = kind === 'first', order = kind === 'order', nodes = treeOf(list), tree = makeTree(tape, 0, nodes), { root } = tree, [a, b] = [p, q].map(v => nodes.find(({ val }) => val === v)), want = meet(a, b);
  // what a version returns, or undefined for an error
  const find = node => order ? !node ? undefined : p < node.val && q < node.val ? find(node.left) : p > node.val && q > node.val ? find(node.right) : node : !node || node === a || node === b ? node : first ? find(node.left) || find(node.right) : (find(node.left) && find(node.right) ? node : find(node.left) || find(node.right));
  const answer = ways ? want : find(root), right = answer === want, broken = answer === undefined, open = ways ? null : makeOpen(tape, 1, order ? ['root'] : ['root', 'left', 'right']), path = [], done = new Set, tags = [{ name: 'p', id: a.id, side: 'up', lane: IN }, { name: 'q', id: b.id, side: 'up', lane: IN }];
  let found = 0, told = right;
  const name = node => node ? node.val : 'null', step = (lines, say, more) => snap(lines, say, { seen: done.size, found, tags, edges: tree.edges(node => path.includes(node) && path.includes(node.up) ? [KEPT] : []), ...more });
  const paint = () => nodes.forEach(node => { at[node.id].lane = path.includes(node) ? KEPT : done.has(node) ? DONE : IN; }), end = more => { tape.close(whole); return { kind, list, p, q, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: broken ? null : answer?.val ?? null, right, broken, seen: done.size, ...more }; };
  const map = ways ? makeQueue(tape, 1) : null, board = { sheets: [{ name: 'root', ...tree.room }, { start: 1 }] }, close = () => Object.assign(board.sheets[1], ways ? { name: 'way', cols: Math.max(2, map.most) } : { name: 'calls', ...open.sheet, beside: !order });

  step(['root'], `Which is the lowest node that has both ${p} and ${q} below it, or is one of them itself?`);

  if (ways) {
    const queue = [root], parent = new Map([[root, null]]), show = () => { vars.parent = count(parent.size, 'parent'); vars.queue = `[${queue.map(({ val }) => val).join(', ')}]`; };
    done.add(root);
    while (!parent.has(a) || !parent.has(b)) {
      const node = queue.shift(), bar = tape.open(NOW, 1), kids = [node.left, node.right].filter(Boolean);
      for (const kid of kids) { parent.set(kid, node); queue.push(kid); done.add(kid); }
      found = [a, b].filter(node => parent.has(node)).length;
      paint();
      at[node.id].lane = NOW;
      kids.forEach(({ id }) => { at[id].lane = KEPT; });
      vars.take = `node = ${node.val}`;
      show();
      step([node.right ? 'right' : 'left', ...node.right && node.left ? ['left'] : [], 'take', 'loop'], kids.length ? `${kids.map(({ val }) => w(KEPT, val)).join(' and ')} ${kids.length === 1 ? 'remembers' : 'remember'} that ${w(NOW, node.val)} is above ${kids.length === 1 ? 'it' : 'them'}.${found === 2 ? ' Now the way up from both is known.' : ''}` : `Nothing is below ${w(NOW, node.val)}, so no one has it as a parent.`, { ids: [node, ...kids].map(({ id }) => id) });
      tape.close(bar);
    }
    if (nodes.length === 1) found = 2;
    delete vars.take; delete vars.queue;
    let bar = tape.open(KEPT, 1);
    path.push(...wayUp(a));
    const row = path.map(node => map.push(node.id, node, { lane: KEPT }));
    paint();
    vars.way = `[${path.map(({ val }) => val).join(', ')}]`;
    step(['up', 'way'], `From ${w(KEPT, p)} up to the root, that is ${path.map(({ val }) => w(KEPT, val)).join(' ')}. These are kept in a set.`, { on: 1, ids: [...path.map(({ id }) => id), ...row] });
    tape.close(bar);
    bar = tape.open(NOW, 1);
    for (let node = b, k = 0; ; node = node.up, k++) {
      const there = path.includes(node);
      paint();
      wayUp(b).slice(0, k + 1).forEach(({ id }) => { at[id].lane = NOW; });
      if (there) at[map.items.find(({ item }) => item === node).id].lane = NOW;
      vars.climb = `q = ${node.val}`;
      step(['climb'], there ? `${w(NOW, node.val)} is on the way up from ${p}${k ? '' : ' itself'}, so this is where both ways meet.` : `${w(NOW, node.val)} is not on the way up from ${p}. One step up is ${node.up.val}.`, { depth: k ? 2 : 1, on: 1, ids: [node.id, ...row] });
      if (there) break;
    }
    tape.close(bar);
  }
  else {
    const visit = (node, side) => {
      if (!node) return node;
      const { val, left, right: other } = node, depth = path.length + 1, bar = tape.open(NOW, depth), from = side ? [side] : [], hit = !order && (node === a || node === b);
      path.push(node);
      done.add(node);
      const ids = open.push([node.id], node), know = values => { for (const key of ['left', 'right']) delete vars[key]; vars.root = `root = ${val}`; if (!order) values.forEach((v, i) => { if (v !== undefined && !(first && i)) vars[['left', 'right'][i]] = `${['left', 'right'][i]} = ${v}`; }); };
      if (hit) found++;
      if (!order && !hit) { if (!left) open.tell(1, '–'); if (!left && !other) open.tell(2, '–'); }
      open.paint();
      paint();
      at[node.id].lane = NOW;
      know(hit ? [] : [left ? undefined : 'null', left || other ? undefined : 'null']);
      if (order) {
        const low = p < val && q < val, high = p > val && q > val, next = low ? left : high ? other : null, line = low ? 'left' : high ? 'right' : 'one', odd = !told && !(low || high ? next && [a, b].every(one => wayUp(one).includes(next)) : node === want);
        if (odd) { told = true; bar.lane = BAD; at[node.id].lane = BAD; open.paint(BAD); }
        const now = w(odd ? BAD : NOW, val);
        step([line, 'root', ...from], low || high ? `${p} and ${q} are ${low ? 'smaller' : 'larger'} than ${now}, so this version goes to the ${line}.${odd ? ` But ${w(BAD, 'the tree is not sorted')}.` : ''}`
          : `${now} is ${val === p || val === q ? 'one of the two' : `between ${p} and ${q}`}, so this version returns it.${odd ? ` But ${w(BAD, 'they meet somewhere else')}.` : ''}`, { depth, on: 1, ids: [node.id, ...ids], bad: odd });
        if ((low || high) && !next) { at[node.id].lane = BAD; step([line, 'root'], `Nothing is on the ${line} of ${w(BAD, val)}. So root is null in the next call, and Java stops with ${w(BAD, 'an error')}.`, { depth, on: 1, ids: [node.id, ...ids], bad: true }); }
        else if (next) visit(next, line);
        path.pop();
        open.back();
        tape.close(bar);
        return node;
      }
      step(hit ? ['stop', 'root', ...from] : left ? ['left', 'root', ...from] : ['right', 'stop', 'left', 'root', ...from], hit ? `${w(NOW, val)} is ${node === a ? 'p' : 'q'} itself, so the search does not go on below it.` : left ? `Are ${p} and ${q} below ${w(NOW, val)}? First the left side has to answer.` : other ? `Nothing is on the left of ${w(NOW, val)}. Now its right side has to answer.` : `Nothing is below ${w(NOW, val)}, so both of its sides have found nothing.`, { depth, on: 1, ids: [node.id, ...ids] });
      let x = null, y = null, skipped = false;
      if (!hit) { x = left ? visit(left, 'left') : null; if (first && x) skipped = true; else y = other ? visit(other, 'right') : null; }
      const got = hit ? node : x && y ? node : x || y, up = path.at(-2), odd = !told && skipped && [a, b].some(one => wayUp(one).includes(other));
      path.pop();
      const slot = up && (up.left === node ? 1 : 2);
      open.back(slot, got ? got.val : '–', got ? odd ? BAD : KEPT : IN);
      open.paint(KEPT);
      paint();
      if (odd) { told = true; bar.lane = BAD; [a, b].filter(one => wayUp(one).includes(other)).forEach(({ id }) => { at[id].lane = BAD; }); }
      if (got && !hit && !odd) at[got.id].lane = KEPT;
      at[node.id].lane = odd ? BAD : NOW;
      if (!hit) {
        know([name(x), skipped ? undefined : name(y)]);
        const missed = [a, b].find(one => wayUp(one).includes(other));
        step(first ? skipped ? ['both', 'left'] : ['right', 'both', 'left'] : [x && y ? 'both' : 'one', 'right', 'left'], odd ? `The left side of ${w(BAD, val)} has found ${x.val}, and this version stops. But ${w(BAD, missed.val)} is ${w(BAD, 'on the right side')}.`
          : x && y ? `One of them is on the left of ${w(NOW, val)}, and one on the right. So they meet at ${w(NOW, val)}.` : got ? `Only one side of ${w(NOW, val)} has found something, so it passes ${w(KEPT, got.val)} on.` : `Both sides of ${w(NOW, val)} have found nothing, so it says null.`, { depth, on: 1, ids: [node.id, ...ids, ...up ? open.top.ids : []], bad: odd });
      }
      tape.close(bar);
      return got;
    };
    visit(root, null);
  }
  close();
  if (broken) return end({ answer: null });

  for (const key of Object.keys(vars)) delete vars[key];
  const last = ways ? 'ret' : order ? 'one' : 'both';
  vars[last] = `${name(answer)}`;
  path.splice(0, path.length, ...[a, b].flatMap(node => wayUp(node).slice(0, wayUp(node).indexOf(want) + 1)));
  paint();
  if (!right) at[answer.id].lane = BAD;
  step([last], right ? `${first ? 'Right by luck: nothing was missed on the right side. ' : order ? 'Right by luck: the numbers led the right way. ' : 'Done. '}The ways up from ${p} and ${q} meet at ${w(KEPT, want.val)}.` : `Wrong answer: ${w(BAD, name(answer))}. The ways up from ${p} and ${q} meet at ${w(KEPT, want.val)}.`, { bad: !right });
  return end();
}
