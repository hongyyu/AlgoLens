/* Longest Repeating Character Replacement, with no drawing in this file. trace(kind, { s, k }) runs the real algorithm and records every step
   on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { window: {}, letter: {}, kinds: {}, right: {} };

const windowJava = kinds => `import java.util.*;

class Solution {
    public int characterReplacement(String s, int k) {§root
        // How often each letter is in the window
        Map<Character, Integer> counts = new HashMap<>();§map
        int left = 0, best = 0;§start
        for (int right = 0; right < s.length(); right++) {§loop
            counts.merge(s.charAt(right), 1, Integer::sum);§add
${kinds ? `            // Mistake: k is how many letters can be replaced, and not how many kinds of them
            while (counts.size() - 1 > k) {§while` : `            // All but the most frequent letter have to be replaced
            while (right - left + 1 - Collections.max(counts.values()) > k) {§while`}
                char c = s.charAt(left++);§left
                if (counts.merge(c, -1, Integer::sum) == 0) counts.remove(c);§less
            }
            best = Math.max(best, right - left + 1);§best
        }
        return best;§ret
    }
}`;
const letterJava = `class Solution {
    public int characterReplacement(String s, int k) {§root
        int best = 0;§zero
        // Which letter is there in the end? Try each of them
        for (char c = 'A'; c <= 'Z'; c++) {§letter
            if (s.indexOf(c) < 0) continue;§skip
            int left = 0, others = 0;§start
            for (int right = 0; right < s.length(); right++) {§loop
                if (s.charAt(right) != c) others++;§add
                while (others > k) {§while
                    if (s.charAt(left++) != c) others--;§left
                }
                best = Math.max(best, right - left + 1);§best
            }
        }
        return best;§ret
    }
}`;
const rightJava = `class Solution {
    public int characterReplacement(String s, int k) {§root
        int best = 0;§zero
        for (int left = 0; left < s.length(); left++) {§from
            // Mistake: letters on the left of the first one could be replaced too
            int right = left, others = 0;§start
            while (right < s.length() && (s.charAt(right) == s.charAt(left) || others < k)) {§loop
                if (s.charAt(right++) != s.charAt(left)) others++;§add
            }
            best = Math.max(best, right - left);§best
        }
        return best;§ret
    }
}`;
const listing = kind => javaLines(kind === 'letter' ? letterJava : kind === 'right' ? rightJava : windowJava(kind === 'kinds'));

const howMany = (text, c) => text.split(c).length - 1;
// the letter that is there most often. If two are, it is the one that comes first
const topOf = text => [...text].reduce((top, c) => howMany(text, c) > howMany(text, top) ? c : top, text[0]);
// the longest window in which all but k letters are the same, [from, to] with to not in it
function longestOf(s, k) {
  let found = [0, 0];
  for (let from = 0; from < s.length; from++) for (let to = from + 1; to <= s.length; to++) { const text = s.slice(from, to); if (text.length - howMany(text, topOf(text)) <= k && to - from > found[1] - found[0]) found = [from, to]; }
  return found;
}
// how long the longest window is with at most so many other kinds of letters
const withKinds = (s, k) => { let best = 0; for (let from = 0, to = 1; to <= s.length; to++) { while (new Set(s.slice(from, to)).size - 1 > k) from++; best = Math.max(best, to - from); } return best; };

function trace(kind, { s, k }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = s.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, mapped = kind === 'window' || kind === 'kinds', all = tape.open(IN, 0), found = longestOf(s, k), want = found[1] - found[0], names = [...new Set(s)], astray = kind === 'kinds' && withKinds(s, k) !== want;
  const cell = [...s].map((c, col) => tape.add(c, { col })), pair = makePair(tape, 0, cell, { ...WINDOW, right: LESS }), map = mapped ? makeMap(tape, 1) : null, cells = mapped ? null : makeCells(tape, 1, ['letter', '', 'others', 'k']);
  const board = { sheets: [{ name: 's', cols: n, index: true }, { start: 1, ...mapped ? { name: 'counts', cols: names.length + 1, rows: 2, pitch: 1.15, print: [[0, 'letter', 0], [0, 'count', 1]] } : cells.sheet }] };
  let done = 0, moves = 0, whole = n;
  const step = (lines, say, more) => snap(lines, say, { done, best: pair.best, ...pair.look(), ...more }), window = () => cell.slice(pair.left, pair.right + 1), inside = () => s.slice(pair.left, pair.right + 1), letters = m => count(m, 'letter');
  // the letter that stays is blue, and those that have to be replaced are amber
  const paint = top => { pair.paint(); window().forEach((id, i) => { if (s[pair.left + i] !== top) at[id].lane = NOW; }); if (map) for (const key of map.keys()) for (const id of map.ids(key)) at[id].lane = key === top ? KEPT : NOW; };
  const note = () => { vars.start = `left = ${pair.left}, best = ${pair.best}`; };
  const measure = () => { const more = pair.keep(); note(); return `${letters(pair.size)}${more ? ', the most so far' : ''}`; };
  function finish(good) {
    const { best } = pair, right = best === want, shown = kind === 'window' || kind === 'letter' ? pair.kept : found, text = s.slice(...shown), top = topOf(text), others = text.length - howMany(text, top);
    for (const key of ['loop', 'start', 'letter', 'from']) delete vars[key];
    vars.ret = `${best}`;
    const ids = pair.only(shown);
    cell.slice(...shown).forEach((id, i) => { if (text[i] !== top) Object.assign(at[id], { text: top, lane: NOW }); });
    if (map) map.all.forEach(id => { at[id].lane = DONE; }); else cells.hide('letter', 'others', 'k');
    step(['ret'], `${right ? good : `Wrong answer: ${w(BAD, best)}.`} ${others ? `With ${w(NOW, letters(others))} replaced, ${w(KEPT, `${want} ${top}s`)} stand in a row.` : `${want > 1 ? `${w(KEPT, `${want} ${top}s`)} stand` : `One ${w(KEPT, top)} stands`} ${want > 1 ? 'in a row' : 'there'}, and nothing has to be replaced.`}`, { bad: !right, ...ids });
    tape.close(all);
    return { kind, s, k, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: best, right, moves, whole };
  }

  pair.to({ right: -1 });
  step(['root'], `How many equal letters can stand in a row if ${k > 1 ? `up to ${k} letters` : 'one letter'} can be replaced?`);

  if (kind === 'right') {
    // the first start from which a longest window is missed: it would have to begin further left
    const top = topOf(s.slice(...found)), late = s.indexOf(top, found[0]), reach = from => { let to = from, others = 0; while (to < n && (s[to] === s[from] || others < k)) if (s[to++] !== s[from]) others++; return to; }, best = Math.max(...[...s].map((_, i) => reach(i) - i));
    cells.set('k', k, DONE);
    for (let i = 0; i < n; i++) {
      const c = s[i], to = reach(i), others = to - i - howMany(s.slice(i, to), c), bad = best < want && i === late, bar = tape.open(bad ? BAD : KEPT, 1);
      done = i + 1; moves += to - i;
      pair.to({ left: i, right: to - 1 });
      paint(c);
      cells.set('letter', c, KEPT); cells.set('others', others, others ? NOW : IN);
      vars.from = `left = ${i}`; vars.start = `right = ${to}, others = ${others}`;
      const more = pair.keep(), before = late - found[0];
      if (bad) for (let j = found[0]; j < late; j++) at[cell[j]].lane = BAD;
      step(['best', 'loop', 'from'], bad ? `From place ${i}, it comes to ${letters(pair.size)}. But the ${before > 1 ? `${before} letters` : 'letter'} ${w(BAD, 'before it')} could be replaced too.`
        : `With ${w(KEPT, c)} from place ${i} on, ${others ? `and ${w(NOW, letters(others))} replaced, ` : ''}it comes to ${letters(pair.size)}${more ? ', the most so far' : ''}.`, { bad });
      tape.close(bar);
    }
    return finish('Right by luck: nothing was missed.');
  }

  if (kind === 'letter') {
    const sorted = names.toSorted();
    whole = sorted.length;
    cells.set('k', k, DONE);
    for (const c of sorted) {
      const bar = tape.open(KEPT, 1);
      let others = 0, first = true;
      done++;
      vars.letter = `c = ${c}`;
      pair.to({ left: 0, right: -1 });
      cells.set('letter', c, KEPT);
      for (let i = 0; i < n; i++) {
        const same = s[i] === c, part = tape.open(KEPT, 2), show = () => { paint(c); cells.set('others', others, others ? NOW : IN); vars.loop = `right = ${i}, others = ${others}`; };
        moves++;
        if (!same) others++;
        pair.right = i;
        show();
        const over = others > k, size = over ? note() : measure();
        if (over) part.lane = NOW;
        step([...same ? [] : ['add'], ...over ? ['while'] : ['best'], 'loop', ...first ? ['letter'] : []], `${first ? `Now for ${w(KEPT, c)}. ` : ''}${same ? `${w(KEPT, c)} joins.` : `${w(NOW, s[i])} joins${over ? ', and that is' : ' and has to be replaced.'}`}${over ? ` ${others} to replace, one too many.` : ` That makes ${size}.`}`, { depth: first ? 1 : 2, ids: window() });
        first = false;
        while (others > k) {
          const gone = s[pair.left];
          if (gone !== c) others--;
          pair.left++; moves++;
          show();
          const still = others > k;
          if (still) note(); else measure();
          step(['left', 'while', ...still ? [] : ['best']], gone === c ? `${gone} leaves on the left, but that is not one to replace.` : `${gone} leaves on the left, so only ${k} ${k === 1 ? 'has' : 'have'} to be replaced.`, { depth: 2, ids: cell.slice(pair.left - 1, i + 1) });
        }
        tape.close(part);
      }
      tape.close(bar);
      delete vars.loop;
    }
    return finish('Done.');
  }

  for (let i = 0; i < n; i++) {
    const c = s[i], bar = tape.open(KEPT, 1);
    vars.loop = `right = ${i}`;
    done = i + 1; moves++;
    pair.right = i;
    const ids = map.put(c, (map.get(c) || 0) + 1, map.has(c) ? undefined : cell[i]), state = () => { const text = inside(), top = topOf(text), others = text.length - howMany(text, top); paint(top); return { top, others, over: kind === 'window' ? others > k : map.size - 1 > k }; };
    let { top, others, over } = state();
    const bad = astray && !over && others > k, what = `${others} ${others === 1 ? 'letter is' : 'letters are'} not ${top}`;
    if (over) { bar.lane = NOW; note(); }
    if (bad) { bar.lane = BAD; window().forEach((id, j) => { if (s[pair.left + j] !== top) at[id].lane = BAD; }); }
    const size = over ? '' : measure();
    step(['add', ...over ? ['while'] : ['best'], 'loop'], !i ? `The window starts with ${w(KEPT, c)}, the first letter.` : over ? kind === 'window' ? `${c} joins, but now ${what}. Only ${k} can be replaced.` : `${c} joins, but now there are ${map.size - 1} other kinds. This version allows ${k}.`
      : bad ? `${c} joins, because there ${map.size === 2 ? 'is just one other kind' : `are just ${map.size - 1} other kinds`}. But ${w(BAD, what)}.` : `${w(c === top ? KEPT : NOW, c)} joins. That makes ${size}${others ? `, and ${others} ${others === 1 ? 'is' : 'are'} not ${top}` : ''}.`, { ids: [...window(), ...ids], bad });
    while (over) {
      const gone = s[pair.left], rest = map.get(gone) - 1;
      if (rest) map.put(gone, rest); else map.remove(gone);
      pair.left++; moves++;
      ({ top, others, over } = state());
      if (over) note(); else measure();
      step(['left', 'less', 'while', ...over ? [] : ['best']], kind === 'window' ? `${gone} leaves on the left. ${others ? `Now ${others} ${others === 1 ? 'letter is' : 'letters are'} not ${top}${over ? ', still too many' : ''}` : `Now all of them are ${top}`}.` : `${gone} leaves on the left. ${rest ? `But there ${rest === 1 ? 'is' : 'are'} still ${rest} more` : `Now ${map.size - 1 === 1 ? 'just 1 other kind is' : `${map.size - 1} other kinds are`} left`}.`, { depth: 2, ids: [...cell.slice(pair.left - 1, i + 1), ...map.all] });
    }
    tape.close(bar);
  }
  return finish(kind === 'kinds' ? 'Right by luck: the kinds were few enough.' : 'Done.');
}
