/* Median of Two Sorted Arrays, with no drawing in this file. trace(kind, { list, other }) runs the real algorithm and records every
   step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { cut: {}, merge: {} };

const cutJava = `class Solution {
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {§root
        // Search the shorter array
        if (nums1.length > nums2.length) {
            return findMedianSortedArrays(nums2, nums1);§flip
        }
        int m = nums1.length, n = nums2.length;§sizes
        int half = (m + n + 1) / 2;§half
        int low = 0, high = m;§range

        while (true) {
            // i numbers of nums1 and j of nums2 make the left half
            int i = (low + high) / 2;§i
            int j = half - i;§j
            int left1 = i > 0 ? nums1[i - 1] : Integer.MIN_VALUE;§left1
            int left2 = j > 0 ? nums2[j - 1] : Integer.MIN_VALUE;§left2
            int right1 = i < m ? nums1[i] : Integer.MAX_VALUE;§right1
            int right2 = j < n ? nums2[j] : Integer.MAX_VALUE;§right2

            if (left1 > right2) {§many
                high = i - 1;§high
            } else if (left2 > right1) {§few
                low = i + 1;§low
            } else {
                int left = Math.max(left1, left2);§left
                if ((m + n) % 2 == 1) return left;§odd
                return (left + Math.min(right1, right2)) / 2.0;§even
            }
        }
    }
}`;
const mergeJava = `class Solution {
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {§root
        int total = nums1.length + nums2.length;§total
        int i = 0, j = 0, before = 0, last = 0;§init

        // Take the smaller front number until the middle is reached
        for (int taken = 0; taken <= total / 2; taken++) {§loop
            before = last;§before
            if (j == nums2.length || i < nums1.length && nums1[i] <= nums2[j]) {§test
                last = nums1[i++];§one
            } else {
                last = nums2[j++];§two
            }
        }

        if (total % 2 == 1) return last;§odd
        return (before + last) / 2.0;§even
    }
}`;
const listing = kind => javaLines(kind === 'cut' ? cutJava : mergeJava);

/* ---- what each version costs ---- */
const COSTS = {
  cut: {
    time: { worst: 'log min(m, n)', why: 'nums1 has m numbers and nums2 has n. Only the shorter one is searched: each try looks at four numbers and rules out at least half of the cuts that are left.' },
    space: { worst: '1', why: 'A few numbers for the search, however long the arrays are. The call that swaps the arrays is made at most once.' }
  },
  merge: {
    time: { worst: 'm + n', why: 'nums1 has m numbers and nums2 has n. They are taken one by one up to the middle. That is only half of them, but half still grows like m + n.' },
    space: { worst: '1', why: 'Only the last two numbers are kept. A merged array would take O(m + n).' }
  },
  note: 'LeetCode asks for O(log (m + n)). With 1,000 numbers in each array, the search tries 10 cuts at most, and merging takes 1,001 numbers.'
};

