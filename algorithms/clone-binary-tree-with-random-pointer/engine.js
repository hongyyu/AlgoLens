/* Clone Binary Tree With Random Pointer, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the tree that LeetCode writes as this
   list, with the place of the node that each random pointer leads to, and records every step on a tape from ../shared/board.js. listing(kind) is the Java
   shown beside it. */
const KINDS = { once: {}, twice: {}, extra: {}, value: {} };

const onceJava = `import java.util.*;

class Solution {
    private final Map<Node, NodeCopy> copies = new HashMap<>();§copies

    public NodeCopy copyRandomBinaryTree(Node root) {§root
        if (root == null) return null;§none
        // A random pointer can have been here before
        if (copies.containsKey(root)) return copies.get(root);§known
        NodeCopy copy = new NodeCopy(root.val);§copy
        copies.put(root, copy);§put
        copy.left = copyRandomBinaryTree(root.left);§left
        copy.right = copyRandomBinaryTree(root.right);§right
        copy.random = copyRandomBinaryTree(root.random);§random
        return copy;§ret
    }
}`;
const extraJava = `class Solution {
    public NodeCopy copyRandomBinaryTree(Node root) {§root
        if (root == null) return null;§none
        NodeCopy copy = new NodeCopy(root.val);§copy
        copy.left = copyRandomBinaryTree(root.left);§left
        copy.right = copyRandomBinaryTree(root.right);§right
        // Mistake: this is one more copy, and not the one in the tree
        if (root.random != null) copy.random = new NodeCopy(root.random.val);§random
        return copy;§ret
    }
}`;
const twiceJava = kind => `import java.util.*;

class Solution {
    private final Map<${kind === 'value' ? 'Integer' : 'Node'}, NodeCopy> copies = new HashMap<>();§copies

    public NodeCopy copyRandomBinaryTree(Node root) {§root
        NodeCopy copy = copyTree(root);§first
        link(root, copy);§second
        return copy;§ret
    }

    private NodeCopy copyTree(Node node) {§tree
        if (node == null) return null;
        NodeCopy copy = new NodeCopy(node.val);§copy
${kind === 'value' ? `        // Mistake: two nodes can have the same number
        copies.put(node.val, copy);§put` : `        copies.put(node, copy);§put`}
        copy.left = copyTree(node.left);§left
        copy.right = copyTree(node.right);§right
        return copy;
    }

    // Now all copies are there, also those that a random pointer leads to
    private void link(Node node, NodeCopy copy) {§link
        if (node == null) return;
        if (node.random != null) copy.random = copies.get(node.random${kind === 'value' ? '.val' : ''});§random
        link(node.left, copy.left);§goleft
        link(node.right, copy.right);§goright
    }
}`;
const listing = kind => javaLines(kind === 'once' ? onceJava : kind === 'extra' ? extraJava : twiceJava(kind));

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), once = kind === 'once', extra = kind === 'extra', value = kind === 'value', numbers = list.map(one => one && one[0]), nodes = treeOf(numbers), old = makeTree(tape, 0, nodes);
  let k = 0;
  const placed = list.map(one => one ? nodes[k++] : null), twins = treeOf(numbers), copy = makeTree(tape, 1, twins, { hidden: true }), twin = node => twins[nodes.indexOf(node)], { root } = old;
  nodes.forEach(node => { const [, to] = list[placed.indexOf(node)]; node.random = to === null ? null : placed[to]; });
  // which node the copy of each random pointer leads to in the end. By number, that is the last one that was copied with this number
  const last = new Map(everyNode(root).map(node => [node.val, node])), goal = node => value && node.random ? last.get(node.random.val) : node.random, right = extra ? nodes.every(node => !node.random) : nodes.every(node => goal(node) === node.random);
  const open = makeOpen(tape, 2, ['node']), lit = new Set, done = new Set, joined = new Set, copied = new Set, set = new Map, spare = [], piles = new Map;
  let told = right, now = null;
  // the lines of a tree, and an arrow for every random pointer. Where both would be the same line, only the arrow is there
  const edges = () => {
    const arrows = [...nodes.filter(({ random }) => random).map(node => [node.id, node.random.id, now === node ? NOW : DONE, true]), ...[...set].map(([node, [to, lane]]) => [twin(node).id, to, lane, true])].filter(([a, b]) => a !== b), taken = new Set(arrows.flatMap(([a, b]) => [`${a} ${b}`, `${b} ${a}`]));
    return [...old.edges(node => lit.has(node) && lit.has(node.up) ? [KEPT] : []), ...copy.edges().filter(([, b]) => joined.has(nodes[twins.findIndex(({ id }) => id === b)]))].filter(([a, b]) => !taken.has(`${a} ${b}`)).concat(arrows);
  };
  const step = (lines, say, more) => snap(lines, say, { copied: copied.size, set: set.size, edges: edges(), ...more }), paint = () => nodes.forEach(node => { at[node.id].lane = lit.has(node) ? KEPT : done.has(node) ? DONE : IN; if (!at[twin(node).id].gone) at[twin(node).id].lane = lit.has(node) ? KEPT : done.has(node) ? DONE : IN; });
  // everything that stands in the place of a copy, the one of the tree at the bottom
  const seat = node => { const { sheet, col, row } = at[twin(node).id]; (piles.get(node) || []).forEach((id, level) => Object.assign(at[id], { sheet, col, row, level })); };
  const make = node => { const { id } = twin(node), before = tape.steps.at(-1); if (before) before.at[id] = { ...at[node.id], gone: true }; at[id].gone = false; copied.add(node); piles.set(node, [id, ...piles.get(node) || []]); seat(node); return id; };
  const know = more => { for (const key of ['root', 'tree', 'link', 'copy', 'random']) delete vars[key]; if (!extra) vars.copies = count(copied.size, 'copy', 'copies'); Object.assign(vars, more); }, itself = node => node.random === node ? 'itself' : node.random.val;
  function finish() {
    for (const key of Object.keys(vars)) delete vars[key];
    lit.clear(); done.clear(); now = null;
    nodes.forEach(node => { at[node.id].lane = DONE; at[twin(node).id].lane = KEPT; });
    for (const [node, target] of set) target[1] = right || !extra && goal(node) === node.random ? KEPT : BAD;
    const bad = nodes.filter(node => node.random && (extra || goal(node) !== node.random));
    spare.forEach(id => { at[id].lane = BAD; });
    vars.ret = `copy of ${root.val}`;
    step(['ret'], right ? extra || value ? `Right by luck: ${extra ? 'there was no random pointer to copy' : 'the map had the right copy for every number'}. The copy has ${count(nodes.length, 'node')}.` : `Done. The copy has ${count(nodes.length, 'node')} and ${count(set.size, 'random pointer')}, and none leads back to the old tree.`
      : extra ? `Wrong answer: ${w(BAD, count(spare.length, 'copy is', 'copies are'))} not in the tree, but a random pointer leads there.` : `Wrong answer: the random pointer of ${w(KEPT, bad[0].val)} leads to ${w(BAD, 'another node with the same number')}.`, { bad: !right, on: 1 });
    tape.close(whole);
    const index = node => node === null ? null : placed.indexOf(node), answer = list.map((one, i) => one && [one[0], one[1] === null ? null : extra ? -1 : index(goal(placed[i]))]);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board: { sheets: [{ name: 'root', ...old.room }, { name: 'copy', ...copy.room, beside: true }, { name: 'calls', ...open.sheet, start: 1 }] }, answer, right, pointers: set.size };
  }

  step(['root'], 'Every node also has a random pointer, which can lead to any node. The copy needs its own.');

  const enter = (node, line, key, text, lines) => {
    const depth = open.size + 1, bar = tape.open(NOW, depth), ids = open.push([node.id], node);
    lit.add(node);
    open.paint();
    return { bar, depth, ids, show(say, more = {}, mark = () => {}) { paint(); at[node.id].lane = NOW; if (!at[twin(node).id].gone) at[twin(node).id].lane = NOW; mark(); know({ [key]: text }); step(lines, say, { depth, on: 1, ids: [node.id, twin(node).id, ...ids], ...more }); } };
  };
  const leave = ({ bar }, node) => { lit.delete(node); done.add(node); open.back(); if (open.size) open.paint(KEPT); tape.close(bar); };

  if (once || extra) {
    const visit = (node, line) => {
      const { val, random, left, right: other } = node, sides = left && other ? 'Then come both of its sides' : left || other ? 'Then comes the node below it' : 'Nothing is below it';
      const call = enter(node, line, 'root', `root = ${val}`, [...once ? ['put'] : [], 'copy', 'root', ...line ? [line] : []]), { depth, ids } = call;
      make(node);
      if (node.up && line !== 'random') joined.add(node);
      call.show(`${w(NOW, val)} gets a copy. ${sides}${random ? left || other ? ', and then its random pointer.' : ', but it has a random pointer.' : '.'}`);
      for (const [kid, side] of [[left, 'left'], [other, 'right']]) if (kid) {
        if (once && copied.has(kid)) {
          joined.add(kid);
          open.paint(); paint();
          at[kid.id].lane = at[twin(kid).id].lane = NOW;
          know({ root: `root = ${kid.val}` });
          step(['known', 'root', side], `${w(NOW, kid.val)} has a copy already, because a random pointer led there. It goes below the copy of ${val}.`, { depth, on: 1, ids: [kid.id, twin(kid).id, ...ids] });
        }
        else visit(kid, side);
      }
      if (random) {
        now = node;
        const fresh = once && !copied.has(random);
        const again = () => { open.paint(); paint(); at[node.id].lane = at[twin(node).id].lane = NOW; know({ root: `root = ${val}` }); };
        if (extra) {
          const odd = !told, id = tape.copy(random.id);
          Object.assign(at[id], { gone: false, lane: BAD });
          piles.set(random, [...piles.get(random) || [], id]);
          spare.push(id);
          const { sheet, col, row } = at[twin(random).id];
          Object.assign(at[id], { sheet, col, row });
          seat(random);
          set.set(node, [id, NOW]);
          again();
          spare.forEach(id => { at[id].lane = BAD; });
          if (odd) { told = true; call.bar.lane = BAD; }
          know({ root: `root = ${val}`, random: `new copy of ${random.val}` });
          step(['random', 'root'], odd ? `The random pointer of ${w(NOW, val)} leads to ${itself(node)}. This version makes ${w(BAD, 'one more copy')} beside the tree.` : `The random pointer of ${w(NOW, val)} leads to ${itself(node)}, so there is one more copy of that too.`, { depth, on: 1, ids: [node.id, twin(node).id, id, ...ids], bad: odd });
        }
        else {
          if (fresh) {
            again();
            at[random.id].lane = KEPT;
            step(['random', 'root'], `The random pointer of ${w(NOW, val)} leads to ${w(KEPT, random.val)}, which has no copy yet. So that comes first.`, { depth, on: 1, ids: [node.id, random.id, ...ids] });
            now = null;
            visit(random, 'random');
            now = node;
          }
          set.set(node, [twin(random).id, NOW]);
          again();
          know({ root: `root = ${val}`, random: `copy of ${random.val}` });
          step(['random', ...fresh ? [] : ['known'], 'root'], fresh ? `Now the copy of ${w(NOW, val)} can lead to the copy of ${random.val}.` : random === node ? `The random pointer of ${w(NOW, val)} leads to itself, and so does the one of the copy.` : `The random pointer of ${w(NOW, val)} leads to ${random.val}, which has a copy already. So the copy leads to that.`, { depth, on: 1, ids: [node.id, twin(node).id, random.id, twin(random).id, ...ids] });
        }
        set.get(node)[1] = extra ? BAD : KEPT;
        now = null;
      }
      leave(call, node);
    };
    visit(root, null);
    return finish();
  }

  const copyTree = (node, line) => {
    const call = enter(node, line, 'tree', `node = ${node.val}`, ['put', 'copy', 'tree', line]), other = value && nodes.find(one => one !== node && copied.has(one) && one.val === node.val);
    make(node);
    if (node.up) joined.add(node);
    call.show(`${w(NOW, node.val)} gets a copy${node.up ? ` below that of ${node.up.val}` : ', which is the root of the new tree'}.${other ? ` In the map, it takes the place of the other ${node.val}.` : ''}`);
    if (node.left) copyTree(node.left, 'left');
    if (node.right) copyTree(node.right, 'right');
    leave(call, node);
  };
  copyTree(root, 'first');
  done.clear();
  const link = (node, line) => {
    const { val, random } = node, call = enter(node, line, 'link', `node = ${val}`, [random ? 'random' : 'link', ...random ? ['link'] : [], line]), to = goal(node), wrong = to !== random, odd = wrong && !told;
    if (random) { now = node; set.set(node, [twin(to).id, wrong ? BAD : NOW]); }
    if (odd) { told = true; call.bar.lane = BAD; }
    call.show(!random ? `${w(NOW, val)} has no random pointer, and so its copy has none.` : wrong ? `The random pointer of ${w(NOW, val)} leads to ${random.val}. But the map has ${w(BAD, 'another node')} with that number.` : random === node ? `The random pointer of ${w(NOW, val)} leads to itself, and so does the one of the copy.` : `The random pointer of ${w(NOW, val)} leads to ${random.val}, so the copy leads to the copy of ${random.val}.`,
      { bad: odd, ids: [node.id, twin(node).id, ...random ? [random.id, twin(to).id] : [], ...call.ids] }, () => { if (wrong) at[twin(to).id].lane = BAD; });
    if (random) set.get(node)[1] = wrong ? BAD : KEPT;
    now = null;
    if (node.left) link(node.left, 'goleft');
    if (node.right) link(node.right, 'goright');
    leave(call, node);
  };
  link(root, 'second');
  return finish();
}
