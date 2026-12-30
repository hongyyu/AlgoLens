/* Lowest Common Ancestor of a Binary Search Tree, with no drawing in this file. trace(kind, { list, p, q }) runs the real algorithm on the tree that LeetCode
   writes as this list, for the nodes with the numbers p and q, and records every step on a tape from ../shared/board.js. listing(kind) is the Java
   shown beside it. */
const KINDS = { one: {}, ways: {}, order: {}, below: {} };

const oneJava = `class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {§root
        while (true) {§loop
            if (p.val < root.val && q.val < root.val) root = root.left;§left
            else if (p.val > root.val && q.val > root.val) root = root.right;§right
            else return root;§ret
        }
    }
}`;
const orderJava = `class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {§root
        while (true) {§loop
            // Mistake: q can be the smaller one of the two
            if (q.val < root.val) root = root.left;§left
            else if (p.val > root.val) root = root.right;§right
            else return root;§ret
        }
    }
}`;
const belowJava = `class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {§root
        while (true) {§loop
            // Mistake: with <= and >=, this goes past p or q itself
            if (p.val <= root.val && q.val <= root.val) root = root.left;§left
            else if (p.val >= root.val && q.val >= root.val) root = root.right;§right
            else return root;§ret
        }
    }
}`;
const waysJava = `import java.util.*;

class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {§root
        List<TreeNode> a = way(root, p), b = way(root, q);§both
        int i = 0;§zero
        // The last one that is on both ways
        while (i < a.size() && i < b.size() && a.get(i) == b.get(i)) i++;§same
        return a.get(i - 1);§ret
    }

    private List<TreeNode> way(TreeNode node, TreeNode goal) {§way
        List<TreeNode> way = new ArrayList<>();
        for (; node != goal; node = goal.val < node.val ? node.left : node.right) way.add(node);§go
        way.add(goal);§goal
        return way;
    }
}`;
const listing = kind => javaLines(kind === 'one' ? oneJava : kind === 'order' ? orderJava : kind === 'below' ? belowJava : waysJava);

