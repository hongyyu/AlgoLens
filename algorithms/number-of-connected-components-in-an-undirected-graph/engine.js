/* Number of Connected Components in an Undirected Graph, with no drawing in this file. trace(kind, { n, links }) runs the real algorithm on n nodes and
   the links between them, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { queue: {}, union: {}, one: {}, minus: {} };

const queueJava = kind => `import java.util.*;

class Solution {
    public int countComponents(int n, int[][] edges) {§root
        List<List<Integer>> beside = new ArrayList<>();§beside
        for (int i = 0; i < n; i++) beside.add(new ArrayList<>());
        for (int[] edge : edges) {§edges
${kind === 'one' ? `            // Mistake: the way back is missing, but a link goes both ways
            beside.get(edge[0]).add(edge[1]);§there` : `            beside.get(edge[0]).add(edge[1]);§there
            beside.get(edge[1]).add(edge[0]);§back`}
        }
        boolean[] seen = new boolean[n];§seen
        int count = 0;§count
        for (int start = 0; start < n; start++) {§start
            if (seen[start]) continue;§skip
            count++;§new
            Queue<Integer> queue = new ArrayDeque<>();§queue
            queue.add(start);§first
            seen[start] = true;§mark
            while (!queue.isEmpty()) {§loop
                int node = queue.remove();§take
                for (int next : beside.get(node)) {§each
                    if (seen[next]) continue;§known
                    seen[next] = true;§mark2
                    queue.add(next);§add
                }
            }
        }
        return count;§ret
    }
}`;
const unionJava = `class Solution {
    public int countComponents(int n, int[][] edges) {§root
        int[] parent = new int[n];§parent
        for (int i = 0; i < n; i++) parent[i] = i;§own
        int count = n;§count
        for (int[] edge : edges) {§edges
            int a = find(parent, edge[0]), b = find(parent, edge[1]);§find
            if (a == b) continue;§same
            parent[a] = b;§join
            count--;§less
        }
        return count;§ret
    }

    // Goes from parent to parent, up to the node that stands for the whole component
    private int find(int[] parent, int node) {
        while (parent[node] != node) node = parent[node];§up
        return node;
    }
}`;
const minusJava = `class Solution {
    public int countComponents(int n, int[][] edges) {§root
        int count = n;§count
        for (int[] edge : edges) {§edges
            // Mistake: this link can be between two nodes that hang together already
            count--;§less
        }
        return count;§ret
    }
}`;
const listing = kind => javaLines(kind === 'union' ? unionJava : kind === 'minus' ? minusJava : queueJava(kind));

// the smallest node of its component for every node, when only these links are there
function smallest(n, links) {
  const least = Array.from({ length: n }, (_, i) => i);
  for (let k = 0; k < n; k++) for (const [a, b] of links) least[a] = least[b] = Math.min(least[a], least[b]);
  return least;
}

function trace(kind, { n, links }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), union = kind === 'union', minus = kind === 'minus', one = kind === 'one', least = smallest(n, links), want = new Set(least).size;
  const names = Array.from({ length: n }, (_, i) => i), graph = makeGraph(tape, 0, names, links, { wide: union ? n : 0 }), { ids } = graph, queue = union || minus ? null : makeQueue(tape, 1);
  const parent = names.map(i => i), cells = union ? names.map(i => tape.copy(ids[i])) : [];
  cells.forEach((id, i) => Object.assign(at[id], { sheet: 1, col: i + (graph.room.cols - n) / 2, row: 0 }));
  const board = { sheets: [{ name: 'graph', ...graph.room }, ...union ? [{ name: 'parent', cols: graph.room.cols, start: 0, print: names.map(i => [i + (graph.room.cols - n) / 2, i]) }] : queue ? [{ name: 'queue', cols: 2, start: 1 }] : []] };
  let found = union || minus ? n : 0, seen = 0, colours = links.map(() => IN);
  const step = (lines, say, more) => snap(lines, say, { seen, found, edges: graph.lines((a, b, i) => colours[i]).map(line => one ? [line[0], line[1], line[2] ?? IN, true] : line), ...more });
  function finish(why) {
    for (const key of Object.keys(vars)) delete vars[key];
    const right = found === want;
    vars.ret = `${found}`;
    graph.paint(KEPT);
    colours = links.map(() => KEPT);
    step(['ret'], right ? `${why}There ${want === 1 ? 'is' : 'are'} ${count(want, 'connected component')}.` : `Wrong answer: ${w(BAD, count(found, 'component'))}. But there ${want === 1 ? 'is' : 'are'} ${want}.`, { bad: !right });
    tape.close(whole);
    if (queue) board.sheets[1].cols = Math.max(2, queue.most);
    return { kind, n, links, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: found, right };
  }

  step(union ? ['own', 'parent', 'count', 'root'] : ['root'], union || minus ? `${n > 1 ? `At first, all ${n} nodes are components of their own.` : 'The only node is a component of its own.'} A link can join two components.` : 'All nodes that can be reached from each other are one component. A link goes both ways.');

  if (union || minus) {
    const joined = [];
    let told = false;
    links.forEach(([a, b], i) => {
      const bar = tape.open(KEPT, 1), find = node => { const path = [node]; while (parent[path.at(-1)] !== path.at(-1)) path.push(parent[path.at(-1)]); return path; }, [up, vp] = [find(a), find(b)], [ra, rb] = [up.at(-1), vp.at(-1)], same = ra === rb, odd = minus && same && !told;
      graph.paint(IN);
      joined.forEach(k => { colours[k] = KEPT; });
      colours[i] = same ? minus ? BAD : NOW : NOW;
      [a, b].forEach(k => { at[ids[k]].lane = odd ? BAD : NOW; });
      cells.forEach(id => { at[id].lane = IN; });
      if (union) [...up, ...vp].forEach(k => { at[cells[k]].lane = KEPT; });
      if (!same) { parent[ra] = rb; if (union) Object.assign(at[cells[ra]], { text: rb, lane: NOW }); }
      if (!same || minus) found--;
      seen++;
      if (odd) { told = true; bar.lane = BAD; }
      vars.edges = `edge = [${a}, ${b}]`; vars.count = `count = ${found}`;
      if (union) { vars.find = `a = ${ra}, b = ${rb}`; vars.parent = `[${parent.join(', ')}]`; }
      step(union ? [same ? 'same' : 'join', ...same ? [] : ['less'], 'find', ...up.length + vp.length > 2 ? ['up'] : [], 'edges'] : ['less', 'edges'],
        odd ? `${w(BAD, a)} and ${w(BAD, b)} ${w(BAD, 'hang together already')}. This link joins nothing, but it is counted as well.`
        : union ? same ? `${w(NOW, a)} and ${w(NOW, b)} both belong to ${w(KEPT, ra)}, so this link joins nothing.` : `${w(NOW, a)} belongs to ${ra}, and ${w(NOW, b)} to ${rb}. Now ${w(KEPT, rb)} is the parent of ${ra}, so there is one component less.`
        : same ? `${w(NOW, a)} and ${w(NOW, b)} hang together already, but this version counts one less again.` : `The link between ${w(NOW, a)} and ${w(NOW, b)} joins two components, so there is one less.`,
        { on: union ? 1 : 0, ids: union ? [ids[a], ids[b], ...cells] : null, bad: odd });
      joined.push(i);
      if (same) colours[i] = minus ? BAD : DONE;
      tape.close(bar);
    });
    graph.paint(KEPT);
    if (!links.length) { const bar = tape.open(KEPT, 1); step(['edges'], 'There are no links, so nothing is joined.'); tape.close(bar); }
    return finish(minus ? 'Right by luck: every link did join two components. ' : 'Done. ');
  }

  const beside = besideOf(n, links, one), known = new Set, done = new Set, paint = () => { ids.forEach((id, i) => { at[id].lane = done.has(i) ? DONE : known.has(i) ? KEPT : IN; }); };
  let told = false;
  const add = (node, lane = KEPT) => { known.add(node); at[ids[node]].lane = lane; return queue.push(ids[node], node, { lane }); }, show = () => { vars.count = `count = ${found}`; vars.queue = `[${queue.items.map(({ item }) => item).join(', ')}]`; };
  for (let start = 0; start < n; start++) {
    if (known.has(start)) continue;
    const again = one && !told && [...known].some(k => least[k] === least[start]), bar = tape.open(again ? BAD : KEPT, 1);
    told ||= again;
    found++;
    paint();
    add(start, again ? BAD : NOW);
    vars.start = `start = ${start}`;
    show();
    step(['new', 'first', 'mark', 'queue', 'start'], again ? `${w(BAD, start)} counts as a new component. But it ${w(BAD, 'hangs together')} with ${[...known].find(k => k !== start && least[k] === least[start])}, which was seen already.` : `Nobody has been at ${w(NOW, start)}, so this is component number ${found}.`, { ids: [ids[start], ...queue.ids], bad: again });
    while (queue.size) {
      const node = queue.shift(), next = beside[node].filter(k => !known.has(k));
      done.add(node);
      seen++;
      paint();
      at[ids[node]].lane = NOW;
      const joined = next.map(k => add(k));
      links.forEach(([a, b], i) => { if (a === node && next.includes(b) || !one && b === node && next.includes(a)) colours[i] = KEPT; });
      vars.take = `node = ${node}`;
      show();
      step([...next.length ? ['add', 'mark2'] : ['known'], 'each', 'take', 'loop'], `${w(NOW, node)} leaves the queue. ${next.length ? `${next.map(k => w(KEPT, k)).join(next.length > 2 ? ', ' : ' and ')} ${next.length === 1 ? 'is' : 'are'} linked to it and ${next.length === 1 ? 'joins' : 'join'}.` : beside[node].length ? 'All its neighbors were seen already.' : one && links.some(([, b]) => b === node) ? 'This version knows no neighbor of it.' : 'It has no neighbors.'}`, { depth: 2, ids: [ids[node], ...next.map(k => ids[k]), ...joined] });
    }
    delete vars.take;
    tape.close(bar);
  }
  return finish(one ? 'Right by luck: no way back was needed. ' : 'Done. ');
}
