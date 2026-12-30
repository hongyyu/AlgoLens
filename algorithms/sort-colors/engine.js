/* Sort Colors, with no drawing in this file. trace(kind, { list }) runs the real algorithm and records every step on a tape
   from ../shared/board.js. listing(kind) is the Java shown beside it. */
const COLOR = [EQUAL, DONE, LESS];                              // 0 is red, 1 is white and 2 is blue
const KINDS = { flag: {}, count: {}, skip: {} };

const flagJava = skip => `class Solution {
    public void sortColors(int[] nums) {§root
        // Before low: only 0. After high: only 2. From low to i: only 1.
        int low = 0, i = 0, high = nums.length - 1;§init
        while (i <= high) {§loop
            if (nums[i] == 0) {§zero
                swap(nums, low, i);§swapLow
                low++;§low
                i++;§iLow
            } else if (nums[i] == 2) {§two
${skip ? '' : `                // The number that comes back is new, so i stays
`}                swap(nums, i, high);§swapHigh
                high--;§high
${skip ? `                // Mistake: i skips the number that just came back
                i++;§iHigh
` : ''}            } else {
                i++;§one
            }
        }
    }

    private void swap(int[] nums, int a, int b) {
        int old = nums[a];
        nums[a] = nums[b];
        nums[b] = old;
    }
}`;
const countJava = `class Solution {
    public void sortColors(int[] nums) {§root
        // 1. Count each color
        int[] count = new int[3];§init
        for (int num : nums) {§loop
            count[num]++;§count
        }

        // 2. Write that many of each, in order
        int i = 0;§i
        for (int color = 0; color < 3; color++) {§color
            for (int c = 0; c < count[color]; c++) {§times
                nums[i] = color;§write
                i++;§next
            }
        }
    }
}`;
const listing = kind => javaLines(kind === 'count' ? countJava : flagJava(kind === 'skip'));

