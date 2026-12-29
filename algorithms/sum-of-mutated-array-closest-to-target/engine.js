/* Sum of Mutated Array Closest to Target, with no drawing in this file. trace(kind, { list, target }) runs the real algorithm and records every
   step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { search: {}, sort: {}, next: {}, even: {} };

const SUM = `
    // The sum if every number that is larger than value becomes value
    private int sum(int[] arr, int value) {
        int sum = 0;
        for (int num : arr) sum += Math.min(num, value);§sum
        return sum;
    }
}`;
const searchJava = `import java.util.*;

class Solution {
    public int findBestValue(int[] arr, int target) {§root
        int low = 0, high = Arrays.stream(arr).max().getAsInt();§range
        // The first value whose sum is at least target
        while (low < high) {§loop
            int mid = low + (high - low) / 2;§mid
            if (sum(arr, mid) < target) low = mid + 1;§low
            else high = mid;§high
        }
        // The value before it is too small, but it can be just as close, or closer
        return target - sum(arr, low - 1) <= sum(arr, low) - target ? low - 1 : low;§ret
    }
${SUM}`;
const nextJava = `import java.util.*;

class Solution {
    public int findBestValue(int[] arr, int target) {§root
        int low = 0, high = Arrays.stream(arr).max().getAsInt();§range
        // The last value whose sum is not more than target
        while (low < high) {§loop
            int mid = low + (high - low + 1) / 2;§mid
            if (sum(arr, mid) <= target) low = mid;§low
            else high = mid - 1;§high
        }
        // Mistake: the next value is too large, but it can be closer
        return low;§ret
    }
${SUM}`;
const sortJava = `import java.util.*;

class Solution {
    public int findBestValue(int[] arr, int target) {§root
        Arrays.sort(arr);§sort
        for (int i = 0; i < arr.length; i++) {§loop
            int left = arr.length - i;§left
            if (arr[i] * left >= target) {§enough
                // All that are left become equally large
                int share = target / left, rest = target % left;§share
                return rest * 2 > left ? share + 1 : share;§ret
            }
            // This one is so small that it stays as it is
            target -= arr[i];§stay
        }
        return arr[arr.length - 1];§all
    }
}`;
const evenJava = `class Solution {
    public int findBestValue(int[] arr, int target) {§root
        int n = arr.length, share = target / n, rest = target % n;§share
        // Mistake: a number that is smaller than its share leaves more for the others
        return rest * 2 > n ? share + 1 : share;§ret
    }
}`;
const listing = kind => javaLines({ search: searchJava, next: nextJava, sort: sortJava, even: evenJava }[kind]);

const sumOf = (list, value) => list.reduce((sum, num) => sum + Math.min(num, value), 0);
// the smallest value whose sum is as close to target as possible
const bestOf = (list, target) => { let best = 0; for (let v = 1, top = Math.max(...list); v <= top; v++) if (Math.abs(sumOf(list, v) - target) < Math.abs(sumOf(list, best) - target)) best = v; return best; };

function trace(kind, { list, target }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, top = Math.max(...list), high = v => .42 + 1.1 * Math.min(1, v / top), all = tape.open(IN, 0), want = bestOf(list, target);
  const cell = list.map((v, col) => tape.add(v, { col }, high(v))), search = kind === 'search' || kind === 'next', digits = String(Math.max(target, sumOf(list, top))).length, wide = digits < 4 ? 1 : 1 + (digits - 3) * .2;
  const dial = makeDial(tape, 1, search ? ['low', 'mid', 'high', '', 'sum', 'target'] : kind === 'sort' ? ['share', '', 'target left', '', 'sum', 'target'] : ['share', '', 'sum', 'target'], { wide: kind === 'sort' ? Math.max(1.3, wide) : wide });
  const board = { sheets: [{ name: 'arr', cols: n }, { ...dial.sheet, start: 1 }] };
  let sums = 0, value = null;
  const step = (lines, say, more) => snap(lines, say, { done: dial.rounds, sums, ...more });
  // every number that is larger than value is cut down to it
  const cut = v => { value = v; list.forEach((num, i) => { const less = num > v; Object.assign(at[cell[i]], { text: less ? v : num, h: high(Math.min(num, v)), lane: less ? NOW : IN }); }); return sumOf(list, v); };
  const cutOnes = v => { const k = list.filter(num => num > v).length; return k === 0 ? 'nothing is cut' : k === n ? n === 1 ? 'the number is cut' : 'all of them are cut' : `${count(k, 'number')} ${k > 1 ? 'are' : 'is'} cut`; };
  const end = more => { tape.close(all); return { kind, list, target, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, rounds: dial.rounds, ...more }; };
  function finish(answer, line, say) {
    const right = answer === want, sum = cut(answer);
    for (const key of ['range', 'loop', 'left', 'share']) delete vars[key];
    list.forEach((num, i) => { if (num >= answer) at[cell[i]].lane = right ? KEPT : BAD; });
    dial.hide(...['low', 'mid', 'high', 'share', 'target left'].filter(name => dial.ids[name] !== undefined));
    dial.set('sum', sum, right ? KEPT : BAD); dial.set('target', target, DONE);
    step([line], say, { bad: !right, on: 0, ids: [...cell, dial.ids.sum, dial.ids.target] });
    return end({ answer, right });
  }
  const off = v => Math.abs(sumOf(list, v) - target), apart = v => off(v) ? `${off(v)} away from ${target}` : `just ${target}`;
  const done = v => `Done. With ${w(KEPT, v)}, the sum is ${w(KEPT, sumOf(list, v))}, ${off(v) ? `and no value comes closer to ${target}` : 'which is the target'}.`;

  step(['root'], `Larger numbers can be cut down to one value. Which value brings the sum closest to ${target}?`);
  dial.set('target', target, DONE);

  if (kind === 'even') {
    const share = Math.floor(target / n), rest = target % n, answer = rest * 2 > n ? share + 1 : share, less = list.filter(num => num * n < target), few = less.length < 3 && new Set(less).size === less.length;
    dial.set('share', answer, NOW);
    vars.share = `share = ${share}, rest = ${rest}`;
    step(['share'], `Shared out evenly, every number would get ${target} / ${n}, which is ${rest ? 'about ' : ''}${w(NOW, answer)}.`, { on: 1, ids: [dial.ids.share, dial.ids.target] });
    dial.rounds = 1; sums = 1;
    const sum = cut(answer), right = answer === want;
    dial.set('sum', sum, right ? KEPT : BAD);
    if (!right) {
      list.forEach((num, i) => { if (num * n < target) at[cell[i]].lane = BAD; });
      step(['ret'], `But ${few ? less.join(' and ') : `${less.length} numbers`} ${less.length > 1 ? 'are' : 'is'} smaller than ${target} / ${n}. So the sum is only ${w(BAD, sum)}, and not ${target}.`, { bad: true, ids: [...cell, dial.ids.sum] });
    }
    return finish(answer, 'ret', right ? `Right by luck: ${less.length ? `the small numbers did not make a difference` : 'no number is smaller than its share'}.` : `Wrong answer: ${w(BAD, answer)}. With ${want}, the sum is ${off(want) ? `${sumOf(list, want)}, which is closer to` : 'exactly'} ${target}.`);
  }

  if (kind === 'sort') {
    const order = list.map((num, i) => i).sort((a, b) => list[a] - list[b]), sorted = order.map(i => list[i]);
    order.forEach((i, col) => { at[cell[i]].col = col; });
    dial.set('target left', target, DONE);
    step(['sort'], 'Sorted, the numbers that are so small that they stay come first.', { ids: cell });
    let left = target;
    for (let i = 0; i < n; i++) {
      const bar = tape.open(NOW, 1), num = sorted[i], more = n - i, need = num * more, ids = order.slice(i).map(j => cell[j]);
      dial.rounds++;
      order.forEach((j, p) => { at[cell[j]].lane = p < i ? DONE : p === i ? NOW : IN; });
      vars.loop = `i = ${i}`; vars.left = `left = ${more}`;
      step(['enough', 'left', 'loop'], more > 1 ? `If ${more > 2 ? `all ${more}` : 'both'} that are left were ${w(NOW, num)}, they would make ${need}. ${need < left ? 'That is less than' : 'That is enough for'} ${left}.` : `Only ${w(NOW, num)} is left. That is ${num < left ? 'less than' : 'enough for'} ${left}.`, { ids: [...ids, dial.ids['target left']] });
      if (need < left) {
        left -= num;
        dial.set('target left', left, DONE);
        at[cell[order[i]]].lane = DONE;
        step(['stay'], more > 1 ? `So ${num} stays as it is, and ${left + num} - ${num} = ${left} is left for the other${more > 2 ? ` ${more - 1}` : ''}.` : `So ${num} stays as it is too, and the sum stays ${left} below ${target}.`, { depth: 2, ids: [cell[order[i]], dial.ids['target left']] });
        tape.close(bar);
        continue;
      }
      const share = Math.floor(left / more), rest = left % more, answer = rest * 2 > more ? share + 1 : share;
      bar.lane = KEPT;
      dial.set('share', answer, KEPT);
      vars.share = `share = ${share}, rest = ${rest}`;
      cut(answer);
      list.forEach((num, j) => { at[cell[j]].lane = num > answer ? NOW : DONE; });
      step(['share', 'loop'], `${left} / ${more} is ${rest ? `${share}, with ${rest} left over. That is ${answer > share ? 'more' : 'not more'} than half of ${more}, so` : `just ${share}, so`} ${more > 1 ? 'they become' : 'it becomes'} ${w(KEPT, answer)}.`, { depth: 2, ids: [...ids, dial.ids.share] });
      tape.close(bar);
      sums = 1;
      return finish(answer, 'ret', done(answer));
    }
    sums = 1;
    return finish(sorted[n - 1], 'all', `Done. Even without any cut, the sum is only ${w(KEPT, sumOf(list, top))}. So the largest number, ${sorted[n - 1]}, is the value.`);
  }

  const next = kind === 'next', middle = () => next ? dial.low + Math.trunc((dial.high - dial.low + 1) / 2) : dial.low + Math.trunc((dial.high - dial.low) / 2);
  Object.assign(dial, { low: 0, high: top });
  dial.to({}); dial.note();
  step(['range'], `The value is between ${w(KEPT, 0)} and ${w(KEPT, top)}, the largest number.`, { on: 1, ids: [dial.ids.low, dial.ids.high] });
  while (dial.low < dial.high) {
    dial.round(step, mid => {
      const sum = cut(mid);
      sums++;
      dial.set('sum', sum, NOW);
      return { on: 0, say: `${next && (dial.high - dial.low) % 2 ? `Rounded up, the middle is ${mid}.` : dial.where('')} Then ${cutOnes(mid)}, and the sum is ${w(NOW, sum)}.`, ids: [...cell, dial.ids.sum, dial.ids.target] };
    }, mid => {
      const sum = sumOf(list, mid), up = next ? sum <= target : sum < target;
      return { lines: [up ? 'low' : 'high'], ...up ? { low: next ? mid : mid + 1 } : { high: next ? mid - 1 : mid }, up, on: 1, ids: [dial.ids.sum, dial.ids.target], say: next ? up ? `${w(NOW, sum)} is not more than ${target}, so the value is ${mid} or larger.` : `${w(NOW, sum)} is more than ${target}, so the value is smaller. high goes to ${mid - 1}.`
        : up ? `${w(NOW, sum)} is less than ${target}, so the value has to be larger. low goes to ${mid + 1}.` : `${w(NOW, sum)} is not less than ${target}, so ${mid} or a smaller value is the first with such a sum.` };
    }, { mid: middle() });
  }
  const { low } = dial, sum = sumOf(list, low);
  dial.paint?.();
  if (next) {
    const closer = low < top && off(low + 1) < off(low);
    if (!closer) { cut(low); dial.set('sum', sum, NOW); return finish(low, 'ret', `Right by luck: ${low === top ? `there is no value above ${top}` : `the next value is not closer to ${target}`}.`); }
    cut(low + 1); sums++;
    dial.set('sum', sumOf(list, low + 1), BAD); dial.set('low', low, KEPT);
    step(['ret'], `The sum of ${low} is ${sum}, ${apart(low)}. But the sum of ${low + 1} is ${w(BAD, sumOf(list, low + 1))}, ${w(BAD, `only ${off(low + 1)} away`)}.`, { bad: true, ids: [...cell, dial.ids.sum, dial.ids.target] });
    return finish(low, 'ret', `Wrong answer: ${w(BAD, low)}. With ${want}, the sum comes closer to ${target}.`);
  }
  const answer = target - sumOf(list, low - 1) <= sum - target ? low - 1 : low;
  cut(low); sums += 2;
  dial.set('sum', sum, NOW);
  step(['ret'], sum < target ? `Even without any cut, the sum is just ${w(NOW, sum)}. A smaller value would only make it worse.` : `${low} gives ${w(NOW, sum)}, ${apart(low)}, and ${low - 1} gives ${sumOf(list, low - 1)}, ${apart(low - 1)}.`, { ids: [...cell, dial.ids.sum, dial.ids.target] });
  return finish(answer, 'ret', off(low) === off(low - 1) ? `Done. Both are equally close, and then the smaller one is the answer: ${w(KEPT, answer)}.` : done(answer));
}
