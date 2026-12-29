/* Missing Element in Sorted Array, with no drawing in this file. trace(kind, { list, k }) runs the real algorithm and records every step on a tape
   from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { search: {}, walk: {}, one: {}, late: {} };

const searchJava = kind => `class Solution {
    public int missingElement(int[] nums, int k) {§root
        int low = 0, high = nums.length;§range
        // The first number with at least k missing ones before it
        while (low < high) {§loop
            int mid = low + (high - low) / 2;§mid
${kind === 'one' ? `            // Mistake: this counts from 1, and not from the first number of the list
            int missing = nums[mid] - 1 - mid;§missing` : `            // Without gaps, nums[0] + mid would stand here
            int missing = nums[mid] - nums[0] - mid;§missing`}
${kind === 'late' ? `            // Mistake: with just k missing before it, this number comes after the answer already
            if (missing <= k) low = mid + 1;§low` : `            if (missing < k) low = mid + 1;§low`}
            else high = mid;§high
        }
        // So many numbers of the list come before the answer: low
        return ${kind === 'one' ? 'low + k' : 'nums[0] + low - 1 + k'};§ret
    }
}`;
const walkJava = `class Solution {
    public int missingElement(int[] nums, int k) {§root
        for (int i = 1; i < nums.length; i++) {§loop
            int gap = nums[i] - nums[i - 1] - 1;§gap
            if (k <= gap) return nums[i - 1] + k;§hit
            k -= gap;§less
        }
        return nums[nums.length - 1] + k;§ret
    }
}`;
const listing = kind => javaLines(kind === 'walk' ? walkJava : searchJava(kind));
const nth = k => `${k}${['th', 'st', 'nd', 'rd'][k % 10 < 4 && (k < 10 || k > 20) ? k % 10 : 0]}`;

function trace(kind, { list, k }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), first = list[0], walk = kind === 'walk', from = kind === 'one' ? 1 : first;
  // the missing numbers in order, as far as they are needed
  const holes = []; for (let v = first; holes.length < k; v++) if (!list.includes(v)) holes.push(v);
  const want = holes[k - 1], cols = Math.max(list[n - 1], want) - first + 1;
  const spot = list.map(v => tape.add(v, { sheet: 0, col: v - first })), board = { sheets: [{ name: 'numbers', cols, trays: 10, print: Array.from({ length: cols }, (_, i) => [i, first + i]) }, ...walk ? [] : [{ cols: n + 2, rows: 2, start: 0, print: [[0, 'nums', 0], [0, 'missing', 1]] }]] };
  const cell = walk ? [] : list.map((v, i) => tape.add(v, { sheet: 1, row: 0, col: i + 1 })), counts = walk ? [] : list.map((_, i) => tape.add('', { sheet: 1, row: 1, col: i + 1, gone: true, lane: DONE }));
  let done = 0, still = k, found = 0;                 // found is how many numbers are missing before the one that is looked at
  const hunt = makeHunt(tape, 1, cell, { col: 1, more: 1 });
  // runs of missing numbers up to a number, as tinted places
  const gaps = (from, to, lane) => { const runs = []; for (let v = from; v < to; v++) if (!list.includes(v)) { if (runs.at(-1)?.[2] === v - first) runs.at(-1)[2]++; else runs.push([lane, v - first, v - first + 1]); } return runs.slice(0, 10); };
  const step = (lines, say, { holes: tint = [], ...more } = {}) => { const { trays, tags } = walk ? { trays: {}, tags: [] } : hunt.look(); snap(lines, say, { done, found, tags, ...more, trays: { ...trays, 0: tint, ...more.trays } }); };
  function finish(answer, lines, say) {
    const right = answer === want, id = tape.add(want, { sheet: 0, col: want - first, lane: KEPT });
    found = k - 1;
    for (const key of ['range', 'loop', 'missing', 'gap']) delete vars[key];
    spot.forEach((id, i) => { at[id].lane = !right && list[i] === answer ? BAD : DONE; });
    cell.forEach(id => { at[id].lane = DONE; });
    hunt.mid = null;
    step(lines, say, { bad: !right, ids: [id], holes: gaps(first, want, NOW), trays: walk ? {} : { 1: [] }, tags: [{ name: `${nth(k)} missing`, id, side: 'up', lane: KEPT }] });
    tape.close(all);
    return { kind, list, k, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, rounds: done };
  }
  const others = holes.slice(0, k - 1), named = k > 5 ? `${others.slice(0, 4).join(', ')} and so on` : `${others.slice(0, -1).join(', ')}${k > 2 ? ' and ' : ''}${others.at(-1)}`;
  const so = `Done. ${w(KEPT, want)} is the ${k > 1 ? `${nth(k)} missing number. Before it, ${named} ${k > 2 ? 'are' : 'is'} missing` : 'first missing number'}.`;

  if (walk) {
    spot.forEach(id => { at[id].lane = IN; });
    step(['root'], `Which is the ${nth(k)} number that is missing after ${first}?`);
    for (let i = 1; i < n; i++) {
      const bar = tape.open(NOW, 1), a = list[i - 1], b = list[i], gap = b - a - 1, hit = still <= gap;
      done = i;
      spot.forEach((id, j) => { at[id].lane = j < i - 1 ? DONE : j > i ? IN : NOW; });
      vars.loop = `i = ${i}, k = ${still}`; vars.gap = `gap = ${gap}`;
      step(['gap', 'loop'], `Between ${w(NOW, a)} and ${w(NOW, b)}, ${gap === 0 ? 'no number is' : gap === 1 ? 'one number is' : `${gap} numbers are`} missing.`, { ids: [spot[i - 1], spot[i]], holes: gaps(a, b, NOW) });
      if (hit) { bar.lane = KEPT; step(['hit'], `That is enough for the ${still === k ? '' : 'last '}${still === 1 ? 'one' : still} we need, so the answer is ${a} + ${still}.`, { depth: 2, ids: [spot[i - 1], spot[i]], holes: gaps(a, b, NOW) }); tape.close(bar); return finish(a + still, ['hit'], so); }
      still -= gap;
      found += gap;
      vars.loop = `i = ${i}, k = ${still}`;
      step(['less'], gap ? `That is not enough. ${still} more ${still === 1 ? 'is' : 'are'} needed.` : `So ${still} ${still === 1 ? 'is' : 'are'} still needed.`, { depth: 2, ids: [spot[i - 1], spot[i]], holes: gaps(a, b, NOW) });
      tape.close(bar);
    }
    return finish(list[n - 1] + still, ['ret'], n > 1 ? so : `Done. ${w(KEPT, want)} comes ${still} after the only number.`);
  }

  const paint = () => { spot.forEach((id, i) => { at[id].lane = at[cell[i]].lane; }); };
  const missing = i => list[i] - from - i, lost = i => kind === 'one' ? missing(i) !== list[i] - first - i : kind === 'late' && missing(i) === k;
  // with a wrong count the search can still end at the right number
  const fate = () => { let low = 0, high = n; while (low < high) { const mid = low + Math.trunc((high - low) / 2); if (kind === 'late' ? missing(mid) <= k : missing(mid) < k) low = mid + 1; else high = mid; } return from + low + k - 1; }, astray = kind !== 'search' && fate() !== want;
  hunt.paint(); hunt.note(); paint();
  step(['range', 'root'], `Which is the ${nth(k)} number that is missing after ${first}?`);
  while (hunt.low < hunt.high) {
    done++;
    let tint = [];
    hunt.round((lines, say, more) => { paint(); step(lines, say, { ...more, holes: tint }); }, mid => ({ on: 1, say: `${hunt.where()} The number there is ${w(NOW, list[mid])}.`, ids: [cell[mid], counts[mid], spot[mid]] }), mid => {
      const v = list[mid], m = missing(mid), off = astray && lost(mid), ids = [cell[mid], counts[mid], spot[mid]];
      found = m;
      tint = gaps(first, v, off && kind === 'one' ? BAD : NOW);
      Object.assign(at[counts[mid]], { text: m, gone: false, lane: off && kind === 'one' ? BAD : NOW });
      vars.missing = `missing = ${m}`;
      paint();
      step(['missing'], kind === 'one' ? `Counted from 1, ${mid + 1} would stand there. So ${w(off ? BAD : NOW, m)} ${m === 1 ? 'is' : 'are'} missing${off ? `. But the list ${w(BAD, `starts with ${first}`)}` : ''}.` : `Without gaps, ${first} + ${mid} = ${first + mid} would stand there. So ${w(NOW, m)} ${m === 1 ? 'number is' : 'numbers are'} missing before it.`, { depth: 2, on: 0, ids, holes: tint, bad: off && kind === 'one' });
      const up = kind === 'late' ? m <= k : m < k;
      at[counts[mid]].lane = off && kind === 'one' ? BAD : DONE;
      return { lines: [up ? 'low' : 'high'], ...up ? { low: mid + 1 } : { high: mid }, bad: off, say: off && kind === 'late' ? `That is not more than ${k}, so low goes to ${mid + 1}. But the ${nth(k)} one ${w(BAD, `comes before ${v}`)}.`
        : up ? `That is ${kind === 'late' ? 'not more' : 'fewer'} than ${k}, so the answer comes after ${v}. low goes to ${mid + 1}.` : `That is ${kind === 'late' ? 'more' : 'not fewer'} than ${k}, so the answer comes before ${v}. high goes to ${mid}.` };
    });
    delete vars.missing;
  }
  const low = hunt.low, answer = from + low + k - 1;
  hunt.paint(); paint();
  step(['ret'], `${count(low, 'number')} of the list ${low === 1 ? 'comes' : 'come'} before the answer, so it is ${kind === 'one' ? `${low} + ${k} = ${answer}` : `${first} + ${low} - 1 + ${k} = ${answer}`}.`, { on: 0, ids: spot.slice(0, low).slice(-2) });
  if (kind === 'search') return finish(answer, ['ret'], so);
  return finish(answer, ['ret'], answer === want ? `Right by luck: ${kind === 'one' ? first === 1 ? 'the list starts with 1' : 'the wrong counts led to the right number' : `there was never a number with just ${k} missing before it`}.`
    : `Wrong answer: ${w(BAD, answer)}${list.includes(answer) ? ', which is in the list' : ''}. The ${nth(k)} missing number is ${w(KEPT, want)}.`);
}