function trace(kind, { list, other }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, total = list.length + other.length;
  const tall = tallness([...list, ...other]), rows = [list, other].map((nums, sheet) => nums.map((v, col) => tape.add(v, { sheet, col }, tall(v))));
  let looks = 0;
  const value = id => tape.blocks[id].marks[0], all = tape.open(IN, 0), board = { sheets: [] };
  const finish = answer => { tape.close(all); return { kind, list, other, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right: true, looks }; };

  if (kind === 'merge') {
    const half = Math.floor(total / 2), cols = Math.max(list.length, other.length, half + 1);
    board.sheets.push({ name: 'nums1', cols, pitch: 1.3 }, { name: 'nums2', cols, pitch: 1.3 }, { name: 'in order', cols, pitch: 1.3, start: 1 });
    let i = 0, j = 0, before = 0, last = 0;
    const step = (lines, say, more) => snap(lines, say, { looks, half: i + j, ...more });
    step(['root'], `Find the middle of ${count(total, 'number')} in two sorted arrays.`);
    vars.total = `total = ${total}`; vars.init = 'nothing taken';
    step(['total', 'init'], total === 1 ? 'There is only one number, so that is the middle.' : `Only the first ${half + 1} in order matter, because the middle is ${total % 2 ? `number ${half + 1}` : `between number ${half} and number ${half + 1}`}.`);
    const taken = [];
    while (i + j <= half) {
      const a = rows[0][i], b = rows[1][j], one = b === undefined || a !== undefined && value(a) <= value(b), id = one ? a : b, pass = tape.open(one ? LESS : GREATER, 1);
      const fronts = [a !== undefined && { name: 'i', id: a, side: 'up', lane: LESS }, b !== undefined && { name: 'j', id: b, side: 'up', lane: GREATER }].filter(Boolean);
      if (a !== undefined) at[a].lane = LESS;
      if (b !== undefined) at[b].lane = GREATER;
      looks++;
      vars.loop = `taken = ${i + j}`;
      vars.test = a === undefined ? 'nums1 is used up' : b === undefined ? 'nums2 is used up' : `${value(a)} <= ${value(b)} is ${one}`;
      step(['test', 'loop'], a === undefined ? `nums1 is used up, so take ${w(GREATER, value(b))} from nums2.` : b === undefined ? `nums2 is used up, so take ${w(LESS, value(a))} from nums1.`
        : `${w(LESS, value(a))} is ${value(a) < value(b) ? 'less than' : one ? 'equal to' : 'more than'} ${w(GREATER, value(b))}, so take the one from nums${one ? 1 : 2}.`, { ids: [a, b].filter(id => id !== undefined), tags: fronts });
      before = last; last = value(id);
      Object.assign(at[id], { sheet: 2, col: i + j });
      taken.push(id);
      if (one) i++; else j++;
      vars.init = `before ${taken.length > 1 ? before : 0}, last ${last}`;
      step([one ? 'one' : 'two', 'before'], `${w(one ? LESS : GREATER, last)} is number ${i + j} in order.`, { on: 2, depth: 2, ids: [id], tags: [{ name: 'last', id, side: 'down', lane: one ? LESS : GREATER }] });
      tape.close(pass);
    }
    delete vars.loop; delete vars.test;
    const odd = total % 2 === 1, answer = odd ? last : (before + last) / 2, middle = odd ? taken.slice(-1) : taken.slice(-2);
    at.forEach((place, id) => { place.lane = middle.includes(id) ? EQUAL : taken.includes(id) ? DONE : IN; });
    vars[odd ? 'odd' : 'even'] = `${answer}`;
    step([odd ? 'odd' : 'even'], odd ? `The total is odd, so the last one taken is the median: ${w(EQUAL, answer)}.` : `The total is even, so the median is halfway between ${before} and ${last}: ${w(EQUAL, answer)}.`, { on: 2, ids: middle });
    return finish(answer);
  }

  // every place is counted from the cut, so both cuts are on one line and the arrays slide under it
  const flip = list.length > other.length, short = flip ? other : list, long = flip ? list : other, m = short.length, n = long.length, half = Math.floor((total + 1) / 2);
  let low = 0, high = m, i = 0, j = half;
  const slide = () => rows.forEach((ids, sheet) => ids.forEach((id, k) => Object.assign(at[id], { sheet, col: k - (sheet ? j : i), lane: k < (sheet ? j : i) ? LESS : GREATER })));
  const step = (lines, say, more) => snap(lines, say, { looks, half: i + j, ...more });
  board.sheets.push({ name: 'nums1', cols: 1, pitch: 1.5 }, { name: 'nums2', cols: 1, pitch: 1.5 });
  board.fence = 1.35;
  snap(['root'], `Find the middle of ${count(total, 'number')} in two sorted arrays, without merging them.`, { looks, half: 0 });
  if (flip) {
    rows.reverse();
    rows.forEach((ids, sheet) => ids.forEach((id, col) => Object.assign(at[id], { sheet, col })));
    vars.flip = 'swapped';
    snap(['flip'], 'nums1 is longer, so the two change places. The shorter one has fewer cuts to try.', { looks, half: 0 });
  }
  vars.sizes = `m = ${m}, n = ${n}`; vars.half = `half = ${half}`; vars.range = `${low} to ${high}`;
  snap(['half', 'sizes', 'range'], `The left half needs ${count(half, 'number')}. How many of them come from nums1?`, { looks, half: 0 });
  for (;;) {
    const pass = tape.open(looks % 2 ? GREATER : LESS, 1);
    i = Math.floor((low + high) / 2); j = half - i;
    looks++;
    slide();
    const [a, b] = rows, left1 = a[i - 1], right1 = a[i], left2 = b[j - 1], right2 = b[j], val = (id, none) => id === undefined ? none : value(id);
    const l1 = val(left1, -Infinity), l2 = val(left2, -Infinity), r1 = val(right1, Infinity), r2 = val(right2, Infinity);
    const tags = [['left1', left1, 'up', LESS], ['right1', right1, 'up', GREATER], ['left2', left2, 'down', LESS], ['right2', right2, 'down', GREATER]].flatMap(([name, id, side, lane]) => id === undefined ? [] : { name, id, side, lane });
    const ids = tags.map(tag => tag.id);
    delete vars.many; delete vars.few;
    Object.assign(vars, { i: `i = ${i}`, j: `j = ${j}`, left1: `${val(left1, 'none')}`, left2: `${val(left2, 'none')}`, right1: `${val(right1, 'none')}`, right2: `${val(right2, 'none')}` });
    step(['i', 'j', 'left1', 'left2', 'right1', 'right2'], `Try ${i} from nums1 and ${j} from nums2. ${w(LESS, 'Left')} of the pane is the left half.`, { line: 0, ids, tags });
    vars.many = `${l1 === -Infinity ? 'none' : l1} > ${r2 === Infinity ? 'none' : r2} is ${l1 > r2}`;
    if (l1 > r2) {
      at[left1].lane = at[right2].lane = EQUAL;
      high = i - 1; vars.range = `${low} to ${high}`;
      step(['many', 'high'], `${w(EQUAL, l1)} is on the left but more than ${w(EQUAL, r2)} on the right. Take fewer from nums1: ${low === high ? low : `${low} to ${high}`}.`, { depth: 2, line: 0, ids, tags });
    } else {
      vars.few = `${l2 === -Infinity ? 'none' : l2} > ${r1 === Infinity ? 'none' : r1} is ${l2 > r1}`;
      if (l2 > r1) {
        at[left2].lane = at[right1].lane = EQUAL;
        low = i + 1; vars.range = `${low} to ${high}`;
        step(['few', 'low', 'many'], `${w(EQUAL, l2)} is on the left but more than ${w(EQUAL, r1)} on the right. Take more from nums1: ${low === high ? low : `${low} to ${high}`}.`, { depth: 2, line: 0, ids, tags });
      } else {
        const left = Math.max(l1, l2), right = Math.min(r1, r2), odd = total % 2 === 1, answer = odd ? left : (left + right) / 2;
        step(['few', 'many'], 'Nothing on the left is more than anything on the right, so this is the cut.', { depth: 2, line: 0, ids, tags });
        const middle = [l1 >= l2 ? left1 : left2, ...odd ? [] : [r1 <= r2 ? right1 : right2]];
        at.forEach((place, id) => { if (!middle.includes(id)) place.lane = DONE; });
        vars.left = `left = ${left}`; vars[odd ? 'odd' : 'even'] = `${answer}`;
        step([odd ? 'odd' : 'even', 'left'], odd ? `The total is odd, so the largest on the left is the median: ${w(LESS, answer)}.` : `The total is even, so the median is halfway between ${w(LESS, left)} and ${w(GREATER, right)}: ${answer}.`, { line: 0, ids: middle });
        tape.close(pass);
        // the sheets are as long as the arrays ever reached to either side of the cut
        const cols = tape.steps.flatMap(s => s.at.map(place => place.col)), from = Math.min(0, ...cols), wide = Math.max(0, ...cols) - from + 1;
        for (const s of tape.steps) { s.at.forEach(place => { place.col -= from; }); if (s.line !== null) s.line -= from; }
        board.sheets.forEach(sheet => { sheet.cols = wide; });
        return finish(answer);
      }
    }
    tape.close(pass);
  }
}
