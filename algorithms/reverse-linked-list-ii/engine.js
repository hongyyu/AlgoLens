/* Reverse Linked List II, with no drawing in this file. trace(kind, { list, left, right }) runs the real algorithm on real nodes and
   records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { front: {}, turn: {}, open: {} };

const frontJava = `class Solution {
    public ListNode reverseBetween(ListNode head, int left, int right) {§root
        ListNode dummy = new ListNode(0, head), before = dummy;§dummy
        for (int i = 1; i < left; i++) before = before.next;§walk
        ListNode first = before.next;§first

        for (int i = left; i < right; i++) {§loop
            // The node after first goes to the front of the part
            ListNode moved = first.next;§take
            first.next = moved.next;§skip
            moved.next = before.next;§point
            before.next = moved;§link
        }
        return dummy.next;§ret
    }
}`;
const turnJava = open => `class Solution {
    public ListNode reverseBetween(ListNode head, int left, int right) {§root
        ListNode dummy = new ListNode(0, head), before = dummy;§dummy
        for (int i = 1; i < left; i++) before = before.next;§walk

        ListNode first = before.next, prev = null, cur = first;§first
        for (int i = left; i <= right; i++) {§loop
            ListNode next = cur.next;§save
            cur.next = prev;§turn
            prev = cur;§prev
            cur = next;§cur
        }

${open ? `        // Mistake: before still points to first
        first.next = cur;§back` : `        // Join both ends again
        before.next = prev;§link
        first.next = cur;§back`}
        return dummy.next;§ret
    }
}`;
const listing = kind => javaLines(kind === 'front' ? frontJava : turnJava(kind === 'open'));

/* ---- what each version costs ---- */
const FEW_POINTERS = { worst: '1', why: 'A dummy node and a few pointers, however long the list is.' };
const COSTS = {
  front: { time: { worst: 'n', why: 'It walks to left, goes on to right and stops there, so it never takes more than n steps. Every node that moves to the front needs three new links.' }, space: FEW_POINTERS },
  turn: { time: { worst: 'n', why: 'It walks to left, goes on to right and stops there, so it never takes more than n steps. Every node of the part gets one new link, and two more join both ends.' }, space: FEW_POINTERS },
  open: { time: { worst: 'n', why: 'The same steps as Turn and join. Only one of the two links that join the ends is missing.' }, space: FEW_POINTERS },
  note: 'LeetCode also asks for a single pass, and both solutions do that. For every node, Move to the front writes three links and Turn and join only one.'
};

