/* Intersection of Two Linked Lists, with no drawing in this file. trace(kind, { list, other, shared }) runs the real algorithm on real
   nodes and records every step on a tape from ../shared/board.js: list and other are the nodes that only list A and only list B have,
   and shared are the ones that both run into. listing(kind) is the Java shown beside it. */
const KINDS = { swap: {}, level: {}, values: {} };

const swapJava = `class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {§root
        ListNode a = headA, b = headB;§init
        // Each pointer walks its own list, and then the other one
        while (a != b) {§loop
            a = a == null ? headB : a.next;§a
            b = b == null ? headA : b.next;§b
        }
        return a;§ret
    }
}`;
const levelJava = values => `class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {§root
        int a = length(headA), b = length(headB);§lengths
        // Skip what the longer list has more, so both ends are equally far
        for (; a > b; a--) headA = headA.next;§skipA
        for (; b > a; b--) headB = headB.next;§skipB

${values ? `        // Mistake: two different nodes can have the same value
        while (headA != null && headA.val != headB.val) {§loop` : '        while (headA != headB) {§loop'}
            headA = headA.next;§a
            headB = headB.next;§b
        }
        return headA;§ret
    }

    private int length(ListNode node) {
        int count = 0;
        for (; node != null; node = node.next) count++;§count
        return count;
    }
}`;
const listing = kind => javaLines(kind === 'swap' ? swapJava : levelJava(kind === 'values'));

/* ---- what each version costs ---- */
const TWO_AND_TWO = { worst: '1', why: 'Two lengths and two pointers, however long the lists are.' };
const COSTS = {
  swap: {
    time: { worst: 'm + n', why: 'List A has m nodes and list B has n. Each pointer walks through both lists once at most, so after about m + n rounds they have met or are both at the end.' },
    space: { worst: '1', why: 'Two pointers, however long the lists are.' }
  },
  level: { time: { worst: 'm + n', why: 'List A has m nodes and list B has n. Counting them takes m + n steps, and after that every node is visited once more at most.' }, space: TWO_AND_TWO },
  values: { time: { worst: 'm + n', why: 'The same steps as Skip the extra. It can stop sooner, but only because it takes two equal values for the same node.' }, space: TWO_AND_TWO },
  note: 'LeetCode also asks for O(m + n) time with O(1) space, and both solutions do that. A hash set with the nodes of one list would be as fast, but take O(m) space.'
};

function trace(kind, { list, other, shared }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, wide = Math.max(list.length, other.length), both = shared.length;
  // both lists end in the same column, and what they share is in the row between them
  const own = (values, row) => makeNodes(tape, values, i => ({ col: wide - values.length + i, row }));
  const A = own(list, 0), B = own(other, 2), C = makeNodes(tape, shared, i => ({ col: wide + i, row: 1 }));
  if (both) for (const part of [A, B]) if (part.length) part.at(-1).next = C[0];
  const headA = A[0] || C[0], headB = B[0] || C[0], first = C[0] || null, nodes = [...A, ...B, ...C];
  const board = { sheets: [{ cols: wide + both + 1, rows: 3, pitch: 1, print: both ? [[wide + both, NULL, 1]] : [[wide, NULL, 0], [wide, NULL, 2]] }] };
  const all = tape.open(IN, 0), ONE = LESS, TWO = GREATER, SAME = EQUAL;                 // list A is blue, list B amber, and pink is where they are equal
  let walked = 0;
  const end = row => [0, wide + both, both ? 1 : row];
  const step = (lines, say, more) => snap(lines, say, { walked, ...more });
  const paint = (a, b, lane = SAME) => nodes.forEach(node => { at[node.id].lane = node === a && a === b ? lane : node === a ? ONE : node === b ? TWO : IN; });
  const look = (a, b, names, rows = [0, 2]) => ({ ids: [a, b].filter(Boolean).map(node => node.id), tags: [tagOn(names[0], a, 'up', ONE, end(rows[0])), tagOn(names[1], b, 'down', TWO, end(rows[1]))] });
  const heads = ['headA', 'headB'];

  step(['root'], both ? 'The two lists run into the same nodes. Find the first one that they share.' : 'Find the first node that both lists share, or null if there is none.', look(headA, headB, heads));

  function finish(node, say, more) {
    const right = node === first;
    vars.ret = `${val(node)}`;
    step(['ret'], say, { bad: !right, ...more });
    tape.close(all);
    const line = [...A, ...C];
    return { kind, list, other, shared, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: node ? line.indexOf(node) : -1, right, walked };
  }

  if (kind === 'swap') {
    let a = headA, b = headB, rows = [0, 2], rounds = 0;
    const names = ['a', 'b'], note = () => { vars.init = `a: ${val(a)}, b: ${val(b)}`; paint(a, b); };
    note();
    step(['init'], `${w(ONE, 'a')} starts at headA, and ${w(TWO, 'b')} at headB.`, look(a, b, names, rows));
    while (a !== b) {
      const pass = tape.open(a && b ? IN : a ? TWO : ONE, 1), went = (name, lane, from, to, next) => `${w(lane, name)} ${!from ? `goes on with list ${next}` : to ? `moves to ${to.val}` : 'is at the end'}`;
      const [was, too] = [a, b];
      if (!a) rows[0] = 2;
      if (!b) rows[1] = 0;
      a = a ? a.next : headB; b = b ? b.next : headA;
      walked += 2; rounds++;
      note();
      vars.loop = `${was === too ? 'false' : 'true'}`;
      step(['a', 'b', 'loop'], a === b ? `${w(SAME, 'Both')} ${a ? `come to ${w(SAME, a.val)}` : 'are at the end now'}.`
        : `${went('a', ONE, was, a, 'B')}, and ${went('b', TWO, too, b, 'A')}.${a && b && a.val === b.val ? ' Equal values, but two different nodes.' : ''}`, look(a, b, names, rows));
      tape.close(pass);
    }
    vars.loop = 'false';
    return finish(a, a ? rounds ? `Both walked ${count(rounds, 'link')}, so they come to the first shared node together: ${w(SAME, a.val)}.` : `Both start on the same node, ${w(SAME, a.val)}, so the lists share all their nodes.`
      : `Both walked ${rounds} links and are at the end together, so the lists share no node.`, look(a, b, names, rows));
  }

  let a = headA, b = headB, left = list.length + both, right = other.length + both;
  const note = () => paint(a, b);
  vars.lengths = `a = ${left}, b = ${right}`;
  walked += left + right;
  note();
  step(['lengths', 'count'], `Count both: list A has ${count(left, 'node')}, and list B has ${right}.`, look(a, b, heads));
  const skips = left === right ? null : tape.open(left > right ? ONE : TWO, 1);
  for (; left > right; left--) { const was = a; a = a.next; walked++; note(); vars.skipA = `headA: ${a.val}`; vars.lengths = `a = ${left - 1}, b = ${right}`; step(['skipA'], `List A has more nodes, so ${w(ONE, 'headA')} skips ${was.val}.`, look(a, b, heads)); }
  for (; right > left; right--) { const was = b; b = b.next; walked++; note(); vars.skipB = `headB: ${b.val}`; vars.lengths = `a = ${left}, b = ${right - 1}`; step(['skipB'], `List B has more nodes, so ${w(TWO, 'headB')} skips ${was.val}.`, look(a, b, heads)); }
  if (skips) tape.close(skips);
  delete vars.skipA; delete vars.skipB;

  const values = kind === 'values', stop = () => values ? !a || a.val === b.val : a === b;
  while (!stop()) {
    const pass = tape.open(IN, 1), was = a, too = b;
    a = a.next; b = b.next; walked += 2;
    note();
    vars.loop = 'true'; vars.a = `headA: ${val(a)}`; vars.b = `headB: ${val(b)}`;
    step(['a', 'b', 'loop'], `${w(ONE, was.val)} and ${w(TWO, too.val)} are ${values ? 'not equal' : 'two different nodes'}, so both move on${a ? a === b ? `, to ${a.val}` : `, to ${a.val} and ${b.val}` : ' and are at the end'}.`, look(a, b, heads));
    tape.close(pass);
  }
  vars.loop = 'false';
  const bad = values && a !== b;
  if (bad) at[a.id].lane = at[b.id].lane = SAME;
  if (bad) step(['loop'], `Both values are ${w(SAME, a.val)}, so this version stops. But these are ${w(SAME, 'two different nodes')}.`, { ...look(a, b, heads), bad });
  return finish(a, bad ? `Wrong answer: only list A has this ${w(SAME, a.val)}. ${first ? `The first shared node is ${first.val}.` : 'The lists share no node.'}`
    : a ? values ? `Right by luck: no pair before ${w(SAME, a.val)} had the same value.` : `Now both are on the same node, ${w(SAME, a.val)}. That is the first one they share.`
    : `${values ? 'Right by luck: no pair had the same value' : 'Both are at the end, and never were on the same node'}, so the answer is null.`, look(a, b, heads));
}
