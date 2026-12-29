/* Single Element in a Sorted Array, with no drawing in this file. trace(kind, { list }) runs the real algorithm and records every step on a tape
   from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { pairs: {}, xor: {}, odd: {}, one: {} };

const pairsJava = kind => `class Solution {
    public int singleNonDuplicate(int[] nums) {§root
        int low = 0, high = nums.length - 1;§range
        while (low < high) {§loop
            int mid = low + (high - low) / 2;§mid
${kind === 'odd' ? `            // Mistake: at an odd place, the partner can be the number before it` : `            // Before the single number, every pair starts at an even place
            if (mid % 2 == 1) mid--;§even`}
${kind === 'one' ? `            // Mistake: with low on the second of a pair, mid-- goes back before it, and low stays where it is
            if (nums[mid] == nums[mid + 1]) low = mid + 1;§low` : `            if (nums[mid] == nums[mid + 1]) low = mid + 2;§low`}
            else high = mid;§high
        }
        return nums[low];§ret
    }
}`;
const xorJava = `class Solution {
    public int singleNonDuplicate(int[] nums) {§root
        int single = 0;§start
        // A number and its partner cancel out, so the one without a partner is left
        for (int num : nums) {§each
            single ^= num;§xor
        }
        return single;§ret
    }
}`;
const listing = kind => javaLines(kind === 'xor' ? xorJava : pairsJava(kind));

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, tall = tallness(list), all = tape.open(IN, 0), want = list.find(v => list.filter(x => x === v).length === 1), home = list.indexOf(want), xor = kind === 'xor';
  const cell = list.map((v, col) => tape.add(v, { col }, tall(v))), board = { sheets: [{ name: 'nums', cols: n, index: true }, ...xor ? [{ name: 'single', cols: 1, start: 1 }] : []] }, hunt = makeHunt(tape, 0, cell);
  const step = (lines, say, more) => snap(lines, say, { rounds: hunt.rounds, left: hunt.left(), ...hunt.look(), ...more });
  function finish(answer, p, say) {
    const right = answer === want;
    delete vars.range; delete vars.start;
    hunt.mid = null;
    cell.forEach((id, i) => { at[id].lane = i === home ? KEPT : i === p ? BAD : DONE; });
    step(['ret'], say, { bad: !right, left: 1, ids: [cell[home], ...right ? [] : [cell[p]]], trays: { 0: [[KEPT, home, home + 1, 0]] }, tags: [{ name: 'single', id: cell[home], side: 'up', lane: KEPT }].slice(xor ? 1 : 0) });
    return end({ answer, right });
  }
  const end = more => { tape.close(all); return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, rounds: hunt.rounds, stuck: false, broken: false, ...more }; };

  if (xor) {
    cell.forEach(id => { at[id].lane = IN; });
    step(['root'], n > 1 ? 'Every number is there twice, but for one of them. Which one is it?' : 'There is just one number.', { trays: {}, tags: [] });
    const id = tape.add(0, { sheet: 1, lane: KEPT });
    let single = 0;
    vars.start = 'single = 0';
    step(['start'], `single starts with ${w(KEPT, 0)}, which changes nothing.`, { on: 1, ids: [id], trays: {}, tags: [] });
    list.forEach((num, i) => {
      const bar = tape.open(NOW, 1), before = single, again = i > 0 && list[i - 1] === num;
      single ^= num;
      hunt.rounds++;
      hunt.low = i + 1;
      cell.forEach((id, j) => { at[id].lane = j < i ? DONE : j > i ? IN : NOW; });
      at[id].text = single;
      vars.each = `num = ${num}`; vars.start = `single = ${single}`;
      step(['xor', 'each'], again ? `${w(NOW, num)} comes a second time, so it cancels out: ${before} ^ ${num} is ${w(KEPT, single)}.` : `${before} ^ ${w(NOW, num)} is ${w(KEPT, single)}.`, { ids: [cell[i], id], trays: {}, tags: [] });
      tape.close(bar);
    });
    delete vars.each;
    return finish(single, home, `Done. All pairs have cancelled out, and ${w(KEPT, single)} is left.`);
  }

  // looking at odd places as well leads the wrong way, but the search can still end at the right number
  const lucky = () => { let low = 0, high = n - 1; while (low < high) { const mid = low + Math.trunc((high - low) / 2); if (list[mid] === list[mid + 1]) low = mid + 2; else high = mid; } return low === home; }, astray = kind === 'odd' && !lucky();
  let middles = 0;                                    // how often an odd place was in the middle
  hunt.paint(); hunt.note();
  step(['root'], n > 1 ? 'Every number is there twice, but for one of them. Which one is it?' : 'There is just one number.');
  while (hunt.low < hunt.high) {
    const { low, high } = hunt, half = low + Math.trunc((high - low) / 2), mid = kind === 'odd' ? half : half - half % 2;
    const { bad } = hunt.round((lines, say, more) => step(more.depth !== 2 && mid !== half ? ['even', ...lines] : lines, say, more), mid => {
      at[cell[mid + 1]].lane = NOW;
      return { say: `${mid === half ? `The middle of ${low} and ${high} is ${mid}.` : `The middle is ${half}, and the even place before it ${mid}.`} There and behind it stand ${w(NOW, list[mid])} and ${w(NOW, list[mid + 1])}.`, ids: [cell[mid], cell[mid + 1]] };
    }, mid => {
      const pair = list[mid] === list[mid + 1];
      if (mid % 2) {
        middles++;
        return pair ? { lines: ['low'], low: mid + 2, bad: astray, say: `They are a pair, so low goes to ${mid + 2}.${astray ? ` But a pair ${w(BAD, 'at an odd place')} comes after the single number.` : ''}` }
          : { lines: ['high'], high: mid, bad: astray, say: `They are no pair, so high goes to ${mid}.${astray ? ` But the partner of ${w(BAD, list[mid])} ${w(BAD, 'stands before it')}.` : ''}` };
      }
      if (!pair) return { lines: ['high'], high: mid, say: `They are no pair, so the single number is at place ${mid} or before it. high goes to ${mid}.` };
      if (kind !== 'one') return { lines: ['low'], low: mid + 2, say: `A pair that starts at an even place comes before the single number. low goes to ${mid + 2}.` };
      const stays = mid + 1 === low;
      return { lines: ['low'], low: mid + 1, up: true, bad: stays, say: stays ? `They are a pair, so low goes to ${mid + 1}. But ${w(BAD, `low is ${low} already`)}.` : `They are a pair, so low goes to ${mid + 1}, which is only the second of them.` };
    }, { mid });
    if (!bad || kind !== 'one') continue;
    at[cell[hunt.low]].lane = BAD;
    step(['loop'], `low stays at ${hunt.low} and high at ${hunt.high}, so the loop ${w(BAD, 'never ends')}.`, { bad: true, ids: cell.slice(hunt.low, hunt.high + 1) });
    return end({ answer: null, right: false, stuck: true });
  }
  const p = hunt.low, answer = list[p];
  if (p === n) {
    step(['ret'], `low has gone to ${n}, where ${w(BAD, 'there is no number')}. So Java stops with an error.`, { bad: true });
    return end({ answer: null, right: false, broken: true });
  }
  if (kind === 'pairs') return finish(answer, p, `Done. ${n > 1 ? `low and high have met at place ${p}, so` : 'So'} ${w(KEPT, answer)} is the single number.`);
  return finish(answer, p, answer !== want ? `Wrong answer: ${w(BAD, answer)}, which is there twice. The single number is ${w(KEPT, want)}.` : kind === 'odd' ? `Right by luck: ${middles ? 'the search came back to the single number' : 'the middle was never an odd place'}.` : 'Right by luck: no pair was ever in the middle, so low never moved.');
}
