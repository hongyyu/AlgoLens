/* Find in Mountain Array, with no drawing in this file. trace(kind, { list, target }) runs the real algorithm and records every step on a tape
   from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { three: {}, seen: {}, right: {}, plain: {} };

function threeJava(kind) {
  const seen = kind === 'seen', get = i => seen ? `get(mountainArr, ${i})` : `mountainArr.get(${i})`;
  return `${seen ? `import java.util.*;

` : ''}class Solution {
${seen ? `    private final Map<Integer, Integer> seen = new HashMap<>();§seen

` : ''}    public int findInMountainArray(int target, MountainArray mountainArr) {§root
        int n = mountainArr.length(), low = 0, high = n - 1;§range
        // Go uphill until only the peak is left
        while (low < high) {§loop
            int mid = low + (high - low) / 2;§mid
            if (${get('mid')} < ${get('mid + 1')}) low = mid + 1;§low
            else high = mid;§high
        }
        int peak = low;§peak
${kind === 'right' ? `        // Mistake: the target can be on both sides, and then the smaller place is the answer
        int place = find(target, mountainArr, peak + 1, n - 1, false);§right
        return place >= 0 ? place : find(target, mountainArr, 0, peak, true);§left` : `        int place = find(target, mountainArr, 0, peak, true);§left
        // Only if it is not on the left side, the right one matters
        return place >= 0 ? place : find(target, mountainArr, peak + 1, n - 1, false);§right`}
    }

    private int find(int target, MountainArray mountainArr, int low, int high, boolean up) {§find
        while (low <= high) {§loop2
            int mid = low + (high - low) / 2, v = ${get('mid')};§mid2
            if (v == target) return mid;§hit
            if (v < target == up) low = mid + 1;§low2
            else high = mid - 1;§high2
        }
        return -1;§none
    }${seen ? `

    // LeetCode counts the calls of get(), so no place is read twice
    private int get(MountainArray mountainArr, int i) {
        return seen.computeIfAbsent(i, mountainArr::get);§get
    }` : ''}
}`;
}
const plainJava = `class Solution {
    public int findInMountainArray(int target, MountainArray mountainArr) {§root
        int low = 0, high = mountainArr.length() - 1;§find
        while (low <= high) {§loop2
            int mid = low + (high - low) / 2, v = mountainArr.get(mid);§mid2
            if (v == target) return mid;§hit
            // Mistake: behind the peak, the smaller numbers are further right
            if (v < target) low = mid + 1;§low2
            else high = mid - 1;§high2
        }
        return -1;§none
    }
}`;
const listing = kind => javaLines(kind === 'plain' ? plainJava : threeJava(kind));

function trace(kind, { list, target }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, tall = tallness([...list, target]), all = tape.open(IN, 0), want = list.indexOf(target), keeps = kind === 'seen', plain = kind === 'plain';
  const cell = list.map((v, col) => tape.add(v, { col }, tall(v))), goal = tape.add(target, { sheet: keeps ? 2 : 1, lane: NOW }, tall(target)), copies = new Map;
  const board = { sheets: [{ name: 'mountain', cols: n, index: true }, ...keeps ? [{ name: 'seen', cols: n }] : [], { name: 'target', cols: n }] }, hunt = makeHunt(tape, 0, cell, { range: plain ? 'find' : 'range' });
  let calls = 0;
  const step = (lines, say, more) => snap(lines, say, { rounds: hunt.rounds, calls, left: hunt.left(), ...hunt.look(), ...more });
  // reads some places. Those that were read before cost no call
  function read(...places) {
    const fresh = keeps ? places.filter(i => !copies.has(i)) : places;
    calls += fresh.length;
    if (keeps) for (const i of fresh) { const id = tape.copy(cell[i]); copies.set(i, id); Object.assign(at[id], { sheet: 1, gone: false }); }
    copies.forEach((id, i) => { at[id].lane = places.includes(i) ? NOW : DONE; });
    return { ids: [...places.map(i => cell[i]), ...places.flatMap(i => copies.get(i) ?? [])], cost: !keeps ? '' : fresh.length === places.length ? '' : fresh.length ? ` Place ${places.find(i => !fresh.includes(i))} was read before.` : places.length > 1 ? ' Both were read before.' : ' It was read before.' };
  }
  function finish(answer, lines, say) {
    const right = answer === want;
    for (const key of ['range', 'find', 'peak']) delete vars[key];
    hunt.mid = null;
    cell.forEach((id, i) => { at[id].lane = i === want ? KEPT : i === answer ? BAD : DONE; });
    copies.forEach(id => { at[id].lane = DONE; });
    Object.assign(at[goal], want < 0 ? { lane: NOW } : { col: want, lane: KEPT });
    const ids = [...new Set([want, answer])].filter(i => i >= 0).map(i => cell[i]);
    step(lines, say, { bad: !right, left: want < 0 ? 0 : 1, ids: ids.length ? ids : null, trays: want < 0 ? {} : { 0: [[KEPT, want, want + 1, 0]] }, tags: [] });
    tape.close(all);
    return { kind, list, target, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, rounds: hunt.rounds, reads: calls };
  }
  const cost = () => `${count(calls, 'call')} of get()`, seen = `${w(NOW, target)}`;
  /* a binary search between two places, where the numbers go up or down. In a mistake, the first target can get lost, or a later one is found */
  function find(low, high, up) {
    hunt.to({ low, high });
    vars.find = `low = ${low}, high = ${high}${plain ? '' : `, up = ${up}`}`;
    hunt.note = () => { vars.find = `low = ${hunt.low}, high = ${hunt.high}${plain ? '' : `, up = ${up}`}`; };
    while (hunt.low <= hunt.high) {
      const { hit } = hunt.round(step, mid => {
        const { ids, cost } = read(mid);
        at[goal].col = mid;
        return { say: `${hunt.where()} The number there is ${w(NOW, list[mid])}.${cost}`, ids: [...ids, goal] };
      }, mid => {
        const v = list[mid];
        if (v === target) {
          const late = kind === 'right' || plain ? mid !== want : false;
          return { lines: ['hit'], hit: mid, bad: late, say: late ? `This is ${target}, so the search ends here. But the first ${target} ${w(BAD, `stands at place ${want}`)}.` : `This is ${w(NOW, target)}, so place ${mid} is the answer.` };
        }
        const right = v < target === up, to = right ? `low goes to ${mid + 1}` : `high goes to ${mid - 1}`, lost = plain && want >= 0 && want >= hunt.low && want <= hunt.high && (right ? want < mid : want > mid);
        return { lines: [right ? 'low2' : 'high2'], ...right ? { low: mid + 1 } : { high: mid - 1 }, bad: lost, say: `${w(lost ? BAD : NOW, v)} is ${v < target ? 'smaller' : 'larger'} than ${seen}${lost ? `, so ${to}. But the first ${target} ${w(BAD, `stands at place ${want}`)}.` : plain ? `, so ${to}.` : `. Here, ${v < target ? 'larger' : 'smaller'} numbers are further ${right ? 'right' : 'left'}, so ${to}.`}` };
      }, { line: 'mid2', loop: 'loop2' });
      if (hit !== undefined) return hit;
    }
    return -1;
  }

  if (plain) {
    step(['root'], `This version looks for ${seen} as if the numbers went up all the way.`);
    const place = find(0, n - 1, true);
    return place === want ? finish(place, [place < 0 ? 'none' : 'hit'], `Right by luck: ${place < 0 ? `there is no ${seen} in this mountain` : `the search never had to go down behind the peak`}.`)
      : finish(place, [place < 0 ? 'none' : 'hit'], place < 0 ? `Wrong answer: -1. But the first ${w(KEPT, target)} stands at place ${want}.` : `Wrong answer: ${w(BAD, place)}. The first ${w(KEPT, target)} stands at place ${want}.`);
  }

  hunt.paint(); hunt.note();
  step(['range', 'root'], `The numbers go up to a peak, and then down. Where is the first ${seen}?`);
  while (hunt.low < hunt.high) hunt.round(step, mid => {
    const { ids, cost } = read(mid, mid + 1);
    at[cell[mid + 1]].lane = NOW;
    return { say: `${hunt.where()} There and behind it stand ${w(NOW, list[mid])} and ${w(NOW, list[mid + 1])}.${cost}`, ids };
  }, mid => list[mid] < list[mid + 1] ? { lines: ['low'], low: mid + 1, say: `It goes up there, so the peak comes later. low goes to ${mid + 1}.` } : { lines: ['high'], high: mid, say: `It goes down there, so the peak is place ${mid} or comes before it. high goes to ${mid}.` });
  const peak = hunt.low;
  copies.forEach(id => { at[id].lane = DONE; });
  vars.peak = `peak = ${peak}`;
  step(['peak'], `low and high have met at place ${peak}. ${w(KEPT, list[peak])} is the peak.`, { ids: [cell[peak]] });
  delete vars.range;
  hunt.note = () => {};
  const first = kind === 'right' ? 'right' : 'left', side = name => {
    const left = name === 'left';
    hunt.to({ low: left ? 0 : peak + 1, high: left ? peak : n - 1 });
    copies.forEach(id => { at[id].lane = DONE; });
    step([name], left ? `${name === first ? 'First' : 'Now'} the left side, with the peak. There the numbers go up.` : `${name === first ? 'First' : `There is no ${target} on the left side. Now`} the right side${name === first ? ' of the peak' : ''}. There the numbers go down.`);
    return left ? find(0, peak, true) : find(peak + 1, n - 1, false);
  };
  let place = side(first), last = first;
  if (place < 0) { last = first === 'left' ? 'right' : 'left'; place = side(last); }
  if (kind === 'right') return place === want ? finish(place, [place < 0 ? 'none' : 'hit'], `Right by luck: ${place < 0 ? `there is no ${seen} at all` : `${target} is on one side only`}.`) : finish(place, ['hit'], `Wrong answer: ${w(BAD, place)}. The left side has ${target} too, and place ${want} comes first.`);
  return finish(place, [place < 0 ? 'none' : 'hit'], place < 0 ? `Done. Both sides have no ${seen}, so the answer is -1. That took ${cost()}.` : `Done. The first ${w(KEPT, target)} stands at place ${place}. That took ${cost()}.`);
}
