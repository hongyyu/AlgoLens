/* Longest Substring Without Repeating Characters, with no drawing in this file. trace(kind, { s }) runs the real algorithm and records every
   step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { set: {}, jump: {}, back: {}, restart: {} };

const setJava = restart => `import java.util.*;

class Solution {
    public int lengthOfLongestSubstring(String s) {§root
        // The letters in the window
        Set<Character> seen = new HashSet<>();§seen
        int left = 0, best = 0;§start
        for (int right = 0; right < s.length(); right++) {§loop
${restart ? `            if (seen.contains(s.charAt(right))) {§while
                // Mistake: this throws the whole window away, and not only what is in the way
                seen.clear();§remove
                left = right;§left
            }` : `            // The window may not have this letter twice, so the old one has to leave
            while (seen.contains(s.charAt(right))) {§while
                seen.remove(s.charAt(left));§remove
                left++;§left
            }`}
            seen.add(s.charAt(right));§add
            best = Math.max(best, right - left + 1);§best
        }
        return best;§ret
    }
}`;
const lastJava = back => `import java.util.*;

class Solution {
    public int lengthOfLongestSubstring(String s) {§root
        // The place where each letter came last
        Map<Character, Integer> last = new HashMap<>();§seen
        int left = 0, best = 0;§start
        for (int right = 0; right < s.length(); right++) {§loop
            Integer before = last.put(s.charAt(right), right);§add
${back ? `            // Mistake: if that place is not in the window any more, left goes back
            if (before != null) left = before + 1;§left` : `            // The window starts behind the old one, but it never goes back
            if (before != null) left = Math.max(left, before + 1);§left`}
            best = Math.max(best, right - left + 1);§best
        }
        return best;§ret
    }
}`;
const listing = kind => javaLines(kind === 'set' || kind === 'restart' ? setJava(kind === 'restart') : lastJava(kind === 'back'));

// the longest window without a repeat, [from, to] with to not in it
function longestOf(s) {
  let found = [0, 0];
  for (let from = 0, to = 0; to < s.length; to++) { from += s.slice(from, to).indexOf(s[to]) + 1; if (to + 1 - from > found[1] - found[0]) found = [from, to + 1]; }
  return found;
}
// if starting again at every repeat gives a wrong answer, the place where that throws away a part of the longest window. If not, -1
function lostAt(s, [from, to]) {
  let left = 0, best = 0, lost = -1;
  for (let i = 0; i < s.length; i++) { if (s.slice(left, i).includes(s[i])) { left = i; if (i > from && i < to) lost = i; } best = Math.max(best, i + 1 - left); }
  return best < to - from ? lost : -1;
}

function trace(kind, { s }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = s.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, mapped = kind === 'jump' || kind === 'back', all = tape.open(IN, 0), found = longestOf(s), want = found[1] - found[0], lost = kind === 'restart' ? lostAt(s, found) : -1;
  const cell = [...s].map((c, col) => tape.add(c, { col })), pair = makePair(tape, 0, cell, WINDOW), map = makeMap(tape, 1, { col: +mapped }), kinds = new Set(s).size;
  const board = { sheets: [{ name: 's', cols: n, index: true }, mapped ? { name: 'last', cols: kinds + 1, rows: 2, pitch: 1.15, print: [[0, 'letter', 0], [0, 'place', 1]] } : { name: 'seen', cols: kinds }] };
  let seen = 0, moves = 0;
  const step = (lines, say, more) => snap(lines, say, { seen, best: pair.best, ...pair.look(), ...more }), window = () => cell.slice(pair.left, pair.right + 1), text = ([from, to]) => `"${s.slice(from, to)}"`;
  // what the map or the set has is blue like the window, and the newest letter is amber
  const paint = c => { for (const key of map.keys()) for (const id of map.ids(key)) at[id].lane = key === c ? NOW : mapped && map.get(key) < pair.left ? DONE : KEPT; };
  const note = () => { vars.start = `left = ${pair.left}, best = ${pair.best}`; };
  const measure = () => { const more = pair.keep(); note(); return `${count(pair.size, 'letter')}${more ? ', the most so far' : ''}`; };

  pair.to({ right: -1 });
  step(['root'], 'What is the longest part in which no letter comes twice?');
  for (let i = 0; i < n; i++) {
    const c = s[i], bar = tape.open(KEPT, 1), { left } = pair, before = mapped ? map.get(c) ?? -1 : map.has(c) ? s.indexOf(c, left) : -1, old = before >= 0;
    vars.loop = `right = ${i}`;
    seen = i + 1; moves++;
    if (mapped) {
      if (old) pair.left = kind === 'back' ? before + 1 : Math.max(left, before + 1);
      if (pair.left !== left) moves++;
      pair.to({ right: i });
      map.put(c, i, cell[i]);
      paint(c);
      const inside = [...s.slice(pair.left, i + 1)], twice = inside.find((c, k) => inside.indexOf(c) !== k), bad = twice && pair.size > want, size = measure();
      if (bad) window().forEach((id, k) => { if (inside.filter(other => other === inside[k]).length > 1) at[id].lane = BAD; });
      bar.lane = bad ? BAD : before >= left ? NOW : KEPT;
      step([...old ? ['left'] : [], 'add', 'best', 'loop'], bad ? `${pair.left < left ? `${c} was at place ${before}, so left goes back to ${pair.left}. Now` : `${c} joins, but`} ${w(BAD, twice)} is in the window ${w(BAD, 'twice')}.`
        : !old ? i ? `${w(NOW, c)} is new, so it joins. The window has ${size}.` : `The window starts with ${w(NOW, c)}, the first letter.`
        : before >= left ? `${w(NOW, c)} was at place ${before}, so the window starts right behind that. left goes to ${pair.left}.`
        : pair.left < left ? `${w(NOW, c)} was at place ${before}, so left goes back to ${pair.left}. The window has ${size}.` : `${w(NOW, c)} was at place ${before}, outside the window. So it can join, and makes ${size}.`, { ids: [...window(), ...map.ids(c)], bad: !!bad });
      tape.close(bar);
      continue;
    }
    pair.to({ right: i });
    if (old) bar.lane = i === lost ? BAD : NOW;
    if (old && kind === 'restart') {
      const rest = [...s.slice(before + 1, i)], bad = i === lost;
      map.keys().forEach(map.remove);
      pair.to({ left: i });
      moves++;
      if (bad) for (let k = before + 1; k < i; k++) at[cell[k]].lane = BAD;
      note();
      step(['remove', 'left', 'while', 'loop'], bad ? `${w(NOW, c)} is there already, so the whole window goes. But ${w(BAD, rest.length > 3 ? `the last ${rest.length}` : rest.join(' and '))} ${w(BAD, 'could stay')}.` : `${w(NOW, c)} is in the window already, so the whole window goes. left goes to ${i}.`, { ids: cell.slice(before, i + 1), bad });
    } else for (let first = true; map.has(c); first = false) {
      const gone = s[pair.left];
      map.remove(gone);
      pair.to({ left: pair.left + 1 });
      if (gone !== c) at[cell[before]].lane = NOW;
      moves++;
      paint(c);
      note();
      step(['remove', 'left', 'while', ...first ? ['loop'] : []], gone === c ? `${first ? `${w(NOW, c)} is in the window already. The` : 'Now the'} old ${c} leaves, and left goes to ${pair.left}.` : `${first ? `${w(NOW, c)} is in the window already, so ${gone} leaves` : `${gone} leaves too`}, and left goes to ${pair.left}.`, { depth: first ? 1 : 2, ids: cell.slice(pair.left - 1, i + 1) });
    }
    map.put(c, undefined, cell[i]);
    pair.paint();
    paint(c);
    const size = measure();
    step(['add', 'best', ...old ? [] : ['loop']], !i ? `The window starts with ${w(NOW, c)}, the first letter.` : old && kind === 'restart' ? `Then ${w(NOW, c)} starts a new window.` : `${old ? `So ${w(NOW, c)} can join` : `${w(NOW, c)} is not in the window, so it joins`}. That makes ${size}.`, { depth: old ? 2 : 1, ids: [...window(), ...map.ids(c)] });
    tape.close(bar);
  }
  const { best } = pair, right = best === want, shown = kind === 'set' || kind === 'jump' ? pair.kept : found;
  delete vars.loop; delete vars.start;
  vars.ret = `${best}`;
  map.all.forEach(id => { at[id].lane = DONE; });
  const why = `${w(KEPT, text(shown))} has ${count(want, 'letter')}${want > 1 && !(right && (kind === 'back' || kind === 'restart')) ? ', and none of them twice' : ''}.`;
  step(['ret'], right ? `${kind === 'back' ? 'Right by luck: left never went back too far. ' : kind === 'restart' ? 'Right by luck: starting again cost nothing. ' : 'Done. '}${why}` : `Wrong answer: ${w(BAD, best)}. ${why}`, { bad: !right, ...pair.only(shown) });
  tape.close(all);
  return { kind, s, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: best, right, moves };
}
