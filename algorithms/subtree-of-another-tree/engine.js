/* Subtree of Another Tree, with no drawing in this file. trace(kind, { list, sub }) runs the real algorithm on the two trees that LeetCode writes as
   these lists, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { each: {}, text: {}, part: {}, digits: {} };

const eachJava = kind => `class Solution {
    public boolean isSubtree(TreeNode root, TreeNode subRoot) {§root
        if (root == null) return false;§none
        if (same(root, subRoot)) return true;§try
        return isSubtree(root.left, subRoot) || isSubtree(root.right, subRoot);§go
    }

    private boolean same(TreeNode a, TreeNode b) {§same
${kind === 'part' ? `        // Mistake: root may go on where subRoot ends
        if (b == null) return true;§end
        if (a == null) return false;§gap` : `        // Both have to end in the same place
        if (a == null || b == null) return a == b;§gap`}
        if (a.val != b.val) return false;§differ
        return same(a.left, b.left) && same(a.right, b.right);§both
    }
}`;
const textJava = kind => `class Solution {
    public boolean isSubtree(TreeNode root, TreeNode subRoot) {§root
        return text(root).contains(text(subRoot));§ret
    }

${kind === 'digits' ? `    // Every number with a comma behind it, and # for a missing child
    private String text(TreeNode node) {§text
        if (node == null) return "#,";§none
        // Mistake: with no comma in front of it, 14 ends just like 4
        return node.val + "," + text(node.left) + text(node.right);§parts` : `    // Every number with a comma in front of it, and # for a missing child
    private String text(TreeNode node) {§text
        if (node == null) return ",#";§none
        return "," + node.val + text(node.left) + text(node.right);§parts`}
    }
}`;
const listing = kind => javaLines(kind === 'each' || kind === 'part' ? eachJava(kind) : textJava(kind));

const equalTrees = (a, b) => !a || !b ? a === b : a.val === b.val && equalTrees(a.left, b.left) && equalTrees(a.right, b.right), partsOf = node => node ? [{ node, text: String(node.val) }, ...partsOf(node.left), ...partsOf(node.right)] : [{ node, text: '#' }];

function trace(kind, { list, sub }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), written = kind === 'text' || kind === 'digits', digits = kind === 'digits', part = kind === 'part', big = makeTree(tape, 0, treeOf(list)), small = makeTree(tape, 1, treeOf(sub)), [top, first] = [big.root, small.root];
  const real = everyNode(top).find(node => equalTrees(node, first)), want = !!real, long = partsOf(top), short = partsOf(first);
  // where the version finds subRoot: at a node of the tree, or at a part of its text
  const fits = part ? (a, b) => !b || !!a && a.val === b.val && fits(a.left, b.left) && fits(a.right, b.right) : equalTrees, starts = long.flatMap((_, i) => short.every(({ text }, k) => k || !digits ? long[i + k]?.text === text : long[i].text.endsWith(text)) ? i : []);
  const place = written ? starts[0] : everyNode(top).findIndex(node => fits(node, first)), answer = place !== undefined && place >= 0, right = answer === want;
  const board = { close: written ? 26 : 17, sheets: [{ name: 'root', ...big.room }, { name: 'subRoot', ...small.room, beside: true }] }, lit = new Set, done = new Set;
  let tried = 0, best = 0;
  const all = everyNode(top).concat(everyNode(first)), step = (lines, say, more) => snap(lines, say, { tried, best, edges: [...big.edges(), ...small.edges()], ...more }), paint = () => all.forEach(node => { at[node.id].lane = lit.has(node) ? KEPT : done.has(node) ? DONE : IN; });
  function finish(lines, nodes, from) {
    for (const key of Object.keys(vars)) delete vars[key];
    vars[lines[0]] = `${answer}`;
    lit.clear();
    paint();
    if (answer) for (const node of nodes.concat(everyNode(first))) at[node.id].lane = right ? KEPT : BAD;
    const luck = right && (part || digits) ? `Right by luck: ${part ? 'nothing went on where subRoot ended' : 'no other number ended like that'}. ` : right ? 'Done. ' : '';
    step(lines, right ? answer ? `${luck}The part from ${w(KEPT, from.val)} down is the same${luck === 'Done. ' ? ' as subRoot' : ''}.` : `${luck}No part of the tree is the same${luck === 'Done. ' ? ' as subRoot' : ''}.` : `Wrong answer: ${w(BAD, 'true')}. ${part ? `The part from ${w(BAD, from.val)} down has more nodes than subRoot.` : `${w(BAD, from.val)} is not ${first.val}, and no part of the tree is the same as subRoot.`}`, { bad: !right });
    tape.close(whole);
    return { kind, list, sub, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, tried };
  }

  step(['root'], 'Is there a node in the first tree from which on everything is just like in subRoot?');

  if (written) {
    const row = (parts, sheet) => parts.map(({ node, text }, i) => { let from = node; for (let k = i; !from; k--) from = parts[k].node; const id = tape.copy(from.id, text); Object.assign(at[id], { sheet, row: 0, col: i, gone: false, lane: KEPT }); return id; });
    board.sheets.push({ name: 'text of root', cols: long.length, start: 1 }, { name: 'text of subRoot', cols: long.length, start: 2 });
    const write = (parts, sheet, node, key) => {
      const ids = row(parts, sheet), text = parts.map(({ text }) => digits ? `${text},` : `,${text}`).join('');
      everyNode(node).forEach(({ id }) => { at[id].lane = KEPT; });
      vars.text = `node = ${node.val}`; vars.parts = `"${text}"`;
      step(['parts', 'none', 'text', 'ret'], sheet === 2 ? `The tree as a text: a number, all that is on its left, and then all on its right. ${w(KEPT, '#')} is a gap.` : 'The same for subRoot. Is this text a part of the other one?', { on: sheet, ids });
      ids.forEach(id => { at[id].lane = IN; });
      paint();
      return ids;
    };
    const upper = write(long, 2, top), lower = write(short, 3, first);
    delete vars.text; delete vars.parts;
    // only the places whose first part fits are worth a look, and only if enough parts come after it
    const heads = long.flatMap(({ text }, i) => (digits ? text.endsWith(short[0].text) : text === short[0].text) ? i : []), looks = heads.filter(i => i + short.length <= long.length);
    for (const i of looks) {
      const bar = tape.open(NOW, 1), same = short.findIndex(({ text }, k) => k && long[i + k]?.text !== text), fit = same < 0 ? short.length : same, odd = same < 0 && !right;
      tried++;
      best = Math.max(best, fit);
      upper.concat(lower).forEach(id => { at[id].lane = IN; });
      lower.forEach((id, k) => { at[id].col = i + k; });
      for (let k = 0; k < fit; k++) { at[upper[i + k]].lane = KEPT; at[lower[k]].lane = KEPT; }
      if (same > 0) at[upper[i + same]].lane = at[lower[same]].lane = NOW;
      if (odd) { bar.lane = BAD; at[upper[i]].lane = at[lower[0]].lane = BAD; }
      step(['ret'], odd ? `From here on, the texts fit. But ${w(BAD, long[i].text)} only ${w(BAD, `ends with ${short[0].text}`)}, and is another number.` : same < 0 ? `From this ${w(KEPT, long[i].text)} on, all ${short.length} parts are the same.`
        : `From this ${w(KEPT, long[i].text)} on, ${count(fit, 'part fits', 'parts fit')}. Then ${w(NOW, long[i + same].text)} and ${w(NOW, short[same].text)} are different.`, { on: 3, ids: [...upper.slice(i, i + short.length), ...lower], bad: odd });
      tape.close(bar);
      if (same < 0) break;
    }
    if (!looks.length) step(['ret'], heads.length ? `After the ${short[0].text} in the first text, there are not enough parts for the second one.` : `No part of the first text is ${short[0].text}, so the second one cannot be in there.`, { on: 3, ids: lower });
    upper.concat(lower).forEach(id => { at[id].lane = IN; });
    if (answer) for (let k = 0; k < short.length; k++) at[upper[place + k]].lane = at[lower[k]].lane = right ? KEPT : BAD;
    return finish(['ret'], answer ? everyNode(long[place].node) : [], answer ? long[place].node : null);
  }

  const open = makeOpen(tape, 2, ['root', 'subRoot'], { given: 2 }), end = (...args) => { board.sheets.push({ name: 'calls', ...open.sheet, start: 1 }); return finish(...args); };
  let told = right;
  const words = (a, b) => `a = ${a ? a.val : 'null'}, b = ${b ? b.val : 'null'}`;
  // goes on comparing below two nodes that are equal
  const same = (a, b, depth) => {
    for (const side of ['left', 'right']) {
      const [x, y] = [a[side], b[side]];
      if (!x && !y) continue;
      const bar = tape.open(NOW, depth), odd = part && !y && !told, fit = part && !y || !!x && !!y && x.val === y.val, ids = open.push([x ? x.id : [y.id, 'null'], y ? y.id : [x.id, 'null']], [x, y]);
      if (odd) { told = true; bar.lane = BAD; }
      open.paint(odd ? BAD : NOW);
      paint();
      for (const node of [x, y]) if (node) at[node.id].lane = odd ? BAD : NOW;
      vars.same = words(x, y);
      if (fit && y) best++;
      step([!y ? part ? 'end' : 'gap' : !x ? 'gap' : fit ? 'both' : 'differ', 'same', 'both'].filter((key, i, all) => all.indexOf(key) === i), !y ? odd ? `subRoot has nothing here, and this version is happy with that. But ${w(BAD, x.val)} ${w(BAD, 'is one node too many')}.` : part ? `subRoot has nothing here, so this version does not look at ${w(NOW, x.val)}.` : `${w(NOW, x.val)} is one node too many, because subRoot has nothing here.`
        : !x ? `subRoot has a ${w(NOW, y.val)} here, but the tree has nothing.` : fit ? `${w(NOW, x.val)} and ${w(NOW, y.val)} are equal${x.left || x.right || y.left || y.right ? '. Now what is below them.' : ' too, and nothing is below them.'}` : `${w(NOW, x.val)} and ${w(NOW, y.val)} are different, so subRoot is not here.`, { depth, on: 2, ids: [x, y].filter(Boolean).map(({ id }) => id).concat(ids), bad: odd });
      if (x) lit.add(x);
      if (y) lit.add(y);
      const deeper = fit && (!y || same(x, y, depth + 1));
      open.back();
      open.paint(KEPT);
      tape.close(bar);
      if (!deeper) return false;
    }
    return true;
  };
  const visit = (node, side) => {
    const depth = open.size + 1, bar = tape.open(NOW, depth), equal = node.val === first.val, ids = open.push([node.id, first.id], node), inner = node.left || node.right || first.left || first.right;
    tried++;
    open.paint();
    paint();
    at[node.id].lane = at[first.id].lane = NOW;
    delete vars.same;
    vars.root = `root = ${node.val}`;
    if (equal) best = Math.max(best, 1);
    const had = best;
    if (equal) best = 1;
    step([equal ? 'both' : 'differ', 'same', 'try', 'root', ...side ? ['go'] : []], equal ? `${w(NOW, node.val)} and ${w(NOW, first.val)} are equal, so subRoot may start here.${inner ? ' Now what is below them.' : ''}` : `${w(NOW, node.val)} and ${w(NOW, first.val)} are different, so subRoot does not start here.`, { depth, on: 2, ids: [node.id, first.id, ...ids] });
    lit.add(node);
    if (equal) lit.add(first);
    const found = equal && same(node, first, depth + 1);
    best = Math.max(best, had);
    if (!found) { const path = open.calls.map(({ item }) => item); lit.clear(); path.forEach(one => lit.add(one)); }
    const got = found ? node : (node.left && visit(node.left, 'left')) || (node.right && visit(node.right, 'right')) || null;
    lit.delete(node);
    done.add(node);
    open.back();
    if (open.size) open.paint(KEPT);
    tape.close(bar);
    return got;
  };
  const got = visit(top, null);
  return end(['root'], got ? everyNode(got) : [], got);
}
