/* Split Array Largest Sum, with no drawing in this file. trace(kind, { list, k }) runs the real algorithm and records every step on a tape from
   ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { search: {}, table: {}, cuts: {}, even: {} };

const searchJava = cuts => `import java.util.*;

class Solution {
    public int splitArray(int[] nums, int k) {§root
        int low = Arrays.stream(nums).max().getAsInt(), high = Arrays.stream(nums).sum();§range
        while (low < high) {§loop
            int mid = low + (high - low) / 2;§mid
            if (parts(nums, mid) <= k) high = mid;§high
            else low = mid + 1;§low
        }
        return low;§ret
    }

    // How many parts it takes if none of them may have a sum of more than most
    private int parts(int[] nums, int most) {
${cuts ? `        // Mistake: this counts the cuts, and there is always one part more
        int parts = 0, sum = 0;` : `        int parts = 1, sum = 0;`}
        for (int num : nums) {§each
            if (sum + num > most) {§full
                parts++;
                sum = 0;
            }
            sum += num;
        }
        return parts;
    }
}`;
const tableJava = `class Solution {
    public int splitArray(int[] nums, int k) {§root
        int n = nums.length;
        // best[j][i] is the smallest largest sum if the first i numbers make j parts
        int[][] best = new int[k + 1][n + 1];§best
        for (int i = 1; i <= n; i++) best[1][i] = best[1][i - 1] + nums[i - 1];§one
        for (int j = 2; j <= k; j++) {§parts
            for (int i = j; i <= n; i++) {§first
                best[j][i] = Integer.MAX_VALUE;
                // The last part starts behind the first m numbers
                for (int m = i - 1, sum = 0; m >= j - 1; m--) {
                    sum += nums[m];
                    best[j][i] = Math.min(best[j][i], Math.max(best[j - 1][m], sum));§try
                }
            }
        }
        return best[k][n];§ret
    }
}`;
const evenJava = `import java.util.*;

class Solution {
    public int splitArray(int[] nums, int k) {§root
        int average = Arrays.stream(nums).sum() / k, largest = 0, sum = 0, parts = 1;§range
        for (int num : nums) {§loop
            // Mistake: if every part ends before the average, too much is left for the last one
            if (parts < k && sum > 0 && sum + num > average) {§full
                parts++;
                sum = 0;
            }
            sum += num;§add
            largest = Math.max(largest, sum);
        }
        return largest;§ret
    }
}`;
const listing = kind => javaLines(kind === 'table' ? tableJava : kind === 'even' ? evenJava : searchJava(kind === 'cuts'));

// the parts that come out if a new one starts whenever the sum would be more than most
function packed(list, most) {
  const parts = [[]];
  let sum = 0;
  list.forEach((num, i) => { if (sum + num > most) { parts.push([]); sum = 0; } sum += num; parts.at(-1).push(i); });
  return parts;
}
// the smallest such sum for k parts
const smallest = (list, k) => { let most = Math.max(...list); while (packed(list, most).length > k) most++; return most; };

function trace(kind, { list, k }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), total = list.reduce((a, b) => a + b), top = Math.max(...list), sumOf = part => part.reduce((sum, i) => sum + list[i], 0);
  const want = smallest(list, k);
  const end = more => { tape.close(all); return { kind, list, k, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, ...more }; };
  const ask = `Cut the list into ${count(k, 'part')}. How small can the largest sum be?`;

  if (kind === 'table') {
    const cell = list.map((v, col) => tape.add(v, { col: col + 1 })), best = [], board = { sheets: [{ name: 'nums', cols: n + 1 }, { name: 'best', cols: n + 1, rows: k, print: Array.from({ length: k }, (_, j) => [0, count(j + 1, 'part'), j, 1.1]) }] };
    let done = 0, seen = '-';
    const step = (lines, say, more) => snap(lines, say, { done, seen, ...more }), cells = k * n - k * (k - 1) / 2, calm = () => at.forEach(place => { place.lane = place.sheet ? DONE : IN; });
    step(['root'], ask);
    const sums = list.map((_, i) => sumOf(list.slice(0, i + 1).map((_, j) => j)));
    best.push(list.map((_, i) => { const id = tape.copy(cell[i], sums[i]); Object.assign(at[id], { sheet: 1, row: 0, gone: false, lane: KEPT }); done++; return { v: sums[i], id }; }));
    step(['one', 'best'], n > 1 ? `As one part, the first numbers just add up: ${w(KEPT, sums[0])}, then ${w(KEPT, sums[1])}${n > 2 ? ', and so on' : ''}.` : `As one part, the only number makes ${w(KEPT, sums[0])}.`, { on: 1, ids: best[0].map(({ id }) => id) });
    for (let j = 2; j <= k; j++) {
      best.push([]);
      for (let i = j; i <= n; i++) {
        const bar = tape.open(NOW, 1);
        let value = Infinity, cut = 0;
        for (let m = i - 1, sum = 0; m >= j - 1; m--) { sum += list[m]; const largest = Math.max(best[j - 2][m - 1].v, sum); if (largest < value) { value = largest; cut = m; } }
        calm();
        const sum = list.slice(cut, i).reduce((a, b) => a + b), before = best[j - 2][cut - 1], id = tape.add(value, { sheet: 1, row: j - 1, col: i, lane: NOW });
        cell.slice(cut, i).forEach(id => { at[id].lane = NOW; });
        at[before.id].lane = KEPT;
        best[j - 1][i - 1] = { v: value, id };
        done++;
        seen = value;
        vars.parts = `j = ${j}`; vars.first = `i = ${i}`;
        step(['try', 'first', 'parts'], `The first ${i} in ${j} parts: the last one makes ${sum}, and ${j > 2 ? 'the others' : 'the other one'} ${w(KEPT, before.v)}${j > 2 ? ' at best' : ''}. So it is ${w(NOW, value)}.`, { ids: [...cell.slice(cut, i), before.id, id], trays: { 0: [[NOW, cut + 1, i + 1]] } });
        tape.close(bar);
      }
    }
    delete vars.parts; delete vars.first;
    calm();
    const { v: answer, id } = best[k - 1][n - 1];
    seen = answer;
    at[id].lane = KEPT;
    step(['ret'], `Done. All ${n > 1 ? `${n} numbers` : 'of it'} in ${count(k, 'part')} have a largest sum of ${w(KEPT, answer)} at best.`, { on: 1, ids: [id] });
    return end({ board, answer, right: answer === want, rounds: cells });
  }

  // the numbers as bars, part by part in rows. The pane stands where a part would be too large
  const search = kind !== 'even', LONG = 15, unit = Math.min(1.1, LONG / total), rounds = [], cuts = kind === 'cuts', allowed = cuts ? k + 1 : k;
  if (search) for (let low = top, high = total; low < high;) { const mid = low + Math.trunc((high - low) / 2), { length } = packed(list, mid); rounds.push(length); if (length <= allowed) high = mid; else low = mid + 1; }
  const rows = Math.max(1, ...rounds, search ? packed(list, smallest(list, allowed)).length : k), bar = list.map((v, i) => tape.add(v, { sheet: 0, row: 0, ...span(sumOf(list.slice(0, i).map((_, j) => j)) * unit, v * unit) }, .5, barShape(v * unit)));
  const dial = makeDial(tape, 1, search ? ['low', 'mid', 'high', '', 'parts', 'k'] : ['average', '', 'parts', 'k'], { wide: search ? 1 : 1.3 });
  const board = { fence: [.95, 0], sheets: [{ name: 'parts', cols: total * unit, rows, pitch: 1.2 }, { ...dial.sheet, start: 1 }] };
  let most = null, largest = total;
  const step = (lines, say, more) => snap(lines, say, { done: dial.rounds, seen: largest, line: most === null ? null : most * unit - .02, tags: most === null ? [] : [{ name: `at most ${most}`, id: 'fence', side: 'up', lane: NOW }], ...more });
  // every part has a row, and a number starts where the one before it ends
  const lay = (parts, lane) => { largest = Math.max(...parts.map(sumOf)); parts.forEach((part, row) => { let from = 0; for (const i of part) { Object.assign(at[bar[i]], { row, lane: lane(part, i), ...span(from * unit, list[i] * unit) }); from += list[i]; } }); };
  function finish(answer, parts, line, say) {
    const right = answer === want;
    for (const key of ['range', 'loop']) delete vars[key];
    lay(parts, part => sumOf(part) > answer || !right && sumOf(part) === answer ? BAD : right && sumOf(part) === answer ? KEPT : DONE);
    dial.hide(...['low', 'mid', 'high', 'average'].filter(name => dial.ids[name] !== undefined));
    dial.set('parts', parts.length, DONE);
    most = right ? answer : null;
    step([line], say, { bad: !right, on: 0, tags: right ? [{ name: `at most ${answer}`, id: 'fence', side: 'up', lane: KEPT }] : [] });
    return end({ board, answer, right, rounds: dial.rounds });
  }

  step(['root'], ask);
  dial.set('k', k, DONE);
  if (kind === 'even') {
    const average = Math.floor(total / k), parts = [[]];
    let sum = 0;
    dial.set('average', average, NOW); dial.set('parts', 1, NOW);
    vars.range = `average = ${average}`;
    most = average;
    step(['range'], `The sum of all numbers is ${total}. Shared out evenly, every part would get ${total} / ${k}${total % k ? ', about' : ' ='} ${w(NOW, average)}.`, { on: 1, ids: [dial.ids.average, dial.ids.k] });
    list.forEach((num, i) => {
      const pass = tape.open(NOW, 1), full = parts.length < k && sum > 0 && sum + num > average;
      dial.rounds++;
      if (full) { parts.push([]); sum = 0; }
      sum += num;
      parts.at(-1).push(i);
      const rest = list.map((_, j) => j).slice(i + 1);
      lay(parts, (part, j) => j === i ? NOW : DONE);
      largest = Math.max(...parts.map(sumOf));
      // what comes later waits in the row behind, or it would hide what is packed
      { let from = 0; for (const j of rest) { Object.assign(at[bar[j]], { row: Math.min(rows - 1, parts.length), lane: IN, ...span(from * unit, list[j] * unit) }); from += list[j]; } }
      if (parts.length === rows && rest.length) { let from = sum; for (const j of rest) { Object.assign(at[bar[j]], { row: rows - 1, lane: IN, ...span(from * unit, list[j] * unit) }); from += list[j]; } }
      dial.set('parts', parts.length, NOW);
      const over = sum > want, first = over && sum - num <= want;
      if (over) at[bar[i]].lane = BAD;
      pass.lane = over ? BAD : full ? KEPT : NOW;
      vars.loop = `num = ${num}`;
      step([full ? 'full' : 'add', 'loop'], over ? `${parts.length === k ? 'This is the last part, so' : 'A part has at least one number, so'} ${w(BAD, num)} has to go in as well. It makes ${w(BAD, sum)}, and ${want} would do.` : full ? `With ${w(NOW, num)} it would be more than ${average}, so a new part starts.` : `${w(NOW, num)} goes into part ${parts.length}, which has ${sum} now.`, { ids: [bar[i], dial.ids.parts], bad: over && largest !== want });
      tape.close(pass);
    });
    const right = largest === want, answer = largest;
    return finish(answer, parts, 'ret', right ? `Right by luck: the parts are as good as they can be. The largest sum is ${w(KEPT, answer)}.` : `Wrong answer: ${w(BAD, answer)}. With better cuts, the largest sum is only ${want}.`);
  }

  // if one part more makes no difference, counting the cuts does no harm
  const astray = cuts && smallest(list, k + 1) !== want, number = parts => cuts ? count(parts - 1, 'cut') : count(parts, 'part');
  Object.assign(dial, { low: top, high: total });
  dial.to({}); dial.note();
  step(['range'], top < total ? `It is at least ${w(KEPT, top)}, the largest number, and at most ${w(KEPT, total)}, the sum of all.` : 'With one number, there is nothing to cut.', { on: 1, ids: [dial.ids.low, dial.ids.high] });
  while (dial.low < dial.high) {
    dial.round(step, mid => {
      const parts = packed(list, mid);
      most = mid;
      lay(parts, () => NOW);
      dial.set('parts', cuts ? parts.length - 1 : parts.length, NOW);
      return { on: 0, say: `${dial.where('')} If no sum may be larger, it takes ${w(NOW, number(parts.length))}.`, ids: [...bar, dial.ids.parts, dial.ids.k] };
    }, mid => {
      const { length } = packed(list, mid), enough = length <= allowed, wrong = astray && length === k + 1;
      if (enough) { bar.forEach(id => { at[id].lane = wrong ? BAD : KEPT; }); at[dial.ids.parts].lane = wrong ? BAD : KEPT; }
      return { lines: [enough ? 'high' : 'low'], ...enough ? { high: mid } : { low: mid + 1 }, bad: wrong, say: wrong ? `${number(length)} ${k === 1 ? 'is' : 'are'} not more than ${k}, so high goes to ${mid}. But ${number(length)} ${w(BAD, `make${k === 1 ? 's' : ''} ${length} parts`)}.`
        : enough ? `${w(KEPT, number(length))} ${length - cuts === 1 ? 'is' : 'are'} not more than ${k}, so the largest sum is ${mid} or less.` : `${w(NOW, number(length))} are more than ${k}, so ${mid} is too small. low goes to ${mid + 1}.` };
    });
  }
  const answer = dial.low, parts = packed(list, answer), less = answer > top ? packed(list, answer - 1).length : 0;
  most = answer;
  return finish(answer, parts, 'ret', cuts ? answer === want ? `Right by luck: with ${count(k + 1, 'part')}, the largest sum is not smaller than ${w(KEPT, answer)} either.` : `Wrong answer: ${w(BAD, answer)}. That takes ${parts.length} parts. With ${k}, the largest sum is ${want}.`
    : n > 1 ? `Done. With ${w(KEPT, answer)}, ${count(parts.length, 'part')} ${parts.length === 1 ? 'is' : 'are'} enough. With ${answer - 1}, ${less ? `it would take ${less}` : `${top} would not fit`}.` : `Done. The only number is the largest sum: ${w(KEPT, answer)}.`);
}
