/* Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit, with no drawing in this file. trace(kind, { list, limit }) runs
   the real algorithm and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { heaps: {}, deques: {}, next: {}, stay: {} };

const heapsJava = stay => `import java.util.*;

class Solution {
    public int longestSubarray(int[] nums, int limit) {§root
        // Places in nums, with the largest and with the smallest number on top
        PriorityQueue<Integer> max = new PriorityQueue<>((a, b) -> Integer.compare(nums[b], nums[a]));§max
        PriorityQueue<Integer> min = new PriorityQueue<>((a, b) -> Integer.compare(nums[a], nums[b]));§min
        int left = 0, best = 0;§start
        for (int right = 0; right < nums.length; right++) {§loop
            max.offer(right);§offer
            min.offer(right);
${stay ? `            // Mistake: left moves on, but the numbers before it can still be on top
            if (nums[max.peek()] - nums[min.peek()] > limit) left++;§left` : `            while (nums[max.peek()] - nums[min.peek()] > limit) {§check
                left++;§left
                while (max.peek() < left) max.poll();§drop
                while (min.peek() < left) min.poll();
            }`}
            best = Math.max(best, right - left + 1);§best
        }
        return best;§ret
    }
}`;
const dequesJava = `import java.util.*;

class Solution {
    public int longestSubarray(int[] nums, int limit) {§root
        // Places in nums. The largest number comes first in max, and the smallest in min
        Deque<Integer> max = new ArrayDeque<>(), min = new ArrayDeque<>();§max
        int left = 0, best = 0;§start
        for (int right = 0; right < nums.length; right++) {§loop
            while (!max.isEmpty() && nums[max.peekLast()] < nums[right]) max.pollLast();§smaller
            while (!min.isEmpty() && nums[min.peekLast()] > nums[right]) min.pollLast();§larger
            max.addLast(right);§offer
            min.addLast(right);
            while (nums[max.peekFirst()] - nums[min.peekFirst()] > limit) {§check
                left++;§left
                if (max.peekFirst() < left) max.pollFirst();§drop
                if (min.peekFirst() < left) min.pollFirst();
            }
            best = Math.max(best, right - left + 1);§best
        }
        return best;§ret
    }
}`;
const nextJava = `class Solution {
    public int longestSubarray(int[] nums, int limit) {§root
        int left = 0, best = 0;§start
        for (int right = 0; right < nums.length; right++) {§loop
            // Mistake: this compares neighbours, but the limit is for any two numbers of the window
            if (right > 0 && Math.abs(nums[right] - nums[right - 1]) > limit) left = right;§left
            best = Math.max(best, right - left + 1);§best
        }
        return best;§ret
    }
}`;
const listing = kind => javaLines(kind === 'next' ? nextJava : kind === 'deques' ? dequesJava : heapsJava(kind === 'stay'));

const apart = list => Math.max(...list) - Math.min(...list);
// how long the longest window is whose numbers are all close enough
const longest = (list, limit) => { let best = 0; for (let l = 0; l < list.length; l++) for (let r = l; r < list.length && apart(list.slice(l, r + 1)) <= limit; r++) best = Math.max(best, r - l + 1); return best; };

function trace(kind, { list, limit }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, LOW = LESS, HIGH = GREATER, KEPT = LESS, BAD = EQUAL, next = kind === 'next', queued = kind === 'deques', stay = kind === 'stay', want = longest(list, limit), all = tape.open(IN, 0);
  const cell = list.map((v, col) => tape.add(v, { sheet: 0, col })), biggest = (a, b) => list[a.i] > list[b.i], smallest = (a, b) => list[a.i] < list[b.i];
  // the two heaps, or the two deques as rows of the same shape. A dry run says how large the trees get
  const size = [1, 1];
  if (!next && !queued) { const dry = [biggest, smallest].map(before => makeHeap(tape, 1, before)); let left = 0; for (let i = 0; i < n; i++) { dry.forEach((heap, k) => { heap.offer({ i, ids: [] }); size[k] = Math.max(size[k], heap.size); }); if (!stay) while (list[dry[0].top.i] - list[dry[1].top.i] > limit) { left++; dry.forEach(heap => { while (heap.top.i < left) heap.poll(); }); } } }
  const max = next || queued ? null : makeHeap(tape, 1, biggest, { most: size[0] }), min = next || queued ? null : makeHeap(tape, 1, smallest, { most: size[1], col: max.room.cols + 1 }), rows = [[], []];
  const seat = () => rows.forEach((row, r) => row.forEach(({ ids: [id] }, c) => Object.assign(at[id], { sheet: 1, row: r, col: c + 1 })));
  const board = { close: 24, sheets: [{ name: 'nums', cols: n, index: true }, ...next ? [] : [queued ? { cols: Math.max(n, 3) + 1, rows: 2, pitch: 1.15, print: [[0, 'max', 0], [0, 'min', 1]], start: 1 } : { cols: max.room.cols + 1 + min.room.cols, rows: Math.max(max.room.rows, min.room.rows), pitch: 1.25, start: 1, print: [[max.room.cols / 2 - .5, 'max'], [max.room.cols + .5 + min.room.cols / 2, 'min']] }]] };
  let left = 0, best = 0, seen = 0, found = null;
  const items = () => next ? [] : queued ? rows.flat() : [...max.items, ...min.items], tops = () => queued ? [rows[0][0], rows[1][0]] : [max.top, min.top];
  const step = (lines, say, { lane = LOW, ...more } = {}) => snap(lines, say, { seen, best, edges: max ? [...max.edges, ...min.edges] : [], trays: seen ? { 0: [[lane, left, seen]] } : {}, tags: seen ? [{ name: 'left', cell: [0, left], side: 'up', lane: IN }, ...left < seen - 1 ? [{ name: 'right', cell: [0, seen - 1], side: 'up', lane: IN }] : []] : [], ...more });
  // the largest number of the window is amber and the smallest blue, wherever they stand
  const paint = () => {
    cell.forEach((id, i) => { at[id].lane = i < left ? DONE : IN; });
    items().forEach(({ i, ids: [id] }) => { at[id].lane = i < left ? DONE : IN; });
    if (next) return;
    const [hi, lo] = tops();
    at[hi.ids[0]].lane = at[cell[hi.i]].lane = HIGH; at[lo.ids[0]].lane = at[cell[lo.i]].lane = LOW;
  };
  const note = () => { vars.start = `left = ${left}, best = ${best}`; };
  const keep = () => { if (seen - left > best) { best = seen - left; found = [left, seen]; } note(); };
  function finish(good) {
    const right = best === want;
    items().forEach(({ ids: [id] }) => { at[id].lane = IN; });
    cell.forEach((id, i) => { at[id].lane = found && i >= found[0] && i < found[1] ? right ? KEPT : BAD : DONE; });
    delete vars.loop; delete vars.start;
    vars.ret = `${best}`;
    step(['ret'], right ? good : `Wrong answer: ${w(BAD, best)}. The longest window in which any two numbers are close enough has ${want}.`, { bad: !right, tags: [], trays: { 0: [[right ? KEPT : BAD, ...found]] }, ids: cell.slice(...found) });
    tape.close(all);
    return { kind, list, limit, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: best, right, found };
  }
  const both = (hi, lo) => `The largest, ${w(HIGH, hi)}, and the smallest, ${w(LOW, lo)}, are ${hi - lo} apart`;

  step(next ? ['root'] : ['root', 'max'], next ? `This version only looks at neighbours, and keeps them if they are at most ${limit} apart.` : `The largest and the smallest number of the window may be at most ${limit} apart.`);
  note();
  for (let i = 0; i < n; i++) {
    const v = list[i], bar = tape.open(IN, 1);
    vars.loop = `right = ${i}`;
    if (next) {
      const far = i && Math.abs(v - list[i - 1]);
      if (far > limit) left = i;
      seen = i + 1;
      keep();
      paint();
      const window = list.slice(left, seen), off = apart(window) > limit, hi = Math.max(...window), lo = Math.min(...window);
      if (!off) at[cell[i]].lane = HIGH;
      else [hi, lo].forEach(x => { at[cell[left + window.indexOf(x)]].lane = BAD; });
      bar.lane = far > limit ? HIGH : off ? BAD : KEPT;
      step([far > limit ? 'left' : 'best', 'loop'], !i ? `The window starts with ${w(HIGH, v)}.` : far > limit ? `${w(HIGH, v)} is ${far} away from ${list[i - 1]}. That is more than ${limit}, so a new window starts here.`
        : off ? `${v} is just ${far} away from ${list[i - 1]}, so it joins. But ${w(BAD, hi)} and ${w(BAD, lo)} ${w(BAD, `are ${hi - lo} apart`)}.` : `${w(HIGH, v)} is ${far} away from ${list[i - 1]}, so it joins the window.`, { lane: off ? BAD : LOW, ids: cell.slice(left, seen), bad: off });
      tape.close(bar);
      continue;
    }

    const copies = [tape.copy(cell[i]), tape.copy(cell[i])];
    copies.forEach(id => { at[id].gone = false; });
    const old = [[], []];
    if (queued) {
      rows.forEach((row, r) => { while (row.length && (r ? list[row.at(-1).i] > v : list[row.at(-1).i] < v)) old[r].unshift(row.pop()); row.push({ i, ids: [copies[r]] }); });
      old.flat().forEach(({ ids: [id] }) => { at[id].gone = true; });
      seat();
    } else { max.offer({ i, ids: [copies[0]] }); min.offer({ i, ids: [copies[1]] }); }
    seen = i + 1;
    paint();
    const gap = () => { const [hi, lo] = tops(); return list[hi.i] - list[lo.i]; }, ids = () => [cell[left], cell[i], ...items().map(({ ids: [id] }) => id)];
    if (queued) {
      const r = old[0].length ? 0 : 1, out = old[r].map(({ i }) => list[i]), names = out.length > 3 ? `${out.length} ${r ? 'larger' : 'smaller'} ones` : `${out.slice(0, -1).join(', ')}${out.length > 1 ? ' and ' : ''}${out.at(-1)}`;
      note();
      step([...out.length ? [r ? 'larger' : 'smaller'] : ['offer'], ...out.length ? ['offer'] : [], 'loop'], out.length ? `${v} joins both. ${names} can never be the ${r ? 'smallest' : 'largest'} again, so ${out.length > 1 ? 'they leave' : 'it leaves'} ${r ? 'min' : 'max'}.` : `${v} joins the window, and stands at the end of both rows.`, { ids: ids() });
    }
    const [hi, lo] = tops(), wide = gap() > limit, more = queued ? { depth: 2 } : {}, joins = queued ? '' : `${v} joins. `;
    if (stay && wide) {
      const passed = list[left], ghost = [hi, lo].find(({ i }) => i < left), fine = apart(list.slice(left, seen)) <= limit;
      left++;
      keep();
      paint();
      const bad = !!ghost && fine;
      if (bad) at[ghost.ids[0]].lane = at[cell[ghost.i]].lane = BAD;
      bar.lane = bad ? BAD : HIGH;
      step(['left', 'offer', 'loop'], bad ? `${joins}${w(BAD, list[ghost.i])} ${w(BAD, `is still on top of ${ghost === hi ? 'max' : 'min'}`)}, though it has left. So left goes on for nothing.` : `${joins}${w(HIGH, list[hi.i])} and ${w(LOW, list[lo.i])} are ${list[hi.i] - list[lo.i]} apart, so left goes past ${passed}. But nothing leaves the heaps.`, { ids: ids(), bad });
      tape.close(bar);
      continue;
    }
    if (!wide) keep();
    bar.lane = wide ? HIGH : KEPT;
    step(wide ? ['check', ...queued ? [] : ['offer'], 'loop'] : ['best', ...queued ? [] : ['offer'], 'loop'], seen - left === 1 ? `The window starts with ${w(LOW, v)}, the only number in it.` : `${joins}${both(list[hi.i], list[lo.i])}${wide ? `, more than ${limit}.` : ', so the window can stay.'}`, { ...more, ids: ids() });
    while (gap() > limit) {
      const passed = list[left], gone = [], out = [];
      left++;
      if (queued) rows.forEach((row, r) => { if (row[0].i < left) { gone.push(row.shift()); out.push(['max', 'min'][r]); } }); else [max, min].forEach(heap => { while (heap.top.i < left) gone.push(heap.poll()); });
      gone.forEach(({ ids: [id] }) => { at[id].gone = true; });
      if (queued) seat();
      paint();
      keep();
      const [hi, lo] = tops(), still = gap() > limit;
      step(['left', ...gone.length ? ['drop'] : [], 'check', 'loop'], `left goes past ${passed}${queued ? out.length ? `, which leaves ${out.join(' and ')}` : ', which is in no row' : gone.length ? ', and old tops leave' : ', which is on no top'}. ${seen - left === 1 ? `Now only ${w(LOW, v)} is left` : `Now ${w(HIGH, list[hi.i])} and ${w(LOW, list[lo.i])} are ${gap()} apart${still ? ', still too much' : ''}`}.`, { depth: 2, ids: ids() });
    }
    tape.close(bar);
  }
  const why = `The longest window has ${w(KEPT, count(best, 'number'))}`;
  return finish(next ? 'Right by luck: comparing neighbours was enough here.' : stay ? 'Right by luck: an old number on top did no harm.' : `Done. ${why}, and any two of them are at most ${limit} apart.`);
}
