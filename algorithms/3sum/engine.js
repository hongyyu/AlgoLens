/* 3Sum, with no drawing in this file. trace(kind, { list }) runs the real algorithm and records every step on a tape from ../shared/board.js.
   listing(kind) is the Java shown beside it. */
const KINDS = { ends: {}, set: {}, twice: {}, first: {} };

const endsJava = kind => `import java.util.*;

class Solution {
    public List<List<Integer>> threeSum(int[] nums) {§root
        Arrays.sort(nums);§sort
        List<List<Integer>> found = new ArrayList<>();§found
        for (int i = 0; i < nums.length - 2; i++) {§loop
${kind === 'twice' ? '' : `            // The same first number would only find the same threes again
            if (i > 0 && nums[i] == nums[i - 1]) continue;§skip
`}            int left = i + 1, right = nums.length - 1;§start
            while (left < right) {§while
                int sum = nums[i] + nums[left] + nums[right];§sum
                if (sum < 0) left++;§left
                else if (sum > 0) right--;§right
                else {
${kind === 'twice' ? `                    // Mistake: equal numbers find the same three once more
` : ''}                    found.add(List.of(nums[i], nums[left++], nums[right--]));§add
${kind === 'twice' ? '' : kind === 'first' ? `                    // Mistake: with the same first number, there can be others
                    break;§same
` : `                    while (left < right && nums[left] == nums[left - 1]) left++;§same
`}                }
            }
        }
        return found;§ret
    }
}`;
const setJava = `import java.util.*;

class Solution {
    public List<List<Integer>> threeSum(int[] nums) {§root
        Arrays.sort(nums);§sort
        // A set has the same three only once
        Set<List<Integer>> found = new LinkedHashSet<>();§found
        for (int i = 0; i < nums.length - 2; i++) {§loop
            // The numbers between i and j
            Set<Integer> seen = new HashSet<>();§seen
            for (int j = i + 1; j < nums.length; j++) {§while
                int need = -nums[i] - nums[j];§need
                if (seen.contains(need)) found.add(List.of(nums[i], need, nums[j]));§add
                seen.add(nums[j]);§put
            }
        }
        return new ArrayList<>(found);§ret
    }
}`;
const listing = kind => javaLines(kind === 'set' ? setJava : endsJava(kind));

