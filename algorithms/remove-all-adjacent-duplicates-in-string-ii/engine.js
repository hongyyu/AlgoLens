/* Remove All Adjacent Duplicates in String II, with no drawing in this file. trace(kind, { list, k }) runs the real algorithm on a text and
   records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { stack: {}, place: {}, once: {} };

const stackJava = `import java.util.*;

class Solution {
    public String removeDuplicates(String s, int k) {§root
        // Letters that stand together: which one, and how many of it
        Deque<int[]> stack = new ArrayDeque<>();§stack
        for (char c : s.toCharArray()) {§loop
            if (!stack.isEmpty() && stack.peek()[0] == c) {§same
                stack.peek()[1]++;§plus
            } else {
                stack.push(new int[] { c, 1 });§push
            }
            if (stack.peek()[1] == k) stack.pop();§pop
        }

        StringBuilder result = new StringBuilder();§result
        // The lowest one was there first
        while (!stack.isEmpty()) {
            int[] run = stack.pollLast();§last
            result.append(Character.toString(run[0]).repeat(run[1]));§append
        }
        return result.toString();§ret
    }
}`;
const placeJava = `class Solution {
    public String removeDuplicates(String s, int k) {§root
        // The first n letters here are what is left so far
        char[] left = new char[s.length()];§left
        int[] count = new int[s.length()];§count
        int n = 0;§n
        for (char c : s.toCharArray()) {§loop
            left[n] = c;§write
            count[n] = n > 0 && left[n - 1] == c ? count[n - 1] + 1 : 1;§plus
            n++;§next
            if (count[n - 1] == k) n -= k;§pop
        }
        return new String(left, 0, n);§ret
    }
}`;
const onceJava = `class Solution {
    public String removeDuplicates(String s, int k) {§root
        StringBuilder result = new StringBuilder();§result
        for (int i = 0; i < s.length(); ) {§loop
            int j = i;§from
            while (j < s.length() && s.charAt(j) == s.charAt(i)) j++;§run
            // Mistake: what comes together over a gap is never looked at
            result.append(s, i, i + (j - i) % k);§append
            i = j;§next
        }
        return result.toString();§ret
    }
}`;
const listing = kind => javaLines({ stack: stackJava, place: placeJava, once: onceJava }[kind]);

/* ---- what each version costs ---- */
const COSTS = {
  stack: {
    time: { worst: 'n', why: 'There is one round for each of the n letters, and every group goes onto the stack and off it once.' },
    space: { worst: 'n', why: 'If no two equal letters stand together, the stack has a group for each of the n letters.' }
  },
  place: {
    time: { worst: 'n', why: 'There is one round for each of the n letters. To take k of them away, it only goes back k places.' },
    space: { worst: 'n', why: 'Two arrays with a place for each of the n letters.' }
  },
  once: {
    time: { worst: 'n', why: 'Each of the n letters is looked at once. That is why it misses what only comes together later.' },
    space: { worst: 'n', why: 'result can get all n letters.' }
  },
  note: 'Going through the text again and again until nothing changes could take n/k passes, because each of them may only find one group.'
};

// the letters that stand together, [[letter, how many]]
const runsOf = s => [...s].reduce((runs, c) => { if (runs.at(-1)?.[0] === c) runs.at(-1)[1]++; else runs.push([c, 1]); return runs; }, []);

