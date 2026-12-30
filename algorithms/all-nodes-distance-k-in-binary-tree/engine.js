/* All Nodes Distance K in Binary Tree, with no drawing in this file. trace(kind, { list, target, k }) runs the real algorithm on the tree that LeetCode
   writes as this list, from the node with the number target, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown
   beside it. */
const KINDS = { queue: {}, deep: {}, down: {}, back: {} };

const queueJava = kind => `import java.util.*;

class Solution {
    private final Map<TreeNode, TreeNode> parent = new HashMap<>();§parent

    public List<Integer> distanceK(TreeNode root, TreeNode target, int k) {§root
        link(root, null);§first
        Queue<TreeNode> queue = new ArrayDeque<>(List.of(target));§queue
${kind === 'back' ? '' : `        Set<TreeNode> seen = new HashSet<>(List.of(target));§seen
`}        for (int far = 0; far < k; far++) {§loop
            for (int size = queue.size(); size > 0; size--) {§for
                TreeNode node = queue.remove();§take
                // The way can go down on both sides, and up
                for (TreeNode next : Arrays.asList(node.left, node.right, parent.get(node))) {§each
${kind === 'back' ? `                    // Mistake: this also goes back to where it came from
                    if (next != null) queue.add(next);§add` : `                    if (next != null && seen.add(next)) queue.add(next);§add`}
                }
            }
        }
        List<Integer> answer = new ArrayList<>();§answer
        for (TreeNode node : queue) answer.add(node.val);§out
        return answer;§ret
    }

    private void link(TreeNode node, TreeNode up) {§link
        if (node == null) return;
        parent.put(node, up);§put
        link(node.left, node);
        link(node.right, node);
    }
}`;
const collectJava = `    // Everything that is so many links below this node
    private void collect(TreeNode node, int links) {§visit
        if (node == null || links < 0) return;§none
        if (links == 0) answer.add(node.val);§add
        else {
            collect(node.left, links - 1);§left
            collect(node.right, links - 1);§right
        }
    }
}`;
const downJava = `import java.util.*;

class Solution {
    private final List<Integer> answer = new ArrayList<>();§answer

    public List<Integer> distanceK(TreeNode root, TreeNode target, int k) {§root
        // Mistake: there are also nodes above the target, and beside it
        collect(target, k);§start
        return answer;§ret
    }

${collectJava}`;
const deepJava = `import java.util.*;

class Solution {
    private final List<Integer> answer = new ArrayList<>();§answer

    public List<Integer> distanceK(TreeNode root, TreeNode target, int k) {§root
        find(root, target, k);§first
        return answer;§ret
    }

    // How many links the target is below this node, or -1 if it is not
    private int find(TreeNode node, TreeNode target, int k) {§find
        if (node == null) return -1;§gone
        if (node == target) {§here
            collect(node, k);§start
            return 0;§zero
        }
        int left = find(node.left, target, k);§fleft
        int right = left < 0 ? find(node.right, target, k) : -1;§fright
        if (left < 0 && right < 0) return -1;§miss
        int far = 1 + Math.max(left, right);§far
        // The links that are left lead down on the other side
        if (far == k) answer.add(node.val);§me
        else collect(left < 0 ? node.left : node.right, k - far - 1);§other
        return far;§up
    }

${collectJava}`;
const listing = kind => javaLines(kind === 'deep' ? deepJava : kind === 'down' ? downJava : queueJava(kind));

