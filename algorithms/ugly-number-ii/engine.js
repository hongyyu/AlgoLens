/* Ugly Number II, with no drawing in this file. trace(kind, { n }) runs the real algorithm and records every step on a tape from
   ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { heap: {}, three: {}, twice: {}, one: {} };

const heapJava = twice => `import java.util.*;

class Solution {
    public int nthUglyNumber(int n) {§root
        // Long, because numbers that wait in the heap can be too large for an int
        PriorityQueue<Long> heap = new PriorityQueue<>();§heap
${twice ? `        heap.offer(1L);§first` : `        Set<Long> seen = new HashSet<>();§seen
        heap.offer(1L);§first
        seen.add(1L);`}
        for (int i = 1; i < n; i++) {§loop
            long ugly = heap.poll();§poll
            for (int factor : new int[] { 2, 3, 5 }) {§factor
${twice ? `                // Mistake: 3 · 2 and 2 · 3 are both 6, so 6 comes into the heap twice
                heap.offer(ugly * factor);§offer` : `                if (seen.add(ugly * factor)) heap.offer(ugly * factor);§offer`}
            }
        }
        return heap.peek().intValue();§ret
    }
}`;
const threeJava = one => `class Solution {
    public int nthUglyNumber(int n) {§root
        int[] ugly = new int[n];§ugly
        ugly[0] = 1;§first
        // The place of the number that each factor comes with next
        int two = 0, three = 0, five = 0;§start
        for (int i = 1; i < n; i++) {§loop
            int a = ugly[two] * 2, b = ugly[three] * 3, c = ugly[five] * 5;§next
            ugly[i] = Math.min(a, Math.min(b, c));§min
${one ? `            // Mistake: 6 is 3 · 2 and also 2 · 3, so more than one of them has to move on
            if (ugly[i] == a) two++;§two
            else if (ugly[i] == b) three++;§three
            else five++;§five` : `            if (ugly[i] == a) two++;§two
            if (ugly[i] == b) three++;§three
            if (ugly[i] == c) five++;§five`}
        }
        return ugly[n - 1];§ret
    }
}`;
const listing = kind => javaLines(kind === 'heap' || kind === 'twice' ? heapJava(kind === 'twice') : threeJava(kind === 'one'));

const FACTORS = [2, 3, 5], isUgly = v => { for (const f of FACTORS) while (v % f === 0) v /= f; return v === 1; };
// the first n numbers that have no other prime factors than 2, 3 and 5
const uglies = n => { const all = []; for (let v = 1; all.length < n; v++) if (isUgly(v)) all.push(v); return all; };
const nth = k => `${k}${['th', 'st', 'nd', 'rd'][k % 10 < 4 && (k < 10 || k > 20) ? k % 10 : 0]}`;
// these numbers in words, each in the colour that laneOf gives it, if any
const said = (list, laneOf) => { const words = list.map(v => laneOf(v) === null ? v : w(laneOf(v), v)); return words.length < 2 ? words.join() : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`; };

function trace(kind, { n }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, want = uglies(n), heaped = kind === 'heap' || kind === 'twice', all = tape.open(IN, 0), found = [], row = [];
  let most = 0;
  const finish = (lines, answer, id, good, more) => {
    const right = answer === want.at(-1), again = found.concat(answer).find((v, i, list) => list.indexOf(v) < i);
    if (!right) row.forEach((block, i) => { if (found[i] === again) at[block].lane = BAD; });
    at[id].lane = right ? KEPT : BAD;
    vars.ret = `${answer}`;
    snap(lines, right ? good : `Wrong answer: the ${nth(n)} ugly number is ${want.at(-1)}, and not ${w(BAD, answer)}, because ${w(BAD, again)} ${w(BAD, 'was counted twice')}.`, { found: n, kept: 0, on: 0, bad: !right, ...more });
    tape.close(all);
    return { kind, n, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, most };
  };
  let board;

  if (!heaped) {
    board = { sheets: [{ name: 'ugly', cols: Math.max(n, 5), index: true }, { name: 'next', cols: 5, print: [[0, '· 2'], [2, '· 3'], [4, '· 5']], start: 1 }] };
    const at_ = [0, 0, 0], names = ['two', 'three', 'five'], add = v => { const id = tape.add(v, { sheet: 0, col: row.length }); found.push(v); row.push(id); return id; }, next = FACTORS.map((_, k) => tape.add('', { sheet: 1, col: k * 2, gone: true }));
    const step = (lines, say, more) => snap(lines, say, { found: found.length, kept: 3, on: 1, ...more });
    const lines = () => next.map((id, k) => [row[at_[k]], id]), paint = () => { row.forEach(id => { at[id].lane = DONE; }); next.forEach(id => { at[id].lane = IN; }); }, note = () => { vars.start = names.map((name, k) => `${name} = ${at_[k]}`).join(', '); };
    at[add(1)].lane = KEPT;
    step(['first', 'ugly', 'root'], `1 is the first ugly number. Every other one is an ugly number times 2, 3 or 5.`, { on: 0 });
    most = 3;
    for (let i = 1; i < n; i++) {
      const bar = tape.open(NOW, 1), made = FACTORS.map((f, k) => found[at_[k]] * f), low = Math.min(...made), from = made.flatMap((v, k) => v === low ? k : []), again = found.includes(low);
      paint();
      next.forEach((id, k) => { Object.assign(at[id], { gone: false, text: made[k], lane: NOW }); at[row[at_[k]]].lane = KEPT; });
      note();
      vars.loop = `i = ${i}`; vars.next = `a = ${made[0]}, b = ${made[1]}, c = ${made[2]}`;
      step(['next', 'loop'], `The next ones can be ${FACTORS.map((f, k) => `${w(KEPT, found[at_[k]])} · ${f} = ${w(NOW, made[k])}`).join(', ')}.`, { edges: lines(), ids: [...next, ...at_.map(p => row[p])] });
      const id = tape.copy(next[from[0]], low), only = kind === 'one' && from.length > 1;
      found.push(low); row.push(id);
      paint();
      Object.assign(at[id], { sheet: 0, row: 0, col: i, text: undefined, gone: false, lane: again ? BAD : KEPT });
      const moved = only ? from.slice(0, 1) : from;
      from.forEach(k => { at[next[k]].lane = again || only && k !== from[0] ? BAD : KEPT; });
      moved.forEach(k => { at_[k]++; });
      note();
      const names_ = list => list.map(k => names[k]).join(' and '), move = `${names_(moved)} ${moved.length > 1 ? 'move' : 'moves'} on`;
      step([names[moved.at(-1)], ...moved.slice(0, -1).map(k => names[k]), 'min', 'loop'], again ? `${w(BAD, low)} is the smallest of them, but it ${w(BAD, 'was counted before')}. Now ${move}.`
        : only ? `${w(KEPT, low)} is the smallest of them. ${names_(from)} both lead to it, but ${w(BAD, `only ${move}`)}.` : `${w(KEPT, low)} is the smallest of them${from.length > 1 ? ` and comes ${from.length > 2 ? 'three times' : 'twice'}` : ''}, so ${move}.`, { depth: 2, ids: [...next, id], bad: again || only });
      tape.close(bar);
    }
    delete vars.loop; delete vars.next;
    paint();
    next.forEach(id => { at[id].gone = true; });
    const answer = found.pop();
    return finish(['ret'], answer, row.at(-1), kind === 'one' ? 'Right by luck: no number came from two of them until here.' : `Done. The ${nth(n)} ugly number is ${w(KEPT, answer)}.`, { ids: [row.at(-1)] });
  }

  // how many numbers there will be in the heap at most, so the tree has room for all of them
  let size = 1;
  { const left = [1], seen = new Set(left); for (let i = 1; i < n; i++) { left.sort((a, b) => a - b); const v = left.shift(); for (const f of FACTORS) if (kind === 'twice' || !seen.has(v * f)) { seen.add(v * f); left.push(v * f); } size = Math.max(size, left.length); } }
  const heap = makeHeap(tape, 0, (a, b) => a.v < b.v, { most: size, cols: n }), seen = new Set([1]);
  board = { close: 24, sheets: [{ name: 'heap', ...heap.room }, { name: 'ugly', cols: Math.max(n, 5), start: n > 1 ? 1 : 0 }] };
  most = size;
  const step = (lines, say, more) => snap(lines, say, { found: found.length, kept: heap.size, on: 0, edges: heap.edges, ...more });
  const paint = () => { heap.ids.forEach(id => { at[id].lane = IN; }); row.forEach(id => { at[id].lane = DONE; }); }, offer = (v, from) => { const id = from === undefined ? tape.add(v, {}) : tape.copy(from, v); at[id].gone = false; heap.offer({ v, ids: [id] }); return id; };
  at[offer(1)].lane = KEPT;
  step(kind === 'twice' ? ['first', 'heap', 'root'] : ['first', 'seen', 'heap', 'root'], '1 is the first ugly number. Every other one is an ugly number times 2, 3 or 5.');
  for (let i = 1; i < n; i++) {
    const bar = tape.open(NOW, 1), { v, ids: [id] } = heap.poll(), again = found.includes(v);
    found.push(v); row.push(id);
    paint();
    Object.assign(at[id], { sheet: 1, row: 0, col: i - 1, level: 0, lane: again ? BAD : NOW });
    vars.loop = `i = ${i}`; vars.poll = `ugly = ${v}`;
    step(['poll', 'loop'], again ? `${w(BAD, v)} is on top once more, so it ${w(BAD, 'is counted again')}.` : `${w(NOW, v)} is the smallest one left, ${want[i - 1] === v ? `so it is the ${nth(i)} ugly number` : `and this version counts it as the ${nth(i)}`}.`, { on: 1, ids: [id, ...heap.ids], bad: again });
    const made = FACTORS.map(f => v * f), old = made.filter(x => seen.has(x)), fresh = made.filter(x => !seen.has(x)), ids = made.map(x => kind === 'twice' || !seen.has(x) ? offer(x, id) : null);
    made.forEach(x => seen.add(x));
    paint();
    at[id].lane = again ? BAD : NOW;
    ids.forEach((id, k) => { if (id !== null) at[id].lane = old.includes(made[k]) ? BAD : KEPT; });
    const bad = kind === 'twice' && old.length > 0;
    step(['offer', 'factor', 'loop'], `${w(again ? BAD : NOW, v)} makes ${said(made, x => fresh.includes(x) ? KEPT : kind === 'twice' ? BAD : null)}. ${bad ? `But ${said(old, () => BAD)} ${old.length > 1 ? 'were' : 'was'} in the heap before, and now ${old.length > 1 ? 'they come' : 'it comes'} ${w(BAD, 'twice')}.`
      : old.length ? `${said(old, () => null)} ${old.length > 1 ? 'were' : 'was'} there before, so only ${fresh.join(' and ')} ${fresh.length > 1 ? 'go' : 'goes'} into the heap.` : 'All of them go into the heap.'}`, { depth: 2, ids: [id, ...heap.ids], bad });
    tape.close(bar);
  }
  delete vars.loop; delete vars.poll;
  paint();
  return finish(['ret'], heap.top.v, heap.top.ids[0], kind === 'twice' ? 'Right by luck: no number was counted twice until here.' : `Done. ${n > 1 ? `${n - 1 > 1 ? `${n - 1} smaller ones` : 'One smaller one'} left the heap, so` : 'Nothing has to leave the heap, so'} the ${nth(n)} is on top: ${w(KEPT, heap.top.v)}.`, { kept: heap.size, edges: heap.edges, ids: heap.ids });
}
