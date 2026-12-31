/* Intersection of Two Arrays II, with no drawing in this file. trace(kind, { list, other }) runs the real algorithm on nums1, which is list,
   and nums2, which is other, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { map: {}, sorted: {}, set: {}, keep: {} };

const mapJava = keep => `import java.util.*;

class Solution {
    public int[] intersect(int[] nums1, int[] nums2) {§root
        // How often each number of nums1 can still be taken
        Map<Integer, Integer> left = new HashMap<>();§map
        for (int num : nums1) left.merge(num, 1, Integer::sum);§merge
        int[] result = new int[nums2.length];§result
        int n = 0;
        for (int num : nums2) {§loop
            int count = left.getOrDefault(num, 0);§look
            if (count == 0) continue;§none
            result[n++] = num;§take
${keep ? '            // Mistake: the count does not go down, so a number can be taken too often' : '            left.put(num, count - 1);§lower'}
        }
        return Arrays.copyOf(result, n);§ret
    }
}`;
const setJava = `import java.util.*;

class Solution {
    public int[] intersect(int[] nums1, int[] nums2) {§root
        Set<Integer> there = new HashSet<>();§map
        for (int num : nums1) there.add(num);§merge
        // Mistake: a set has a number just once, but it can be in both arrays more often
        Set<Integer> result = new LinkedHashSet<>();§result
        for (int num : nums2) {§loop
            if (there.contains(num)) result.add(num);§take
        }
        return result.stream().mapToInt(Integer::intValue).toArray();§ret
    }
}`;
const sortedJava = `import java.util.*;

class Solution {
    public int[] intersect(int[] nums1, int[] nums2) {§root
        Arrays.sort(nums1);§sort
        Arrays.sort(nums2);§second
        int[] result = new int[Math.min(nums1.length, nums2.length)];§result
        int i = 0, j = 0, n = 0;§start
        while (i < nums1.length && j < nums2.length) {§loop
            if (nums1[i] < nums2[j]) i++;§small
            else if (nums1[i] > nums2[j]) j++;§large
            else {
                result[n++] = nums1[i++];§take
                j++;§both
            }
        }
        return Arrays.copyOf(result, n);§ret
    }
}`;
const listing = kind => javaLines(kind === 'sorted' ? sortedJava : kind === 'set' ? setJava : mapJava(kind === 'keep'));

/* ---- what each version costs ---- */
const COSTS = {
  map: {
    time: { worst: 'm + n', why: 'nums1 has m numbers and nums2 has n. One loop goes through the first array, and one through the second.' },
    space: { worst: 'm + n', why: 'The map can get all m numbers of nums1, and result has a place for all n of nums2.' }
  },
  sorted: {
    time: { worst: 'm log m + n log n', why: 'nums1 has m numbers and nums2 has n, and both are sorted first. After that, i and j go through them only once.' },
    space: { worst: 'min(m, n)', why: 'result has a place for each number of the shorter array. Sorting inside the arrays needs very little beside that.' }
  },
  set: {
    time: { worst: 'm + n', why: 'nums1 has m numbers and nums2 has n. One loop goes through the first array, and one through the second.' },
    space: { worst: 'm', why: 'The first set can get all m numbers of nums1, and the second one only gets some of these.' }
  },
  keep: {
    time: { worst: 'm + n', why: 'The same as Counts in a map. Only one step is missing.' },
    space: { worst: 'm + n', why: 'The map can get all m numbers of nums1, and result has a place for all n of nums2.' }
  },
  note: 'If both arrays are sorted already, two pointers need only O(m + n) time and no map.'
};

// what is in both, in the order of the second one
const shared = (list, other) => { const left = [...list]; return other.filter(x => left.includes(x) && left.splice(left.indexOf(x), 1)); };

