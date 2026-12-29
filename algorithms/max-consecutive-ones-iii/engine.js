/* Max Consecutive Ones III, with no drawing in this file. trace(kind, { list, k }) runs the real algorithm and records every step on a tape
   from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { window: {}, queue: {}, equal: {}, first: {} };

const windowJava = equal => `class Solution {
    public int longestOnes(int[] nums, int k) {§root
        int left = 0, zeros = 0, best = 0;§start
        for (int right = 0; right < nums.length; right++) {§loop
            if (nums[right] == 0) zeros++;§add
${equal ? `            // Mistake: k zeros are fine, so only one more is too many
            while (zeros >= k) {§while` : `            // More than k zeros cannot be flipped
            while (zeros > k) {§while`}
                if (nums[left] == 0) zeros--;§less
                left++;§left
            }
            best = Math.max(best, right - left + 1);§best
        }
        return best;§ret
    }
}`;
const queueJava = `import java.util.*;

class Solution {
    public int longestOnes(int[] nums, int k) {§root
        // The places of the zeros in the window
        Queue<Integer> zeros = new ArrayDeque<>();§zeros
        int left = 0, best = 0;§start
        for (int right = 0; right < nums.length; right++) {§loop
            if (nums[right] == 0) zeros.add(right);§add
            // With one too many, the window starts right behind the first
            if (zeros.size() > k) left = zeros.remove() + 1;§left
            best = Math.max(best, right - left + 1);§best
        }
        return best;§ret
    }
}`;
const firstJava = `class Solution {
    public int longestOnes(int[] nums, int k) {§root
        // Mistake: the first zeros are not always the best ones to flip
        for (int i = 0; i < nums.length && k > 0; i++) {§flip
            if (nums[i] == 0) { nums[i] = 1; k--; }§turn
        }
        int run = 0, best = 0;§start
        for (int num : nums) {§loop
            run = num == 1 ? run + 1 : 0;§run
            best = Math.max(best, run);§best
        }
        return best;§ret
    }
}`;
const listing = kind => javaLines(kind === 'queue' ? queueJava : kind === 'first' ? firstJava : windowJava(kind === 'equal'));

// the longest window with at most k zeros, [from, to] with to not in it
function longestOf(list, k) {
  let found = [0, 0];
  for (let from = 0, to = 1; to <= list.length; to++) { while (list.slice(from, to).filter(v => !v).length > k) from++; if (to - from > found[1] - found[0]) found = [from, to]; }
  return found;
}

function trace(kind, { list, k }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, queued = kind === 'queue', first = kind === 'first', all = tape.open(IN, 0), found = longestOf(list, k), want = found[1] - found[0], places = list.flatMap((v, i) => v ? [] : i);
  const nums = [...list], cell = list.map((v, col) => tape.add(v, { col })), pair = makePair(tape, 0, cell, { ...WINDOW, right: LESS }), cells = queued ? null : makeCells(tape, 1, [first ? 'flipped' : 'zeros', 'k']), queue = [];
  const board = { sheets: [{ name: 'nums', cols: n, index: true }, { start: 1, ...queued ? { name: 'zeros', cols: Math.max(1, Math.min(places.length, k + 1)) } : cells.sheet }] };
  let seen = 0, moves = 0, zeros = 0;
  const step = (lines, say, more) => snap(lines, say, { seen, best: pair.best, ...pair.look(), ...more }), window = () => cell.slice(pair.left, pair.right + 1), ones = m => count(m, 'number');
  // ones in the window are blue, and the zeros that have to be flipped are amber
  const paint = () => { pair.paint(); window().forEach((id, i) => { if (!list[pair.left + i]) at[id].lane = NOW; }); };
  const show = lane => { if (cells) cells.set(first ? 'flipped' : 'zeros', zeros, lane); };
  const note = () => { vars.start = kind === 'queue' ? `left = ${pair.left}, best = ${pair.best}` : first ? `run = ${pair.size}, best = ${pair.best}` : `left = ${pair.left}, zeros = ${zeros}, best = ${pair.best}`; };
  const measure = () => { const more = pair.keep(); note(); return `${ones(pair.size)}${more ? ', the most so far' : ''}`; };
  function finish(good) {
    const { best } = pair, right = best === want, shown = kind === 'window' || kind === 'queue' ? pair.kept : found, ids = pair.only(shown), flips = places.filter(i => i >= shown[0] && i < shown[1]);
    for (const key of ['loop', 'start', 'zeros']) delete vars[key];
    vars.ret = `${best}`;
    cell.forEach((id, i) => { if (!list[i]) Object.assign(at[id], flips.includes(i) ? { text: 1, lane: NOW } : { text: 0 }); });
    queue.forEach(({ id }) => { at[id].lane = DONE; });
    if (cells) cells.hide(first ? 'flipped' : 'zeros', 'k');
    step(['ret'], `${right ? good : `Wrong answer: ${w(BAD, best)}.`} ${flips.length ? `With ${w(NOW, count(flips.length, 'zero'))} flipped,` : 'Without any zero,'} ${w(KEPT, count(want, 'one'))} ${want > 1 ? 'stand in a row' : 'stands there'}.`, { bad: !right, ...ids });
    tape.close(all);
    return { kind, list, k, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: best, right, moves };
  }

  pair.to({ right: -1 });
  step(['root'], `How many ones can stand in a row if ${k > 1 ? `up to ${k} zeros` : 'one zero'} may be flipped?`);
  if (cells) cells.set('k', k, DONE);

  if (first) {
    const flips = places.slice(0, k), after = list.map((v, i) => v || flips.includes(i) ? 1 : 0), best = Math.max(...after.join('').split('0').map(run => run.length)), better = places.filter(i => i >= found[0] && i < found[1] && !flips.includes(i));
    flips.forEach(i => { nums[i] = 1; Object.assign(at[cell[i]], { text: 1, lane: NOW }); });
    zeros = flips.length;
    show(NOW);
    const bad = best < want;
    if (bad) better.forEach(i => { at[cell[i]].lane = BAD; });
    vars.flip = `k = ${k - zeros}`;
    step(['turn', 'flip'], !flips.length ? 'There is no zero to flip.' : `It flips ${flips.length === 1 ? places.length > 1 ? 'the first zero' : 'the only zero' : flips.length === places.length ? `all ${flips.length} zeros` : `the first ${flips.length} zeros`}, at ${flips.length === 1 ? `place ${flips[0]}` : flips.length > 3 ? `the places ${flips[0]} to ${flips.at(-1)}` : `the places ${flips.slice(0, -1).join(', ')} and ${flips.at(-1)}`}.${bad ? ` But ${w(BAD, better.length > 1 ? 'others' : 'another one')} would help more.` : ''}`, { tags: [], trays: {}, bad, ids: (bad ? [...flips, ...better] : flips).map(i => cell[i]) });
    for (let i = 0; i < n; i++) {
      const bar = tape.open(nums[i] ? KEPT : IN, 1);
      seen = i + 1; moves++;
      vars.loop = `num = ${nums[i]}`;
      pair.to(nums[i] ? { left: i && nums[i - 1] ? pair.left : i, right: i } : { left: i + 1, right: i });
      window().forEach((id, j) => { if (!list[pair.left + j]) at[id].lane = NOW; });
      const size = measure();
      step(['run', 'best', 'loop'], nums[i] ? pair.size === 1 ? `A new run starts at place ${i}.` : `The run goes on. It has ${size}.` : `Place ${i} still has a 0, so the run ends.`, { tags: [], ids: pair.size ? window() : [cell[i]] });
      tape.close(bar);
    }
    delete vars.flip;
    return finish('Right by luck: these were good ones to flip.');
  }

  const limit = kind === 'equal' ? k - 1 : k, holds = m => `${m} ${m === 1 ? 'zero' : 'zeros'}`;
  let again = false;
  show(IN);
  for (let i = 0; i < n; i++) {
    const v = list[i], bar = tape.open(KEPT, 1);
    vars.loop = `right = ${i}`;
    seen = i + 1; moves++;
    pair.to({ right: i });
    if (!v) { zeros++; if (queued) { const id = tape.copy(cell[i], i); queue.push({ i, id }); queue.forEach(({ id }, col) => Object.assign(at[id], { sheet: 1, col, gone: false, lane: NOW, text: undefined })); vars.zeros = `[${queue.map(({ i }) => i).join(', ')}]`; } }
    paint();
    const over = zeros > limit, early = over && zeros === k;
    show(over ? early ? BAD : NOW : zeros ? NOW : IN);
    if (!over) {
      const size = measure();
      step([...v ? [] : ['add'], 'best', 'loop'], !i ? `The window starts with ${v ? `a ${w(KEPT, 1)}` : `a ${w(NOW, 0)}, which can be flipped`}.` : v ? `${w(KEPT, 1)} joins the window. That makes ${size}.` : `${w(NOW, 0)} joins ${k > 1 ? `as zero ${zeros} of ${k}` : 'as the only zero'}. That makes ${size}.`, { ids: window() });
      tape.close(bar);
      continue;
    }
    bar.lane = early ? BAD : NOW;
    note();
    step(['add', 'loop'], early ? again ? `${w(NOW, 0)} joins. That is ${holds(k)} again, and again the window ${w(BAD, 'gets smaller')}.` : `${w(NOW, 0)} joins. ${holds(k)} can be flipped, but this version ${w(BAD, `stops at ${k}`)} already.` : `${w(NOW, 0)} joins, but only ${holds(k)} can be flipped. That is one too many.`, { bad: early, ids: [...window(), ...queue.map(({ id }) => id)] });
    again ||= early;
    if (queued) {
      const { i: place, id } = queue.shift();
      zeros--;
      at[id].gone = true;
      queue.forEach(({ id }, col) => { at[id].col = col; });
      vars.zeros = `[${queue.map(({ i }) => i).join(', ')}]`;
      pair.left = place + 1;
      moves++;
      paint();
      measure();
      step(['left', 'best'], `The first zero is at place ${place}, so the window starts right behind it. left goes to ${pair.left}.`, { depth: 2, ids: cell.slice(place, i + 1) });
    } else while (zeros > limit) {
      const gone = list[pair.left];
      if (!gone) zeros--;
      pair.left++;
      moves++;
      paint();
      show(zeros ? NOW : IN);
      const still = zeros > limit;
      if (still) note(); else measure();
      step([...gone ? [] : ['less'], 'left', 'while', ...still ? [] : ['best']], gone ? `${gone} leaves on the left, but that takes no zero out.` : `A 0 leaves on the left, and left goes to ${pair.left}. Now there ${zeros === 1 ? 'is' : 'are'} ${holds(zeros)}.`, { depth: 2, ids: cell.slice(pair.left - 1, i + 1) });
    }
    tape.close(bar);
  }
  return finish(kind === 'equal' ? `Right by luck: there were never ${holds(k)}.` : 'Done.');
}
