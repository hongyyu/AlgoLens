/* Binary Tree Zigzag Level Order Traversal, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the tree that LeetCode
   writes as this list, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { front: {}, stacks: {}, children: {}, start: {} };

const queueJava = kind => `import java.util.*;

class Solution {
    public List<List<Integer>> zigzagLevelOrder(TreeNode root) {§root
        List<List<Integer>> levels = new ArrayList<>();§levels
        if (root == null) return levels;
        Queue<TreeNode> queue = new ArrayDeque<>();§queue
        queue.add(root);§first
        while (!queue.isEmpty()) {§loop
${kind === 'start' ? `            // Mistake: this is false for level 0, so level 1 goes from left to right
            boolean toRight = levels.size() % 2 == 1;§way` : `            boolean toRight = levels.size() % 2 == 0;§way`}
            LinkedList<Integer> level = new LinkedList<>();§level
            for (int size = queue.size(); size > 0; size--) {§for
                TreeNode node = queue.remove();§take
${kind === 'children' ? `                level.add(node.val);§add
                // Mistake: this turns the next level around, but not the one after it
                TreeNode one = toRight ? node.right : node.left, two = toRight ? node.left : node.right;§turn
                if (one != null) queue.add(one);§left
                if (two != null) queue.add(two);§right` : `                // The nodes always come from left to right. Only their list fills up from behind
                if (toRight) level.addLast(node.val);§add
                else level.addFirst(node.val);§front
                if (node.left != null) queue.add(node.left);§left
                if (node.right != null) queue.add(node.right);§right`}
            }
            levels.add(level);§next
        }
        return levels;§ret
    }
}`;
const stacksJava = `import java.util.*;

class Solution {
    public List<List<Integer>> zigzagLevelOrder(TreeNode root) {§root
        List<List<Integer>> levels = new ArrayList<>();§levels
        Deque<TreeNode> now = new ArrayDeque<>();§queue
        if (root != null) now.push(root);§first
        while (!now.isEmpty()) {§loop
            boolean toRight = levels.size() % 2 == 0;§way
            List<Integer> level = new ArrayList<>();§level
            Deque<TreeNode> next = new ArrayDeque<>();§stack
            while (!now.isEmpty()) {§for
                TreeNode node = now.pop();§take
                level.add(node.val);§add
                // What goes on the stack last comes off first
                TreeNode one = toRight ? node.left : node.right, two = toRight ? node.right : node.left;§turn
                if (one != null) next.push(one);§left
                if (two != null) next.push(two);§right
            }
            levels.add(level);§next
            now = next;§swap
        }
        return levels;§ret
    }
}`;
const listing = kind => javaLines(kind === 'stacks' ? stacksJava : queueJava(kind));

const kidsOf = node => [node.left, node.right].filter(Boolean);
// the nodes of every list that a version makes
function listsOf(root, kind) {
  const lists = [];
  for (let level = [root]; level.length;) {
    const right = lists.length % 2 === 0 !== (kind === 'start');
    lists.push(right || kind === 'children' ? level : level.toReversed());
    level = level.flatMap(node => kind === 'children' && right ? kidsOf(node).toReversed() : kidsOf(node));
  }
  return lists;
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), stacks = kind === 'stacks', nodes = treeOf(list), want = listsOf(nodes[0]), lists = listsOf(nodes[0], kind);
  const fits = (k, i) => lists[k][i].val === want[k][i].val, right = lists.every((list, k) => list.every((_, i) => fits(k, i))), out = makeLists(tape, 2, lists.map(({ length }) => length)), tree = makeTree(tape, 0, nodes, { wide: out.sheet.cols }), { root } = tree;
  const most = Math.max(...want.map(({ length }) => length)), queue = stacks ? null : makeQueue(tape, 1), board = { sheets: [{ name: 'root', ...tree.room }, stacks ? { cols: most + 1.2, rows: 2, pitch: 1.15, start: 1, print: [[.1, 'now', 0], [.1, 'next', 1]] } : { name: 'queue', cols: 2, start: 1 }, { name: 'levels', ...out.sheet, start: 1 }] };
  const step = (lines, say, more) => snap(lines, say, { done: out.size, made: out.made, edges: tree.edges(), ...more }), level = k => ({ trays: { 0: [[KEPT, 0, tree.room.cols, k]] } });
  const way = right => right ? 'from left to right' : 'from right to left';
  function finish() {
    for (const key of Object.keys(vars)) if (key !== 'levels') delete vars[key];
    tree.paint(DONE);
    out.ids.forEach((ids, k) => ids.forEach((id, i) => { at[id].lane = fits(k, i) ? KEPT : BAD; }));
    const wrong = lists.findIndex((list, k) => list.some((_, i) => !fits(k, i)));
    step(['ret'], right ? kind === 'start' || kind === 'children' ? 'Right by luck: the wrong order makes no difference here.' : `Done. ${want.length > 1 ? 'Every second level goes from right to left.' : 'There is just one level.'}` : `Wrong answer: ${w(BAD, `level ${wrong}`)} has to go ${way(wrong % 2 === 0)}.`, { bad: !right, on: 2 });
    tape.close(whole);
    if (queue) board.sheets[1].cols = Math.max(2, queue.most);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: lists.map(list => list.map(({ val }) => val)), right, levels: want.length };
  }

  step(['root'], 'Level by level, but every second level goes from right to left.');

  if (stacks) {
    let now = [], next = [];
    const seat = () => [now, next].forEach((stack, row) => stack.forEach(({ id }, i) => Object.assign(at[id], { sheet: 1, row, col: i + 1.2 }))), names = stack => `[${stack.map(({ node }) => node.val).toReversed().join(', ')}]`;
    const push = (stack, node) => { const id = tape.copy(node.id); at[node.id].lane = KEPT; Object.assign(at[id], { lane: KEPT, gone: false }); stack.push({ id, node }); seat(); return id; }, top = () => now.length ? [{ name: 'top', id: now.at(-1).id, side: 'up', lane: NOW }] : [];
    const show = () => { vars.queue = names(now); vars.stack = names(next); vars.levels = out.text(); };
    push(now, root);
    vars.queue = names(now); vars.levels = '[]';
    step(['first', 'queue'], `${w(KEPT, root.val)} goes on the first stack.`, { on: 1, ids: [root.id, now[0].id], tags: top() });
    for (let k = 0; now.length; k++) {
      const bar = tape.open(k % 2 ? NOW : KEPT, 1), right = k % 2 === 0, size = now.length;
      vars.way = `toRight = ${right}`;
      show();
      step(['way', 'level', 'stack', 'loop'], `Level ${k} comes off the stack ${w(NOW, way(right))}. ${size === 1 ? 'It has just one node.' : `Its ${size} nodes went on it the other way round.`}`, { on: 1, ids: now.map(({ id }) => id), tags: top(), ...level(k) });
      for (let i = 0; now.length; i++) {
        const { id, node } = now.pop(), kids = right ? kidsOf(node) : kidsOf(node).toReversed(), { sheet, row, col } = at[node.id];
        Object.assign(at[id], { gone: true, sheet, row, col });
        at[node.id].lane = NOW;
        const mine = out.put(k, i, node.id, NOW), joined = kids.map(kid => push(next, kid));
        vars.take = `node = ${node.val}`;
        show();
        step(['add', 'take', ...kids.length ? ['turn', 'left', ...kids[1] ? ['right'] : []] : [], 'for'], `${w(NOW, node.val)} comes off the stack and joins its list. ${!kids.length ? 'It has no children.' : kids.length === 1 ? `Its child ${w(KEPT, kids[0].val)} goes on the next stack.` : `On the next one go ${w(KEPT, kids[0].val)} and then ${w(KEPT, kids[1].val)}, its children.`}`,
          { depth: 2, on: 1, ids: [node.id, mine, ...joined], tags: top(), ...level(k) });
        at[mine].lane = KEPT; at[node.id].lane = DONE;
      }
      [now, next] = [next, []];
      seat();
      delete vars.take;
      tape.close(bar);
    }
    return finish();
  }

  const add = node => { at[node.id].lane = KEPT; return queue.push(node.id, node, { lane: KEPT }); }, show = () => { vars.queue = `[${queue.items.map(({ item }) => item.val).join(', ')}]`; vars.levels = out.text(); };
  add(root);
  show();
  step(['first', 'queue'], `${w(KEPT, root.val)} joins the queue, which keeps the nodes that come next.`, { on: 1, ids: [root.id, ...queue.ids] });
  let told = false;
  for (let k = 0; queue.size; k++) {
    const bar = tape.open(k % 2 ? NOW : KEPT, 1), size = queue.size, right = k % 2 === 0 !== (kind === 'start'), turned = kind === 'start' && lists[k].some((_, i) => !fits(k, i)), queued = kind === 'children';
    vars.way = `toRight = ${right}`;
    if (turned) bar.lane = BAD;
    step(['way', 'level', 'loop'], turned ? `Level ${k} goes ${w(BAD, way(right))} in this version. But it has to go ${way(!right)}.`
      : queued ? `Level ${k} has to go ${w(NOW, way(k % 2 === 0))}. This version hopes that the queue has it like that.`
      : kind === 'start' ? `Level ${k} goes ${w(NOW, way(right))} in this version, which makes no difference here.`
      : right ? `Level ${k} goes ${w(NOW, way(true))}, so every node joins the end of its list.` : `Level ${k} goes ${w(NOW, way(false))}, so every node joins the front of its list.`, { on: 1, ids: queue.ids, bad: turned, ...level(k) });
    for (let i = 0; i < size; i++) {
      const node = queue.shift(), kids = queued && right ? kidsOf(node).toReversed() : kidsOf(node), place = right || queued ? i : size - 1 - i, strays = queued && !told && !fits(k, i), lane = strays ? BAD : NOW;
      at[node.id].lane = lane;
      const mine = out.put(k, place, node.id, lane), joined = kids.map(add), names = kids.map(kid => w(KEPT, kid.val)).join(' and ');
      vars.take = `node = ${node.val}`;
      show();
      if (strays) bar.lane = BAD;
      told ||= strays;
      const kin = !kids.length ? 'It has no children.' : kids.length === 1 ? `Its child ${names} joins the queue.` : `Its children ${names} join the queue.`;
      step([right || queued ? 'add' : 'front', 'take', ...queued && kids.length ? ['turn'] : [], ...node.left ? ['left'] : [], ...node.right ? ['right'] : [], 'for'],
        strays ? `${w(BAD, node.val)} is next in the queue. But ${way(k % 2 === 0)}, ${w(KEPT, want[k][i].val)} would be ${i ? 'next' : 'the first one'}.` : `${w(NOW, node.val)} joins the ${right || queued ? 'end' : 'front'} of its list. ${kin}`,
        { depth: 2, on: 1, ids: [node.id, mine, ...joined], bad: strays, ...level(k) });
      at[mine].lane = strays ? BAD : KEPT; at[node.id].lane = DONE;
    }
    delete vars.take;
    tape.close(bar);
  }
  return finish();
}
