/* Longest Substring with At Most K Distinct Characters, with no drawing in this file. trace(kind, { s, k }) runs the real algorithm and
   records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { window: {}, last: {}, zero: {}, order: {} };

const countJava = zero => `import java.util.*;

class Solution {
    public int lengthOfLongestSubstringKDistinct(String s, int k) {§root
        // How often each letter is in the window
        Map<Character, Integer> counts = new HashMap<>();§map
        int left = 0, best = 0;§start
        for (int right = 0; right < s.length(); right++) {§loop
            counts.merge(s.charAt(right), 1, Integer::sum);§add
            while (counts.size() > k) {§while
                char c = s.charAt(left++);§left
${zero ? `                // Mistake: with a count of 0, the letter is still in the map
                counts.merge(c, -1, Integer::sum);§less` : `                // The map must not keep a letter that is not in the window any more
                if (counts.merge(c, -1, Integer::sum) == 0) counts.remove(c);§less`}
            }
            best = Math.max(best, right - left + 1);§best
        }
        return best;§ret
    }
}`;
const lastJava = order => `import java.util.*;

class Solution {
    public int lengthOfLongestSubstringKDistinct(String s, int k) {§root
        // The place where each letter came last, and the oldest is the first in the map
        Map<Character, Integer> last = new LinkedHashMap<>();§map
        int left = 0, best = 0;§start
        for (int right = 0; right < s.length(); right++) {§loop
            char c = s.charAt(right);
${order ? `            // Mistake: a letter that is there already keeps its old place in the order
            last.put(c, right);§add` : `            // It has to go out and in again to be the last in the order
            last.remove(c);§out
            last.put(c, right);§add`}
            if (last.size() > k) {§while
                char oldest = last.keySet().iterator().next();§oldest
                left = last.remove(oldest) + 1;§left
            }
            best = Math.max(best, right - left + 1);§best
        }
        return best;§ret
    }
}`;
const listing = kind => javaLines(kind === 'window' || kind === 'zero' ? countJava(kind === 'zero') : lastJava(kind === 'order'));

const kindsIn = text => new Set(text).size;
// the longest window with at most k different letters, [from, to] with to not in it
function longestOf(s, k) {
  let found = [0, 0];
  for (let from = 0, to = 1; to <= s.length; to++) { while (kindsIn(s.slice(from, to)) > k) from++; if (to - from > found[1] - found[0]) found = [from, to]; }
  return found;
}
// what comes out if a letter in the map keeps its old place in the order
function unordered(s, k) {
  const last = new Map;
  let left = 0, best = 0;
  for (let i = 0; i < s.length; i++) { last.set(s[i], i); if (last.size > k) { const [first] = last.keys(); left = last.get(first) + 1; last.delete(first); } best = Math.max(best, i + 1 - left); }
  return best;
}

function trace(kind, { s, k }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = s.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, counted = kind === 'window' || kind === 'zero', all = tape.open(IN, 0), found = longestOf(s, k), want = found[1] - found[0], kinds = kindsIn(s);
  const cell = [...s].map((c, col) => tape.add(c, { col })), pair = makePair(tape, 0, cell, WINDOW), map = makeMap(tape, 1), astray = kind === 'order' && unordered(s, k) !== want;
  const board = { sheets: [{ name: 's', cols: n, index: true }, { name: counted ? 'counts' : 'last', cols: Math.min(kinds, k + 1) + 1, rows: 2, pitch: 1.15, print: [[0, 'letter', 0], [0, counted ? 'count' : 'place', 1]] }] };
  let seen = 0, moves = 0;
  const step = (lines, say, more) => snap(lines, say, { seen, best: pair.best, ...pair.look(), ...more }), window = () => cell.slice(pair.left, pair.right + 1), letters = m => `${m} different ${m === 1 ? 'letter' : 'letters'}`;
  const paint = c => { for (const key of map.keys()) for (const id of map.ids(key)) at[id].lane = key === c ? NOW : KEPT; };
  const note = () => { vars.start = `left = ${pair.left}, best = ${pair.best}`; };
  const measure = () => { const more = pair.keep(); note(); return `${count(pair.size, 'letter')}${more ? ', the most so far' : ''}`; };
  const end = more => { tape.close(all); return { kind, s, k, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, moves, broken: false, ...more }; };

  pair.to({ right: -1 });
  step(['root'], `What is the longest part with at most ${letters(k)}?`);
  for (let i = 0; i < n; i++) {
    const c = s[i], bar = tape.open(KEPT, 1), there = map.has(c);
    vars.loop = `right = ${i}`;
    seen = i + 1; moves++;
    pair.to({ right: i });
    if (kind === 'last' && there) map.remove(c);
    const ids = map.put(c, counted ? (map.get(c) || 0) + 1 : i, there && kind !== 'last' ? undefined : cell[i]);
    paint(c);
    const over = map.size > k, lines = [...kind === 'last' && there ? ['out'] : [], 'add', ...over ? [] : ['best'], 'loop'];
    if (over) { bar.lane = NOW; note(); step(lines, `${w(NOW, c)} joins, and now there are ${letters(map.size)}. That is one too many.`, { ids: [...window(), ...map.all] }); }
    else {
      const size = measure();
      step(lines, !i ? `The window starts with ${w(NOW, c)}, the first letter.` : `${w(NOW, c)} joins${counted || !there ? '' : kind === 'last' ? ' and is the last in the order now' : ', but keeps its old place in the order'}. That makes ${size}.`, { ids: [...window(), ...ids] });
    }
    if (over && !counted) {
      const [first] = map.keys(), oldest = map.keys().reduce((a, b) => map.get(b) < map.get(a) ? b : a), place = map.get(first), bad = astray && first !== oldest, { left } = pair, ago = map.get(oldest);
      if (bad) { bar.lane = BAD; for (const id of map.ids(oldest)) at[id].lane = BAD; }
      map.remove(first);
      pair.to({ left: place + 1 });
      moves++;
      if (bad) at[cell[ago]].lane = BAD;
      measure();
      step(['left', 'oldest', 'while', 'best'], bad ? `${first} is the first in the order, so it goes. But ${w(BAD, oldest)} ${w(BAD, 'is older')}: it came last at place ${ago}.`
        : `${first} is the oldest: it came last at place ${place}. So it goes, and left goes ${place + 1 < left ? 'back ' : ''}to ${place + 1}.`, { depth: 2, ids: [...cell.slice(Math.min(left, place), i + 1), ...map.all], bad });
    }
    while (counted && map.size > k) {
      const gone = s[pair.left], rest = map.get(gone) - 1, stays = kind === 'zero' && !rest;
      map.put(gone, rest);
      if (!rest && !stays) map.remove(gone);
      pair.to({ left: pair.left + 1 });
      moves++;
      paint(c);
      if (stays) for (const id of map.ids(gone)) at[id].lane = BAD;
      if (map.size > k) note(); else measure();
      step(['less', 'left', 'while', ...map.size > k ? [] : ['best']], stays ? `${gone} leaves, and there is no other ${gone}. But with the count 0 it is ${w(BAD, 'still in the map')}.`
        : rest ? `${gone} leaves on the left. But there ${rest > 1 ? 'are' : 'is'} still ${rest} more, so that is not enough.` : `${gone} leaves on the left, and it was the last one. So ${letters(k)} ${k > 1 ? 'are' : 'is'} left.`, { depth: 2, ids: [...cell.slice(pair.left - 1, i + 1), ...map.all], bad: stays });
      if (!stays) continue;
      // nothing makes the map smaller now, so left goes on until there is no letter any more
      bar.lane = BAD;
      moves += n - pair.left;
      cell.forEach(id => { at[id].lane = DONE; });
      pair.left = n;
      note();
      step(['left', 'while'], `The map never gets smaller, so left goes on and on. It ${w(BAD, 'passes the last letter')}.`, { depth: 2, bad: true, tags: [], trays: {} });
      tape.close(bar);
      delete vars.loop;
      step(['left'], `There is no letter at place ${n}, so Java stops with ${w(BAD, 'an error')}.`, { bad: true, tags: [], trays: {} });
      return end({ answer: null, right: false, broken: true });
    }
    tape.close(bar);
  }
  const { best } = pair, right = best === want, shown = kind === 'window' || kind === 'last' ? pair.kept : found, m = kindsIn(s.slice(...shown));
  delete vars.loop; delete vars.start;
  vars.ret = `${best}`;
  map.all.forEach(id => { at[id].lane = DONE; });
  const why = `${w(KEPT, `"${s.slice(...shown)}"`)} has ${count(want, 'letter')}${want === 1 || right && (kind === 'zero' || kind === 'order') ? '' : m === 1 ? ', all the same' : `, ${m} of them different`}.`;
  step(['ret'], right ? `${kind === 'zero' ? 'Right by luck: no letter had to leave. ' : kind === 'order' ? 'Right by luck: the order did not matter. ' : 'Done. '}${why}` : `Wrong answer: ${w(BAD, best)}. ${why}`, { bad: !right, ...pair.only(shown) });
  return end({ answer: best, right });
}
