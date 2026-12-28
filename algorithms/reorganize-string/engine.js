/* Reorganize String, with no drawing in this file. trace(kind, { s }) runs the real algorithm on a text of small letters and records every step
   on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { heap: {}, places: {}, early: {}, order: {} };

const heapJava = early => `import java.util.*;

class Solution {
    public String reorganizeString(String s) {§root
        int[] count = new int[26];
        for (char c : s.toCharArray()) count[c - 'a']++;§count
        // The letter that is left most often is on top
        PriorityQueue<Character> heap = new PriorityQueue<>((a, b) -> count[b - 'a'] - count[a - 'a']);§heap
        for (char c = 'a'; c <= 'z'; c++) if (count[c - 'a'] > 0) heap.offer(c);§fill
        StringBuilder result = new StringBuilder();§result
${early ? `        while (!heap.isEmpty()) {§loop
            char c = heap.poll();§poll
            result.append(c);§append
            // Mistake: the letter goes back at once, so it can be on top again right away
            if (--count[c - 'a'] > 0) heap.offer(c);§back
        }
        return result.toString();§ret` : `        char last = 0;
        while (!heap.isEmpty()) {§loop
            char c = heap.poll();§poll
            result.append(c);§append
            count[c - 'a']--;
            // The letter before this one had to wait, and now it may come again
            if (last != 0 && count[last - 'a'] > 0) heap.offer(last);§back
            last = c;§wait
        }
        return result.length() == s.length() ? result.toString() : "";§ret`}
    }
}`;
const placesJava = order => `class Solution {
    public String reorganizeString(String s) {§root
        int[] count = new int[26];
        for (char c : s.toCharArray()) count[c - 'a']++;§count
        int most = 0;
        for (int i = 1; i < 26; i++) if (count[i] > count[most]) most = i;§most
        if (count[most] > (s.length() + 1) / 2) return "";§check
        char[] result = new char[s.length()];§result
        int place = 0;
${order ? `        // Mistake: a letter that does not start at 0 can come round to its own neighbour` : `        // First the most frequent letter, to the places 0, 2, 4 and so on. Then all the others
        for (; count[most] > 0; count[most]--, place += 2) result[place] = (char) ('a' + most);§first`}
        for (int i = 0; i < 26; i++) {§loop
            for (; count[i] > 0; count[i]--, place += 2) {§each
                if (place >= s.length()) place = 1;§turn
                result[place] = (char) ('a' + i);§put
            }
        }
        return new String(result);§ret
    }
}`;
const listing = kind => javaLines(kind === 'heap' || kind === 'early' ? heapJava(kind === 'early') : placesJava(kind === 'order'));

const countsOf = s => { const all = new Map; for (const c of [...s].sort()) all.set(c, (all.get(c) || 0) + 1); return all; };
// no letter can be there more often than on every other place, and then it works
const possible = s => Math.max(...countsOf(s).values()) <= Math.floor((s.length + 1) / 2);
const fine = (s, answer) => possible(s) ? answer.length === s.length && [...answer].sort().join('') === [...s].sort().join('') && ![...answer].some((c, i) => c === answer[i - 1]) : answer === '';

function trace(kind, { s }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = s.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, heaped = kind === 'heap' || kind === 'early', all = tape.open(IN, 0), OUT = 1;
  const counts = countsOf(s), names = [...counts.keys()], letters = [...s].map((c, col) => tape.add(c, { sheet: 0, col })), result = [], cells = [];
  let done = 0, left = names.length, board;
  const step = (lines, say, more) => snap(lines, say, { done, left, ...more }), quote = text => `"${text}"`;
  function finish(lines, answer, say, more) {
    const right = fine(s, answer);
    vars[lines[0]] = quote(answer);
    step(lines, say(right), { on: OUT, bad: !right, ids: cells.filter(id => id !== undefined), ...more });
    tape.close(all);
    return { kind, s, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right };
  }
  // the places where equal letters are neighbours
  const pairs = () => result.flatMap((c, i) => c !== undefined && c === result[i - 1] ? [i - 1, i] : []);
  const settle = () => { const off = pairs(); cells.forEach((id, i) => { if (id !== undefined) at[id].lane = off.includes(i) ? BAD : DONE; }); return off; };

  if (heaped) {
    const early = kind === 'early', groups = new Map(names.map(c => [c, { c, ids: letters.filter((_, i) => s[i] === c) }]));
    const heap = makeHeap(tape, 0, (a, b) => a.ids.length > b.ids.length, { most: names.length, pitch: 1.35 }), side = Math.max(heap.room.cols, n - 2) + .5, WAIT = { sheet: 0, col: side, row: 0 };
    board = { sheets: [{ name: 's', cols: early ? Math.max(heap.room.cols, n) : side + 1, rows: heap.room.rows, pitch: 1.35, print: early ? [] : [[side, 'last', .75]] }, { name: 'result', cols: Math.max(n, 4), start: 1 }] };
    const edges = () => heap.edges, look = () => { heap.items.forEach(({ ids }) => ids.forEach(id => { at[id].lane = IN; })); if (heap.size) heap.top.ids.forEach(id => { at[id].lane = KEPT; }); };
    step(['root'], 'Equal letters may not be neighbours, so the most frequent ones have to be used first.', { on: 0 });
    names.forEach(c => heap.offer(groups.get(c)));
    look();
    vars.count = names.map(c => `${c}: ${counts.get(c)}`).join(', ');
    step(['fill', 'heap', 'count'], names.length > 1 ? `Every letter is a pile in the heap, as high as it is often. The highest pile is on top.` : `There is just one letter, ${w(KEPT, names[0])}.`, { on: 0, edges: edges(), ids: heap.ids });
    let last = null;
    while (heap.size) {
      const bar = tape.open(NOW, 1), group = heap.poll(), { c, ids } = group, id = ids.pop(), again = result.at(-1) === c, back = !early && last?.ids.length ? last : null;
      Object.assign(at[id], { sheet: OUT, row: 0, col: result.length, level: 0 });
      result.push(c); cells.push(id);
      done++;
      if (!ids.length) left--;
      if (early) { if (ids.length) heap.offer(group); } else {
        if (back) heap.offer(back);
        ids.forEach((id, level) => { Object.assign(at[id], { ...WAIT, level, lane: DONE }); });
        last = group;
      }
      look();
      if (!early) ids.forEach(id => { at[id].lane = DONE; });
      settle();
      at[id].lane = again ? BAD : NOW;
      vars.poll = `c = '${c}'`; vars.result = quote(result.join(''));
      const rest = ids.length ? early ? `, and the other ${ids.length > 1 ? `${ids.length} go` : 'one goes'} back at once` : `, and the other ${ids.length > 1 ? `${ids.length} have` : 'one has'} to wait` : '';
      step(['append', 'poll', ...early ? ids.length ? ['back'] : [] : ['wait', ...back ? ['back'] : []], 'loop'], again ? `${w(BAD, c)} is on top again. It joins the result ${w(BAD, 'right behind another one')}.`
        : `One ${w(NOW, c)} joins the result${rest}${back ? rest ? `. ${back.c} goes back into the heap` : `, and ${back.c} goes back into the heap` : ''}.`, { on: 0, edges: edges(), ids: [id, ...heap.ids, ...!early ? ids : []], bad: again });
      tape.close(bar);
    }
    delete vars.poll;
    const text = result.join(''), stuck = !early && last.ids.length;
    if (stuck) { last.ids.forEach(id => { at[id].lane = BAD; }); return finish(['ret'], '', () => `The heap is empty, but ${stuck > 1 ? `${stuck} more ${w(BAD, last.c)} are` : `one more ${w(BAD, last.c)} is`} left with no place to go. So the answer is ${w(KEPT, '""')}.`, { on: 0, ids: [...cells, ...last.ids] }); }
    const off = settle();
    if (!off.length) cells.forEach(id => { at[id].lane = KEPT; });
    return finish(['ret'], text, right => right ? early ? 'Right by luck: no letter was on top twice in a row.' : `Done. ${n > 1 ? 'No two equal letters are neighbours' : 'One letter has no neighbour'}.` : possible(s) ? `Wrong answer: ${w(BAD, text[off[0]])} stands ${w(BAD, 'next to itself')}, although there is a way without that.` : `Wrong answer: there is no way without equal neighbours, so it should be "".`);
  }

  const order = kind === 'order', piles = new Map(names.map((c, i) => [c, makePile(tape, 0, i)])), top = names.reduce((a, b) => counts.get(b) > counts.get(a) ? b : a), most = counts.get(top);
  board = { sheets: [{ name: 's', cols: Math.max(names.length, n) }, { name: 'result', cols: n, index: true, start: 1 }] };
  step(['root'], order ? 'Equal letters may not be neighbours, so this version puts them on every other place.' : 'Equal letters may not be neighbours, so every letter goes to every other place.', { on: 0 });
  letters.forEach((id, i) => piles.get(s[i]).push(id));
  vars.count = names.map(c => `${c}: ${counts.get(c)}`).join(', ');
  piles.get(top).ids.forEach(id => { at[id].lane = KEPT; });
  vars.most = `${top}`;
  step(['most', 'count'], `${w(KEPT, top)} is there most often: ${most === 1 ? 'once' : most === 2 ? 'twice' : `${most} times`}. ${n > 1 ? `At most ${Math.floor((n + 1) / 2)} of ${n} places are not next to each other` : 'There is just one place'}.`, { on: 0, ids: letters });
  if (!possible(s)) {
    piles.get(top).ids.forEach(id => { at[id].lane = BAD; });
    return finish(['check'], '', () => `${most} is more than ${Math.floor((n + 1) / 2)}, so some ${w(BAD, top)} would always be neighbours. The answer is ${w(KEPT, '""')}.`, { on: 0, ids: letters });
  }
  let place = 0;
  for (const c of order ? names : [top, ...names.filter(c => c !== top)]) {
    const bar = tape.open(c === top ? KEPT : NOW, 1), { ids } = piles.get(c), went = [], first = !order && c === top;
    cells.forEach(id => { if (id !== undefined && at[id].lane !== BAD) at[id].lane = DONE; });
    while (ids.length) {
      if (place >= n) place = 1;
      const id = ids.pop();
      Object.assign(at[id], { sheet: OUT, row: 0, col: place, level: 0, lane: NOW });
      result[place] = c; cells[place] = id;
      went.push(place);
      place += 2;
    }
    done += went.length; left--;
    const off = pairs().filter(i => result[i] === c);
    off.forEach(i => { at[cells[i]].lane = BAD; });
    vars.result = quote(Array.from({ length: n }, (_, i) => result[i] ?? '·').join(''));
    const round = went.findIndex((p, i) => i && p < went[i - 1]), say = went.length > 1 ? `the places ${went.slice(0, -1).join(', ')} and ${went.at(-1)}` : `place ${went[0]}`;
    step([first ? 'first' : 'put', ...first ? [] : [...round > 0 || went[0] === 1 ? ['turn'] : [], 'each', 'loop']], off.length ? `${w(BAD, c)} goes to ${say}. But ${w(BAD, `${off[0]} and ${off[1]} are neighbours`)}.` : `${w(NOW, c)} goes to ${say}${first && most > 1 ? ', where none is next to another' : round > 0 ? ', round the end' : ''}.`, { on: OUT, ids: went.map(p => cells[p]), bad: off.length > 0 });
    tape.close(bar);
  }
  const off = settle(), text = result.join('');
  if (!off.length) cells.forEach(id => { at[id].lane = KEPT; });
  return finish(['ret'], text, right => right ? order ? 'Right by luck: no letter came round to its own neighbour.' : `Done. ${n > 1 ? 'No two equal letters are neighbours' : 'One letter has no neighbour'}, and nothing had to be sorted.` : `Wrong answer: ${w(BAD, text[off[0]])} stands ${w(BAD, 'next to itself')}, because it did not start at place 0.`);
}
