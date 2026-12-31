/* LRU Cache, with no drawing in this file. trace(kind, { cap, list }) runs the real algorithm on a list of calls, with cap as the capacity,
   and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { list: {}, linked: {}, read: {}, stay: {} };

const listJava = kind => `import java.util.*;

class LRUCache {
    private static class Node {
        int key, value;
        Node prev, next;
    }

    private final int capacity;
    private final Map<Integer, Node> map = new HashMap<>();§map
    // The newest node comes right after head, and the oldest right before tail
    private final Node head = new Node(), tail = new Node();§ends

    public LRUCache(int capacity) {§make
        this.capacity = capacity;
        head.next = tail;
        tail.prev = head;
    }

    public int get(int key) {§get
        Node node = map.get(key);§find
        if (node == null) return -1;§miss
${kind === 'read' ? '        // Mistake: the node stays where it is, as if nobody had used it' : '        remove(node);§out\n        addFirst(node);§front'}
        return node.value;§hit
    }

    public void put(int key, int value) {§put
        Node node = map.get(key);§known
        if (node != null) {
            remove(node);§old
        } else {
            if (map.size() >= capacity) {§full
${kind === 'stay' ? '                // Mistake: the oldest node leaves the list, but the map still has it' : '                map.remove(tail.prev.key);§forget'}
                remove(tail.prev);§evict
            }
            node = new Node();§fresh
            node.key = key;
            map.put(key, node);§store
        }
        node.value = value;§write
        addFirst(node);§add
    }

    private void remove(Node node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    private void addFirst(Node node) {
        node.prev = head;
        node.next = head.next;
        head.next.prev = node;
        head.next = node;
    }
}`;
const linkedJava = `import java.util.*;

class LRUCache extends LinkedHashMap<Integer, Integer> {§map
    private final int capacity;

    public LRUCache(int capacity) {§make
        // true: an entry that is used goes to the end, so the oldest one is first
        super(capacity, 0.75f, true);§order
        this.capacity = capacity;
    }

    public int get(int key) {§get
        return getOrDefault(key, -1);§hit
    }

    public void put(int key, int value) {§put
        super.put(key, value);§write
    }

    // LinkedHashMap asks this whenever a new key has come in
    @Override
    protected boolean removeEldestEntry(Map.Entry<Integer, Integer> oldest) {§ask
        return size() > capacity;§evict
    }
}`;
const listing = kind => javaLines(kind === 'linked' ? linkedJava : listJava(kind));

/* ---- what each version costs ---- */
const COSTS = {
  list: {
    time: { calls: { 'get, put': { worst: '1' } }, why: 'The map finds a node in about one step. A few links are enough to move it to the front, or to take out the oldest one.' },
    space: { worst: 'k', why: 'There is an entry in the map and a node in the list for each of the k keys that the cache has room for.' }
  },
  linked: {
    time: { calls: { 'get, put': { worst: '1' } }, why: 'A LinkedHashMap does the same inside. It is a map whose entries are linked as well.' },
    space: { worst: 'k', why: 'There is an entry for each of the k keys that the cache has room for, and one more for a moment.' }
  },
  read: {
    time: { calls: { 'get, put': { worst: '1' } }, why: 'The same as Map and linked list. get saves the few steps that would move the node.' },
    space: { worst: 'k', why: 'There is an entry in the map and a node in the list for each of the k keys that the cache has room for.' }
  },
  stay: {
    time: { calls: { 'get, put': { worst: '1' } }, why: 'The same as Map and linked list. Only one step in put is missing.' },
    space: { worst: 'n', why: 'The list keeps to its k nodes, but the map never forgets a key. So it grows with all n keys that ever came.' }
  },
  note: 'Without the list, it would take O(k) to find the key that was not used for the longest time. Without the map, it would take that long to find any key.'
};

// a cache that does it right. In a Map of JavaScript the key that was put in last is the last one
function makeTruth(cap) {
  const all = new Map, use = (key, value) => { all.delete(key); all.set(key, value); };
  return { all, get oldest() { return all.keys().next().value; }, get: key => { if (!all.has(key)) return -1; use(key, all.get(key)); return all.get(key); }, put(key, value) { if (!all.has(key) && all.size === cap) all.delete(this.oldest); use(key, value); } };
}
const answersOf = (cap, list) => { const truth = makeTruth(cap); return list.map(([name, key, value]) => name === 'get' ? truth.get(key) : truth.put(key, value)); };

