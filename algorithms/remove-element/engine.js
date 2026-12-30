/* Remove Element, with no drawing in this file. trace(kind, { list, val }) runs the real algorithm and records every step on a tape
   from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KEEP_IT = LESS, NOW = GREATER, OUT = EQUAL;               // blue stays, amber is being looked at, pink is val
const KINDS = { copy: {}, swap: { again: true }, skip: { again: false } };

const copyJava = `class Solution {
    public int removeElement(int[] nums, int val) {§root
        // k is where the next number to keep goes
        int k = 0;§k
        for (int i = 0; i < nums.length; i++) {§loop
            if (nums[i] != val) {§test
                nums[k] = nums[i];§write
                k++;§grow
            }
        }
        return k;§ret
    }
}`;
const swapJava = `class Solution {
    public int removeElement(int[] nums, int val) {§root
        // Everything from k on is thrown away
        int i = 0, k = nums.length;§k
        while (i < k) {§loop
            if (nums[i] == val) {§test
                // The last number fills the hole, and i stays to check it
                nums[i] = nums[k - 1];§write
                k--;§grow
            } else {
                i++;§next
            }
        }
        return k;§ret
    }
}`;
const skipJava = `class Solution {
    public int removeElement(int[] nums, int val) {§root
        // Everything from k on is thrown away
        int k = nums.length;§k
        // Mistake: i moves on without checking the number that filled the hole
        for (int i = 0; i < k; i++) {§loop
            if (nums[i] == val) {§test
                nums[i] = nums[k - 1];§write
                k--;§grow
            }
        }
        return k;§ret
    }
}`;
const listing = kind => javaLines({ copy: copyJava, swap: swapJava, skip: skipJava }[kind]);

/* ---- what each version costs ---- */
const IN_ARRAY = { worst: '1', why: 'The numbers move inside the array itself. Only i and k are extra.' };
const COSTS = {
  copy: { time: { worst: 'n', why: 'One loop looks at each of the n numbers once, and writes every number that stays.' }, space: IN_ARRAY },
  swap: { time: { worst: 'n', why: 'Every round moves i up or k down, so after n rounds they have met. It only writes when a number has to go, which is less work if there are few of them.' }, space: IN_ARRAY },
  skip: { time: { worst: 'n', why: 'i moves up in every round, so there are n rounds at most. It can be done sooner than the solutions, but only because it leaves numbers unchecked.' }, space: IN_ARRAY },
  note: 'Every number has to be looked at, so nothing can be faster than O(n).'
};

