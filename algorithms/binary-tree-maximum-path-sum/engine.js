/* Binary Tree Maximum Path Sum, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the tree that LeetCode writes as this
   list, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { once: {}, levels: {}, fork: {}, minus: {} };

const onceJava = kind => `class Solution {
    private int best = Integer.MIN_VALUE;§best

    public int maxPathSum(TreeNode root) {§root
        down(root);§first
        return best;§ret
    }

    // The best sum of a path that starts at this node and goes down
    private int down(TreeNode node) {§visit
        if (node == null) return 0;§none
${kind === 'minus' ? `        // Mistake: a side below 0 makes the path worse, but it stays in
        int left = down(node.left);§left
        int right = down(node.right);§right` : `        // A side below 0 is better left out
        int left = Math.max(0, down(node.left));§left
        int right = Math.max(0, down(node.right));§right`}
        best = Math.max(best, node.val + left + right);§more
${kind === 'fork' ? `        // Mistake: a path cannot use both sides and go up as well
        return node.val + left + right;§up` : `        return node.val + Math.max(left, right);§up`}
    }
}`;
const levelsJava = `import java.util.*;

class Solution {
    public int maxPathSum(TreeNode root) {§root
        List<TreeNode> nodes = new ArrayList<>(List.of(root));§nodes
        for (int i = 0; i < nodes.size(); i++) {§read
            TreeNode node = nodes.get(i);
            if (node.left != null) nodes.add(node.left);
            if (node.right != null) nodes.add(node.right);
        }
        int best = Integer.MIN_VALUE;§best
        // The best sum from each node down, or 0 if that is below 0
        Map<TreeNode, Integer> down = new HashMap<>();§down
        for (int i = nodes.size() - 1; i >= 0; i--) {§loop
            TreeNode node = nodes.get(i);§take
            int left = down.getOrDefault(node.left, 0);§left
            int right = down.getOrDefault(node.right, 0);§right
            best = Math.max(best, node.val + left + right);§more
            down.put(node, Math.max(0, node.val + Math.max(left, right)));§put
        }
        return best;§ret
    }
}`;
const listing = kind => javaLines(kind === 'levels' ? levelsJava : onceJava(kind));

// 20 + 15 - 2, without what is 0
const sumText = ([first, ...more]) => more.filter(Boolean).reduce((text, v) => `${text} ${v < 0 ? '-' : '+'} ${Math.abs(v)}`, `${first}`);

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), levels = kind === 'levels', fork = kind === 'fork', nodes = treeOf(list), tree = makeTree(tape, 0, nodes), { root } = tree, minus = kind === 'minus';
  // what a version finds out about every node: the sum of each side, the best path with the node at its top, what goes up from there, and the nodes in both
  const learn = kind => {
    const facts = new Map, go = node => {
      const kids = [node.left, node.right].map(kid => kid && go(kid)), sides = kids.map(kid => kid ? kind === 'minus' ? kid.up : Math.max(0, kid.up) : 0), used = kids.map((kid, i) => kid && (kind === 'minus' || sides[i] > 0) ? kid.chain : []), better = sides[1] > sides[0] || !node.left ? 1 : 0;
      const fact = { sides, sum: node.val + sides[0] + sides[1], up: node.val + (kind === 'fork' ? sides[0] + sides[1] : Math.max(...sides)), way: [...used[0], node, ...used[1]], chain: kind === 'fork' ? [...used[0], node, ...used[1]] : [node, ...kind === 'minus' && sides[better] <= 0 && kids.includes(null) ? [] : used[better]] };
      facts.set(node, fact);
      return fact;
    };
    go(root);
    return facts;
  };
  const facts = learn(kind), real = learn('once'), most = all => Math.max(...[...all.values()].map(({ sum }) => sum)), answer = most(facts), want = most(real), right = answer === want, best = [...facts.values()].find(({ sum }) => sum === answer);
  const open = levels ? null : makeOpen(tape, 1, ['node', 'left', 'right']), cells = makeCells(tape, 2, ['best']), path = [], done = new Set;
  let trail = [], shade = NOW, now = null;
  const step = (lines, say, more) => snap(lines, say, { done: done.size, best: now, edges: tree.edges(node => trail.includes(node) && trail.includes(node.up) ? [shade] : path.includes(node) ? [KEPT] : []), ...more });
  const paint = (way = [], lane = NOW) => { trail = way; shade = lane; nodes.forEach(node => { at[node.id].lane = way.includes(node) ? lane : path.includes(node) ? KEPT : done.has(node) ? DONE : IN; }); };
  const tell = lane => { cells.set('best', now, lane); vars.best = `best = ${now}`; }, sumOf = (node, { sides, sum }, more) => sides.some(Boolean) ? `With ${w(NOW, node.val)} at the top, the path has ${sumText([node.val, ...sides])} = ${sum}${more ? ', the best so far' : ''}.` : `${w(NOW, node.val)} alone is a path too${more ? ', and the best so far' : ''}.`;

  step(['root'], 'Which path has the largest sum? It can go up and down again, but it cannot split.');

  if (levels) {
    const row = nodes.map((node, i) => tape.copy(node.id)), kept = nodes.map((node, i) => tape.copy(node.id, ''));
    row.forEach((id, i) => Object.assign(at[id], { sheet: 1, row: 0, col: 1.3 + i, gone: false }));
    kept.forEach((id, i) => Object.assign(at[id], { sheet: 1, row: 1, col: 1.3 + i, gone: false, h: .2 }));
    vars.nodes = `[${nodes.map(({ val }) => val).join(', ')}]`; vars.best = 'best = MIN_VALUE'; vars.down = '{}';
    step(['read', 'nodes'], 'All nodes in a row, level by level. From the end on, both children come before their parent.', { on: 1, ids: row });
    for (let i = nodes.length - 1; i >= 0; i--) {
      const node = nodes[i], fact = facts.get(node), bar = tape.open(NOW, 1), more = now === null || fact.sum > now, keep = Math.max(0, fact.up);
      row.forEach((id, k) => { at[id].lane = k > i ? DONE : k === i ? NOW : IN; });
      kept.forEach((id, k) => { if (k > i) at[id].lane = DONE; });
      done.add(node);
      paint(fact.way);
      [node.left, node.right].forEach(kid => { if (kid) at[kept[nodes.indexOf(kid)]].lane = NOW; });
      Object.assign(at[kept[i]], { text: keep, lane: KEPT });
      if (more) now = fact.sum;
      tell(more ? NOW : KEPT);
      vars.loop = `i = ${i}`; vars.take = `node = ${node.val}`; vars.left = `left = ${fact.sides[0]}`; vars.right = `right = ${fact.sides[1]}`; vars.put = `${keep}`; vars.down = count(nodes.length - i, 'sum');
      step(['put', 'more', 'right', 'left', 'take', 'loop'], `${sumOf(node, fact, more)} ${fact.up < 0 ? `${fact.up} is below 0, so ${w(KEPT, 0)} is kept.` : `${w(KEPT, keep)} is kept for it.`}`, { on: 1, both: fact.sides.every(v => v > 0), ids: [...fact.way.map(({ id }) => id), row[i], kept[i], cells.ids.best] });
      tape.close(bar);
    }
    row.concat(kept).forEach(id => { at[id].lane = DONE; });
  }
  else {
    let told = false;
    const visit = (node, side) => {
      const { val, left, right: other } = node, bar = tape.open(NOW, node.deep + 1), depth = node.deep + 1, fact = facts.get(node), { sides: [a, b], up } = fact;
      path.push(node);
      const ids = open.push([node.id], node), know = values => { for (const key of ['left', 'right']) delete vars[key]; vars.visit = `node = ${val}`; values.forEach((v, i) => { if (v !== '') vars[['left', 'right'][i]] = `${['left', 'right'][i]} = ${v}`; }); };
      if (!left) open.tell(1, 0);
      if (!left && !other) open.tell(2, 0);
      open.paint();
      paint();
      at[node.id].lane = NOW;
      know([left ? '' : 0, left || other ? '' : 0]);
      step([left ? 'left' : 'right', ...left ? [] : ['none', 'left'], 'visit', ...side ? [side] : ['first']], left ? `Which sum can go down from ${w(NOW, val)}? First the left side has to say what it can add.` : other ? `Nothing is on the left of ${w(NOW, val)}, which adds ${w(KEPT, 0)}. Now it asks its right side.` : `${w(NOW, val)} has no children, so both of its sides add ${w(KEPT, 0)}.`, { depth, on: 1, ids: [node.id, ...ids] });
      if (left) visit(left, 'left');
      if (other) visit(other, 'right');
      const above = path.at(-2), more = now === null || fact.sum > now, splits = fork && !right && !told && above && a > 0 && b > 0, worse = minus && !right && !told && (a < 0 || b < 0), odd = splits || worse, lost = above && up < 0 && !minus;
      path.pop();
      done.add(node);
      open.back(above && (above.left === node ? 1 : 2), lost ? 0 : up, odd ? BAD : KEPT);
      open.paint(KEPT);
      told ||= odd;
      if (odd) bar.lane = BAD;
      if (more) now = fact.sum;
      tell(more ? NOW : KEPT);
      paint(fact.way, splits ? BAD : NOW);
      if (worse) [left, other].forEach((kid, i) => { if (kid && fact.sides[i] < 0) at[kid.id].lane = BAD; });
      know([a, b]);
      vars.up = `${up}`;
      const low = [a, b].filter(v => v < 0);
      step(['up', 'more', 'right', 'left'], splits ? `${w(BAD, `${sumText([val, a, b])} = ${up}`)} goes up to ${above.val}. But a path cannot use ${w(BAD, 'both sides')} and go up as well.`
        : worse ? `With ${w(NOW, val)} at the top, this version adds up ${sumText([val, a, b])} = ${fact.sum}. But ${w(BAD, low.join(' and '))} ${low.length > 1 ? 'make' : 'makes'} it worse.`
        : `${sumOf(node, fact, more)}${!above ? '' : lost ? ` ${up} is below 0, so ${above.val} leaves it out.` : ` ${w(KEPT, up)} goes up to ${above.val}.`}`, { depth, on: 2, both: a > 0 && b > 0, ids: [...fact.way.map(({ id }) => id), ...ids, ...above ? open.top.ids : [], cells.ids.best], bad: odd });
      delete vars.up;
      tape.close(bar);
    };
    now = null;
    visit(root);
  }

  for (const key of Object.keys(vars)) delete vars[key];
  vars.ret = `${answer}`; vars.best = `best = ${answer}`;
  cells.set('best', answer, right ? KEPT : BAD);
  paint(best.way, right ? KEPT : BAD);
  step(['ret'], right ? `${fork ? 'Right by luck: no path was better for going down on both sides.' : minus ? 'Right by luck: no side below 0 made a difference.' : 'Done.'} The best path adds up to ${w(KEPT, want)}.`
    : `Wrong answer: ${w(BAD, answer)}. ${fork ? `These nodes are no path, because that cannot split. The best one has ${want}.` : `The best path has ${want}, because it leaves out what is below 0.`}`, { bad: !right, on: 2 });
  tape.close(whole);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board: { sheets: [{ name: 'root', ...tree.room }, levels ? { name: 'nodes', cols: nodes.length + 1.3, rows: 2, pitch: 1, start: 1, print: [[.1, 'node', 0, 1.2], [.1, 'down', 1, 1.2]] } : { name: 'calls', ...open.sheet, beside: true, start: 1 }, { ...cells.sheet, start: 1 }] }, answer, right };
}
