/* Inorder Successor in BST, with no drawing in this file. trace(kind, { list, p }) runs the real algorithm on the tree that LeetCode writes as this list, for
   the node with the number p, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { walk: {}, order: {}, first: {}, last: {} };

const walkJava = `class Solution {
    public TreeNode inorderSuccessor(TreeNode root, TreeNode p) {§root
        TreeNode next = null;§none
        while (root != null) {§loop
            if (root.val > p.val) {§larger
                // It comes after p, but there can be a smaller one on its left
                next = root;§next
                root = root.left;§left
            }
            else root = root.right;§right
        }
        return next;§ret
    }
}`;
const firstJava = `class Solution {
    public TreeNode inorderSuccessor(TreeNode root, TreeNode p) {§root
        while (root != null) {§loop
            // Mistake: there can be a smaller one on its left
            if (root.val > p.val) return root;§next
            root = root.right;§right
        }
        return null;§ret
    }
}`;
const lastJava = `class Solution {
    public TreeNode inorderSuccessor(TreeNode root, TreeNode p) {§root
        TreeNode next = null;§none
        while (root != null) {§loop
            // Mistake: the last one on the way can be p itself
            next = root;§next
            root = root.val > p.val ? root.left : root.right;§go
        }
        return next;§ret
    }
}`;
const orderJava = `import java.util.*;

class Solution {
    public TreeNode inorderSuccessor(TreeNode root, TreeNode p) {§root
        Deque<TreeNode> stack = new ArrayDeque<>();§stack
        TreeNode before = null;§none
        while (root != null || !stack.isEmpty()) {§loop
            for (; root != null; root = root.left) stack.push(root);§push
            root = stack.pop();§pop
            if (before == p) return root;§found
            before = root;§before
            root = root.right;§right
        }
        return null;§ret
    }
}`;
const listing = kind => javaLines(kind === 'walk' ? walkJava : kind === 'first' ? firstJava : kind === 'last' ? lastJava : orderJava);

function trace(kind, { list, p }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), order = kind === 'order', first = kind === 'first', last = kind === 'last', nodes = treeOf(list), tree = makeTree(tape, 0, nodes, { seats: seatOrder(nodes), wide: 3 }), { root } = tree, sorted = inOrder(root);
  const start = nodes.find(({ val }) => val === p), want = sorted[sorted.indexOf(start) + 1] || null, search = makeDescent(tape, tree), walk = order ? makeWalk(tape, tree) : null, line = at[start.id].col + 1, name = node => node ? String(node.val) : 'null';
  // the way down, which is the same in every version that goes one way
  const way = [];
  for (let node = root; node; node = node.val > p ? node.left : node.right) way.push(node);
  const answer = first ? way.find(({ val }) => val > p) || null : last ? way.at(-1) : want, right = answer === want;
  let next = null, told = right;
  // everything that is larger than p stands behind the pane
  const step = (lines, say, { tags = [], ...more } = {}) => snap(lines, say, { seen: order ? walk.row.nodes.length : search.seen, best: name(next), line, edges: tree.edges(), tags: [{ name: 'p', id: start.id, side: 'up', lane: IN }, ...next ? [{ name: 'next', id: next.id, side: next === start ? 'down' : 'up', lane: KEPT }] : [], ...tags], ...more });
  function finish(key = 'ret') {
    for (const name of Object.keys(vars)) delete vars[name];
    vars[key] = answer ? `node ${answer.val}` : 'null';
    next = null;
    nodes.forEach(node => { at[node.id].lane = node === answer ? right ? KEPT : BAD : node === want ? KEPT : IN; });
    if (order) walk.row.nodes.forEach((node, i) => { at[walk.row.ids[i]].lane = node === answer ? KEPT : DONE; });
    step([key], right ? `${first ? 'Right by luck: nothing smaller was on its left. ' : last ? 'Right by luck: p has something on its right. ' : 'Done. '}${want ? `${w(KEPT, want.val)} comes right after ${p}.` : `${p} is the largest, so nothing comes after it.`}`
      : `Wrong answer: ${w(BAD, answer.val)}${answer === start ? ' is p itself' : answer.val > p ? ' comes later' : ' comes earlier'}. ${want ? `Right after ${p} comes ${w(KEPT, want.val)}.` : `${p} is the largest, so nothing comes after it.`}`, { best: name(answer), bad: !right });
    tape.close(whole);
    return { kind, list, p, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board: { close: 22, fence: [1], sheets: [{ name: 'tree', ...tree.room }, ...order ? walk.sheets : []] }, answer: answer ? answer.val : null, right };
  }

  step(['root'], `Which number comes right after ${p} in sorted order? All larger ones stand behind the pane.`);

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
      const bar = tape.open(NOW, 1), now = walk.pop(), found = before === start;
      vars.stack = walk.text; vars.pop = `root = ${now.val}`;
      if (found) { vars.found = `node ${now.val}`; next = now; } else vars.before = `before = ${now.val}`;
      step([found ? 'found' : 'before', 'pop', 'loop'], found ? `${w(NOW, now.val)} comes next in order, and ${p} was the one before it. So this is the answer.` : now === start ? `${w(NOW, now.val)} is p itself. So ${now.right || walk.size ? 'the next one that comes is the answer' : 'nothing comes after it'}.` : `${w(NOW, now.val)} comes next in order. It is still smaller than ${p}.`, { on: 2, ids: [now.id, walk.row.ids.at(-1)] });
      tape.close(bar);
      if (found) return finish('found');
      before = now;
      node = now.right;
    }
  }

  for (const [k, node] of way.entries()) {
    const { val } = node, larger = val > p, where = larger ? 'left' : 'right', then = way[k + 1] || null, stops = first && larger, odd = !told && (first ? larger : !larger && (!want || way.slice(0, k).includes(want))), bar = tape.open(odd ? BAD : larger ? NOW : KEPT, 1), look = search.look(node, stops ? null : then, odd ? BAD : NOW), here = w(odd ? BAD : NOW, val), old = next;
    told ||= odd;
    if (larger || last) next = node;
    else if (next) at[next.id].lane = KEPT;             // it can still be the answer
    const go = last ? 'go' : larger ? 'left' : 'right';
    if (stops) vars.next = `node ${val}`; else { if (larger || last) vars.next = `next = ${val}`; vars[go] = `root = ${name(then)}`; }
    const self = node === start;
    step(stops ? ['next', 'loop'] : larger || last ? [go, 'next', ...last ? [] : ['larger'], 'loop'] : ['right', 'loop'],
      stops ? odd ? `${here} is larger than ${p}, so this version returns it. But ${w(BAD, `${want.val} on its left`)} is larger too.` : `${here} is larger than ${p}, so this version returns it.`
        : odd ? `${here} ${old ? `takes the place of ${old.val}, because it comes later` : 'is kept, because it is the last one so far'}. But ${w(BAD, self ? 'this is p itself' : `it is smaller than ${p}`)}.`
        : last ? `${here} is kept, because it is the last one so far. ${then ? `The search goes to the ${where}` : `Nothing is on its ${where}`}.`
        : larger ? `${here} is larger than ${p}, so it is next for now. ${then ? 'A smaller one can only be on its left' : 'Nothing smaller is on its left'}.` : self ? `This is ${here} itself${then ? ', so what comes next has to be on its right' : `. Nothing is on its right${next ? `, so ${w(KEPT, next.val)} stays the next one` : ''}`}.` : `${here} is smaller than ${p}, so the search goes to the right.`,
      { ...look, tags: next === node ? [] : [{ name: 'root', id: node.id, side: 'down', lane: NOW }], bad: odd });
    tape.close(bar);
    delete vars[go];
    if (stops) return finish('next');
  }
  return finish();
}
