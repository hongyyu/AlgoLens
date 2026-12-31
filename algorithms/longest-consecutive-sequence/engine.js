/* Longest Consecutive Sequence, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the numbers in list and
   records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { set: {}, sort: {}, equal: {}, every: {} };

const setJava = every => `import java.util.*;

class Solution {
    public int longestConsecutive(int[] nums) {§root
        Set<Integer> set = new HashSet<>();§set
        for (int num : nums) set.add(num);§add
        int best = 0;§best
        for (int num : set) {§loop
${every ? '            // Mistake: every number starts to count, although only the first one of a run has to\n' : `            // Only the first number of a run counts
            if (set.contains(num - 1)) continue;§skip
`}            int end = num;§start
            while (set.contains(end + 1)) end++;§next
            best = Math.max(best, end - num + 1);§max
        }
        return best;§ret
    }
}`;
const sortJava = equal => `import java.util.*;

class Solution {
    public int longestConsecutive(int[] nums) {§root
        Arrays.sort(nums);§sort
        int best = 0, run = 0;§best
        for (int i = 0; i < nums.length; i++) {§loop
${equal ? '            // Mistake: the same number once more is not the next one, so it ends the run\n' : '            if (i > 0 && nums[i] == nums[i - 1]) continue;§same\n'}            if (i > 0 && nums[i] == nums[i - 1] + 1) run++;§next
            else run = 1;§fresh
            best = Math.max(best, run);§max
        }
        return best;§ret
    }
}`;
const listing = kind => javaLines(kind === 'set' || kind === 'every' ? setJava(kind === 'every') : sortJava(kind === 'equal'));

/* ---- what each version costs ---- */
const COSTS = {
  set: {
    time: { worst: 'n', why: 'Each of the n numbers goes into the set once, is asked once whether a run begins with it, and is counted in one run at most.' },
    space: { worst: 'n', why: 'The set can get all n numbers.' }
  },
  sort: {
    time: { worst: 'n log n', why: 'Sorting takes O(n log n). The loop after it looks at each of the n numbers once.' },
    space: { worst: 'log n', why: 'The numbers are sorted inside the array. Java uses a quick sort for that, with about log n open calls.' }
  },
  equal: {
    time: { worst: 'n log n', why: 'The same as Sort first. Only one line is missing.' },
    space: { worst: 'log n', why: 'The numbers are sorted inside the array, with about log n open calls.' }
  },
  every: {
    time: { average: 'n', worst: 'n²', why: 'Every number starts to count. If all n of them follow each other, the same run is counted again and again: n + (n - 1) + ... + 1 steps.' },
    space: { worst: 'n', why: 'The set can get all n numbers.' }
  },
  note: 'Hash set is faster for many numbers. Sort first needs almost no space, but it changes the array it was given.'
};

