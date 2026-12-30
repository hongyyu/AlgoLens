/* Lowest Common Ancestor of a Binary Tree III, with no drawing in this file. trace(kind, { list, p, q }) runs the real algorithm on the tree that LeetCode
   writes as this list, for the nodes with the numbers p and q, and records every step on a tape from ../shared/board.js. listing(kind) is the Java
   shown beside it. */
const KINDS = { two: {}, set: {}, step: {}, above: {} };

const twoJava = `class Solution {
    public Node lowestCommonAncestor(Node p, Node q) {§root
        Node a = p, b = q;§start
        while (a != b) {§loop
            // From the root, each goes on where the other one started
            a = a == null ? q : a.parent;§a
            b = b == null ? p : b.parent;§b
        }
        return a;§ret
    }
}`;
const stepJava = `class Solution {
    public Node lowestCommonAncestor(Node p, Node q) {§root
        Node a = p, b = q;§start
        while (a != b) {§loop
            // Mistake: if one of them starts lower, they pass each other
            a = a.parent;§a
            b = b.parent;§b
        }
        return a;§ret
    }
}`;
const setJava = kind => `import java.util.*;

class Solution {
    public Node lowestCommonAncestor(Node p, Node q) {§root
        Set<Node> way = new HashSet<>();§way
${kind === 'above' ? `        // Mistake: p can be the answer itself
        for (Node node = p.parent; node != null; node = node.parent) way.add(node);§up` : `        for (Node node = p; node != null; node = node.parent) way.add(node);§up`}
        while (!way.contains(q)) q = q.parent;§climb
        return q;§ret
    }
}`;
const listing = kind => javaLines(kind === 'two' ? twoJava : kind === 'step' ? stepJava : setJava(kind));

const meet = (a, b) => wayUp(b).find(node => wayUp(a).includes(node));

