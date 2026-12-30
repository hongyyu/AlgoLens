/* Binary Tree Vertical Order Traversal, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the tree that LeetCode writes
   as this list, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { queue: {}, sort: {}, deep: {}, values: {} };

const queueJava = kind => `import java.util.*;

class Solution {
    public List<List<Integer>> verticalOrder(TreeNode root) {§root
        // A TreeMap has the columns in order, from the one on the left
        Map<Integer, List<Integer>> columns = new TreeMap<>();§columns
        Queue<TreeNode> queue = new ArrayDeque<>();§queue
        Queue<Integer> places = new ArrayDeque<>();§places
        if (root != null) {
            queue.add(root);§first
            places.add(0);§zero
        }
        while (!queue.isEmpty()) {§loop
            TreeNode node = queue.remove();§take
            int column = places.remove();§column
            columns.computeIfAbsent(column, key -> new ArrayList<>()).add(node.val);§add
            if (node.left != null) {§left
                queue.add(node.left);
                places.add(column - 1);
            }
            if (node.right != null) {§right
                queue.add(node.right);
                places.add(column + 1);
            }
        }
${kind === 'values' ? `        // Mistake: a column goes from top to bottom, and not from small to large
        for (List<Integer> column : columns.values()) Collections.sort(column);§sort
` : ''}        return new ArrayList<>(columns.values());§ret
    }
}`;
const deepJava = `import java.util.*;

class Solution {
    private final Map<Integer, List<Integer>> columns = new TreeMap<>();§columns

    public List<List<Integer>> verticalOrder(TreeNode root) {§root
        visit(root, 0);§first
        return new ArrayList<>(columns.values());§ret
    }

    private void visit(TreeNode node, int column) {§visit
        if (node == null) return;
        // Mistake: something further down on the left comes before what is higher on the right
        columns.computeIfAbsent(column, key -> new ArrayList<>()).add(node.val);§add
        visit(node.left, column - 1);§left
        visit(node.right, column + 1);§right
    }
}`;
const sortJava = `import java.util.*;

class Solution {
    // The value, the column and the row of every node
    private final List<int[]> found = new ArrayList<>();§found

    public List<List<Integer>> verticalOrder(TreeNode root) {§root
        visit(root, 0, 0);§first
        // Nodes in the same place stay in their order, from left to right
        found.sort((a, b) -> a[1] != b[1] ? a[1] - b[1] : a[2] - b[2]);§sort
        List<List<Integer>> columns = new ArrayList<>();§columns
        for (int i = 0; i < found.size(); i++) {§loop
            if (i == 0 || found.get(i)[1] != found.get(i - 1)[1]) columns.add(new ArrayList<>());§new
            columns.get(columns.size() - 1).add(found.get(i)[0]);§add
        }
        return columns;§ret
    }

    private void visit(TreeNode node, int column, int row) {§visit
        if (node == null) return;
        found.add(new int[] { node.val, column, row });§keep
        visit(node.left, column - 1, row + 1);§left
        visit(node.right, column + 1, row + 1);§right
    }
}`;
const listing = kind => javaLines(kind === 'sort' ? sortJava : kind === 'deep' ? deepJava : queueJava(kind));

const kidsOf = node => [node.left, node.right].filter(Boolean), preorder = node => [node, ...kidsOf(node).flatMap(preorder)];
// the nodes of every column, from the left one on, in the order in which a version puts them there. Every node gets its column
function columnsOf(nodes, kind) {
  for (const node of nodes) node.column = node.up ? node.up.column + (node.up.left === node ? -1 : 1) : 0;
  const least = Math.min(...nodes.map(({ column }) => column)), lists = [];
  for (const node of kind === 'deep' ? preorder(nodes[0]) : nodes) (lists[node.column - least] ||= []).push(node);
  return kind === 'values' ? lists.map(list => list.toSorted((a, b) => a.val - b.val)) : lists;
}
// where they stand: every column is as wide as the most nodes that share a place in it
function seatColumns(nodes, lists) {
  const mates = node => nodes.filter(other => other.column === node.column && other.deep === node.deep), widths = lists.map(list => Math.max(...list.map(node => mates(node).length)) * .95 + .25), starts = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b, 0)), least = lists[0][0].column;
  const seat = node => { const k = node.column - least, all = mates(node); return { col: starts[k] + widths[k] / 2 - .5 + (all.indexOf(node) - (all.length - 1) / 2) * .95, row: node.deep }; };
  return { cols: starts.at(-1) + widths.at(-1), rows: Math.max(...nodes.map(({ deep }) => deep)) + 1, seat, starts, widths };
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), sorts = kind === 'sort', deep = kind === 'deep', values = kind === 'values', nodes = treeOf(list), n = nodes.length;
  const want = columnsOf(nodes), lists = columnsOf(nodes, kind), fits = (k, i) => lists[k][i].val === want[k][i].val, right = lists.every((list, k) => list.every((_, i) => fits(k, i))), seats = seatColumns(nodes, want), least = want[0][0].column;
  const OUT = deep ? 1 : 2, out = makeLists(tape, OUT, lists.map(({ length }) => length)), wide = Math.max(out.sheet.cols, sorts ? n + 1.3 : 0), tree = makeTree(tape, 0, nodes, { seats, wide }), { root } = tree, queue = sorts || deep ? null : makeQueue(tape, 1), shift = Math.max(0, wide - seats.cols) / 2;
  const board = { close: 23, sheets: [{ name: 'root', ...tree.room, pitch: 1.2, print: want.map((_, k) => [seats.starts[k] + seats.widths[k] / 2 - .5 + shift, k + least]) }, ...sorts ? [{ cols: n + 1.3, rows: 3, pitch: 1.05, start: 1, print: ['value', 'column', 'row'].map((word, row) => [.15, word, row, 1.3]) }] : deep ? [] : [{ name: 'queue', cols: 2, start: 1 }], { name: 'columns', ...out.sheet, start: 1 }] };
  const step = (lines, say, more) => snap(lines, say, { done: out.size, made: out.made, edges: tree.edges(), ...more }), band = (column, lane = KEPT) => { const k = column - least, from = shift + seats.starts[k]; return { trays: { 0: [[lane, from, from + seats.widths[k]]] } }; };
  function finish() {
    for (const key of Object.keys(vars)) if (key !== 'columns') delete vars[key];
    tree.paint(DONE);
    out.ids.forEach((ids, k) => ids.forEach((id, i) => { at[id].lane = fits(k, i) ? KEPT : BAD; }));
    const wrong = lists.findIndex((list, k) => list.some((_, i) => !fits(k, i)));
    step(['ret'], right ? `${deep ? 'Right by luck: nothing on the left was too far down. ' : values ? 'Right by luck: the numbers were in that order already. ' : 'Done. '}The tree has ${count(want.length, 'column')}.` : `Wrong answer: ${w(BAD, `column ${wrong + least}`)} has to be ${want[wrong].map(({ val }) => val).join(', ')} from top to bottom.`, { bad: !right, on: OUT });
    tape.close(whole);
    if (queue) board.sheets[1].cols = Math.max(2, queue.most);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: lists.map(list => list.map(({ val }) => val)), right, columns: want.length };
  }

  step(['root'], 'A left child is one column further to the left, and a right child one further to the right.');

  if (sorts) {
    const path = [], found = [], seat = () => found.forEach(({ ids }, i) => ids.forEach((id, row) => Object.assign(at[id], { sheet: 1, row, col: i + 1.3 })));
    const visit = (node, side) => {
      const bar = tape.open(NOW, node.deep + 1), ids = [tape.copy(node.id), tape.copy(node.id, node.column), tape.copy(node.id, node.deep)];
      path.forEach(up => { at[up.id].lane = KEPT; });
      at[node.id].lane = NOW;
      ids.forEach(id => Object.assign(at[id], { gone: false, lane: NOW }));
      found.push({ node, ids });
      seat();
      vars.visit = `node = ${node.val}, column = ${node.column}, row = ${node.deep}`;
      step(['keep', 'visit', side], `${w(NOW, node.val)} is in column ${w(NOW, node.column)} and row ${w(NOW, node.deep)}.`, { depth: node.deep + 1, on: 1, ids: [node.id, ...ids], ...band(node.column) });
      ids.forEach(id => { at[id].lane = IN; });
      path.push(node);
      if (node.left) visit(node.left, 'left');
      if (node.right) visit(node.right, 'right');
      path.pop();
      at[node.id].lane = DONE;
      tape.close(bar);
    };
    visit(root, 'first');
    delete vars.visit;
    found.sort((a, b) => a.node.column - b.node.column || a.node.deep - b.node.deep);
    seat();
    step(['sort'], 'Now they are sorted by column, and then by row. Those in the same place stay in their order.', { on: 1, ids: found.flatMap(({ ids }) => ids) });
    lists.forEach((nodes, k) => {
      const bar = tape.open(KEPT, 1), mine = found.filter(({ node }) => node.column === k + least);
      found.forEach(({ node, ids }) => ids.forEach(id => { at[id].lane = node.column < k + least ? DONE : node.column === k + least ? KEPT : IN; }));
      const ids = nodes.map((node, i) => out.put(k, i, mine[i].ids[0], KEPT));
      vars.columns = out.text();
      step(['add', 'new', 'loop'], `Column ${w(KEPT, k + least)} has ${nodes.length > 1 ? `these ${nodes.length} numbers` : 'just this number'}, so ${nodes.length > 1 ? 'they become' : 'it becomes'} a list.`, { on: OUT, ids: [...mine.flatMap(({ ids }) => ids), ...ids], ...band(k + least) });
      tape.close(bar);
    });
    return finish();
  }

  const strays = node => { const k = node.column - least, i = lists[k].indexOf(node); return !fits(k, i); };
  let told = false;
  if (deep) {
    const path = [];
    const visit = (node, side) => {
      const { val, column } = node, bar = tape.open(NOW, node.deep + 1), k = column - least, i = lists[k].indexOf(node), wrong = !told && strays(node), lane = wrong ? BAD : NOW, id = out.put(k, i, node.id, lane);
      told ||= wrong;
      path.forEach(up => { at[up.id].lane = KEPT; });
      at[node.id].lane = lane;
      if (wrong) bar.lane = BAD;
      vars.columns = out.text(); vars.visit = `node = ${val}, column = ${column}`;
      step(['add', 'visit', side], wrong ? `${w(BAD, val)} joins column ${column} already. But ${want[k][i].val} is ${w(BAD, 'further up')} in this column, and was not seen yet.` : `${w(NOW, val)} joins the list of column ${column}.`, { depth: node.deep + 1, on: OUT, ids: [node.id, id], bad: wrong, ...band(column, wrong ? BAD : KEPT) });
      at[id].lane = wrong ? BAD : KEPT;
      path.push(node);
      if (node.left) visit(node.left, 'left');
      if (node.right) visit(node.right, 'right');
      path.pop();
      at[node.id].lane = DONE;
      tape.close(bar);
    };
    visit(root, 'first');
    return finish();
  }

  const add = node => { at[node.id].lane = KEPT; return queue.push(node.id, node, { lane: KEPT }); }, show = () => { vars.queue = `[${queue.items.map(({ item }) => item.val).join(', ')}]`; vars.places = `[${queue.items.map(({ item }) => item.column).join(', ')}]`; vars.columns = out.text(); };
  add(root);
  show();
  step(['first', 'zero', 'queue', 'places'], `${w(KEPT, root.val)} joins the queue, and its column is 0.`, { on: 1, ids: [root.id, ...queue.ids], ...band(0) });
  while (queue.size) {
    const node = queue.shift(), { val, column } = node, bar = tape.open(KEPT, 1), k = column - least, kids = kidsOf(node), id = out.put(k, want[k].indexOf(node), node.id, NOW);
    at[node.id].lane = NOW;
    const joined = kids.map(add);
    vars.take = `node = ${val}`; vars.column = `column = ${column}`;
    show();
    step(['add', 'take', 'column', ...node.left ? ['left'] : [], ...node.right ? ['right'] : [], 'loop'], `${w(NOW, val)} joins the list of column ${column}. ${!kids.length ? 'It has no children.' : kids.length === 1 ? `Its child ${w(KEPT, kids[0].val)} gets column ${kids[0].column}.` : `Its children ${w(KEPT, kids[0].val)} and ${w(KEPT, kids[1].val)} get the columns ${column - 1} and ${column + 1}.`}`,
      { on: 1, ids: [node.id, id, ...joined], ...band(column) });
    at[id].lane = KEPT; at[node.id].lane = DONE;
    tape.close(bar);
  }
  delete vars.take; delete vars.column;
  if (values) {
    const wrong = lists.findIndex((list, k) => list.some((_, i) => !fits(k, i))), was = out.ids.map(ids => [...ids]), starts = was.map(ids => at[ids[0]].col);
    lists.forEach((list, k) => list.forEach((node, i) => { const id = out.ids[k][i] = was[k][want[k].indexOf(node)]; Object.assign(at[id], { col: starts[k] + i, lane: k === wrong && !fits(k, i) ? BAD : KEPT }); }));
    vars.columns = out.text();
    step(['sort'], wrong < 0 ? 'This version sorts every column now, which changes nothing here.' : `Now this version ${w(BAD, 'sorts every column')}. But from top to bottom, column ${wrong + least} is ${want[wrong].map(({ val }) => val).join(', ')}.`, { on: OUT, bad: wrong >= 0, ids: wrong < 0 ? null : out.ids[wrong], ...wrong < 0 ? {} : band(wrong + least, BAD) });
  }
  return finish();
}
