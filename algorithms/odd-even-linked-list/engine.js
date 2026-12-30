/* Odd Even Linked List, with no drawing in this file. trace(kind, { list }) runs the real algorithm on real nodes and records every step
   on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { chains: {}, collect: {}, value: {}, open: {} };

const chainsJava = `class Solution {
    public ListNode oddEvenList(ListNode head) {§root
        if (head == null) return null;
        ListNode odd = head, even = head.next, evenHead = even;§init
        while (even != null && even.next != null) {§loop
            odd.next = even.next;§oddLink
            odd = odd.next;§odd
            even.next = odd.next;§evenLink
            even = even.next;§even
        }
        // The even places go behind the odd ones
        odd.next = evenHead;§join
        return head;§ret
    }
}`;
const collectJava = kind => `class Solution {
    public ListNode oddEvenList(ListNode head) {§root
        ListNode oddDummy = new ListNode(0), evenDummy = new ListNode(0);§dummies
        ListNode odd = oddDummy, even = evenDummy;§init
        int place = 1;§place
        for (ListNode node = head; node != null; node = node.next) {§each
${kind === 'value' ? `            // Mistake: the question means odd places, not odd numbers
            if (node.val % 2 != 0) {§test` : '            if (place % 2 == 1) {§test'}
                odd.next = node;§oddLink
                odd = node;§odd
            } else {
                even.next = node;§evenLink
                even = node;§even
            }
            place++;
        }
${kind === 'open' ? '        // Mistake: the last even node may still point to an odd one' : `        // The last even node may still point to an odd one
        even.next = null;§end`}
        odd.next = evenDummy.next;§join
        return oddDummy.next;§ret
    }
}`;
const listing = kind => javaLines(kind === 'chains' ? chainsJava : collectJava(kind));

/* ---- what each version costs ---- */
const TWO_DUMMIES = { worst: '1', why: 'Both chains are made of the nodes themselves. Only two dummy nodes and a few pointers are extra.' };
const COSTS = {
  chains: {
    time: { worst: 'n', why: 'Every round sorts out two of the n nodes, so there are about n/2 rounds. Every node gets one new link.' },
    space: { worst: '1', why: 'Both chains are made of the nodes themselves. Only odd, even and evenHead are extra.' }
  },
  collect: { time: { worst: 'n', why: 'There is one round for each of the n nodes, and each of them gets one new link.' }, space: TWO_DUMMIES },
  value: { time: { worst: 'n', why: 'The same rounds as in Collect both. Looking at the value instead of the place takes just as long.' }, space: TWO_DUMMIES },
  open: { time: { worst: 'n', why: 'The same rounds as in Collect both. But if the last even node still points to an odd one, going through the list afterwards never ends.' }, space: TWO_DUMMIES },
  note: 'LeetCode asks for O(n) time and O(1) space, and both solutions do that. Collecting the values in two new lists would take O(n) space.'
};

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, nodes = makeNodes(tape, list), head = nodes[0], ODD = LESS, EVEN = GREATER, BAD = EQUAL;
  const board = { sheets: [{ cols: n + 1, rows: 2, pitch: 1.1, print: [[n, NULL, 0], [n, NULL, 1]] }] }, all = tape.open(IN, 0), end = [0, n, 1];
  const want = [...nodes.filter((_, i) => i % 2 === 0), ...nodes.filter((_, i) => i % 2)], ids = (...list) => list.filter(Boolean).map(node => node.id);
  let written = 0, placed = 0;
  const step = (lines, say, more) => snap(lines, say, { written, placed, ...more });
  const paint = (node, lane) => { at[node.id].lane = lane; }, down = node => { at[node.id].row = 1; paint(node, EVEN); };
  step(['root'], n < 3 ? 'Put the nodes at odd places first, and those at even places behind them.' : 'Places 1, 3, 5 go first, and places 2, 4, 6 behind them. The order in each group stays.', { tags: [tagOn('head', head, 'up', IN)] });

  function finish(first) {
    const { list: found, back } = follow(first), right = !back && found.length === n && found.every((node, i) => node === want[i]);
    found.forEach((node, i) => { Object.assign(at[node.id], { col: i, row: 0 }); });
    if (back) { paint(back, BAD); paint(found.at(-1), BAD); }
    for (const key of ['loop', 'each', 'test', 'place']) delete vars[key];
    vars.ret = `${first.val}`; placed = n;
    step(['ret'], back ? `Wrong answer: after ${w(BAD, found.at(-1).val)} the list goes back to ${w(BAD, back.val)}, so it never ends.`
      : !right ? `Wrong answer: these are the odd ${w(BAD, 'numbers')} first. The right order starts with ${want.slice(0, 3).map(val).join(', ')}.`
      : kind === 'value' ? 'Right by luck: here the odd places have the odd numbers.' : kind === 'open' ? n > 1 ? 'Right by luck: the last node is at an even place, and points to null.' : 'Right by luck: with one node there is no even place.' : `Done: ${w(ODD, 'odd places')} first${n > 1 ? `, then ${w(EVEN, 'even places')}` : ''}.`,
      { tags: [tagOn('head', first, 'up', IN)], bad: !right });
    tape.close(all);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: { list: found.map(val), back: back ? found.indexOf(back) : -1 }, right, written };
  }

  if (kind === 'chains') {
    let odd = head, even = head.next;
    const evenHead = even, tags = () => [tagOn('odd', odd, 'up', ODD), ...evenHead ? [tagOn('evenHead', evenHead, 'down', IN)] : [], tagOn('even', even, even === evenHead ? 'up' : 'down', EVEN, end)];
    const note = () => { vars.init = `odd: ${val(odd)}, even: ${val(even)}`; };
    note();
    paint(odd, ODD);
    if (even) down(even);
    placed = Math.min(2, n);
    step(['init'], even ? `${w(ODD, odd.val)} is at place 1 and ${w(EVEN, even.val)} at place 2. evenHead remembers where the even places begin.` : `${w(ODD, odd.val)} is at place 1, and there is no place 2.`, { ids: ids(odd, even), tags: tags() });
    while (even && even.next) {
      const pass = tape.open(ODD, 1), from = odd, skipped = even;
      vars.loop = 'true';
      odd.next = even.next; odd = odd.next; written++; placed++;
      paint(odd, ODD);
      note();
      step(['oddLink', 'odd', 'loop'], `${w(ODD, from.val)} skips ${skipped.val} and points to ${w(ODD, odd.val)}, at the next odd place.`, { ids: ids(from, skipped, odd, odd.next), tags: tags() });
      even.next = odd.next; even = even.next; written++;
      if (even) { down(even); placed++; }
      note();
      step(['evenLink', 'even'], even ? `${w(EVEN, skipped.val)} skips ${odd.val} and points to ${w(EVEN, even.val)}, at the next even place.` : `${w(EVEN, skipped.val)} points to null, because no even place is left.`, { depth: 2, ids: ids(skipped, odd, even), tags: tags() });
      tape.close(pass);
    }
    vars.loop = 'false';
    odd.next = evenHead; written++;
    step(['join', 'loop'], evenHead ? `${w(ODD, odd.val)} is the last odd place. It points to evenHead, ${w(EVEN, evenHead.val)}.` : 'There is nothing to put behind it.', { ids: ids(odd, evenHead), tags: tags() });
    return finish(head);
  }

  // the two dummies of the code are not drawn: first has the nodes they point to
  let odd = null, even = null, place = 1;
  const first = [null, null], loose = () => [odd, even].filter(node => node && node.next), tags = node => [...node ? [tagOn('node', node, 'up', IN)] : [], ...odd ? [tagOn('odd', odd, 'down', ODD)] : [], ...even ? [tagOn('even', even, 'down', EVEN)] : []];
  step(['init', 'dummies'], `Start two empty lists, ${w(ODD, 'odd')} and ${w(EVEN, 'even')}, and put every node at the end of one.`, { tags: [tagOn('head', head, 'up', IN)] });
  for (let node = head; node; node = node.next, place++) {
    const isOdd = kind === 'value' ? node.val % 2 !== 0 : place % 2 === 1, wrong = isOdd !== (place % 2 === 1), pass = tape.open(isOdd ? ODD : EVEN, 1);
    if (isOdd) { if (odd) odd.next = node; else first[0] = node; odd = node; paint(node, ODD); } else { if (even) even.next = node; else first[1] = node; even = node; down(node); }
    if (wrong) paint(node, BAD);
    written++; placed++;
    vars.place = `place: ${place}`; vars.each = `node: ${node.val}`; vars.test = `${isOdd}`;
    step(isOdd ? ['oddLink', 'odd', 'test', 'each'] : ['evenLink', 'even', 'test', 'each'], wrong ? `${w(BAD, node.val)} is an ${isOdd ? 'odd' : 'even'} number, but it is at an ${w(BAD, `${isOdd ? 'even' : 'odd'} place`)}. This version puts it in the wrong list.`
      : kind === 'value' ? `${w(isOdd ? ODD : EVEN, node.val)} is an ${isOdd ? 'odd' : 'even'} number, so it goes at the end of ${w(isOdd ? ODD : EVEN, isOdd ? 'odd' : 'even')}.`
      : `${w(isOdd ? ODD : EVEN, node.val)} is at place ${place}, so it goes at the end of ${w(isOdd ? ODD : EVEN, isOdd ? 'odd' : 'even')}.`, { ids: ids(node, node.next), tags: tags(node), stale: loose(), bad: wrong });
    tape.close(pass);
  }
  delete vars.each; delete vars.test; delete vars.place;
  if (kind !== 'open') {
    const left = even && even.next;
    if (even) { even.next = null; written++; }
    step(['end'], left ? `${w(EVEN, even.val)} still pointed to ${left.val}, from before. Now it points to null, so the list can end there.` : even ? `${w(EVEN, even.val)} is the last node and points to null already.` : 'No node is in the even list, so there is no end to close.', { ids: ids(even, left), tags: tags(), stale: odd && odd.next ? [odd] : [] });
  }
  const bad = kind === 'open' && !!(even && even.next);
  if (odd) { odd.next = first[1]; written++; }
  if (bad) { paint(even, BAD); paint(even.next, BAD); }
  step(['join'], bad ? `${val(odd)} points to the even list, but ${w(BAD, even.val)} ${w(BAD, 'still points to')} ${even.next.val}, from before.`
    : odd && first[1] ? `${w(ODD, odd.val)}, the end of ${w(ODD, 'odd')}, points to ${w(EVEN, first[1].val)}, the start of ${w(EVEN, 'even')}.` : 'One of the lists is empty, so there is nothing to join.', { ids: ids(odd, first[1], even), tags: tags(), bad });
  return finish(first[0] || first[1]);
}
