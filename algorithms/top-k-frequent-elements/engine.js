/* Top K Frequent Elements, with no drawing in this file. trace(kind, { list, k }) runs the real algorithm on a list of numbers and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { heap: {}, bucket: {}, value: {}, single: {} };

const heapJava = value => `import java.util.*;

class Solution {
    public int[] topKFrequent(int[] nums, int k) {§root
        Map<Integer, Integer> count = new HashMap<>();§map
        for (int num : nums) count.merge(num, 1, Integer::sum);§count
${value ? `        // Mistake: this heap compares the numbers, not how often they are there
        PriorityQueue<Integer> heap = new PriorityQueue<>();§heap` : `        // The least frequent number is on top, so it is the one that leaves
        PriorityQueue<Integer> heap = new PriorityQueue<>((a, b) -> Integer.compare(count.get(a), count.get(b)));§heap`}
        for (int num : count.keySet()) {§loop
            heap.offer(num);§offer
            if (heap.size() > k) heap.poll();§poll
        }
        int[] top = new int[k];§top
        for (int i = k - 1; i >= 0; i--) top[i] = heap.poll();§fill
        return top;§ret
    }
}`;
const bucketJava = single => `import java.util.*;

class Solution {
    public int[] topKFrequent(int[] nums, int k) {§root
        Map<Integer, Integer> count = new HashMap<>();§map
        for (int num : nums) count.merge(num, 1, Integer::sum);§count
${single ? `        // Mistake: a bucket has room for one number, but others can be there equally often
        Integer[] buckets = new Integer[nums.length + 1];§buckets
        for (int num : count.keySet()) buckets[count.get(num)] = num;§put` : `        // Bucket 1 is for numbers that are there once, bucket 2 for twice, and so on
        List<List<Integer>> buckets = new ArrayList<>();§buckets
        for (int i = 0; i <= nums.length; i++) buckets.add(new ArrayList<>());
        for (int num : count.keySet()) buckets.get(count.get(num)).add(num);§put`}
        int[] top = new int[k];§top
        int n = 0;
${single ? `        for (int times = nums.length; times > 0 && n < k; times--) {§loop
            if (buckets[times] != null) top[n++] = buckets[times];§take
        }` : `        for (int times = nums.length; n < k; times--) {§loop
            for (int num : buckets.get(times)) if (n < k) top[n++] = num;§take
        }`}
        return top;§ret
    }
}`;
const listing = kind => javaLines(kind === 'heap' || kind === 'value' ? heapJava(kind === 'value') : bucketJava(kind === 'single'));

const often = n => n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`;
// how often each number is there, in the order in which they come
const counts = list => { const all = new Map; for (const v of list) all.set(v, (all.get(v) || 0) + 1); return all; };

function trace(kind, { list, k }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, heaped = kind === 'heap' || kind === 'value', value = kind === 'value', single = kind === 'single', all = tape.open(IN, 0);
  const count_ = counts(list), keys = [...count_.keys()], size = keys.length, want = [...count_.values()].sort((a, b) => b - a).slice(0, k), limit = want.at(-1), order = hashOrder(list), MAP = 1, WORK = 2, TOP = heaped ? 2 : 3;
  const row = list.map((v, col) => tape.add(v, { sheet: 0, col })), map = makeMap(tape, MAP);
  // the heap has the result to its right, and the buckets have it on a sheet in front
  const heap = heaped ? makeHeap(tape, WORK, (a, b) => value ? a.num < b.num : a.n < b.n, { most: Math.min(size, k + 1), cols: n - k - 1.5 }) : null, right = heaped ? heap.room.cols + 1.5 : 0, middle = heaped ? (heap.room.rows - 1) / 2 : 0, piles = Array.from({ length: n + 1 }, (_, times) => makePile(tape, WORK, times));
  const board = { close: 24, sheets: [{ name: 'nums', cols: n }, { name: 'count', cols: size + 1, rows: 2, pitch: 1.15, start: 1, print: [[0, 'num', 0], [0, 'count', 1]] },
    ...heaped ? [{ name: 'heap', ...heap.room, cols: right + k, start: 2, print: [[right - 1, 'top', middle]] }] : [{ name: 'buckets', cols: n + 1, index: true, start: 2 }, { name: 'top', cols: Math.max(k, 3), start: 2 }]] };
  let seen = 0, kept = 0, done = 0;
  const step = (lines, say, more) => snap(lines, say, { seen, kept, done, on: WORK, edges: heap?.edges || [], ...more });
  const key = num => map.ids(num)[0], lit = (num, lane) => { at[key(num)].lane = lane; };
  const thrown = [], lost = num => { const c = count_.get(num); return c > limit || c === limit && keys.filter(v => count_.get(v) === limit).length - thrown.filter(v => count_.get(v) === limit).length < want.filter(v => v === limit).length; };
  const result = [], cells = [];
  // a number stands in the result, as a copy of the block from
  function place(num, col, from, lane) {
    const id = from === undefined ? tape.add(num, {}) : tape.copy(from, num);
    Object.assign(at[id], { sheet: TOP, row: middle, col: right + col, level: 0, lane, gone: false, text: undefined });
    result[col] = num; cells[col] = id; done++;
    return id;
  }
  function finish(good) {
    // a 0 that nothing was written over can look like a number of the list
    const got = [...new Set(result)].filter(num => map.has(num)).map(num => count_.get(num)).sort((a, b) => b - a), ok = got.join() === want.join();
    result.forEach((num, col) => { const first = result.indexOf(num) === col, fine = first && count_.get(num) >= limit; at[cells[col]].lane = fine ? KEPT : BAD; if (first && map.has(num)) lit(num, fine ? KEPT : BAD); });
    // those that should be in the result: all that are there more often than the last one, and those that are there as often if one is missing
    const short = got.filter(c => c === limit).length < want.filter(c => c === limit).length, missed = keys.filter(num => !result.includes(num) && (count_.get(num) > limit || short && count_.get(num) === limit)).sort((a, b) => count_.get(b) - count_.get(a));
    if (!ok) missed.forEach(num => lit(num, BAD));
    vars.ret = `[${result.join(', ')}]`;
    step(['ret'], ok ? good : `Wrong answer: ${w(BAD, missed[0])} is there ${often(count_.get(missed[0]))}, but it is ${w(BAD, 'not in the result')}.`, { on: TOP, ids: cells, bad: !ok });
    tape.close(all);
    return { kind, list, k, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: result, right: ok, size };
  }

  step(['root', 'map'], 'First, a map counts how often each number is there.', { on: 0 });
  for (const num of order) map.put(num, count_.get(num), row[list.indexOf(num)]);
  [...row, ...map.all].forEach(id => { at[id].lane = IN; });
  row.forEach(id => { at[id].lane = DONE; });
  vars.map = map.text();
  step(['count', 'map'], size === 1 ? `${list[0]} is the only number.` : `There are ${size} different numbers, and the map has the count of each.`, { on: MAP, ids: map.all });

  if (heaped) {
    const paint = () => heap.items.forEach(({ num, ids }) => { at[ids[0]].lane = IN; at[ids[1]].lane = KEPT; lit(num, KEPT); });
    step(['heap'], value ? `The heap keeps ${count(k, 'number')}. It has the smallest number on top.` : `The heap keeps ${count(k, 'number')}. ${k > 1 ? 'The least frequent of them is on top.' : 'Any other one leaves.'}`);
    for (const num of order) {
      const bar = tape.open(NOW, 1), times = count_.get(num), [head, foot] = map.ids(num), ids = [tape.copy(foot, times), tape.copy(head, num)], full = heap.size >= k;
      ids.forEach(id => { at[id].gone = false; });
      heap.offer({ num, n: times, ids });
      paint();
      at[ids[1]].lane = NOW; lit(num, NOW);
      seen++; kept = heap.size;
      vars.loop = `num = ${num}`;
      step(['offer', 'loop'], `${w(NOW, num)} is there ${often(times)}. It goes into the heap${heap.top.num === num && heap.size > 1 ? ', and to the top.' : '.'}`, { ids: heap.ids });
      if (full) {
        const out = heap.take();
        thrown.push(out.num);
        const bad = lost(out.num);
        heap.sink();
        paint();
        out.ids.forEach(id => { at[id].gone = true; });
        lit(out.num, bad ? BAD : DONE);
        kept = heap.size;
        step(['poll', 'loop'], `${count(k + 1, 'number')} are one too many, so the top leaves${bad ? `. But ${w(BAD, out.num)} is ${w(BAD, k > 1 ? `one of the ${k} most frequent` : 'the most frequent')}.` : `: ${out.num}, the ${value ? 'smallest' : 'least frequent'}.`}`, { depth: 2, ids: heap.ids, bad });
      }
      tape.close(bar);
    }
    delete vars.loop;
    for (let i = k - 1; i >= 0; i--) {
      const { num, ids } = heap.take();
      heap.sink();
      at[ids[0]].gone = true;
      place(num, i, ids[1], KEPT);
      at[ids[1]].gone = true;
      kept = heap.size;
      vars.top = `[${Array.from({ length: k }, (_, col) => result[col] ?? 0).join(', ')}]`;
      step(['fill', 'top'], i ? `${w(KEPT, num)} is on top now, so it goes to place ${i} of the result.` : `${w(KEPT, num)} was ${k > 1 ? 'in the heap to the end, so it comes first' : 'the only one in the heap'}.`, { on: TOP, ids: [...heap.ids, ...cells.filter(id => id !== undefined)] });
    }
    return finish(value ? `Right by luck: ${size === k ? 'no number had to leave' : `the ${k > 1 ? `${k} largest numbers are` : 'largest number is'} also the most frequent`}.` : `Done. ${k > 1 ? `These ${k} numbers are` : 'This number is'} there most often.`);
  }

  step(['buckets'], single ? 'Every bucket has room for one number. Its place says how often that number is there.' : 'Every bucket is for the numbers that are there equally often. Its place says how often.');
  for (const num of order) {
    const bar = tape.open(NOW, 1), times = count_.get(num), pile = piles[times], id = tape.copy(key(num), num), old = single ? pile.ids[0] : undefined, gone = old === undefined ? null : tape.blocks[old].marks[0];
    if (gone !== null) { pile.pop(); at[old].gone = true; thrown.push(gone); }
    const bad = gone !== null && lost(gone);
    piles.forEach(({ ids }) => ids.forEach(id => { at[id].lane = KEPT; })); order.slice(0, seen).forEach(num => { if (LANE[at[key(num)].lane] !== 'equal') lit(num, thrown.includes(num) ? at[key(num)].lane : KEPT); });
    pile.push(id);
    Object.assign(at[id], { gone: false, lane: NOW });
    lit(num, NOW);
    if (gone !== null) lit(gone, bad ? BAD : DONE);
    seen++; kept = piles.flatMap(({ ids }) => ids).length;
    vars.put = `num = ${num}`;
    step(['put', 'buckets'], gone === null ? `${w(NOW, num)} is there ${often(times)}, so it goes into bucket ${times}${pile.ids.length > 1 ? ' too' : ''}.` : `${w(NOW, num)} is there ${often(times)} too. In bucket ${times} it takes the place of ${bad ? w(BAD, gone) : gone}${bad ? `, which is ${w(BAD, 'lost')}` : ''}.`, { ids: piles.flatMap(({ ids }) => ids), bad });
    tape.close(bar);
  }
  delete vars.put;
  piles.forEach(({ ids }) => ids.forEach(id => { at[id].lane = IN; }));
  let empty = 0;
  for (let times = n; times > 0 && result.length < k; times--) {
    const { ids } = piles[times];
    if (!ids.length) { empty++; continue; }
    const bar = tape.open(KEPT, 1), took = ids.slice(0, k - result.length), nums = took.map(id => tape.blocks[id].marks[0]);
    took.forEach((id, i) => { at[id].lane = KEPT; place(nums[i], result.length, id, KEPT); });
    vars.loop = `times = ${times}`; vars.top = `[${Array.from({ length: k }, (_, col) => result[col] ?? 0).join(', ')}]`;
    const names = nums.length > 1 ? `${nums.slice(0, -1).map(v => w(KEPT, v)).join(', ')} and ${w(KEPT, nums.at(-1))}` : w(KEPT, nums[0]);
    step(['take', 'loop'], `${empty ? `Bucket${empty > 1 ? `s ${times + empty} to ${times + 1} are` : ` ${times + 1} is`} empty. ` : ''}From bucket ${times}, ${names} ${nums.length > 1 ? 'go' : 'goes'} into the result.`, { on: TOP, ids: [...ids, ...cells] });
    empty = 0;
    tape.close(bar);
  }
  delete vars.loop;
  while (result.length < k) place(0, result.length, undefined, BAD);
  vars.top = `[${result.join(', ')}]`;
  return finish(single ? `Right by luck: no ${size === k ? 'two numbers were' : 'number of the result was'} there equally often.` : `Done. ${k > 1 ? `These ${k} numbers are` : 'This number is'} there most often, and nothing had to be sorted.`);
}
