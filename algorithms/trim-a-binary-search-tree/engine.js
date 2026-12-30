/* Trim a Binary Search Tree, with no drawing in this file. trace(kind, { list, low, high }) runs the real algorithm on the tree that LeetCode writes as this
   list, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { deep: {}, loop: {}, whole: {}, once: {} };

const deepJava = kind => `class Solution {
    public TreeNode trimBST(TreeNode root, int low, int high) {§root
        if (root == null) return null;§none
${kind === 'whole' ? `        // Mistake: some of what is below it can stay
        if (root.val < low || root.val > high) return null;§small` : kind === 'once' ? `        // Mistake: what comes up from below can be outside as well
        if (root.val < low) return root.right;§small
        if (root.val > high) return root.left;§large` : `        // If a node goes, only what is on one side of it can stay
        if (root.val < low) return trimBST(root.right, low, high);§small
        if (root.val > high) return trimBST(root.left, low, high);§large`}
        root.left = trimBST(root.left, low, high);§left
        root.right = trimBST(root.right, low, high);§right
        return root;§ret
    }
}`;
const loopJava = `class Solution {
    public TreeNode trimBST(TreeNode root, int low, int high) {§root
        while (root != null && (root.val < low || root.val > high)) root = root.val < low ? root.right : root.left;§top
        // Now only the left edge has numbers that are too small
        for (TreeNode node = root; node != null; node = node.left) {§small
            while (node.left != null && node.left.val < low) node.left = node.left.right;§left
        }
        // And only the right edge has some that are too large
        for (TreeNode node = root; node != null; node = node.right) {§large
            while (node.right != null && node.right.val > high) node.right = node.right.left;§right
        }
        return root;§ret
    }
}`;
const listing = kind => javaLines(kind === 'loop' ? loopJava : deepJava(kind));

function trace(kind, { list, low, high }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), loop = kind === 'loop', once = kind === 'once', all = kind === 'whole', nodes = treeOf(list), tree = makeTree(tape, 0, nodes, { seats: seatOrder(nodes), wide: 3 });
  const fits = ({ val }) => val >= low && val <= high, inside = nodes.filter(fits), columns = inside.map(({ id }) => at[id].col), open = loop ? null : makeOpen(tape, 1, ['root']), path = [], done = new Set, seen = new Set;
  let { root: top } = tree, told = false;
  // everything that stays is in the blue columns, and the numbers outside are flat from the start on
  const band = inside.length ? { 0: [[KEPT, Math.min(...columns), Math.max(...columns) + 1]] } : {}, rest = () => everyNode(top), level = node => node.up ? level(node.up) + 1 : 0;
  nodes.forEach(node => { if (!fits(node)) at[node.id].h = .2; });
  const step = (lines, say, more) => snap(lines, say, { seen: seen.size, kept: rest().length, trays: band, edges: tree.edges(node => path.includes(node) && path.includes(node.up) ? [KEPT] : []), ...more });
  const paint = (now, lane = NOW) => nodes.forEach(node => { at[node.id].lane = node === now ? lane : path.includes(node) ? KEPT : done.has(node) ? DONE : IN; });
  // if a node is outside, all beyond it is outside too. What is on its other side can stay
  const inner = node => node.val < low ? 'right' : 'left', outer = node => node.val < low ? 'left' : 'right', off = ({ val }) => `too ${val < low ? 'small' : 'large'}`;
  // the node goes, and kid comes up in its place with all below it. Whatever else hangs on the node goes too. Gives those that are gone
  const drop = (node, kid) => {
    const { up } = node, stay = everyNode(kid), gone = everyNode(node).filter(one => !stay.includes(one));
    if (!up) top = kid; else up[up.left === node ? 'left' : 'right'] = kid;
    if (kid) kid.up = up;
    gone.forEach(({ id }) => { at[id].gone = true; });
    rest().forEach(one => { at[one.id].row = level(one); });
    return gone;
  };
  // says that of a node, before it goes
  const why = node => {
    const beyond = everyNode(node[outer(node)]), kid = node[inner(node)];
    return `${node.val} is ${off(node)}${beyond.length ? `, and so is ${beyond.length === 1 ? beyond[0].val : 'all'} on its ${outer(node)}` : ''}. ${kid ? `Its ${inner(node)} side comes up, with ${w(KEPT, kid.val)} on top` : `Nothing is on its ${inner(node)}, so nothing comes up`}.`;
  };

  step(['root'], `${low === high ? `Only ${low}` : `Everything from ${low} to ${high}`} stays, and ${inside.length === nodes.length ? 'that is every number here' : 'the flat ones have to go'}. Which tree is left then?`);

  if (loop) {
    const bar = tape.open(NOW, 1);
    let depth = 1;
    // takes out a node that hangs on the one called here, or the root
    const cut = (node, here, lines, name) => {
      const kid = node[inner(node)], say = why(node);
      seen.add(node);
      drop(node, kid);
      paint(here);
      if (kid) at[kid.id].lane = KEPT;
      vars[lines[0]] = `${name} = ${kid ? kid.val : 'null'}`;
      step(lines, say, { depth, ids: [here, kid].filter(Boolean).map(({ id }) => id) });
      depth = 2;
    };
    while (top && !fits(top)) cut(top, null, ['top'], 'root');
    if (top) {
      seen.add(top);
      paint(top);
      vars.top = `root = ${top.val}`;
      step(['top'], `${w(NOW, top.val)} is inside of the range, so it can be the root.`, { depth, ids: [top.id] });
    }
    tape.close(bar);
    delete vars.top;
    // down the left edge, and then down the right one
    for (const [side, line, wrong] of [['left', 'small', kid => kid.val < low], ['right', 'large', kid => kid.val > high]]) for (let node = top; node; node = node[side]) {
      const bar = tape.open(side === 'left' ? NOW : KEPT, 1);
      depth = 1;
      vars[line] = `node = ${node.val}`;
      while (node[side] && wrong(node[side])) cut(node[side], node, [side, line], `node.${side}`);
      delete vars[side];
      paint(node);
      const kid = node[side];
      if (kid) { seen.add(kid); at[kid.id].lane = KEPT; }
      step([line], kid ? `${w(KEPT, kid.val)} on the ${side} of ${w(NOW, node.val)} fits, so it goes on from there.` : `Nothing is on the ${side} of ${w(NOW, node.val)}${depth > 1 ? ' any more' : ''}, so this edge is done.`, { depth, ids: [node, kid].filter(Boolean).map(({ id }) => id) });
      done.add(node);
      tape.close(bar);
      if (!kid) delete vars[line];
    }
  }
  else {
    const visit = (node, from) => {
      const depth = open.size + 1, bar = tape.open(NOW, depth), { val } = node, ids = [...open.push([node.id], node)], lines = ['root', ...from ? [from] : []], more = { on: 0, depth };
      seen.add(node);
      open.paint();
      vars.root = `root = ${val}`;
      if (fits(node)) {
        path.push(node);
        paint(node);
        const { left, right } = node, sides = [left && 'left', right && 'right'].filter(Boolean);
        step([sides[0] || 'ret', ...lines], `${w(NOW, val)} is inside of the range, so it stays. ${sides.length === 2 ? 'Now both of its sides' : sides.length ? `Now its ${sides[0]} side` : 'Nothing is below it'}.`, { ...more, ids: [node.id, ...ids] });
        if (left) visit(left, 'left');
        if (right) visit(right, 'right');
        path.pop();
        done.add(node);
      }
      else {
        const side = inner(node), kid = all ? null : node[side], line = val < low || all ? 'small' : 'large', say = why(node), gone = drop(node, kid), wrong = all ? gone.filter(fits) : once ? everyNode(kid).filter(one => !fits(one)) : [], odd = wrong.length > 0 && !told;
        if (odd) { told = true; bar.lane = at[ids[0]].lane = BAD; }
        paint(null);
        if (kid) at[kid.id].lane = KEPT;
        if (all) gone.filter(fits).forEach(({ id }) => { Object.assign(at[id], { gone: false, lane: BAD }); });
        if (once) wrong.forEach(({ id }) => { at[id].lane = BAD; });
        const some = wrong.length > 2 ? `${wrong.length} numbers` : wrong.map(({ val }) => val).join(' and '), many = wrong.length > 1;
        step([line, ...lines], all ? `${w(odd ? BAD : NOW, val)} is ${off(node)}, so this version removes ${gone.length > 1 ? 'it with all below' : 'it'}.${wrong.length ? ` But ${w(BAD, some)} could ${odd ? 'stay' : 'stay too'}.` : ''}`
          : once ? kid ? `${val} is ${off(node)}, so ${wrong.includes(kid) ? kid.val : w(KEPT, kid.val)} comes up without another look.${wrong.length ? ` But ${w(BAD, some)} ${many ? 'have' : 'has'} to go${odd ? '' : ' too'}.` : ''}` : say : say,
          { ...more, ids: [...kid ? [kid.id] : [], ...ids], bad: odd });
        if (all) gone.filter(fits).forEach(({ id }) => { at[id].gone = true; });
        if (kid && !once) visit(kid, line);
        if (once) everyNode(kid).forEach(one => done.add(one));
      }
      open.back();
      if (open.size) open.paint(KEPT);
      tape.close(bar);
    };
    visit(top, null);
  }

  const left = rest(), extra = left.filter(node => !fits(node)), lost = inside.filter(node => !left.includes(node)), right = !extra.length && !lost.length, odd = right ? [] : extra.length ? extra : lost;
  for (const key of Object.keys(vars)) delete vars[key];
  vars.ret = top ? `node ${top.val}` : 'null';
  // those that are missing are shown once more
  nodes.forEach(node => { at[node.id].lane = odd.includes(node) ? BAD : KEPT; if (lost.includes(node)) at[node.id].gone = false; });
  const some = odd.length > 3 ? `${odd.length} numbers` : odd.map(({ val }) => val).join(odd.length > 2 ? ', ' : ' and ');
  step(['ret'], right ? top ? `${all ? 'Right by luck: nothing below them had to stay. ' : once ? 'Right by luck: nothing that came up had to go. ' : 'Done. '}${left.length === nodes.length ? nodes.length === 1 ? 'The only node stays' : `All ${w(KEPT, left.length)} nodes stay` : `${w(KEPT, left.length)} of ${nodes.length} nodes ${left.length === 1 ? 'is' : 'are'} left`}.` : `${all || once ? 'Right by luck: no' : 'Done. No'} number is from ${low} to ${high}, so nothing is left.`
    : lost.length ? `Wrong answer: ${w(BAD, some)} ${lost.length === 1 ? 'is' : 'are'} gone, but ${lost.length === 1 ? 'has' : 'have'} to stay.` : `Wrong answer: ${w(BAD, some)} ${extra.length === 1 ? 'is' : 'are'} still there, but ${extra.length === 1 ? 'has' : 'have'} to go.`, { bad: !right });
  tape.close(whole);
  return { kind, list, low, high, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board: { close: 20, sheets: [{ name: 'tree', ...tree.room }, ...open ? [{ name: 'calls', ...open.sheet, beside: true }] : []] }, answer: treeList(top), right, left: left.length };
}