function trace(kind, { list, target, k }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), queued = kind === 'queue' || kind === 'back', back = kind === 'back', nodes = treeOf(list), tree = makeTree(tape, 0, nodes), { root } = tree, from = nodes.find(({ val }) => val === target);
  // how far every node is from the target, and the nodes that a version finds
  const far = new Map([[from, 0]]), beside = node => [node.left, node.right, node.up].filter(Boolean);
  for (const node of far.keys()) for (const next of beside(node)) if (!far.has(next)) far.set(next, far.get(node) + 1);
  const want = nodes.filter(node => far.get(node) === k), links = n => count(n, 'link'), found = [], seen = new Set, tags = [{ name: 'target', id: from.id, side: 'up', lane: IN }];
  let told = false, path = [], ring = [];
  const queue = queued ? makeQueue(tape, 1, { across: 10 }) : null, open = queued ? null : makeOpen(tape, 1, ['node', 'links']), step = (lines, say, more) => snap(lines, say, { seen: seen.size, found: found.length, tags, edges: tree.edges(node => path.includes(node) && path.includes(node.up) ? [KEPT] : []), ...more });
  const paint = () => nodes.forEach(node => { at[node.id].lane = path.includes(node) || ring.includes(node) ? KEPT : seen.has(node) ? DONE : IN; }), board = { close: 21, sheets: [{ name: 'root', ...tree.room }] };
  function finish(answer) {
    const right = JSON.stringify(answer.map(({ val }) => val).sort()) === JSON.stringify(want.map(({ val }) => val).sort()), text = `[${answer.map(({ val }) => val).join(', ')}]`;
    for (const key of Object.keys(vars)) delete vars[key];
    vars.ret = text;
    path = []; ring = [];
    nodes.forEach(node => { at[node.id].lane = answer.includes(node) ? right || want.includes(node) ? KEPT : BAD : !right && want.includes(node) ? BAD : seen.has(node) ? DONE : IN; });
    if (queue) queue.items.forEach(({ id, item }, i) => { at[id].lane = right || want.includes(item) && answer.indexOf(item) === i ? KEPT : BAD; });
    const missing = want.filter(node => !answer.includes(node));
    step(['ret'], right ? `${kind === 'down' ? 'Right by luck: no way up was needed. ' : back ? `Right by luck: ${k ? 'it did not get back to anything' : 'no step was needed'}. ` : 'Done. '}${want.length ? `${count(want.length, 'node is', 'nodes are')} ${links(k)} away from ${target}.` : `No node is ${links(k)} away from ${target}.`}`
      : missing.length ? `Wrong answer: ${missing.length > 2 ? w(BAD, `${missing.length} nodes`) : missing.map(({ val }) => w(BAD, val)).join(' and ')} ${missing.length === 1 ? 'is' : 'are'} missing. The way there goes up first.` : `Wrong answer: ${w(BAD, count(answer.length, 'node'))}, but only ${count(want.length, 'node is', 'nodes are')} ${links(k)} away.`, { bad: !right, on: queued ? 1 : 0 });
    tape.close(whole);
    return { kind, list, target, k, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: answer.map(({ val }) => val), right };
  }

  step(['root'], `Which nodes are ${links(k)} away from ${target}? A way can go up and down.`);

  if (queued) {
    const show = () => { vars.queue = `[${queue.items.map(({ item }) => item.val).join(', ')}]`; };
    vars.parent = count(nodes.length, 'node');
    step(['put', 'link', 'first', 'parent'], 'First every node gets to know its parent, because a node only leads down by itself.', { ids: tree.ids });
    const push = node => { seen.add(node); return queue.push(node.id, node, { lane: KEPT }); };
    ring = [from];
    push(from);
    paint();
    show();
    step(back ? ['queue'] : ['seen', 'queue'], `${w(KEPT, target)} is the start, with 0 links to go.`, { on: 1, ids: [from.id, ...queue.ids] });
    // nothing that does not fit is only a mistake if it is still there in the end
    const right = !back || (() => { let row = [from]; for (let i = 0; i < k; i++) row = row.flatMap(beside); return JSON.stringify(row.map(({ val }) => val).sort()) === JSON.stringify(want.map(({ val }) => val).sort()); })();
    for (let i = 0; i < k; i++) {
      const bar = tape.open(KEPT, 1), size = queue.size;
      if (!size) { ring = []; paint(); vars.loop = `far = ${i}`; delete vars.take; step(['loop'], `The queue is empty, so no node is ${links(i + 1)} away.`, { on: 1, ids: [from.id] }); tape.close(bar); break; }
      for (let j = 0; j < size; j++) {
        const node = queue.shift(), next = beside(node).filter(one => back || !seen.has(one)), again = next.filter(one => seen.has(one)), odd = again.length > 0 && !told && !right;
        if (odd) { told = true; bar.lane = BAD; }
        const joined = next.map(push);
        ring = queue.items.map(({ item }) => item);
        paint();
        at[node.id].lane = NOW;
        if (odd) again.forEach(one => { at[one.id].lane = BAD; at[joined[next.indexOf(one)]].lane = BAD; });
        vars.loop = `far = ${i}`; vars.take = `node = ${node.val}`;
        show();
        const list = nodes => nodes.map(one => w(again.includes(one) && odd ? BAD : KEPT, one.val)).join(nodes.length > 2 ? ', ' : ' and ');
        step([...next.length ? ['add'] : [], 'each', 'take', 'for', 'loop'], odd ? `${list(next)} ${next.length === 1 ? 'joins' : 'join'}. But ${again.map(({ val }) => w(BAD, val)).join(' and ')} ${w(BAD, `${again.length === 1 ? 'was' : 'were'} visited before`)}, so the way goes back.`
          : next.length ? `From ${w(NOW, node.val)}, ${links(1)} leads to ${list(next)}${size > 1 ? '' : `, so ${next.length === 1 ? 'that is' : 'these are'} ${links(i + 1)} away`}.` : `${w(NOW, node.val)} leads to nothing new.`, { depth: j ? 2 : 1, on: 1, ids: [node.id, ...next.map(({ id }) => id), ...joined], bad: odd });
        if (odd) again.forEach(one => { at[joined[next.indexOf(one)]].lane = KEPT; });
      }
      tape.close(bar);
    }
    board.sheets.push({ name: 'queue', cols: Math.max(2, Math.min(10, queue.most)), rows: Math.ceil(queue.most / 10), start: 2 });
    const answer = queue.items.map(({ item }) => item);
    found.push(...answer);
    return finish(answer);
  }

  const out = makeQueue(tape, 2), keep = node => { found.push(node); vars.answer = `[${found.map(({ val }) => val).join(', ')}]`; return out.push(node.id, node, { lane: KEPT }); };
  board.sheets.push({ start: 1 }, { start: 1 });
  const close = () => { Object.assign(board.sheets[1], { name: 'calls', ...open.sheet, beside: true }); Object.assign(board.sheets[2], { name: 'answer', cols: Math.max(2, out.most) }); };
  const quiet = () => { for (const key of Object.keys(vars)) if (key !== 'answer') delete vars[key]; };
  // everything that is so many links below a node
  const collect = (node, left, line) => {
    const depth = open.size + 1, bar = tape.open(KEPT, depth), ids = open.push([node.id], node);
    seen.add(node);
    path.push(node);
    open.tell(1, left);
    open.paint();
    const got = left === 0 ? keep(node) : null, kids = [node.left, node.right].filter(Boolean);
    paint();
    at[node.id].lane = NOW;
    quiet();
    vars.visit = `node = ${node.val}, links = ${left}`;
    step([left ? 'left' : 'add', 'visit', line], left ? kids.length ? `At ${w(NOW, node.val)}, ${links(left)} ${left === 1 ? 'is' : 'are'} left. ${kids.map(({ val }) => val).join(' and ')} ${kids.length === 1 ? 'is' : 'are'} below it.` : `At ${w(NOW, node.val)}, ${links(left)} ${left === 1 ? 'is' : 'are'} left, but nothing is below it.` : `No link is left at ${w(NOW, node.val)}, so it is ${links(k)} away from ${target}.`, { depth, on: got === null ? 1 : 2, ids: [node.id, ...ids, ...got === null ? [] : [got]] });
    if (left) for (const [kid, side] of [[node.left, 'left'], [node.right, 'right']]) if (kid) collect(kid, left - 1, side);
    path.pop();
    open.back();
    if (open.size) open.paint(KEPT);
    tape.close(bar);
  };
  if (kind === 'down') {
    const missing = want.filter(node => { for (let up = node; up; up = up.up) if (up === from) return false; return true; });
    collect(from, k, 'start');
    if (missing.length) {
      const bar = tape.open(BAD, 1);
      quiet();
      paint();
      missing.forEach(({ id }) => { at[id].lane = BAD; });
      step(['start'], `Below ${target}, that is all. But ${missing.length > 2 ? w(BAD, `${missing.length} more nodes`) : missing.map(({ val }) => w(BAD, val)).join(' and ')} ${missing.length === 1 ? 'is' : 'are'} ${links(k)} away as well, and ${w(BAD, 'the way goes up')}.`, { bad: true, ids: missing.map(({ id }) => id) });
      tape.close(bar);
    }
    close();
    return finish(found);
  }

  const find = (node, line) => {
    const depth = open.size + 1, bar = tape.open(NOW, depth), ids = open.push([node.id], node), here = node === from, say = () => { quiet(); vars.find = `node = ${node.val}`; };
    seen.add(node);
    path.push(node);
    if (here) open.tell(1, 0);
    open.paint();
    paint();
    at[node.id].lane = NOW;
    say();
    step([here ? 'here' : node.left ? 'fleft' : 'fright', 'find', line], here ? `${w(NOW, node.val)} is the target. First everything that is ${links(k)} below it.` : node.left ? `Is ${target} below ${w(NOW, node.val)}? First the left side has to answer.` : node.right ? `Nothing is on the left of ${w(NOW, node.val)}. Is ${target} on its right side?` : `Nothing is below ${w(NOW, node.val)}, so ${target} is not there either.`, { depth, on: 1, ids: [node.id, ...ids] });
    let value = 0;
    if (here) collect(node, k, 'start');
    else {
      const left = node.left ? find(node.left, 'fleft') : -1, right = left < 0 && node.right ? find(node.right, 'fright') : -1;
      value = left < 0 && right < 0 ? -1 : 1 + Math.max(left, right);
      open.tell(1, value, value < 0 ? IN : KEPT);
      open.paint();
      say();
      if (value < 0) {
        if (node.left || node.right) { paint(); at[node.id].lane = NOW; vars.miss = '-1'; step(['miss', 'find'], `${target} is on neither side of ${w(NOW, node.val)}, so it says -1.`, { depth, on: 1, ids: [node.id, ...ids] }); }
      }
      else {
        const other = left < 0 ? node.left : node.right, rest = k - value - 1, got = value === k ? keep(node) : null;
        paint();
        at[node.id].lane = NOW;
        vars.far = `far = ${value}`;
        step([value === k ? 'me' : 'other', 'far', 'find'], value === k ? `${w(NOW, node.val)} is ${links(value)} above ${target}, which is just what is wanted.` : rest < 0 ? `${w(NOW, node.val)} is ${links(value)} above ${target}. That is too far already.` : other ? `${w(NOW, node.val)} is ${links(value)} above ${target}, and the other side starts ${links(value + 1)} away. ${rest ? `${links(rest)} ${rest === 1 ? 'is' : 'are'} left.` : 'That is far enough.'}` : `${w(NOW, node.val)} is ${links(value)} above ${target}, and nothing is on its other side.`, { depth, on: got === null ? 1 : 2, ids: [node.id, ...ids, ...got === null ? [] : [got]] });
        if (rest >= 0 && other) collect(other, rest, 'other');
      }
    }
    path.pop();
    open.back(open.size > 1 ? 1 : undefined, value, value < 0 ? IN : KEPT);
    if (open.size) open.paint(KEPT);
    tape.close(bar);
    return value;
  };
  find(root, 'first');
  close();
  return finish(found);
}
