/* Delete Nodes And Return Forest, with no drawing in this file. trace(kind, { list, gone }) runs the real algorithm on the tree that LeetCode writes as
   this list, takes out the nodes with the numbers in gone, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown
   beside it. */
const KINDS = { deep: {}, queue: {}, link: {}, early: {} };

const START = `class Solution {
    private final Set<Integer> gone = new HashSet<>();§gone
    private final List<TreeNode> forest = new ArrayList<>();§forest

    public List<TreeNode> delNodes(TreeNode root, int[] to_delete) {§root
        for (int val : to_delete) gone.add(val);§set
`;
const deepJava = `import java.util.*;

${START}        visit(root, true);§first
        return forest;§ret
    }

    // Returns what is left of the node. top says that nothing is above it any more
    private TreeNode visit(TreeNode node, boolean top) {§visit
        if (node == null) return null;
        boolean cut = gone.contains(node.val);§cut
        if (top && !cut) forest.add(node);§add
        node.left = visit(node.left, cut);§left
        node.right = visit(node.right, cut);§right
        return cut ? null : node;§up
    }
}`;
const linkJava = `import java.util.*;

${START}        visit(root, true);§first
        return forest;§ret
    }

    // top says that nothing is above the node any more
    private void visit(TreeNode node, boolean top) {§visit
        if (node == null) return;
        boolean cut = gone.contains(node.val);§cut
        if (top && !cut) forest.add(node);§add
        // Mistake: the node still leads to children that are gone
        visit(node.left, cut);§left
        visit(node.right, cut);§right
    }
}`;
const earlyJava = `import java.util.*;

${START}        if (visit(root) != null) forest.add(root);§first
        return forest;§ret
    }

    // Returns what is left of the node
    private TreeNode visit(TreeNode node) {§visit
        if (node == null) return null;
        boolean cut = gone.contains(node.val);§cut
        // Mistake: its children may have to go as well
        if (cut && node.left != null) forest.add(node.left);§add
        if (cut && node.right != null) forest.add(node.right);§add2
        node.left = visit(node.left);§left
        node.right = visit(node.right);§right
        return cut ? null : node;§up
    }
}`;
const queueJava = `import java.util.*;

${START}        if (!gone.contains(root.val)) forest.add(root);§first
        Queue<TreeNode> queue = new ArrayDeque<>(List.of(root));§queue
        while (!queue.isEmpty()) {§loop
            TreeNode node = queue.remove();§take
            boolean cut = gone.contains(node.val);§cut
            for (TreeNode kid : Arrays.asList(node.left, node.right)) {§each
                if (kid == null) continue;
                queue.add(kid);§join
                if (cut && !gone.contains(kid.val)) forest.add(kid);§add
            }
            if (node.left != null && gone.contains(node.left.val)) node.left = null;§left
            if (node.right != null && gone.contains(node.right.val)) node.right = null;§right
        }
        return forest;§ret
    }
}`;
const listing = kind => javaLines({ deep: deepJava, link: linkJava, early: earlyJava, queue: queueJava }[kind]);

