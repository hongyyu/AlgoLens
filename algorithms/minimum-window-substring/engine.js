/* Minimum Window Substring, with no drawing in this file. trace(kind, { s, t }) runs the real algorithm and records every step on a tape from
   ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { window: {}, places: {}, once: {}, shrink: {} };

const windowJava = kind => `import java.util.*;

class Solution {
    public String minWindow(String s, String t) {§root
        // How many of each letter are still needed. Below 0, there are more than that
        Map<Character, Integer> need = new HashMap<>();§need
${kind === 'once' ? `        // Mistake: a letter that is in t twice is needed twice
        for (char c : t.toCharArray()) need.put(c, 1);§count
        int left = 0, missing = need.size(), from = 0, best = s.length() + 1;§start` : `        for (char c : t.toCharArray()) need.merge(c, 1, Integer::sum);§count
        int left = 0, missing = t.length(), from = 0, best = s.length() + 1;§start`}
        for (int right = 0; right < s.length(); right++) {§loop
            if (need.merge(s.charAt(right), -1, Integer::sum) >= 0) missing--;§add
${kind === 'shrink' ? `            // Mistake: more than one letter may be too many on the left
            if (missing == 0) {§while` : `            while (missing == 0) {§while`}
                if (right - left + 1 < best) {
                    best = right - left + 1;§best
                    from = left;
                }
                if (need.merge(s.charAt(left++), 1, Integer::sum) > 0) missing++;§left
            }
        }
        return best > s.length() ? "" : s.substring(from, from + best);§ret
    }
}`;
const placesJava = `import java.util.*;

class Solution {
    public String minWindow(String s, String t) {§root
        Map<Character, Integer> need = new HashMap<>();§need
        for (char c : t.toCharArray()) need.merge(c, 1, Integer::sum);§count
        // Only these places matter, so the window goes from one of them to the next
        List<Integer> places = new ArrayList<>();§places
        for (int i = 0; i < s.length(); i++) if (need.containsKey(s.charAt(i))) places.add(i);§put
        int first = 0, missing = t.length(), from = 0, best = s.length() + 1;§start
        for (int right : places) {§loop
            if (need.merge(s.charAt(right), -1, Integer::sum) >= 0) missing--;§add
            while (missing == 0) {§while
                int left = places.get(first++);§first
                if (right - left + 1 < best) {
                    best = right - left + 1;§best
                    from = left;
                }
                if (need.merge(s.charAt(left), 1, Integer::sum) > 0) missing++;§left
            }
        }
        return best > s.length() ? "" : s.substring(from, from + best);§ret
    }
}`;
const listing = kind => javaLines(kind === 'places' ? placesJava : windowJava(kind));

const howMany = (text, c) => text.split(c).length - 1;
const covers = (text, t) => [...new Set(t)].every(c => howMany(text, c) >= howMany(t, c));
// the shortest window that has all of t, [from, to] with to not in it, or null
function shortestOf(s, t) {
  let found = null;
  for (let to = 1; to <= s.length; to++) for (let from = to - 1; from >= 0; from--) if (covers(s.slice(from, to), t)) { if (!found || to - from < found[1] - found[0]) found = [from, to]; break; }
  return found;
}
// what comes out if only one letter leaves at a time
function shrinksOnce(s, t) {
  let left = 0, found = null;
  for (let to = 1; to <= s.length; to++) if (covers(s.slice(left, to), t)) { if (!found || to - left < found[1] - found[0]) found = [left, to]; left++; }
  return found;
}

function trace(kind, { s, t }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = s.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, some = kind === 'places', once = kind === 'once', all = tape.open(IN, 0), names = [...new Set(t)], takes = once ? names.join('') : t, found = shortestOf(s, t), text = ([from, to]) => s.slice(from, to), length = window => window ? window[1] - window[0] : 0;
  const got = once ? shortestOf(s, takes) : kind === 'shrink' ? shrinksOnce(s, t) : found, astray = (got ? text(got) : '') !== (found ? text(found) : '') && !(got && found && length(got) === length(found) && covers(text(got), t));
  const cell = [...s].map((c, col) => tape.add(c, { col })), pair = makePair(tape, 0, cell, { ...WINDOW, right: LESS }), places = [...s].flatMap((c, i) => t.includes(c) ? i : []);
  const need = new Map(names.map(c => [c, howMany(takes, c)])), ids = new Map(names.map((c, i) => [c, [tape.add(c, { sheet: 1, col: i + 1, row: 0, gone: true }), tape.add(need.get(c), { sheet: 1, col: i + 1, row: 1, gone: true })]])), spots = some ? places.map((p, col) => tape.add(p, { sheet: 2, col, gone: true })) : [];
  const board = { sheets: [{ name: 's', cols: n, index: true }, { name: 'need', cols: Math.max(names.length, 2) + 1, rows: 2, pitch: 1.15, start: 1, print: [[0, 'letter', 0], [0, 'needed', 1]] }, ...some ? [{ name: 'places', cols: Math.max(1, places.length), start: 2 }] : []] };
  let seen = 0, moves = 0, missing = takes.length, best = null, first = 0, told = false;
  const step = (lines, say, more) => snap(lines, say, { seen, best: best ? length(best) : null, ...pair.look(), ...more }), window = () => cell.slice(pair.left, pair.right + 1);
  // letters of t are blue in the window, and what only stands between them is plain. In the map, blue is what is complete
  const paint = () => {
    pair.paint();
    cell.forEach((id, i) => { if (!t.includes(s[i])) at[id].lane = i >= pair.left ? IN : DONE; });
    ids.forEach((two, c) => two.forEach(id => { at[id].lane = need.get(c) > 0 ? NOW : KEPT; }));
    ids.forEach(([, id], c) => { at[id].text = need.get(c); });
    spots.forEach((id, i) => { at[id].lane = i < first ? DONE : places[i] <= pair.right ? KEPT : IN; });
  };
  const note = () => { vars.start = `${some ? `first = ${first}` : `left = ${pair.left}`}, missing = ${missing}`; };
  // the window has everything it needs: is it the shortest so far?
  const measure = () => { const size = pair.right + 1 - pair.left, less = !best || size < length(best); if (less) best = [pair.left, pair.right + 1]; return `${count(size, 'letter')}${less ? ', the fewest so far' : ''}`; };
  const wants = () => missing === 1 ? 'one letter is' : `${missing} letters are`;
  function finish() {
    const answer = best ? text(best) : '', shown = found ? kind === 'once' || kind === 'shrink' ? found : best : null;
    delete vars.loop; delete vars.start; delete vars.places;
    vars.ret = `"${answer}"`;
    const only = pair.only(shown || [0, 0]);
    ids.forEach(two => two.forEach(id => { at[id].lane = DONE; }));
    spots.forEach(id => { at[id].lane = DONE; });
    const good = found ? `${w(KEPT, `"${text(shown)}"`)} has all of ${t}, and nothing shorter does.` : `No part of s has all of ${t}, so the answer is empty.`;
    const luck = once ? new Set(t).size === t.length ? 't has no letter twice' : 'the others were there anyway' : 'one at a time was enough';
    // a long one is not spelled out, because it stands in blue in the scene
    const short = found && (length(shown) > 7 ? `The shortest with all of t has ${w(KEPT, count(length(shown), 'letter'))}.` : `${w(KEPT, `"${text(shown)}"`)} is the shortest with all of t.`);
    step(['ret'], !astray ? once || kind === 'shrink' ? `Right by luck: ${found ? `${luck}. ${short}` : `no part of s has all of ${t} anyway, so the answer is empty.`}` : `Done. ${good}` : answer ? found ? `Wrong answer: ${w(BAD, `"${answer}"`)}. ${short}` : `Wrong answer: ${w(BAD, `"${answer}"`)}. It does not have all of ${t}.` : `Wrong answer: ${good}`, { bad: astray, ...only });
    tape.close(all);
    return { kind, s, t, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right: !astray, moves };
  }

  pair.to({ right: -1 });
  step(['root'], `Which is the shortest part of s that has all of ${w(NOW, t)}?`, { tags: [] });
  ids.forEach(two => two.forEach(id => { at[id].gone = false; }));
  paint();
  note();
  const double = names.find(c => howMany(t, c) > 1);
  step(['count', 'need'], once && double ? `This version needs every letter of t once, though ${double} is there ${howMany(t, double) === 2 ? 'twice' : `${howMany(t, double)} times`}.` : `It takes ${takes.length === 1 ? 'one letter' : `${takes.length} letters`}${names.length < takes.length ? `, and ${double} ${howMany(t, double) === 2 ? 'twice' : `${howMany(t, double)} times`}` : ''}. All of them are missing.`, { on: 1, tags: [], ids: [...ids.values()].flat() });
  if (some) {
    spots.forEach(id => { at[id].gone = false; });
    vars.places = `[${places.join(', ')}]`;
    paint();
    step(['put', 'places'], places.length ? `Letters of t stand at ${places.length === 1 ? 'just one place' : `these ${places.length} places`} of s. The window can skip the others.` : 'No letter of t is in s at all.', { on: 2, tags: [], ids: spots });
  }
  for (const i of some ? places : [...s].map((_, i) => i)) {
    const c = s[i], mine = t.includes(c), bar = tape.open(IN, 1), had = missing;
    if (some) pair.left = places[first];
    vars.loop = `right = ${i}`;
    seen = i + 1; moves++;
    pair.right = i;
    if (mine) { if (need.get(c) > 0) missing--; need.set(c, need.get(c) - 1); }
    paint();
    note();
    const full = !missing;
    if (full) bar.lane = KEPT;
    const joins = `${mine ? w(KEPT, c) : c} joins`;
    if (!full) step(['add', 'loop'], !mine ? `${c} joins, but it is not in t. So still ${wants()} missing.` : missing < had ? `${joins}. That was missing, so now ${wants()} missing.` : `${joins}, but there ${howMany(takes, c) === 1 ? 'is one' : 'are enough'} already. Still ${wants()} missing.`, { ids: [...window(), ...mine ? ids.get(c) : []] });
    let lead = `${joins}, and nothing is missing ${had ? 'any more' : 'still'}`;
    for (let turn = 0; !missing; turn++) {
      if (some) pair.left = places[first];
      const size = measure(), lines = ['best', 'while', ...some ? ['first'] : [], ...turn ? ['left'] : ['add', 'loop']], wrong = astray && !covers(s.slice(pair.left, i + 1), t);
      paint();
      note();
      const short = wrong ? names.find(c => howMany(s.slice(pair.left, i + 1), c) < howMany(t, c)) : null;
      if (wrong) { bar.lane = BAD; for (const id of [...ids.get(short), ...window().filter((_, k) => s[pair.left + k] === short)]) at[id].lane = BAD; }
      if (wrong && c === short) lead = lead.replace(w(KEPT, c), w(BAD, c));
      const few = wrong ? howMany(s.slice(pair.left, i + 1), short) : 0;
      step(lines, !wrong ? `${lead}. That makes ${size}.` : told ? `${lead}. That makes ${size.split(',')[0]}, but with ${w(BAD, `just ${few} ${short}${few > 1 ? 's' : ''}`)}.` : `${turn ? `${lead}` : `${c} joins, and nothing is missing here`}. But it takes ${w(BAD, `${howMany(t, short)} ${short}s`)}, and there ${few > 1 ? 'are' : 'is'} just ${few}.`, { depth: turn ? 2 : 1, ids: [...window(), ...mine ? ids.get(c) : []], bad: wrong });
      told ||= wrong;
      const gone = s[pair.left], needed = t.includes(gone) && need.get(gone) === 0;
      if (t.includes(gone)) { need.set(gone, need.get(gone) + 1); if (needed) missing++; }
      if (some) first++; else pair.left++;
      moves++;
      lead = `${gone} leaves on the left, and nothing is missing still`;
      const stops = kind === 'shrink' && !missing, late = stops && astray && found && i === found[1] - 1;
      if (!missing && !stops) continue;
      if (some) pair.left = places[first] <= i ? places[first] : i + 1;
      paint();
      note();
      if (late) { bar.lane = BAD; for (let k = pair.left; k < found[0]; k++) at[cell[k]].lane = BAD; }
      const more = late ? found[0] - pair.left : 0;
      step(['left', 'while'], stops ? late ? `${gone} leaves, and still nothing is missing. ${more > 1 ? `${more} more` : 'One more'} ${w(BAD, 'could leave')}, but this version goes on.` : `${gone} leaves, and still nothing is missing. But this version goes on with the next letter.` : `${gone} leaves on the left, and now ${wants()} missing again.`, { depth: 2, ids: [...cell.slice(Math.min(pair.left, i), i + 1), ...ids.get(gone) || []], bad: late });
      if (stops) break;
    }
    tape.close(bar);
  }
  return finish();
}
