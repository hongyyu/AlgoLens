/* Two Sum, with no drawing in this file. trace(kind, { list, target }) runs the real algorithm on the numbers in list and records every
   step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { map: {}, sorted: {}, self: {}, lost: {} };

const mapJava = self => `import java.util.*;

class Solution {
    public int[] twoSum(int[] nums, int target) {§root
        // The numbers that came before, each with its place
        Map<Integer, Integer> seen = new HashMap<>();§map
        for (int i = 0; i < nums.length; i++) {§loop
${self ? `            // Mistake: the number is in the map before it looks for its partner
            seen.put(nums[i], i);§put
` : ''}            int need = target - nums[i];§need
            if (seen.containsKey(need)) {§look
                return new int[] { seen.get(need), i };§ret
            }
${self ? '' : '            seen.put(nums[i], i);§put\n'}        }
        return new int[0];§none
    }
}`;
const sortedJava = `import java.util.*;

class Solution {
    public int[] twoSum(int[] nums, int target) {§root
        // The places, sorted by the numbers that stand there
        Integer[] order = new Integer[nums.length];§order
        for (int i = 0; i < nums.length; i++) order[i] = i;§fill
        Arrays.sort(order, (a, b) -> Integer.compare(nums[a], nums[b]));§sort
        int left = 0, right = nums.length - 1;§start
        while (left < right) {§loop
            int sum = nums[order[left]] + nums[order[right]];§sum
            if (sum == target) {
                return new int[] { order[left], order[right] };§ret
            }
            if (sum < target) left++;§left
            else right--;§right
        }
        return new int[0];§none
    }
}`;
const lostJava = `import java.util.*;

class Solution {
    public int[] twoSum(int[] nums, int target) {§root
        // Mistake: after this, nobody knows any more where a number was before
        Arrays.sort(nums);§sort
        int left = 0, right = nums.length - 1;§start
        while (left < right) {§loop
            int sum = nums[left] + nums[right];§sum
            if (sum == target) {
                return new int[] { left, right };§ret
            }
            if (sum < target) left++;§left
            else right--;§right
        }
        return new int[0];§none
    }
}`;
const listing = kind => javaLines(kind === 'sorted' ? sortedJava : kind === 'lost' ? lostJava : mapJava(kind === 'self'));

/* ---- what each version costs ---- */
const COSTS = {
  map: {
    time: { worst: 'n', why: 'There is one round for each of the n numbers, and the map usually finds a partner in one step.' },
    space: { worst: 'n', why: 'If the two numbers stand far apart, the map gets almost all n numbers before the partner comes.' }
  },
  sorted: {
    time: { worst: 'n log n', why: 'Sorting the places takes O(n log n). After that, left and right meet after n steps at most.' },
    space: { worst: 'n', why: 'order has all n places. To sort objects, Java needs room for up to half of them again.' }
  },
  self: {
    time: { worst: 'n', why: 'The same as Hash map. It can stop sooner, but only because it takes a number for its own partner.' },
    space: { worst: 'n', why: 'The map can get all n numbers.' }
  },
  lost: {
    time: { worst: 'n log n', why: 'Sorting the numbers takes O(n log n). After that, left and right meet after n steps at most.' },
    space: { worst: 'log n', why: 'The numbers are sorted inside the array. Java uses a quick sort for that, with about log n open calls.' }
  },
  note: 'Trying every pair would take O(n²) time and no space. The map is much faster, but it needs O(n) space for that.'
};

// whether these are the places of two numbers that make the target. An empty answer is right if there are no such places
const isAnswer = (list, target, places) => places.length ? places[0] !== places[1] && list[places[0]] + list[places[1]] === target : !list.some((a, i) => list.some((b, j) => i !== j && a + b === target));

