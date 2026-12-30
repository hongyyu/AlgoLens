/* The algorithms themselves, with no drawing in this file.
   trace(kind, values, seed) runs the real algorithm on real nodes and records a snapshot after
   every step: where each node sits, where each next pointer points, the code line, and the words.
   listing(kind) is the Java shown beside it. */
const KINDS = { quick: { random: true, three: true }, first: { random: false, three: true }, twoway: { random: true, three: false }, merge: {}, bottom: {} };

/* ---- the Java shown beside the scene; §name marks a line the steps can point at ---- */
const quickJava = ({ random, three }) => `${random ? `import java.util.Random;

` : ''}class Solution {
${random ? `    private final Random random = new Random();

` : ''}    public ListNode sortList(ListNode head) {
        return quickSort(head)[0];§root
    }

    // Sorts the list and returns {newHead, newTail}
    private ListNode[] quickSort(ListNode head) {
        if (head == null || head.next == null) {§base
            return new ListNode[] { head, head };§baseRet
        }

${random ? `        // 1. Pick a random pivot value
        int length = 0;§count
        for (ListNode node = head; node != null; node = node.next) {§countLoop
            length++;§countInc
        }

        ListNode pivotNode = head;§first
        for (int i = random.nextInt(length); i > 0; i--) {§walk
            pivotNode = pivotNode.next;§walkNext
        }
` : `        // 1. Use the first node as the pivot
        ListNode pivotNode = head;§first
`}        int pivot = pivotNode.val;§pivot

        // 2. Split into three lists: ${three ? '< pivot, == pivot, > pivot' : '< pivot, the pivot node, >= pivot'}
        ListNode lessDummy = new ListNode(0);§d1
        ListNode equalDummy = new ListNode(0);§d2
        ListNode greaterDummy = new ListNode(0);§d3
        ListNode less = lessDummy, equal = equalDummy, greater = greaterDummy;§d4

        while (head != null) {§loop
${three ? `            if (head.val < pivot) {§lt
                less.next = head;§ltA
                less = head;§ltB
            } else if (head.val > pivot) {§gt
                greater.next = head;§gtA
                greater = head;§gtB
            } else {§eq
                equal.next = head;§eqA
                equal = head;§eqB
            }` : `            if (head == pivotNode) {§eq
                equal.next = head;§eqA
                equal = head;§eqB
            } else if (head.val < pivot) {§lt
                less.next = head;§ltA
                less = head;§ltB
            } else {§gt
                greater.next = head;§gtA
                greater = head;§gtB
            }`}
            head = head.next;§adv
        }

        less.next = null;§c1
        equal.next = null;§c2
        greater.next = null;§c3

        // 3. Recurse only on the ${three ? '< and > parts' : 'two outer parts'}
        ListNode[] left = quickSort(lessDummy.next);§left
        ListNode[] right = quickSort(greaterDummy.next);§right

        // 4. Concatenate: less -> equal -> greater
        ListNode newHead = equalDummy.next;§nh
        ListNode newTail = equal;§nt

        if (left[0] != null) {§jl
            left[1].next = newHead;§jlA
            newHead = left[0];§jlB
        }

        if (right[0] != null) {§jr
            newTail.next = right[0];§jrA
            newTail = right[1];§jrB
        }

        return new ListNode[] { newHead, newTail };§ret
    }
}`;

const mergeJava = `class Solution {
    public ListNode sortList(ListNode head) {§root
        if (head == null || head.next == null) {§base
            return head;§baseRet
        }

        // 1. Find the middle and cut the list in two
        ListNode slow = head, fast = head.next;§init
        while (fast != null && fast.next != null) {§walk
            slow = slow.next;§walkS
            fast = fast.next.next;§walkF
        }
        ListNode second = slow.next;§cutA
        slow.next = null;§cutB

        // 2. Sort each half
        ListNode left = sortList(head);§left
        ListNode right = sortList(second);§right

        // 3. Merge the two sorted halves
        return merge(left, right);§call
    }

    private ListNode merge(ListNode a, ListNode b) {§merge
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;§tail

        while (a != null && b != null) {§loop
            if (a.val <= b.val) {§le
                tail.next = a;§aA
                a = a.next;§aB
            } else {§gt
                tail.next = b;§bA
                b = b.next;§bB
            }
            tail = tail.next;§adv
        }
        tail.next = (a != null) ? a : b;§rest

        return dummy.next;§ret
    }
}`;

