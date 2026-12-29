/* Random Pick with Weight, with no drawing in this file. trace(kind, { list, picks }) makes the real object for these weights, calls pickIndex()
   so many times, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { prefix: {}, walk: {}, late: {}, even: {} };
const SEED = 97;                                      // the same spots every time, so that a step looks the same when you come back to it

const prefixJava = late => `import java.util.*;

class Solution {
    private final int[] ends;§ends
    private final Random random = new Random();

    public Solution(int[] w) {§make
        ends = new int[w.length];
        int sum = 0;
        // Laid out in a line, this is where the part of every index ends
        for (int i = 0; i < w.length; i++) ends[i] = sum += w[i];§sum
    }

    public int pickIndex() {§pick
        int spot = random.nextInt(ends[ends.length - 1]);§spot
        int low = 0, high = ends.length - 1;§range
        while (low < high) {§loop
            int mid = low + (high - low) / 2;§mid
${late ? `            // Mistake: the spots start at 0, so the spot of the same number as an end is behind it
            if (ends[mid] < spot) low = mid + 1;§low` : `            if (ends[mid] <= spot) low = mid + 1;§low`}
            else high = mid;§high
        }
        return low;§ret
    }
}`;
const walkJava = `import java.util.*;

class Solution {
    private final int[] w;§ends
    private final Random random = new Random();

    public Solution(int[] w) {§make
        this.w = w;
    }

    public int pickIndex() {§pick
        int spot = random.nextInt(Arrays.stream(w).sum()), i = 0;§spot
        // Go on from part to part until the spot is inside
        while (spot >= w[i]) spot -= w[i++];§loop
        return i;§ret
    }
}`;
const evenJava = `import java.util.*;

class Solution {
    private final int[] w;§ends
    private final Random random = new Random();

    public Solution(int[] w) {§make
        this.w = w;
    }

    public int pickIndex() {§pick
        // Mistake: every index comes up equally often, whatever its weight is
        return random.nextInt(w.length);§ret
    }
}`;
const listing = kind => javaLines(kind === 'even' ? evenJava : kind === 'walk' ? walkJava : prefixJava(kind === 'late'));

function trace(kind, { list, picks }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, search = kind === 'prefix' || kind === 'late', even = kind === 'even', random = rng(SEED), all = tape.open(IN, 0);
  const ends = list.map((_, i) => list.slice(0, i + 1).reduce((a, b) => a + b, 0)), total = ends[n - 1], LONG = 12, unit = Math.min(1.1, LONG / total), nextInt = most => Math.floor(random() * most);
  // the weights as bars that lie one behind the other. A spot is a place on this line
  const part = list.map((v, i) => tape.add(v, { sheet: 0, ...span((ends[i] - v) * unit, v * unit) }, .5, barShape(v * unit)));
  const cell = search ? ends.map((v, col) => tape.add(v, { sheet: 1, col, gone: true })) : [], ANSWERS = search ? 2 : 1;
  const board = { fence: [1, 0, 0], sheets: [{ name: 'w', cols: total * unit, print: list.map((v, i) => [(ends[i] - v / 2) * unit - .5, i]) }, ...search ? [{ name: 'ends', cols: n, index: true, start: 1 }] : [], { name: 'picked', cols: picks, start: 1 }] };
  const hunt = search ? makeHunt(tape, 1, cell, { deep: true }) : null, answer = [], wants = [];
  let spot = null, looks = 0;
  const step = (lines, say, more = {}) => snap(lines, say, { done: answer.length, looks, line: spot === null ? null : (spot + .5) * unit, ...more, tags: [...more.tags || [], ...spot === null ? [] : [{ name: `spot ${spot}`, id: 'fence', side: 'up', lane: NOW }]] });
  const calm = () => { part.forEach(id => { at[id].lane = IN; }); cell.forEach(id => { at[id].lane = IN; }); };
  // the index that was picked comes out of its part
  const pick = (i, p, lane) => { const id = tape.add(i, { ...at[part[i]], w: undefined }); answer.push(i); Object.assign(at[id], { sheet: ANSWERS, col: p, gone: false, lane }); return id; };
  const partOf = i => list[i] > 1 ? `has the spots from ${ends[i] - list[i]} to ${ends[i] - 1}` : `only has spot ${ends[i] - 1}`;

  step(['make', 'ends'], n > 1 ? `Index ${list.indexOf(Math.max(...list))} has a weight of ${Math.max(...list)}, so it should come up ${count(Math.max(...list), 'time')} out of ${total}.` : 'There is just one index to pick.');
  if (search) {
    cell.forEach(id => { at[id].gone = false; });
    step(['sum', 'make'], `Laid out in a line, the weights have ${count(total, 'spot')}, from 0 to ${total - 1}. This is where every part ends.`, { on: 1, ids: cell });
    vars.ends = `[${ends.join(', ')}]`;
  }
  for (let p = 0; p < picks; p++) {
    const bar = tape.open(NOW, 1);
    calm();
    if (even) {
      const i = nextInt(n);
      at[part[i]].lane = NOW;
      looks++;
      const id = pick(i, p, NOW);
      wants.push(i);
      step(['ret', 'pick'], `nextInt(${n}) gives ${w(NOW, i)}, and the weight of ${list[i]} plays no part in it.`, { on: ANSWERS, ids: [part[i], id] });
      at[id].lane = DONE;
      tape.close(bar);
      continue;
    }
    spot = nextInt(total);
    const want = ends.findIndex(end => end > spot);
    wants.push(want);
    vars.spot = `spot = ${spot}`;
    step(['spot', 'pick'], `nextInt(${total}) gives spot ${spot}. In which part is that?`, { ids: [part[want]] });
    let i = 0;
    if (kind === 'walk') {
      let left = spot;
      for (;;) {
        const v = list[i], inside = left < v;
        looks++;
        part.forEach((id, j) => { at[id].lane = j < i ? DONE : j > i ? IN : inside ? KEPT : NOW; });
        vars.loop = `spot = ${left}, i = ${i}`;
        step(['loop'], inside ? `${left} is less than ${w(KEPT, v)}, so the spot is in this part.` : `${left} is not less than ${w(NOW, v)}, so the spot is further on. ${left} - ${v} = ${left - v} is left.`, { depth: 2, ids: [part[i]] });
        if (inside) break;
        left -= v; i++;
      }
      delete vars.loop;
    } else {
      hunt.to({ low: 0, high: n - 1 });
      hunt.note();
      while (hunt.low < hunt.high) hunt.round((lines, say, more) => { looks = hunt.rounds; part.forEach((id, j) => { at[id].lane = at[cell[j]].lane; }); step(lines, say, { ...hunt.look(), ...more }); }, mid => ({ on: 1, say: `${hunt.where()} That part ends at ${w(NOW, ends[mid])}.`, ids: [cell[mid], part[mid]] }), mid => {
        const end = ends[mid], up = kind === 'late' ? end < spot : end <= spot, lost = up !== end <= spot;
        return up ? { lines: ['low'], low: mid + 1, say: `${w(NOW, end)} is not more than ${spot}, so the spot is further right. low goes to ${mid + 1}.`.replace('not more', kind === 'late' ? 'less' : 'not more') }
          : { lines: ['high'], high: mid, bad: lost, say: lost ? `${w(BAD, end)} is not less than ${spot}, so high goes to ${mid}. But the part ends right ${w(BAD, `before spot ${spot}`)}.` : `${w(NOW, end)} is ${kind === 'late' ? 'not less' : 'more'} than ${spot}, so the spot is in this part or further left. high goes to ${mid}.` };
      });
      i = hunt.low;
      delete vars.range;
    }
    const right = i === want, id = pick(i, p, right ? KEPT : BAD);
    part.forEach((id, j) => { at[id].lane = j === want ? KEPT : j === i ? BAD : DONE; });
    cell.forEach((id, j) => { at[id].lane = j === want ? KEPT : j === i ? BAD : DONE; });
    bar.lane = right ? KEPT : BAD;
    step(['ret'], right ? `Index ${w(KEPT, i)} ${partOf(i)}, so pickIndex returns ${w(KEPT, i)}.` : `pickIndex returns ${w(BAD, i)}. But spot ${spot} belongs to index ${want}.`, { depth: 2, on: ANSWERS, ids: [id, part[i]], bad: !right });
    tape.close(bar);
    delete vars.spot;
  }
  spot = null;
  calm();
  const wrong = answer.filter((i, p) => i !== wants[p]).length, unfair = even && list.some(v => v !== list[0]), top = list.indexOf(Math.max(...list));
  if (unfair) {
    at[part[top]].lane = BAD;
    step(['ret'], `Every index has the same chance, 1 of ${n}. But index ${top} ${w(BAD, `should have ${list[top]} of ${total}`)}.`, { bad: true, ids: [part[top]] });
  }
  const right = !wrong && !unfair;
  step([even ? 'ret' : 'pick'], unfair ? `Wrong: ${w(BAD, 'the weights')} made no difference.` : even ? `Right by luck: ${n > 1 ? 'all weights are equal, so every index should come up equally often' : 'there is just one index'}.`
    : kind === 'late' ? wrong ? `${count(wrong, 'pick')} ${wrong > 1 ? 'are' : 'is'} wrong, because ${w(BAD, 'the first spot')} of a part was given to the one before it.` : 'Right by luck: no spot was the first one of its part.'
    : `Done. ${kind === 'walk' ? 'With more weights, every call takes longer.' : 'Even with many weights, every call takes just a few rounds.'}`, { bad: !right, on: ANSWERS });
  tape.close(all);
  return { kind, list, picks, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, looks, wrong };
}
