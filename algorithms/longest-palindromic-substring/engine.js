/* Longest Palindromic Substring, with no drawing in this file. trace(kind, { s }) runs the real algorithm and records every step on a tape from
   ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { grow: {}, table: {}, odd: {}, back: {} };

const growJava = odd => `class Solution {
    public String longestPalindrome(String s) {§root
        int from = 0, best = 0;§start
${odd ? `        // Mistake: the middle can also lie between two letters
        for (int mid = 0; mid < s.length(); mid++) {§loop
            int left = mid, right = mid;§mid` : `        // The middle is a letter, or it lies between two of them
        for (int mid = 0; mid < 2 * s.length() - 1; mid++) {§loop
            int left = mid / 2, right = left + mid % 2;§mid`}
            while (left >= 0 && right < s.length() && s.charAt(left) == s.charAt(right)) {§while
                left--;§grow
                right++;
            }
            // Now both are one step too far
            if (right - left - 1 > best) {
                best = right - left - 1;§best
                from = left + 1;
            }
        }
        return s.substring(from, from + best);§ret
    }
}`;
const tableJava = `class Solution {
    public String longestPalindrome(String s) {§root
        int n = s.length(), from = 0, best = 0;§start
        // same[i][j]: is the part from place i to place j the same from both sides?
        boolean[][] same = new boolean[n][n];§table
        for (int i = n - 1; i >= 0; i--) {§row
            for (int j = i; j < n; j++) {§col
                // Both ends have to be equal, and what is between them has to fit too
                same[i][j] = s.charAt(i) == s.charAt(j) && (j - i < 2 || same[i + 1][j - 1]);§test
                if (same[i][j] && j - i + 1 > best) {
                    best = j - i + 1;§best
                    from = i;
                }
            }
        }
        return s.substring(from, from + best);§ret
    }
}`;
const backJava = `class Solution {
    public String longestPalindrome(String s) {§root
        String back = new StringBuilder(s).reverse().toString();§back
        for (int length = s.length(); length > 0; length--) {§length
            for (int i = 0; i + length <= s.length(); i++) {§loop
                String part = s.substring(i, i + length);§part
                // Mistake: in back, it can come from another place of s
                if (back.contains(part)) return part;§ret
            }
        }
        return "";§none
    }
}`;
const listing = kind => javaLines(kind === 'table' ? tableJava : kind === 'back' ? backJava : growJava(kind === 'odd'));

const turned = s => [...s].reverse().join(''), same = s => s === turned(s);
// the longest part that is the same from both sides, [from, to] with to not in it
function longestOf(s) {
  let found = [0, 0];
  for (let from = 0; from < s.length; from++) for (let to = from + 1; to <= s.length; to++) if (to - from > found[1] - found[0] && same(s.slice(from, to))) found = [from, to];
  return found;
}

function trace(kind, { s }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = s.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), found = longestOf(s), want = found[1] - found[0], table = kind === 'table', back = kind === 'back', shift = +table;
  const cell = [...s].map((c, col) => tape.add(c, { col: col + shift })), under = back || table ? [] : cell.map(id => { const copy = tape.copy(id); Object.assign(at[copy], { sheet: 1, gone: true, lane: KEPT }); return copy; }), rows = back ? [...s].map((_, i) => { const id = tape.copy(cell[n - 1 - i]); Object.assign(at[id], { sheet: 1, col: i, gone: true }); return id; }) : [];
  const board = table ? { close: 26, sheets: [{ name: 's', cols: n + 1 }, { name: 'same', cols: n + 1, rows: n, pitch: 1, print: [...s].map((c, i) => [0, c, i]) }] } : { sheets: [{ name: 's', cols: n, index: true }, back ? { name: 'back', cols: n, index: true, start: 1 } : { name: 'best', cols: n }] };
  let done = 0, best = null, looks = 0;               // best is the longest part so far
  const step = (lines, say, more) => snap(lines, say, { done, best: best ? best[1] - best[0] : 0, ...more }), letters = m => count(m, 'letter'), size = () => best ? best[1] - best[0] : 0, tray = (lane, from, to) => ({ 0: [[lane, from + shift, to + shift]] });
  const longer = (from, to) => { const more = to - from > size(); if (more) { best = [from, to]; under.forEach((id, i) => { at[id].gone = i < from || i >= to; }); } vars.start = `from = ${best[0]}, best = ${size()}`; return more; };
  function finish(answer, lucky) {
    const right = same(answer) && answer.length === want;
    for (const key of Object.keys(vars)) delete vars[key];
    vars.ret = `"${answer}"`;
    const shown = right && best ? best : found;
    cell.forEach((id, i) => { at[id].lane = i >= shown[0] && i < shown[1] ? KEPT : DONE; });
    [...rows, ...under].forEach(id => { at[id].lane = DONE; });
    under.forEach((id, i) => { if (!at[id].gone) at[id].lane = right ? KEPT : BAD; });
    if (table) for (const place of at) if (place.sheet && place.lane !== KEPT) place.lane = DONE;
    const brief = !right && want > 6, why = `${brief ? w(KEPT, 'The longest one') : w(KEPT, `"${s.slice(...shown)}"`)} ${brief || right && lucky ? 'has' : 'is the longest, with'} ${letters(want)}.`;
    step(['ret'], right ? `${lucky || 'Done.'} ${why}` : `Wrong answer: ${w(BAD, `"${answer}"`)}. ${why}`, { bad: !right, trays: tray(KEPT, ...shown), ids: cell.slice(...shown) });
    tape.close(all);
    return { kind, s, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, looks, whole: table || back ? n : kind === 'odd' ? n : 2 * n - 1 };
  }

  step(['root'], 'Which is the longest part that is the same from both sides?');

  if (table) {
    const ids = new Map, fits = (i, j) => same(s.slice(i, j + 1));
    for (let i = n - 1; i >= 0; i--) {
      const bar = tape.open(IN, 1);
      done++;
      vars.row = `i = ${i}`;
      for (let j = i; j < n; j++) {
        const yes = fits(i, j), text = s.slice(i, j + 1), inner = s.slice(i + 1, j), id = tape.add(yes ? text.length : 0, { sheet: 1, row: i, col: j + 1, lane: yes ? KEPT : NOW });
        looks++;
        ids.forEach(other => { at[other].lane = DONE; });
        ids.set(`${i} ${j}`, id);
        const more = yes && longer(i, j + 1), before = inner ? ids.get(`${i + 1} ${j - 1}`) : undefined, equal = s[i] === s[j];
        if (more && j > i) bar.lane = KEPT;
        if (before !== undefined && equal) at[before].lane = yes ? KEPT : NOW;
        cell.forEach((other, k) => { at[other].lane = k === i || k === j ? yes ? KEPT : NOW : IN; });
        vars.col = `j = ${j}`;
        const makes = `That makes ${letters(j + 1 - i)}${more ? ', the most so far' : ''}`;
        step([more ? 'best' : 'test', ...more ? ['test'] : [], 'col', ...j === i ? ['row'] : []], j === i ? `Place ${i}: ${w(KEPT, s[i])} alone is always the same from both sides.`
          : !equal ? `Places ${i} and ${j}: ${w(NOW, s[i])} and ${w(NOW, s[j])} differ, so ${text} does not fit.`
          : !inner ? `Places ${i} and ${j} both have ${w(KEPT, s[i])}, with nothing between them. ${makes}.`
          : yes ? `Both ends are ${w(KEPT, s[i])}, and ${inner.length > 6 ? 'what is' : inner} between them fits. ${makes}.` : `Both ends are ${w(NOW, s[i])}. But ${inner.length > 6 ? 'what is' : inner} between them does not fit, so ${text.length > 7 ? 'this' : text} does not.`, { on: 1, depth: j === i ? 1 : 2, trays: tray(yes ? KEPT : NOW, i, j + 1), ids: [cell[i], cell[j], id, ...before !== undefined ? [before] : []] });
      }
      tape.close(bar);
    }
    ids.forEach(id => { at[id].lane = DONE; });
    at[ids.get(`${best[0]} ${best[1] - 1}`)].lane = KEPT;
    return finish(s.slice(...best));
  }

  if (back) {
    const flip = turned(s);
    rows.forEach(id => { at[id].gone = false; });
    vars.back = `"${flip}"`;
    step(['back'], 'A palindrome is the same backwards. So this version looks for a part that the reverse has too.', { on: 1, ids: rows });
    for (let length = n; length > 0; length--) {
      const i = Array.from({ length: n - length + 1 }, (_, i) => i).find(i => flip.includes(s.slice(i, i + length))), bar = tape.open(IN, 1), tried = n - length + 1;
      done++; looks += i === undefined ? tried : i + 1;
      vars.length = `length = ${length}`;
      if (i === undefined) {
        step(['length', 'loop', 'part'], tried === 1 ? `s itself is not the same backwards.` : `None of the ${tried} parts with ${letters(length)} is in the reverse.`, { on: 0 });
        tape.close(bar);
        continue;
      }
      const part = s.slice(i, i + length), to = flip.indexOf(part), bad = !same(part), lane = bad ? BAD : KEPT;
      bar.lane = lane;
      vars.part = `"${part}"`;
      best = [i, i + length];
      cell.forEach((id, k) => { at[id].lane = k >= i && k < i + length ? lane : IN; });
      rows.forEach((id, k) => { at[id].lane = k >= to && k < to + length ? lane : IN; });
      step(['ret', 'part', 'loop', 'length'], bad ? `${w(BAD, `"${part}"`)} is in the reverse, but it comes from ${w(BAD, `"${turned(part)}"`)} there. It is ${w(BAD, 'not the same')} from both sides.` : `${w(KEPT, `"${part}"`)} is in the reverse as well, so this version returns it.`, { on: 0, bad, trays: { 0: [[lane, i, i + length]], 1: [[lane, to, to + length]] }, ids: [...cell.slice(i, i + length), ...rows.slice(to, to + length)] });
      tape.close(bar);
      return finish(part, 'Right by luck: the reverse had nothing longer.');
    }
  }

  // from every middle to both sides, as long as the two next letters are equal
  const pair = makePair(tape, 0, cell, APART), every = kind === 'grow', middle = Math.floor((found[0] + found[1] - 1) / 2), astray = !every && want % 2 === 0 && want > 0 && !(() => { let odd = 0; for (let i = 0; i < n; i++) { let r = 0; while (i - r - 1 >= 0 && i + r + 1 < n && s[i - r - 1] === s[i + r + 1]) r++; odd = Math.max(odd, 2 * r + 1); } return odd === want; })();
  for (let mid = 0; mid < (every ? 2 * n - 1 : n); mid++) {
    const i = every ? mid >> 1 : mid, between = every && mid % 2 === 1, bar = tape.open(IN, 1), where = between ? `Between the places ${i} and ${i + 1}` : `Around ${s[i]} at place ${i}`;
    let left = i, right = i + +between, first = true;
    const next = () => left >= 0 && right < n && s[left] === s[right];
    if (!between) { left--; right++; looks++; }       // a letter is always equal to itself
    done++;
    vars.loop = `mid = ${mid}`;
    while (next()) {
      const c = s[left];
      looks++;
      pair.to({ left, right });
      pair.ids.forEach(id => { at[id].lane = KEPT; });
      vars.mid = `left = ${left - 1}, right = ${right + 1}`;
      const text = s.slice(left, right + 1);
      step(['grow', 'while', ...first ? ['mid', 'loop'] : []], `${first ? `${where}: ` : ''}${w(KEPT, c)} and ${w(KEPT, c)} ${between && first ? 'are' : first ? 'beside it are' : 'on both sides are'} equal${first ? '' : ' too'}. That makes ${text}.`, { depth: first ? 1 : 2, ids: cell.slice(left, right + 1), trays: tray(KEPT, left, right + 1), tags: pair.look().tags });
      first = false;
      left--; right++;
    }
    // it stops at two letters that differ, or at an end of the text
    const length = right - left - 1, inside = left >= 0 && right < n, more = longer(left + 1, right), bad = astray && mid === middle;
    if (inside) looks++;
    pair.to({ left, right });
    if (more) bar.lane = KEPT;
    if (bad) { bar.lane = BAD; for (let k = found[0]; k < found[1]; k++) at[cell[k]].lane = BAD; }
    vars.mid = `left = ${left}, right = ${right}`;
    const why = inside ? `${w(NOW, s[left])} and ${w(NOW, s[right])}${between && !length ? '' : first ? ' beside it' : ' come next. They'} differ` : `${left < 0 ? right >= n ? 'nothing' : 'Nothing' : 'Nothing'} stands ${left < 0 && right >= n ? 'beside it' : left < 0 ? 'on its left' : 'on its right'}`, small = why[0].toLowerCase() + why.slice(1);
    const lead = first ? `${where}: ${inside ? why : small}` : inside ? why : `${why[0].toUpperCase()}${why.slice(1)}`;
    step([...more ? ['best'] : [], 'while', ...first ? ['mid', 'loop'] : []], bad ? `${lead.replace(' beside it', '').replace(/<[^>]+>/g, '')}. But ${w(BAD, want > 6 ? 'the longest one' : s.slice(...found))} has its middle ${w(BAD, 'between two letters')}.` : `${lead}, so ${length ? `it ${first ? 'stays at' : 'ends with'} ${letters(length)}${more ? ', the most so far' : ''}` : 'nothing starts here'}.`, { depth: first ? 1 : 2, bad, ids: cell.slice(Math.max(0, left), right + 1), trays: length ? tray(KEPT, left + 1, right) : {}, tags: pair.look().tags });
    tape.close(bar);
  }
  return finish(s.slice(...best), every ? '' : 'Right by luck: the middle of it is a letter.');
}