function trace(kind, { list, target }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, mapped = kind === 'map' || kind === 'self', self = kind === 'self', lost = kind === 'lost', cols = Math.max(n, 4) + 1;
  const board = { sheets: [mapped ? { name: 'seen', cols, rows: 2, pitch: 1.15, print: [[0, 'num', 0], [0, 'place', 1]] } : lost ? { name: 'nums', cols: cols - 1, index: true } : { name: 'order', cols, rows: 2, pitch: 1.15, print: [[0, 'num', 0], [0, 'place', 1]] },
    { name: lost ? 'before' : 'nums', cols: cols - 1, index: !lost, print: lost ? list.map((_, i) => [i, i]) : [] }] }, all = tape.open(IN, 0);
  const row = list.map((v, col) => tape.add(v, { sheet: 1, col })), brace = v => v < 0 ? `(${v})` : v, pair = places => `[${places.join(', ')}]`;
  const first = (() => { for (let j = 0; j < n; j++) for (let i = 0; i < j; i++) if (list[i] + list[j] === target) return [i, j]; return []; })();                  // what the answer could be
  let looks = 0, seen = 0;
  const step = (lines, say, more) => snap(lines, say, { looks, seen, on: 1, ...more });

  function finish(places, lines, more) {
    const right = isAnswer(list, target, places);
    vars.ret = pair(places);
    row.forEach((id, i) => { at[id].lane = places.includes(i) ? right ? KEPT : BAD : DONE; });
    step(lines, !places.length ? `Done. No two numbers make ${target}.` : right ? `${self ? 'Right by luck: nothing before was half of the target. ' : lost ? 'Right by luck: sorting did not move these two. ' : 'Done. '}The places ${w(KEPT, places[0])} and ${w(KEPT, places[1])} make ${target}.`
      : `${w(BAD, 'Wrong answer')}: ${pair(places)}${places[0] === places[1] ? ' is one number twice' : ''}. ${first.length ? `It should be ${pair(first)}.` : 'There is no such pair.'}`, { ids: places.length ? places.map(i => row[i]) : null, bad: !right, ...more });
    tape.close(all);
    return { kind, list, target, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: places, right, looks };
  }

  if (mapped) {
    const map = makeMap(tape, 0);
    const paint = i => { row.forEach((id, k) => { at[id].lane = k < i ? DONE : k === i ? NOW : IN; }); map.all.forEach(id => { at[id].lane = IN; }); };
    const put = i => { const [key] = map.put(list[i], i, row[i]); at[key].lane = NOW; vars.map = map.text(); };
    step(['map', 'root'], `The map has every number that came before. So a number sees at once if its partner is there.`, { on: 0 });
    for (let i = 0; i < n; i++) {
      const x = list[i], need = target - x, bar = tape.open(IN, 1);
      paint(i);
      seen = i + 1;
      vars.loop = `i = ${i}`;
      const had = map.has(x);
      if (self) { put(i); step(['put', 'loop'], `${w(NOW, x)} goes into the map, with its place, ${i}. It has not looked for its partner yet.`, { on: 0, ids: [row[i], ...map.ids(x)] }); }
      looks++;
      vars.need = `need = ${need}`;
      const j = map.get(need), found = j !== undefined, own = j === i, tag = { tags: [{ name: `needs ${need}`, id: row[i], side: 'up', lane: found ? own ? BAD : KEPT : IN }] };
      if (found) bar.lane = own ? BAD : KEPT;
      if (found) { map.ids(need).forEach(id => { at[id].lane = own ? BAD : KEPT; }); at[row[j]].lane = own ? BAD : KEPT; }
      step(['look', 'need', ...self ? [] : ['loop']], `${w(own ? BAD : NOW, x)} needs ${target} - ${brace(x)} = ${found ? w(own ? BAD : KEPT, need) : need}. ${own ? `That is in the map, but it is ${w(BAD, 'the number itself')}.` : found ? `That is in the map, with the place ${j}.` : 'That is not in the map.'}`, { on: found ? 0 : 1, ids: [row[i], ...found ? map.ids(need) : []], bad: own, depth: self ? 2 : 1, ...tag });
      if (found) { delete vars.need; const run = finish([j, i], ['ret', 'look'], { depth: 2 }); tape.close(bar); return run; }
      if (!self) { put(i); step(['put'], had ? `${w(NOW, x)} is in the map already. Now it has the place ${i} there.` : `So ${w(NOW, x)} goes into the map, with its place, ${i}.`, { on: 0, ids: [row[i], ...map.ids(x)], depth: 2 }); }
      delete vars.need;
      tape.close(bar);
    }
    delete vars.loop;
    paint(n);
    return finish([], ['none']);
  }

  // both of these sort the numbers, and only one of them keeps the places
  const order = list.map((_, i) => i).sort((a, b) => list[a] - list[b] || a - b), top = [], below = [];
  step(['root', 'sort'], lost ? 'In sorted numbers, two pointers can find the pair from both ends.' : 'In sorted numbers, two pointers can find the pair from both ends. Their places come along.');
  order.forEach((i, col) => {
    top.push(tape.copy(row[i])); Object.assign(at[top[col]], { sheet: 0, row: 0, col: lost ? col : col + 1, lane: IN });
    if (!lost) below.push(tape.add(i, { sheet: 0, row: 1, col: col + 1 }));
  });
  row.forEach(id => { at[id].lane = DONE; });
  let left = 0, right = n - 1;
  const note = () => { vars.start = `left = ${left}, right = ${right}`; }, tags = () => n < 2 ? [] : [['left', left], ['right', right]].map(([name, k]) => ({ name, id: top[k], side: 'up', lane: NOW }));
  const paint = () => [top, below].forEach(ids => ids.forEach((id, k) => { at[id].lane = k < left || k > right ? DONE : IN; }));
  vars[lost ? 'sort' : 'order'] = lost ? `[${order.map(i => list[i]).join(', ')}]` : `[${order.join(', ')}]`;
  step(lost ? ['sort'] : ['sort', 'fill', 'order'], lost ? 'The numbers are sorted. But the array only has its new places now.' : 'The numbers stand in order, and each one still knows its place in nums.', { on: 0 });
  while (left < right) {
    const a = list[order[left]], b = list[order[right]], sum = a + b, bar = tape.open(sum === target ? KEPT : IN, 1), ids = [top[left], top[right]];
    looks++; seen = left + 1 + n - right;
    note();
    paint();
    vars.sum = `sum = ${sum}`;
    ids.forEach(id => { at[id].lane = sum === target ? KEPT : NOW; });
    const say = `${w(sum === target ? KEPT : NOW, a)} + ${w(sum === target ? KEPT : NOW, brace(b))} = ${sum}`;
    if (sum === target) {
      const places = lost ? [left, right] : [order[left], order[right]], wrong = !isAnswer(list, target, places);
      if (!lost) { at[below[left]].lane = KEPT; at[below[right]].lane = KEPT; }
      if (wrong) step(['ret', 'sum', 'loop'], `${say}. But ${w(BAD, left)} and ${w(BAD, right)} are their places ${w(BAD, 'after sorting')}. Before, it was ${order[left]} and ${order[right]}.`, { on: 0, ids, tags: tags(), bad: true });
      else step(['ret', 'sum', 'loop'], `${say}, just what it should be. ${lost ? `They stand at the places ${left} and ${right}.` : `Their places in nums are ${w(KEPT, order[left])} and ${w(KEPT, order[right])}.`}`, { on: 0, ids: [...ids, ...lost ? [] : [below[left], below[right]]], tags: tags() });
      tape.close(bar);
      delete vars.sum;
      return finish(places, ['ret'], { tags: tags() });
    }
    step([sum < target ? 'left' : 'right', 'sum', 'loop'], `${say} is too ${sum < target ? 'small, so left goes on to a larger number' : 'large, so right goes on to a smaller one'}.`, { on: 0, ids, tags: tags() });
    if (sum < target) left++; else right--;
    tape.close(bar);
  }
  seen = n;
  delete vars.sum;
  note();
  paint();
  return finish([], ['none', 'loop'], { on: 0, tags: tags().slice(0, 1) });
}
