/* Linked List Cycle II, with no drawing in this file. trace(kind, { list, pos }) runs the real algorithm on real nodes and records every
   step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. pos is the place the last node points back to, or -1. */
const KINDS = { fast: {}, set: {}, early: {} };

const fastJava = early => `class Solution {
    public ListNode detectCycle(ListNode head) {§root
        ListNode slow = head, fast = head;§init
        while (fast != null && fast.next != null) {§loop
            slow = slow.next;§slow
            fast = fast.next.next;§fast
${early ? `            // Mistake: they meet in the cycle, but not always at its first node
            if (slow == fast) return slow;§meet` : `            if (slow == fast) {§meet
                // From head and from here it is equally far to where the cycle begins
                ListNode start = head;§start
                while (start != slow) {§walk
                    start = start.next;§both
                    slow = slow.next;§also
                }
                return start;§ret
            }`}
        }
        return null;§none
    }
}`;
const setJava = `import java.util.*;

class Solution {
    public ListNode detectCycle(ListNode head) {§root
        Set<ListNode> seen = new HashSet<>();§set
        for (ListNode node = head; node != null; node = node.next) {§each
            // The first node that comes twice is where the cycle begins
            if (!seen.add(node)) return node;§add
        }
        return null;§none
    }
}`;
const listing = kind => javaLines(kind === 'set' ? setJava : fastJava(kind === 'early'));

/* ---- what each version costs ---- */
const COSTS = {
  fast: {
    time: { worst: 'n', why: 'If the n nodes have a cycle, slow and fast meet within n rounds. The walk to where it begins takes fewer than n more.' },
    space: { worst: '1', why: 'Three pointers, however long the list is.' }
  },
  set: {
    time: { worst: 'n', why: 'Each of the n nodes goes into the set once, and a hash set usually finds a node in one step.' },
    space: { worst: 'n', why: 'The set keeps every node it has seen, and that can be all n of them.' }
  },
  early: {
    time: { worst: 'n', why: 'slow and fast meet within n rounds, like in the solution. It only leaves out the walk to where the cycle begins.' },
    space: { worst: '1', why: 'Two pointers, however long the list is.' }
  },
  note: 'LeetCode also asks for O(1) space. Of the two solutions, only Slow and fast does that.'
};

