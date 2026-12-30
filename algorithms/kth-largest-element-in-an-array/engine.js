/* Kth Largest Element in an Array, with no drawing in this file. trace(kind, { list, k }) runs the real algorithm and records every
   step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { select: {}, heap: { sign: 1 }, top: { sign: -1 } };       // sign -1 is a heap with the largest number on top

const selectJava = `import java.util.*;

class Solution {
    private final Random random = new Random();

    public int findKthLargest(int[] nums, int k) {§root
        // Where the answer would be if nums were sorted
        int want = nums.length - k;§want
        int low = 0, high = nums.length - 1;§range

        while (true) {
            // 1. Split around a random pivot
            int pivot = nums[low + random.nextInt(high - low + 1)];§pivot
            int less = low, i = low, more = high;§parts
            while (i <= more) {§scan
                if (nums[i] < pivot) swap(nums, less++, i++);§less
                else if (nums[i] > pivot) swap(nums, i, more--);§more
                else i++;§same
            }

            // 2. Go on in the part that has the answer
            if (want < less) high = less - 1;§left
            else if (want > more) low = more + 1;§right
            else return pivot;§ret
        }
    }

    private void swap(int[] nums, int a, int b) {
        int old = nums[a];
        nums[a] = nums[b];
        nums[b] = old;
    }
}`;
const heapJava = top => `import java.util.*;

class Solution {
    public int findKthLargest(int[] nums, int k) {§root
${top ? `        // Mistake: the largest number is on top, so it is the one that leaves
        PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());§heap` : `        // The smallest number is on top
        PriorityQueue<Integer> heap = new PriorityQueue<>();§heap`}
        for (int num : nums) {§loop
            heap.offer(num);§offer
            if (heap.size() > k) {§full
                heap.poll();§poll
            }
        }
        return heap.peek();§ret
    }
}`;
const listing = kind => javaLines(kind === 'select' ? selectJava : heapJava(kind === 'top'));

/* ---- what each version costs ---- */
const COSTS = {
  select: {
    time: { average: 'n', worst: 'n²', why: 'Only the part with the answer is split again, so with random pivots all splits together look at fewer than 4n numbers on average. The worst case picks the smallest or largest number nearly every time.' },
    space: { worst: '1', why: 'The numbers are swapped inside the array, and a loop goes on with the next part, so no calls are waiting.' }
  },
  heap: {
    time: { worst: 'n log k', why: 'Each of the n numbers joins the heap, and once there are more than k, one leaves again. Both move a number along one path of the tree, which has about log k levels.' },
    space: { worst: 'k', why: 'The heap never holds more than k + 1 numbers.' }
  },
  top: {
    time: { worst: 'n log k', why: 'The same calls as in the solution. Only the order inside the heap is turned round.' },
    space: { worst: 'k', why: 'The heap never holds more than k + 1 numbers. They are just the wrong ones.' }
  },
  note: 'Sorting them all would take O(n log n). Quickselect is faster on average, and the heap has to keep only k numbers, even if more keep coming.'
};
const nth = (k, word) => k === 1 ? word : `${k}${['th', 'st', 'nd', 'rd'][k % 10 < 4 && (k < 10 || k > 20) ? k % 10 : 0]} ${word}`;

