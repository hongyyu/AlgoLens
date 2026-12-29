/* Longest Repeating Substring, with no drawing in this file. trace(kind, { s }) runs the real algorithm and records every step on a tape from
   ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { search: {}, table: {}, apart: {}, last: {} };

function searchJava(kind) {
  const apart = kind === 'apart', last = kind === 'last';
  return `import java.util.*;

class Solution {
    public int longestRepeatingSubstring(String s) {§root
        int low = 1, high = s.length() - 1;§range
        while (low <= high) {§loop
            int mid = low + (high - low) / 2;§mid
            // If a text comes twice, its first letters do as well
            if (repeats(s, mid)) low = mid + 1;§low
            else high = mid - 1;§high
        }
        return high;§ret
    }

    // Does any text of this length come twice?
    private boolean repeats(String s, int length) {
${apart ? `        Map<String, Integer> seen = new HashMap<>();§seen` : `        Set<String> seen = new HashSet<>();§seen`}
${last ? `        // Mistake: with < and not <=, the last text is never looked at
        for (int i = 0; i + length < s.length(); i++) {§each` : `        for (int i = 0; i + length <= s.length(); i++) {§each`}
${apart ? `            Integer first = seen.putIfAbsent(s.substring(i, i + length), i);§add
            // Mistake: the two may overlap, as aa does with itself in aaa
            if (first != null && i - first >= length) return true;§yes` : `            // add() returns false if the text is there already
            if (!seen.add(s.substring(i, i + length))) return true;§add`}
        }
        return false;§no
    }
}`;
}
const tableJava = `class Solution {
    public int longestRepeatingSubstring(String s) {§root
        int n = s.length(), best = 0;§best
        // same[i][j]: how many letters up to places i - 1 and j - 1 are equal in a row
        int[][] same = new int[n + 1][n + 1];§same
        for (int i = 1; i <= n; i++) {§row
            for (int j = i + 1; j <= n; j++) {§col
                if (s.charAt(i - 1) == s.charAt(j - 1)) {
                    same[i][j] = same[i - 1][j - 1] + 1;§one
                    best = Math.max(best, same[i][j]);
                }
            }
        }
        return best;§ret
    }
}`;
const listing = kind => javaLines(kind === 'table' ? tableJava : searchJava(kind));

// the first two places where a text of this length comes, or null. In the mistakes they may not overlap, or the last text does not count
function twice(s, length, { apart = false, last = false } = {}) {
  const seen = new Map;
  for (let i = 0; i + length <= s.length - last; i++) {
    const text = s.slice(i, i + length);
    if (!seen.has(text)) seen.set(text, i); else if (!apart || i - seen.get(text) >= length) return [seen.get(text), i];
  }
  return null;
}
const longestOf = (s, rule) => { let length = s.length - 1; while (length > 0 && !twice(s, length, rule)) length--; return Math.max(0, length); };

function trace(kind, { s }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = s.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), table = kind === 'table', want = longestOf(s), rule = { apart: kind === 'apart', last: kind === 'last' }, left = table ? 1 : 0;
  const cell = [...s].map((c, i) => tape.add(c, { sheet: 0, col: i + left }));
  let board, done = 0, best = 0;
  const step = (lines, say, more) => snap(lines, say, { done, best, ...more }), places = (...lists) => lists.flatMap(([from, length]) => Array.from({ length }, (_, i) => from + i));
  const paint = (lane, list) => cell.forEach((id, i) => { at[id].lane = list.includes(i) ? lane : IN; });
  const spans = (lane, ...lists) => ({ 0: lists.map(([from, length]) => [lane, from + left, from + left + length]) });
  const end = more => { tape.close(all); return { kind, s, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, rounds: done, ...more }; };
  const named = text => `"${text}"`, letters = length => count(length, 'letter'), ask = n > 1 ? 'What is the longest text that comes twice? The two may overlap.' : 'With one letter, nothing can come twice.';

  if (table) {
    const rows = Math.max(1, n - 1), same = Array.from({ length: n }, () => Array(n).fill(0)), ids = new Map;
    board = { close: 20, sheets: [{ name: 's', cols: n + 1 }, { name: 'same', cols: n + 1, rows, pitch: 1, print: Array.from({ length: rows }, (_, i) => [0, s[i], i]) }] };
    let found = null;
    step(['root', 'best'], ask);
    for (let i = 0; i < n - 1; i++) {
      const bar = tape.open(NOW, 1), equal = [...s].flatMap((c, j) => j > i && c === s[i] ? [j] : []);
      done++;
      vars.row = `i = ${i + 1}`;
      if (!equal.length) {
        paint(NOW, [i]);
        ids.forEach(id => { at[id].lane = DONE; });
        step(['col', 'row'], `No letter behind place ${i} is ${w(NOW, s[i])}, so this row stays empty.`, { ids: [cell[i]] });
      }
      equal.forEach((j, k) => {
        const before = i ? same[i - 1][j - 1] : 0, v = same[i][j] = before + 1, id = tape.add(v, { sheet: 1, row: i, col: j + 1, lane: NOW });
        ids.forEach(other => { at[other].lane = DONE; });
        if (before) at[ids.get(`${i - 1} ${j - 1}`)].lane = KEPT;
        ids.set(`${i} ${j}`, id);
        if (v > best) { best = v; found = [i - v + 1, j - v + 1]; bar.lane = KEPT; }
        paint(NOW, [i, j]);
        vars.col = `j = ${j + 1}`; vars.best = `best = ${best}`;
        step(['one', 'col', 'row'], `Places ${i} and ${j} both have ${w(NOW, s[i])}. ${before ? `The ${before === 1 ? 'one' : before} before them ${before === 1 ? 'was' : 'were'} equal too, so that makes ${w(NOW, v)}.` : 'Before them, nothing was equal.'}`, { depth: k ? 2 : 1, ids: [cell[i], cell[j], id, ...before ? [ids.get(`${i - 1} ${j - 1}`)] : []] });
      });
      tape.close(bar);
    }
    for (const key of ['row', 'col', 'best']) delete vars[key];
    ids.forEach(id => { at[id].lane = DONE; });
    if (best) { const [i, j] = found; for (let k = 0; k < best; k++) at[ids.get(`${i + k} ${j + k}`)].lane = KEPT; paint(KEPT, places([i, best], [j, best])); } else paint(IN, []);
    step(['ret'], best ? `Done. ${named(s.slice(found[0], found[0] + best))} comes twice, and nothing with more than ${letters(best)} does.` : `Done. ${n > 1 ? 'No letter comes twice' : 'Nothing comes twice'}, so the answer is 0.`, { on: 0, trays: best ? spans(KEPT, [found[0], best], [found[1], best]) : {}, ids: best ? places([found[0], best], [found[1], best]).map(i => cell[i]) : null });
    return end({ answer: best, right: best === want });
  }

  // how much room the texts of one round take at most
  const tried = []; for (let low = 1, high = n - 1; low <= high;) { const mid = low + Math.trunc((high - low) / 2); tried.push(mid); if (twice(s, mid, rule)) low = mid + 1; else high = mid - 1; }
  const widthOf = length => Math.max(.74, length * .215 + .2), slot = length => widthOf(length) + .24, cols = Math.max(4, ...tried.map(length => (n - length + 1) * slot(length)));
  const dial = makeDial(tape, 2, ['low', 'mid', 'high']), solution = kind === 'search', final = longestOf(s, rule), astray = final !== want;
  board = { sheets: [{ name: 's', cols: n, index: true }, { name: 'seen', cols, start: 1 }, { ...dial.sheet, start: 1 }] };
  let shown = [];
  function finish(say) {
    const right = !astray, at2 = right && final ? twice(s, final) : null, missed = astray ? twice(s, want) : null, both = at2 || missed, length = at2 ? final : want;
    delete vars.range;
    shown.forEach(id => { at[id].gone = true; });
    dial.hide('mid', 'low');
    dial.set('high', final, right ? KEPT : BAD);
    if (both) paint(KEPT, places([both[0], length], [both[1], length])); else paint(IN, []);
    best = final;
    step(['ret'], say, { bad: !right, on: 0, ids: both ? places([both[0], length], [both[1], length]).map(i => cell[i]) : null, trays: both ? spans(KEPT, [both[0], length], [both[1], length]) : {} });
    return end({ answer: final, right });
  }

  step(['root'], ask);
  if (n > 1) {
    Object.assign(dial, { low: 1, high: n - 1 });
    dial.to({}); dial.note();
    step(['range'], `It has from ${w(KEPT, 1)} to ${w(KEPT, n - 1)} ${n > 2 ? 'letters' : 'letter'}, if there is one.`, { on: 2, ids: [dial.ids.low, dial.ids.high] });
  }
  while (n > 1 && dial.low <= dial.high) {
    dial.round(step, mid => {
      done++;
      shown.forEach(id => { at[id].gone = true; });
      shown = [];
      paint(IN, []);
      return { on: 2, say: `${dial.where('')} Does any text of ${w(NOW, letters(mid))} come twice?`, ids: [dial.ids.low, dial.ids.mid, dial.ids.high] };
    }, mid => {
      const seen = new Map, room = slot(mid), wide = widthOf(mid), shape = { ...barShape(wide + .06), w: wide, long: Math.max(1, (wide + .02) / .6) };
      let hit = null, lost = false;
      for (let i = 0; i + mid <= n; i++) {
        const text = s.slice(i, i + mid), old = seen.get(text), skipped = rule.last && i + mid === n, letterIds = cell.slice(i, i + mid);
        shown.forEach(id => { at[id].lane = DONE; });
        paint(NOW, places([i, mid]));
        if (skipped) {
          const matters = astray && old && !twice(s, mid, rule) && mid <= want;
          if (matters) { paint(BAD, places([i, mid])); at[old.id].lane = BAD; }
          lost ||= matters;
          step(['each'], matters ? `The loop ends before ${w(BAD, named(text))}, the last text. But it ${w(BAD, 'is in seen already')}.` : `The loop ends before ${named(text)}, the last text.`, { depth: 2, on: 1, ids: letterIds, bad: matters, trays: spans(matters ? BAD : NOW, [i, mid]) });
          break;
        }
        if (!old) {
          const id = tape.add(text, { sheet: 0, col: i + mid / 2 - .5, row: 0 }, .5, shape);
          Object.assign(at[id], { sheet: 1, col: seen.size * room + room / 2 - .5, lane: NOW });
          seen.set(text, { i, id });
          shown.push(id);
          step(['add', 'each'], `${w(NOW, text)} is new.`, { depth: 2, on: 1, ids: [...letterIds, id], trays: spans(NOW, [i, mid]) });
          continue;
        }
        const overlap = rule.apart && i - old.i < mid, matters = overlap && astray && !twice(s, mid, rule) && mid <= want;
        at[old.id].lane = matters ? BAD : overlap ? NOW : KEPT;
        if (!overlap) paint(KEPT, places([old.i, mid], [i, mid])); else if (matters) paint(BAD, places([old.i, mid], [i, mid]));
        lost ||= matters;
        step([overlap ? 'yes' : 'add', 'each'], overlap ? `${w(matters ? BAD : NOW, text)} came at place ${old.i} already, but it overlaps. This version ${matters ? w(BAD, 'does not count that') : 'does not count that'}.` : `${w(KEPT, text)} is in seen already. It came at place ${old.i}, and comes again at place ${i}.`,
          { depth: 2, on: 1, ids: [...letterIds, old.id], bad: matters, trays: matters || !overlap ? spans(matters ? BAD : KEPT, [old.i, mid], [i, mid]) : spans(NOW, [i, mid]) });
        if (!overlap) { hit = [old.i, i]; break; }
      }
      if (hit) { best = Math.max(best, mid); return { lines: ['low'], low: mid + 1, say: `So a text of ${letters(mid)} comes twice. Maybe a longer one does as well: low goes to ${mid + 1}.` }; }
      return { lines: ['high', 'no'], high: mid - 1, bad: lost, say: lost ? `So this version thinks that no text of ${letters(mid)} comes twice. high goes to ${w(BAD, mid - 1)}.` : `No text of ${letters(mid)} comes twice, so a longer one cannot either. high goes to ${mid - 1}.` };
    });
  }
  const text = want ? s.slice(twice(s, want)[0], twice(s, want)[0] + want) : '';
  if (astray) return finish(`Wrong answer: ${w(BAD, final)}. ${named(text)} comes twice, and has ${letters(want)}.`);
  if (solution) return finish(want ? `Done. ${named(text)} comes twice, and nothing with more than ${letters(want)} does.` : `Done. ${n > 1 ? 'No letter comes twice' : 'Nothing comes twice'}, so the answer is 0.`);
  return finish(`Right by luck: ${!want ? 'nothing comes twice at all' : rule.apart ? 'the longest text comes twice without an overlap' : 'the last text was not needed'}.`);
}