/* ---- what each version costs ---- */
const IN_ARRAY = { worst: '1', why: 'The numbers are swapped inside the array. Only low, i and high are extra.' };
const COSTS = {
  flag: { time: { worst: 'n', why: 'Every round moves i up or high down, so after n rounds nothing is left between them. That is one look at each number.' }, space: IN_ARRAY },
  count: {
    time: { worst: 'n', why: 'It goes through the array twice: once to count the n numbers, and once to write them again. That is 2n steps, and 2n grows like n.' },
    space: { worst: '1', why: 'Three counters, one for each color. There are never more, however long the array is.' }
  },
  skip: { time: { worst: 'n', why: 'i moves up in every round, so there are n rounds at most. It can be done sooner than the solution, but only because it leaves numbers unchecked.' }, space: IN_ARRAY },
  note: 'Both solutions take O(n) time and O(1) space. LeetCode also asks for a single pass, which only the first one does.'
};

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, nums = [...list];
  const cell = nums.map((v, col) => tape.add(v, { col, lane: COLOR[v] })), board = { sheets: [{ name: 'nums', cols: n, index: true }] };
  const all = tape.open(IN, 0), hue = v => w(COLOR[v], v);
  let looks = 0, sorted = 0;
  const inOrder = () => nums.every((v, i) => !i || nums[i - 1] <= v);
  const finish = () => { tape.close(all); const right = inOrder(); return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: nums, right, looks }; };
  snap(['root'], `Sort ${count(n, 'number')} in place: ${hue(0)} first, then 1, then ${hue(2)}.`, { looks, sorted });

  if (kind === 'count') {
    const count = [0, 0, 0], left = Math.max(0, (n - 3) / 2), pile = count.map((_, c) => tape.add(0, { sheet: 1, col: left + c, lane: COLOR[c] }));
    board.sheets.push({ name: 'count', cols: Math.max(3, n), start: 1 });
    const step = (lines, say, more) => snap(lines, say, { looks, sorted, on: 1, ...more });
    vars.init = '[0,0,0]';
    step(['init'], 'One counter for each color, all at 0.');
    const first = tape.open(GREATER, 1);
    nums.forEach((v, i) => {
      looks++;
      at[pile[v]].text = ++count[v];
      vars.loop = `num: ${v}`; vars.init = `[${count}]`;
      step(['count', 'loop'], `nums[${i}] is ${hue(v)}, so that counter goes up to ${count[v]}.`, { ids: [cell[i], pile[v]], tags: [{ name: 'num', id: cell[i], side: 'up', lane: GREATER }] });
    });
    tape.close(first);
    delete vars.loop;
    const second = tape.open(LESS, 1);
    let i = 0;
    count.forEach((times, color) => {
      for (let c = 0; c < times; c++) {
        looks++;
        const id = tape.copy(pile[color], color);
        at[cell[i]].gone = true;
        Object.assign(at[id], { sheet: 0, col: i, gone: false, text: undefined });
        cell[i] = id; nums[i] = color;
        sorted = ++i;
        vars.i = `i = ${i}`; vars.color = `color = ${color}`; vars.times = `${c + 1} of ${times}`;
        step(['write', 'color', 'times', 'next'], `Write ${hue(color)} in place ${i - 1}. That is ${c + 1} of ${times}.`, { depth: 2, ids: [id, pile[color]], tags: i < n ? [{ name: 'i', cell: [0, i], side: 'up', lane: GREATER }] : [] });
      }
    });
    tape.close(second);
    delete vars.i; delete vars.times;
    vars.color = 'color = 3';
    step(['color'], `Done after going through the array twice: ${looks} looks and writes.`, { on: 0 });
    return finish();
  }

  let low = 0, i = 0, high = n - 1, skipped = 0;
  const wrong = () => nums.some((v, at) => at < low && v !== 0 || at > high && v !== 2 || at >= low && at < Math.min(i, high + 1) && v !== 1);
  const step = (lines, say, more) => snap(lines, say, {
    looks, sorted: Math.min(n, low + n - 1 - high),
    trays: { 0: [[EQUAL, 0, low], [GREATER, Math.min(i, high + 1), high + 1], [LESS, high + 1, n]] },
    tags: [{ name: 'low', cell: [0, low], side: 'down', lane: EQUAL }, { name: 'i', cell: [0, i], side: 'up', lane: GREATER }, { name: 'high', cell: [0, high], side: 'down', lane: LESS }].filter(({ cell: [, col] }) => col >= 0 && col < n), ...more
  });
  const swap = (a, b) => { [nums[a], nums[b]] = [nums[b], nums[a]]; [cell[a], cell[b]] = [cell[b], cell[a]]; at[cell[a]].col = a; at[cell[b]].col = b; };
  const note = () => { vars.init = `low ${low}, i ${i}, high ${high}`; };
  note();
  step(['init'], `The ${w(GREATER, 'amber')} part is not sorted yet, and that is all of it.`);
  while (i <= high) {
    const v = nums[i], pass = tape.open(COLOR[v], 1);
    looks++;
    vars.loop = `${i} <= ${high} is true`;
    vars.zero = `${v} == 0 is ${v === 0}`;
    if (v) vars.two = `${v} == 2 is ${v === 2}`; else delete vars.two;
    step(v ? ['two', 'loop', 'zero'] : ['zero', 'loop'], v === 0 ? `nums[${i}] is ${hue(0)}, so it belongs in front, at ${w(EQUAL, 'low')}.` : v === 2 ? `nums[${i}] is ${hue(2)}, so it belongs at the back, at ${w(LESS, 'high')}.` : `nums[${i}] is 1. It is in the middle already.`, { ids: [cell[i]] });
    if (v === 0) {
      const same = low === i, ids = [cell[low], cell[i]];
      swap(low, i); low++; i++; note();
      step(['swapLow', 'low', 'iLow'], same ? `It is at ${w(EQUAL, 'low')} already. Both ${w(EQUAL, 'low')} and ${w(GREATER, 'i')} move on.` : kind === 'skip' ? `Swap it to the front. ${hue(nums[i - 1])} comes back, and both ${w(EQUAL, 'low')} and ${w(GREATER, 'i')} move on.`
        : `Swap it to the front. The 1 that comes back was checked before, so ${w(GREATER, 'i')} moves on too.`, { depth: 2, ids });
    } else if (v === 2) {
      const same = high === i, ids = [cell[i], cell[high]], back = nums[high], had = wrong();
      swap(i, high); high--;
      if (kind === 'skip') { i++; if (!same) skipped++; }
      note();
      const bad = kind === 'skip' && !had && wrong();
      step(kind === 'skip' ? ['iHigh', 'swapHigh', 'high'] : ['swapHigh', 'high'], same ? `It is at ${w(LESS, 'high')} already, so only the ends move.`
        : kind === 'skip' ? bad ? `${hue(back)} came back, and this version ${w(EQUAL, 'skips')} it. It is left in the wrong part.` : `${hue(back)} came back, and this version goes on without checking it.`
        : `Swap it to the back. ${hue(back)} comes back, and nobody has checked it, so ${w(GREATER, 'i')} stays.`, { depth: 2, ids, bad, back: same ? null : back });
    } else { i++; note(); step(['one'], `Leave it, and ${w(GREATER, 'i')} moves to ${i}.`, { depth: 2 }); }
    tape.close(pass);
  }
  delete vars.zero; delete vars.two;
  vars.loop = `${i} <= ${high} is false`;
  const right = inOrder(), want = [...nums].sort((a, b) => a - b);
  step(['loop'], !right ? `Wrong answer: [${nums}] is ${w(EQUAL, 'not sorted')}.` : kind === 'skip' ? skipped ? 'Right by luck: every number it skipped ended up in the right place.' : 'Right by luck: no swap brought back a number it could skip.' : `Done after going through the array once: ${count(looks, 'look')}.`, { trays: {}, tags: [], bad: !right, sorted: nums.filter((v, i) => v === want[i]).length });
  return finish();
}