function trace(kind, { cap, list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, own = kind !== 'linked', read = kind === 'read', stay = kind === 'stay', keys = new Set(list.flatMap(([name, key]) => name === 'put' ? key : [])).size;
  const wants = answersOf(cap, list), truth = makeTruth(cap), series = makeSeries(tape, 1, list, wants, 8), ROOM = Math.max(stay ? keys + 1 : Math.min(cap, keys) + (own ? 0 : 1), 3), KEY = own ? 1.45 : 0, VALUE = KEY + 1;
  const board = { sheets: [{ name: own ? undefined : 'cache', cols: ROOM + 1, rows: VALUE + 1, pitch: 1.1, print: [...own ? [[0, 'map', 0]] : [], [0, 'key', KEY], [0, 'value', VALUE]] }, series.sheet(Math.max(series.count, 4))] }, all = tape.open(IN, 0);
  const map = makeMap(tape, 0), node = new Map;       // map has the blocks of the keys, and node says which node each of them leads to
  // the real list, with a head and a tail that are not shown
  const head = {}, tail = { prev: head };
  head.next = tail;
  const unlink = node => { node.prev.next = node.next; node.next.prev = node.prev; }, link = (node, before) => { node.prev = before; node.next = before.next; before.next.prev = node; before.next = node; };
  const walk = () => { const nodes = []; for (let n = head.next; n !== tail; n = n.next) nodes.push(n); return nodes; }, use = n => link(n, own ? head : tail.prev);          // own list: the newest first. LinkedHashMap: the newest last
  const lost = () => [...node.values()].filter(n => !walk().includes(n));                                                                     // the map has them, but the list does not
  const newest = () => own ? head.next : tail.prev, oldest = () => own ? tail.prev : head.next;
  const put = (n, k) => n.ids.forEach((id, row) => Object.assign(at[id], { sheet: 0, col: k + 1, row: row ? VALUE : KEY, level: 0 }));
  const seat = () => { const on = walk(), off = lost(); on.forEach(put); off.forEach((n, j) => put(n, ROOM - off.length + j)); };
  const plain = () => { [...map.all, ...[...node.values()].flatMap(n => n.ids)].forEach(id => { at[id].lane = IN; }); lost().forEach(n => n.ids.forEach(id => { at[id].lane = BAD; })); };
  const mark = (n, lane) => { [...own ? map.ids(n.key) : [], ...n.ids].forEach(id => { at[id].lane = lane; }); return [...own ? map.ids(n.key) : [], ...n.ids]; };
  const note = () => { vars.map = own ? `[${map.keys().join(', ')}]` : `{${walk().map(n => `${n.key}=${n.value}`).join(', ')}}`; if (own) vars.ends = walk().map(n => n.key).join(' ⇄ ') || 'empty'; };
  const step = (lines, say, more) => {
    const on = walk(), ends = on.length ? [{ name: 'newest', id: newest().ids[1], side: 'down', lane: KEPT }, ...on.length > 1 ? [{ name: 'oldest', id: (own ? on.at(-1) : on[0]).ids[1], side: 'down', lane: IN }] : []] : [];
    snap(lines, say, { ...series.now, size: on.length, tags: ends, edges: [...own ? map.keys().map(key => [map.ids(key)[0], node.get(key).ids[0]]) : [], ...on.slice(1).map((n, k) => [on[k].ids[0], n.ids[0]])], ...more });
  };
  // a new entry: its key and its value, and its key in the map
  function enter(key, value) {
    const n = { key, value, ids: [tape.add(key, { sheet: 0, col: 1, row: KEY }), tape.add(value, { sheet: 0, col: 1, row: VALUE })] };
    if (own) map.put(key);
    node.set(key, n);
    return n;
  }
  const drop = n => { node.delete(n.key); if (own) map.remove(n.key); n.ids.forEach(id => { at[id].gone = true; }); };

  step(own ? ['map', 'ends', 'make'] : ['map', 'order', 'make'], own ? 'A map finds the node of a key at once. The list keeps the nodes in the order they were used.' : 'A LinkedHashMap is a map that also keeps an order. With true, it is the order of use.');
  note();

  for (const call of list) {
    const [name, key, value] = call;
    series.begin(name === 'put' ? NOW : KEPT, callText(call));
    plain();
    vars[name] = name === 'put' ? `key = ${key}, value = ${value}` : `key = ${key}`;
    const n = node.get(key), gone = n && !walk().includes(n);                       // gone: it left the list, but the map still has it
    if (name === 'get') {
      const want = truth.get(key);
      if (!n) {
        const { id, right } = series.give(-1);
        step(own ? ['miss', 'find', 'get'] : ['hit', 'get'], right ? `Key ${key} is not in the ${own ? 'map' : 'cache'}, so get returns ${w(KEPT, -1)}.` : `Key ${key} is gone, so get returns ${w(BAD, -1)}. But it was used lately and ${w(BAD, 'should still be there')}.`, { on: 1, ids: [id], bad: !right });
      } else if (!own) {
        const moves = n !== newest();
        unlink(n); use(n); seat();
        const blocks = mark(n, KEPT), { id } = series.give(n.value, n.ids[1]);
        note();
        step(['hit', 'get'], moves ? `Key ${w(KEPT, key)} is there, and now it goes to the end. get returns ${w(KEPT, n.value)}.` : `Key ${w(KEPT, key)} is there, and it is the newest one already. get returns ${w(KEPT, n.value)}.`, { ids: [...blocks, id] });
      } else {
        const blocks = mark(n, gone ? BAD : NOW), moves = n !== newest();
        step(['find', 'get'], gone ? `The map still leads to key ${w(BAD, key)}, although it ${w(BAD, 'left the list before')}.` : `The map leads straight to the node of key ${w(NOW, key)}.`, { ids: blocks, bad: gone });
        if (!read) { unlink(n); use(n); seat(); plain(); }
        const { id, right } = series.give(n.value, n.ids[1]);
        mark(n, right ? KEPT : BAD);
        const bad = read && moves || !right;
        note();
        step(read ? ['hit'] : ['front', 'out', 'hit'], !right ? want < 0 ? `So get returns ${w(BAD, n.value)}${gone ? ', and the node comes back' : ''}. But key ${key} ${w(BAD, 'should be gone')}.` : `get returns ${w(BAD, n.value)}, but it should be ${want}.`
          : read && moves ? `get returns ${w(KEPT, n.value)}. But the node ${w(BAD, 'stays where it is')}, as if nobody had used it.` : moves ? `It was just used, so it goes to the front. get returns ${w(KEPT, n.value)}.` : `It is the newest one already. get returns ${w(KEPT, n.value)}.`, { ids: [...blocks, id], bad });
      }
    } else {
      const victim = !own || n || map.size < cap ? undefined : tail.prev, due = truth.all.has(key) ? undefined : truth.all.size === cap ? truth.oldest : undefined;       // due: the key that should go
      if (n) {
        n.value = value; at[n.ids[1]].text = value;
        const moves = n !== newest();
        unlink(n); use(n); seat(); plain();
        const blocks = mark(n, gone ? BAD : NOW);
        truth.put(key, value);
        note();
        step(own ? ['write', 'add', 'old', 'known', 'put'] : ['write', 'put'], gone ? `The map still has key ${w(BAD, key)}, so its old node ${w(BAD, 'comes back')}, with the value ${value}. Nothing has to go.`
          : `Key ${w(NOW, key)} is there, so its value becomes ${w(NOW, value)}. ${moves ? `And it goes to the ${own ? 'front' : 'end'}.` : 'It is the newest one already.'}`, { ids: blocks, bad: gone });
      } else {
        if (victim) {
          // wrong: another key was not used for longer, and is still here
          const wrong = victim.key !== due && truth.all.has(victim.key) && walk().includes(node.get(due)), before = !walk().includes(victim), blocks = mark(victim, stay || wrong ? BAD : KEPT);
          const old = victim.key;
          if (stay) {
            unlink(victim); seat(); plain(); mark(victim, BAD);
            note();
            step(['evict', 'full', 'known', 'put'], before ? `The cache is full. But tail leads to key ${w(BAD, old)}, which ${w(BAD, 'left the list before')}. So nothing goes.` : `The cache is full, so the oldest node, ${w(BAD, old)}, leaves the list. But ${w(BAD, 'the map still has it')}.`, { ids: blocks, bad: true });
          } else {
            step(['evict', 'forget', 'full', 'known', 'put'], wrong ? `The cache is full, so the last node, ${w(BAD, old)}, goes. But ${w(BAD, `${due} is older`)}, as ${old} was read after it.` : `The cache is full, so the oldest node, ${w(KEPT, old)}, has to go.`, { ids: blocks, bad: wrong });
            unlink(victim); drop(victim);
          }
        }
        const fresh = enter(key, value);
        use(fresh); seat(); plain();
        const blocks = mark(fresh, NOW);
        truth.put(key, value);
        note();
        step(own ? ['add', 'write', 'store', 'fresh', ...victim ? [] : ['known', 'put']] : ['write', 'put'], victim ? `Now key ${w(NOW, key)} goes into the map, and to the front of the list.` : own ? `Key ${w(NOW, key)} is new, so it goes into the map, and to the front of the list.` : `Key ${w(NOW, key)} is new, so it goes to the end.`, { ids: blocks });
        if (!own && node.size > cap) {
          const first = oldest(), blocks = mark(first, KEPT);
          step(['evict', 'ask'], `Now there are ${node.size} entries, one too many. ${w(KEPT, first.key)} is the oldest one, so it goes.`, { ids: blocks });
          unlink(first); drop(first); seat();
          note();
        }
      }
    }
    delete vars[name];
    series.end();
  }

  plain();
  const wrong = series.wrong();
  step(['map'], wrong ? `${count(wrong, 'answer is', 'answers are')} ${w(BAD, 'wrong')}, because ${read ? 'reading a key did not make it newer' : 'the map still had keys that should be gone'}.`
    : read ? 'Right by luck: no key was missed that had been read.' : stay ? 'Right by luck: nobody asked for a key that should be gone.' : !series.count ? 'Done. Nobody has asked for a key yet.' : own ? 'Done. Every call only had to change a few links, however large the cache is.' : 'Done. LinkedHashMap keeps the same map and the same list inside.', { on: 1, bad: wrong > 0 });
  tape.close(all);
  return { kind, cap, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: series.got, right: !wrong };
}