function trace(kind, { list, pos }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, { seat, ...sheet } = ring(n, pos), nodes = makeNodes(tape, list, seat, pos);
  const board = { sheets: [{ ...sheet, pitch: pos < 0 ? 1.1 : 1 }] }, all = tape.open(IN, 0), head = nodes[0], end = [0, n], round = n - pos, first = nodes[pos] || null;
  const SLOW = LESS, FAST = GREATER, BOTH = EQUAL, place = node => nodes.indexOf(node);
  let walked = 0, kept = kind === 'set' ? 0 : 2;
  const step = (lines, say, more) => snap(lines, say, { walked, kept, ...more });
  step(['root'], pos < 0 ? 'Find the first node of the cycle, or null if the list ends.' : `Find the first node of the cycle. We can see it is ${first.val}. The code has to follow the links.`, { tags: [tagOn('head', head, 'up', IN)] });

  function finish(node, line, say, more) {
    const right = node === first;
    vars[line] = val(node) + '';
    step([line], say, { bad: !right, ...more });
    tape.close(all);
    return { kind, list, pos, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: node ? place(node) : -1, right, walked, kept };
  }

  if (kind === 'set') {
    board.sheets.push({ name: 'seen', cols: Math.max(n, 3), start: 1 });
    const seen = new Set();
    vars.set = 'empty';
    step(['set'], 'Remember every node in a set. The first one that comes twice is where the cycle begins.', { on: 1, tags: [tagOn('head', head, 'up', IN)] });
    for (let node = head; node; node = node.next) {
      const pass = tape.open(FAST, 1), tags = [tagOn('node', node, 'up', FAST)];
      vars.each = `node: ${node.val}`;
      if (seen.has(node)) {
        const twin = nodes.length + place(node);                // its copy on the sheet in front
        at[node.id].lane = at[twin].lane = BOTH;
        step(['add', 'each'], `The link from ${nodes[n - 1].val} leads to ${w(BOTH, node.val)}, and that node is ${w(BOTH, 'in the set already')}.`, { ids: [node.id, twin], tags });
        tape.close(pass);
        return finish(node, 'add', `So the cycle begins at ${w(BOTH, node.val)}. The set had to hold ${kept === 1 ? 'the only node' : `all ${kept} nodes`}.`, { ids: [node.id, twin], tags });
      }
      seen.add(node);
      kept++; walked++;
      const id = tape.copy(node.id);
      Object.assign(at[id], { sheet: 1, col: seen.size - 1, row: 0, lane: SLOW, gone: false });
      at[node.id].lane = FAST;
      vars.set = `${count(seen.size, 'node')}`;
      step(['add', 'each'], `${w(FAST, node.val)} is new, so it goes into the ${w(SLOW, 'set')}.`, { ids: [node.id, id], tags });
      tape.close(pass);
      at[node.id].lane = SLOW;
    }
    delete vars.each;
    return finish(null, 'none', `The list ends after ${nodes[n - 1].val}, and no node came twice. There is no cycle.`);
  }

  let slow = head, fast = head, start = null, rounds = 0;
  const look = more => ({
    ids: [slow, start || fast].filter(Boolean).map(node => node.id),
    tags: [tagOn('slow', slow, 'up', SLOW), start ? tagOn('start', start, 'up', FAST) : tagOn('fast', fast, 'up', FAST, end)], ...more
  });
  const paint = () => { const other = start || fast; nodes.forEach(node => { at[node.id].lane = node === slow && slow === other ? BOTH : node === slow ? SLOW : node === other ? FAST : IN; }); };
  const note = () => { vars.init = `slow: ${val(slow)}, fast: ${val(fast)}`; paint(); };
  note();
  step(['init'], `${w(SLOW, 'slow')} takes one link at a time and ${w(FAST, 'fast')} takes two. Both start at head.`, look());
  while (fast && fast.next) {
    const pass = tape.open(FAST, 1);
    slow = slow.next; fast = fast.next.next; walked += 3; rounds++;
    note();
    step(['slow', 'fast', 'loop'], slow === fast ? `${w(BOTH, 'Both')} come to ${w(BOTH, slow.val)}, after ${count(rounds, 'round')}.` : `${w(SLOW, 'slow')} moves to ${slow.val} and ${w(FAST, 'fast')} ${fast ? `to ${fast.val}` : 'past the end'}.`, look());
    tape.close(pass);
    if (slow !== fast) continue;

    if (kind === 'early') return finish(slow, 'meet', slow === first ? `Right by luck: here they meet on the first node of the cycle, ${w(SLOW, slow.val)}.` : `Wrong answer: they meet on ${w(BOTH, slow.val)}, but the cycle ${w(BOTH, 'begins')} at ${first.val}.`, look());
    vars.meet = 'true';
    const laps = rounds / round;
    step(['meet'], `${w(FAST, 'fast')} took ${count(rounds, 'link')} more than ${w(SLOW, 'slow')}. They met, so that is ${laps === 1 ? 'one whole lap' : `${laps} whole laps`} of the cycle.`, look());
    const walk = tape.open(SLOW, 1);
    start = head; kept = 3;
    paint();
    vars.start = `start: ${start.val}`;
    step(['start'], pos ? `slow is ${rounds} links from head. So ${w(FAST, 'head')} and ${w(SLOW, 'slow')} have equally far to where the cycle begins.` : `slow is ${count(rounds, 'link')} from head as well, so it is back at head: there the cycle begins.`, look());
    while (start !== slow) {
      start = start.next; slow = slow.next; walked += 2;
      vars.start = `start: ${start.val}`; vars.walk = `slow: ${slow.val}`;
      paint();
      step(['both', 'also', 'walk'], start === slow ? `${w(BOTH, 'Both')} come to ${w(BOTH, start.val)}.` : `Both take one link: ${w(FAST, 'start')} to ${start.val}, and ${w(SLOW, 'slow')} to ${slow.val}.`, look({ depth: 2 }));
    }
    tape.close(walk);
    delete vars.walk;
    return finish(start, 'ret', `They meet where the cycle begins, at ${w(BOTH, start.val)}.`, look());
  }
  return finish(null, 'none', `${fast ? `${w(FAST, fast.val)} is the last node` : `${w(FAST, 'fast')} is past the end`}, so the list does end. There is no cycle.`, look());
}
