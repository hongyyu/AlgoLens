/* Clone Graph, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the graph that LeetCode writes as this list, which has the
   neighbours of node 1, those of node 2 and so on, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { queue: {}, deep: {}, twice: {}, shallow: {} };

const queueJava = kind => `import java.util.*;

class Solution {
    public Node cloneGraph(Node node) {§root
        if (node == null) return null;§none
        Map<Node, Node> copies = new HashMap<>();§copies
        copies.put(node, new Node(node.val));§one
        Queue<Node> queue = new ArrayDeque<>();§queue
        queue.add(node);§first
        while (!queue.isEmpty()) {§loop
            Node old = queue.remove();§take
            for (Node next : old.neighbors) {§each
                if (!copies.containsKey(next)) {§new
                    copies.put(next, new Node(next.val));§make
                    queue.add(next);§add
                }
${kind === 'twice' ? `                // Mistake: this is a second copy, and nobody links that one to its own neighbors
                copies.get(old).neighbors.add(new Node(next.val));§link` : `                copies.get(old).neighbors.add(copies.get(next));§link`}
            }
        }
        return copies.get(node);§ret
    }
}`;
const deepJava = `import java.util.*;

class Solution {
    private final Map<Node, Node> copies = new HashMap<>();§copies

    public Node cloneGraph(Node node) {§root
        if (node == null) return null;§none
        if (copies.containsKey(node)) return copies.get(node);§known
        Node copy = new Node(node.val);§make
        // This comes before the neighbors, because their links lead back here
        copies.put(node, copy);§put
        for (Node next : node.neighbors) {§each
            copy.neighbors.add(cloneGraph(next));§link
        }
        return copy;§ret
    }
}`;
const shallowJava = `import java.util.*;

class Solution {
    public Node cloneGraph(Node node) {§root
        if (node == null) return null;§none
        Node copy = new Node(node.val);§make
        // Mistake: the list is new, but the nodes in it are still the old ones
        copy.neighbors = new ArrayList<>(node.neighbors);§link
        return copy;§ret
    }
}`;
const listing = kind => javaLines(kind === 'deep' ? deepJava : kind === 'shallow' ? shallowJava : queueJava(kind));

// a graph as seen from one of its nodes: [value, whether it is one of the old nodes, the places of its neighbours in this list] for each
function seenFrom(first, olds) {
  const nodes = [first];
  for (const node of nodes) for (const next of node.neighbors) if (!nodes.includes(next)) nodes.push(next);
  return nodes.map(node => [node.val, olds.includes(node) ? 1 : 0, node.neighbors.map(next => nodes.indexOf(next))]);
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), deep = kind === 'deep', twice = kind === 'twice', shallow = kind === 'shallow', n = list.length;
  const olds = list.map((_, i) => ({ val: i + 1, neighbors: [] })), pairs = list.flatMap((row, i) => row.filter(v => v > i + 1).map(v => [i, v - 1]));
  list.forEach((row, i) => row.forEach(v => olds[i].neighbors.push(olds[v - 1])));
  const names = olds.map(({ val }) => val), graph = makeGraph(tape, 0, names, pairs), queue = deep || shallow ? null : makeQueue(tape, 2), copies = new Map, all = [], pileOf = new Map, links = [];
  const board = { sheets: [{ name: 'node', ...graph.room }, { name: 'copy', ...graph.room, beside: true, start: 1 }, ...queue ? [{ name: 'queue', cols: 2, start: 1 }] : []] }, idOf = node => olds.includes(node) ? graph.ids[node.val - 1] : node.id;
  const step = (lines, say, more) => snap(lines, say, { made: all.length, links: links.length, edges: [...graph.lines(), ...links.map(([a, b, lane]) => [idOf(a), idOf(b), lane, true])], ...more });
  // a new node, which comes out of the old one and gets the same place on the sheet beside it. A second one lands on top of the first
  const make = (old, lane) => {
    const from = graph.ids[old.val - 1], level = pileOf.get(old) || 0, copy = { val: old.val, neighbors: [], id: tape.copy(from) }, { col, row } = at[from];
    pileOf.set(old, level + 1);
    Object.assign(at[copy.id], { sheet: 1, col, row, level, lane, gone: false });
    all.push(copy);
    return copy;
  };
  const link = (a, b, lane = KEPT) => { a.neighbors.push(b); links.push([a, b, lane]); }, quiet = () => { links.forEach(one => { one[2] = one[2] === BAD ? BAD : IN; }); };
  const show = () => { if (queue) vars.queue = `[${queue.items.map(({ item }) => item.val).join(', ')}]`; if (!shallow) vars.copies = `{${[...copies.keys()].map(({ val }) => `${val}=${val}'`).join(', ')}}`; }, word = (nodes, lane = KEPT) => nodes.map(({ val }) => w(lane, val)).join(nodes.length > 2 ? ', ' : ' and ');
  function finish(copy) {
    for (const key of Object.keys(vars)) delete vars[key];
    const answer = seenFrom(copy, olds), right = JSON.stringify(answer) === JSON.stringify(seenFrom(olds[0], []));
    graph.paint(DONE);
    all.forEach(node => { at[node.id].lane = right || copies.get(olds[node.val - 1]) === node && !shallow ? KEPT : BAD; });
    quiet();
    step(['ret'], right ? twice || shallow ? 'Right by luck: a single node has no neighbors that could go wrong.' : `Done. The copy has ${count(n, 'new node')}${links.length ? ` and ${count(pairs.length, 'link')}` : ''}, and nothing leads back to the old graph.`
      : twice ? `Wrong answer: ${w(BAD, 'the second copies')} have no neighbors, so this is not the same graph.` : `Wrong answer: the links of the copy still ${w(BAD, 'lead to the old nodes')}.`, { bad: !right, on: 1 });
    tape.close(whole);
    if (queue) board.sheets[2].cols = Math.max(2, queue.most);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, nodes: n, made: all.length };
  }

  step(['root'], 'Every node and every link gets a copy. No link of the copy may lead back to the old graph.');

  if (shallow) {
    const bar = tape.open(NOW, 1), [first] = olds, copy = make(first, NOW), bad = first.neighbors.length > 0;
    at[graph.ids[0]].lane = NOW;
    step(['make'], `Node ${w(NOW, 1)} gets a copy.`, { on: 1, ids: [graph.ids[0], copy.id] });
    if (bad) {
      bar.lane = BAD;
      first.neighbors.forEach(next => { link(copy, next, BAD); at[idOf(next)].lane = BAD; });
      step(['link'], `The copy gets the list of neighbors, but ${first.neighbors.length === 1 ? 'that' : 'those'} ${w(BAD, first.neighbors.length === 1 ? 'is still the old node' : 'are still the old nodes')}: ${word(first.neighbors, BAD)}.`, { depth: 2, on: 1, bad: true, ids: [copy.id, ...first.neighbors.map(idOf)] });
    } else step(['link'], 'The copy gets the list of neighbors, which is empty here.', { depth: 2, on: 1, ids: [copy.id] });
    tape.close(bar);
    return finish(copy);
  }

  if (deep) {
    const path = [];
    const clone = (node, from) => {
      const id = graph.ids[node.val - 1], bar = tape.open(NOW, path.length + 1), depth = path.length + 1, copy = make(node, NOW);
      path.forEach(up => { at[graph.ids[up.val - 1]].lane = at[copies.get(up).id].lane = KEPT; });
      copies.set(node, copy);
      path.push(node);
      at[id].lane = NOW;
      quiet();
      vars.root = `node = ${node.val}`;
      show();
      step(['put', 'make', 'root', ...from ? ['link', 'each'] : []], from ? `Node ${w(NOW, node.val)} has no copy yet, so it gets one before ${w(KEPT, from.val)} can link to it.` : `Node ${w(NOW, node.val)} gets a copy. Then it is the turn of its neighbors, one after the other.`, { depth, on: 1, ids: [id, copy.id] });
      for (const next of node.neighbors) {
        const had = copies.has(next);
        if (!had) clone(next, node);
        quiet();
        path.forEach(up => { at[graph.ids[up.val - 1]].lane = at[copies.get(up).id].lane = up === node ? NOW : KEPT; });
        link(copy, copies.get(next));
        vars.root = `node = ${node.val}`;
        step(['link', 'each', 'root', ...had ? ['known'] : []], `${had ? `${next.val} has a copy already, so the copy of ${w(NOW, node.val)} only gets a link to it.` : `The copy of ${next.val} is done, and the copy of ${w(NOW, node.val)} gets a link to it.`}`, { depth, on: 1, ids: [copy.id, copies.get(next).id] });
      }
      path.pop();
      at[id].lane = at[copy.id].lane = DONE;
      tape.close(bar);
    };
    clone(olds[0], null);
    return finish(copies.get(olds[0]));
  }

  let bar = tape.open(KEPT, 1), told = false;
  const add = node => { copies.set(node, make(node, KEPT)); const id = graph.ids[node.val - 1]; at[id].lane = KEPT; return [id, copies.get(node).id, queue.push(id, node, { lane: KEPT })]; }, ids = add(olds[0]);
  show();
  step(['first', 'one', 'queue', 'copies'], `Node ${w(KEPT, 1)} gets a copy and joins the queue.`, { on: 1, ids });
  tape.close(bar);
  while (queue.size) {
    const node = queue.shift(), copy = copies.get(node), id = graph.ids[node.val - 1], fresh = node.neighbors.filter(next => !copies.has(next)), joined = fresh.flatMap(add);
    bar = tape.open(KEPT, 1);
    quiet();
    at[id].lane = at[copy.id].lane = NOW;
    const second = twice ? node.neighbors.map(next => make(next, BAD)) : [], odd = twice && !told && second.length > 0;
    node.neighbors.forEach((next, i) => link(copy, twice ? second[i] : copies.get(next), twice ? BAD : KEPT));
    if (odd) { told = true; bar.lane = BAD; }
    vars.take = `old = ${node.val}`;
    show();
    step([...node.neighbors.length ? ['link'] : [], ...fresh.length ? ['add', 'make', 'new'] : [], 'each', 'take', 'loop'], !node.neighbors.length ? `${w(NOW, node.val)} leaves the queue. It has no neighbors.`
      : odd ? `The copy of ${w(NOW, node.val)} gets links to ${w(BAD, second.length === 1 ? 'a second copy' : 'second copies')} of ${word(node.neighbors, BAD)}, and not to ${second.length === 1 ? 'the one' : 'those'} in the map.`
      : `${w(NOW, node.val)} leaves the queue. ${fresh.length ? `${word(fresh)} ${fresh.length === 1 ? 'gets a copy and joins' : 'get copies and join'} it.` : 'All its neighbors have copies.'} ${twice ? 'Its copy is linked to second ones again.' : `The copy of ${w(NOW, node.val)} gets its ${count(node.neighbors.length, 'link')}.`}`, { on: 1, ids: [id, copy.id, ...joined, ...second.map(({ id }) => id)], bad: odd });
    at[id].lane = at[copy.id].lane = DONE;
    tape.close(bar);
  }
  return finish(copies.get(olds[0]));
}
