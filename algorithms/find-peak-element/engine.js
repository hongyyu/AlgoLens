/* Find Peak Element, with no drawing in this file. trace(kind, { list }) runs the real algorithm and records every step on a tape from
   ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { uphill: {}, each: {}, ends: {}, down: {} };

const climbJava = down => `class Solution {
    public int findPeakElement(int[] nums) {§root
        int low = 0, high = nums.length - 1;§range
        while (low < high) {§loop
            int mid = low + (high - low) / 2;§mid
${down ? `            // Mistake: this goes on where the numbers get smaller, so it ends in a valley
            if (nums[mid] > nums[mid + 1]) low = mid + 1;§low` : `            // Where it goes up there has to be a peak, because it goes down behind both ends
            if (nums[mid] < nums[mid + 1]) low = mid + 1;§low`}
            else high = mid;§high
        }
        return low;§ret
    }
}`;
const eachJava = `class Solution {
    public int findPeakElement(int[] nums) {§root
        for (int i = 0; i < nums.length - 1; i++) {§loop
            // Until here, every number was larger than the one before
            if (nums[i] > nums[i + 1]) return i;§hit
        }
        return nums.length - 1;§ret
    }
}`;
const endsJava = `class Solution {
    public int findPeakElement(int[] nums) {§root
        int low = 0, high = nums.length - 1;§range
        while (low <= high) {§loop
            int mid = low + (high - low) / 2;§mid
            // Mistake: nothing comes before the first number, or behind the last one
            if (nums[mid] > nums[mid - 1] && nums[mid] > nums[mid + 1]) return mid;§hit
            if (nums[mid] < nums[mid + 1]) low = mid + 1;§low
            else high = mid - 1;§high
        }
        return -1;§none
    }
}`;
const listing = kind => javaLines(kind === 'each' ? eachJava : kind === 'ends' ? endsJava : climbJava(kind === 'down'));

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, tall = tallness(list), all = tape.open(IN, 0), one = kind === 'each';
  const cell = list.map((v, col) => tape.add(v, { col }, tall(v))), board = { sheets: [{ name: 'nums', cols: n, index: true }] }, hunt = makeHunt(tape, 0, cell, { range: one ? null : 'range' });
  const step = (lines, say, more) => snap(lines, say, { rounds: hunt.rounds, left: hunt.left(), ...hunt.look(), ...more });
  const beside = p => [p - 1, p + 1].filter(i => i >= 0 && i < n), isPeak = p => beside(p).every(i => list[i] < list[p]), light = (...places) => { for (const p of places) at[cell[p]].lane = NOW; };
  const end = more => { tape.close(all); return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, rounds: hunt.rounds, broken: false, ...more }; };
  function finish(p, lines, start) {
    const right = isPeak(p), around = beside(p).map(i => list[i]), v = w(right ? KEPT : BAD, list[p]);
    for (const key of ['range', 'loop']) delete vars[key];
    hunt.mid = null;
    cell.forEach((id, i) => { at[id].lane = i !== p ? DONE : right ? KEPT : BAD; });
    if (!right) for (const i of beside(p)) if (list[i] > list[p]) light(i);
    step(lines, right ? `${start} ${n === 1 ? `The only number, ${v}, is a peak.` : around.length > 1 ? `${v} at place ${p} is a peak, because ${around[0]} and ${around[1]} beside it are smaller.` : `${v} at place ${p} is a peak. ${around[0]} is smaller, and nothing comes ${p ? 'behind' : 'before'} it.`}`
      : `Wrong answer: ${v} at place ${p} is ${w(BAD, 'in a valley')}, because ${w(NOW, Math.max(...around))} beside it is larger.`, { bad: !right, left: 1, ids: [cell[p], ...beside(p).map(i => cell[i])], trays: { 0: [[right ? KEPT : BAD, p, p + 1, 0]] }, tags: [{ name: right ? 'peak' : 'no peak', id: cell[p], side: 'up', lane: right ? KEPT : BAD }] });
    return end({ answer: p, right });
  }

  hunt.paint(); hunt.note();
  step(['root'], n > 1 ? `Which number is larger than the ones beside it? Behind both ends it goes down.` : 'There is just one number.');
  if (one) {
    while (hunt.low < n - 1) {
      const { hit } = hunt.round(step, i => { light(i + 1); return { say: `Is ${w(NOW, list[i])} larger than ${w(NOW, list[i + 1])} behind it?`, ids: [cell[i], cell[i + 1]] }; }, i => {
        const hit = list[i] > list[i + 1];
        return { lines: ['hit'], hit, ...hit ? { high: i } : { low: i + 1 }, say: hit ? `Yes. ${i ? `And it is larger than the one before it, or the search would have ended there.` : 'And nothing comes before it.'}` : `No, it goes on uphill.` };
      }, { line: 'loop', mid: hunt.low, called: 'i' });
      if (hit) return finish(hunt.low, ['hit'], 'Done.');
    }
    return finish(n - 1, ['ret'], 'Done.');
  }
  if (kind === 'ends') {
    while (hunt.low <= hunt.high) {
      const { hit, bad } = hunt.round(step, mid => { light(...beside(mid)); return { say: `${hunt.where()} Is ${w(NOW, list[mid])} larger than the numbers on both sides?`, ids: [cell[mid], ...beside(mid).map(i => cell[i])] }; }, mid => {
        const v = w(NOW, list[mid]);
        if (mid === 0 || mid === n - 1) return { lines: ['hit'], bad: true, say: `There is ${w(BAD, `no place ${mid ? n : -1}`)}, so Java stops with an error.` };
        if (isPeak(mid)) return { lines: ['hit'], hit: mid, say: `Yes, ${v} is larger than both of them.` };
        return list[mid] < list[mid + 1] ? { lines: ['low'], low: mid + 1, say: `No. ${list[mid + 1]} behind it is larger, so it goes up to the right. low goes to ${mid + 1}.` } : { lines: ['high'], high: mid - 1, say: `No. ${list[mid - 1]} before it is larger, so it goes up to the left. high goes to ${mid - 1}.` };
      });
      if (hit !== undefined) return finish(hit, ['hit'], 'Right by luck:');
      if (!bad) continue;
      step(['hit'], `The error ends the program. ${w(BAD, 'The ends of the list')} need a check of their own.`, { bad: true, trays: {} });
      return end({ answer: null, right: false, broken: true });
    }
  }
  const down = kind === 'down';
  while (hunt.low < hunt.high) hunt.round(step, mid => { light(mid + 1); return { say: `${hunt.where()} The number there is ${w(NOW, list[mid])}, and ${w(NOW, list[mid + 1])} comes behind it.`, ids: [cell[mid], cell[mid + 1]] }; }, mid => {
    const up = list[mid] < list[mid + 1], right = up !== down;
    return { lines: [right ? 'low' : 'high'], ...right ? { low: mid + 1 } : { high: mid }, bad: down, say: down ? `It goes ${up ? 'up' : 'down'} to the right, and this version ${w(BAD, 'goes downhill')}. ${right ? `low goes to ${mid + 1}` : `high goes to ${mid}`}.`
      : up ? `It goes up to the right, so there has to be a peak. low goes to ${mid + 1}.` : `It goes down to the right, so there has to be a peak at place ${mid} or further left.` };
  });
  return finish(hunt.low, ['ret'], down ? 'Right by luck:' : 'Done.');
}