function trace(kind, { list, p, q }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), ways = kind === 'ways', order = kind === 'order', below = kind === 'below', nodes = treeOf(list), tree = makeTree(tape, 0, nodes, { seats: seatOrder(nodes), wide: 3 }), { root } = tree, [a, b] = [p, q].map(v => nodes.find(({ val }) => val === v));
  const want = wayUp(b).find(node => wayUp(a).includes(node)), search = makeDescent(tape, tree), marks = [{ name: 'p', id: a.id, side: 'up', lane: IN }, { name: 'q', id: b.id, side: 'up', lane: IN }], sheets = [{ name: 'tree', ...tree.room }];
  // where this version goes from a node, or nothing if it stops there
  const turn = ({ val }) => order ? q < val ? 'left' : p > val ? 'right' : '' : below ? p <= val && q <= val ? 'left' : p >= val && q >= val ? 'right' : '' : p < val && q < val ? 'left' : p > val && q > val ? 'right' : '';
  let answer = ways ? want : root, told;
  while (answer && !ways && turn(answer)) answer = answer[turn(answer)];
  const right = told = answer === want, name = v => v === p ? 'p' : 'q', other = v => v === p ? q : p;
  const step = (lines, say, { tags = [], ...more } = {}) => snap(lines, say, { seen: search.seen, left: search.left, edges: tree.edges(), tags: [...marks, ...tags], ...more });
  const end = () => { tape.close(whole); return { kind, list, p, q, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board: { sheets }, broken: !answer, answer: answer && answer.val, right }; };
  function finish() {
    const trail = [...wayUp(a).slice(0, wayUp(a).indexOf(want) + 1), ...wayUp(b).slice(0, wayUp(b).indexOf(want) + 1)];
    for (const key of Object.keys(vars)) delete vars[key];
    vars.ret = `${answer.val}`;
    nodes.forEach(node => { at[node.id].lane = node === answer && !right ? BAD : trail.includes(node) ? KEPT : IN; });
    step(['ret'], right ? `${order ? 'Right by luck: p is the smaller one. ' : below ? 'Right by luck: neither of them is above the other. ' : 'Done. '}The ways down to ${p} and ${q} part at ${w(KEPT, want.val)}.` : `Wrong answer: ${w(BAD, answer.val)}. The ways down to ${p} and ${q} part at ${w(KEPT, want.val)}.`, { left: 1, bad: !right, edges: tree.edges(node => trail.includes(node) && trail.includes(node.up) ? [KEPT] : []) });
    return end();
  }

  step(['root'], `Which is the lowest node that has both ${p} and ${q} below it, or is one of them itself?`);

  if (ways) {
    const rows = [a, b].map(goal => wayUp(goal).reverse()), ids = [[], []], found = new Set, long = Math.max(...rows.map(row => row.length)), names = ['a', 'b'];
    sheets.push({ name: 'ways', cols: long + 1, rows: 2, start: 1, print: names.map((name, row) => [.1, name, row, .9]) });
    rows.forEach((row, k) => {
      const goal = [p, q][k], bar = tape.open(KEPT, 1);
      row.forEach((node, i) => { const id = tape.copy(node.id); Object.assign(at[id], { sheet: 1, col: i + 1, row: k, gone: false, lane: KEPT }); ids[k].push(id); found.add(node); });
      nodes.forEach(node => { at[node.id].lane = row.includes(node) ? KEPT : IN; });
      if (k) ids[0].forEach(id => { at[id].lane = IN; });
      vars.both = `${names[k]} = [${row.map(({ val }) => val).join(', ')}]`;
      vars.way = `goal = ${goal}`;
      step(['goal', 'go', 'way', 'both'], row.length === 1 ? `${w(KEPT, goal)} is the root, so the way there has only one node.` : `The way down to ${goal} is ${row.map(({ val }) => w(KEPT, val)).join(' ')}. Smaller numbers are always on the left.`,
        { seen: found.size, left: row.length, on: 1, ids: [...row.map(({ id }) => id), ...ids[k]], edges: tree.edges(node => row.includes(node) && row.includes(node.up) ? [KEPT] : []) });
      tape.close(bar);
    });
    delete vars.way;
    vars.both = rows.map((row, k) => `${names[k]} = [${row.map(({ val }) => val).join(', ')}]`).join(', ');
    const bar = tape.open(NOW, 1), same = rows[0].filter(node => rows[1].includes(node)).length;
    for (let i = 0; i < Math.min(long, same + 1); i++) {
      const [x, y] = rows.map(row => row[i]), fits = x && x === y;
      nodes.forEach(node => { const k = rows[0].indexOf(node); at[node.id].lane = node === x || node === y ? NOW : k >= 0 && k < i ? DONE : IN; });
      ids.forEach((row, k) => row.forEach((id, j) => { at[id].lane = j < i ? DONE : j === i ? NOW : IN; }));
      vars.same = `i = ${fits ? i + 1 : i}`;
      step(['same'], fits ? `${w(NOW, x.val)} is on both ways${i ? ' too' : ''}.` : x && y ? `${w(NOW, x.val)} and ${w(NOW, y.val)} are different. So ${want.val} is the last one on both ways.` : `The way to ${x ? q : p} has come to its end. So ${want.val} is the last one on both ways.`,
        { seen: found.size, left: Math.max(1, same - i), depth: i ? 2 : 1, on: 1, ids: [...ids.flat(), ...[x, y].filter(Boolean).map(({ id }) => id)], edges: tree.edges(node => rows.some(row => row.includes(node)) ? [KEPT] : []) });
    }
    tape.close(bar);
    return finish();
  }

  for (let node = root; node;) {
    const { val } = node, side = turn(node), next = side && node[side], odd = !told && node === want, bar = tape.open(odd ? BAD : side === 'right' ? KEPT : NOW, 1), look = search.look(node, side ? next : null, odd ? BAD : NOW), self = [p, q].find(v => v === val);
    told ||= odd;
    if (side) vars[side] = `root = ${next ? next.val : 'null'}`;
    const v = order ? side === 'left' ? q : p : 0, than = side === 'left' ? 'smaller' : 'larger', here = w(odd ? BAD : NOW, val);
    const say = !side ? self !== undefined ? `This is ${name(self)} itself, and ${other(self)} is below it. So the ways part at ${here}.` : `${Math.min(p, q)} is smaller than ${here}, and ${Math.max(p, q)} is larger. So this is where the ways part.`
      : order ? odd ? `${name(v)} is ${than} than ${here}, so this version goes to the ${side}. But ${other(v) === val ? w(BAD, `this is ${name(other(v))} itself`) : `${name(other(v))} is ${w(BAD, 'on the other side')}`}.` : `${name(v)} is ${than} than ${here}, so this version goes to the ${side}.`
      : below && told && !right ? odd ? `This is ${name(self)} itself, so the search has to end. But this version ${w(BAD, 'still goes on')} to the ${side}.` : `Neither ${p} nor ${q} is ${side === 'left' ? 'larger' : 'smaller'} than ${here}, so it goes to the ${side}.` : `Both ${p} and ${q} are ${than} than ${here}, so they are on the ${side}.`;
    step([side || 'ret', 'loop'], say, { ...look, left: side ? search.left : 1, tags: [{ name: 'root', id: node.id, side: 'down', lane: NOW }], bad: odd });
    tape.close(bar);
    if (!side) return finish();
    if (!next) {
      at[node.id].lane = BAD;
      step([side, 'loop'], `Nothing is on the ${side} of ${w(BAD, val)}. So root is null now, and Java stops with ${w(BAD, 'an error')}.`, { bad: true, ids: [node.id], tags: [{ name: 'root', id: node.id, side: 'down', lane: NOW }] });
      return end();
    }
    delete vars[side];
    node = next;
  }
}
