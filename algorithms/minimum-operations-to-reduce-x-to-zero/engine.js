/* Minimum Operations to Reduce X to Zero, with no drawing in this file. trace(kind, { list, x }) runs the real algorithm and records every step
   on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { middle: {}, ends: {}, greedy: {}, empty: {} };

const middleJava = empty => `class Solution {
    public int minOperations(int[] nums, int x) {§root
        // What stays in the middle has to make this sum, and to be as long as possible
        int goal = -x;
        for (int num : nums) goal += num;§goal
        int left = 0, sum = 0, best = ${empty ? '0' : '-1'};§start
        for (int right = 0; right < nums.length; right++) {§loop
            sum += nums[right];§add
            while (left <= right && sum > goal) sum -= nums[left++];§left
            if (sum == goal) best = Math.max(best, right - left + 1);§best
        }
${empty ? `        // Mistake: if everything has to go, the middle is empty, and that is fine too
        return best == 0 ? -1 : nums.length - best;§ret` : `        return best < 0 ? -1 : nums.length - best;§ret`}
    }
}`;
const endsJava = `class Solution {
    public int minOperations(int[] nums, int x) {§root
        int n = nums.length, left = 0, sum = 0, best = n + 1;§start
        // First, take as many on the left as fit into x
        while (left < n && sum + nums[left] <= x) sum += nums[left++];§take
        if (sum == x) best = left;§first
        // Then take more and more on the right, and give back on the left what is too much
        for (int right = n - 1; right >= 0; right--) {§loop
            sum += nums[right];§add
            while (left > 0 && (sum > x || left > right)) sum -= nums[--left];§back
            if (sum == x) best = Math.min(best, left + n - right);§best
        }
        return best > n ? -1 : best;§ret
    }
}`;
const greedyJava = `class Solution {
    public int minOperations(int[] nums, int x) {§root
        int left = 0, right = nums.length - 1, count = 0;§start
        while (x > 0 && left <= right) {§loop
            // Mistake: the larger one is not always the one that helps in the end
            x -= nums[left] > nums[right] ? nums[left++] : nums[right--];§take
            count++;§count
        }
        return x == 0 ? count : -1;§ret
    }
}`;
const listing = kind => javaLines(kind === 'ends' ? endsJava : kind === 'greedy' ? greedyJava : middleJava(kind === 'empty'));

const sumOf = list => list.reduce((a, b) => a + b, 0);
const several = list => list.length > 3 ? `${list.length} numbers` : list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list.at(-1)}` : `${list[0]}`;
// the best way: [how many on the left, how many on the right], or null
function fewest(list, x) {
  let found = null;
  for (let left = 0; left <= list.length; left++) for (let right = 0; left + right <= list.length; right++) if (sumOf(list.slice(0, left)) + sumOf(list.slice(list.length - right)) === x && (!found || left + right < found[0] + found[1])) found = [left, right];
  return found;
}

function trace(kind, { list, x }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), total = sumOf(list), goal = total - x, found = fewest(list, x), want = found ? found[0] + found[1] : -1, middle = kind === 'middle' || kind === 'empty';
  const wide = String(total).length < 4 ? 1 : 1.3, tall = tallness(list), cell = list.map((v, col) => tape.add(v, { col }, tall(v))), cells = makeCells(tape, 1, middle ? ['sum', 'goal'] : kind === 'ends' ? ['sum', 'x'] : ['left of x'], { wide: kind === 'greedy' ? 1.8 : wide });
  const board = { sheets: [{ name: 'nums', cols: n, index: true }, { ...cells.sheet, start: 1 }] };
  let done = 0, moves = 0, best = null;               // best is how few numbers are enough
  const step = (lines, say, more) => snap(lines, say, { done, best, ...more }), ops = m => count(m, 'number');
  const end = (answer, more) => { tape.close(all); return { kind, list, x, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right: answer === want, moves, ...more }; };
  // the numbers that go are blue, or pink if that is a mistake, and the rest is white
  function finish(answer, lucky) {
    const right = answer === want, [left, late] = found || [0, 0];
    for (const key of Object.keys(vars)) delete vars[key];
    vars.ret = `${answer}`;
    cell.forEach((id, i) => { at[id].lane = i < left || i >= n - late ? KEPT : DONE; });
    cells.hide(...Object.keys(cells.ids));
    const taken = [left && ops(left) + ' on the left', late && `${left ? late : ops(late)} on the right`].filter(Boolean).join(' and '), why = found ? left + late === n && n > 1 ? `All ${n} numbers together make ${x}.` : `${taken[0].toUpperCase()}${taken.slice(1)} ${left + late > 1 ? 'make' : 'makes'} ${x}.` : `No numbers from the ends make ${x}.`;
    step(['ret'], right ? `${lucky || 'Done.'} ${why}` : `Wrong answer: ${w(BAD, answer)}. ${why}`, { bad: !right, trays: { 0: [...left ? [[KEPT, 0, left]] : [], ...late ? [[KEPT, n - late, n]] : []] }, ids: found && left + late ? cell.filter((_, i) => i < left || i >= n - late) : null });
    return end(answer);
  }

  step(['root'], `Numbers are taken from the left end or the right one. How few of them make ${w(NOW, x)}?`);

  if (kind === 'greedy') {
    const [first, last] = found || [0, 0];
    let left = 0, right = n - 1, rest = x, strayed = false;
    const paint = () => cell.forEach((id, i) => { at[id].lane = i < left || i > right ? KEPT : i === left || i === right ? NOW : IN; }), tags = () => left > right ? [] : [{ name: 'left', id: cell[left], side: 'up', lane: NOW }, { name: 'right', id: cell[right], side: 'up', lane: NOW }], trays = () => ({ 0: [...left ? [[KEPT, 0, left]] : [], ...right < n - 1 ? [[KEPT, right + 1, n]] : []] });
    const answerOf = () => { let l = 0, r = n - 1, y = x, m = 0; while (y > 0 && l <= r) { y -= list[l] > list[r] ? list[l++] : list[r--]; m++; } return y ? -1 : m; }, astray = answerOf() !== want;
    cells.set('left of x', rest, NOW);
    vars.start = `left = 0, right = ${n - 1}, count = 0`;
    paint();
    step(['start'], 'This version takes the larger of the two numbers at the ends, again and again.', { tags: tags(), trays: trays() });
    while (rest > 0 && left <= right) {
      const a = list[left], b = list[right], fromLeft = a > b, v = fromLeft ? a : b, bar = tape.open(KEPT, 1), took = cell[fromLeft ? left : right], only = left === right;
      // it goes wrong with the first number that the best way does not take
      const bad = astray && !strayed && (fromLeft ? left + 1 > first : n - right > last || !found);
      if (fromLeft) left++; else right--;
      rest -= v; done++; moves++;
      vars.start = `left = ${left}, right = ${right}, count = ${done}`; vars.loop = `x = ${rest}`;
      paint();
      cells.set('left of x', rest, rest < 0 ? BAD : NOW);
      strayed ||= bad;
      if (bad) { at[took].lane = BAD; bar.lane = BAD; }
      const what = only ? `Only ${v} is left` : a === b ? `Both ends have ${v}` : `${v} is larger than ${fromLeft ? b : a}`;
      const goes = `${what}${only ? '' : a === b ? ', and the right one goes' : ', so it goes'}`, then = rest < 0 ? `But that is ${w(BAD, `${-rest} too much`)}.` : `Then ${rest ? w(NOW, rest) : 'nothing'} is left of x.`;
      step(['take', 'count', 'loop'], bad && found ? `${what}, so this version takes ${a === b && !only ? 'the right one' : 'it'}. But the best way ${w(BAD, 'does not use it')}.` : `${goes}. ${then}`, { ids: [took, cells.ids['left of x']], tags: tags(), trays: trays(), bad });
      tape.close(bar);
    }
    return finish(rest ? -1 : done, 'Right by luck: the larger one was right.');
  }

  if (kind === 'ends') {
    let left = 0, sum = 0, right = n;
    const paint = () => cell.forEach((id, i) => { at[id].lane = i < left || i >= right ? KEPT : IN; }), trays = () => ({ 0: [...left ? [[KEPT, 0, left]] : [], ...right < n ? [[KEPT, right, n]] : []] }), tags = () => [...left < n ? [{ name: 'left', cell: [0, left], side: 'up', lane: KEPT }] : [], ...right < n ? [{ name: 'right', cell: [0, right], side: 'up', lane: NOW }] : []];
    const show = () => { paint(); cells.set('sum', sum, sum === x ? KEPT : NOW); vars.start = `left = ${left}, sum = ${sum}, best = ${best ?? n + 1}`; };
    const measure = m => { const less = sum === x && (best === null || m < best); if (less) best = m; return less; };
    cells.set('x', x, DONE);
    const bar = tape.open(sum === x ? KEPT : NOW, 1);
    while (left < n && sum + list[left] <= x) { sum += list[left++]; moves++; }
    const hit = measure(left);
    if (hit) bar.lane = KEPT;
    show();
    step(['take', ...hit ? ['first'] : []], left === n ? `On the left, ${n > 1 ? `all ${n} numbers fit` : `${list[0]} fits`} into ${x}. ${n > 1 ? 'Together they make' : 'That makes'} ${w(hit ? KEPT : NOW, sum)}.` : left ? `On the left, ${ops(left)} ${left > 1 ? 'fit' : 'fits'} into ${x}: that makes ${w(hit ? KEPT : NOW, sum)}. ${hit ? 'That is a first answer.' : `${list[left]} would be too much.`}` : `On the left, the first number is ${list[0]}. That is too much already.`, { on: 0, ids: [...cell.slice(0, left + 1), cells.ids.sum], tags: tags(), trays: trays() });
    tape.close(bar);
    for (let i = n - 1; i >= 0; i--) {
      const bar = tape.open(NOW, 1), before = left;
      right = i; done = n - i; moves++;
      sum += list[i];
      vars.loop = `right = ${i}`;
      const over = left > 0 && (sum > x || left > right), result = () => { const less = measure(left + n - right), fits = sum === x; if (fits) bar.lane = KEPT; show(); at[cell[i]].lane = NOW; return { lines: less ? ['best'] : [], sum: w(fits ? KEPT : NOW, sum), fits: fits ? `: ${ops(left + n - right)}${less ? ', the fewest so far' : ''}` : '' }; };
      if (!over) { const now = result(); step(['add', ...now.lines, 'loop'], `${w(NOW, list[i])} on the right makes ${now.sum}${now.fits || (sum > x ? ', which is too much' : '')}.`, { on: 0, ids: [cell[i], cells.ids.sum], tags: tags(), trays: trays() }); }
      else {
        show(); at[cell[i]].lane = NOW;
        step(['add', 'loop'], left > right ? `${w(NOW, list[i])} is taken from both sides now, so the left one has to go back.` : `${w(NOW, list[i])} on the right makes ${w(NOW, sum)}. That is more than ${x}.`, { on: 0, ids: [cell[i], cells.ids.sum], tags: tags(), trays: trays() });
        while (left > 0 && (sum > x || left > right)) { sum -= list[--left]; moves++; }
        const now = result(), given = list.slice(left, before);
        step(['back', ...now.lines], `${several(given)} ${given.length > 1 ? 'go' : 'goes'} back on the left, and that makes ${now.sum}${now.fits}.`, { on: 0, depth: 2, ids: [...cell.slice(left, before), cells.ids.sum], tags: tags(), trays: trays() });
      }
      tape.close(bar);
      if (sum <= x || left) continue;
      // the left side is empty and it is still too much, so nothing further on can help
      if (i) {
        const rest = tape.open(IN, 1);
        for (let k = i - 1; k >= 0; k--) { sum += list[k]; moves++; }
        done = n; right = 0;
        show();
        vars.loop = 'right = 0';
        step(['add', 'loop'], 'Nothing is left to give back, so with every further number it only gets more.', { on: 0, ids: cell.slice(0, i), tags: tags(), trays: trays() });
        tape.close(rest);
      }
      break;
    }
    done = n;
    return finish(best ?? -1);
  }

  // the middle that stays: a window with the sum that is left
  const pair = makePair(tape, 0, cell, { ...WINDOW, right: LESS }), solves = kind === 'middle';
  let sum = 0, long = solves ? -1 : 0;
  const show = () => { pair.paint(); cells.set('sum', sum, sum === goal ? KEPT : NOW); vars.start = `left = ${pair.left}, sum = ${sum}, best = ${long}`; };
  pair.to({ right: -1 });
  cells.set('goal', goal, DONE);
  show();
  vars.goal = `goal = ${total} - ${x} = ${goal}`;
  step(['goal'], goal < 0 ? `All numbers together only make ${total}, which is less than ${x}.` : goal ? `All numbers make ${total}. So those that stay in the middle have to make ${total} - ${x} = ${goal}.` : `All numbers together make just ${x}. So the middle has to be empty.`, { on: 1, ids: [cells.ids.sum, cells.ids.goal] });
  for (let i = 0; i < n; i++) {
    const bar = tape.open(NOW, 1), v = list[i], from = pair.left;
    done = i + 1; moves++;
    pair.right = i;
    sum += v;
    vars.loop = `right = ${i}`;
    // is the window just right now, and is it longer than all before it?
    const result = () => {
      const fits = sum === goal, size = i + 1 - pair.left, more = fits && size > long;
      if (fits) bar.lane = KEPT;
      if (more) { long = size; best = n - long; }
      show();
      return { lines: fits ? ['best'] : [], sum: w(fits ? KEPT : NOW, sum), fits: fits && size ? `: ${size === 1 ? 'one number' : `${size} numbers`} can stay${more ? ', the most so far' : ''}` : '' };
    };
    if (sum <= goal) { const now = result(); step(['add', ...now.lines, 'loop'], `${w(KEPT, v)} joins and makes ${now.sum}${now.fits}.`, { ids: [...cell.slice(from, i + 1), cells.ids.sum], ...pair.look() }); }
    else {
      show();
      step(['add', 'loop'], `${w(KEPT, v)} joins and makes ${w(NOW, sum)}. That is more than ${goal}.`, { ids: [...cell.slice(from, i + 1), cells.ids.sum], ...pair.look() });
      while (pair.left <= i && sum > goal) { sum -= list[pair.left++]; moves++; }
      const now = result(), gone = list.slice(from, pair.left);
      step(['left', ...now.lines], `${several(gone)} ${gone.length > 1 ? 'leave' : 'leaves'} on the left, and ${pair.left > i ? goal < 0 ? 'even nothing is too much' : 'nothing is left' : `${now.sum} is left`}${now.fits}.`, { depth: 2, ids: [...cell.slice(from, i + 1), cells.ids.sum], ...pair.look() });
    }
    tape.close(bar);
  }
  delete vars.loop;
  const answer = solves ? long < 0 ? -1 : n - long : long ? n - long : -1;
  if (!solves && answer !== want) {
    cell.forEach(id => { at[id].lane = BAD; });
    step(['ret'], `best is still 0, and this version takes that for no answer. But ${w(BAD, 'an empty middle')} is one.`, { bad: true, trays: {}, tags: [] });
  }
  return finish(answer, solves ? '' : `Right by luck: ${found ? 'something can stay' : 'there is no way at all'}.`);
}
