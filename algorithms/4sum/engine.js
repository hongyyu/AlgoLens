/* 4Sum, with no drawing in this file. trace(kind, { list, target }) runs the real algorithm and records every step on a tape from
   ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { ends: {}, down: {}, early: {}, skip: {} };

const endsJava = kind => `import java.util.*;

class Solution {
    public List<List<Integer>> fourSum(int[] nums, int target) {§root
        Arrays.sort(nums);§sort
        List<List<Integer>> found = new ArrayList<>();§found
        for (int i = 0; i < nums.length - 3; i++) {§first
${kind === 'early' ? `            // Mistake: with a number below 0, the sum can still get smaller
            if (nums[i] > target) break;§early
` : ''}            // An equal number would only find the same fours again
            if (i > 0 && nums[i] == nums[i - 1]) continue;§skip
            for (int j = i + 1; j < nums.length - 2; j++) {§second
${kind === 'skip' ? `                // Mistake: the first j may be equal to i
                if (nums[j] == nums[j - 1]) continue;§same` : `                if (j > i + 1 && nums[j] == nums[j - 1]) continue;§same`}
                int left = j + 1, right = nums.length - 1;§start
                while (left < right) {§while
                    // Four large numbers can be too much for an int
                    long sum = (long) nums[i] + nums[j] + nums[left] + nums[right];§sum
                    if (sum < target) left++;§left
                    else if (sum > target) right--;§right
                    else {
                        found.add(List.of(nums[i], nums[j], nums[left++], nums[right--]));§add
                        while (left < right && nums[left] == nums[left - 1]) left++;§again
                    }
                }
            }
        }
        return found;§ret
    }
}`;
const downJava = `import java.util.*;

class Solution {
    public List<List<Integer>> fourSum(int[] nums, int target) {§root
        Arrays.sort(nums);§sort
        return find(nums, 0, 4, target);§ret
    }

    // All ways to make goal with so many numbers, from this place on
    private List<List<Integer>> find(int[] nums, int from, int many, long goal) {§find
        List<List<Integer>> found = new ArrayList<>();
        int left = from, right = nums.length - 1;§start
        while (many == 2 && left < right) {§while
            long sum = (long) nums[left] + nums[right];§sum
            if (sum < goal) left++;§left
            else if (sum > goal) right--;§right
            else {
                found.add(List.of(nums[left++], nums[right--]));§add
                while (left < right && nums[left] == nums[left - 1]) left++;§again
            }
        }
        for (int i = from; many > 2 && i <= nums.length - many; i++) {§first
            if (i > from && nums[i] == nums[i - 1]) continue;§skip
            // Take this number, and then it is the same with one number less
            for (List<Integer> rest : find(nums, i + 1, many - 1, goal - nums[i])) {§take
                List<Integer> all = new ArrayList<>(List.of(nums[i]));
                all.addAll(rest);
                found.add(all);§join
            }
        }
        return found;
    }
}`;
const listing = kind => javaLines(kind === 'down' ? downJava : endsJava(kind));

const brace = v => v < 0 ? `(${v})` : `${v}`;
// every four that makes the target, once, and in sorted numbers. The two mistakes stop too early or skip too much
function fours(nums, target, kind) {
  const found = [], n = nums.length;
  for (let i = 0; i < n - 3; i++) {
    if (kind === 'early' && nums[i] > target) break;
    if (i && nums[i] === nums[i - 1]) continue;
    for (let j = i + 1; j < n - 2; j++) {
      if ((kind === 'skip' || j > i + 1) && nums[j] === nums[j - 1]) continue;
      for (let l = j + 1, r = n - 1; l < r;) { const sum = nums[i] + nums[j] + nums[l] + nums[r]; if (sum < target) l++; else if (sum > target) r--; else { found.push([nums[i], nums[j], nums[l++], nums[r--]]); while (l < r && nums[l] === nums[l - 1]) l++; } }
    }
  }
  return found;
}

function trace(kind, { list, target }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), down = kind === 'down', order = list.map((_, i) => i).sort((a, b) => list[a] - list[b] || a - b), nums = order.map(i => list[i]), want = fours(nums, target), got = fours(nums, target, kind), astray = got.length < want.length;
  const cell = list.map((v, col) => tape.add(v, { col })), row = order.map(i => cell[i]), cells = down ? makeCells(tape, 1, ['goal']) : null, found = makeGroups(tape, down ? 2 : 1, 4, got.length), last = down ? 2 : 1;
  const board = { sheets: [{ name: 'nums', cols: n, index: true }, ...down ? [{ ...cells.sheet, start: 1 }] : [], { name: 'found', ...found.sheet, start: 1 }] };
  const answer = [];
  let looks = 0;
  const step = (lines, say, more) => snap(lines, say, { looks, found: answer.length, ...more }), rest = () => found.groups.flat().forEach(id => { at[id].lane = DONE; });
  const expr = (four, lane, sum) => `${four.map((v, i) => w(lane, i ? brace(v) : v)).join(' + ')} = ${sum}`, pair = makePair(tape, 0, row, CLOSING);
  // the numbers that are chosen already are amber, and what comes before them or between them is white
  const paint = chosen => { row.forEach((id, k) => { at[id].lane = k > chosen.at(-1) ? IN : DONE; }); chosen.forEach(k => { at[row[k]].lane = NOW; }); };
  const names = chosen => chosen.map((k, i) => ({ name: 'ij'[i], cell: [0, k], side: 'up', lane: NOW, tier: 1 })).slice(down ? -1 : 0).map(tag => down ? { ...tag, name: 'i' } : tag);        // going down, every call has its own i
  function finish() {
    const missing = want.filter(four => !answer.some(other => other.join() === four.join())), right = !missing.length;
    for (const key of Object.keys(vars)) delete vars[key];
    vars.ret = `${answer.length} found`;
    row.forEach(id => { at[id].lane = DONE; });
    if (cells) cells.hide('goal');
    found.groups.flat().forEach(id => { at[id].lane = KEPT; });
    step(['ret'], right ? `${kind === 'early' ? 'Right by luck: nothing was left when it stopped. ' : kind === 'skip' ? 'Right by luck: no four starts with two equal numbers. ' : 'Done. '}${!want.length ? `No four of them make ${target}.` : want.length === 1 ? 'That is the only one.' : `These are ${want.length > 2 ? `all ${want.length}` : 'both'} of them.`}`
      : `Wrong answer: ${w(BAD, missing.length === 1 ? showList(missing[0]) : missing.length < want.length ? `${missing.length} of them` : want.length > 2 ? `all ${want.length} of them` : 'both of them')} ${missing.length === 1 ? 'is' : 'are'} missing.`, { bad: !right, on: last });
    tape.close(all);
    return { kind, list, target, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, looks };
  }

  // both pointers, behind the two numbers that are chosen
  function meet(i, j, goal, bars, first) {
    Object.assign(pair, { left: j + 1, right: n - 1 });
    while (pair.left < pair.right) {
      const { left, right } = pair, four = [nums[i], nums[j], nums[left], nums[right]], sum = four[0] + four[1] + four[2] + four[3], two = four[2] + four[3], hit = sum === target, small = sum < target, here = [row[i], row[j], row[left], row[right]];
      looks++;
      rest();
      vars.start = `left = ${left}, right = ${right}`; vars.sum = `sum = ${down ? two : sum}`;
      paint([i, j]);
      row.forEach((id, k) => { if (k > j) at[id].lane = k < left || k > right ? DONE : k === left || k === right ? NOW : IN; });
      const tags = [...down ? [] : names([i, j]), ...pair.look().tags], head = { depth: first ? 1 : 2, tags };
      const text = down ? `${w(hit ? KEPT : NOW, four[2])} + ${w(hit ? KEPT : NOW, brace(four[3]))} = ${two}` : expr(four, hit ? KEPT : NOW, sum), lines = down ? ['sum', 'while'] : ['sum', 'while', ...first ? ['second', 'first'] : []];
      if (!hit) step([small ? 'left' : 'right', ...lines], `${text}. That is too ${small ? 'small, so left goes on' : 'large, so right goes on'}.`, { ...head, ids: here });
      else {
        here.forEach(id => { at[id].lane = KEPT; });
        const ids = found.add(here, KEPT);
        answer.push(four);
        bars.forEach(bar => { bar.lane = KEPT; });
        step(['add', ...lines], `${text}${down ? `, just right. With ${four[0]} and ${four[1]}, that is one` : '. That is one, and both pointers go on'}.`, { ...head, on: last, ids: [...here, ...ids] });
      }
      first = false;
      if (!hit) { if (small) pair.left++; else pair.right--; continue; }
      pair.left++; pair.right--;
      const from = pair.left;
      while (pair.left < pair.right && nums[pair.left] === nums[pair.left - 1]) pair.left++;
      if (pair.left === from) continue;
      vars.start = `left = ${pair.left}, right = ${pair.right}`;
      delete vars.sum;
      rest();
      paint([i, j]);
      row.forEach((id, k) => { if (k > j) at[id].lane = k < pair.left || k > pair.right ? DONE : k === pair.left || k === pair.right ? NOW : IN; });
      step(['again'], `The next number on the left is ${nums[from]} again, so left skips ${pair.left - from > 1 ? `these ${pair.left - from}` : 'it'}.`, { depth: 2, ids: row.slice(from - 1, pair.left + 1), tags: [...down ? [] : names([i, j]), ...pair.look().tags] });
    }
    delete vars.sum; delete vars.start;
  }

  step(['root'], `Which four of these numbers make ${w(NOW, target)}? Equal fours count only once.`);
  row.forEach((id, col) => { at[id].col = col; });
  if (cells) cells.set('goal', target, NOW);
  step(['sort'], down ? 'Sorted, equal numbers stand together. Now four numbers have to make the goal.' : 'Sorted, equal numbers stand together, and two pointers can find the last two.', { ids: row });

  for (let i = 0; i < n - 3; i++) {
    const a = nums[i], bar = tape.open(IN, 1), goal = target - a;
    let first = true;                                 // only the first step of a bar is one that the down arrow stops at
    rest();
    paint([i]);
    vars.first = `i = ${i}`;
    if (kind === 'early' && a > target) {
      const bad = astray;
      if (bad) { bar.lane = BAD; at[row[i]].lane = BAD; }
      step(['early', 'first'], bad ? `${w(BAD, a)} is more than ${target}, so this version stops. But numbers below 0 ${w(BAD, 'make a sum smaller')}.` : `${w(NOW, a)} is more than ${target}, so this version stops here.`, { ids: [row[i]], tags: names([i]), bad });
      tape.close(bar);
      break;
    }
    if (i && a === nums[i - 1]) {
      step(['skip', 'first'], `${w(NOW, a)} is the same as the number before it, so it is skipped.`, { ids: [row[i - 1], row[i]], tags: names([i]) });
      tape.close(bar);
      continue;
    }
    if (down) {
      cells.set('goal', goal, NOW);
      vars.find = `many = 3, goal = ${goal}`;
      step(['take', 'first'], `Take ${w(NOW, a)}. Then three numbers behind it have to make ${target} - ${brace(a)} = ${w(NOW, goal)}.`, { ids: [row[i], cells.ids.goal], tags: names([i]) });
      first = false;
    }
    for (let j = i + 1; j < n - 2; j++) {
      const b = nums[j], part = tape.open(IN, 2), equal = b === nums[j - 1], own = j === i + 1;
      rest();
      paint([i, j]);
      vars[down ? 'first' : 'second'] = down ? `i = ${j}` : `j = ${j}`;
      if (equal && (!own || kind === 'skip')) {
        const bad = own && astray;
        if (bad) { bar.lane = part.lane = BAD; at[row[j]].lane = BAD; }
        step([down ? 'skip' : 'same', down ? 'first' : 'second', ...first ? ['first'] : []], own ? bad ? `${w(BAD, b)} is the same as the number before it, so it is skipped. But that one ${w(BAD, 'is i itself')}.` : `${w(NOW, b)} is the same as the number before it, so this version skips it.` : `${w(NOW, b)} is the same as the number before it, so it is skipped.`, { depth: first ? 1 : 2, ids: [row[j - 1], row[j]], tags: names([i, j]), bad });
        first = false;
        tape.close(part);
        continue;
      }
      if (down) {
        cells.set('goal', goal - b, NOW);
        vars.find = `many = 2, goal = ${goal - b}`;
        step(['take', 'first'], `Take ${w(NOW, b)} as well. Then two numbers have to make ${goal} - ${brace(b)} = ${w(NOW, goal - b)}.`, { depth: 2, ids: [row[i], row[j], cells.ids.goal], tags: names([i, j]) });
      }
      meet(i, j, goal - b, bar.lane === BAD ? [part] : [bar, part], first);
      first = false;
      tape.close(part);
    }
    delete vars.second;
    tape.close(bar);
  }
  return finish();
}
