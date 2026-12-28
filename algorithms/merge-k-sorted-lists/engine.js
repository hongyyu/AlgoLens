/* Merge k Sorted Lists, with no drawing in this file. trace(kind, { list }) runs the real algorithm on real nodes and records every step on a
   tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { heap: {}, pairs: {}, heads: {}, empty: {} };

const heapJava = kind => `import java.util.*;

class Solution {
    public ListNode mergeKLists(ListNode[] lists) {§root
        // The first node that is left of every list, with the smallest on top
        PriorityQueue<ListNode> heap = new PriorityQueue<>((a, b) -> Integer.compare(a.val, b.val));§heap
${kind === 'empty' ? `        // Mistake: an empty list is null, and a PriorityQueue takes no null
        for (ListNode head : lists) heap.offer(head);§offer` : `        for (ListNode head : lists) if (head != null) heap.offer(head);§offer`}
        ListNode dummy = new ListNode(0), tail = dummy;§dummy
        while (!heap.isEmpty()) {§loop
            ListNode node = heap.poll();§poll
            tail.next = node;§join
            tail = node;
${kind === 'heads' ? `            // Mistake: the next node of that list never comes into the heap` : `            if (node.next != null) heap.offer(node.next);§next`}
        }
        return dummy.next;§ret
    }
}`;
const pairsJava = `class Solution {
    public ListNode mergeKLists(ListNode[] lists) {§root
        if (lists.length == 0) return null;§none
        // First the lists next to each other become one, then those that are 2 apart, then 4
        for (int gap = 1; gap < lists.length; gap *= 2) {§gap
            for (int i = 0; i + gap < lists.length; i += gap * 2) {§pair
                lists[i] = merge(lists[i], lists[i + gap]);§merge
            }
        }
        return lists[0];§ret
    }

    private ListNode merge(ListNode a, ListNode b) {
        ListNode dummy = new ListNode(0), tail = dummy;§start
        while (a != null && b != null) {§compare
            if (a.val <= b.val) { tail.next = a; a = a.next; }§left
            else { tail.next = b; b = b.next; }§right
            tail = tail.next;
        }
        tail.next = a != null ? a : b;§rest
        return dummy.next;
    }
}`;
const listing = kind => javaLines(kind === 'pairs' ? pairsJava : heapJava(kind));

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, k = list.length, n = list.flat().length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, paired = kind === 'pairs', all = tape.open(IN, 0), OUT = 1;
  const rows = list.map((row, r) => makeNodes(tape, row, i => ({ sheet: 0, row: r, col: i + 1 }))), lists = rows.map(row => row[0] || null), nodes = rows.flat(), want = list.flat().sort((a, b) => a - b), longest = Math.max(1, ...list.map(row => row.length)), wide = paired ? n + 1 : longest + 2;
  let looks = 0, done = 0;
  const heap = paired ? null : makeHeap(tape, 0, (a, b) => { looks++; return a.node.val < b.node.val; }, { most: Math.max(k, 1), col: wide + .5 }), high = Math.max(k, heap?.room.rows || 1);
  const board = { close: 24, sheets: [{ name: 'lists', cols: paired ? wide : wide + .5 + heap.room.cols, rows: high, pitch: 1.2, print: [...list.map((_, r) => [0, r, r]), ...paired ? [] : [...list.map((row, r) => [row.length + 1, NULL, r]), [wide + .5, 'heap', 0]]] },
    { name: paired ? 'merged' : 'result', cols: Math.max(n, 4) }] };
  const step = (lines, say, more) => snap(lines, say, { looks, done, size: heap?.size || 0, on: OUT, edges: heap?.edges || [], ...more });
  const place = (node, sheet, row, col, lane) => { Object.assign(at[node.id], { sheet, row, col, level: 0, lane }); };
  const joined = [];                                  // the nodes of the result, or of the list that is made now
  const last = () => joined.length ? [{ name: 'tail', id: joined.at(-1).id, side: 'up', lane: NOW }] : [], old = () => joined.at(-1)?.next ? [joined.at(-1)] : [];       // where the last one still points
  function finish(lines, head, good) {
    const { list: found } = follow(head), answer = found.map(({ val }) => val), right = answer.join() === want.join();
    nodes.forEach(node => { at[node.id].lane = found.includes(node) ? right ? KEPT : IN : BAD; });
    vars.ret = `${answer.length ? answer.join(' → ') : NULL}`;
    step(lines, right ? good : `Wrong answer: only ${w(BAD, `${answer.length} of ${n} nodes`)} are left, because the others never came into the heap.`, { bad: !right, ids: found.map(({ id }) => id) });
    return end(answer, right);
  }
  function end(answer, right) { tape.close(all); return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, looks, nodes: n }; }

  if (paired) {
    step(['root'], k > 1 ? 'This version merges two lists at a time, until there is just one left.' : `There ${k ? 'is just one list, so there is nothing to merge' : 'are no lists at all'}.`, { on: 0 });
    if (!k) return finish(['none'], null, `Done. Without any list, the result is ${NULL}.`);
    for (let gap = 1; gap < k; gap *= 2) for (let i = 0; i + gap < k; i += gap * 2) {
      const bar = tape.open(gap === 1 ? NOW : KEPT, 1), other = i + gap;
      let a = lists[i], b = lists[other], tail = null, first = null;
      const heads = () => [...a ? [{ name: 'a', id: a.id, side: 'up', lane: KEPT }] : [], ...b ? [{ name: 'b', id: b.id, side: 'up', lane: KEPT }] : [], ...last()];
      const light = () => { nodes.forEach(node => { if (!joined.includes(node)) at[node.id].lane = IN; }); for (const node of [a, b]) if (node) at[node.id].lane = KEPT; };
      const join = node => { if (tail) tail.next = node; else first = node; tail = node; joined.push(node); joined.slice(0, -1).forEach(({ id }) => { at[id].lane = DONE; }); place(node, OUT, 0, joined.length - 1, NOW); };
      nodes.forEach(({ id }) => { at[id].lane = IN; });
      vars.gap = `gap = ${gap}`; vars.pair = `i = ${i}`;
      light();
      step(['merge', 'pair', 'gap'], a && b ? `Lists ${i} and ${other} become one. Both are in order, so it is enough to compare their first nodes.` : `List ${a ? other : i} is empty, so there is nothing to compare.`, { on: 0, tags: heads(), ids: [a, b].filter(Boolean).map(({ id }) => id) });
      while (a && b) {
        const left = a.val <= b.val, [node, rest] = left ? [a, b] : [b, a];
        looks++;
        if (left) a = a.next; else b = b.next;
        join(node);
        light();
        step([left ? 'left' : 'right', 'compare', 'merge'], left ? `${w(NOW, node.val)} is not larger than ${w(KEPT, rest.val)}, so it comes next.` : `${w(NOW, node.val)} is smaller than ${w(KEPT, rest.val)}, so it comes next.`, { depth: 2, tags: heads(), stale: old(), ids: [node, rest].map(({ id }) => id) });
      }
      const { list: rest } = follow(a || b), some = joined.length;
      if (tail) tail.next = a || b; else first = a || b;
      rest.forEach(node => { joined.push(node); place(node, OUT, 0, joined.length - 1, NOW); });
      joined.slice(0, some).forEach(({ id }) => { at[id].lane = DONE; });
      if (rest.length) step(['rest', 'merge'], some ? `One list is used up, so the rest of the other one joins just as it is.` : 'The other one is taken just as it is.', { depth: 2, ids: joined.map(({ id }) => id) });
      lists[i] = first; lists[other] = null;
      if (gap * 2 >= k) done = joined.length;
      joined.forEach((node, col) => place(node, 0, i, col + 1, KEPT));
      step(['merge', 'pair', 'gap'], `Now list ${i} has ${['no nodes', 'that node', 'both nodes'][joined.length] || `all ${joined.length} nodes`}, and list ${other} is not needed any more.`, { depth: 2, on: 0, ids: joined.map(({ id }) => id) });
      joined.length = 0;
      tape.close(bar);
    }
    delete vars.gap; delete vars.pair;
    done = n;
    return finish(['ret'], lists[0], n ? `Done. ${k > 1 ? `List 0 has ${n > 1 ? `all ${n} nodes, in order` : 'the only node'}.` : 'It is the answer already.'}` : `Done. There are no nodes, so the result is ${NULL}.`);
  }

  step(['heap', 'root'], 'The heap has the first node that is left of every list. The smallest of them is on top.', { on: 0 });
  const paint = () => heap.items.forEach(({ node }) => { at[node.id].lane = KEPT; });
  for (const [r, head] of lists.entries()) {
    if (!head && kind === 'empty') {
      paint();
      vars.offer = `head = ${NULL}`;
      step(['offer', 'heap'], `List ${r} is empty, so its head is ${w(BAD, NULL)}. The heap takes no ${NULL}, and Java ${w(BAD, 'stops with an error')}.`, { on: 0, ids: heap.ids, bad: true });
      step(['offer'], `The ${w(BAD, 'error')} ends the program. An empty list has to be left out.`, { on: 0, bad: true });
      return end('error', false);
    }
    if (head) heap.offer({ node: head, ids: [head.id] });
  }
  paint();
  step(['offer', 'heap'], heap.size ? `The first node of every list goes into the heap${lists.includes(null) ? '. An empty list has none, so it is left out' : ''}.` : `There is no node to begin with.`, { on: 0, ids: heap.ids });
  let first = null, tail = null;
  while (heap.size) {
    const bar = tape.open(NOW, 1), { node } = heap.poll(), next = node.next;
    if (tail) tail.next = node; else first = node;
    tail = node;
    joined.push(node);
    paint();
    joined.forEach(({ id }) => { at[id].lane = DONE; });
    place(node, OUT, 0, joined.length - 1, NOW);
    done = joined.length;
    vars.poll = `node: ${node.val}`; vars.join = joined.map(({ val }) => val).join(' → ');
    step(['poll', 'join', 'loop'], `${w(NOW, node.val)} ${heap.size ? 'is on top of the heap, so it' : 'is the only one in the heap. It'} joins the result.`, { tags: last(), stale: old(), ids: [node.id, ...heap.ids, ...next ? [next.id] : []] });
    if (kind === 'heads') {
      if (next) { at[next.id].lane = BAD; step(['join', 'loop'], `The next node of its list is ${w(BAD, next.val)}, but ${w(BAD, 'nobody puts it into the heap')}.`, { depth: 2, on: 0, tags: last(), stale: old(), ids: [node.id, next.id], bad: true }); }
    } else {
      if (next) { heap.offer({ node: next, ids: [next.id] }); paint(); }
      step(['next', 'loop'], next ? `The next node of its list is ${w(KEPT, next.val)}. It goes into the heap.` : `It was the last node of its list, so ${heap.size ? 'the heap gets smaller' : 'the heap is empty now'}.`, { depth: 2, on: 0, tags: last(), stale: old(), ids: [node.id, ...heap.ids] });
    }
    tape.close(bar);
  }
  delete vars.poll;
  return finish(['ret'], first, kind === 'heads' ? `Right by luck: no list had a second node that mattered.` : kind === 'empty' ? 'Right by luck: no list is empty.' : n ? `Done. The heap is empty, and ${n > 1 ? `all ${n} nodes are` : 'the only node is'} in the result${n > 1 ? ', in order' : ''}.` : `Done. There are no nodes, so the result is ${NULL}.`);
}