const bottomJava = `class Solution {
    public ListNode sortList(ListNode head) {§root
        int length = 0;§count
        for (ListNode node = head; node != null; node = node.next) {§countLoop
            length++;§countInc
        }

        ListNode dummy = new ListNode(0);
        dummy.next = head;

        // Merge runs of 1, then 2, then 4, ...
        for (int size = 1; size < length; size *= 2) {§pass
            ListNode tail = dummy;§passT
            ListNode curr = dummy.next;§passC

            while (curr != null) {§more
                ListNode a = curr;§sA
                ListNode b = split(a, size);§sB
                curr = split(b, size);§sC
                tail = merge(a, b, tail);§call
            }
        }

        return dummy.next;§done
    }

    // Cuts the list after size nodes and returns the rest
    private ListNode split(ListNode node, int size) {
        for (int i = 1; node != null && i < size; i++) {
            node = node.next;
        }
        if (node == null) {
            return null;
        }
        ListNode rest = node.next;
        node.next = null;
        return rest;
    }

    // Merges a and b after tail and returns the new tail
    private ListNode merge(ListNode a, ListNode b, ListNode tail) {
        while (a != null && b != null) {§loop
            if (a.val <= b.val) {§le
                tail.next = a;§aA
                a = a.next;§aB
            } else {§gt
                tail.next = b;§bA
                b = b.next;§bB
            }
            tail = tail.next;§adv
        }
        tail.next = (a != null) ? a : b;§rest
        while (tail.next != null) {§run
            tail = tail.next;§runB
        }
        return tail;§ret
    }
}`;

const listing = kind => (kind === 'merge' ? mergeJava : kind === 'bottom' ? bottomJava : quickJava(KINDS[kind])).split('\n').map(l => { const [text, key] = l.split('§'); return { text, key }; });

/* ---- what each version costs ---- */
const COSTS = {
  quick: {
    time: { average: 'n log n', worst: 'n²', why: 'Each call goes through its part to count it, to reach the pivot and to split it. Random pivots usually make O(log n) levels of calls, with up to n nodes in each. The worst case picks the smallest or largest value nearly every time, and no list can force that.' },
    space: { average: 'log n', worst: 'n', why: 'The nodes only get new links, so nothing is copied. What takes room is the call stack, with one open call for each level.' }
  },
  first: {
    time: { average: 'n log n', worst: 'n²', why: 'With no counting and no walk to the pivot, it is quicker on a list in random order. But in a sorted or reversed list the first node is always the smallest or largest, so every split takes off just one value: n + (n - 1) + ... + 1 visits. Press Sorted to see that.' },
    space: { average: 'log n', worst: 'n', why: "One open call for each level. A sorted list has n levels, and at LeetCode's limit of 50,000 nodes that overflows Java's default call stack." }
  },
  twoway: {
    time: { average: 'n log n', worst: 'n²', why: 'Nodes equal to the pivot go to greater and have to be split again. A few repeats do no harm, but if all values are the same, every split takes off just one node, whichever pivot is picked. Press Repeats to see what they cost.' },
    space: { average: 'log n', worst: 'n', why: 'One open call for each level. If all values are the same, that is n calls.' }
  },
  merge: {
    time: { worst: 'n log n', why: 'Cutting the list in half again and again makes about log n levels. Each level goes through all n nodes to find the middles and to merge them. The order of the list hardly matters, so there is no bad case.' },
    space: { worst: 'log n', why: 'Merging only changes links, so nothing is copied. What takes room is the call stack, with one open call for each level.' }
  },
  bottom: {
    time: { worst: 'n log n', why: 'It merges runs of 1, then 2, then 4 nodes and so on, and after about log n passes everything is one run. Each pass goes through all n nodes to split and to merge them.' },
    space: { worst: '1', why: 'It never calls itself, so no calls are waiting. A few pointers are enough, however long the list is.' }
  },
  note: 'LeetCode also asks for O(n log n) time with O(1) space. Only Bottom-up does both.'
};

