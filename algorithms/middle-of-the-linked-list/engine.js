/* Middle of the Linked List, with no drawing in this file. trace(kind, { list }) runs the real algorithm on real nodes and records every
   step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { fast: {}, count: {}, early: {} };

const fastJava = early => `class Solution {
    public ListNode middleNode(ListNode head) {§root
        // fast takes two links for every one that slow takes
        ListNode slow = head, fast = head;§init
${early ? `        // Mistake: of two middle nodes, this stops at the first
        while (fast.next != null && fast.next.next != null) {§loop` : '        while (fast != null && fast.next != null) {§loop'}
            slow = slow.next;§slow
            fast = fast.next.next;§fast
        }
        return slow;§ret
    }
}`;
const countJava = `class Solution {
    public ListNode middleNode(ListNode head) {§root
        // 1. Count the nodes
        int count = 0;§zero
        for (ListNode node = head; node != null; node = node.next) {§each
            count++;§count
        }

        // 2. Walk half as far
        ListNode middle = head;§start
        for (int i = 0; i < count / 2; i++) {§half
            middle = middle.next;§walk
        }
        return middle;§ret
    }
}`;
const listing = kind => javaLines(kind === 'count' ? countJava : fastJava(kind === 'early'));

/* ---- what each version costs ---- */
const COSTS = {
  fast: {
    time: { worst: 'n', why: 'fast takes two links in every round, so it gets to the end of the n nodes after n/2 rounds.' },
    space: { worst: '1', why: 'Two pointers, however long the list is.' }
  },
  count: {
    time: { worst: 'n', why: 'It walks along all n nodes to count them, and then half as far to the middle.' },
    space: { worst: '1', why: 'Two numbers and two pointers, however long the list is.' }
  },
  early: {
    time: { worst: 'n', why: 'The same as Slow and fast, or one round less. If there are two middle nodes, that is the round that is missing.' },
    space: { worst: '1', why: 'Two pointers, like in the solution.' }
  },
  note: 'Both solutions walk along about 1.5n links in all. Slow and fast does not save any, but it needs only one pass through the list.'
};

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, nodes = makeNodes(tape, list);
  const board = { sheets: [{ cols: n + 1, print: [[n, NULL, 0]] }] }, all = tape.open(IN, 0), head = nodes[0], end = [0, n], want = nodes[Math.floor(n / 2)];
  const SLOW = LESS, FAST = GREATER, BOTH = EQUAL, place = node => node ? nodes.indexOf(node) : n;
  const paint = lanes => nodes.forEach(({ id }, i) => { at[id].lane = lanes(i); });
  let walked = 0, middle = head;
  const step = (lines, say, more) => snap(lines, say, { walked, middle: middle.val, ...more });

  step(['root'], `Find the middle of ${count(n, 'node')}.${n % 2 ? '' : ' Two are in the middle, and the question wants the second.'}`, { tags: [tagOn('head', head, 'down', IN)] });

  function finish(node) {
    const right = node === want;
    paint(i => nodes[i] === node ? right ? SLOW : BOTH : DONE);
    vars.ret = `${node.val}`;
    step(['ret'], right ? kind === 'early' ? `Right by luck: with ${count(n, 'node')} there is only one middle node, ${w(SLOW, node.val)}.` : `Done: ${w(SLOW, node.val)} is the ${n % 2 ? '' : 'second '}middle node.`
      : `Wrong answer: ${w(BOTH, node.val)} is the first middle node. The second one, ${want.val}, was asked for.`, { ids: [node.id], tags: [tagOn(kind === 'count' ? 'middle' : 'slow', node, 'down', SLOW)], bad: !right });
    tape.close(all);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: place(node), right, walked };
  }

  if (kind === 'count') {
    let counted = 0;
    vars.zero = 'count: 0';
    step(['zero'], 'First count the nodes. The list does not know how many it has.', { tags: [tagOn('node', head, 'up', FAST, end)] });
    const first = tape.open(FAST, 1);
    for (let node = head; node; node = node.next) {
      counted++;
      if (counted > 1) walked++;
      vars.zero = `count: ${counted}`; vars.each = `node: ${node.val}`;
      paint(i => i === counted - 1 ? FAST : i < counted ? DONE : IN);
      step(['count', 'each'], `Count ${w(FAST, node.val)}: ${count(counted, 'node')} so far.`, { ids: [node.id], tags: [tagOn('node', node, 'up', FAST, end)], trays: { 0: [[FAST, 0, counted]] } });
    }
    walked++;
    tape.close(first);
    delete vars.each;
    const half = Math.floor(n / 2), second = tape.open(SLOW, 1);
    vars.start = `middle: ${middle.val}`; vars.half = `count / 2 is ${half}`;
    paint(i => i ? IN : SLOW);
    step(['start', 'half'], half ? `Half of ${n} is ${half}${n % 2 ? ', rounded down' : ''}. Start again at head, and walk ${count(half, 'link')}.` : 'Half of 1 is 0, rounded down, so the middle is head itself.', { ids: [middle.id], tags: [tagOn('middle', middle, 'down', SLOW)] });
    for (let i = 0; i < half; i++) {
      middle = middle.next; walked++;
      vars.start = `middle: ${middle.val}`; vars.half = `i = ${i}`;
      paint(k => k === place(middle) ? SLOW : IN);
      step(['walk', 'half'], `Link ${i + 1} of ${half} leads to ${w(SLOW, middle.val)}.`, { depth: 2, ids: [middle.id], tags: [tagOn('middle', middle, 'down', SLOW)], trays: { 0: [[SLOW, 0, place(middle) + 1]] } });
    }
    tape.close(second);
    delete vars.half;
    return finish(middle);
  }

  let slow = head, fast = head;
  const early = kind === 'early', on = () => early ? !!(fast.next && fast.next.next) : !!(fast && fast.next);
  const look = more => ({
    ids: [slow, fast].filter(Boolean).map(node => node.id), tags: [tagOn('slow', slow, 'down', SLOW), tagOn('fast', fast, 'up', FAST, end)],
    trays: { 0: [[SLOW, 0, place(slow) + 1], [FAST, place(slow) + 1, Math.max(place(slow), Math.min(place(fast), n - 1)) + 1]] }, ...more
  });
  const colour = () => paint(i => slow === fast && nodes[i] === slow ? BOTH : nodes[i] === slow ? SLOW : nodes[i] === fast ? FAST : IN);
  vars.init = `slow: ${val(slow)}, fast: ${val(fast)}`;
  colour();
  step(['init'], `${w(SLOW, 'slow')} and ${w(FAST, 'fast')} both start at head.`, look());
  while (on()) {
    const pass = tape.open(FAST, 1);
    vars.loop = 'true';
    step(['loop'], early ? `There are at least two more nodes after ${w(FAST, fast.val)}, so both move.` : `There is a node after ${w(FAST, fast.val)}, so both move.`, look());
    slow = middle = slow.next; fast = fast.next.next; walked += 3;
    vars.init = `slow: ${val(slow)}, fast: ${val(fast)}`;
    colour();
    step(['slow', 'fast'], `${w(SLOW, 'slow')} takes one link, to ${slow.val}. ${w(FAST, 'fast')} takes two${fast ? `, to ${fast.val}` : ' and is past the end'}.`, look({ depth: 2 }));
    tape.close(pass);
  }
  const bad = early && slow !== want;
  vars.loop = 'false';
  if (bad) at[slow.id].lane = BOTH;
  step(['loop'], bad ? `Only one node is after ${w(FAST, fast.val)}, so this version stops, on the ${w(BOTH, 'first')} of two middle nodes.`
    : fast ? `${w(FAST, fast.val)} is the last node, so ${w(SLOW, 'slow')} has gone half as far: it is in the middle.` : `${w(FAST, 'fast')} is past the end, so ${w(SLOW, 'slow')} has gone half as far: it is in the middle.`, look({ bad }));
  delete vars.loop;
  return finish(slow);
}
