/* First Bad Version, with no drawing in this file. trace(kind, { n, bad }) runs the real algorithm on n versions, of which bad is the first bad
   one, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { half: {}, each: {}, skip: {}, same: {} };

const halfJava = kind => `public class Solution extends VersionControl {
    public int firstBadVersion(int n) {§root
        int low = 1, high = n;§range
${kind === 'same' ? `        // Mistake: with one version left, high = mid changes nothing, so this goes on for ever
        while (low <= high) {§loop` : `        while (low < high) {§loop`}
            int mid = low + (high - low) / 2;§mid
${kind === 'skip' ? `            // Mistake: this version can be the first bad one itself
            if (isBadVersion(mid)) high = mid - 1;§high` : `            if (isBadVersion(mid)) high = mid;§high`}
            else low = mid + 1;§low
        }
        return low;§ret
    }
}`;
const eachJava = `public class Solution extends VersionControl {
    public int firstBadVersion(int n) {§root
        for (int version = 1; version < n; version++) {§loop
            if (isBadVersion(version)) return version;§hit
        }
        // All of the others were good
        return n;§ret
    }
}`;
const listing = kind => javaLines(kind === 'each' ? eachJava : halfJava(kind));

function trace(kind, { n, bad }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, GOOD_H = .45, BAD_H = 1, all = tape.open(IN, 0), one = kind === 'each';
  // nobody knows at first which ones are bad. The bad ones become tall and the good ones low as soon as that is clear
  const cell = Array.from({ length: n }, (_, i) => tape.add(i + 1, { col: i, h: .65 }, BAD_H)), asked = [];
  const board = { sheets: [{ name: 'versions', cols: n }, { name: 'asked', cols: n, start: 1 }] };
  const hunt = makeHunt(tape, 0, cell, { first: 1, range: one ? null : 'range' });
  const step = (lines, say, more) => snap(lines, say, { rounds: hunt.rounds, left: hunt.left(), ...hunt.look(), ...more });
  const known = () => cell.forEach((id, i) => { at[id].h = i + 1 < hunt.low ? GOOD_H : asked.some(v => v >= bad && v <= i + 1) ? BAD_H : asked.some(v => v < bad && v >= i + 1) ? GOOD_H : .65; });
  const see = v => {
    if (see.id !== undefined) at[see.id].lane = DONE;
    const id = tape.copy(cell[v - 1]);
    Object.assign(at[id], { sheet: 1, col: asked.push(v) - 1, gone: false, lane: NOW, h: .65 });
    see.id = id;
    return { say: one ? `Is version ${w(NOW, v)} bad?` : `${hunt.where('version')} Is version ${w(NOW, v)} bad?`, ids: [cell[v - 1], id] };
  };
  const told = v => { at[see.id].h = v >= bad ? BAD_H : GOOD_H; known(); };
  function finish(answer, lines, say, more = {}) {
    const right = answer === bad;
    hunt.mid = null;
    cell.forEach((id, i) => { Object.assign(at[id], { lane: i + 1 === bad ? KEPT : i + 1 === answer ? BAD : DONE, h: i + 1 >= bad ? BAD_H : GOOD_H }); });
    if (see.id !== undefined) at[see.id].lane = DONE;
    delete vars.range; delete vars.loop;
    step(lines, say, { bad: !right, left: 1, ids: [cell[answer - 1], cell[bad - 1]], trays: { 0: [[right ? KEPT : BAD, answer - 1, answer, 0]] }, tags: [{ name: 'first bad version', id: cell[bad - 1], side: 'up', lane: KEPT }] });
    return end({ answer, right, ...more });
  }
  const end = more => { tape.close(all); return { kind, n, bad, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, rounds: hunt.rounds, stuck: false, ...more }; };

  hunt.paint();
  step(['root'], n > 1 ? `One of these ${n} versions is the first bad one, and every version after it is bad too.` : 'There is just one version, so that is the bad one.');
  if (one) {
    while (hunt.low < n) {
      const v = hunt.low;
      const { hit } = hunt.round(step, see, () => {
        told(v);
        const hit = v >= bad;
        return { lines: ['hit'], hit, ...hit ? { high: v } : { low: v + 1 }, say: hit ? `Yes. All of the versions before it were good, so this is the first bad one.` : `No, version ${w(NOW, v)} is good. So the next one has to be tested.` };
      }, { line: 'loop', mid: v, called: 'version' });
      if (hit) return finish(v, ['hit'], `Done. Version ${w(KEPT, v)} is the first bad one, and it took ${count(hunt.rounds, 'question')} to find it.`);
    }
    return finish(n, ['ret'], `Done. All of the others are good, so the last version, ${w(KEPT, n)}, is the first bad one.`);
  }
  hunt.note();
  if (n > 1) step(['range'], 'At first, every version can be the first bad one.');
  while (kind === 'same' ? hunt.low <= hunt.high : hunt.low < hunt.high) {
    const { bad: marked } = hunt.round(step, see, mid => {
      told(mid);
      if (mid < bad) return { lines: ['low'], low: mid + 1, say: `No. So the first bad one comes later, and low goes to ${mid + 1}.` };
      if (kind === 'skip') {
        const lost = mid === bad && mid > hunt.low;
        return { lines: ['high'], high: mid - 1, bad: lost, say: lost ? `Yes, so high goes to ${mid - 1}. But version ${w(BAD, mid)} ${w(BAD, 'was the first bad one')}.` : `Yes, so high goes to ${mid - 1}, right before it.` };
      }
      const same = hunt.high === mid;
      return { lines: ['high'], high: mid, bad: same, say: same ? `Yes, so high goes to ${mid}. But ${w(BAD, `high is ${mid} already`)}.` : `Yes. So the first bad one is version ${mid} or an earlier one, and high goes to ${mid}.` };
    });
    if (kind !== 'same' || !marked) continue;
    at[cell[bad - 1]].lane = BAD;
    step(['loop'], `low and high both stay at ${w(BAD, bad)}, so the loop ${w(BAD, 'never ends')}.`, { bad: true, ids: [cell[bad - 1]] });
    return end({ answer: null, right: false, stuck: true });
  }
  const answer = hunt.low;
  return finish(answer, ['ret'], kind === 'skip' ? answer === bad ? 'Right by luck: the first bad version was never in the middle, or stood right at low.' : `Wrong answer: version ${w(BAD, answer)} is good. The first bad one is ${w(KEPT, bad)}.`
    : hunt.rounds ? `Done. low and high have met at version ${w(KEPT, answer)}, after ${count(hunt.rounds, 'question')}.` : `Done. Version ${w(KEPT, answer)} is the only one, so nothing has to be tested.`);
}
