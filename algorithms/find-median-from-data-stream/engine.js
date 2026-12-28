/* Find Median from Data Stream, with no drawing in this file. trace(kind, { list }) runs the real algorithm on a list of calls and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { heaps: {}, sorted: {}, turns: {}, whole: {} };

const heapsJava = kind => `import java.util.*;

class MedianFinder {
    // The smaller half has its largest number on top, and the larger half its smallest
    private final PriorityQueue<Integer> small = new PriorityQueue<>(Collections.reverseOrder());§small
    private final PriorityQueue<Integer> large = new PriorityQueue<>();§large

    public void addNum(int num) {§add
${kind === 'turns' ? `        // Mistake: the heaps take turns, although the number can belong to the other half
        if (small.size() == large.size()) small.offer(num);§even
        else large.offer(num);§odd` : `        // Through one heap into the other, so that every number ends up in the right half
        if (small.size() == large.size()) {§even
            large.offer(num);§one
            small.offer(large.poll());§two
        } else {§odd
            small.offer(num);§three
            large.offer(small.poll());§four
        }`}
    }

    public double findMedian() {§find
        if (small.size() > large.size()) return small.peek();§top
${kind === 'whole' ? `        // Mistake: whole numbers are divided by a whole number, so half of the time a half is lost
        return (small.peek() + large.peek()) / 2;§middle` : '        return (small.peek() + large.peek()) / 2.0;§middle'}
    }
}`;
const sortedJava = `import java.util.*;

class MedianFinder {
    private final List<Integer> nums = new ArrayList<>();§nums

    public void addNum(int num) {§add
        int place = Collections.binarySearch(nums, num);§search
        // If it is not there yet, the place where it belongs is -place - 1
        nums.add(place < 0 ? -place - 1 : place, num);§insert
    }

    public double findMedian() {§find
        int n = nums.size();§size
        return (nums.get((n - 1) / 2) + nums.get(n / 2)) / 2.0;§middle
    }
}`;
const listing = kind => javaLines(kind === 'sorted' ? sortedJava : heapsJava(kind));

// what every findMedian should return
function mediansOf(list) {
  const nums = [];
  return list.map(([name, x]) => { if (name === 'addNum') { nums.push(x); return undefined; } nums.sort((a, b) => a - b); return (nums[nums.length - 1 >> 1] + nums[nums.length >> 1]) / 2; });
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, SMALL = LESS, LARGE = GREATER, KEPT = LESS, BAD = EQUAL, one = kind === 'sorted', turns = kind === 'turns', whole = kind === 'whole', wants = mediansOf(list), adds = list.filter(([name]) => name === 'addNum').length, all = tape.open(IN, 0);
  const series = makeSeries(tape, 1, list, wants, Infinity, v => Number.isInteger(v) ? v : String(v)), most = Math.ceil(adds / 2) + 1;
  let work = 0;
  const small = makeHeap(tape, 0, (a, b) => { work++; return a.v > b.v; }, { most }), large = makeHeap(tape, 0, (a, b) => { work++; return a.v < b.v; }, { most, col: small.room.cols + 1 });
  const middle = heap => (heap === small ? 0 : small.room.cols + 1) + heap.room.cols / 2 - .5, nums = [], ids = [];
  const board = { close: 22, sheets: [one ? { name: 'nums', cols: Math.max(adds, 4), index: true } : { cols: small.room.cols * 2 + 1, rows: small.room.rows, pitch: 1.25, print: [[middle(small), 'small'], [middle(large), 'large']] }, series.sheet(Math.max(series.count, 4))] };
  const step = (lines, say, more) => snap(lines, say, { ...series.now, work, on: 0, edges: one ? [] : [...small.edges, ...large.edges], tags: one ? [] : [[small, 'small', SMALL], [large, 'large', LARGE]].flatMap(([heap, name, lane]) => heap.size ? [{ name, id: heap.top.ids[0], side: 'up', lane }] : []), ...more });
  const paint = () => { small.ids.forEach(id => { at[id].lane = SMALL; }); large.ids.forEach(id => { at[id].lane = LARGE; }); ids.forEach(id => { at[id].lane = IN; }); };
  const note = () => { if (one) vars.nums = `[${nums.join(', ')}]`; else { vars.small = small.text(({ v }) => v); vars.large = large.text(({ v }) => v); } };

  step(one ? ['nums'] : ['small', 'large'], one ? 'The numbers stay sorted all the time, so the median is always in the middle.' : `${turns ? 'This version puts the numbers into two heaps by turns.' : 'Two heaps have half of the numbers each: one the smaller ones, and one the larger ones.'}`);
  note();
  for (const call of list) {
    const [name, x] = call, add = name === 'addNum';
    series.begin(add ? IN : KEPT, callText(call));
    paint();
    if (add && one) {
      let low = 0, high = nums.length - 1, p = -1, looked = 0;
      while (low <= high) { const mid = low + high >> 1; looked++; if (nums[mid] === x) { p = mid; break; } if (nums[mid] < x) low = mid + 1; else high = mid - 1; }
      if (p < 0) p = low;
      const behind = nums.length - p, id = tape.add(x, { sheet: 0, col: p, lane: LARGE });
      nums.splice(p, 0, x); ids.splice(p, 0, id);
      ids.forEach((id, col) => { at[id].col = col; });
      work += looked + behind;
      ids.slice(p + 1).forEach(id => { at[id].lane = KEPT; });
      vars.add = `num = ${x}`;
      note();
      step(['insert', 'search', 'add'], nums.length === 1 ? `${w(LARGE, x)} is the first number.` : `binarySearch looks at ${count(looked, 'number')}, and ${w(LARGE, x)} goes to place ${p}. ${behind ? `${behind === 1 ? 'The one' : `The ${behind}`} behind it ${behind === 1 ? 'moves' : 'move'} up.` : 'Nothing has to move.'}`, { ids: [id, ...ids] });
    } else if (add) {
      const even = small.size === large.size, id = tape.add(x, { sheet: 0, col: 0 });
      vars.add = `num = ${x}`;
      if (turns) {
        const heap = even ? small : large, other = even ? large : small;
        heap.offer({ v: x, ids: [id] });
        paint();
        const wrong = other.size > 0 && (even ? x > other.top.v : x < other.top.v);
        if (wrong) at[id].lane = at[other.top.ids[0]].lane = BAD;
        note();
        step([even ? 'even' : 'odd', 'add'], wrong ? `It is the turn of ${even ? 'small' : 'large'}. But ${w(BAD, x)} is ${even ? 'larger' : 'smaller'} than ${w(BAD, other.top.v)} in ${even ? 'large' : 'small'}, so it is ${w(BAD, 'in the wrong half')}.`
          : `It is the turn of ${even ? 'small' : 'large'}, so ${w(even ? SMALL : LARGE, x)} goes there.`, { ids: [...small.ids, ...large.ids], bad: wrong });
      } else {
        const [first, then, names, lanes, keys] = even ? [large, small, ['large', 'small'], [LARGE, SMALL], ['one', 'two']] : [small, large, ['small', 'large'], [SMALL, LARGE], ['three', 'four']], branch = even ? 'even' : 'odd';
        first.offer({ v: x, ids: [id] });
        paint();
        note();
        step([keys[0], branch, 'add'], `${even ? small.size ? 'Both are equally large, so' : 'Both are empty, so' : 'small has one more, so'} ${w(lanes[0], x)} goes into ${names[0]} first${even ? ' and small gets one back' : ' and large gets one back'}.`, { ids: [...small.ids, ...large.ids] });
        const moved = first.poll();
        then.offer(moved);
        paint();
        note();
        step([keys[1], branch, 'add'], `${moved.v === x && moved.ids[0] === id ? `It is the ${even ? 'smallest' : 'largest'} one there, so ${w(lanes[1], x)} itself` : `The ${even ? 'smallest' : 'largest'} one there, ${w(lanes[1], moved.v)},`} moves on to ${names[1]}.`, { ids: [...small.ids, ...large.ids] });
      }
    } else if (one) {
      const n = nums.length, a = n - 1 >> 1, b = n >> 1, value = (nums[a] + nums[b]) / 2;
      ids[a] !== undefined && [a, b].forEach(i => { at[ids[i]].lane = KEPT; });
      vars.size = `n = ${n}`;
      const { id } = series.give(value);
      step(['middle', 'size', 'find'], a === b ? `${w(KEPT, nums[a])} is in the middle, so it is the median.` : `${w(KEPT, nums[a])} and ${w(KEPT, nums[b])} are in the middle, so the median is (${nums[a]} + ${nums[b]}) / 2 = ${w(KEPT, value)}.`, { ids: [id, ids[a], ids[b]] });
      delete vars.size;
    } else {
      const odd = small.size > large.size, a = small.top.v, b = large.top?.v, value = odd ? a : whole ? Math.trunc((a + b) / 2) + 0 : (a + b) / 2, { id, right } = series.give(value), want = series.want(), tops = [small.top, ...odd ? [] : [large.top]].map(({ ids: [id] }) => id);
      if (!right) { if (!whole) tops.forEach(id => { at[id].lane = BAD; }); }
      vars.find = `${value}`;
      step(odd ? ['top', 'find'] : ['middle', 'find'], odd ? right ? `small has one more, so the number on its top, ${w(SMALL, a)}, is the median.` : `small has one more, so ${w(BAD, a)} on its top is returned. But the median is ${want}.`
        : right ? `Both halves are equally large, so the median is (${w(SMALL, a)} + ${w(LARGE, b)}) / 2 = ${w(KEPT, value)}.` : whole ? `(${w(SMALL, a)} + ${w(LARGE, b)}) / 2 ${w(BAD, `is ${value}`)} in whole numbers. But the median is ${want}.` : `(${w(BAD, a)} + ${w(BAD, b)}) / 2 = ${w(BAD, value)}. But the median is ${want}.`, { ids: [id, ...small.ids, ...large.ids], bad: !right });
      delete vars.find;
    }
    delete vars.add;
    series.end();
  }

  paint();
  const wrong = series.wrong();
  step(one ? ['nums'] : ['small', 'large'], wrong ? `${count(wrong, 'answer is', 'answers are')} ${w(BAD, 'wrong')}, because ${turns ? 'some numbers were in the wrong half' : 'the half was cut off'}.` : turns ? `Right by luck: ${series.count ? 'the tops of the heaps were right each time' : 'nobody asked for the median'}.` : whole ? `Right by luck: ${series.count ? 'no median had a half' : 'nobody asked for the median'}.`
    : one ? 'Done. With more numbers, more and more of them would have to move up.' : 'Done. The median was on top every time, without looking at the other numbers.', { on: series.count ? 1 : 0, bad: wrong > 0 });
  tape.close(all);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: series.got, right: !wrong, work };
}