function trace(kind, { list, p, q }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), pair = kind === 'two' || kind === 'step', above = kind === 'above', nodes = treeOf(list), tree = makeTree(tape, 0, nodes), [a, b] = [p, q].map(v => nodes.find(({ val }) => val === v)), want = meet(a, b);
  const board = { sheets: [{ name: 'root', ...tree.room }] }, marks = [{ name: 'p', id: a.id, side: 'up', lane: IN }, { name: 'q', id: b.id, side: 'up', lane: IN }];
  const met = new Set;                                // all nodes that were visited
  let moves = 0, trail = [], shade = KEPT;
  // the lines of the tree lead up here, because a node only knows the one above it
  const step = (lines, say, more) => snap(lines, say, { moves, known: met.size, tags: marks, edges: nodes.flatMap(node => node.up ? [[node.id, node.up.id, trail.includes(node) && trail.includes(node.up) ? shade : IN, true]] : []), ...more });
  const end = more => { tape.close(whole); return { kind, list, p, q, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, broken: false, moves, ...more }; }, name = node => node ? node.val : 'null';
  function finish(answer) {
    const right = answer === want, way = [...wayUp(a).slice(0, wayUp(a).indexOf(want) + 1), ...wayUp(b).slice(0, wayUp(b).indexOf(want) + 1)];
    for (const key of Object.keys(vars)) delete vars[key];
    vars.ret = `${name(answer)}`;
    trail = way;
    shade = KEPT;
    nodes.forEach(node => { at[node.id].lane = way.includes(node) ? KEPT : IN; });
    if (!right) at[answer.id].lane = BAD;
    step(['ret'], right ? `${kind === 'step' ? 'Right by luck: both started on the same level. ' : above ? 'Right by luck: p was not the answer. ' : 'Done. '}The ways up from ${p} and ${q} meet at ${w(KEPT, want.val)}.` : `Wrong answer: ${w(BAD, answer.val)}. The ways up from ${p} and ${q} meet at ${w(KEPT, want.val)}.`, { bad: !right });
    return end({ answer: answer.val, right });
  }

  step(['root'], `Every node knows its parent here. Where do the ways up from ${p} and ${q} meet?`);

  if (pair) {
    let x = a, y = b, told = false;
    const two = kind === 'two', uneven = a.deep !== b.deep;
    // both pointers, of which one can be past the root
    const show = (lane = NOW) => {
      for (const node of [x, y]) if (node) met.add(node);
      nodes.forEach(node => { at[node.id].lane = node === x || node === y ? lane : met.has(node) ? DONE : IN; });
      vars.a = `a = ${name(x)}`; vars.b = `b = ${name(y)}`;
      return [...marks, ...[['a', x], ['b', y]].flatMap(([name, node]) => node ? [{ name, id: node.id, side: 'down', lane: NOW }] : [])];
    };
    step(['start'], `${w(NOW, 'a')} starts at ${p} and ${w(NOW, 'b')} at ${q}. Both go up at the same time.`, { tags: show(), ids: [x.id, y.id] });
    while (x !== y) {
      if (!two && (!x || !y)) {
        const gone = !x ? 'a' : 'b';
        nodes.forEach(node => { if (node === x || node === y) at[node.id].lane = BAD; });
        step([gone, 'loop'], `${w(BAD, gone)} is null and has no parent, so Java stops with ${w(BAD, 'an error')}.`, { tags: show(BAD), bad: true, ids: tree.ids });
        tape.calls.at(-1).lane = BAD;
        return end({ answer: null, right: false, broken: true });
      }
      const bar = tape.open(NOW, 1), over = [!x, !y];
      x = x ? x.up : b; y = y ? y.up : a;
      moves++;
      const odd = !two && uneven && !told && (!x || !y), tags = show(odd ? BAD : NOW), goes = (one, node) => node ? `${w(NOW, one)} goes up to ${node.val}` : `${w(NOW, one)} passes the root and is null`;
      if (odd) { told = true; bar.lane = BAD; }
      const say = x === y ? `Both are at ${w(NOW, x.val)} now, so this is where the ways meet.` : over[0] ? `${w(NOW, 'a')} goes on at ${q}, where b started. ${goes('b', y)}.` : over[1] ? `${w(NOW, 'b')} goes on at ${p}, where a started. ${goes('a', x)}.`
        : odd ? `${w(BAD, x ? 'b' : 'a')} has passed the root, and ${x ? 'a' : 'b'} is still at ${name(x || y)}. So they have ${w(BAD, 'passed each other')}.` : `${goes('a', x)}, and ${goes('b', y)}.`;
      step(['b', 'a', 'loop'], say, { tags, bad: odd, ids: [x, y].filter(Boolean).map(({ id }) => id) });
      tape.close(bar);
    }
    return finish(x);
  }

  const set = makeQueue(tape, 1), seen = [], close = () => board.sheets.push({ name: 'way', cols: Math.max(2, set.most), start: 1 }), show = () => { vars.way = `[${seen.map(({ val }) => val).join(', ')}]`; };
  let bar = tape.open(KEPT, 1), k = 0;
  for (let node = above ? a.up : a; node; node = node.up, k++) {
    seen.push(node);
    met.add(node);
    moves++;
    nodes.forEach(one => { at[one.id].lane = seen.includes(one) ? KEPT : IN; });
    const id = set.push(node.id, node, { lane: KEPT }), odd = above && !k && want === a;
    trail = seen;
    if (odd) { at[a.id].lane = BAD; bar.lane = BAD; }
    show();
    vars.up = `node = ${node.val}`;
    step(['up', 'way'], odd ? `This version starts above ${w(BAD, p)}, at ${w(KEPT, node.val)}. But ${w(BAD, 'p itself')} is on the way up from ${q}.` : above && !k ? `This version starts above ${p}, so ${w(KEPT, node.val)} is the first one in the set.` : `${w(KEPT, node.val)} is ${k ? `above ${seen.at(-2).val}` : 'the start'}, so it goes into the set.`, { depth: k ? 2 : 1, on: 1, ids: [node.id, id], bad: odd });
  }
  if (!seen.length) { at[a.id].lane = BAD; bar.lane = BAD; show(); step(['up', 'way'], `Nothing is above ${w(BAD, p)}, so the set stays ${w(BAD, 'empty')}. But p itself is on the way up from ${q}.`, { on: 1, bad: true, ids: [a.id] }); }
  tape.close(bar);
  delete vars.up;
  bar = tape.open(NOW, 1);
  const passed = [];
  let node = b;
  for (k = 0; node && !seen.includes(node); node = node.up, k++) {
    passed.push(node);
    met.add(node);
    moves += k ? 1 : 0;
    nodes.forEach(one => { at[one.id].lane = passed.includes(one) ? NOW : seen.includes(one) ? KEPT : IN; });
    vars.climb = `q = ${node.val}`;
    step(['climb'], `${w(NOW, node.val)} is not in the set${node.up ? `, so q goes up to ${node.up.val}` : ''}.`, { depth: k ? 2 : 1, on: 1, ids: [node.id, ...set.ids] });
  }
  if (!node) {
    vars.climb = 'q = null';
    passed.forEach(({ id }) => { at[id].lane = BAD; });
    bar.lane = BAD;
    step(['climb'], `q is null now and has no parent, so Java stops with ${w(BAD, 'an error')}.`, { depth: 2, on: 1, bad: true, ids: passed.map(({ id }) => id) });
    tape.close(bar);
    close();
    return end({ answer: null, right: false, broken: true });
  }
  moves += k ? 1 : 0;
  nodes.forEach(one => { at[one.id].lane = passed.includes(one) || one === node ? NOW : seen.includes(one) ? KEPT : IN; });
  at[set.items.find(({ item }) => item === node).id].lane = NOW;
  vars.climb = `q = ${node.val}`;
  step(['climb'], `${w(NOW, node.val)} is in the set, so this is the first one on both ways.`, { depth: k ? 2 : 1, on: 1, ids: [node.id, ...set.ids] });
  tape.close(bar);
  close();
  return finish(node);
}