function trace(kind, { list, other }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, sorted = kind === 'sorted', set = kind === 'set', keep = kind === 'keep', want = shared(list, other), all = tape.open(IN, 0);
  const cols = Math.max(list.length, other.length, 4) + 1, IN_BOTH = sorted ? 1 : 2, ROWS = sorted ? 0 : 1, names = { cols, rows: 2, pitch: 1.15, print: [[0, 'nums1', 0], [0, 'nums2', 1]] };
  const board = { sheets: [...sorted ? [] : [set ? { name: 'there', cols: cols - 1 } : { name: 'left', cols, rows: 2, pitch: 1.15, print: [[0, 'num', 0], [0, 'count', 1]] }], names, { name: 'result', cols: cols - 1 }] };
  const rows = [list, other].map((nums, row) => nums.map((v, k) => tape.add(v, { sheet: ROWS, row, col: k + 1 }))), answer = [], got = [];
  let seen = 0;
  const step = (lines, say, more) => snap(lines, say, { seen, found: answer.length, on: ROWS, ...more });
  const take = (x, from) => { const id = tape.copy(from); Object.assign(at[id], { sheet: IN_BOTH, row: 0, col: answer.length, lane: KEPT, gone: false }); answer.push(x); got.push(id); vars.result = `[${answer.join(', ')}]`; return id; };

  function finish(lines) {
    const right = answer.length === want.length && [...answer].sort((a, b) => a - b).join() === [...want].sort((a, b) => a - b).join();
    rows.flat().forEach(id => { if (at[id].lane !== KEPT) at[id].lane = DONE; });
    vars.ret = `[${answer.join(', ')}]`;
    step(lines, right ? set ? 'Right by luck: no number is in both arrays more than once.' : keep ? 'Right by luck: no number of nums1 comes more often in nums2.' : answer.length ? `Done. ${count(answer.length, 'number is', 'numbers are')} in both arrays.` : 'Done. No number is in both arrays.'
      : `${w(BAD, 'Wrong answer')}: it should be [${want.join(', ')}].`, { on: IN_BOTH, ids: got.length ? got : null, bad: !right });
    tape.close(all);
    return { kind, list, other, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right };
  }

  if (!sorted) {
    const map = makeMap(tape, 0, { col: set ? 0 : 1 }), left = [...want], plain = () => map.all.forEach(id => { at[id].lane = IN; }), paint = (row, k) => { plain(); rows[row].forEach((id, i) => { at[id].lane = i < k ? at[id].lane === KEPT ? KEPT : DONE : i === k ? NOW : IN; }); };
    step(['root', 'map'], set ? 'A set knows which numbers are in nums1. But it does not know how often.' : 'A map counts how often each number is in nums1. Then every number of nums2 can take one.');
    list.forEach((x, k) => {
      const bar = tape.open(IN, 1), n = set ? undefined : (map.get(x) || 0) + 1, had = map.has(x);
      paint(0, k);
      map.put(x, n, rows[0][k]);
      map.ids(x).forEach(id => { at[id].lane = NOW; });
      vars.map = map.text();
      seen++;
      step(['merge', 'map'], set ? had ? `${w(NOW, x)} is in the set already, so nothing changes.` : `${w(NOW, x)} goes into the set.` : had ? `${w(NOW, x)} is there once more, so its count goes up to ${w(NOW, n)}.` : `${w(NOW, x)} is new, so it goes into the map with the count ${w(NOW, 1)}.`, { on: 0, ids: [rows[0][k], ...map.ids(x)] });
      tape.close(bar);
    });
    paint(0, list.length);
    vars.result = '[]';
    other.forEach((x, k) => {
      const n = map.get(x), here = map.has(x), id = rows[1][k], real = left.indexOf(x), bar = tape.open(IN, 1);       // real: it should be taken, so it is still in left
      paint(1, k);
      seen++;
      vars.loop = `num = ${x}`;
      if (!set) vars.look = `count = ${n || 0}`;
      const none = () => step(set ? ['take', 'loop'] : ['none', 'look', 'loop'], here ? `${w(NOW, x)} is in the map, but its count is ${w(NOW, 0)}. Every one of them is taken, so this one is left out.` : `${w(NOW, x)} is not in ${set ? 'the set' : 'the map'}, so it is left out.`, { on: 0, ids: [id, ...map.ids(x)] });
      if (!here || !set && !n) { map.ids(x).forEach(id => { at[id].lane = NOW; }); none(); at[id].lane = DONE; tape.close(bar); return; }
      map.ids(x).forEach(id => { at[id].lane = KEPT; });
      if (set && answer.includes(x)) {
        const old = got[answer.indexOf(x)], bad = real >= 0;
        if (bad) { left.splice(real, 1); at[id].lane = BAD; at[old].lane = BAD; bar.lane = BAD; }
        step(['take', 'loop'], bad ? `${w(BAD, x)} is in both arrays once more. But the result is a set, so it ${w(BAD, 'only stays there once')}.` : `${w(NOW, x)} is in the result already, so nothing changes.`, { on: 1, ids: [id, old, ...map.ids(x)], bad });
        at[old].lane = KEPT; at[id].lane = DONE;
        tape.close(bar);
        return;
      }
      const bad = real < 0;                           // only possible if the count did not go down
      if (!bad) left.splice(real, 1);
      bar.lane = bad ? BAD : KEPT;
      const mine = take(x, id);
      if (keep) { if (bad) { at[mine].lane = BAD; at[id].lane = BAD; map.ids(x).forEach(id => { at[id].lane = BAD; }); } } else if (!set) map.put(x, n - 1);
      vars.map = map.text();
      if (!bad) at[id].lane = KEPT;
      step(keep || set ? ['take', ...set ? [] : ['look'], 'loop'] : ['take', 'lower', 'look', 'loop'], set ? `${w(KEPT, x)} is in the set, so it goes into the result.` : bad ? `${w(BAD, x)} goes into the result ${w(BAD, 'once more')}, as its count is still ${n}. But all of them are taken.`
        : keep ? `${w(KEPT, x)} is in the map, so it goes into the result. Its count stays ${w(KEPT, n)}.` : `${w(KEPT, x)} is in the map, so it goes into the result. Its count goes down to ${w(KEPT, n - 1)}.`, { on: IN_BOTH, ids: [id, mine, ...map.ids(x)], bad });
      if (bad) { at[id].lane = DONE; at[mine].lane = KEPT; }
      tape.close(bar);
    });
    delete vars.loop; delete vars.look;
    plain();
    return finish(['ret']);
  }

  step(['root', 'sort'], 'If both arrays are sorted, two pointers can walk through them side by side.');
  const order = [list, other].map(nums => nums.map((_, i) => i).sort((a, b) => nums[a] - nums[b] || a - b));
  rows.forEach((ids, row) => order[row].forEach((i, k) => { at[ids[i]].col = k + 1; }));
  const ids = rows.map((ids, row) => order[row].map(i => ids[i])), nums = [list, other].map(nums => [...nums].sort((a, b) => a - b));
  vars.sort = `[${nums[0].join(', ')}]`; vars.second = `[${nums[1].join(', ')}]`;
  step(['sort', 'second'], 'Both arrays are sorted now.');
  let i = 0, j = 0;
  const tags = () => [...i < list.length ? [{ name: 'i', id: ids[0][i], side: 'up', lane: NOW }] : [], ...j < other.length ? [{ name: 'j', id: ids[1][j], side: 'down', lane: NOW }] : []];
  const note = () => { vars.start = `i = ${i}, j = ${j}`; }, paint = () => ids.forEach((all, row) => all.forEach((id, k) => { if (at[id].lane !== KEPT) at[id].lane = k < [i, j][row] ? DONE : k === [i, j][row] ? NOW : IN; }));
  vars.result = '[]';
  while (i < list.length && j < other.length) {
    const a = nums[0][i], b = nums[1][j], bar = tape.open(a === b ? KEPT : IN, 1), here = [ids[0][i], ids[1][j]], where = tags();
    paint();
    note();
    if (a === b) {
      const mine = take(a, here[0]);
      here.forEach(id => { at[id].lane = KEPT; });
      seen += 2;
      step(['take', 'both', 'loop'], `Both are ${w(KEPT, a)}, so it goes into the result. Then i and j both go on.`, { on: IN_BOTH, ids: [...here, mine], tags: where });
      i++; j++;
    } else {
      seen++;
      step([a < b ? 'small' : 'large', 'loop'], a < b ? `${w(NOW, a)} is smaller than ${w(NOW, b)}, so nothing in nums2 can still match it. i goes on.` : `${w(NOW, b)} is smaller than ${w(NOW, a)}, so nothing in nums1 can still match it. j goes on.`, { ids: here, tags: where });
      if (a < b) i++; else j++;
    }
    tape.close(bar);
  }
  seen = list.length + other.length;
  note();
  return finish(['ret', 'loop']);
}
