/* Invert Binary Tree, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the tree that LeetCode writes as this list, and
   records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { deep: {}, queue: {}, lost: {}, numbers: {} };

const deepJava = kind => `class Solution {
    public TreeNode invertTree(TreeNode root) {§root
        if (root == null) return null;§none
${kind === 'lost' ? `        // Mistake: the old left side is gone before the right one gets it
        root.left = root.right;§left
        root.right = root.left;§right` : kind === 'numbers' ? `        if (root.left != null && root.right != null) {§both
            // Mistake: what is below the two numbers stays where it is
            int val = root.left.val;§keep
            root.left.val = root.right.val;§left
            root.right.val = val;§right
        }` : `        TreeNode left = root.left;§keep
        root.left = root.right;§left
        root.right = left;§right`}
        invertTree(root.left);§goleft
        invertTree(root.right);§goright
        return root;§ret
    }
}`;
const queueJava = `import java.util.*;

class Solution {
    public TreeNode invertTree(TreeNode root) {§root
        Queue<TreeNode> queue = new ArrayDeque<>();§queue
        if (root != null) queue.add(root);§first
        while (!queue.isEmpty()) {§loop
            TreeNode node = queue.remove();§take
            TreeNode left = node.left;§keep
            node.left = node.right;§left
            node.right = left;§right
            if (node.left != null) queue.add(node.left);§goleft
            if (node.right != null) queue.add(node.right);§goright
        }
        return root;§ret
    }
}`;
const listing = kind => javaLines(kind === 'queue' ? queueJava : deepJava(kind));

const turned = node => node && { val: node.val, left: turned(node.right), right: turned(node.left) }, below = node => node ? [node, ...below(node.left), ...below(node.right)] : [];

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), queued = kind === 'queue', lost = kind === 'lost', numbers = kind === 'numbers', nodes = treeOf(list), want = treeList(turned(nodes[0])), swap = node => { [node.left, node.right] = [node.right, node.left]; };
  // what a version makes of the tree, and how wide the tree is on the way there
  const other = treeOf(list), sizes = [], change = node => {
    if (lost) { node.left = node.right; } else if (numbers) { if (node.left && node.right) [node.left.val, node.right.val] = [node.right.val, node.left.val]; } else { swap(node); sizes.push(seatTree(other[0]).cols); }
  }, go = node => { if (node) { change(node); go(node.left); go(node.right); } };
  if (queued) other.forEach(change); else go(other[0]);          // in which order a queue takes the nodes of a level makes no difference for the result
  const right = JSON.stringify(treeList(other[0])) === JSON.stringify(want), tree = makeTree(tape, 0, nodes, { most: queued ? widest(list) : Math.max(0, ...sizes) }), { root } = tree;
  const open = queued ? null : makeOpen(tape, 1, ['node']), queue = queued ? makeQueue(tape, 1) : null, path = [], done = new Set, gone = [];
  let swaps = 0;
  const step = (lines, say, more) => snap(lines, say, { done: done.size, swaps, edges: tree.edges(node => path.includes(node) ? [KEPT] : []), ...more }), paint = () => nodes.forEach(node => { at[node.id].lane = path.includes(node) || queue?.items.some(({ item }) => item === node) ? KEPT : done.has(node) ? DONE : IN; });
  const moved = (node, a, b) => a && b ? `The sides of ${w(NOW, node.val)} change places: ${w(KEPT, b.val)} goes to the left, and ${w(KEPT, a.val)} to the right.` : a || b ? `${w(NOW, node.val)} has only one child. ${w(KEPT, (a || b).val)} goes over to the ${a ? 'right' : 'left'}.` : `${w(NOW, node.val)} has no children, so nothing changes places.`;

  step(['root'], 'In the mirror image of a tree, every left side is a right side, and the other way round.');

  if (queued) {
    const add = node => { at[node.id].lane = KEPT; return queue.push(node.id, node, { lane: KEPT }); }, show = () => { vars.queue = `[${queue.items.map(({ item }) => item.val).join(', ')}]`; };
    add(root);
    show();
    step(['first', 'queue'], `${w(KEPT, root.val)} joins the queue, which keeps the nodes that come next.`, { on: 1, ids: [root.id, ...queue.ids] });
    while (queue.size) {
      const bar = tape.open(NOW, 1), node = queue.shift(), { left: a, right: b } = node;
      done.add(node);
      if (a || b) { swap(node); tree.arrange(); swaps++; }
      const joined = [node.left, node.right].filter(Boolean).map(add);
      paint();
      at[node.id].lane = NOW;
      vars.take = `node = ${node.val}`;
      show();
      step([...node.right ? ['goright'] : [], ...node.left ? ['goleft'] : [], 'right', 'left', 'keep', 'take', 'loop'], moved(node, a, b), { on: 1, ids: [...below(node).map(({ id }) => id), ...joined] });
      tape.close(bar);
    }
  }
  else {
    let told = right;
    const visit = (node, side) => {
      const { val, left: a, right: b } = node, up = path.at(-1), depth = path.length + 1, bar = tape.open(NOW, depth), again = done.has(node), from = side ? [side] : [], twice = lost && a === b && a;
      const ids = open.push([node.id], node);
      open.paint();
      path.push(node);
      vars.root = `root = ${val}`;
      let odd = false, say;
      if (lost) {
        const drop = again ? [] : below(a);
        odd = !told && !!(a || b) && !again;
        if (!again) { node.left = b; if (a || b) swaps++; }
        gone.push(...drop);
        paint();
        gone.forEach(({ id }) => { at[id].lane = BAD; });
        say = again ? `${w(NOW, val)} comes again, because both sides of ${up.val} lead to it. ${twice ? `Its own sides are both ${b.val}.` : 'Nothing is below it.'}` : a && b ? `${w(BAD, `${a.val} is lost`)}. ${w(NOW, val)} has ${b.val} on the left now, and so it gets ${b.val} on the right too.`
          : a ? `${w(BAD, `${a.val} is lost`)}. ${w(NOW, val)} has nothing on the left now, and so it gets nothing on the right too.` : b ? `${odd ? w(BAD, 'Both sides') : 'Both sides'} of ${w(NOW, val)} lead to ${b.val} now, because the right one stays where it is.` : `${w(NOW, val)} has no children, so nothing changes places.`;
      }
      else if (numbers) {
        const hang = [a, b].some(kid => kid && (kid.left || kid.right)), one = !!a !== !!b;
        odd = !told && (one || !!a && !!b && hang);
        if (a && b) { [a.val, b.val] = [b.val, a.val]; at[a.id].text = a.val; at[b.id].text = b.val; swaps++; }
        paint();
        say = one ? `${w(NOW, val)} has only one child, so this version swaps nothing. ${odd ? `But ${w(BAD, (a || b).val)} has to go to ${w(BAD, 'the other side')}.` : `${(a || b).val} stays where it is.`}`
          : a ? `${w(KEPT, a.val)} and ${w(KEPT, b.val)} change places${odd ? `, but what is below them ${w(BAD, 'does not go with them')}` : ` below ${w(NOW, val)}`}.` : `${w(NOW, val)} has no children, so nothing changes places.`;
        if (a && b) at[a.id].lane = at[b.id].lane = KEPT;
        if (odd) (one ? [a || b] : [...below(a).slice(1), ...below(b).slice(1)]).forEach(({ id }) => { at[id].lane = BAD; });
      }
      else {
        if (a || b) { swap(node); tree.arrange(); swaps++; }
        paint();
        [node.left, node.right].forEach(kid => { if (kid) at[kid.id].lane = KEPT; });
        say = moved(node, a, b);
      }
      done.add(node);
      at[node.id].lane = NOW;
      if (odd) { told = true; bar.lane = BAD; }
      step([...numbers && !(a && b) ? ['both'] : ['right', 'left', ...lost ? [] : ['keep'], ...numbers ? ['both'] : []], 'root', ...from], say, { depth, on: 1, ids: [...below(node).map(({ id }) => id), ...ids], bad: odd });
      gone.splice(0).forEach(({ id }) => { at[id].gone = true; });
      if (node.left) visit(node.left, 'goleft');
      if (node.right) visit(node.right, 'goright');
      open.back();
      open.paint(KEPT);
      path.pop();
      tape.close(bar);
    };
    visit(root);
  }

  for (const key of Object.keys(vars)) delete vars[key];
  const left = below(root).filter((node, i, all) => all.indexOf(node) === i), missing = nodes.length - left.length;
  nodes.forEach(({ id }) => { at[id].lane = right ? KEPT : BAD; });
  step(['ret'], right ? `${kind === 'deep' || queued ? 'Done. Every' : `Right by luck: ${nodes.length === 1 ? 'there was nothing to swap' : 'nothing was below the two numbers'}. Every`} left side is a right side now.`
    : numbers ? `Wrong answer: only the numbers changed places, but the tree has ${w(BAD, 'the same shape')} as before.` : `Wrong answer: ${missing ? `${w(BAD, count(missing, 'node is', 'nodes are'))} lost, and ` : ''}the two sides of a node are ${w(BAD, 'always the same')} now.`, { bad: !right });
  tape.close(whole);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board: { sheets: [{ name: 'root', ...tree.room }, queued ? { name: 'queue', cols: Math.max(2, queue.most), start: 1 } : { name: 'calls', ...open.sheet, start: 1 }] }, answer: treeList(root), right, swaps };
}
// how many columns the widest tree needs that comes up when the sides are swapped level by level
function widest(list) {
  const nodes = treeOf(list), queue = [nodes[0]];
  let most = 0;
  for (const node of queue) { [node.left, node.right] = [node.right, node.left]; most = Math.max(most, seatTree(nodes[0]).cols); queue.push(...[node.left, node.right].filter(Boolean)); }
  return most;
}
