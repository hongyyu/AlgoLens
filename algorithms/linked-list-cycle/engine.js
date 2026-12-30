/* Linked List Cycle, with no drawing in this file. trace(kind, { list, pos }) runs the real algorithm on real nodes and records every step
   on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. pos is the place the last node points back to, or -1. */
const KINDS = { fast: {}, set: {}, early: {} };

const fastJava = early => `class Solution {
    public boolean hasCycle(ListNode head) {§root
        ListNode slow = head, fast = head;§init
        while (fast != null && fast.next != null) {§loop
${early ? `            // Mistake: both are still at head, so this is true at once
            if (slow == fast) return true;§meet
            slow = slow.next;§slow
            fast = fast.next.next;§fast` : `            slow = slow.next;§slow
            fast = fast.next.next;§fast
            // In a cycle, fast comes round and catches slow
            if (slow == fast) return true;§meet`}
        }
        return false;§none
    }
}`;
const setJava = `import java.util.*;

class Solution {
    public boolean hasCycle(ListNode head) {§root
        Set<ListNode> seen = new HashSet<>();§set
        for (ListNode node = head; node != null; node = node.next) {§each
            // add returns false if the node is in the set already
            if (!seen.add(node)) return true;§add
        }
        return false;§none
    }
}`;
const listing = kind => javaLines(kind === 'set' ? setJava : fastJava(kind === 'early'));

/* ---- what each version costs ---- */
const COSTS = {
  fast: {
    time: { worst: 'n', why: 'Without a cycle, fast is at the end of the n nodes after n/2 rounds. With one, it gains a node on slow in every round, so they meet within n rounds.' },
    space: { worst: '1', why: 'Two pointers, however long the list is.' }
  },
  set: {
    time: { worst: 'n', why: 'Each of the n nodes goes into the set once, and a hash set usually finds a node in one step.' },
    space: { worst: 'n', why: 'The set keeps every node it has seen, and that can be all n of them.' }
  },
  early: {
    time: { worst: '1', why: 'It ends in the first round, because both pointers still stand at head. That is fast, but it says nothing about the list.' },
    space: { worst: '1', why: 'Two pointers, like in the solution.' }
  },
  note: 'LeetCode also asks for O(1) space. Of the two solutions, only Slow and fast does that.'
};

