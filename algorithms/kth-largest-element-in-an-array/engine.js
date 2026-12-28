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
  // the heap is kept the way java.util.PriorityQueue keeps it: the children of place p are 2p + 1 and 2p + 2
  const { sign } = KINDS[kind], heap = [], first = sign > 0 ? 'smallest' : 'largest', before = (a, b) => sign * (value(a) - value(b)) < 0;
  const levels = Math.floor(Math.log2(Math.min(n, k + 1))) + 1, wide = Math.max(n, 2 ** (levels - 1)), leaf = Math.min(1.6, wide / 2 ** (levels - 1));
  board.sheets.push({ name: 'heap', cols: wide, rows: levels, pitch: 1.25, start: 1 });
  const seat = p => { const row = Math.floor(Math.log2(p + 1)), across = 2 ** row, col = p + 1 - across; return { sheet: 1, row, col: wide / 2 - .5 + ((col + .5) / across - .5) * 2 ** (levels - 1) * leaf }; };
  const settle = () => heap.forEach((id, p) => Object.assign(at[id], seat(p), { lane: p ? IN : LESS }));
  const step = (lines, say, more) => snap(lines, say, { looks, left: heap.length, on: 1, edges: heap.slice(1).map((id, p) => [heap[p >> 1], id]), tags: heap.length ? [{ name: 'peek()', id: heap[0], side: 'up', lane: LESS }] : [], ...more });
  vars.heap = 'empty';
  step(['heap'], `An empty heap. It keeps its ${w(sign > 0 ? LESS : EQUAL, first)} number on top.`);
  list.forEach((v, i) => {
    const pass = tape.open(GREATER, 1), id = cell[i], under = heap.push(id) - 1, full = heap.length > k, lines = full ? ['offer', 'loop'] : ['offer', 'loop', 'full'];
    let p = under;
    looks++;
    settle();
    at[id].lane = GREATER;
    vars.loop = `num: ${v}`; vars.heap = `${heap.length} in it`;
    if (full) delete vars.full; else vars.full = `${heap.length} > ${k} is false`;
    step(lines, `${w(GREATER, v)} joins the heap in the last place.`, { ids: heap });
    while (p && before(heap[p], heap[(p - 1) >> 1])) { const up = (p - 1) >> 1; [heap[p], heap[up]] = [heap[up], heap[p]]; p = up; }
    if (p !== under) { settle(); at[id].lane = GREATER; step(lines, `It is ${sign > 0 ? 'smaller' : 'larger'} than the number above it, so it moves up${p ? '' : ' to the top'}.`, { depth: 2, ids: heap }); }
    if (full) {
      const out = heap[0], words = `${k + 1} numbers are one too many, so the top leaves.`;
      thrown.push(value(out));
      const bad = lost(value(out));
      vars.full = `${heap.length} > ${k} is true`;
      looks++;
      Object.assign(at[out], { sheet: 0, col: cell.indexOf(out), row: 0, lane: bad ? EQUAL : DONE });
      heap[0] = heap.pop();
      let q = 0, moved = false;
      settle();
      vars.heap = `${heap.length} in it`;
      step(['poll', 'full'], bad ? `${words} But ${w(EQUAL, value(out))} is ${k === 1 ? 'the largest' : `one of the ${k} largest`}, and now it is ${w(EQUAL, 'lost')}.` : `${words} ${sign > 0 ? `${value(out)} cannot be the answer.` : `Here ${value(out)} is no loss.`}`, { depth: 2, ids: [out, ...heap], bad, tags: [] });
      for (;;) {
        let c = q * 2 + 1;
        if (c + 1 < heap.length && before(heap[c + 1], heap[c])) c++;
        if (c >= heap.length || !before(heap[c], heap[q])) break;
        [heap[q], heap[c]] = [heap[c], heap[q]]; q = c; moved = true;
      }
      if (moved) { settle(); step(['poll', 'full'], `The last number took its place, and sinks until the ${first} is on top again.`, { depth: 2, ids: heap }); }
    }
    tape.close(pass);
  });
  delete vars.loop; delete vars.full;
  settle();
  const answer = value(heap[0]), right = answer === want;
  at[heap[0]].lane = right ? LESS : EQUAL;
  vars.ret = `${answer}`;
  step(['ret'], !right ? `Wrong answer: ${w(EQUAL, answer)} instead of ${want}. ${k === n ? 'All of them are in the heap, but the largest is on top' : `The heap kept the ${k === 1 ? 'smallest' : `${k} smallest`}`}.` : sign < 0 ? `Right by luck: ${answer} is the ${nth(k, 'largest')} and also the ${nth(k, 'smallest')}.` : `The heap has the ${k === 1 ? 'largest number' : `${k} largest`}, and ${k === 1 ? 'it' : 'the smallest of those'} is the answer: ${w(LESS, answer)}.`, { ids: heap, bad: !right });
  return finish(answer);
}
