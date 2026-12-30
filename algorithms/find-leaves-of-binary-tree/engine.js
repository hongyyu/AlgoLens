/* Find Leaves of Binary Tree, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the tree that LeetCode writes as this
   list, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { queue: {}, height: {}, depth: {}, min: {} };

const queueJava = `import java.util.*;

class Solution {
    private final Map<TreeNode, TreeNode> parents = new HashMap<>();§parents
    private final Map<TreeNode, Integer> children = new HashMap<>();§children
    private final Queue<TreeNode> leaves = new ArrayDeque<>();§queue

    public List<List<Integer>> findLeaves(TreeNode root) {§root
        read(root, null);§read
        List<List<Integer>> rounds = new ArrayList<>();§rounds
        while (!leaves.isEmpty()) {§loop
            List<Integer> round = new ArrayList<>();§round
            for (int size = leaves.size(); size > 0; size--) {§for
                TreeNode node = leaves.remove(), parent = parents.get(node);§take
                round.add(node.val);§add
                // Without its last child, the parent is a leaf itself
                if (parent != null && children.merge(parent, -1, Integer::sum) == 0) leaves.add(parent);§free
            }
            rounds.add(round);§next
        }
        return rounds;§ret
    }

    private void read(TreeNode node, TreeNode parent) {
        if (node == null) return;
        parents.put(node, parent);
        children.put(node, (node.left == null ? 0 : 1) + (node.right == null ? 0 : 1));
        if (children.get(node) == 0) leaves.add(node);§leaf
        read(node.left, node);
        read(node.right, node);
    }
}`;
const heightJava = kind => `import java.util.*;

class Solution {
    private final List<List<Integer>> rounds = new ArrayList<>();§rounds

    public List<List<Integer>> findLeaves(TreeNode root) {§root
        height(root);§read
        return rounds;§ret
    }

    private int height(TreeNode node) {§visit
        if (node == null) return -1;
${kind === 'min' ? `        // Mistake: a node is only a leaf when both of its sides are gone
        int height = 1 + Math.min(height(node.left), height(node.right));§height` : `        // It takes as many rounds as the taller side
        int height = 1 + Math.max(height(node.left), height(node.right));§height`}
        if (height == rounds.size()) rounds.add(new ArrayList<>());§new
        rounds.get(height).add(node.val);§add
        return height;
    }
}`;
const depthJava = `import java.util.*;

class Solution {
    public List<List<Integer>> findLeaves(TreeNode root) {§root
        LinkedList<List<Integer>> rounds = new LinkedList<>();§rounds
        Queue<TreeNode> queue = new ArrayDeque<>();§queue
        if (root != null) queue.add(root);§leaf
        while (!queue.isEmpty()) {§loop
            List<Integer> round = new ArrayList<>();§round
            for (int size = queue.size(); size > 0; size--) {§for
                TreeNode node = queue.remove();§take
                round.add(node.val);§add
                if (node.left != null) queue.add(node.left);§left
                if (node.right != null) queue.add(node.right);§right
            }
            // Mistake: a leaf can be on any level, and not only on the lowest one
            rounds.addFirst(round);§next
        }
        return rounds;§ret
    }
}`;
const listing = kind => javaLines(kind === 'queue' ? queueJava : kind === 'depth' ? depthJava : heightJava(kind));

const kidsOf = node => [node.left, node.right].filter(Boolean), postorder = node => node ? [...postorder(node.left), ...postorder(node.right), node] : [];
const high = (node, of = Math.max) => node ? 1 + of(high(node.left, of), high(node.right, of)) : -1;
// the nodes of every round, in the order in which a version finds them
function roundsOf(nodes, kind) {
  const rounds = [], deepest = nodes.at(-1).deep;
  if (kind === 'queue') { const left = new Map(nodes.map(node => [node, kidsOf(node).length])), pre = node => [node, ...kidsOf(node).flatMap(pre)]; for (let queue = pre(nodes[0]).filter(node => !left.get(node)); queue.length;) { rounds.push(queue); queue = queue.flatMap(({ up }) => { if (!up) return []; left.set(up, left.get(up) - 1); return left.get(up) ? [] : [up]; }); } return rounds; }
  for (const node of kind === 'depth' ? nodes : postorder(nodes[0])) (rounds[kind === 'depth' ? deepest - node.deep : high(node, kind === 'min' ? Math.min : Math.max)] ||= []).push(node);
  return rounds;
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), queued = kind === 'queue', levels = kind === 'depth', nodes = treeOf(list), rounds = roundsOf(nodes, kind), OUT = queued || levels ? 2 : 1;
  const fits = (node, k) => high(node) === k, right = rounds.every((round, k) => round.every(node => fits(node, k))), want = high(nodes[0]) + 1, out = makeLists(tape, OUT, rounds.map(({ length }) => length)), tree = makeTree(tape, 0, nodes, { wide: out.sheet.cols }), { root } = tree, queue = OUT > 1 ? makeQueue(tape, 1) : null;
  const board = { sheets: [{ name: 'root', ...tree.room }, ...queue ? [{ name: queued ? 'leaves' : 'queue', cols: 2, start: 1 }] : [], { name: 'rounds', ...out.sheet, start: 1 }] };
  const step = (lines, say, more) => snap(lines, say, { done: out.size, made: out.made, edges: tree.edges(), ...more }), put = (node, lane) => { const k = rounds.findIndex(round => round.includes(node)); return out.put(k, rounds[k].indexOf(node), node.id, lane); };
  const show = () => { if (queue) vars.queue = `[${queue.items.map(({ item }) => item.val).join(', ')}]`; vars.rounds = out.text(); }, add = node => { at[node.id].lane = KEPT; return queue.push(node.id, node, { lane: KEPT }); }, names = nodes => nodes.map(({ val }) => w(KEPT, val)).join(nodes.length > 2 ? ', ' : ' and ');
  function finish() {
    for (const key of Object.keys(vars)) if (key !== 'rounds') delete vars[key];
    nodes.forEach(({ id }) => { at[id].lane = DONE; });
    rounds.forEach((round, k) => round.forEach((node, i) => { at[out.ids[k][i]].lane = fits(node, k) ? KEPT : BAD; }));
    const stray = rounds.flatMap((round, k) => round.filter(node => !fits(node, k)).map(node => [node, k]))[0];
    step(['ret'], right ? `${levels ? 'Right by luck: all leaves were on the lowest level. ' : kind === 'min' ? 'Right by luck: no node had one side taller than the other. ' : 'Done. '}The tree is gone after ${count(want, 'round')}.`
      : `Wrong answer: ${w(BAD, stray[0].val)} is in round ${stray[1]}, but it ${high(stray[0]) ? `only becomes a leaf in round ${high(stray[0])}` : 'is a leaf right at the start'}.`, { bad: !right, on: OUT });
    tape.close(whole);
    if (queue) board.sheets[1].cols = Math.max(2, queue.most);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: rounds.map(round => round.map(({ val }) => val)), right, rounds: want };
  }

  step(['root'], 'All leaves are picked at once. Then others are leaves, and they are picked in the next round.');

  if (queued) {
    const left = new Map(nodes.map(node => [node, kidsOf(node).length])), first = rounds[0].map(add);
    show();
    step(['leaf', 'read', 'queue', 'parents', 'children'], `${count(first.length, 'node has', 'nodes have')} no children, so ${first.length > 1 ? 'they go' : 'it goes'} into the queue: ${names(rounds[0])}.`, { on: 1, ids: [...rounds[0].map(({ id }) => id), ...first] });
    for (let k = 0; queue.size; k++) {
      const bar = tape.open(KEPT, 1), size = queue.size;
      for (let i = 0; i < size; i++) {
        const node = queue.shift(), { up } = node, last = up && left.get(up) === 1, id = put(node, NOW);
        if (up) left.set(up, left.get(up) - 1);
        at[node.id].gone = true;
        const joined = last ? [add(up)] : [];
        vars.take = `node = ${node.val}, parent = ${up ? up.val : 'null'}`;
        show();
        step(['add', 'take', ...up ? ['free'] : [], 'for', ...i ? [] : ['round', 'loop']], `${w(NOW, node.val)} is picked${i ? '' : ` in round ${k}`}. ${!up ? 'That was the root, so nothing is left.' : last ? `${w(KEPT, up.val)} has no other child, so it is a leaf now.` : `${up.val} still has another child.`}`, { depth: i ? 2 : 1, on: 1, ids: [...up ? [up.id] : [], id, ...joined] });
        at[id].lane = KEPT;
      }
      tape.close(bar);
    }
    return finish();
  }

  if (levels) {
    add(root);
    show();
    step(['leaf', 'queue'], `This version reads the tree level by level, from the root ${w(KEPT, root.val)} on.`, { on: 1, ids: [root.id, ...queue.ids] });
    let told = false;
    for (let k = 0; queue.size; k++) {
      const bar = tape.open(KEPT, 1), size = queue.size, place = rounds.length - 1 - k;
      for (let i = 0; i < size; i++) {
        const node = queue.shift(), kids = kidsOf(node), strays = !told && !fits(node, place), lane = strays ? BAD : NOW, id = put(node, lane);
        told ||= strays;
        if (strays) bar.lane = BAD;
        at[node.id].lane = lane;
        const joined = kids.map(add);
        vars.take = `node = ${node.val}`;
        show();
        step(['add', 'take', ...node.left ? ['left'] : [], ...node.right ? ['right'] : [], 'for', ...i ? [] : ['round', 'loop']], strays ? kids.length ? `${w(BAD, node.val)} is on level ${k}, so this version picks it in round ${place}. But that is ${w(BAD, 'too late')}.` : `${w(BAD, node.val)} is ${w(BAD, 'a leaf already')}. But this version picks it in round ${place}, because it is on level ${k}.` : `${w(NOW, node.val)} is on level ${k}, so it goes to round ${place}.`,
          { depth: i ? 2 : 1, on: 1, ids: [node.id, id, ...joined], bad: strays, trays: { 0: [[KEPT, 0, tree.room.cols, k]] } });
        at[id].lane = strays ? BAD : KEPT; at[node.id].lane = DONE;
      }
      tape.close(bar);
    }
    return finish();
  }

  const min = kind === 'min', path = [];
  let told = false;
  const visit = node => {
    const bar = tape.open(NOW, node.deep + 1), of = min ? Math.min : Math.max;
    path.push(node);
    if (node.left) visit(node.left);
    if (node.right) visit(node.right);
    path.pop();
    const sides = [node.left, node.right].map(kid => high(kid, of)), height = 1 + of(...sides), strays = !told && height !== high(node), lane = strays ? BAD : NOW, first = !out.ids[height].length, id = put(node, lane), kids = kidsOf(node);
    told ||= strays;
    if (strays) bar.lane = BAD;
    path.forEach(up => { at[up.id].lane = KEPT; });
    at[node.id].lane = lane;
    vars.visit = `node = ${node.val}`; vars.height = `height = ${height}`;
    show();
    step(['add', ...first ? ['new'] : [], 'height', 'visit'], strays ? `The heights below ${w(BAD, node.val)} are ${sides[0]} and ${sides[1]}. With ${w(BAD, 'the smaller one')}, it gets the height ${height} instead of ${high(node)}.`
      : !kids.length ? `${w(NOW, node.val)} has no children, so its height is 0, and it goes into round 0.` : `The heights below ${w(NOW, node.val)} are ${sides[0]} and ${sides[1]}, so its own is ${height}, and it goes into round ${height}.`, { depth: node.deep + 1, on: OUT, ids: [node.id, ...kids.map(kid => kid.id), id], bad: strays });
    at[id].lane = strays ? BAD : KEPT; at[node.id].lane = DONE;
    tape.close(bar);
  };
  visit(root);
  return finish();
}
