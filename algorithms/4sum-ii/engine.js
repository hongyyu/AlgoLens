/* 4Sum II, with no drawing in this file. trace(kind, { list }) runs the real algorithm on nums1 to nums4, which are the rows of list, and
   records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { pairs: {}, ends: {}, once: {}, sign: {} };

const pairsJava = kind => `import java.util.*;

class Solution {
    public int fourSumCount(int[] nums1, int[] nums2, int[] nums3, int[] nums4) {§root
${kind === 'once' ? `        // Mistake: a set does not know how often a sum came up
        Set<Integer> sums = new HashSet<>();§map
        for (int a : nums1) {§a
            for (int b : nums2) sums.add(a + b);§merge` : `        // How often every sum of the first two came up
        Map<Integer, Integer> counts = new HashMap<>();§map
        for (int a : nums1) {§a
            for (int b : nums2) counts.merge(a + b, 1, Integer::sum);§merge`}
        }
        int found = 0;§start
        for (int c : nums3) {§c
${kind === 'once' ? `            for (int d : nums4) if (sums.contains(-(c + d))) found++;§look` : kind === 'sign' ? `            // Mistake: this looks for the same sum, and not for the one that is needed
            for (int d : nums4) found += counts.getOrDefault(c + d, 0);§look` : `            // The first two have to make up for these two
            for (int d : nums4) found += counts.getOrDefault(-(c + d), 0);§look`}
        }
        return found;§ret
    }
}`;
const endsJava = `import java.util.*;

class Solution {
    public int fourSumCount(int[] nums1, int[] nums2, int[] nums3, int[] nums4) {§root
        int[] first = sums(nums1, nums2);§first
        int[] second = sums(nums3, nums4);§second
        int found = 0, left = 0, right = second.length - 1;§start
        while (left < first.length && right >= 0) {§loop
            int a = first[left], b = second[right];§look
            if (a + b < 0) left++;§left
            else if (a + b > 0) right--;§right
            else {
                // Every sum like a fits every sum like b
                int likeA = 0, likeB = 0;
                for (; left < first.length && first[left] == a; left++) likeA++;§likeA
                for (; right >= 0 && second[right] == b; right--) likeB++;§likeB
                found += likeA * likeB;§add
            }
        }
        return found;§ret
    }

    // Every sum of a number of each, sorted
    private int[] sums(int[] one, int[] two) {
        int[] sums = new int[one.length * two.length];
        int n = 0;
        for (int x : one) {
            for (int y : two) sums[n++] = x + y;§put
        }
        Arrays.sort(sums);§sort
        return sums;
    }
}`;
const listing = kind => javaLines(kind === 'ends' ? endsJava : pairsJava(kind));

const brace = v => v < 0 ? `(${v})` : `${v}`, times = n => n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`, came = n => n ? `came up ${times(n)}` : 'never came up';
// every sum of a number of one row and a number of the other, with the places of both
const twos = (one, two) => one.flatMap((x, i) => two.map((y, j) => ({ sum: 0 + x + y, i, j })));

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), n = list[0].length, sorted = kind === 'ends', set = kind === 'once', sign = kind === 'sign';
  // nums1 and nums2 stand side by side, and the other two in front of them
  const wide = n + 1.4, num = list.map((nums, k) => nums.map((v, i) => tape.add(v, { row: k >> 1, col: k % 2 * wide + 1.05 + i }))), first = twos(list[0], list[1]), second = twos(list[2], list[3]);
  const often = sum => first.filter(one => one.sum === sum).length, want = second.reduce((all, { sum }) => all + often(-sum), 0), kinds = new Set(first.map(({ sum }) => sum)).size;
  const cells = makeCells(tape, 2, [sorted ? 'sum' : 'need', 'found']), names = (words, cols) => ({ cols: cols + 1, rows: 2, pitch: 1.12, print: words.map((word, row) => [0, word, row, 1.2]) });
  const board = { sheets: [{ cols: wide * 2 - .3, rows: 2, pitch: 1.12, print: list.map((_, k) => [k % 2 * wide, `nums${k + 1}`, k >> 1, 1.2]) }, { ...sorted ? names(['first', 'second'], n * n) : set ? { name: 'sums', cols: kinds } : { name: 'counts', ...names(['sum', 'count'], kinds) }, start: 1 }, { ...cells.sheet, start: sorted ? 3 : n * n + 1 }] };
  const total = { once: second.reduce((all, { sum }) => all + (often(-sum) ? 1 : 0), 0), sign: second.reduce((all, { sum }) => all + often(sum), 0) }[kind] ?? want, wrong = total !== want;
  let looks = 0, found = 0;
  const step = (lines, say, more) => snap(lines, say, { looks, found, ...more }), paint = () => { num.flat().forEach(id => { at[id].lane = IN; }); };
  const ways = n => `${count(n, 'more way', 'more ways')}`, more = (lane, n) => `so there ${n === 1 ? 'is' : 'are'} ${w(lane, ways(n))}`;
  function finish() {
    const right = found === want;
    for (const key of Object.keys(vars)) delete vars[key];
    vars.ret = `${found}`;
    at.forEach(place => { place.lane = DONE; });
    cells.set('found', found, right ? KEPT : BAD);
    cells.hide(sorted ? 'sum' : 'need');
    const all = want ? `There ${want === 1 ? 'is 1 way' : `are ${want} ways`} to get 0.` : 'There is no way to get 0.';
    step(['ret'], right ? `${set ? 'Right by luck: no sum was needed that came up more than once. ' : sign ? 'Right by luck: the wrong sums came up just as often. ' : 'Done. '}${all}` : `Wrong answer: ${w(BAD, found)}. ${all}`, { bad: !right, on: 2, ids: [cells.ids.found] });
    tape.close(whole);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: found, right, looks };
  }

  step(['root'], 'Take one number of each array. In how many ways can they make 0?');

  if (sorted) {
    const rows = [first, second].map((sums, k) => {
      const ids = sums.map(({ sum, i }) => tape.copy(num[2 * k][i], sum)), order = sums.map((_, i) => i).sort((a, b) => sums[a].sum - sums[b].sum || a - b);
      paint();
      [...num[2 * k], ...num[2 * k + 1]].forEach(id => { at[id].lane = NOW; });
      order.forEach((from, i) => Object.assign(at[ids[from]], { sheet: 1, row: k, col: i + 1, gone: false, lane: IN }));
      vars[k ? 'second' : 'first'] = `[${order.map(i => sums[i].sum).join(', ')}]`;
      step([k ? 'second' : 'first', 'put', 'sort'], k ? 'The same with nums3 and nums4. Which sums, one of each row, make 0?' : 'Every sum of a number of nums1 and one of nums2, from small to large.', { on: 1, ids: [...num[2 * k], ...num[2 * k + 1], ...ids] });
      return order.map(i => ({ id: ids[i], sum: sums[i].sum }));
    });
    let left = 0, right = rows[1].length - 1;
    const [ones, others] = rows, look = () => { paint(); ones.forEach(({ id }, i) => { at[id].lane = i < left ? DONE : IN; }); others.forEach(({ id }, i) => { at[id].lane = i > right ? DONE : IN; }); };
    while (left < ones.length && right >= 0) {
      const a = ones[left], b = others[right], sum = 0 + a.sum + b.sum, small = sum < 0, bar = tape.open(sum ? small ? KEPT : NOW : KEPT, 1), tags = [{ name: 'left', id: a.id, side: 'up', lane: NOW }, { name: 'right', id: b.id, side: 'down', lane: NOW }];
      looks++;
      look();
      vars.start = `left = ${left}, right = ${right}`; vars.look = `a = ${a.sum}, b = ${b.sum}`;
      if (sum) {
        [a, b].forEach(({ id }) => { at[id].lane = NOW; });
        cells.set('sum', sum, NOW); cells.set('found', found, KEPT);
        step([small ? 'left' : 'right', 'look', 'loop'], `${w(NOW, a.sum)} + ${w(NOW, brace(b.sum))} = ${sum} is too ${small ? 'small, so left goes on to a larger sum' : 'large, so right goes on to a smaller one'}.`, { on: 1, ids: [a.id, b.id, cells.ids.sum, cells.ids.found], tags });
        if (small) left++; else right--;
      } else {
        const alike = [ones.filter(one => one.sum === a.sum), others.filter(one => one.sum === b.sum)], [m, k] = alike.map(all => all.length);
        alike.flat().forEach(({ id }) => { at[id].lane = KEPT; });
        found += m * k;
        cells.set('sum', 0, KEPT); cells.set('found', found, KEPT);
        vars.add = `found = ${found}`;
        step(['add', 'likeA', 'likeB', 'look', 'loop'], `${w(KEPT, a.sum)} came up ${times(m)} and ${w(KEPT, b.sum)} ${times(k)}. That makes ${m} × ${k} = ${ways(m * k)}.`, { on: 1, ids: [...alike.flat().map(({ id }) => id), cells.ids.sum, cells.ids.found], tags });
        left += m; right -= k;
      }
      tape.close(bar);
    }
    return finish();
  }

  const map = makeMap(tape, 1, { col: set ? 0 : 1 }), plain = () => { paint(); map.all.forEach(id => { at[id].lane = IN; }); };
  let bar;
  first.forEach(({ sum, i, j }) => {
    const [a, b] = [list[0][i], list[1][j]], ids = [num[0][i], num[1][j]], old = map.has(sum), n = (map.get(sum) || 0) + 1;
    if (!j) bar = tape.open(IN, 1);
    plain();
    ids.forEach(id => { at[id].lane = NOW; });
    map.put(sum, set ? undefined : n, ids[0]).forEach(id => { at[id].lane = NOW; });
    vars.a = `a = ${a}`; vars.merge = `b = ${b}`; vars.map = map.text();
    step(['merge', ...j ? [] : ['a'], ...i || j ? [] : ['map']], `${w(NOW, a)} + ${w(NOW, brace(b))} = ${sum}. ${!old ? set ? 'That goes into the set.' : 'That is a new sum.' : set ? 'That is in the set already.' : `That came up before, so its count goes up to ${n}.`}`, { on: 1, depth: j ? 2 : 1, ids: [...ids, ...map.ids(sum)] });
    if (j === list[1].length - 1) tape.close(bar);
  });
  delete vars.a; delete vars.merge;
  second.forEach(({ sum, i, j }) => {
    const [c, d] = [list[2][i], list[3][j]], ids = [num[2][i], num[3][j]], need = 0 - sum, asked = sign ? sum : need, real = often(need), got = set ? real ? 1 : 0 : often(asked), bad = wrong && got !== real, lane = bad ? BAD : got ? KEPT : NOW, key = map.ids(asked);
    if (!j) bar = tape.open(IN, 1);
    looks++;
    plain();
    ids.forEach(id => { at[id].lane = lane; });
    key.forEach(id => { at[id].lane = lane; });
    if (bad) bar.lane = BAD; else if (got && bar.lane === IN) bar.lane = KEPT;
    found += got;
    cells.set('need', need, lane); cells.set('found', found, bad ? BAD : KEPT);
    vars.c = `c = ${c}`; vars.look = `d = ${d}`; vars.start = `found = ${found}`;
    const start = `${w(lane, c)} + ${w(lane, brace(d))} = ${sum}`;
    step(['look', ...j ? [] : ['c'], ...i || j ? [] : ['start']], sign ? bad ? `${start} needs ${need}, which ${came(real)}. But this version ${w(BAD, `looks for ${asked}`)}.` : `${start}. This version looks for ${asked}, which ${came(got)}.`
      : bad ? `${start} needs ${need}. That came up ${w(BAD, times(real))}, but the set only knows that it did.`
      : got ? `${start} needs ${need}. That ${set ? 'is in the set' : came(got)}, ${more(KEPT, got)}.` : `${start} needs ${need}, but that ${set ? 'is not in the set' : came(0)}.`, { on: 1, depth: j ? 2 : 1, ids: [...ids, ...key, cells.ids.need, cells.ids.found], bad });
    if (j === list[3].length - 1) tape.close(bar);
  });
  return finish();
}
