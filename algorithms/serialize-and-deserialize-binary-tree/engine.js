/* Serialize and Deserialize Binary Tree, with no drawing in this file. trace(kind, { list }) runs both methods on the tree that LeetCode writes as
   this list, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { level: {}, pre: {}, nulls: {}, digits: {} };

const levelJava = kind => `import java.util.*;

class Codec {
    public String serialize(TreeNode root) {§root
        StringBuilder text = new StringBuilder();§text
        // A LinkedList, because null gets into it for a missing child
        Queue<TreeNode> queue = new LinkedList<>();§queue
        queue.add(root);§first
        while (!queue.isEmpty()) {§loop
            TreeNode node = queue.remove();§take
${kind === 'nulls' ? `            // Mistake: nothing shows that a child is missing here
            if (node == null) continue;§gap
            text.append(node.val).append(',');§write` : kind === 'digits' ? `            // Mistake: without a comma, 1 and 2 look just like 12
            text.append(node == null ? "#" : node.val);§write
            if (node == null) continue;§gap` : `            text.append(node == null ? "#" : node.val).append(',');§write
            if (node == null) continue;§gap`}
            queue.add(node.left);§left
            queue.add(node.right);§right
        }
        return text.toString();§text2
    }

    public TreeNode deserialize(String data) {§read
        String[] parts = data.split("${kind === 'digits' ? '' : ','}");§split
        TreeNode root = make(parts[0]);§top
        Queue<TreeNode> queue = new ArrayDeque<>();§line
        if (root != null) queue.add(root);
        for (int i = 1; i < parts.length; i += 2) {§next
            // The next two parts are the children of the next node
            TreeNode node = queue.remove();§up
            node.left = make(parts[i]);§a
            ${kind === 'nulls' || kind === 'digits' ? 'if (i + 1 < parts.length) ' : ''}node.right = make(parts[i + 1]);§b
            if (node.left != null) queue.add(node.left);
            if (node.right != null) queue.add(node.right);
        }
        return root;§ret
    }

    private TreeNode make(String part) {
        return part.equals("#") ? null : new TreeNode(Integer.parseInt(part));§make
    }
}`;
const preJava = `import java.util.*;

class Codec {
    public String serialize(TreeNode root) {§root
        if (root == null) return "#,";§gap
        // The node, then everything on its left, and then everything on its right
        return root.val + "," + serialize(root.left) + serialize(root.right);§write
    }

    public TreeNode deserialize(String data) {§read
        return build(new ArrayDeque<>(Arrays.asList(data.split(","))));§split
    }

    // This takes just as many parts as belong to this node
    private TreeNode build(Queue<String> parts) {§build
        String part = parts.remove();§take
        if (part.equals("#")) return null;§none
        TreeNode node = new TreeNode(Integer.parseInt(part));§make
        node.left = build(parts);§left
        node.right = build(parts);§right
        return node;§ret
    }
}`;
const listing = kind => javaLines(kind === 'pre' ? preJava : levelJava(kind));

const GAP = '#', valueOf = part => part === GAP ? null : Number(part);
// what is written, in this order: { node, up, side } for every node and for every missing child
function visits(root, kind) {
  const all = [{ node: root }];
  if (kind !== 'pre') { for (const { node } of all) if (node) all.push({ node: node.left, up: node, side: 'left' }, { node: node.right, up: node, side: 'right' }); return all; }
  const go = visit => { const { node } = visit; return [visit, ...node ? [...go({ node: node.left, up: node, side: 'left' }), ...go({ node: node.right, up: node, side: 'right' })] : []]; };
  return go(all[0]);
}
// the parts that are read later, for one of these
const partsOf = (node, kind) => !node ? kind === 'nulls' ? [] : [GAP] : kind === 'digits' ? [...String(node.val)] : [String(node.val)];
// the new tree: what is made of every part, level by level, or null if a part is no number
function rebuild(parts, kind) {
  const made = parts.map(part => part === GAP ? null : { val: valueOf(part), left: null, right: null, up: null, deep: 0 }), hang = (up, side, child) => { up[side] = child; if (child) Object.assign(child, { up, deep: up.deep + 1 }); };
  let next = 0;
  if (kind === 'pre') { const go = () => { const node = made[next++]; if (node) { hang(node, 'left', go()); hang(node, 'right', go()); } return node; }; go(); }
  else { const queue = made[0] ? [made[0]] : []; for (let i = 1; i < parts.length; i += 2) { const up = queue.shift(); hang(up, 'left', made[i]); hang(up, 'right', made[i + 1] || null); queue.push(...[up.left, up.right].filter(Boolean)); } }
  const redeep = (node, deep) => { if (node) { node.deep = deep; redeep(node.left, deep + 1); redeep(node.right, deep + 1); } };        // a node can hang below one that has no place yet
  redeep(made[0], 0);
  return made;
}
const pathOf = node => node.up ? pathOf(node.up) + (node.up.left === node ? 'l' : 'r') : '';

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), pre = kind === 'pre', nodes = treeOf(list), all = visits(nodes[0], kind), parts = all.flatMap(({ node }) => partsOf(node, kind));
  const flaw = parts.findIndex(part => part !== GAP && !/^-?\d+$/.test(part)), made = rebuild(parts, kind), fresh = nodes => { const seen = [nodes[0]]; for (const node of seen) seen.push(...[node.left, node.right].filter(Boolean)); return seen; }, anew = fresh(made);
  const old = new Map(nodes.map(node => [pathOf(node), node.val])), fits = node => old.get(pathOf(node)) === node.val, right = flaw < 0 && anew.length === nodes.length && anew.every(fits);
  const wide = parts.length / 2 - .75, tree = makeTree(tape, 0, nodes, { wide }), text = parts.map((part, col) => tape.add(part, { sheet: 2, col, gone: true })), copy = makeTree(tape, 1, anew, { hidden: true, wide });       // both trees together are as wide as the text
  let written = 0, read = 0;
  const step = (lines, say, more) => snap(lines, say, { written, read, edges: [...tree.edges(), ...copy.edges(() => [IN])], ...more });
  const end = more => { tape.close(whole); return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: treeList(anew[0]), right, broken: false, parts: parts.length, ...more }; };
  const board = { sheets: [{ name: 'root', ...tree.room }, { name: 'new tree', ...copy.room, start: all.length + 1, beside: true }, { name: 'data', cols: parts.length, start: 1 }] }, data = () => { vars[pre ? 'write' : 'text'] = `"${parts.slice(0, written).map(part => part + (kind === 'digits' ? '' : ',')).join('')}"`; };

  // these blocks are there from now on. Until then they were hidden in the block that they come from
  const comeFrom = (from, ids) => { const before = tape.steps.at(-1); if (before) for (const id of ids) before.at[id] = { ...at[from], gone: true }; };

  step(['root'], 'The tree is written as one line of text. Then a new tree is made of that text alone.');

  // serialize
  let bar = tape.open(KEPT, 1), told = false;
  all.forEach(({ node, up, side }, i) => {
    const mine = partsOf(node, kind), ids = text.slice(written, written + mine.length), depth = i ? 2 : 1, lost = kind === 'nulls' && !node && !told && !right && all.slice(i).some(({ node }) => node), split = kind === 'digits' && mine.length > 1, bad = lost || split && !right;
    tree.paint(IN);
    all.slice(0, i).forEach(({ node }) => { if (node) at[node.id].lane = DONE; });
    text.forEach(id => { at[id].lane = KEPT; });
    if (node) at[node.id].lane = NOW;
    comeFrom((node || up).id, ids);
    ids.forEach(id => Object.assign(at[id], { gone: false, lane: bad ? BAD : NOW }));
    written += mine.length;
    data();
    if (bad) { bar.lane = BAD; told ||= lost; }
    const where = up && `The ${side} child of ${w(NOW, up.val)} is missing`;
    if (!node) at[up.id].lane = NOW;
    step(!node ? pre ? ['gap', 'write'] : kind === 'nulls' ? ['gap', 'take', 'loop'] : ['write', 'take', 'loop'] : pre ? ['write', 'root'] : ['write', 'take', 'left', 'right', ...i ? [] : ['first', 'queue'], 'loop'],
      lost ? `${where}, but ${w(BAD, 'nothing is written')} for it.` : !node ? kind === 'nulls' ? `${where}. This version writes nothing for it.` : `${where}, so ${w(NOW, GAP)} is written for it.`
      : split ? `${w(NOW, node.val)} is written as ${mine.map(c => w(bad ? BAD : NOW, c)).join(' ')}, and nothing shows that ${bad ? w(BAD, 'they belong together') : 'they belong together'}.`
      : `${w(NOW, node.val)} is written. ${pre ? 'Then comes everything on its left, and then everything on its right.' : 'Then its two children join the queue, missing or not.'}`,
      { depth, on: 2, ids: [node ? node.id : up.id, ...ids], bad });
  });
  tape.close(bar);
  tree.paint(DONE);
  text.forEach(id => { at[id].lane = IN; });

  // deserialize
  bar = tape.open(NOW, 1);
  const grow = (node, i) => { comeFrom(text[i], [node.id]); Object.assign(at[node.id], { gone: false, lane: NOW }); return node.id; };
  const stop = i => { bar.lane = BAD; at[text[i]].lane = BAD; step(['make', pre ? 'take' : i ? 'next' : 'top'], `${w(BAD, `"${parts[i]}"`)} is no number, so Java stops with ${w(BAD, 'an error')}.`, { depth: read ? 2 : 1, on: 2, bad: true, ids: [text[i]] }); tape.close(bar); return end({ answer: null, right: false, broken: true }); };
  const say = (part, side) => part === GAP ? `nothing on the ${side}` : `${w(NOW, part)} on the ${side}`;
  if (flaw === 0) return stop(0);
  if (pre) {
    made.forEach((node, i) => {
      text.forEach((id, k) => { at[id].lane = k < i ? DONE : k === i ? NOW : IN; });
      anew.forEach(({ id }) => { at[id].lane = KEPT; });
      const { up, side } = all[i], above = up && anew.find(node => pathOf(node) === pathOf(up)), ids = node ? [grow(node, i)] : [above.id];
      read++;
      vars.take = `part = ${parts[i]}`;
      step([node ? 'make' : 'none', 'take', ...i ? [side] : ['split', 'read']], node ? up ? `${w(NOW, node.val)} becomes the ${side} child of ${w(KEPT, up.val)}.` : `The first part, ${w(NOW, node.val)}, is the root of the new tree.` : `${w(NOW, GAP)} says that ${w(KEPT, up.val)} has no ${side} child.`, { depth: i ? 2 : 1, on: 1, ids: [text[i], ...ids], tags: [] });
    });
  } else {
    const queue = [made[0]];
    at[text[0]].lane = NOW;
    grow(made[0], 0);
    read = 1;
    step(['top', 'split', 'read'], `The first part, ${w(NOW, parts[0])}, is the root of the new tree.`, { on: 1, ids: [text[0], made[0].id] });
    for (let i = 1; i < parts.length; i += 2) {
      const node = queue.shift(), pair = [i, i + 1].filter(k => k < parts.length);
      text.forEach((id, k) => { at[id].lane = k < i ? DONE : pair.includes(k) ? NOW : IN; });
      anew.forEach(({ id }) => { at[id].lane = KEPT; });
      if (pair.includes(flaw)) return stop(flaw);
      const ids = pair.filter(k => made[k]).map(k => grow(made[k], k)), [a, b] = [parts[i], parts[i + 1]];
      queue.push(...pair.map(k => made[k]).filter(Boolean));
      read += pair.length;
      vars.next = `i = ${i}`; vars.up = `node = ${node.val}`;
      const gets = a === GAP && b === GAP ? 'has no children' : `gets ${say(a, 'left')}${b === undefined ? ', and then the text ends' : ` and ${say(b, 'right')}`}`;
      step(['a', ...pair.length > 1 ? ['b'] : [], 'up', 'next'], `${w(KEPT, node.val)} ${gets}.`, { depth: 2, on: 1, ids: [node.id, ...pair.map(k => text[k]), ...ids] });
    }
  }
  tape.close(bar);
  for (const key of Object.keys(vars)) if (key !== 'text' && key !== 'write') delete vars[key];
  text.forEach(id => { at[id].lane = DONE; });
  anew.forEach(node => { at[node.id].lane = fits(node) ? KEPT : BAD; });
  const lucky = kind === 'nulls' ? 'Right by luck: no gap came before a number. ' : kind === 'digits' ? 'Right by luck: every number has just one digit. ' : 'Done. ';
  step(['ret'], right ? `${lucky}The new tree is just like the old one.` : `Wrong answer: the new tree ${w(BAD, 'looks different')} from the old one.`, { bad: !right, on: 1 });
  return end();
}
