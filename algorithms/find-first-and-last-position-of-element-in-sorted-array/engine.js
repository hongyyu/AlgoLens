/* Find First and Last Position of Element in Sorted Array, with no drawing in this file. trace(kind, { list, target }) runs the real algorithm
   and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { twice: {}, keep: {}, far: {}, round: {} };

const twiceJava = far => `class Solution {
    public int[] searchRange(int[] nums, int target) {§root
        int first = find(nums, target);§first
        if (first == nums.length || nums[first] != target) return new int[] { -1, -1 };§none
${far ? `        // Mistake: this finds the first larger number, which is one place too far
        return new int[] { first, find(nums, target + 1) };§ret` : `        // The last one stands right before the first larger number
        return new int[] { first, find(nums, target + 1) - 1 };§ret`}
    }

    // The first place with a number that is at least x
    private int find(int[] nums, int x) {§find
        int low = 0, high = nums.length;§range
        while (low < high) {§loop
            int mid = low + (high - low) / 2;§mid
            if (nums[mid] < x) low = mid + 1;§low
            else high = mid;§high
        }
        return low;§met
    }
}`;
const keepJava = `class Solution {
    public int[] searchRange(int[] nums, int target) {§root
        return new int[] { find(nums, target, true), find(nums, target, false) };§ret
    }

    private int find(int[] nums, int target, boolean first) {§find
        int low = 0, high = nums.length - 1, place = -1;§range
        while (low <= high) {§loop
            int mid = low + (high - low) / 2;§mid
            if (nums[mid] < target) low = mid + 1;§low
            else if (nums[mid] > target) high = mid - 1;§high
            else {
                // Remember this one, and look for more on the left, or on the right
                place = mid;§hit
                if (first) high = mid - 1;§left
                else low = mid + 1;§right
            }
        }
        return place;§met
    }
}`;
const roundJava = `class Solution {
    public int[] searchRange(int[] nums, int target) {§root
        if (nums.length == 0) return new int[] { -1, -1 };§empty
        int low = 0, high = nums.length - 1;§range
        while (low < high) {§loop
            int mid = low + (high - low) / 2;§mid
            if (nums[mid] < target) low = mid + 1;§low
            else high = mid;§high
        }
        if (nums[low] != target) return new int[] { -1, -1 };§none
        int first = low;§first
        high = nums.length - 1;§again
        while (low < high) {§loop2
            // Mistake: with two places left, mid is the first of them, so low = mid changes nothing
            int mid = low + (high - low) / 2;§mid2
            if (nums[mid] > target) high = mid - 1;§high2
            else low = mid;§low2
        }
        return new int[] { first, low };§ret
    }
}`;
const listing = kind => javaLines(kind === 'keep' ? keepJava : kind === 'round' ? roundJava : twiceJava(kind === 'far'));

function trace(kind, { list, target }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, tall = tallness([...list, target]), all = tape.open(IN, 0);
  const lower = kind === 'twice' || kind === 'far', cols = Math.max(1, n + lower), want = [list.indexOf(target), list.lastIndexOf(target)], many = want[1] > want[0];
  const cell = list.map((v, col) => tape.add(v, { col }, tall(v))), goal = tape.add(target, { sheet: 1, lane: NOW }, tall(target));
  const board = { sheets: [{ name: 'nums', cols, index: true }, { name: 'target', cols }] };
  let place = null;                                   // what the search has found so far, if it remembers that
  const hunt = makeHunt(tape, 0, cell, { more: +lower, also: () => place === null ? '' : `, place = ${place}` });
  const step = (lines, say, more) => snap(lines, say, { rounds: hunt.rounds, left: hunt.left(), ...hunt.look(), ...more }), only = many ? `the ${target}s` : target;
  const see = mid => { at[goal].col = mid; return { say: `${hunt.where()} The number there is ${w(NOW, list[mid])}.`, ids: [cell[mid], goal] }; };
  // a search is over: the target stands before what it found
  const rest = col => { at[goal].col = clamp(col, 0, cols - 1); hunt.paint(); if (col >= 0 && col < n) at[cell[col]].lane = KEPT; };
  const end = more => { tape.close(all); return { kind, list, target, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, rounds: hunt.rounds, stuck: false, ...more }; };
  function finish(answer, lines, say) {
    const [first, last] = answer, right = answer.join() === want.join(), there = want[0] >= 0;
    delete vars.find; delete vars.range;
    cell.forEach((id, i) => { at[id].lane = list[i] === target ? KEPT : i === last ? BAD : DONE; });
    Object.assign(at[goal], { col: there ? want[0] : at[goal].col, lane: there ? KEPT : NOW, text: target, h: tall(target) });
    const names = first < 0 ? [] : [['first', first, KEPT], ['last', last, right ? KEPT : BAD]].map(([name, col, lane]) => ({ name, cell: [0, col], side: 'up', lane, tier: 0 }));
    step(lines, say, { bad: !right, left: there ? want[1] - want[0] + 1 : 0, ids: first < 0 ? null : cell.slice(first, last + 1), trays: there ? { 0: [[KEPT, want[0], want[1] + 1, 0]] } : {}, tags: names });
    return end({ answer, right });
  }
  const missing = line => finish([-1, -1], [line], `${kind === 'twice' || kind === 'keep' ? 'Done. There' : 'Right by luck: there'} is no ${w(NOW, target)}, so the answer is [-1, -1].`);
  const done = ([first, last]) => many ? `Done. The ${w(KEPT, `${target}s`)} stand from place ${first} to place ${last}.` : `Done. The only ${w(KEPT, target)} stands at place ${first}.`;
  const ask = n ? `The numbers are sorted. Where is the first ${w(NOW, target)}, and where is the last one?` : 'There are no numbers at all.';

  if (lower) {
    // the first place with a number that is at least x
    const find = (x, why) => {
      Object.assign(at[goal], { text: x, h: tall(Math.min(x, Math.max(target, ...list))) });
      hunt.to({ low: 0, high: n });
      hunt.note();
      vars.find = `x = ${x}`;
      step(['range', 'find'], why);
      while (hunt.low < hunt.high) hunt.round(step, see, mid => {
        const v = w(NOW, list[mid]);
        return list[mid] < x ? { lines: ['low'], low: mid + 1, say: `${v} is smaller than ${w(NOW, x)}, so the place is further right. low goes to ${mid + 1}.` } : { lines: ['high'], high: mid, say: `${v} is not smaller than ${w(NOW, x)}, so the place is ${mid} or further left.` };
      });
      rest(hunt.low);
      return hunt.low;
    };
    step(['root'], ask);
    const first = find(target, n ? `The first search looks for the first number that is at least ${w(NOW, target)}, if there is one.` : 'low and high are both 0, so there is nothing to search.');
    vars.first = `first = ${first}`;
    if (list[first] !== target) {
      if (first < n) at[cell[first]].lane = NOW;
      step(['met', 'first'], first === n ? n ? `low and high have met at ${n}, behind the last number. So no number is that large.` : 'low is 0, and there is no place 0.' : `low and high have met at place ${first}. But the number there is ${w(NOW, list[first])}, and not ${w(NOW, target)}.`, { ids: cell.slice(first, first + 1) });
      return missing('none');
    }
    step(['met', 'first'], `low and high have met at place ${first}. That is where the first ${w(KEPT, target)} stands.`, { ids: [cell[first]] });
    const behind = find(target + 1, `The second search looks for the first number that is at least ${w(NOW, target + 1)}, to see where ${only} ${many ? 'end' : 'ends'}.`);
    step(['met'], behind === n ? `They have met at ${n}, behind the last number. So no number is larger than ${target}.` : `They have met at place ${behind}, where the first larger number stands.`, { ids: cell.slice(behind - 1, behind + 1) });
    if (kind === 'twice') return finish([first, behind - 1], ['ret'], done([first, behind - 1]));
    if (behind < n) at[cell[behind]].lane = BAD;
    step(['ret'], `This version takes place ${w(BAD, behind)} for the last one. But there is no ${behind < n ? target : 'number'} at that place.`, { bad: true, ids: cell.slice(behind - 1, behind + 1) });
    return finish([first, behind], ['ret'], `Wrong answer: [${first}, ${w(BAD, behind)}]. The last ${w(KEPT, target)} stands at place ${want[1]}.`);
  }

  if (kind === 'keep') {
    step(['root'], ask);
    const found = [true, false].map(first => {
      place = -1;
      hunt.to({ low: 0, high: n - 1 });
      hunt.note();
      vars.find = `first = ${first}`;
      at[goal].lane = NOW;
      step(['range', 'find'], n ? `The ${first ? 'first search looks for the first' : 'second search looks for the last'} ${w(NOW, target)}.` : 'high comes before low, so there is nothing to search.');
      while (hunt.low <= hunt.high) hunt.round(step, see, mid => {
        const v = list[mid];
        if (v !== target) return v < target ? { lines: ['low'], low: mid + 1, say: `${w(NOW, v)} is too small, so everything up to place ${mid} is ruled out.` } : { lines: ['high'], high: mid - 1, say: `${w(NOW, v)} is too large, so everything from place ${mid} on is ruled out.` };
        place = mid;
        return { lines: ['hit', first ? 'left' : 'right'], ...first ? { high: mid - 1 } : { low: mid + 1 }, say: `${w(NOW, v)} is one of them, so place ${mid} is remembered. But there can be another one further ${first ? 'left' : 'right'}.` };
      });
      rest(place);
      if (n) step(['met'], place < 0 ? `Nothing is left, and there was no ${w(NOW, target)}.` : `Nothing is left. The last hit was at place ${place}, so that is the ${first ? 'first' : 'last'} ${w(KEPT, target)}.`, { ids: place < 0 ? null : [cell[place]] });
      return place;
    });
    return found[0] < 0 ? missing('ret') : finish(found, ['ret'], done(found));
  }

  if (!n) { hunt.paint(); return missing('empty'); }
  hunt.paint(); hunt.note();
  step(['range', 'root'], `The first search looks for the first ${w(NOW, target)}.`);
  while (hunt.low < hunt.high) hunt.round(step, see, mid => {
    const v = w(NOW, list[mid]);
    return list[mid] < target ? { lines: ['low'], low: mid + 1, say: `${v} is smaller than ${w(NOW, target)}, so low goes to ${mid + 1}.` } : { lines: ['high'], high: mid, say: `${v} is not smaller than ${w(NOW, target)}, so high comes down to ${mid}.` };
  });
  const first = hunt.low;
  rest(first);
  delete vars.range;
  if (list[first] !== target) return missing('none');
  vars.first = `first = ${first}`;
  step(['first'], `low and high have met at place ${first}. That is where the first ${w(KEPT, target)} stands.`, { ids: [cell[first]] });
  hunt.range = 'again';
  hunt.to({ high: n - 1 });
  hunt.note();
  step(['again'], `Now for the last ${w(NOW, target)}. It is at place ${first} or further right.`);
  while (hunt.low < hunt.high) {
    const { bad } = hunt.round(step, see, mid => {
      const v = w(NOW, list[mid]);
      if (list[mid] > target) return { lines: ['high2'], high: mid - 1, say: `${v} is larger than ${w(NOW, target)}, so high comes down to ${mid - 1}.` };
      return { lines: ['low2'], low: mid, up: true, bad: mid === hunt.low, say: mid === hunt.low ? `${v} is not larger, so low goes to ${mid}. But ${w(BAD, `low is ${mid} already`)}.` : `${v} is not larger than ${w(NOW, target)}, so low goes to ${mid}.` };
    }, { line: 'mid2', loop: 'loop2' });
    if (!bad) continue;
    at[cell[hunt.low]].lane = BAD;
    step(['loop2'], `low stays at ${hunt.low} and high at ${hunt.high}, so the loop ${w(BAD, 'never ends')}.`, { bad: true, ids: cell.slice(hunt.low, hunt.high + 1) });
    return end({ answer: null, right: false, stuck: true });
  }
  delete vars.again;
  return finish([first, hunt.low], ['ret'], hunt.rounds && first < n - 1 ? 'Right by luck: there were never two places left with the first of them in the middle.' : `Right by luck: ${only} ${many ? 'end' : 'ends'} the list, so there was nothing left to search.`);
}
