/* 3Sum Closest, with no drawing in this file. trace(kind, { list, target }) runs the real algorithm and records every step on a tape from
   ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { ends: {}, each: {}, size: {}, mixed: {} };

const endsJava = kind => `import java.util.*;

class Solution {
    public int threeSumClosest(int[] nums, int target) {§root
${kind === 'mixed' ? `        // Mistake: the pointers only know where to go if the numbers are sorted
` : `        Arrays.sort(nums);§sort
`}        int best = nums[0] + nums[1] + nums[2];§best
        for (int i = 0; i < nums.length - 2; i++) {§loop
            int left = i + 1, right = nums.length - 1;§start
            while (left < right) {§while
                int sum = nums[i] + nums[left] + nums[right];§sum
                if (sum == target) return sum;§hit
${kind === 'size' ? `                // Mistake: if the sum is above target, this is below 0, and that is always less
                if (target - sum < target - best) best = sum;§closer` : `                if (Math.abs(target - sum) < Math.abs(target - best)) best = sum;§closer`}
                if (sum < target) left++;§left
                else right--;§right
            }
        }
        return best;§ret
    }
}`;
const eachJava = `class Solution {
    public int threeSumClosest(int[] nums, int target) {§root
        int n = nums.length, best = nums[0] + nums[1] + nums[2];§best
        for (int i = 0; i < n; i++) {§loop
            for (int j = i + 1; j < n; j++) {§start
                for (int k = j + 1; k < n; k++) {§while
                    int sum = nums[i] + nums[j] + nums[k];§sum
                    if (Math.abs(target - sum) < Math.abs(target - best)) best = sum;§closer
                }
            }
        }
        return best;§ret
    }
}`;
const listing = kind => javaLines(kind === 'each' ? eachJava : endsJava(kind));

const brace = v => v < 0 ? `(${v})` : `${v}`;
// the sums of all threes, each with the places of its numbers
const sumsOf = nums => nums.flatMap((a, i) => nums.flatMap((b, j) => nums.flatMap((c, k) => i < j && j < k ? [{ sum: a + b + c, at: [i, j, k] }] : [])));

function trace(kind, { list, target }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), each = kind === 'each', sorts = kind === 'ends' || kind === 'size', order = list.map((_, i) => i), off = sum => Math.abs(target - sum);
  if (sorts) order.sort((a, b) => list[a] - list[b] || a - b);
  const nums = order.map(i => list[i]), close = sumsOf(nums).reduce((a, b) => off(b.sum) < off(a.sum) ? b : a), want = off(close.sum);
  const cell = list.map((v, col) => tape.add(v, { col })), row = order.map(i => cell[i]), cells = makeCells(tape, 1, ['sum', 'best', '', 'target']);
  const board = { sheets: [{ name: 'nums', cols: n, index: true }, { ...cells.sheet, start: 1 }] };
  let looks = 0, best = nums[0] + nums[1] + nums[2], from = [0, 1, 2];      // from has the places of the best three
  const step = (lines, say, more) => snap(lines, say, { looks, best: looks ? best : null, ...more });
  const expr = (three, sum, lane, odd) => `${three.map((i, k) => w(i === odd ? BAD : lane, k ? brace(nums[i]) : nums[i])).join(' + ')} = ${sum}`;        // odd is the place of one that is pink
  function finish() {
    const right = off(best) === want, shown = right ? from : close.at;
    for (const key of Object.keys(vars)) delete vars[key];
    vars.ret = `${best}`;
    row.forEach((id, i) => { at[id].lane = shown.includes(i) ? KEPT : DONE; });
    cells.set('sum', best, right ? KEPT : BAD); cells.set('target', target, DONE);
    cells.hide('best');
    const why = `${expr(shown, right ? best : close.sum, KEPT)} is ${want ? `${want} away from ${target}, and nothing is closer` : 'just the target'}.`;
    step(['ret'], right ? kind === 'size' || kind === 'mixed' ? `Right by luck: ${kind === 'size' ? 'no sum was above it' : 'the pointers came past it'}. ${expr(shown, best, KEPT)} is ${want ? `the closest to ${target}` : 'just the target'}.` : `Done. ${why}` : `Wrong answer: ${w(BAD, best)}. ${why}`, { bad: !right, on: 0, ids: shown.map(i => row[i]) });
    tape.close(all);
    return { kind, list, target, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: best, right, looks };
  }

  step(['root'], `Which three numbers have the sum that is closest to ${w(NOW, target)}?`);
  row.forEach((id, col) => { at[id].col = col; });
  cells.set('target', target, DONE); cells.set('best', best, KEPT);
  [0, 1, 2].forEach(i => { at[row[i]].lane = KEPT; });
  vars.best = `best = ${best}`;
  step([...sorts ? ['sort'] : [], 'best'], `${sorts ? 'The numbers are sorted. ' : kind === 'mixed' ? 'The numbers stay as they are. ' : ''}The first three make ${w(KEPT, best)}, which is the best sum for now.`, { ids: [...row.slice(0, 3), cells.ids.best] });

  // a dry run says at which look a mistake loses the closest sum
  const moves = []; if (!each) loop: for (let i = 0; i < n - 2; i++) for (let l = i + 1, r = n - 1; l < r;) { const sum = nums[i] + nums[l] + nums[r]; moves.push(sum); if (sum === target) break loop; if (sum < target) l++; else r--; }
  const ending = kind === 'size' ? moves.at(-1) === target ? target : Math.max(best, ...moves) : [best, ...moves].reduce((a, b) => off(b) < off(a) ? b : a), astray = !each && off(ending) !== want;
  let told = false;
  // one sum: is it closer than the best one so far?
  function look(three, tail) {
    const sum = three.reduce((all, i) => all + nums[i], 0), closer = kind === 'size' ? sum === target || target - sum < target - best : off(sum) < off(best), wrong = closer && off(sum) > off(best), miss = !closer && off(sum) < off(best), was = best;
    looks++;
    vars.sum = `sum = ${sum}`;
    three.forEach(i => { at[row[i]].lane = NOW; });
    if (closer) { best = sum; from = three; }
    vars.best = `best = ${best}`;
    const bad = (wrong || miss) && astray;
    cells.set('sum', sum, bad ? BAD : NOW); cells.set('best', best, bad ? BAD : KEPT);
    return { closer, bad, say: `${expr(three, sum, NOW)}${bad ? miss ? `, only ${off(sum)} away. But this version ${w(BAD, `keeps ${was}`)}, because that is more.` : `, ${off(sum)} away. But this version ${w(BAD, 'takes it')} for closer than ${was}.` : wrong || miss ? `, and this version ${miss ? `keeps ${was}` : 'takes it'}.` : closer ? off(sum) ? `, only ${off(sum)} away. That is the best so far${tail ? `, and ${tail}` : ''}.` : `, just the target. Nothing can be closer.` : `, ${off(sum)} away${tail ? `. So ${tail}` : ''}.`}`, ids: [...three.map(i => row[i]), cells.ids.sum, cells.ids.best] };
  }

  if (each) {
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n - 1; j++) {
      const bar = tape.open(IN, 1);
      vars.loop = `i = ${i}`; vars.start = `j = ${j}`;
      for (let k = j + 1; k < n; k++) {
        row.forEach((id, p) => { at[id].lane = IN; });
        vars.while = `k = ${k}`;
        const { closer, say, ids } = look([i, j, k]);
        if (closer) bar.lane = KEPT;
        step([...closer ? ['closer'] : [], 'sum', 'while', ...k === j + 1 ? ['start', 'loop'] : []], say, { depth: k === j + 1 ? 1 : 2, ids, tags: [['i', i], ['j', j], ['k', k]].map(([name, p]) => ({ name, cell: [0, p], side: 'up', lane: NOW })) });
      }
      tape.close(bar);
    }
    return finish();
  }

  const pair = makePair(tape, 0, row, CLOSING);
  for (let i = 0; i < n - 2; i++) {
    const bar = tape.open(IN, 1), tags = () => [{ name: 'i', cell: [0, i], side: 'up', lane: NOW, tier: 1 }, ...pair.look().tags];
    vars.loop = `i = ${i}`;
    let first = true;
    Object.assign(pair, { left: i + 1, right: n - 1 });
    while (pair.left < pair.right) {
      const { left, right } = pair, three = [i, left, right], total = three.reduce((all, k) => all + nums[k], 0), small = total < target, hit = total === target;
      pair.paint();
      row.forEach((id, k) => { if (k < i) at[id].lane = DONE; });
      vars.start = `left = ${left}, right = ${right}`;
      // in numbers that are not sorted, a pointer can step over the one that is needed
      const lose = kind === 'mixed' && astray && !told && i === close.at[0] && (small ? left === close.at[1] && right !== close.at[2] : right === close.at[2] && left !== close.at[1]);
      const { closer, bad, say, ids } = look(three, hit ? '' : small ? 'left goes on' : 'right goes on');
      if (closer) bar.lane = bar.lane === BAD ? BAD : KEPT;
      if (bad || lose) bar.lane = BAD;
      told ||= lose;
      if (lose) at[row[small ? left : right]].lane = BAD;
      step([hit ? 'hit' : small ? 'left' : 'right', ...closer && !hit ? ['closer'] : [], 'sum', 'while', ...first ? ['loop'] : []], lose ? `${expr(three, total, NOW, small ? left : right)} is too ${small ? 'small, so left leaves' : 'large, so right leaves'} ${w(BAD, nums[small ? left : right])}. But the closest three ${w(BAD, 'need it')}.` : say, { depth: first ? 1 : 2, ids, bad: bad || lose, tags: tags() });
      first = false;
      if (hit) { tape.close(bar); return finish(); }
      if (small) pair.left++; else pair.right--;
    }
    tape.close(bar);
  }
  return finish();
}
