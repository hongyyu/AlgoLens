/* Search in Rotated Sorted Array, with no drawing in this file. trace(kind, { list, target }) runs the real algorithm and records every step on
   a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { once: {}, start: {}, plain: {}, less: {} };

const onceJava = less => `class Solution {
    public int search(int[] nums, int target) {§root
        int low = 0, high = nums.length - 1;§range
        while (low <= high) {§loop
            int mid = low + (high - low) / 2;§mid
            if (nums[mid] == target) return mid;§hit
${less ? `            // Mistake: with two numbers left, low and mid are the same place, and nums[low] < nums[mid] is false
            if (nums[low] < nums[mid]) {§left` : `            // One of the two halves is always sorted
            if (nums[low] <= nums[mid]) {§left`}
                if (nums[low] <= target && target < nums[mid]) high = mid - 1;§leftIn
                else low = mid + 1;§leftOut
            } else {
                if (nums[mid] < target && target <= nums[high]) low = mid + 1;§rightIn
                else high = mid - 1;§rightOut
            }
        }
        return -1;§none
    }
}`;
const startJava = `class Solution {
    public int search(int[] nums, int target) {§root
        int n = nums.length, low = 0, high = n - 1;§range
        // Find the smallest number, where the list really starts
        while (low < high) {§loop
            int mid = low + (high - low) / 2;§mid
            if (nums[mid] > nums[high]) low = mid + 1;§low
            else high = mid;§high
        }
        int start = low;§start
        low = 0;
        high = n - 1;§again
        while (low <= high) {§loop2
            int mid = low + (high - low) / 2, place = (start + mid) % n;§mid2
            if (nums[place] == target) return place;§hit
            if (nums[place] < target) low = mid + 1;§low2
            else high = mid - 1;§high2
        }
        return -1;§none
    }
}`;
const plainJava = `class Solution {
    public int search(int[] nums, int target) {§root
        int low = 0, high = nums.length - 1;§range
        while (low <= high) {§loop
            int mid = low + (high - low) / 2;§mid
            if (nums[mid] == target) return mid;§hit
            // Mistake: in a rotated list, the smaller numbers can be further right
            if (nums[mid] < target) low = mid + 1;§low
            else high = mid - 1;§high
        }
        return -1;§none
    }
}`;
const listing = kind => javaLines(kind === 'start' ? startJava : kind === 'plain' ? plainJava : onceJava(kind === 'less'));

function trace(kind, { list, target }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, tall = tallness([...list, target]), all = tape.open(IN, 0), want = list.indexOf(target), two = kind === 'start';
  const cell = list.map((v, col) => tape.add(v, { col }, tall(v))), goal = tape.add(target, { sheet: two ? 2 : 1, lane: NOW }, tall(target));
  const board = { sheets: [{ name: 'nums', cols: n, index: true }, ...two ? [{ name: 'in order', cols: n, index: true }] : [], { name: 'target', cols: n }] };
  let hunt = makeHunt(tape, 0, cell);
  const step = (lines, say, more) => snap(lines, say, { rounds: hunt.rounds, left: hunt.left(), ...hunt.look(), ...more });
  function finish(answer, lines, say) {
    const right = answer === want;
    for (const key of ['range', 'again']) delete vars[key];
    hunt.mid = null;
    cell.forEach((id, i) => { at[id].lane = i === want ? KEPT : DONE; });
    if (two) at.forEach((place, id) => { if (place.sheet === 1) place.lane = tape.blocks[id].marks[0] === target ? KEPT : DONE; });
    Object.assign(at[goal], want < 0 ? { lane: NOW } : { col: two ? at[goal].col : want, lane: KEPT });
    step(lines, say, { bad: !right, left: want < 0 ? 0 : 1, ids: want < 0 ? null : [cell[want], goal], trays: want < 0 ? {} : { 0: [[KEPT, want, want + 1, 0]] }, tags: [] });
    tape.close(all);
    return { kind, list, target, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, rounds: hunt.rounds };
  }
  const see = mid => { at[goal].col = mid; return { say: `${hunt.where()} The number there is ${w(NOW, list[mid])}.`, ids: [cell[mid], goal] }; };
  const lucky = kind === 'plain' ? 'the numbers that were compared happened to lead the right way' : 'the turn was never between the last two numbers';
  const found = () => finish(want, ['hit'], `${kind === 'once' || two ? 'Done' : 'Right by luck'}${kind === 'once' || two ? `. ${w(KEPT, target)} stands at place ${want}, and it took ${count(hunt.rounds, 'round')} to find it.` : `: ${lucky}.`}`);
  const gone = () => finish(-1, ['none'], want >= 0 ? `Wrong answer: -1. But ${w(KEPT, target)} stands at place ${want}.` : kind === 'once' || two ? `Done. Nothing is left, so ${w(NOW, target)} is not there, and the answer is -1.` : `Right by luck: ${w(NOW, target)} is not there anyway.`);

  hunt.paint();
  if (two) {
    hunt.note();
    step(['range', 'root'], n > 1 ? 'The list was sorted before it was rotated. The smallest number shows where it really starts.' : 'There is just one number.');
    while (hunt.low < hunt.high) hunt.round(step, mid => {
      at[cell[hunt.high]].lane = NOW;
      return { say: `${hunt.where()} The number there is ${w(NOW, list[mid])}, and at high it is ${w(NOW, list[hunt.high])}.`, ids: [cell[mid], cell[hunt.high]] };
    }, mid => list[mid] > list[hunt.high] ? { lines: ['low'], low: mid + 1, say: `${w(NOW, list[mid])} is larger than ${list[hunt.high]}, so the turn comes after it. low goes to ${mid + 1}.` }
      : { lines: ['high'], high: mid, say: `${w(NOW, list[mid])} is smaller than ${list[hunt.high]}, so from there on it only goes up. The start is ${mid} or further left.` });
    const start = hunt.low, order = list.map((_, i) => (start + i) % n);
    vars.start = `start = ${start}`;
    step(['start'], `low and high have met at place ${start}, where the smallest number stands: ${w(KEPT, list[start])}.`, { ids: [cell[start]] });
    cell.forEach(id => { at[id].lane = DONE; });
    const copies = order.map((from, col) => { const id = tape.copy(cell[from]); Object.assign(at[id], { sheet: 1, col, gone: false }); return id; }), { rounds } = hunt;
    delete vars.range;
    hunt = makeHunt(tape, 1, copies, { range: 'again' });
    hunt.rounds = rounds;
    hunt.paint(); hunt.note();
    step(['again'], `Counted from place ${start}, the numbers are in order. So a normal binary search can look for ${w(NOW, target)}.`, { on: 1 });
    while (hunt.low <= hunt.high) {
      const { hit } = hunt.round(step, mid => {
        cell.forEach((id, i) => { at[id].lane = i === order[mid] ? NOW : DONE; });
        at[goal].col = mid;
        return { on: 1, say: `${hunt.where()} In nums, that is place ${order[mid]}, where ${w(NOW, list[order[mid]])} stands.`, ids: [cell[order[mid]], copies[mid], goal] };
      }, mid => {
        const v = list[order[mid]];
        return v === target ? { lines: ['hit'], hit: true, say: `${w(NOW, v)} is the target, so place ${order[mid]} is the answer.` } : v < target ? { lines: ['low2'], low: mid + 1, say: `${w(NOW, v)} is smaller than ${w(NOW, target)}, so low goes to ${mid + 1}.` } : { lines: ['high2'], high: mid - 1, say: `${w(NOW, v)} is larger than ${w(NOW, target)}, so high goes to ${mid - 1}.` };
      }, { line: 'mid2', loop: 'loop2' });
      if (hit) return found();
    }
    return gone();
  }

  step(['root'], kind === 'plain' ? `This version looks for ${w(NOW, target)} as if the list were sorted from its first number to its last.` : n > 1 ? `The list was sorted before it was rotated. Where is ${w(NOW, target)} now?` : 'There is just one number.');
  hunt.note();
  while (hunt.low <= hunt.high) {
    const { hit } = hunt.round(step, see, mid => {
      const v = list[mid], { low, high } = hunt, a = list[low], z = list[high];
      if (v === target) return { lines: ['hit'], hit: true, say: `${w(NOW, v)} is the target, so place ${mid} is the answer.` };
      const go = (line, right, why) => {              // the search goes on to one side, and a mistake leaves the target on the other
        const lost = want >= 0 && low <= want && want <= high && (right ? want < mid : want > mid);
        return { lines: line, ...right ? { low: mid + 1 } : { high: mid - 1 }, bad: lost, say: lost ? `${why}, so ${right ? `low goes to ${mid + 1}` : `high goes to ${mid - 1}`}. But ${target} ${w(BAD, `stands at place ${want}`)}.` : `${why}, so it can only be on the ${right ? 'right' : 'left'}. ${right ? `low goes to ${mid + 1}` : `high goes to ${mid - 1}`}.` };
      };
      if (kind === 'plain') { const right = v < target, lost = want >= 0 && low <= want && want <= high && (right ? want < mid : want > mid); return go([right ? 'low' : 'high'], right, `${w(lost ? BAD : NOW, v)} is ${right ? 'smaller' : 'larger'} than ${w(NOW, target)}`); }
      const left = kind === 'less' ? a < v : a <= v, ids = [cell[mid], goal], side = p => p >= low && p <= high && (left ? p <= mid : p >= mid);
      cell.forEach((id, p) => { if (p >= low && p <= high && p !== mid && !side(p)) at[id].lane = IN; });
      step(['left'], left ? low === mid ? `Nothing is before ${w(NOW, v)}, and one number is always sorted.` : `From ${a} up to ${w(NOW, v)}, the left half is sorted.`
        : low === mid ? low === high ? `${v} is not smaller than itself, so this version takes the right half, which is empty.` : `${v} is not smaller than itself, so this version takes the right half for the sorted one.` : `${a} is larger than ${w(NOW, v)}, so the turn is on the left. The right half is sorted.`, { depth: 2, ids });
      const inside = left ? a <= target && target < v : v < target && target <= z, [from, to] = left ? [a, v] : [v, z];
      return go([left ? inside ? 'leftIn' : 'leftOut' : inside ? 'rightIn' : 'rightOut', 'left'], left ? !inside : inside, `${w(NOW, target)} is ${inside ? '' : 'not '}between ${from} and ${to}`);
    });
    if (hit) return found();
  }
  return gone();
}