function trace(kind, { list, gone }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), queued = kind === 'queue', link = kind === 'link', early = kind === 'early', nodes = treeOf(list), tree = makeTree(tape, 0, nodes), { root } = tree, cut = node => gone.includes(node.val);
  // the trees that are left, from the node at the top of each. A version can leave out a cut, or add a node that has to go
  const kidsOf = node => [node.left, node.right].filter(Boolean), tops = nodes.filter(node => !cut(node) && (!node.up || cut(node.up))), part = (node, all) => !node || !all && cut(node) ? null : { val: node.val, left: part(node.left, all), right: part(node.right, all) };
  const count1 = nodes.filter(cut).length, wrongs = link ? nodes.filter(node => cut(node) && wayUp(node).some(up => !cut(up))) : early ? nodes.filter(node => cut(node) && node.up && cut(node.up)) : [], right = !wrongs.length;
  const open = queued ? null : makeOpen(tape, 1, early ? ['node'] : ['node', 'top'], { given: early ? 1 : 2 }), queue = queued ? makeQueue(tape, 1) : null, out = makeQueue(tape, 2), path = [], done = new Set, away = new Set, forest = [];
  // a node that has to go is a flat one from the start on
  nodes.forEach(node => { if (cut(node)) at[node.id].h = .2; });
  let told = right;
  const step = (lines, say, more) => snap(lines, say, { done: done.size, trees: forest.length, edges: tree.edges(node => path.includes(node) && path.includes(node.up) ? [KEPT] : []), ...more });
  const paint = () => nodes.forEach(node => { at[node.id].lane = path.includes(node) || queue?.items.some(({ item }) => item === node) ? KEPT : done.has(node) ? DONE : IN; }), plant = (node, lane = KEPT) => { forest.push(node); vars.forest = `[${forest.map(({ val }) => val).join(', ')}]`; return out.push(node.id, node, { lane }); };
  const board = { close: 20, sheets: [{ name: 'root', ...tree.room }, { start: 1 }, { name: 'forest', start: 1 }] }, text = `[${gone.join(', ')}]`;

  vars.set = text;
  step(['set', 'root'], `${count1 ? `The flat ${count1 === 1 ? 'node has' : 'nodes have'} to go: ${nodes.filter(cut).map(({ val }) => val).join(' ')}.` : 'None of these numbers is in the tree, so nothing has to go.'} Which trees are left then?`);

  if (queued) {
    const add = node => { at[node.id].lane = KEPT; return queue.push(node.id, node, { lane: KEPT }); }, show = () => { vars.queue = `[${queue.items.map(({ item }) => item.val).join(', ')}]`; };
    add(root);
    const first = cut(root) ? null : plant(root);
    show();
    step(['queue', 'first'], `${w(KEPT, root.val)} joins the queue. ${first === null ? 'It has to go, so it is not the root of a tree.' : 'It stays, so it is the root of the first tree.'}`, { on: first === null ? 1 : 2, ids: [root.id, ...queue.ids, ...first === null ? [] : [first]] });
    while (queue.size) {
      const bar = tape.open(NOW, 1), node = queue.shift(), kids = kidsOf(node), joined = kids.map(add), stay = kids.filter(kid => !cut(kid)), planted = cut(node) ? stay.map(kid => plant(kid)) : [], off = cut(node) ? [] : kids.filter(cut);
      done.add(node);
      paint();
      if (cut(node)) at[node.id].gone = true;
      else at[node.id].lane = NOW;
      off.forEach(kid => away.add(kid));
      vars.take = `node = ${node.val}`; vars.cut = `cut = ${cut(node)}`;
      show();
      const names = nodes => nodes.map(({ val }) => w(KEPT, val)).join(' and ');
      step([...cut(node) ? planted.length ? ['add'] : kids.length ? ['join'] : ['cut'] : off.length ? off.includes(node.right) ? ['right'] : ['left'] : kids.length ? ['join'] : ['cut'], ...kids.length ? ['each'] : [], 'cut', 'take', 'loop'].filter((key, i, all) => all.indexOf(key) === i),
        cut(node) ? `${node.val} goes. ${!kids.length ? 'Nothing is below it.' : stay.length ? `Nothing is above ${names(stay)} any more, so ${stay.length === 1 ? 'it is the root of a tree' : 'both are roots'}.` : `What is below it has to go too.`}` : `${w(NOW, node.val)} stays. ${off.length ? `It lets go of ${off.map(({ val }) => val).join(' and ')}, which ${off.length === 1 ? 'has' : 'have'} to go.` : kids.length ? `So ${kids.length === 1 ? 'does' : 'do'} ${names(kids)} below it.` : 'Nothing is below it.'}`,
        { on: planted.length ? 2 : 1, ids: [node.id, ...kids.map(({ id }) => id), ...joined, ...planted] });
      tape.close(bar);
    }
    Object.assign(board.sheets[1], { name: 'queue', cols: Math.max(2, queue.most) });
  }
  else {
    const visit = (node, top, side) => {
      const depth = open.size + 1, bar = tape.open(NOW, depth), goes = cut(node), kids = kidsOf(node), hasty = early && goes && kids.some(cut), odd = !told && hasty, ids = open.push(early ? [node.id] : [node.id, [node.id, String(top)]], node), roots = early ? goes ? kids : [] : top && !goes ? [node] : [], know = () => { vars.visit = early ? `node = ${node.val}` : `node = ${node.val}, top = ${top}`; vars.cut = `cut = ${goes}`; };
      path.push(node);
      if (odd) { told = true; bar.lane = BAD; }
      const planted = roots.map(one => plant(one, odd && cut(one) ? BAD : KEPT));
      open.paint();
      paint();
      at[node.id].lane = NOW;
      if (odd) kids.filter(cut).forEach(({ id }) => { at[id].lane = BAD; });
      know();
      const both = kids.map(kid => w(odd && cut(kid) ? BAD : KEPT, kid.val)).join(' and ');
      step([...roots.length ? early ? [node.right ? 'add2' : 'add', ...node.left && node.right ? ['add'] : []] : ['add'] : [], 'cut', 'visit', side].filter((key, i, all) => all.indexOf(key) === i),
        goes ? early ? !kids.length ? `${w(NOW, node.val)} has to go, and nothing is below it.` : `${w(NOW, node.val)} has to go, so ${both} ${kids.length === 1 ? 'becomes a root' : 'become roots'}.${odd ? ` But ${kids.filter(cut).map(({ val }) => w(BAD, val)).join(' and ')} ${w(BAD, `${kids.filter(cut).length === 1 ? 'has' : 'have'} to go too`)}.` : ''}` : `${w(NOW, node.val)} has to go. ${kids.length ? `Nothing will be above ${kids.map(({ val }) => val).join(' and ')} then.` : 'Nothing is below it.'}`
        : roots.length ? node.up ? `${w(NOW, node.val)} stays, and nothing is above it any more. So it is the root of a tree.` : `${w(NOW, node.val)} stays, and nothing is above it. So it is the root of the first tree.` : `${w(NOW, node.val)} stays${node.up && !early ? `, and so does ${node.up.val} above it` : ''}.`, { depth, on: roots.length ? 2 : 1, ids: [node.id, ...ids, ...planted], bad: odd });
      if (node.left) visit(node.left, goes, 'left');
      if (node.right) visit(node.right, goes, 'right');
      path.pop();
      done.add(node);
      open.back();
      if (open.size) open.paint(KEPT);
      if (goes) {
        const keeps = link && wrongs.includes(node), wrong = keeps && !told;
        if (wrong) { told = true; bar.lane = BAD; }
        paint();
        if (!keeps) at[node.id].gone = true; else at[node.id].lane = BAD;
        for (const key of ['visit', 'cut']) delete vars[key];
        vars.visit = early ? `node = ${node.val}` : `node = ${node.val}, top = ${top}`;
        const last = link ? node.up ? [side] : ['first'] : ['up', 'visit'], sideName = node.up && (node.up.left === node ? 'left' : 'right');
        step(last, keeps ? `${w(BAD, node.val)} is not taken out here, so ${wrong ? w(BAD, `${node.up.val} still leads to it`) : `${node.up.val} still leads to it`}.` : node.up && !cut(node.up) ? `${node.val} is out, so ${node.up.val} has nothing on the ${sideName} now.` : node.up ? `${node.val} is out, and ${node.up.val} above it has to go as well.` : `${node.val} is out. It was the root of the whole tree.`, { depth, on: 0, ids: [node.id, ...node.up ? [node.up.id] : []], bad: !!wrong });
      }
      tape.close(bar);
    };
    visit(root, true, 'first');
    if (early && !cut(root)) { const bar = tape.open(NOW, 1), id = plant(root); paint(); at[root.id].lane = NOW; for (const key of ['visit', 'cut']) delete vars[key]; step(['first'], `${w(NOW, root.val)} stayed, so what is left of the first tree joins the others.`, { on: 2, ids: [root.id, id] }); tape.close(bar); }
    Object.assign(board.sheets[1], { name: 'calls', ...open.sheet, beside: true });
  }
  board.sheets[2].cols = Math.max(2, out.most);

  for (const key of Object.keys(vars)) if (key !== 'forest') delete vars[key];
  vars.ret = `[${forest.map(({ val }) => val).join(', ')}]`;
  path.length = 0;
  // the trees as they are now, with what should not be there any more in pink
  const answer = forest.map(node => link ? treeList(part(node, true)) : treeList({ val: node.val, left: part(node.left), right: part(node.right) }));
  nodes.forEach(node => { at[node.id].lane = !at[node.id].gone && cut(node) ? BAD : KEPT; });
  if (early) wrongs.forEach(node => { Object.assign(at[node.id], { gone: false, lane: BAD }); });
  out.items.forEach(({ id, item }) => { at[id].lane = cut(item) || link && everyNode(item).some(one => cut(one) && one !== item) ? BAD : KEPT; });
  step(['ret'], right ? `${link ? 'Right by luck: no node that stays led to one that had to go. ' : early ? 'Right by luck: nothing below a deleted node had to go as well. ' : 'Done. '}${tops.length ? `${count(tops.length, 'tree is', 'trees are')} left.` : 'No tree is left.'}`
    : `Wrong answer: ${wrongs.map(({ val }) => w(BAD, val)).join(wrongs.length > 2 ? ', ' : ' and ')} ${wrongs.length === 1 ? 'is' : 'are'} still there, but ${w(BAD, `${wrongs.length === 1 ? 'has' : 'have'} to go`)}.`, { bad: !right, on: 2 });
  tape.close(whole);
  return { kind, list, gone, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, trees: forest.length };
}