const brace = v => v < 0 ? `(${v})` : `${v}`;
// every three that makes 0, once
function threes(nums) {
  const found = new Map;
  nums.forEach((a, i) => nums.forEach((b, j) => nums.forEach((c, k) => { if (i < j && j < k && a + b + c === 0) found.set(`${a},${b},${c}`, [a, b, c]); })));
  return [...found.values()];
}
// how many the two mistakes find
function findsHere(nums, kind) {
  let found = 0;
  for (let i = 0; i < nums.length - 2; i++) {
    if (kind === 'first' && i && nums[i] === nums[i - 1]) continue;
    for (let l = i + 1, r = nums.length - 1; l < r;) { const sum = nums[i] + nums[l] + nums[r]; if (sum < 0) l++; else if (sum > 0) r--; else { found++; l++; r--; if (kind === 'first') break; } }
  }
  return found;
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), hashed = kind === 'set', order = list.map((_, i) => i).sort((a, b) => list[a] - list[b] || a - b), nums = order.map(i => list[i]), want = threes(nums);
  const cell = list.map((v, col) => tape.add(v, { col })), row = order.map(i => cell[i]), kinds = new Set(list).size, found = makeGroups(tape, hashed ? 2 : 1, 3, kind === 'ends' || hashed ? want.length : findsHere(nums, kind)), seen = hashed ? makeMap(tape, 1, { col: 0 }) : null;
  const board = { sheets: [{ name: 'nums', cols: n, index: true }, ...hashed ? [{ name: 'seen', cols: kinds, start: 1 }] : [], { name: 'found', ...found.sheet, start: 1 }] };
  const answer = [], texts = new Map;                 // texts has the blocks of every three that was found
  let looks = 0;
  const step = (lines, say, more) => snap(lines, say, { looks, found: answer.length, ...more }), rest = () => found.groups.flat().forEach(id => { at[id].lane = DONE; });
  const expr = (three, lane, sum) => `${three.map((v, i) => w(lane, i ? brace(v) : v)).join(' + ')} = ${sum}`;
  const add = (ids, three) => { const same = texts.get(three.join()), here = found.add(ids, same ? BAD : KEPT); answer.push(three); if (same) same.forEach(id => { at[id].lane = BAD; }); else texts.set(three.join(), here); return [...here, ...same || []]; };
  function finish() {
    const extra = answer.length - texts.size, missing = want.filter(three => !texts.has(three.join())), right = !extra && !missing.length;
    for (const key of Object.keys(vars)) delete vars[key];
    vars.ret = `${answer.length} found`;
    row.forEach(id => { at[id].lane = DONE; });
    if (seen) seen.all.forEach(id => { at[id].gone = true; });
    found.groups.forEach((ids, k) => ids.forEach(id => { at[id].lane = answer.findIndex(three => three.join() === answer[k].join()) < k ? BAD : KEPT; }));
    const good = !want.length ? 'No three of them make 0.' : want.length === 1 ? 'That is the only one.' : `These are ${want.length > 2 ? `all ${want.length}` : 'both'} of them.`;
    step(['ret'], right ? `${kind === 'twice' ? `Right by luck: ${want.length ? 'no equal number found one again. ' : ''}` : kind === 'first' ? `Right by luck: ${want.length ? 'no first number had two of them. ' : ''}` : 'Done. '}${good}`
      : extra ? `Wrong answer: ${w(BAD, extra === 1 ? 'one of them' : `${extra} of them`)} ${extra === 1 ? 'is' : 'are'} there once more, but each may come only once.` : `Wrong answer: ${w(BAD, missing.length === 1 ? showList(missing[0]) : missing.length < want.length ? `${missing.length} of them` : want.length > 2 ? `all ${want.length} of them` : 'both of them')} ${missing.length === 1 ? 'is' : 'are'} missing.`, { bad: !right, on: board.sheets.length - 1 });
    tape.close(all);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, looks };
  }

  step(['root'], 'Which three of these numbers make 0? Equal threes count only once.');
  row.forEach((id, col) => { at[id].col = col; });
  step(['sort'], hashed ? 'Sorted, every three comes in the same order. So the set can tell if it has one already.' : 'Sorted, two pointers can find the partners of each number from both ends.', { ids: row });

  if (hashed) {
    for (let i = 0; i < n - 2; i++) {
      const a = nums[i], bar = tape.open(IN, 1);
      seen.keys().forEach(seen.remove);
      vars.loop = `i = ${i}`;
      for (let j = i + 1; j < n; j++) {
        const b = nums[j], need = 0 - a - b, hit = seen.has(need), three = [a, need, b], again = hit && texts.has(three.join()), k = nums.indexOf(need, i + 1);
        looks++;
        rest();
        row.forEach((id, k) => { at[id].lane = k < i ? DONE : k === i || k === j ? NOW : IN; });
        seen.all.forEach(id => { at[id].lane = IN; });
        vars.while = `j = ${j}`; vars.need = `need = ${need}`; vars.seen = seen.text();
        const ids = [row[i], row[j]];
        if (hit) {
          [row[i], row[j], row[k], ...seen.ids(need)].forEach(id => { at[id].lane = KEPT; });
          ids.push(row[k], ...seen.ids(need));
          if (again) { texts.get(three.join()).forEach(id => { at[id].lane = KEPT; }); ids.push(...texts.get(three.join())); } else { ids.push(...add([row[i], row[k], row[j]], three)); bar.lane = KEPT; }
        }
        const fresh = !seen.has(b);
        if (fresh) seen.put(b, undefined, row[j]);
        step([...hit ? ['add'] : ['need'], 'put', 'while', ...j === i + 1 ? ['loop', 'seen'] : []], `${w(hit ? KEPT : NOW, a)} and ${w(hit ? KEPT : NOW, b)} need ${hit ? w(KEPT, need) : need}. ${hit ? again ? 'That was seen, but this three is in the set already.' : 'That was seen before, so this is one.' : `That was not seen yet${fresh ? `, and ${b} is remembered` : ''}.`}`, { on: hit ? 2 : 0, depth: j === i + 1 ? 1 : 2, ids, tags: [['i', i], ['j', j]].map(([name, k]) => ({ name, cell: [0, k], side: 'up', lane: NOW })) });
      }
      tape.close(bar);
    }
    return finish();
  }

  const pair = makePair(tape, 0, row, CLOSING);
  for (let i = 0; i < n - 2; i++) {
    const a = nums[i], bar = tape.open(IN, 1), paint = () => { pair.paint(); row.forEach((id, k) => { if (k < i) at[id].lane = DONE; }); at[row[i]].lane = NOW; }, tags = () => [{ name: 'i', cell: [0, i], side: 'up', lane: NOW, tier: 1 }, ...pair.look().tags];
    vars.loop = `i = ${i}`;
    rest();
    if (kind !== 'twice' && i && a === nums[i - 1]) {
      row.forEach((id, k) => { at[id].lane = k < i ? DONE : k === i ? NOW : IN; });
      step(['skip', 'loop'], `${w(NOW, a)} is the same as the number before it, so it is skipped.`, { ids: [row[i - 1], row[i]], tags: tags().slice(0, 1) });
      tape.close(bar);
      continue;
    }
    let first = true;
    Object.assign(pair, { left: i + 1, right: n - 1 });
    while (pair.left < pair.right) {
      const { left, right } = pair, three = [a, nums[left], nums[right]], sum = three[0] + three[1] + three[2], hit = !sum, head = { depth: first ? 1 : 2 }, lead = first ? ['loop'] : [];
      looks++;
      rest();
      vars.start = `left = ${left}, right = ${right}`; vars.sum = `sum = ${sum}`;
      paint();
      first = false;
      if (!hit) {
        step([sum < 0 ? 'left' : 'right', 'sum', 'while', ...lead], `${expr(three, NOW, sum)}. That is ${sum < 0 ? 'too small, so left goes on' : 'too large, so right goes on'}.`, { ...head, ids: [row[i], ...pair.ids], tags: tags() });
        if (sum < 0) pair.left++; else pair.right--;
        continue;
      }
      const again = texts.has(three.join()), others = kind === 'first' ? want.filter(other => other[0] === a).length - 1 : 0, bad = again || others > 0, lane = bad ? BAD : KEPT;
      [row[i], row[left], row[right]].forEach(id => { at[id].lane = lane; });
      bar.lane = bad ? BAD : bar.lane === BAD ? BAD : KEPT;
      const ids = add([row[i], row[left], row[right]], three);
      if (others > 0) ids.forEach(id => { at[id].lane = KEPT; });
      step(['add', ...kind === 'first' ? ['same'] : [], 'sum', 'while', ...lead], `${expr(three, lane, 0)}. ${again ? `But this three ${w(BAD, 'is there already')}.` : others > 0 ? `This version stops there, but ${a} has ${w(BAD, others > 1 ? `${others} others` : 'another one')}.` : kind === 'first' ? `That is one, and this version stops there for ${a}.` : 'That is one, and both pointers go on.'}`, { ...head, bad, on: board.sheets.length - 1, ids: [row[i], row[left], row[right], ...ids], tags: tags() });
      if (kind === 'first') break;
      pair.left++; pair.right--;
      if (kind === 'twice') continue;
      const from = pair.left;
      while (pair.left < pair.right && nums[pair.left] === nums[pair.left - 1]) pair.left++;
      if (pair.left === from) continue;
      rest();
      vars.start = `left = ${pair.left}, right = ${pair.right}`;
      delete vars.sum;
      paint();
      step(['same'], `The next number on the left is ${nums[from]} again, so left skips ${pair.left - from > 1 ? `these ${pair.left - from}` : 'it'}.`, { depth: 2, ids: row.slice(from - 1, pair.left + 1), tags: tags() });
    }
    delete vars.sum;
    tape.close(bar);
  }
  return finish();
}
