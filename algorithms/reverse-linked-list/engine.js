/* Reverse Linked List, with no drawing in this file. trace(kind, { list }) runs the real algorithm on real nodes and records every step
   on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { loop: {}, calls: { calls: true }, lost: {}, left: { calls: true } };

const loopJava = lost => `class Solution {
    public ListNode reverseList(ListNode head) {§root
        ListNode prev = null, cur = head;§init
        while (cur != null) {§loop
${lost ? '' : `            // Save the rest of the list before the link to it goes
            ListNode next = cur.next;§save
`}            cur.next = prev;§turn
            prev = cur;§prev
${lost ? `            // Mistake: cur.next points back already, so the rest is lost
            cur = cur.next;§cur` : '            cur = next;§cur'}
        }
        return prev;§ret
    }
}`;
const callsJava = left => `class Solution {
    public ListNode reverseList(ListNode head) {§root
        if (head == null || head.next == null) return head;§base

        // The rest comes back reversed, and head.next is its last node
        ListNode newHead = reverseList(head.next);§call
        head.next.next = head;§turn
${left ? '        // Mistake: head still points forward as well' : '        head.next = null;§cut'}
        return newHead;§ret
    }
}`;
const listing = kind => javaLines(KINDS[kind].calls ? callsJava(kind === 'left') : loopJava(kind === 'lost'));

/* ---- what each version costs ---- */
const COSTS = {
  loop: {
    time: { worst: 'n', why: 'There is one round for each of the n nodes, and each round turns one link.' },
    space: { worst: '1', why: 'Only prev, cur and next, however long the list is.' }
  },
  calls: {
    time: { worst: 'n', why: 'There is one call for each of the n nodes, and each call turns one link on the way back.' },
    space: { worst: 'n', why: "No call can end before the rest of the list is reversed, so all n are open at once. LeetCode's limit of 5,000 nodes is fine, but 100,000 overflow Java's default call stack." }
  },
  lost: {
    time: { worst: '1', why: 'It stops after one round, however long the list is, because the link it follows points back already. That is fast, but everything behind the first node is lost.' },
    space: { worst: '1', why: 'Only prev and cur.' }
  },
  left: {
    time: { worst: 'n', why: 'The same calls as in the solution. But going through the list afterwards never ends, because its last two nodes point at each other.' },
    space: { worst: 'n', why: 'All n calls are open at once, like in the solution.' }
  },
  note: 'LeetCode also asks for both ways. They take the same time, but only the loop does it with O(1) space.'
};

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, nodes = makeNodes(tape, list, i => ({ col: i + 1 }));
  const board = { sheets: [{ cols: n + 2, print: [[0, NULL, 0], [n + 1, NULL, 0]] }] }, all = tape.open(IN, 0), head = nodes[0];
  const NEW = LESS, CUR = GREATER, BAD = EQUAL;                 // blue is reversed, amber is at work, pink is what a mistake breaks
  const paint = (node, lane) => { at[node.id].lane = lane; };
  let turned = 0, open = 1, deep = 1;
  const step = (lines, say, more) => snap(lines, say, { turned, open, ...more });

  step(['root'], n > 1 ? `Turn round every link of a list with ${n} nodes, so that the last node comes first.` : 'A list with one node is its own reverse. The code still has to get that right.', { tags: [tagOn('head', head, 'down', IN)] });

  // the new list from left to right, and what cannot be reached from its head
  function finish(newHead) {
    const { list: found, back } = follow(newHead), lost = nodes.filter(node => !found.includes(node)), right = !back && !lost.length;
    found.forEach((node, i) => { at[node.id].col = i + 1; paint(node, node === back || back && node === found.at(-1) ? BAD : NEW); });
    lost.forEach((node, i) => { at[node.id].col = found.length + 1 + i; paint(node, BAD); });
    vars.ret = `${val(newHead)}`;
    step(['ret'], back ? `Wrong answer: after ${w(BAD, found.at(-1).val)} the list goes back to ${w(BAD, back.val)}, so it never ends.`
      : lost.length ? `Wrong answer: only ${val(newHead)} comes back. The other ${count(lost.length, 'node is', 'nodes are')} ${w(BAD, 'lost')}.`
      : ['lost', 'left'].includes(kind) ? 'Right by luck: a list with one node has no link to lose.' : n > 1 ? 'Done. Read from the new head, the list is reversed.' : 'Done. One node stays as it is.',
      { tags: [tagOn('head', newHead, 'down', NEW)], bad: !right });
    tape.close(all);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: { list: found.map(val), back: back ? found.indexOf(back) : -1 }, right, turned, deep };
  }

  if (!KINDS[kind].calls) {
    let prev = null, cur = head;
    const end = [0, n + 1], tags = next => [tagOn('prev', prev, 'down', NEW), tagOn('cur', cur, 'up', CUR, end), ...next === undefined ? [] : [tagOn('next', next, 'down', IN, end)]];
    vars.init = `prev: ${val(prev)}`; vars.loop = `cur: ${val(cur)}`;
    step(['init'], `${w(CUR, 'cur')} starts at head. ${w(NEW, 'prev')} starts as null, because nothing comes before the first node.`, { tags: tags() });
    while (cur) {
      const pass = tape.open(CUR, 1), next = cur.next, here = cur, ids = [cur, next, prev].filter(Boolean).map(node => node.id);
      paint(cur, CUR);
      if (kind !== 'lost') {
        vars.save = `next: ${val(next)}`;
        step(['save', 'loop'], next ? `Save ${next.val} as next. The link to it is about to go.` : `${w(CUR, cur.val)} is the last node, so next is null.`, { ids, tags: tags(next) });
      }
      cur.next = prev;
      turned++;
      const bad = kind === 'lost' && !!next;
      if (bad) for (let node = next; node; node = node.next) paint(node, BAD);
      step(kind === 'lost' ? ['turn', 'loop'] : ['turn'], bad ? `${w(CUR, cur.val)} points to null now. That was the only link to ${w(BAD, next.val)}, so the rest is ${w(BAD, 'lost')}.`
        : prev ? `Turn the link: ${w(CUR, cur.val)} points back to ${w(NEW, prev.val)} now.` : `${w(CUR, cur.val)} will be the last node, so it points to null now.`, { depth: 2, ids, bad, tags: tags(kind === 'lost' ? undefined : next) });
      paint(cur, NEW);
      prev = cur;
      cur = kind === 'lost' ? cur.next : next;
      delete vars.save;
      vars.init = `prev: ${val(prev)}`; vars.loop = `cur: ${val(cur)}`;
      step(['prev', 'cur'], cur ? `Both move on: ${w(NEW, 'prev')} to ${prev.val}, and ${w(CUR, 'cur')} to ${cur.val}.`
        : bad ? `${w(CUR, 'cur')} follows the turned link to null, so the loop ends after one node.` : `${w(NEW, 'prev')} moves to ${here.val}, and ${w(CUR, 'cur')} is null, so every link is turned.`, { depth: 2, ids, tags: tags() });
      tape.close(pass);
    }
    delete vars.loop;
    return finish(prev);
  }

  // every call waits for the one it makes, so the bars of the timeline lie inside each other
  function reverse(node, depth) {
    const bar = tape.open(depth % 2 ? CUR : NEW, depth + 1), i = nodes.indexOf(node), rest = node.next, part = { 0: [[CUR, i + 1, n + 1]] };
    open = depth + 1; deep = Math.max(deep, open);
    vars.root = `head: ${node.val}`;
    if (!rest) {
      paint(node, NEW);
      if (!depth) turned++;
      step(['base', 'root'], `${w(NEW, node.val)} is the last node. On its own it is reversed already, so it comes back as newHead.`, { depth: depth + 1, ids: [node.id], tags: [tagOn('head', node, 'up', CUR)], trays: part });
      tape.close(bar);
      return node;
    }
    step(['call', 'root'], `reverseList(${node.val}) first has the rest reversed, from ${rest.val} on. ${depth ? 'It waits for that too.' : 'It waits until that is done.'}`, { depth: depth + 1, ids: [node.id, rest.id], tags: [tagOn('head', node, 'up', CUR)], trays: part });
    const newHead = reverse(rest, depth + 1), tags = [tagOn('head', node, 'up', CUR), tagOn('newHead', newHead, 'down', NEW)], ids = [node.id, rest.id];
    open = depth + 1;
    vars.root = `head: ${node.val}`; vars.call = `newHead: ${newHead.val}`;
    paint(node, CUR);
    rest.next = node;
    turned++;
    const bad = kind === 'left' && !depth;
    if (bad) { paint(node, BAD); paint(rest, BAD); }
    step(kind === 'left' ? ['turn', 'ret'] : ['turn'], kind !== 'left' ? `Back in the call for ${w(CUR, node.val)}. The next node, ${w(NEW, rest.val)}, points back to it now.`
      : bad ? `${w(BAD, rest.val)} points back to ${w(BAD, node.val)}, but ${node.val} ${w(BAD, 'still points to')} ${rest.val}, and no other call will change that.`
      : `${w(NEW, rest.val)} points back to ${w(CUR, node.val)}, and ${node.val} still points to ${rest.val}. The call before this one turns that link.`, { depth: depth + 1, ids, bad, tags });
    if (kind !== 'left') {
      node.next = null;
      if (!depth) turned++;
      paint(node, NEW);
      step(['cut', 'ret'], `${w(NEW, node.val)} lets go of ${rest.val} and is the last node for now. ${depth ? 'Go back one call.' : 'That was the first call.'}`, { depth: depth + 1, ids, tags });
    }
    if (!bad) paint(node, NEW);
    tape.close(bar);
    return newHead;
  }
  const newHead = reverse(head, 0);
  delete vars.root; delete vars.call;
  return finish(newHead);
}