function trace(kind, { list, k }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, s = [...list], n = s.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, place = kind === 'place', once = kind === 'once', cols = Math.max(n, 4), TEXT = once ? 0 : 1;
  const board = { sheets: [...once ? [] : [place ? { cols: cols + 2, rows: 2, pitch: 1.2, print: [[.2, 'left', 0], [.2, 'count', 1]] } : { cols: 3, print: [[0, 'letter'], [1, 'count']] }], { name: 's', cols }] }, all = tape.open(IN, 0);
  const row = s.map((c, col) => tape.add(c, { sheet: TEXT, col }));
  let done = 0, went = 0;
  let high = 0;                                       // how many letters or groups are kept
  const step = (lines, say, more) => snap(lines, say, { done, went, high, ...more });
  const nth = m => m === 2 ? '2nd' : m === 3 ? '3rd' : `${m}th`;

  function finish(left, lines, ids) {
    const answer = left.map(id => tape.blocks[id].marks[0]).join(''), again = runsOf(answer).filter(([, m]) => m >= k), wrong = again.length > 0;
    board.sheets.push({ name: 'result', cols, start: tape.now });
    left.forEach((id, col) => Object.assign(at[id], { sheet: TEXT + 1, col, lane: DONE, gone: false }));
    if (wrong) { let col = 0; for (const [c, m] of runsOf(answer)) { if (m >= k) left.slice(col, col + m).forEach(id => { at[id].lane = BAD; }); col += m; } }
    vars.ret = `"${answer}"`;
    step(lines, wrong ? `Now ${again[0][1]} times ${w(BAD, again[0][0])} stand together, and nobody looks again. So the answer is wrong.`
      : once ? 'Right by luck: nothing came together over a gap.' : answer ? place ? `Done. The first ${left.length === 1 ? 'letter' : `${left.length} letters`} of left ${left.length === 1 ? 'is' : 'are'} the answer.` : 'Done. From the bottom to the top, the stack has what is left.' : 'Done. Nothing is left.', { on: TEXT + 1, ids: left.length ? left : null, bad: wrong });
    tape.close(all);
    return { kind, list, k, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right: !wrong, went };
  }
  const hide = ids => ids.forEach(id => { at[id].gone = true; }), vanish = ids => { hide(ids); went += ids.length; };          // vanish: letters of s

  if (once) {
    const left = [];
    step(['root', 'result'], `${k} equal letters that stand together go. This version looks at every group just once.`);
    for (const [c, m] of runsOf(list)) {
      const stay = m % k, ids = row.slice(done, done + m), bar = tape.open(m >= k ? BAD : KEPT, 1);
      ids.forEach((id, i) => { at[id].lane = i < stay ? NOW : BAD; });
      done += m;
      vars.run = `${m} times '${c}'`;
      step(['append', 'loop', 'run'], m === 1 ? `${w(NOW, c)} stands alone, so it stays.` : stay === m ? `${w(NOW, c)} stands ${m} times together. That is fewer than ${k}, so they stay.`
        : `${w(BAD, c)} stands ${m} times together, so ${stay ? `${m - stay} of them go and ${stay} ${stay === 1 ? 'stays' : 'stay'}` : 'all of them go'}.`, { ids });
      ids.forEach((id, i) => { if (i < stay) { at[id].lane = KEPT; left.push(id); } });
      vanish(ids.slice(stay));
      tape.close(bar);
    }
    delete vars.run;
    return finish(left, ['ret']);
  }

  if (place) {
    const cells = [], from = [];                      // for every place of left: its two blocks, the letter and the count, and in from its letter in s
    const note = () => { high = from.length; vars.n = `n = ${from.length}`; }, tag = () => from.length < cols + 1 ? [{ name: 'n', cell: [0, from.length + 1.4, 1], side: 'down', lane: KEPT }] : [];
    step(['root', 'left', 'count'], `${k} equal letters that stand together go. The front of left always has what stays.`);
    note();
    for (let i = 0; i < n; i++) {
      const c = s[i], to = from.length, last = cells.at(-1), m = last?.c === c ? last.m + 1 : 1, bar = tape.open(m === k ? BAD : NOW, 1);
      from.forEach((id, j) => { at[id].lane = KEPT; cells[j].ids.forEach(cell => { at[cell].lane = KEPT; }); });
      at[row[i]].lane = NOW;
      const ids = [tape.copy(row[i]), tape.add(m, { sheet: 0, col: to + 1.4, row: 1, gone: true })];
      ids.forEach((id, r) => Object.assign(at[id], { sheet: 0, col: to + 1.4, row: r, lane: NOW, gone: false }));
      cells.push({ ids, c, m }); from.push(row[i]);
      done = i + 1;
      vars.loop = `c = '${c}'`; vars.plus = `count[${to}] = ${m}`;
      note();
      step(['write', 'plus', 'next', 'loop'], `${w(NOW, c)} goes to place ${to} of left. ${m > 1 ? `It is the ${nth(m)} ${c} in a row` : to ? 'The letter before it is another one' : 'It is the first one there'}.`, { on: 0, ids: [...ids, row[i]], tags: tag() });
      if (m === k) {
        const cut = from.splice(-k);
        const old = cells.splice(-k).flatMap(({ ids }) => ids);
        [...old, ...cut].forEach(id => { at[id].lane = BAD; });
        note();
        step(['pop'], `${k} in a row, so n goes back by ${k}. Those places will be written over.`, { on: 0, ids: old, tags: tag(), depth: 2 });
        hide(old);
        vanish(cut);
      }
      tape.close(bar);
    }
    delete vars.loop; delete vars.plus;
    cells.forEach(({ ids }) => ids.forEach(id => { at[id].lane = KEPT; }));
    return finish(from, ['ret']);
  }

  const names = makePile(tape, 0, 0), counts = makePile(tape, 0, 1), runs = [];                 // runs: [letter, the blocks of s], one for each level of the two piles
  const note = () => { high = runs.length; vars.stack = `[${runs.map(([c, ids]) => `${c} ${ids.length}`).reverse().join(', ')}]`; };
  const tags = () => runs.length ? [{ name: 'top', id: names.top, side: 'up', lane: KEPT }] : [];
  step(['root', 'stack'], `${k} equal letters that stand together go. The stack has every group of letters that is left.`);
  note();
  for (let i = 0; i < n; i++) {
    const c = s[i], top = runs.at(-1), same = top?.[0] === c, m = same ? top[1].length + 1 : 1, bar = tape.open(m === k ? BAD : NOW, 1);
    row.forEach((id, j) => { if (j < i) at[id].lane = KEPT; });
    [...names.ids, ...counts.ids].forEach(id => { at[id].lane = KEPT; });
    at[row[i]].lane = NOW;
    if (same) { top[1].push(row[i]); at[counts.top].text = m; } else {
      runs.push([c, [row[i]]]);
      names.push(tape.copy(row[i])); counts.push(tape.add(1, { sheet: 0, col: 1, level: runs.length - 1 }));
      at[names.top].lane = NOW;
    }
    at[counts.top].lane = NOW;
    done = i + 1;
    vars.loop = `c = '${c}'`;
    note();
    step(same ? ['plus', 'same', 'loop'] : ['push', 'loop'], same ? `${w(NOW, c)} is also on top, so the count there goes up to ${m}.` : top ? `${w(NOW, c)} is not the ${top[0]} on top, so it starts a group of its own.` : `The stack is empty, so ${w(NOW, c)} starts the first group.`, { on: 0, ids: [names.top, counts.top, row[i]], tags: tags() });
    if (m === k) {
      const [, ids] = runs.pop(), blocks = [names.pop(), counts.pop()];
      [...ids, ...blocks].forEach(id => { at[id].lane = BAD; });
      hide(blocks);
      note();
      step(['pop'], `${w(BAD, `${k} times ${c}`)} stand together, so they go.${runs.length ? ` Now ${runs.at(-1)[0]} is on top again.` : ' The stack is empty.'}`, { on: 0, ids: [...blocks, ...ids], tags: tags(), depth: 2 });
      vanish(ids);
    }
    tape.close(bar);
  }
  delete vars.loop;
  [...names.ids, ...counts.ids].forEach(id => { at[id].lane = KEPT; });
  return finish(runs.flatMap(([, ids]) => ids), ['ret', 'result', 'last', 'append']);
}