function trace(kind, { list, k }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, want = [...list].sort((a, b) => b - a)[k - 1];
  const lowest = Math.min(...list), highest = Math.max(...list), tall = v => highest === lowest ? .7 : .45 + .75 * (v - lowest) / (highest - lowest);
  const cell = list.map((v, col) => tape.add(v, { col }, kind === 'select' ? tall(v) : .5)), value = id => tape.blocks[id].marks[0];
  const board = { sheets: [{ name: 'nums', cols: n, index: true, pitch: kind === 'select' ? 1.5 : 1.1 }] }, all = tape.open(IN, 0);
  let looks = 0;
  const finish = answer => { tape.close(all); return { kind, list, k, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right: answer === want, looks }; };
  snap(['root'], `Find the ${nth(k, 'largest')} of ${count(n, 'number')}${n > 1 ? ', without sorting them all' : ''}.`, { looks, left: n });

  if (kind === 'select') {
    const goal = n - k;
    let low = 0, high = n - 1, seed = rng(list.reduce((t, v) => t * 31 + v | 0, n)), depth = 1;
    const mark = { name: 'want', cell: [0, goal], side: 'down', lane: EQUAL };
    const step = (lines, say, more) => snap(lines, say, { looks, left: high - low + 1, tags: [mark], ...more });
    const swap = (a, b) => { [cell[a], cell[b]] = [cell[b], cell[a]]; at[cell[a]].col = a; at[cell[b]].col = b; };
    vars.want = `${n} - ${k} = ${goal}`; vars.range = `${low} to ${high}`;
    step(['want', 'range'], `If they were sorted, the answer would be in place ${goal}. Only that place has to be right.`);
    for (;;) {
      const round = tape.open(depth++ % 2 ? LESS : GREATER, 1), chosen = cell[low + Math.floor(seed() * (high - low + 1))], pivot = value(chosen);
      let less = low, i = low, more = high;
      const from = low, to = high;
      const look = (lines, say, more_ = {}) => step(lines, say, {
        trays: { 0: [[LESS, from, less], [EQUAL, less, i], [GREATER, more + 1, to + 1]] },
        tags: [mark, ...i <= more ? [{ name: 'i', cell: [0, i], side: 'up', lane: IN }] : []], ...more_
      });
      vars.pivot = `pivot: ${pivot}`;
      at[chosen].lane = EQUAL;
      look(['pivot', 'parts'], `Pick ${w(EQUAL, pivot)} as the pivot, and split ${from === to ? 'the only number left' : `places ${from} to ${to}`} around it.`, { ids: [chosen], tags: [mark, { name: 'pivot', id: chosen, side: 'up', lane: EQUAL }] });
      while (i <= more) {
        const id = cell[i], v = value(id);
        looks++;
        if (v < pivot) { at[id].lane = LESS; swap(less, i); less++; i++; look(['less', 'scan'], `${w(LESS, v)} is less than ${pivot}, so it goes to the front part.`, { depth: 2, ids: [id] }); }
        else if (v > pivot) { at[id].lane = GREATER; swap(i, more); more--; look(['more', 'scan'], `${w(GREATER, v)} is greater than ${pivot}, so it goes to the back part.`, { depth: 2, ids: [id] }); }
        else { at[id].lane = EQUAL; i++; look(['same', 'scan'], `${w(EQUAL, v)} is equal to the pivot, so it stays in the middle.`, { depth: 2, ids: [id] }); }
      }
      if (goal >= less && goal <= more) {
        cell.forEach((id, col) => { at[id].lane = col === goal ? EQUAL : DONE; });
        delete vars.range;
        vars.ret = `${pivot}`;
        step(['ret'], `Place ${goal} is in the middle part, so the answer is ${w(EQUAL, pivot)}.${n > 1 ? ' The other parts were never sorted.' : ''}`, { left: 1, ids: [cell[goal]], trays: { 0: [[EQUAL, goal, goal + 1]] } });
        tape.close(round);
        return finish(pivot);
      }
      const front = goal < less;
      if (front) high = less - 1; else low = more + 1;
      cell.forEach((id, col) => { at[id].lane = col < low || col > high ? DONE : IN; });
      vars.range = `${low} to ${high}`;
      step([front ? 'left' : 'right', 'range'], `Place ${goal} is in the ${front ? w(LESS, 'front') : w(GREATER, 'back')} part, so ${low === high ? `only place ${low} is` : `places ${low} to ${high} are`} left.`, { ids: cell.slice(low, high + 1), trays: { 0: [[front ? LESS : GREATER, low, high + 1]] } });
      tape.close(round);
    }
  }

  // the k largest are all that are more than the answer, and as many equal to it as it takes to get to k
  const thrown = [], equal = values => values.filter(v => v === want).length, more = list.filter(v => v > want).length;
  const lost = v => v > want || v === want && equal(list) - equal(thrown) < k - more;
  const { sign } = KINDS[kind], first = sign > 0 ? 'smallest' : 'largest', heap = makeHeap(tape, 1, (a, b) => sign * (a.v - b.v) < 0, { most: Math.min(n, k + 1), cols: n });
  board.sheets.push({ name: 'heap', ...heap.room, start: 1 });
  const paint = () => heap.items.forEach(({ ids: [id] }, p) => { at[id].lane = p ? IN : LESS; });
  const step = (lines, say, more) => snap(lines, say, { looks, left: heap.size, on: 1, edges: heap.edges, tags: heap.size ? [{ name: 'peek()', id: heap.ids[0], side: 'up', lane: LESS }] : [], ...more });
  vars.heap = 'empty';
  step(['heap'], `An empty heap. It keeps its ${w(sign > 0 ? LESS : EQUAL, first)} number on top.`);
  list.forEach((v, i) => {
    const pass = tape.open(GREATER, 1), id = cell[i], under = heap.size, full = under + 1 > k, lines = full ? ['offer', 'loop'] : ['offer', 'loop', 'full'];
    looks++;
    heap.push({ v, ids: [id] });
    paint();
    at[id].lane = GREATER;
    vars.loop = `num: ${v}`; vars.heap = `${heap.size} in it`;
    if (full) delete vars.full; else vars.full = `${heap.size} > ${k} is false`;
    step(lines, `${w(GREATER, v)} joins the heap in the last place.`, { ids: heap.ids });
    const p = heap.rise();
    if (p !== under) { paint(); at[id].lane = GREATER; step(lines, `It is ${sign > 0 ? 'smaller' : 'larger'} than the number above it, so it moves up${p ? '' : ' to the top'}.`, { depth: 2, ids: heap.ids }); }
    if (full) {
      vars.full = `${heap.size} > ${k} is true`;
      const { v: old, ids: [out] } = heap.take(), words = `${k + 1} numbers are one too many, so the top leaves.`;
      thrown.push(old);
      const bad = lost(old);
      looks++;
      Object.assign(at[out], { sheet: 0, col: cell.indexOf(out), row: 0, lane: bad ? EQUAL : DONE });
      paint();
      vars.heap = `${heap.size} in it`;
      step(['poll', 'full'], bad ? `${words} But ${w(EQUAL, old)} is ${k === 1 ? 'the largest' : `one of the ${k} largest`}: it is ${w(EQUAL, 'lost')}.` : `${words} ${sign > 0 ? `${old} cannot be the answer.` : `Here ${old} is no loss.`}`, { depth: 2, ids: [out, ...heap.ids], bad, tags: [] });
      if (heap.sink()) { paint(); step(['poll', 'full'], `The last number took its place, and sinks until the ${first} is on top again.`, { depth: 2, ids: heap.ids }); }
    }
    tape.close(pass);
  });
  delete vars.loop; delete vars.full;
  paint();
  const { v: answer, ids: [top] } = heap.top, right = answer === want;
  at[top].lane = right ? LESS : EQUAL;
  vars.ret = `${answer}`;
  step(['ret'], !right ? `Wrong answer: ${w(EQUAL, answer)} instead of ${want}. ${k === n ? 'All of them are in the heap, but the largest is on top' : `The heap kept the ${k === 1 ? 'smallest' : `${k} smallest`}`}.` : sign < 0 ? `Right by luck: ${answer} is the ${nth(k, 'largest')} and also the ${nth(k, 'smallest')}.` : `The heap has the ${k === 1 ? 'largest number' : `${k} largest`}, and ${k === 1 ? 'it' : 'the smallest of those'} is the answer: ${w(LESS, answer)}.`, { ids: heap.ids, bad: !right });
  return finish(answer);
}