function trace(kind, { list, left, right: to }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NEW = LESS, CUR = GREATER, BAD = EQUAL;
  const [dummy, ...nodes] = makeNodes(tape, [0, ...list]), head = nodes[0];
  const board = { sheets: [{ cols: n + 2, print: [[n + 1, NULL, 0]] }] }, all = tape.open(IN, 0), part = { 0: [[CUR, left, to + 1]] };
  let written = 0;
  const own = tagOn('dummy', dummy, 'down', IN), step = (lines, say, more) => snap(lines, say, { written, trays: part, ...more, tags: [...(more?.tags || []), ...(vars.dummy ? [own] : [])] });
  const seat = first => follow(first).list.forEach((node, i) => { at[node.id].col = i; });
  const paint = (node, lane) => { if (node) at[node.id].lane = lane; }, ids = (...list) => list.filter(Boolean).map(node => node.id);
  at[dummy.id].gone = true;                                     // the code makes it in the next step

  step(['root'], left === to ? `Reverse only place ${left}. That is one node, so nothing should change.` : `Reverse only the part from place ${left} to place ${to}.`, { tags: [tagOn('head', head, 'up', IN)] });
  let before = dummy;
  at[dummy.id].gone = false;
  vars.dummy = 'before: dummy';
  step(['dummy'], 'A dummy node goes in front. With it, a part that begins at place 1 is no special case.', { ids: ids(dummy, head), tags: [tagOn('before', before, 'up', IN)] });
  for (let i = 1; i < left; i++) {
    before = before.next;
    vars.dummy = `before: ${before.val}`; vars.walk = `i = ${i}`;
    step(['walk'], `before walks to ${before.val}${i === left - 1 ? ', the node in front of the part' : ''}.`, { ids: ids(before, before.next), tags: [tagOn('before', before, 'up', IN)] });
  }
  delete vars.walk;
  const first = before.next;

  function finish() {
    const { list: found, back } = follow(dummy.next), lost = nodes.filter(node => !found.includes(node)), right = !lost.length, answer = found.map(val);
    seat(dummy);
    lost.forEach((node, i) => { at[node.id].col = found.length + 1 + i; });
    nodes.forEach((node, i) => paint(node, lost.includes(node) ? BAD : i >= left - 1 && i < to ? NEW : DONE));
    for (const key of ['loop', 'save', 'take', 'first']) delete vars[key];
    vars.ret = `${val(dummy.next)}`;
    step(['ret'], !right ? `Wrong answer: ${count(lost.length, 'node is', 'nodes are')} ${w(BAD, 'lost')}. No link leads to ${lost.length === 1 ? 'it' : 'them'} any more.`
      : kind === 'open' ? 'Right by luck: a part with one node stays joined.' : left === to ? 'Done. The list has not changed.' : to - left === n - 1 ? `Done. The whole list is ${w(NEW, 'reversed')}.` : `Done. Places ${left} to ${to} are ${w(NEW, 'reversed')}, and the rest is as it was.`,
      { tags: [tagOn('head', dummy.next, 'up', IN)], trays: { 0: right ? [[NEW, left, to + 1]] : [] }, bad: !right });
    tape.close(all);
    return { kind, list, left, right: to, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, ends: !back, correct: right, written };
  }

  if (kind === 'front') {
    const tags = moved => [tagOn('before', before, 'up', IN), tagOn('first', first, 'up', CUR), ...moved ? [tagOn('moved', moved, 'up', NEW)] : []];
    paint(first, CUR);
    vars.first = `first: ${first.val}`;
    step(['first'], `${w(CUR, 'first')} is ${first.val}, the node at place ${left}. ${left === to ? 'It is the whole part, so nothing has to move.' : 'It will end up at the back of the part.'}`, { ids: ids(before, first), tags: tags() });
    for (let i = left; i < to; i++) {
      const pass = tape.open(NEW, 1), moved = first.next, was = before.next;
      vars.loop = `i = ${i}`; vars.take = `moved: ${moved.val}`;
      paint(moved, NEW);
      const near = ids(before, was, first, moved, moved.next);
      step(['take', 'loop'], `The node after ${w(CUR, 'first')} is ${w(NEW, moved.val)}. It goes to the front of the part.`, { ids: near, tags: tags(moved) });
      first.next = moved.next; written++;
      step(['skip'], `${w(CUR, first.val)} lets go of ${moved.val} and points to ${val(first.next)}.`, { depth: 2, ids: near, tags: tags(moved) });
      moved.next = before.next; written++;
      step(['point'], `${w(NEW, moved.val)} points to ${was.val}, the front of the part until now.`, { depth: 2, ids: near, tags: tags(moved) });
      before.next = moved; written++;
      seat(dummy);
      step(['link'], `${before === dummy ? 'The dummy' : before.val} points to ${w(NEW, moved.val)}, so ${moved.val} is the new front.`, { depth: 2, ids: near, tags: tags(moved) });
      tape.close(pass);
    }
    return finish();
  }

  let prev = null, cur = first;
  const tags = () => [tagOn('before', before, 'up', IN), ...prev ? [tagOn('prev', prev, 'up', NEW)] : [], tagOn('cur', cur, 'up', CUR, [0, n + 1])];
  paint(first, CUR);
  vars.first = `prev: null, cur: ${val(cur)}`;
  step(['first'], `first is ${w(CUR, first.val)}, the node at place ${left}. The links of the part are turned from here on.`, { ids: ids(before, first), tags: tags() });
  const turns = tape.open(CUR, 1);
  for (let i = left; i <= to; i++) {
    const next = cur.next, here = cur, was = prev;
    cur.next = prev; written++;
    paint(cur, NEW);
    prev = cur; cur = next;
    if (i < to) paint(cur, CUR);
    vars.loop = `i = ${i}`; vars.save = `next: ${val(next)}`; vars.first = `prev: ${val(prev)}, cur: ${val(cur)}`;
    step(['turn', 'loop', 'save', 'prev', 'cur'], was ? `Turn the link: ${w(NEW, here.val)} points back to ${was.val} now.` : `${w(NEW, here.val)} points to null for now. It will be the last node of the part.`, { ids: ids(before, was, here, next), tags: tags() });
  }
  tape.close(turns);
  delete vars.loop; delete vars.save;
  const joins = tape.open(NEW, 1), near = ids(before, first, prev, cur);
  if (kind === 'turn') {
    before.next = prev; written++;
    step(['link'], `${before === dummy ? 'The dummy' : before.val} points to ${w(NEW, prev.val)}, the front of the turned part.`, { ids: near, tags: tags() });
  }
  first.next = cur; written++;
  const bad = kind === 'open' && prev !== first;
  if (bad) for (let node = prev; node !== first; node = node.next) paint(node, BAD);
  step(['back'], bad ? `${w(NEW, first.val)} points to ${val(cur)}, but ${before === dummy ? 'the dummy' : before.val} still points to ${first.val}. The front of the part is ${w(BAD, 'lost')}.`
    : `${w(NEW, first.val)} points to ${val(cur)}, so ${cur ? 'the rest of the list is joined again' : 'the list ends there'}.`, { ids: near, tags: tags(), bad });
  tape.close(joins);
  return finish();
}
