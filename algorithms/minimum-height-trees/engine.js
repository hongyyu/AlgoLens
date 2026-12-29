/* Minimum Height Trees, with no drawing in this file. trace(kind, { n, links }) runs the real algorithm on a tree of n nodes, any of which can be the
   root, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { leaves: {}, path: {}, one: {}, most: {} };

const leavesJava = `import java.util.*;

class Solution {
    public List<Integer> findMinHeightTrees(int n, int[][] edges) {§root
        if (n == 1) return List.of(0);§single
        List<Set<Integer>> beside = new ArrayList<>();§beside
        for (int i = 0; i < n; i++) beside.add(new HashSet<>());
        for (int[] edge : edges) {§edges
            beside.get(edge[0]).add(edge[1]);§link
            beside.get(edge[1]).add(edge[0]);
        }
        List<Integer> leaves = new ArrayList<>();§leaves
        for (int i = 0; i < n; i++) {§start
            if (beside.get(i).size() == 1) leaves.add(i);§first
        }
        int left = n;§left
        // The best roots are in the middle, and that is one node or two
        while (left > 2) {§loop
            left -= leaves.size();§less
            List<Integer> next = new ArrayList<>();§next
            for (int leaf : leaves) {§each
                int node = beside.get(leaf).iterator().next();§node
                beside.get(node).remove(leaf);§cut
                if (beside.get(node).size() == 1) next.add(node);§add
            }
            leaves = next;§turn
        }
        return leaves;§ret
    }
}`;
const pathJava = kind => `import java.util.*;

class Solution {
    private final List<List<Integer>> beside = new ArrayList<>();§beside
    private int[] from;§from

    public List<Integer> findMinHeightTrees(int n, int[][] edges) {§root
        for (int i = 0; i < n; i++) beside.add(new ArrayList<>());
        for (int[] edge : edges) {§edges
            beside.get(edge[0]).add(edge[1]);§link
            beside.get(edge[1]).add(edge[0]);
        }
        from = new int[n];
        // Whatever is farthest from any node is one end of the longest path
        int end = farthest(farthest(0));§end
        List<Integer> path = new ArrayList<>();§path
        for (int node = end; node != -1; node = from[node]) path.add(node);§walk
        int size = path.size();§size
${kind === 'one' ? `        // Mistake: a path with an even number of nodes has two in the middle
        return List.of(path.get(size / 2));§ret` : `        // The middle of that path is one node, or two if their number is even
        return path.subList((size - 1) / 2, size / 2 + 1);§ret`}
    }

    // The last node that a search from this one gets to
    private int farthest(int start) {§far
        Queue<Integer> queue = new ArrayDeque<>();§queue
        queue.add(start);§first
        from[start] = -1;
        int node = start;
        while (!queue.isEmpty()) {§loop
            node = queue.remove();§take
            for (int next : beside.get(node)) {§each
                if (next == from[node]) continue;§back
                from[next] = node;§mark
                queue.add(next);§add
            }
        }
        return node;§last
    }
}`;
const mostJava = `import java.util.*;

class Solution {
    public List<Integer> findMinHeightTrees(int n, int[][] edges) {§root
        int[] links = new int[n];§links
        for (int[] edge : edges) {§edges
            links[edge[0]]++;§count
            links[edge[1]]++;
        }
        int most = Arrays.stream(links).max().getAsInt();§most
        List<Integer> roots = new ArrayList<>();§roots
        for (int i = 0; i < n; i++) {§start
            // Mistake: a node with many neighbors can still be far away from the middle
            if (links[i] == most) roots.add(i);§add
        }
        return roots;§ret
    }
}`;
const listing = kind => javaLines(kind === 'leaves' ? leavesJava : kind === 'most' ? mostJava : pathJava(kind));

// how many links there are from a node to every other one
function farFrom(start, beside) { const far = beside.map(() => -1), wait = [start]; far[start] = 0; for (const a of wait) for (const b of beside[a]) if (far[b] < 0) { far[b] = far[a] + 1; wait.push(b); } return far; }

function trace(kind, { n, links }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), peel = kind === 'leaves', most = kind === 'most', one = kind === 'one';
  const names = Array.from({ length: n }, (_, i) => i), beside = besideOf(n, links), high = names.map(i => Math.max(...farFrom(i, beside))), least = Math.min(...high), want = names.filter(i => high[i] === least);
  const graph = makeGraph(tape, 0, names, links, { wide: most ? n : 0 }), { ids } = graph, row = most ? makeRow(tape, 1, graph, names, names.map(() => 0)) : null, queue = most ? null : makeQueue(tape, 1), lanes = links.map(() => IN), linkOf = (a, b) => links.findIndex(([x, y]) => x === a && y === b || x === b && y === a);
  const board = { sheets: [{ name: 'tree', ...graph.room }, most ? { name: 'links', ...row.sheet } : { name: peel ? 'leaves' : 'queue', cols: 2, start: 1 }] };
  let seen = 0, left = n;
  const step = (lines, say, more) => snap(lines, say, { seen, left, edges: graph.lines((a, b, i) => lanes[i]), ...more }), listed = (all, lane = KEPT) => all.length > 6 ? w(lane, `${all.length} nodes`) : all.map(i => w(lane, i)).join(all.length > 2 ? ', ' : ' and ');
  function finish(answer, lines, lead = '') {
    for (const key of Object.keys(vars)) delete vars[key];
    const right = answer.length === want.length && answer.every(i => want.includes(i)), odd = answer.find(i => !want.includes(i)), lost = want.find(i => !answer.includes(i));
    names.forEach(i => Object.assign(at[ids[i]], { gone: false, lane: answer.includes(i) ? want.includes(i) ? KEPT : BAD : want.includes(i) ? BAD : DONE }));
    if (row) names.forEach(i => { at[row.ids[i]].lane = at[ids[i]].lane; });
    lanes.fill(IN);
    vars[lines[0]] = `[${answer.join(', ')}]`;
    step(lines, right ? lead || `Done. With ${want.map(i => w(KEPT, i)).join(' or ')} as the root, the tree is ${count(least, 'link')} high${want.length < n ? ', and higher with any other' : ''}.` : odd !== undefined ? `Wrong answer: with ${w(BAD, odd)} as the root, the tree is ${count(high[odd], 'link')} high. With ${want.map(i => w(answer.includes(i) ? KEPT : BAD, i)).join(' or ')}, it is only ${least}.` : `Wrong answer: ${w(BAD, lost)} is missing. With it as the root, the tree is ${count(least, 'link')} high as well.`, { bad: !right });
    tape.close(whole);
    if (queue) board.sheets[1].cols = Math.max(2, queue.most);
    return { kind, n, links, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right };
  }

  step(['root'], 'Any node can be the root. Which ones make the tree as low as possible?');

  if (most) {
    const needs = names.map(i => beside[i].length), top = Math.max(...needs), answer = names.filter(i => needs[i] === top), right = answer.length === want.length && answer.every(i => want.includes(i)), odd = answer.find(i => !want.includes(i)), lost = want.find(i => !answer.includes(i));
    let bar = tape.open(KEPT, 1);
    names.forEach(i => { row.set(i, needs[i]); at[row.ids[i]].lane = KEPT; });
    seen = n;
    vars.links = `[${needs.join(', ')}]`;
    step(['count', 'edges', 'links'], 'This version counts how many links every node has.', { on: 1 });
    tape.close(bar);
    bar = tape.open(right ? NOW : BAD, 1);
    row.paint(IN);
    answer.forEach(i => { at[ids[i]].lane = at[row.ids[i]].lane = right || i !== odd ? NOW : BAD; });
    if (!right && odd === undefined) at[ids[lost]].lane = BAD;
    if (!right && odd !== undefined) want.forEach(i => { at[ids[i]].lane = KEPT; });
    vars.most = `most = ${top}`; vars.roots = `[${answer.join(', ')}]`;
    const far = i => count(high[i], 'link');
    step(['add', 'start', 'most'], right ? `${listed(answer, NOW)} ${answer.length === 1 ? 'has' : 'have'} the most links, ${top}, so this version takes ${answer.length === 1 ? 'it' : 'them'} as the root.` : odd !== undefined ? `${w(BAD, odd)} has the most links, ${top}. But its farthest node is ${w(BAD, `${far(odd)} away`)}, and that of ${w(KEPT, want[0])} only ${least}.` : `${listed(answer, NOW)} ${answer.length === 1 ? 'has' : 'have'} the most links, ${top}. But the farthest node of ${w(BAD, lost)} is ${w(BAD, 'no farther away')}, with ${far(lost)}.`, { on: 1, bad: !right });
    tape.close(bar);
    return finish(answer, ['ret'], 'Right by luck: this time, the nodes with the most links are in the middle.');
  }

  if (peel) {
    if (n === 1) return finish([0], ['single']);
    const now = beside.map(all => new Set(all)), show = leaves => { vars.leaves = `[${leaves.join(', ')}]`; vars.left = `left = ${left}`; }, fill = leaves => { while (queue.size) queue.shift(); leaves.forEach(i => { at[ids[i]].lane = KEPT; queue.push(ids[i], i, { lane: KEPT }); }); };
    let leaves = names.filter(i => now[i].size === 1), bar = tape.open(KEPT, 1);
    fill(leaves);
    show(leaves);
    step(['first', 'start', 'leaves', 'left'], `${listed(leaves)} ${leaves.length === 1 ? 'has' : 'have'} just one link, so they are the leaves.${n > 2 ? ' No leaf is a good root.' : ''}`, { ids: [...leaves.map(i => ids[i]), ...queue.ids] });
    tape.close(bar);
    while (left > 2) {
      const next = [], cut = leaves;
      bar = tape.open(NOW, 1);
      left -= leaves.length; seen += leaves.length;
      for (const leaf of leaves) { const [node] = now[leaf]; now[node].delete(leaf); if (now[node].size === 1) next.push(node); }
      cut.forEach(i => { at[ids[i]].gone = true; });
      leaves = next;
      names.forEach(i => { if (!at[ids[i]].gone) at[ids[i]].lane = IN; });
      fill(leaves);
      show(leaves);
      step(['add', 'cut', 'node', 'each', 'less', 'loop'], `The ${cut.length > 6 ? `${cut.length} leaves` : `leaves ${cut.join(' ')}`} are taken away. ${left === 1 ? `Only ${w(KEPT, next[0])} is left.` : `Now ${listed(next)} are leaves, with just one link left.`}`, { ids: [...next.map(i => ids[i]), ...queue.ids] });
      tape.close(bar);
    }
    return finish(leaves, ['ret']);
  }

  const from = names.map(() => -1), show = () => { vars.queue = `[${queue.items.map(({ item }) => item).join(', ')}]`; };
  // one of the two searches, a step for all nodes that are equally far away
  const search = (start, second) => {
    const bar = tape.open(second ? NOW : KEPT, 1), done = new Set, known = new Set([start]);
    let node = start, round = 0;
    graph.paint(IN);
    lanes.fill(IN);
    from[start] = -1;
    at[ids[start]].lane = KEPT;
    queue.push(ids[start], start, { lane: KEPT });
    vars.far = `start = ${start}`;
    show();
    step(['first', 'queue', 'far', 'end'], second ? `Now a second search starts at ${w(KEPT, start)}, which is one end of the longest path.` : `The first search starts at ${w(KEPT, start)}. It could be any other node as well.`, { ids: [ids[start], ...queue.ids] });
    for (; queue.size; round++) {
      const now = queue.items.map(({ item }) => item), next = [];
      names.forEach(i => { at[ids[i]].lane = done.has(i) ? DONE : IN; });
      for (const a of now) { node = queue.shift(); done.add(a); at[ids[a]].lane = NOW; for (const b of beside[a]) if (b !== from[a]) { from[b] = a; next.push(b); known.add(b); lanes[linkOf(a, b)] = KEPT; at[ids[b]].lane = KEPT; queue.push(ids[b], b, { lane: KEPT }); } }
      if (second) { seen = done.size; }
      vars.take = `node = ${node}`;
      show();
      step(next.length ? ['add', 'mark', 'each', 'take', 'loop'] : ['last', 'take', 'loop'], next.length ? `${listed(now, NOW)} ${now.length === 1 ? 'leaves' : 'leave'} the queue. ${count(round + 1, 'link')} away from ${start} ${next.length === 1 ? 'is' : 'are'} ${listed(next)}.` : `${n === 1 ? `${w(NOW, node)} is the only node` : `${now.length > 1 ? `${listed(now, NOW)} are the last ones, and ${w(NOW, node)} leaves the queue last` : `${w(NOW, node)} is the last one`}. It is ${count(round, 'link')} away from ${start}`}.`, { depth: 2, ids: [...now, ...next].map(i => ids[i]) });
    }
    delete vars.take; delete vars.far; delete vars.queue;
    tape.close(bar);
    return node;
  };
  const end = search(search(0, false), true), path = [];
  for (let node = end; node !== -1; node = from[node]) path.push(node);
  const size = path.length, middle = path.slice(Math.floor((size - 1) / 2), Math.floor(size / 2) + 1), answer = one ? [path[Math.floor(size / 2)]] : middle, odd = one && middle.length > 1, bar = tape.open(odd ? BAD : KEPT, 1);
  graph.paint(IN);
  lanes.fill(IN);
  path.forEach((i, k) => { at[ids[i]].lane = KEPT; if (k) lanes[linkOf(path[k - 1], i)] = KEPT; });
  middle.forEach(i => { at[ids[i]].lane = odd && !answer.includes(i) ? BAD : NOW; });
  vars.path = `[${path.join(', ')}]`; vars.size = `size = ${size}`;
  step(['walk', 'path', 'size'], odd ? `The longest path has ${w(KEPT, `${size} nodes`)}, so two are in the middle. But this version ${w(BAD, 'leaves')} ${w(BAD, middle.find(i => i !== answer[0]))} ${w(BAD, 'out')}.` : `The longest path has ${w(KEPT, count(size, 'node'))}, and ${listed(middle, NOW)} ${middle.length === 1 ? 'is' : 'are'} in the middle.`, { ids: path.map(i => ids[i]), bad: odd });
  tape.close(bar);
  return finish(answer, ['ret'], one ? 'Right by luck: the longest path has just one node in the middle.' : '');
}