function trace(kind, { list, val }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, nums = [...list];
  const cell = nums.map((v, col) => tape.add(v, { col }));      // the block that is in each place now
  const board = { sheets: [{ name: 'nums', cols: n, index: true }] };
  let i = 0, k = kind === 'copy' ? 0 : n, writes = 0, read = 0;

  // nums[to] = nums[from]: the value is now in both places, so there are two blocks
  function write(to, from) {
    writes++;
    nums[to] = nums[from];
    if (to === from) return;
    const id = tape.copy(cell[from]);
    at[cell[to]].gone = true;
    Object.assign(at[id], { col: to, gone: false });
    cell[to] = id;
  }
  const tags = () => [...i < n ? [{ name: 'i', cell: [0, i], side: 'up', lane: NOW }] : [], ...k < n ? [{ name: 'k', cell: [0, k], side: 'down', lane: KEEP_IT }] : []];
  const step = (lines, say, more) => snap(lines, say, { read, writes, k, tags: tags(), trays: { 0: kind === 'copy' ? [[KEEP_IT, 0, k]] : [[KEEP_IT, 0, k], [OUT, k, n]] }, ...more });
  const paint = (col, lane) => { at[cell[col]].lane = lane; };

  const all = tape.open(IN, 0);
  snap(['root'], `Remove every ${w(OUT, val)} from an array of ${count(n, 'number')}, without a second array.`, { read, writes, k: 0 });
  vars.k = `k = ${k}`;
  step(['k'], kind === 'copy' ? `${w(KEEP_IT, 'k')} starts at 0: nothing is kept yet.` : `${w(KEEP_IT, 'k')} starts at ${n}, past the end: nothing is thrown away yet.`, { tags: tags().filter(t => t.name === 'k') });

  while (i < k || kind === 'copy' && i < n) {
    const pass = tape.open(nums[i] === val ? OUT : KEEP_IT, 1), v = nums[i], hit = v === val, here = cell[i];
    vars.loop = `i = ${i}`; vars.test = kind === 'copy' ? `${v} != ${val} is ${!hit}` : `${v} == ${val} is ${hit}`;
    read++;
    paint(i, NOW);
    step(['test', 'loop'], hit ? kind === 'copy' ? `nums[${i}] is ${w(OUT, val)}, so skip it. ${w(KEEP_IT, 'k')} stays at ${k}.` : `nums[${i}] is ${w(OUT, val)}, so it has to go.` : `nums[${i}] is ${w(NOW, v)}, not ${val}, so it stays.`, { ids: [here] });
    if (kind === 'copy') {
      if (hit) paint(i, OUT);
      else {
        const same = i === k;
        write(k, i);
        at[here].lane = IN;                                     // the old copy does not matter any more
        paint(k, KEEP_IT);
        k++;
        vars.k = `k = ${k}`;
        step(['write', 'grow'], same ? `It is in place ${k - 1} already, so it is written over itself. ${w(KEEP_IT, 'k')} moves to ${k}.` : `Copy ${w(KEEP_IT, v)} to place ${k - 1}, and ${w(KEEP_IT, 'k')} moves to ${k}.`, { depth: 2, ids: [cell[k - 1]], moves: !same });
      }
      i++;
    } else if (hit) {
      const from = k - 1, moved = nums[from], missed = kind === 'skip' && moved === val && from > i;
      write(i, from);
      if (from !== i) paint(from, IN);
      k--;
      vars.k = `k = ${k}`;
      paint(i, from === i || missed ? OUT : kind === 'skip' ? KEEP_IT : IN);
      step(['write', 'grow'], from === i ? `It is the last one, so ${w(KEEP_IT, 'k')} moves to ${k} and nothing else changes.`
        : missed ? `The last number is ${w(OUT, val)} too, and this version ${w(OUT, 'never checks')} it.`
        : kind === 'skip' ? `The last number, ${moved}, fills the hole. This version goes on without checking it.`
        : `The last number, ${moved}, fills the hole. ${w(NOW, 'i')} stays at ${i} to check it.`, { depth: 2, ids: [cell[i]], bad: missed, moves: from !== i });
      if (kind === 'skip') i++;
    } else {
      paint(i, KEEP_IT);
      i++;
      if (kind === 'swap') { vars.loop = `i = ${i}`; step(['next'], `${w(KEEP_IT, v)} stays, and ${w(NOW, 'i')} moves to ${i}.`, { depth: 2, ids: [cell[i - 1]] }); }
    }
    tape.close(pass);
  }

  delete vars.loop; delete vars.test;
  const answer = nums.slice(0, k), right = !answer.includes(val);
  cell.forEach((id, col) => { at[id].lane = col >= k ? IN : nums[col] === val ? OUT : DONE; });
  vars.ret = `${k}`;
  const ending = !k ? 'Every number had to go, so nothing is kept.' : `The first ${k === 1 ? 'place is' : `${k} places are`} the answer${k < n ? ', and the rest does not matter' : ''}.`;
  step(['ret'], !right ? `Wrong answer: ${w(OUT, val)} is still ${k === 1 ? 'in the first place' : `among the first ${k}`}.` : `${kind === 'skip' ? `Right by luck: no ${val} filled a hole` : 'Done'}. ${ending}`,
    { tags: tags().filter(t => t.name === 'k'), bad: !right });
  tape.close(all);
  return { kind, list, val, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, writes };
}
