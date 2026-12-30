/* Diameter of Binary Tree, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the tree that LeetCode writes as this list,
   and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { once: {}, each: {}, top: {}, nodes: {} };

const heightJava = `    // How many nodes are on the longest way down
    private int height(TreeNode node) {§visit
        if (node == null) return 0;§none
        int left = height(node.left);§left
        int right = height(node.right);§right
`;
const onceJava = kind => `class Solution {
    private int best = 0;§best

    public int diameterOfBinaryTree(TreeNode root) {§root
        height(root);§first
        return best;§ret
    }

${heightJava}${kind === 'nodes' ? `        // Mistake: these are the nodes of the path, and not its links
        best = Math.max(best, left + right + 1);§more` : `        // The longest path through this node goes down on both sides
        best = Math.max(best, left + right);§more`}
        return 1 + Math.max(left, right);§up
    }
}`;
const topJava = `class Solution {
    public int diameterOfBinaryTree(TreeNode root) {§root
        if (root == null) return 0;
        int left = height(root.left);§first
        int right = height(root.right);§second
        // Mistake: the longest path does not have to go through the root
        return left + right;§ret
    }

${heightJava}        return 1 + Math.max(left, right);§up
    }
}`;
const eachJava = `class Solution {
    public int diameterOfBinaryTree(TreeNode root) {§root
        if (root == null) return 0;§none
        // The longest path through this node goes down on both sides
        int here = height(root.left) + height(root.right);§here
        int left = diameterOfBinaryTree(root.left);§left
        int right = diameterOfBinaryTree(root.right);§right
        return Math.max(here, Math.max(left, right));§ret
    }

    // How many nodes are on the longest way down
    private int height(TreeNode node) {§visit
        if (node == null) return 0;
        return 1 + Math.max(height(node.left), height(node.right));§up
    }
}`;
const listing = kind => javaLines(kind === 'each' ? eachJava : kind === 'top' ? topJava : onceJava(kind));

const longest = node => node ? Math.max(heightOf(node.left) + heightOf(node.right), longest(node.left), longest(node.right)) : 0, sizeOf = node => node ? 1 + sizeOf(node.left) + sizeOf(node.right) : 0;

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), each = kind === 'each', top = kind === 'top', nodes = treeOf(list), tree = makeTree(tape, 0, nodes), { root } = tree, want = longest(root);
  const open = makeOpen(tape, 1, each ? ['node', 'here', 'left', 'right'] : ['node', 'left', 'right']), cells = each || top ? null : makeCells(tape, 2, ['best']), path = [], done = new Set, answer = top ? heightOf(root.left) + heightOf(root.right) : kind === 'nodes' ? want + 1 : want, right = answer === want;
  // the longest path of all, which the tree shows in the end, and the one through a node
  const through = node => [...wayDown(node.left).reverse(), node, ...wayDown(node.right)], far = nodes.toReversed().find(node => heightOf(node.left) + heightOf(node.right) === want);
  let visits = 0, best = 0, trail = [], shade = NOW;
  const all = each ? nodes.reduce((sum, node) => sum + sizeOf(node), 0) : nodes.length, step = (lines, say, more) => snap(lines, say, { seen: visits, best, edges: tree.edges(node => trail.includes(node) && trail.includes(node.up) ? [shade] : path.includes(node) ? [KEPT] : []), ...more });
  const paint = (way = [], lane = NOW) => { trail = way; shade = lane; nodes.forEach(node => { at[node.id].lane = way.includes(node) ? lane : path.includes(node) ? KEPT : done.has(node) ? DONE : IN; }); }, links = n => count(n, 'link');

  step(['root'], 'The longest path between two nodes can go up and down again. Its links count, not its nodes.');
  if (cells) { cells.set('best', 0, KEPT); vars.best = 'best = 0'; }

  let told = false;
  const visit = (node, side) => {
    const { val, left, right: other } = node, bar = tape.open(NOW, node.deep + 1), depth = node.deep + 1, first = !node.up, here = heightOf(left) + heightOf(other), keys = top && first ? ['first', 'second'] : ['left', 'right'], call = each || top && first ? 'root' : 'visit', say = top && first || each ? 'root' : 'node';
    path.push(node);
    done.add(node);
    visits += each ? sizeOf(node) : 1;
    const ids = open.push([node.id], node), slot = each ? 2 : 1, heard = [left, other].map(kid => kid ? '' : 0);
    if (each) { open.tell(1, here); best = Math.max(best, here); }
    if (!left) open.tell(slot, 0);
    if (!left && !other) open.tell(slot + 1, 0);
    open.paint();
    if (each) paint(through(node)); else { paint(); at[node.id].lane = NOW; }
    const know = values => { for (const key of ['left', 'right', 'first', 'second', 'here', 'visit', 'root']) delete vars[key]; vars[call] = `${say} = ${val}`; if (each) vars.here = `here = ${here}`; keys.forEach((key, i) => { if (values[i] !== '') vars[key] = `${['left', 'right'][i]} = ${values[i]}`; }); };
    know(left ? ['', ''] : heard);
    const from = side ? [side] : each || top ? [] : ['first'], going = left ? [keys[0]] : other ? [keys[1], 'none', keys[0]] : [keys[1], 'none', keys[0]];
    step([...each ? ['here'] : going, call, ...from], each ? `Through ${w(NOW, val)}, the longest path has ${heightOf(left)} + ${heightOf(other)} = ${w(KEPT, links(here))}. ${left || other ? 'What about the paths below it?' : 'Nothing is below it.'}`
      : left ? `Both sides of ${w(NOW, val)} have to say how high they are. The left one comes first.` : other ? `Nothing is on the left of ${w(NOW, val)}, so its height is ${w(KEPT, 0)}. Now it asks its right side.` : `${w(NOW, val)} has no children, so both of its sides have the height ${w(KEPT, 0)}.`, { depth, on: 1, ids: [node.id, ...ids] });
    const a = left ? visit(left, keys[0]) : 0, b = other ? visit(other, keys[1]) : 0, up = path.at(-2), value = each ? Math.max(here, a, b) : 1 + Math.max(a, b), sum = a + b + (kind === 'nodes' ? 1 : 0), more = cells && sum > best, odd = !right && !told && (kind === 'nodes' || top && first), lane = odd ? BAD : NOW;
    path.pop();
    open.back(up && (up.left === node ? slot : slot + 1), value);
    open.paint(KEPT);
    told ||= odd;
    if (odd) bar.lane = BAD;
    if (cells) { if (more) best = sum; cells.set('best', best, odd ? BAD : more ? NOW : KEPT); vars.best = `best = ${best}`; }
    if (top && first) best = a + b;
    if (each) { paint(); at[node.id].lane = NOW; } else if (top && !first) { paint(); at[node.id].lane = NOW; } else if (top && odd) paint(through(far), BAD); else paint(through(node), lane);
    know([a, b]);
    const last = each || top && first ? 'ret' : 'up';
    vars[last] = `${top && first ? a + b : value}`;
    step([...last === 'up' && cells ? ['more', 'up'] : [last], ...keys.toReversed()], each ? `At ${w(NOW, val)} and below it, the longest path has ${w(KEPT, links(value))}: the largest of ${here}, ${a} and ${b}.`
      : top && first ? odd ? `Through the root, the longest path has ${a} + ${b} = ${a + b} links. But ${w(BAD, `there is one with ${want}`)} below it.` : `Through the root, the longest path has ${a} + ${b} = ${w(KEPT, links(a + b))}.`
      : top ? `${w(NOW, val)} has the height ${value}: 1 for itself, and ${a === b ? `${a} on both sides` : `${Math.max(a, b)} on its higher side`}.`
      : odd ? `This version counts ${a} + ${b} + 1 = ${sum} for ${w(BAD, val)}. But that is ${w(BAD, 'a node, and no link')}.`
      : kind === 'nodes' ? `Through ${w(NOW, val)}, it counts ${a} + ${b} + 1 = ${sum}${more ? ', the most so far' : ''}. ${val} has the height ${value}.`
      : a + b ? `Through ${w(NOW, val)}, a path has ${a} + ${b} = ${w(NOW, links(a + b))}${more ? ', the most so far' : ''}. ${val} has the height ${value}.` : `Nothing is below ${w(NOW, val)}, so a path has no links here. ${val} has the height 1.`, { depth, on: cells ? 2 : 1, ids: [...trail.length ? trail.map(({ id }) => id) : [node.id], ...ids, ...up ? open.top.ids : [], ...cells ? [cells.ids.best] : []], bad: odd });
    delete vars.up; delete vars.ret;
    tape.close(bar);
    return value;
  };
  visit(root);

  for (const key of Object.keys(vars)) delete vars[key];
  vars.ret = `${answer}`;
  if (cells) { vars.best = `best = ${answer}`; cells.set('best', answer, right ? KEPT : BAD); }
  paint(top && !right ? through(root) : through(far), right ? KEPT : BAD);
  step(['ret'], right ? `${top ? 'Right by luck: a longest path goes through the root.' : 'Done.'} The longest path has ${w(KEPT, links(want))}.`
    : top ? `Wrong answer: ${w(BAD, links(answer))}. The longest path has ${links(want)}, but it does not go through the root.` : `Wrong answer: ${w(BAD, links(answer))}. That is how many nodes the path has, but it only has ${links(want)}.`, { bad: !right });
  tape.close(whole);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board: { sheets: [{ name: 'root', ...tree.room }, { name: 'calls', ...open.sheet, beside: true, start: 1 }, ...cells ? [{ ...cells.sheet, start: 1 }] : []] }, answer, right, visits: all, links: want };
}