function trace(kind, { list, pos }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, { seat, ...sheet } = ring(n, pos), nodes = makeNodes(tape, list, seat, pos);
  const board = { sheets: [{ ...sheet, pitch: pos < 0 ? 1.1 : 1 }] }, all = tape.open(IN, 0), head = nodes[0], end = [0, n], round = n - pos;
  const SLOW = LESS, FAST = GREATER, BOTH = EQUAL, place = node => nodes.indexOf(node);
  let walked = 0, kept = kind === 'set' ? 0 : 2;
  const step = (lines, say, more) => snap(lines, say, { walked, kept, ...more });
  step(['root'], 'Does this list end or go round? We can see it, but the code has to follow the links.', { tags: [tagOn('head', head, 'up', IN)] });

  function finish(answer, say, more) {
    const right = answer === pos >= 0;
    vars[answer ? kind === 'set' ? 'add' : 'meet' : 'none'] = `${answer}`;
    step([answer ? kind === 'set' ? 'add' : 'meet' : 'none'], say, { bad: !right, ...more });
    tape.close(all);
    return { kind, list, pos, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, walked, kept };
  }

  if (kind === 'set') {
    board.sheets.push({ name: 'seen', cols: Math.max(n, 3), start: 1 });
    const seen = new Set();
    vars.set = 'empty';
    step(['set'], 'Remember every node in a set. If one comes twice, the list goes round.', { on: 1, tags: [tagOn('head', head, 'up', IN)] });
    for (let node = head; node; node = node.next) {
      const pass = tape.open(FAST, 1), tags = [tagOn('node', node, 'up', FAST)];
      vars.each = `node: ${node.val}`;
      if (seen.has(node)) {
        at[node.id].lane = BOTH;
        const twin = nodes.length + place(node);                // its copy on the sheet in front
        at[twin].lane = BOTH;
        step(['add', 'each'], `The link from ${nodes[n - 1].val} leads to ${w(BOTH, node.val)}, and that node is ${w(BOTH, 'in the set already')}.`, { ids: [node.id, twin], tags });
        tape.close(pass);
        return finish(true, `The list goes round, so there is a cycle. The set had to hold ${kept === 1 ? 'the only node' : `all ${kept} nodes`}.`, { ids: [node.id, twin], tags });
      }
      seen.add(node);
      kept++; walked++;
      const id = tape.copy(node.id);
      Object.assign(at[id], { sheet: 1, col: seen.size - 1, row: 0, lane: SLOW, gone: false });
      for (const { id } of seen) at[id].lane = SLOW;
      at[node.id].lane = FAST;
      vars.set = `${count(seen.size, 'node')}`;
      step(['add', 'each'], `${w(FAST, node.val)} is new, so it goes into the ${w(SLOW, 'set')}.`, { ids: [node.id, id], tags });
      tape.close(pass);
      at[node.id].lane = SLOW;
    }
    delete vars.each;
    return finish(false, `The list ends after ${nodes[n - 1].val}, and no node came twice. There is no cycle.`);
  }

  let slow = head, fast = head;
  const look = more => ({ ids: [slow, fast].filter(Boolean).map(node => node.id), tags: [tagOn('slow', slow, 'up', SLOW), tagOn('fast', fast, 'up', FAST, end)], ...more });
  const paint = () => nodes.forEach(node => { at[node.id].lane = node === slow && slow === fast ? BOTH : node === slow ? SLOW : node === fast ? FAST : IN; });
  const note = () => { vars.init = `slow: ${val(slow)}, fast: ${val(fast)}`; paint(); };
  note();
  step(['init'], `${w(SLOW, 'slow')} takes one link at a time and ${w(FAST, 'fast')} takes two. Both start at head.`, look());
  while (fast && fast.next) {
    const pass = tape.open(FAST, 1);
    vars.loop = 'true';
    if (kind === 'early') {
      step(['meet', 'loop'], `${w(BOTH, 'slow and fast')} are on the same node, but only because they ${w(BOTH, 'have not moved yet')}.`, look({ bad: true }));
      tape.close(pass);
      return finish(true, pos < 0 ? `Wrong answer: true. But the list ${w(BOTH, 'ends')} after ${nodes[n - 1].val}.` : `Right by luck: this version says true for ${w(BOTH, 'every')} list with two nodes or more.`, look());
    }
    slow = slow.next; fast = fast.next.next; walked += 3;
    note();
    // how far fast still is behind slow, once both are in the ring
    const behind = pos >= 0 && place(slow) >= pos && place(fast) >= pos ? (place(slow) - place(fast) + round) % round : 0;
    step(['slow', 'fast', 'loop'], slow === fast ? `${w(BOTH, 'Both')} come to ${w(BOTH, slow.val)}: slow with one link, and fast with two.`
      : `${w(SLOW, 'slow')} moves to ${slow.val} and ${w(FAST, 'fast')} ${fast ? `to ${fast.val}` : 'past the end'}.${behind ? ` fast is ${count(behind, 'node')} behind, and gains one every round.` : ''}`, look());
    if (slow === fast) {
      tape.close(pass);
      return finish(true, `They can only be on the ${w(BOTH, 'same node')} again if fast went round. There is a cycle.`, look());
    }
    tape.close(pass);
  }
  delete vars.loop;
  return finish(false, `${fast ? `${w(FAST, fast.val)} is the last node` : `${w(FAST, 'fast')} is past the end`}, so the list does end. There is no cycle.`, look());
}