function trace(kind, values, seed, record = true) {
  const n = values.length;
  const nodes = values.map((val, id) => ({ id, val, next: null }));
  nodes.forEach((x, i) => { x.next = nodes[i + 1] || null; });
  const at = nodes.map((_, i) => [0, 0, 0, i, IN]);              // level, drop, row, slot, lane
  const steps = [], calls = [], picks = [], rand = rng(seed);
  let work = 0, count = 0, deep = 0;

  const w = (k, word = LANE[k]) => `<b class="${LANE[k]}">${word}</b>`;
  const s = (k, one, many = one + 's') => `${k} ${k === 1 ? one : many}`;
  const arr = x => { const out = []; for (; x; x = x.next) out.push(x); return out; };
  const put = (list, level, drop, row, lo, lane) => list.forEach((x, i) => { at[x.id] = [level, drop, row, lo + i, lane === undefined ? at[x.id][4] : lane]; });
  const paint = (list, lane) => list.forEach(x => { at[x.id] = [...at[x.id].slice(0, 4), lane]; });
  const open = c => { Object.assign(c, { id: calls.length, start: count, end: 0, zones: [], zoneStart: 0, vars: {} }); calls.push(c); deep = Math.max(deep, c.depth + 1); return c; };
  const snap = (c, lines, say, o = {}) => {
    if (record) steps.push({
      call: c.id, lines, say, work, depth: c.depth + 1, level: o.level === undefined ? c.level : o.level,
      tags: (o.tags || []).filter(t => t[1]).map(([name, x, side, tier = 0, lane = IN]) => ({ name, id: x.id, side, tier, lane })),
      stale: (o.stale || []).filter(x => x && x.next).map(x => x.id),
      vars: { ...(o.vars || c.vars) }, at: at.slice(), next: nodes.map(x => x.next ? x.next.id : -1)
    });
    count++;
  };

  /* quick sort: the split happens on the way down */
  function quick(head, depth, lo, lane, parent, site) {
    const { random, three } = KINDS[kind];
    const list = arr(head), len = list.length;
    const c = open({ fn: 'quickSort', args: [list.map(x => x.val)], depth, level: depth, drop: depth, lo, n: len, lane, parent });
    const home = sorted => depth ? put(sorted, depth - 1, depth - 1, 1, lo, lane) : put(sorted, 0, 0, 1, 0, DONE);
    put(list, depth, depth, 0, lo, IN);
    if (len === 1) work++;
    snap(c, [site], !depth ? `sortList hands the whole list to quickSort: ${s(len, 'node')}. Each arc is a next pointer.`
      : len === 1 ? `Call quickSort on ${w(lane)}, which holds only ${head.val}.` : `Call quickSort on ${w(lane)}: ${len} nodes, one step down.`,
      { tags: [['head', head, 'up']], vars: parent && parent.vars });
    if (len === 1) {
      home(list);
      snap(c, ['baseRet', 'base'], 'One node is already sorted, so it comes straight back.');
      c.end = count;
      return [head, head];
    }

    let pivotNode = head, hops = 0;
    if (random) {
      c.vars.countInc = `length: ${len}`;
      snap(c, ['countLoop', 'count', 'countInc'], `Count the nodes: length is ${len}.`, { tags: [['head', head, 'up']] });
      hops = Math.floor(rand() * len);
      picks.push(hops);
      for (let i = hops; i > 0; i--) pivotNode = pivotNode.next;
      c.vars.walk = `i starts at ${hops}`;
    }
    const pivot = pivotNode.val;
    c.vars.pivot = `pivot: ${pivot}`;
    paint([pivotNode], EQUAL);
    snap(c, random ? ['walk', 'first', 'walkNext', 'pivot'] : ['first', 'pivot'],
      !random ? `Take the first node as the pivot: ${w(EQUAL, pivot)}.` : hops ? `random.nextInt(${len}) gives ${hops}. Walk ${s(hops, 'link')} from head to the pivot, ${w(EQUAL, pivot)}.` : `random.nextInt(${len}) gives 0, so the pivot is the first node, ${w(EQUAL, pivot)}.`,
      { tags: [['head', head, 'up'], ['pivot', pivotNode, 'up', 1, EQUAL]] });

    const laneOf = x => three ? (x.val < pivot ? LESS : x.val > pivot ? GREATER : EQUAL) : x === pivotNode ? EQUAL : x.val < pivot ? LESS : GREATER;
    const size = [0, 0, 0, 0], from = [0, lo], first = [], tail = [], got = [0, 0, 0, 0];
    list.forEach(x => size[laneOf(x)]++);
    from[EQUAL] = lo + size[LESS]; from[GREATER] = from[EQUAL] + size[EQUAL];
    c.zones = [LESS, EQUAL, GREATER].map(k => [k, from[k], size[k], 1]).filter(z => z[2]);
    c.zoneStart = count;
    snap(c, ['d4', 'd1', 'd2', 'd3'], `Start three empty lists: ${w(LESS)}, ${w(EQUAL)} and ${w(GREATER)}.`, { tags: [['head', head, 'up'], ['pivot', pivotNode, 'up', 1, EQUAL]] });

    const lineOf = { [LESS]: ['ltA', 'lt', 'ltB', 'adv'], [EQUAL]: ['eqA', 'eq', 'eqB', 'adv'], [GREATER]: ['gtA', 'gt', 'gtB', 'adv'] };
    const ends = () => [['less', tail[LESS], 'down', 0, LESS], ['equal', tail[EQUAL], 'down', 1, EQUAL], ['greater', tail[GREATER], 'down', 0, GREATER]];
    while (head) {
      const x = head, k = laneOf(x);
      if (tail[k]) tail[k].next = x; else first[k] = x;
      tail[k] = x;
      at[x.id] = [depth, depth, 1, from[k] + got[k]++, k];
      head = x.next;
      work++;
      c.vars.loop = `head: ${head ? head.val : 'null'}`;
      const why = k === LESS ? `${x.val} &lt; ${pivot}, so ${x.val} joins ${w(LESS)}.`
        : k === GREATER ? (x.val === pivot ? `${x.val} is not less than ${pivot}, so this repeat joins ${w(GREATER)}.` : `${x.val} &gt; ${pivot}, so ${x.val} joins ${w(GREATER)}.`)
        : three ? `${x.val} = ${pivot}, so ${x.val} joins ${w(EQUAL)}.` : `This is the pivot node itself, so it goes to ${w(EQUAL)}.`;
      snap(c, lineOf[k], why, { tags: [['head', head, 'up'], ['pivot', at[pivotNode.id][2] ? null : pivotNode, 'up', 1, EQUAL], ...ends()], stale: tail });
    }
    const loose = tail.filter(x => x && x.next);
    loose.forEach(x => { x.next = null; });
    delete c.vars.loop;
    snap(c, ['c1', 'c2', 'c3'], loose.length ? 'End all three lists with null. The dashed links were left over from the old order.' : 'End all three lists with null.', { tags: ends() });

    let left = [null, null], right = [null, null];
    const pair = p => p[0] ? `{ ${p[0].val}, ${p[1].val} }` : '{ null, null }';
    if (!first[LESS] && !first[GREATER]) {
      snap(c, ['left', 'right'], `${w(LESS)} and ${w(GREATER)} are both empty, so there is nothing left to sort.`);
    } else {
      if (first[LESS]) left = quick(first[LESS], depth + 1, from[LESS], LESS, c, 'left');
      else snap(c, ['left', 'base'], `${w(LESS)} is empty, so that call returns at once.`);
      c.vars.left = `left: ${pair(left)}`;
      if (first[GREATER]) right = quick(first[GREATER], depth + 1, from[GREATER], GREATER, c, 'right');
      else snap(c, ['right', 'base'], `${w(GREATER)} is empty, so that call returns at once.`);
      c.vars.right = `right: ${pair(right)}`;
    }

    let newHead = first[EQUAL], newTail = tail[EQUAL];
    const outer = () => { c.vars.nh = `newHead: ${newHead.val}`; c.vars.nt = `newTail: ${newTail.val}`; return { tags: [['newHead', newHead, 'down', 0], ['newTail', newTail, 'down', newHead === newTail ? 1 : 0]] }; };
    if (left[0]) {
      left[1].next = newHead;
      newHead = left[0];
      snap(c, ['jlA', 'jl', 'jlB'], `Link ${w(LESS)} to ${w(EQUAL)}: ${left[1].val} now points to ${first[EQUAL].val}.`, outer());
    }
    if (right[0]) {
      const join = newTail;
      newTail.next = right[0];
      newTail = right[1];
      snap(c, ['jrA', 'jr', 'jrB'], `Link ${w(EQUAL)} to ${w(GREATER)}: ${join.val} now points to ${right[0].val}.`, outer());
    }
    home(arr(newHead));
    snap(c, ['ret'], depth ? `Return head ${newHead.val} and tail ${newTail.val}. This part is sorted.` : finish(), outer());
    c.end = count;
    return [newHead, newTail];
  }

  /* shared by both merge sorts: a and b sit in the back row, the merged list grows in the front row */
  function merge(c, a, b, tail, level, drop, lo, o) {
    let k = 0, first = null;
    const tags = () => [['a', a, 'up', 0, LESS], ['b', b, 'up', 0, GREATER], ['tail', tail, 'down', 0]];
    while (a && b) {
      const left = a.val <= b.val, x = left ? a : b, y = left ? b : a;
      if (tail) tail.next = x;
      first = first || x;
      if (left) a = a.next; else b = b.next;
      tail = x;
      at[x.id] = [level, drop, 1, lo + k++, at[x.id][4]];
      work++;
      snap(c, left ? ['aA', 'le', 'aB', 'adv'] : ['bA', 'gt', 'bB', 'adv'],
        left ? `${x.val} ${x.val === y.val ? '=' : '&lt;'} ${y.val}, so take ${x.val} from ${w(LESS, 'a')}.${x.val === y.val ? ' Ties go to a, which keeps equal nodes in order.' : ''}` : `${x.val} &lt; ${y.val}, so take ${x.val} from ${w(GREATER, 'b')}.`,
        { tags: tags(), stale: [tail], ...o });
    }
    const rest = a || b, more = arr(rest), from = a ? LESS : GREATER;
    if (tail) tail.next = rest;
    first = first || rest;
    more.forEach(x => { at[x.id] = [level, drop, 1, lo + k++, at[x.id][4]]; });
    work += more.length;
    const last = more[more.length - 1];
    return { first, last, from, more };
  }

  /* top-down merge sort: the work happens on the way back up */
  function topDown(head, depth, lo, lane, parent, site) {
    const list = arr(head), len = list.length, side = lane === LESS ? 'left half' : 'right half';
    const c = open({ fn: 'sortList', args: [list.map(x => x.val)], depth, level: depth, drop: depth, lo, n: len, lane, parent });
    const home = sorted => depth ? put(sorted, depth - 1, depth - 1, 0, lo, lane) : put(sorted, 0, 0, 1, 0, DONE);
    put(list, depth, depth, 0, lo, IN);
    if (len === 1) work++;
    snap(c, [site], !depth ? `sortList gets the whole list: ${s(len, 'node')}. Each arc is a next pointer.` : `Call sortList on the ${w(lane, side)}: ${s(len, 'node')}, one step down.`, { tags: [['head', head, 'up']], vars: parent && parent.vars });
    if (len === 1) {
      home(list);
      snap(c, ['baseRet', 'base'], 'One node is already sorted, so it comes straight back.');
      c.end = count;
      return head;
    }
    let slow = head, fast = head.next, moves = 0;
    snap(c, ['init'], 'slow starts at the first node and fast at the second.', { tags: [['slow', slow, 'up', 0], ['fast', fast, 'up', 1]] });
    while (fast && fast.next) { slow = slow.next; fast = fast.next.next; moves++; }
    c.vars.init = `slow: ${slow.val}`;
    if (moves) snap(c, ['walk', 'walkS', 'walkF'], `fast takes two links for every one slow takes. When fast runs out, slow is in the middle, at ${slow.val}.`, { tags: [['slow', slow, 'up', 0], ['fast', fast, 'up', 1]] });
    const second = slow.next, half = arr(head).indexOf(slow) + 1;
    slow.next = null;
    paint(list.slice(0, half), LESS); paint(list.slice(half), GREATER);
    c.zones = [[LESS, lo, half, 0], [GREATER, lo + half, len - half, 0]];
    c.zoneStart = count;
    c.vars.cutA = `second: ${second.val}`;
    snap(c, ['cutB', 'cutA'], `Cut the list after ${slow.val}: ${half} on the ${w(LESS, 'left')}, ${len - half} on the ${w(GREATER, 'right')}.`, { tags: [['head', head, 'up', 0, LESS], ['second', second, 'up', 0, GREATER]] });

    const a = topDown(head, depth + 1, lo, LESS, c, 'left');
    c.vars.left = `left: ${a.val}`;
    const b = topDown(second, depth + 1, lo + half, GREATER, c, 'right');
    c.vars.right = `right: ${b.val}`;
    snap(c, ['call', 'merge'], `Both halves are sorted. Merge them by comparing the heads, ${w(LESS, a.val)} and ${w(GREATER, b.val)}.`, { tags: [['a', a, 'up', 0, LESS], ['b', b, 'up', 0, GREATER]] });
    const m = merge(c, a, b, null, depth, depth, lo, {});
    snap(c, ['rest'], `${m.from === LESS ? w(GREATER, 'b') : w(LESS, 'a')} is used up, so link the rest of ${m.from === LESS ? w(LESS, 'a') : w(GREATER, 'b')} in one move.`);
    home(arr(m.first));
    snap(c, ['ret', 'call'], depth ? `Return the merged list, which starts at ${m.first.val}.` : finish());
    c.end = count;
    return m.first;
  }

  /* bottom-up merge sort: the same merges with no recursion, so the floor never drops */
  function bottomUp(head) {
    const root = open({ fn: 'sortList', args: [values], depth: 0, level: null, drop: 0, lo: 0, n, lane: IN, parent: null });
    snap(root, ['root'], `sortList gets the whole list: ${s(n, 'node')}. This version never calls itself.`, { level: 0, tags: [['head', head, 'up']] });
    root.vars.countInc = `length: ${n}`;
    snap(root, ['countLoop', 'count', 'countInc'], `Count the nodes: length is ${n}.`, { level: 0, tags: [['head', head, 'up']] });
    let level = 0;
    for (let size = 1; size < n; size *= 2, level++) {
      put(arr(head), level, 0, 0, 0, IN);
      root.vars.pass = `size: ${size}`;
      snap(root, ['pass', 'passT', 'passC'], `Pass ${level + 1}: merge runs of ${size} into runs of ${size * 2}.`, { level, tags: [['curr', head, 'up']] });
      let curr = head, tail = null, lo = 0;
      const split = x => { for (let i = 1; x && i < size; i++) x = x.next; if (!x) return null; const r = x.next; x.next = null; return r; };
      while (curr) {
        const a = curr, b = split(a);
        curr = split(b);
        const la = arr(a), lb = arr(b);
        const c = open({ fn: 'merge', args: [la.map(x => x.val), lb.map(x => x.val)], depth: 1, level, drop: 0, lo, n: la.length + lb.length, lane: calls.length % 2 ? LESS : GREATER, parent: root });
        c.vars = { ...root.vars };
        paint(la, LESS); paint(lb, GREATER);
        c.zones = [[LESS, lo, la.length, 0], [GREATER, lo + la.length, lb.length, 0]].filter(z => z[2]);
        c.zoneStart = count;
        snap(c, ['sB', 'sA', 'sC'], b ? `Split off the next two runs: ${w(LESS, 'a')} has ${s(la.length, 'node')}, ${w(GREATER, 'b')} has ${lb.length}.` : `One run is left with no partner: ${w(LESS, 'a')} has ${s(la.length, 'node')}.`, { tags: [['a', a, 'up', 0, LESS], ['b', b, 'up', 0, GREATER], ['curr', curr, 'up', 1], ['tail', tail, 'down']] });
        const m = merge(c, a, b, tail, level, 0, lo, {});
        if (!tail) head = m.first;
        tail = m.last;
        snap(c, ['rest', 'run', 'runB'], b ? `${m.from === LESS ? w(GREATER, 'b') : w(LESS, 'a')} is used up, so link the rest of ${m.from === LESS ? w(LESS, 'a') : w(GREATER, 'b')} in one move.` : `With nothing to merge, ${w(LESS, 'a')} links on as it is.`, { tags: [['tail', tail, 'down']] });
        c.end = count;
        lo += c.n;
      }
    }
    paint(nodes, DONE);
    snap(root, ['done'], finish(), { level: Math.max(0, level - 1), tags: [['head', head, 'down']] });
    root.end = count;
    return head;
  }
  const finish = () => `Sorted with ${work} node visits, counting each node once per ${kind === 'bottom' ? 'merge, and no recursion' : `call, and a call stack ${deep} deep`}.`;

  const out = kind === 'merge' ? topDown(nodes[0], 0, 0, IN, null, 'root') : kind === 'bottom' ? bottomUp(nodes[0]) : quick(nodes[0], 0, 0, IN, null, 'root')[0];
  return { kind, values, steps, calls, work, deep, count, picks, order: arr(out).map(x => x.id) };
}
