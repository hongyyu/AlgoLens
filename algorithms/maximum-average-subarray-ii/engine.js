/* Maximum Average Subarray II, with no drawing in this file. trace(kind, { list, k }) runs the real algorithm and records every step on a tape from
   ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { search: {}, each: {}, fixed: {}, short: {} };

const searchJava = short => `import java.util.*;

class Solution {
    public double findMaxAverage(int[] nums, int k) {§root
        double low = Arrays.stream(nums).min().getAsInt(), high = Arrays.stream(nums).max().getAsInt();§range
        while (high - low > 1e-5) {§loop
            double mid = (low + high) / 2;§mid
            if (reaches(nums, k, mid)) low = mid;§low
            else high = mid;§high
        }
        return low;§ret
    }

    // Do k or more numbers in a row have an average of at least mid?
    private boolean reaches(int[] nums, int k, double mid) {
        // Then their sum is at least 0 if mid is taken off each of them
        double sum = 0, before = 0, least = 0;
        for (int i = 0; i < nums.length; i++) {§each
            sum += nums[i] - mid;§sum
${short ? `            // Mistake: what is taken off at the start can be so long that fewer than k numbers are left
            if (i >= k - 1 && sum >= least) return true;§yes
            before += nums[i] - mid;
            least = Math.min(least, before);§least` : `            // At the start, as many can be left out as leave at least k
            if (i >= k) before += nums[i - k] - mid;
            least = Math.min(least, before);§least
            if (i >= k - 1 && sum >= least) return true;§yes`}
        }
        return false;§no
    }
}`;
const eachJava = `class Solution {
    public double findMaxAverage(int[] nums, int k) {§root
        double best = -Double.MAX_VALUE;§best
        for (int i = 0; i + k <= nums.length; i++) {§first
            int sum = 0;
            for (int j = i; j < nums.length; j++) {§last
                sum += nums[j];
                if (j - i + 1 >= k) best = Math.max(best, (double) sum / (j - i + 1));§max
            }
        }
        return best;§ret
    }
}`;
const fixedJava = `class Solution {
    public double findMaxAverage(int[] nums, int k) {§root
        double best = -Double.MAX_VALUE;§best
        int sum = 0;
        for (int i = 0; i < nums.length; i++) {§last
            sum += nums[i];
            if (i >= k) sum -= nums[i - k];
            // Mistake: more than k numbers in a row can have a larger average
            if (i >= k - 1) best = Math.max(best, (double) sum / k);§max
        }
        return best;§ret
    }
}`;
const listing = kind => javaLines(kind === 'each' ? eachJava : kind === 'fixed' ? fixedJava : searchJava(kind === 'short'));

const brief = (v, digits = 5) => String(+v.toFixed(digits) + 0);           // a number with a few decimals at most, and none that are 0
const averageOf = (list, [from, to]) => list.slice(from, to).reduce((a, b) => a + b, 0) / (to - from);
const windows = (list, least) => list.flatMap((_, from) => list.slice(from).flatMap((_, i) => i + 1 >= least ? [[from, from + i + 1]] : []));
const bestOf = (list, all) => all.reduce((best, each) => averageOf(list, each) > averageOf(list, best) + 1e-12 ? each : best);

// the check of the code: the first window that is good enough, or null
function reaches(list, k, mid, short) {
  let sum = 0, before = 0, least = 0, start = 0;
  for (let i = 0; i < list.length; i++) {
    sum += list[i] - mid;
    if (short) { if (i >= k - 1 && sum >= least) return [start, i + 1]; before += list[i] - mid; if (before < least) { least = before; start = i + 1; } continue; }
    if (i >= k) before += list[i - k] - mid;
    if (before < least) { least = before; start = i - k + 1; }
    if (i >= k - 1 && sum >= least) return [start, i + 1];
  }
  return null;
}

function trace(kind, { list, k }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), search = kind === 'search' || kind === 'short', short = kind === 'short', WIDE = 1.3, tall = tallness(list), shape = { w: 1.06, long: 1.75 };
  const best = bestOf(list, windows(list, k)), want = averageOf(list, best), seat = i => i * WIDE + (WIDE - 1) / 2, tray = (lane, [from, to]) => [[lane, from * WIDE, to * WIDE]];
  const cell = list.map((v, i) => tape.add(v, { sheet: 0, col: seat(i) }, tall(v), shape)), rest = search ? list.map((_, i) => tape.add('', { sheet: 1, col: seat(i), gone: true }, .5, shape)) : [];
  const dial = makeDial(tape, search ? 2 : 1, search ? ['low', 'mid', 'high', 'average'] : ['average', '', 'best'], { wide: 2.1, show: v => brief(v), middle: (low, high) => (low + high) / 2 });
  const board = { sheets: [{ name: 'nums', cols: n * WIDE }, ...search ? [{ name: 'less mid', cols: n * WIDE, start: 1 }] : [], { ...dial.sheet, start: 1 }] };
  let looks = 0, top = null;                          // how much has been looked at, and the best average so far
  const step = (lines, say, more) => snap(lines, say, { done: looks, top: top === null ? '-' : brief(top), ...more });
  const paint = (lane, [from, to]) => cell.forEach((id, i) => { at[id].lane = i >= from && i < to ? lane : IN; });
  const words = ([from, to]) => to - from > 4 ? `${to - from} numbers from ${list[from]} to ${list[to - 1]}` : to - from > 1 ? `${list.slice(from, to - 1).join(', ')} and ${list[to - 1]}` : `${list[from]} alone`;
  const end = more => { tape.close(all); return { kind, list, k, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, rounds: looks, ...more }; };
  function finish(answer, window, say) {
    const right = Math.abs(answer - want) <= 1.1e-5;
    for (const key of ['range', 'best', 'first', 'last']) delete vars[key];
    paint(right ? KEPT : BAD, window);
    rest.forEach(id => { at[id].gone = true; });
    dial.hide(...['low', 'mid', 'high', 'best'].filter(name => dial.ids[name] !== undefined));
    dial.set('average', answer, right ? KEPT : BAD);
    top = answer;
    step(['ret'], say, { bad: !right, on: 0, ids: [...cell.slice(...window), dial.ids.average], trays: { 0: tray(right ? KEPT : BAD, window) } });
    return end({ answer, right });
  }
  const done = answer => `Done. ${words(best)[0].toUpperCase()}${words(best).slice(1)} ${best[1] - best[0] > 1 ? 'have' : 'has'} an average of ${w(KEPT, brief(answer))}, and ${n > 1 ? 'nothing is better' : 'there is nothing else'}.`;

  step(['root'], k > 1 ? `Which ${k === n ? `${k} numbers` : `${k} or more numbers`} in a row have the largest average?` : 'Which numbers in a row have the largest average? One is enough.');
  if (!search) {
    const look = kind === 'each' ? windows(list, k) : windows(list, k).filter(([from, to]) => to - from === k);
    let lead = null, bar = null, row = null;
    vars.best = 'best = -';
    for (const window of look) {
      const [from, to] = window, v = averageOf(list, window), better = lead === null || v > top;
      if (kind === 'fixed' || row !== from) { if (bar) tape.close(bar); bar = tape.open(NOW, 1); }
      const again = row === from && kind === 'each';
      row = from;
      looks++;
      if (better) { lead = window; top = v; bar.lane = KEPT; }
      vars.best = `best = ${brief(top)}`;
      if (kind === 'each') vars.first = `i = ${from}`;
      vars.last = kind === 'each' ? `j = ${to - 1}` : `i = ${to - 1}`;
      paint(better ? KEPT : NOW, window);
      dial.set('average', v, better ? KEPT : NOW); dial.set('best', top, KEPT);
      step(['max', 'last', ...kind === 'each' ? ['first'] : []], `The average of ${words(window)} is ${w(better ? KEPT : NOW, brief(v))}. ${better ? 'That is the best so far.' : `That is not more than ${w(KEPT, brief(top))}.`}`, { depth: again ? 2 : 1, ids: [...cell.slice(from, to), dial.ids.average], trays: { 0: tray(better ? KEPT : NOW, window) } });
    }
    tape.close(bar);
    if (kind === 'each') return finish(top, best, done(top));
    if (Math.abs(top - want) > 1e-9) {
      paint(BAD, best);
      dial.set('average', want, BAD);
      step(['max'], `But the ${best[1] - best[0]} numbers from ${list[best[0]]} to ${list[best[1] - 1]} have an average of ${w(BAD, brief(want))}. This version ${w(BAD, 'skips them')}.`, { bad: true, ids: [...cell.slice(...best), dial.ids.average], trays: { 0: tray(BAD, best) } });
      return finish(top, lead, `Wrong answer: ${w(BAD, brief(top))}. With more than ${k} numbers, the average can be ${brief(want)}.`);
    }
    return finish(top, lead, `Right by luck: with more than ${count(k, 'number')} in a row, the average is not larger than ${w(KEPT, brief(top))}.`);
  }

  const free = bestOf(list, windows(list, 1).filter(([, to]) => to >= k)), astray = short && averageOf(list, free) > want + 1e-9;
  Object.assign(dial, { low: Math.min(...list), high: Math.max(...list) });
  dial.to({}); dial.note();
  step(['range'], n > 1 ? `The average is between ${w(KEPT, dial.low)}, the smallest number, and ${w(KEPT, dial.high)}, the largest.` : `The average can only be ${w(KEPT, list[0])}.`, { on: search ? 2 : 1, ids: [dial.ids.low, dial.ids.high] });
  while (dial.high - dial.low > 1e-5) {
    let window = null;
    dial.round(step, mid => {
      looks++;
      window = reaches(list, k, mid, short);
      dial.hide('average');
      rest.forEach((id, i) => { Object.assign(at[id], { text: brief(list[i] - mid, 2), gone: false, lane: list[i] >= mid ? NOW : IN }); });
      cell.forEach((id, i) => { at[id].lane = list[i] >= mid ? NOW : IN; });
      return { on: 1, say: `Try ${w(NOW, brief(mid))}, the middle. With that taken off, do ${short || k === 1 ? 'numbers' : `${k} or more`} in a row still reach 0?`, ids: rest };
    }, mid => {
      if (!window) { rest.forEach(id => { at[id].lane = IN; }); cell.forEach(id => { at[id].lane = IN; }); return { lines: ['high', 'no'], high: mid, up: false, say: `No, so the best average is smaller. high goes to ${brief(mid)}.` }; }
      const v = averageOf(list, window), few = window[1] - window[0] < k, wrong = astray && few && mid > want, lane = wrong ? BAD : KEPT;
      top = Math.max(top ?? -Infinity, v);
      paint(lane, window);
      rest.forEach((id, i) => { at[id].lane = i >= window[0] && i < window[1] ? lane : IN; });
      dial.set('average', v, lane);
      return { lines: ['low', 'yes'], low: mid, up: true, bad: wrong, trays: { 0: tray(lane, window), 1: tray(lane, window) }, ids: [...rest.slice(...window), dial.ids.average], say: wrong ? `Yes, ${words(window)}, with an average of ${w(BAD, brief(v))}. But that is ${w(BAD, `fewer than ${k}`)}.` : `Yes: ${words(window)} ${window[1] - window[0] > 1 ? 'have' : 'has'} an average of ${w(KEPT, brief(v))}. low goes to ${brief(mid)}.` };
    });
  }
  const answer = dial.low;
  if (short) return Math.abs(answer - want) <= 1.1e-5 ? finish(answer, best, `Right by luck: ${k > 1 ? `nothing with fewer than ${k} numbers had a larger average` : 'if k is 1, a number may stand alone'}.`) : finish(answer, free, `Wrong answer: ${w(BAD, brief(answer))}, from just ${count(free[1] - free[0], 'number')}. With ${k} or more, it is ${brief(want)}.`);
  return finish(answer, best, `Done. low and high have almost met at ${w(KEPT, brief(answer))}, the average of ${words(best)}.`);
}
