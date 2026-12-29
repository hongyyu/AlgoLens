/* Two Sum II - Input Array Is Sorted, with no drawing in this file. trace(kind, { list, target }) runs the real algorithm and records every step
   on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { ends: {}, half: {}, zero: {}, swap: {} };

const endsJava = kind => `class Solution {
    public int[] twoSum(int[] numbers, int target) {§root
        int left = 0, right = numbers.length - 1;§start
        while (left < right) {§loop
            int sum = numbers[left] + numbers[right];§sum
${kind === 'zero' ? `            // Mistake: this question counts places from 1, and not from 0
            if (sum == target) return new int[] { left, right };§ret` : `            // This question counts places from 1
            if (sum == target) return new int[] { left + 1, right + 1 };§ret`}
${kind === 'swap' ? `            // Mistake: this makes a small sum even smaller, and a large one larger
            if (sum < target) right--;§right
            else left++;§left` : `            if (sum < target) left++;§left
            else right--;§right`}
        }
        return new int[0];§none
    }
}`;
const halfJava = `class Solution {
    public int[] twoSum(int[] numbers, int target) {§root
        for (int i = 0; i < numbers.length; i++) {§each
            // The partner can only stand further right
            int need = target - numbers[i];§need
            int low = i + 1, high = numbers.length - 1;§range
            while (low <= high) {§loop
                int mid = low + (high - low) / 2;§mid
                if (numbers[mid] == need) return new int[] { i + 1, mid + 1 };§ret
                if (numbers[mid] < need) low = mid + 1;§low
                else high = mid - 1;§high
            }
        }
        return new int[0];§none
    }
}`;
const listing = kind => javaLines(kind === 'half' ? halfJava : endsJava(kind));

const brace = v => v < 0 ? `(${v})` : `${v}`;

function trace(kind, { list, target }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), half = kind === 'half', swapped = kind === 'swap';
  const pairs = list.flatMap((a, i) => list.flatMap((b, j) => j > i && a + b === target ? [[i, j]] : [])), fits = ([i, j]) => i < j && list[i] + list[j] === target;
  const cell = list.map((v, col) => tape.add(v, { col })), cells = makeCells(tape, 1, half ? ['need'] : ['sum', '', 'target']);
  const board = { sheets: [{ name: 'numbers', cols: n, index: true }, { ...cells.sheet, start: 1 }] };
  let looks = 0;
  const step = (lines, say, more) => snap(lines, say, { looks, ...more }), counted = ([i, j]) => `They stand at ${i} and ${j}. Counted from 1, that is ${i + 1} and ${j + 1}.`;
  function finish(two, answer, line) {
    const right = two ? fits([answer[0] - 1, answer[1] - 1]) : !pairs.length, shown = two || pairs[0];
    for (const key of Object.keys(vars)) delete vars[key];
    vars[line] = `[${answer.join(', ')}]`;
    cell.forEach((id, i) => { at[id].lane = shown?.includes(i) ? KEPT : DONE; });
    cells.hide(...Object.keys(cells.ids));
    const why = shown && `${w(KEPT, brace(list[shown[0]]))} and ${w(KEPT, brace(list[shown[1]]))} make ${target}. Counted from 1, their places are ${shown[0] + 1} and ${shown[1] + 1}.`, none = `no two numbers make ${target}`;
    const say = right ? two ? swapped ? `Right by luck: ${w(KEPT, list[two[0]])} and ${w(KEPT, list[two[1]])} at the places ${two[0] + 1} and ${two[1] + 1} make ${target}, and no pointer passed them.` : `Done. ${why}` : kind === 'zero' ? `Right by luck: ${none}, so there is no place to count.` : swapped ? `Right by luck: ${none} anyway.` : `Done. N${none.slice(1)}.`
      : two ? `Wrong answer: [${w(BAD, answer[0])}, ${w(BAD, answer[1])}]. Counted from 1, it is [${two[0] + 1}, ${two[1] + 1}].` : `Wrong answer: ${w(BAD, 'no pair')}. But ${why}`;
    step([line], say, { bad: !right, on: 0, ids: shown ? shown.map(i => cell[i]) : null });
    tape.close(all);
    return { kind, list, target, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, looks };
  }

  step(['root'], `The numbers are sorted. Which two of them make ${w(NOW, target)}?`);

  if (half) {
    const hunt = makeHunt(tape, 0, cell, { deep: true });
    for (let i = 0; i < n; i++) {
      const bar = tape.open(IN, 1), need = target - list[i], mark = () => { at[cell[i]].lane = NOW; };
      Object.assign(hunt, { low: i + 1, high: n - 1, mid: null });
      hunt.paint(); mark();
      hunt.note();
      vars.each = `i = ${i}`; vars.need = `need = ${need}`;
      cells.set('need', need, NOW);
      const tags = () => [{ name: 'i', cell: [0, i], side: 'up', lane: NOW, tier: 1 }];
      step(['need', 'range', 'each'], `${w(NOW, brace(list[i]))} needs ${target} - ${brace(list[i])} = ${w(NOW, need)}. ${i + 1 < n ? 'That can only stand further right.' : 'But nothing stands further right.'}`, { ids: [cell[i], cells.ids.need], trays: hunt.look().trays, tags: tags() });
      while (hunt.low <= hunt.high) {
        looks++;
        const { hit } = hunt.round((lines, say, more) => { mark(); step(lines, say, { ...hunt.look(), ...more, tags: [...hunt.look().tags, ...tags()] }); }, mid => ({ say: `${hunt.where()} The number there is ${w(NOW, list[mid])}.`, ids: [cell[i], cell[mid], cells.ids.need] }), mid => {
          const v = list[mid];
          if (v === need) return { lines: ['ret'], hit: mid, up: true, say: `That is just what ${brace(list[i])} needs. ${counted([i, mid])}` };
          return v < need ? { lines: ['low'], low: mid + 1, say: `${w(NOW, v)} is less than ${need}, so everything up to there is ruled out.` } : { lines: ['high'], high: mid - 1, say: `${w(NOW, v)} is more than ${need}, so everything from there on is ruled out.` };
        });
        if (hit !== undefined) { bar.lane = KEPT; tape.close(bar); return finish([i, hit], [i + 1, hit + 1], 'ret'); }
      }
      tape.close(bar);
    }
    return finish(null, [], 'none');
  }

  const pair = makePair(tape, 0, cell, CLOSING), went = (() => { let l = 0, r = n - 1; while (l < r) { const sum = list[l] + list[r]; if (sum === target) return true; if (sum < target === swapped) r--; else l++; } return false; })(), astray = swapped && !went && pairs.length > 0;
  let told = false;
  cells.set('target', target, DONE);
  while (pair.left < pair.right) {
    const { left, right } = pair, [a, b] = [list[left], list[right]], sum = a + b, hit = sum === target, small = sum < target, lane = hit ? kind === 'zero' ? BAD : KEPT : NOW, bad = hit ? kind === 'zero' : astray && !told, bar = tape.open(bad ? BAD : hit ? KEPT : small !== swapped ? KEPT : NOW, 1);
    looks++;
    vars.start = `left = ${left}, right = ${right}`; vars.sum = `sum = ${sum}`;
    pair.paint();
    pair.ids.forEach(id => { at[id].lane = lane; });
    cells.set('sum', sum, lane);
    const start = `${w(lane, brace(a))} + ${w(lane, brace(b))} = ${sum}`, big = small ? 'small' : 'large';
    step([hit ? 'ret' : small !== swapped ? 'left' : 'right', 'sum', 'loop'], hit ? `${start}, just right. ${kind === 'zero' ? `But this version returns ${left} and ${right}, ${w(BAD, 'counted from 0')}.` : counted([left, right])}`
      : !swapped ? `${start} is too ${big}, so ${small ? 'left goes on to a larger number' : 'right goes on to a smaller one'}.`
      : bad ? `${start} is too ${big}. But this version moves ${small ? 'right' : 'left'}, so it can only get ${w(BAD, small ? 'smaller' : 'larger')}.` : `${start} is too ${big}${told ? ' again' : ''}, and this version moves ${small ? 'right' : 'left'}.`, { ids: [...pair.ids, cells.ids.sum, cells.ids.target], bad, ...pair.look() });
    told ||= bad;
    tape.close(bar);
    if (hit) return finish([left, right], kind === 'zero' ? [left, right] : [left + 1, right + 1], 'ret');
    if (small !== swapped) pair.left++; else pair.right--;
  }
  return finish(null, [], 'none');
}