// how long the longest run is
const longest = list => { const has = new Set(list); let best = 0; for (const x of has) if (!has.has(x - 1)) { let end = x; while (has.has(end + 1)) end++; best = Math.max(best, end - x + 1); } return best; };

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, hashed = kind === 'set' || kind === 'every', want = longest(list), cols = Math.max(n, 4) + 1;
  const board = { sheets: [{ name: hashed ? 'set' : 'nums', cols: cols - 1 }, { cols, rows: 2, pitch: 1.15, print: [[0, 'run', 0], [0, 'best', 1]] }, ...hashed ? [{ name: 'nums', cols: cols - 1 }] : []] }, all = tape.open(IN, 0);
  const row = list.map((v, col) => tape.add(v, { sheet: hashed ? 2 : 0, col }));
  let looks = 0, done = 0, total = n, best = 0, runs = [], top = [];              // runs: the blocks of the run that is counted now. top: those of the longest one so far
  const step = (lines, say, more) => snap(lines, say, { looks, done, total, best, run: runs.length, ...more });
  const letGo = ids => ids.forEach(id => { at[id].gone = true; });
  // a number joins the run on the sheet in front
  const join = from => { runs.forEach(id => { at[id].lane = KEPT; }); const id = tape.copy(from); Object.assign(at[id], { sheet: 1, row: 0, col: runs.length + 1, lane: KEPT, gone: false }); runs.push(id); return id; };
  // the run is over. If it is longer than the best one, it takes its place
  function rate() {
    const better = runs.length > best;
    if (better) { letGo(top); top = runs; best = runs.length; top.forEach((id, k) => Object.assign(at[id], { row: 1, col: k + 1, lane: DONE })); }
    return better;
  }
  const verdict = (better, size, before) => better ? before ? `That beats the best one before, with ${before}.` : 'It is the best one so far.' : before === size ? 'The best one is just as long.' : `The best one has ${before}.`;

  function finish(lines) {
    const right = best === want;
    vars.ret = `${best}`;
    top.forEach(id => { at[id].lane = right ? KEPT : BAD; });
    step(lines, right ? kind === 'equal' ? `Right by luck: ${count(best, 'number')} in a row, although equal ones end a run here.` : kind === 'every' ? `The answer is right, ${w(KEPT, best)}. But it took ${w(BAD, count(looks, 'look'))} at the set.` : `Done. The longest run has ${w(KEPT, count(best, 'number'))}.`
      : `${w(BAD, best)} is wrong. The longest run has ${count(want, 'number')}, but it was counted in pieces.`, { on: 1, ids: top.length ? top : null, bad: !right });
    tape.close(all);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: best, right, looks };
  }

  if (hashed) {
    const set = makeMap(tape, 0, { col: 0 }), id = x => set.ids(x)[0], every = kind === 'every';
    const paint = () => set.keys().forEach((x, k) => { at[id(x)].lane = k < done ? DONE : IN; });
    step(['root', 'set'], every ? 'A set knows at once if a number is there. This version counts up from every number.' : 'A set knows at once if a number is there. So a run is easy to follow from its first number.');
    list.forEach((x, i) => { if (!set.has(x)) set.put(x, undefined, row[i]); });
    row.forEach(id => { at[id].lane = DONE; });
    total = set.size;
    vars.set = set.text();
    step(['add', 'set'], set.size < n ? `${n} numbers go into the set. Each one is there just once, so it has ${set.size}.` : `${n === 1 ? 'The number goes' : `All ${n} numbers go`} into the set.`, { on: 0 });
    for (const [k, x] of set.keys().entries()) {
      const before = set.has(x - 1), bar = tape.open(before ? every ? BAD : IN : KEPT, 1);
      paint();
      done = k;
      at[id(x)].lane = NOW;
      vars.loop = `num = ${x}`;
      let first = true;
      const deep = () => { const depth = first ? 1 : 2; first = false; return depth; };
      if (!every) {
        looks++;
        if (before) {
          at[id(x - 1)].lane = KEPT;
          done = k + 1;
          step(['skip', 'loop'], `${w(KEPT, x - 1)} is in the set too, so ${w(NOW, x)} is not the first of its run. It does not count.`, { ids: [id(x), id(x - 1)], depth: deep() });
          tape.close(bar);
          continue;
        }
      }
      runs = [];
      join(id(x));
      vars.start = `end = ${x}`;
      step(['start', ...every ? ['loop'] : ['skip', 'loop']], every ? before ? `${w(NOW, x)} is not the first of its run, but this version counts from here ${w(BAD, 'once more')}.` : `${w(NOW, x)} is the first of its run. This counts how far it goes.` : `${x - 1} is not in the set, so a run starts with ${w(NOW, x)}.`, { ids: [id(x), ...runs], bad: every && before, depth: deep() });
      let end = x;
      for (;;) {
        looks++;
        if (!set.has(end + 1)) break;
        end++;
        paint(); at[id(x)].lane = NOW; at[id(end)].lane = KEPT;
        join(id(end));
        vars.start = `end = ${end}`;
        step(['next'], `${w(KEPT, end)} is in the set, so the run goes on.`, { ids: [id(end), ...runs], depth: deep() });
      }
      const old = best, size = runs.length, better = rate();
      done = k + 1;
      paint();
      vars.best = `best = ${best}`;
      step(['max', 'next'], `${end + 1} is not in the set, so the run has ${count(size, 'number')}. ${verdict(better, size, old)}`, { on: 1, ids: runs, depth: deep() });
      if (!better) letGo(runs);
      delete vars.start;
      tape.close(bar);
    }
    delete vars.loop;
    done = set.size;
    paint();
    return finish(['ret']);
  }

  const equal = kind === 'equal', order = list.map((_, i) => i).sort((a, b) => list[a] - list[b] || a - b), num = k => list[order[k]];
  step(['root', 'sort'], 'In sorted numbers, a run stands together. So one walk from left to right is enough.');
  order.forEach((i, col) => { at[row[i]].col = col; });
  vars.sort = `[${order.map(i => list[i]).join(', ')}]`;
  step(['sort'], n === 1 ? 'There is just one number, so nothing has to be sorted.' : 'The numbers are sorted now.');
  for (let k = 0; k < n; k++) {
    const x = num(k), same = k > 0 && x === num(k - 1), next = k > 0 && x === num(k - 1) + 1, bar = tape.open(same ? equal ? BAD : IN : next ? IN : KEPT, 1), id = row[order[k]];
    order.forEach((i, col) => { at[row[i]].lane = col < k ? DONE : IN; });
    at[id].lane = NOW;
    done = k + 1;
    vars.loop = `i = ${k}`;
    if (same && !equal) { step(['same', 'loop'], `${w(NOW, x)} is there once more. That does not change the run, so it is left out.`, { ids: [id, ...runs] }); tape.close(bar); continue; }
    if (next) {
      join(id);
      step(['next', 'loop'], `${w(NOW, x)} comes right after ${x - 1}, so the run goes on.`, { ids: [id, ...runs] });
    } else {
      const old = runs;
      letGo(old.filter(id => !top.includes(id)));
      runs = [];
      const first = join(id);
      if (same) at[first].lane = BAD;
      step(['fresh', 'loop'], same ? `${w(NOW, x)} is there once more. It is not the next number, so this version ${w(BAD, 'starts a new run')}.` : k ? `${w(NOW, x)} does not come right after ${num(k - 1)}, so a new run starts.` : `${w(NOW, x)} is the first number, so a run starts.`, { ids: [id, ...runs], bad: same });
    }
    // the best run is a copy, because this one may go on
    if (runs.length > best) {
      letGo(top);
      top = runs.map((from, c) => { const id = tape.copy(from); Object.assign(at[id], { row: 1, col: c + 1, lane: DONE, gone: false }); return id; });
      best = runs.length;
      vars.best = `best = ${best}, run = ${runs.length}`;
      step(['max'], `The run has ${count(best, 'number')} now, more than any before.`, { on: 1, ids: [...runs, ...top], depth: 2 });
    } else vars.best = `best = ${best}, run = ${runs.length}`;
    tape.close(bar);
  }
  delete vars.loop;
  order.forEach(i => { at[row[i]].lane = DONE; });
  letGo(runs);
  return finish(['ret']);
}
