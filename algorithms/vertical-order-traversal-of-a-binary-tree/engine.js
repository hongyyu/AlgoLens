/* Vertical Order Traversal of a Binary Tree, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the tree that LeetCode writes
   as this list, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { sort: {}, levels: {}, order: {}, values: {} };

const sortJava = kind => `import java.util.*;

class Solution {
    private final List<int[]> found = new ArrayList<>();§found

    public List<List<Integer>> verticalTraversal(TreeNode root) {§root
        visit(root, 0, 0);§first
${kind === 'order' ? `        // Mistake: in the same place, the smaller number has to come first
        found.sort((a, b) -> a[1] != b[1] ? a[1] - b[1] : a[2] - b[2]);§sort` : kind === 'values' ? `        // Mistake: the row comes before the number
        found.sort((a, b) -> a[1] != b[1] ? a[1] - b[1] : a[0] - b[0]);§sort` : `        // By column, then by row, and in the same place by number
        found.sort((a, b) -> a[1] != b[1] ? a[1] - b[1] : a[2] != b[2] ? a[2] - b[2] : a[0] - b[0]);§sort`}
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
const levelsJava = `import java.util.*;

class Solution {
    public List<List<Integer>> verticalTraversal(TreeNode root) {§root
        Map<Integer, List<Integer>> columns = new TreeMap<>();§columns
        Queue<TreeNode> queue = new ArrayDeque<>(List.of(root));§queue
        Queue<Integer> places = new ArrayDeque<>(List.of(0));§places
        while (!queue.isEmpty()) {§loop
            // The numbers of one level, each with its column
            List<int[]> level = new ArrayList<>();§level
            for (int size = queue.size(); size > 0; size--) {§for
                TreeNode node = queue.remove();§take
                int column = places.remove();§column
                level.add(new int[] { node.val, column });§keep
                if (node.left != null) { queue.add(node.left); places.add(column - 1); }§left
                if (node.right != null) { queue.add(node.right); places.add(column + 1); }§right
            }
            // Smaller numbers first, so they are in order in every column too
            level.sort((a, b) -> a[0] - b[0]);§sort
            for (int[] one : level) columns.computeIfAbsent(one[1], key -> new ArrayList<>()).add(one[0]);§add
        }
        return new ArrayList<>(columns.values());§ret
    }
}`;
const listing = kind => javaLines(kind === 'levels' ? levelsJava : sortJava(kind));

// the nodes of every column in the order of a version, from the left column on. seatColumns() has given them their columns
function columnLists(nodes, kind) {
  const least = Math.min(...nodes.map(({ column }) => column)), lists = [], before = { order: (a, b) => a.deep - b.deep, values: (a, b) => a.val - b.val }[kind] || ((a, b) => a.deep - b.deep || a.val - b.val);
  for (const node of everyNode(nodes[0])) (lists[node.column - least] ||= []).push(node);
  return lists.map(list => list.sort(before));
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), levels = kind === 'levels', nodes = treeOf(list), n = nodes.length, seats = seatColumns(nodes), want = columnLists(nodes), lists = columnLists(nodes, kind), least = want[0][0].column;
  const fits = (k, i) => lists[k][i].val === want[k][i].val, right = lists.every((list, k) => list.every((_, i) => fits(k, i))), out = makeLists(tape, 2, lists.map(({ length }) => length)), wide = Math.max(out.sheet.cols, levels ? 0 : n + 1.3), tree = makeTree(tape, 0, nodes, { seats, wide }), { root } = tree, shift = Math.max(0, wide - seats.cols) / 2;
  const queue = levels ? makeQueue(tape, 1, { col: 1.3, front: .2 }) : null, board = { close: 23, sheets: [{ name: 'root', ...tree.room, pitch: 1.2, print: want.map((_, k) => [seats.starts[k] + seats.widths[k] / 2 - .5 + shift, k + least]) }, { start: 1 }, { name: 'columns', ...out.sheet, start: 1 }] };
  const step = (lines, say, more) => snap(lines, say, { done: out.size, made: out.made, edges: tree.edges(), ...more }), band = (column, lane = KEPT) => { const k = column - least, from = shift + seats.starts[k]; return { trays: { 0: [[lane, from, from + seats.widths[k]]] } }; };

  step(['root'], 'In every column, higher rows come first. In the same place, the smaller number does.');

  if (levels) {
    const push = node => queue.push(node.id, node, { lane: KEPT, more: [node.column] }), show = () => { vars.queue = `[${queue.items.map(({ item }) => item.val).join(', ')}]`; vars.places = `[${queue.items.map(({ item }) => item.column).join(', ')}]`; vars.columns = out.text(); };
    at[root.id].lane = KEPT;
    push(root);
    show();
    step(['queue', 'places', 'columns'], `${w(KEPT, root.val)} joins the queue, with column 0.`, { on: 1, ids: [root.id, ...queue.ids], ...band(0) });
    while (queue.size) {
      const bar = tape.open(KEPT, 1), now = queue.items.map(({ item }) => item), kids = now.flatMap(({ left, right }) => [left, right].filter(Boolean)), sorted = [...now].sort((a, b) => a.val - b.val), moved = sorted.some((node, i) => node !== now[i]), put = [];
      queue.sort((a, b) => a.val - b.val);
      now.forEach(({ id }) => { at[id].lane = NOW; });
      queue.ids.forEach(id => { at[id].lane = NOW; });
      show();
      vars.sort = `[${sorted.map(({ val }) => val).join(', ')}]`;
      step(['sort', 'keep', 'column', 'take', 'for', 'level', 'loop'], now.length === 1 ? `Level ${now[0].deep} has just one node, ${w(NOW, now[0].val)} in column ${now[0].column}.` : `Level ${now[0].deep} has ${now.length} nodes. ${moved ? 'Sorted by number' : 'By number'}, that is ${sorted.map(({ val }) => w(NOW, val)).join(' ')}.`, { on: 1, ids: [...now.map(({ id }) => id), ...queue.ids], trays: { 0: [[NOW, 0, tree.room.cols, now[0].deep]] } });
      for (const node of sorted) { const k = node.column - least, id = out.put(k, want[k].indexOf(node), node.id, KEPT); put.push(id); queue.shift(); at[node.id].lane = DONE; }
      const joined = kids.map(kid => { at[kid.id].lane = KEPT; return push(kid); });
      delete vars.sort;
      show();
      step(['add', ...kids.length ? ['right', 'left'] : [], 'loop'], `${now.length === 1 ? 'It joins' : 'In this order, they join'} the ${now.length === 1 ? 'list of its column' : 'lists of their columns'}. ${kids.length ? 'The next level is in the queue.' : `Nothing is below ${now.length === 1 ? 'it' : 'them'}.`}`, { depth: 2, on: 2, ids: [...put, ...joined] });
      tape.close(bar);
    }
    Object.assign(board.sheets[1], { name: 'queue', cols: Math.max(2, queue.most) + 1.3, rows: 2, pitch: 1, print: [[.1, 'node', 0, 1.2], [.1, 'column', 1, 1.2]] });
  }
  else {
    const path = [], found = [], seat = () => found.forEach(({ ids }, i) => ids.forEach((id, row) => Object.assign(at[id], { sheet: 1, row, col: i + 1.3 })));
    Object.assign(board.sheets[1], { cols: n + 1.3, rows: 3, pitch: 1.05, print: ['value', 'column', 'row'].map((word, row) => [.15, word, row, 1.3]) });
    const visit = (node, side) => {
      const bar = tape.open(NOW, node.deep + 1), ids = [tape.copy(node.id), tape.copy(node.id, node.column), tape.copy(node.id, node.deep)];
      path.forEach(up => { at[up.id].lane = KEPT; });
      at[node.id].lane = NOW;
      ids.forEach(id => Object.assign(at[id], { gone: false, lane: NOW }));
      found.push({ node, ids });
      seat();
      vars.found = count(found.length, 'node'); vars.visit = `node = ${node.val}, column = ${node.column}, row = ${node.deep}`;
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
    const order = lists.flat(), k = lists.findIndex((list, k) => list.some((_, i) => !fits(k, i))), i = k < 0 ? 0 : lists[k].findIndex((_, i) => !fits(k, i)), [early, late] = k < 0 ? [] : [lists[k][i], want[k][i]];
    found.sort((a, b) => order.indexOf(a.node) - order.indexOf(b.node));
    seat();
    // the first two that are the wrong way round
    if (!right) for (const node of [early, late]) { at[node.id].lane = BAD; found.find(one => one.node === node).ids.forEach(id => { at[id].lane = BAD; }); }
    step(['sort'], right ? kind === 'sort' ? 'Now they are sorted: by column, then by row, and in the same place by number.' : `Now they are sorted by column and then by ${kind === 'order' ? 'row, but nothing else' : 'number, and not by row'}.`
      : kind === 'order' ? `${w(BAD, early.val)} and ${w(BAD, late.val)} are in the same place. They stay as they came, but ${w(BAD, 'the smaller one')} has to be first.` : `${w(BAD, early.val)} comes before ${w(BAD, late.val)}, because it is smaller. But ${late.val} is ${w(BAD, 'further up')}.`, { on: 1, ids: found.flatMap(({ ids }) => ids), bad: !right, ...right ? {} : band(late.column, BAD) });
    if (!right) for (const node of [early, late]) at[node.id].lane = DONE;
    lists.forEach((nodes, k) => {
      const bar = tape.open(KEPT, 1), mine = found.filter(({ node }) => node.column === k + least);
      found.forEach(({ node, ids }) => ids.forEach(id => { at[id].lane = node.column < k + least ? DONE : node.column === k + least ? KEPT : IN; }));
      const ids = nodes.map((node, i) => out.put(k, i, mine[i].ids[0], KEPT));
      vars.columns = out.text();
      step(['add', 'new', 'loop'], `Column ${w(KEPT, k + least)} has ${nodes.length > 1 ? `these ${nodes.length} numbers` : 'just this number'}, so ${nodes.length > 1 ? 'they become' : 'it becomes'} a list.`, { on: 2, ids: [...mine.flatMap(({ ids }) => ids), ...ids], ...band(k + least) });
      tape.close(bar);
    });
  }

  for (const key of Object.keys(vars)) if (key !== 'columns') delete vars[key];
  tree.paint(DONE);
  out.ids.forEach((ids, k) => ids.forEach((id, i) => { at[id].lane = fits(k, i) ? KEPT : BAD; }));
  const wrong = lists.findIndex((list, k) => list.some((_, i) => !fits(k, i)));
  step(['ret'], right ? `${kind === 'order' ? 'Right by luck: in every place, the smaller number came first anyway. ' : kind === 'values' ? 'Right by luck: the numbers were in that order already. ' : 'Done. '}The tree has ${count(want.length, 'column')}.` : `Wrong answer: ${w(BAD, `column ${wrong + least}`)} has to be ${want[wrong].map(({ val }) => val).join(', ')}.`, { bad: !right, on: 2 });
  tape.close(whole);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: lists.map(list => list.map(({ val }) => val)), right, columns: want.length };
}
