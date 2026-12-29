/* Palindromic Substrings, with no drawing in this file. trace(kind, { s }) runs the real algorithm and records every step on a tape from
   ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { grow: {}, each: {}, odd: {}, once: {} };

const growJava = odd => `class Solution {
    public int countSubstrings(String s) {§root
        int count = 0;§zero
${odd ? `        // Mistake: the middle can also lie between two letters
        for (int mid = 0; mid < s.length(); mid++) {§loop
            int left = mid, right = mid;§mid` : `        // The middle is a letter, or it lies between two of them
        for (int mid = 0; mid < 2 * s.length() - 1; mid++) {§loop
            int left = mid / 2, right = left + mid % 2;§mid`}
            while (left >= 0 && right < s.length() && s.charAt(left) == s.charAt(right)) {§while
                // Every time it grows, it is one more
                count++;§count
                left--;§grow
                right++;
            }
        }
        return count;§ret
    }
}`;
const eachJava = once => `${once ? `import java.util.*;

` : ''}class Solution {
    public int countSubstrings(String s) {§root
${once ? `        Set<String> found = new HashSet<>();§zero` : `        int count = 0;§zero`}
        for (int i = 0; i < s.length(); i++) {§loop
            for (int j = i; j < s.length(); j++) {§part
${once ? `                // Mistake: the same text at another place is one more
                if (same(s, i, j)) found.add(s.substring(i, j + 1));§count` : `                if (same(s, i, j)) count++;§count`}
            }
        }
        return ${once ? 'found.size()' : 'count'};§ret
    }

    // Is this part of s the same from both sides?
    private boolean same(String s, int left, int right) {
        while (left < right) {§while
            if (s.charAt(left++) != s.charAt(right--)) return false;§no
        }
        return true;§yes
    }
}`;
const listing = kind => javaLines(kind === 'grow' || kind === 'odd' ? growJava(kind === 'odd') : eachJava(kind === 'once'));

const same = s => s === [...s].reverse().join('');
const partsOf = s => [...s].flatMap((_, i) => Array.from({ length: s.length - i }, (_, k) => s.slice(i, i + k + 1)));

function trace(kind, { s }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = s.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), fits = partsOf(s).filter(same), want = fits.length, grows = kind === 'grow' || kind === 'odd', once = kind === 'once', kinds = [...new Set(fits)];
  const cell = [...s].map((c, col) => tape.add(c, { col: col + (grows ? 1 : 0) })), shift = +grows;
  // how wide the block of a text in the set is
  const wide = text => Math.max(.74, text.length * .215 + .2), room = text => wide(text) + .24, sizes = Math.max(3, kinds.reduce((sum, text) => sum + room(text), 0));
  const board = { sheets: [{ name: 's', cols: n + shift, ...grows ? { print: [...s].map((_, i) => [i + 1, i]) } : { index: true } }, grows ? { name: 'found', cols: n + 1, rows: kind === 'odd' ? 1 : 2, pitch: 1.1, print: [[0, 'on a letter', 0, 1.2], ...kind === 'odd' ? [] : [[0, 'between', 1, 1.2]]] } : once ? { name: 'found', cols: sizes } : { name: 'found', cols: n }] };
  let done = 0, total = 0, looks = 0;                 // total is what this version has counted so far
  const step = (lines, say, more) => snap(lines, say, { done, total, ...more }), tray = (lane, from, to) => ({ 0: [[lane, from + shift, to + shift]] }), many = m => count(m, 'palindrome');
  function finish(good) {
    const right = total === want;
    for (const key of Object.keys(vars)) delete vars[key];
    vars.ret = `${total}`;
    cell.forEach(id => { at[id].lane = DONE; });
    at.forEach(place => { if (place.sheet && !place.gone) place.lane = right ? KEPT : DONE; });
    step(['ret'], right ? `${good} s has ${w(KEPT, many(want))}, counting every place.` : `Wrong answer: ${w(BAD, total)}. s has ${many(want)}, counting every place.`, { bad: !right, on: 1 });
    tape.close(all);
    return { kind, s, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: total, right, looks, whole: kind === 'grow' ? 2 * n - 1 : kind === 'odd' ? n : n * (n + 1) / 2 };
  }

  step(['root'], 'How many parts are the same from both sides? Equal ones at other places count as well.');
  vars.zero = once ? '[]' : 'count = 0';

  if (!grows) {
    // every part of the text, one after another
    const seen = new Map, tally = Array(n).fill(null);
    let col = 0;
    for (let i = 0; i < n; i++) {
      const bar = tape.open(IN, 1);
      let mine = 0;
      vars.loop = `i = ${i}`;
      for (let j = i; j < n; j++) {
        const text = s.slice(i, j + 1), off = [...text].findIndex((c, k) => c !== text[text.length - 1 - k]), yes = off < 0, again = yes && once && seen.has(text), lane = again ? BAD : yes ? KEPT : NOW;
        looks += yes ? text.length >> 1 : off + 1;
        done++;
        vars.part = `j = ${j}`;
        cell.forEach((id, k) => { at[id].lane = k >= i && k <= j ? yes ? lane : k === i + off || k === j - off ? NOW : IN : k < i ? DONE : IN; });
        at.forEach(place => { if (place.sheet && !place.gone) place.lane = DONE; });
        const ids = [];
        if (yes && !again) {
          total++; mine++;
          if (once) { const id = tape.add(text, { sheet: 1, col: col + room(text) / 2 - .5, lane: KEPT }, .5, { w: wide(text), long: Math.max(1, (wide(text) + .02) / .6) }); seen.set(text, id); col += room(text); ids.push(id); }
          else { if (tally[i] === null) tally[i] = tape.add(0, { sheet: 1, col: i }); Object.assign(at[tally[i]], { text: mine, lane: KEPT }); ids.push(tally[i]); }
          bar.lane = bar.lane === BAD ? BAD : KEPT;
        }
        if (again) { at[seen.get(text)].lane = BAD; ids.push(seen.get(text)); bar.lane = BAD; }
        vars.zero = once ? `[${[...seen.keys()].join(', ')}]` : `count = ${total}`;
        step([...yes ? ['count'] : ['no'], 'part', ...j === i ? ['loop'] : []], again ? `${w(BAD, text)} comes again at place ${i}. But the set has it already, so it ${w(BAD, 'is not counted')}.`
          : yes ? `${w(KEPT, text)} ${j === i ? 'alone is always the same from both sides' : 'is the same from both sides'}. That makes ${many(total)}.` : `${text}: ${w(NOW, text[off])} and ${w(NOW, text[text.length - 1 - off])} differ, so it does not count.`, { depth: j === i ? 1 : 2, bad: again, ids: [...cell.slice(i, j + 1), ...ids], trays: tray(lane, i, j + 1) });
      }
      tape.close(bar);
    }
    return finish(once ? 'Right by luck: no palindrome is there twice.' : 'Done.');
  }

  // from every middle to both sides, as long as the two next letters are equal
  const pair = makePair(tape, 0, cell, APART, { col: 1 }), every = kind === 'grow';
  for (let mid = 0; mid < (every ? 2 * n - 1 : n); mid++) {
    const i = every ? mid >> 1 : mid, between = every && mid % 2 === 1, bar = tape.open(IN, 1), where = between ? `Between the places ${i} and ${i + 1}` : `Around ${s[i]} at place ${i}`;
    let left = i, right = i + +between, mine = 0, id = null, first = true;
    done++;
    vars.loop = `mid = ${mid}`;
    at.forEach(place => { if (place.sheet && !place.gone) place.lane = DONE; });
    const counts = () => { mine++; total++; if (id === null) id = tape.add(0, { sheet: 1, row: +between, col: i + 1 + (between ? .5 : 0) }); Object.assign(at[id], { text: mine, lane: KEPT }); vars.zero = `count = ${total}`; bar.lane = KEPT; };
    while (left >= 0 && right < n && s[left] === s[right]) {
      if (left < right) looks++;
      counts();
      pair.to({ left, right });
      pair.ids.forEach(id => { at[id].lane = KEPT; });
      vars.mid = `left = ${left}, right = ${right}`;
      const text = s.slice(left, right + 1), c = s[left], alone = left === right;
      step(['count', 'grow', 'while', ...first ? ['mid', 'loop'] : []], alone ? `${where}: ${w(KEPT, c)} alone is one. That makes ${many(total)}.` : `${first ? `${where}: ` : ''}${w(KEPT, c)} and ${w(KEPT, c)} ${between && first ? 'are' : 'beside it are'} equal, so ${text} is one more. That makes ${total}.`, { depth: first ? 1 : 2, ids: [...cell.slice(left, right + 1), id], trays: tray(KEPT, left, right + 1), tags: pair.look().tags });
      first = false;
      left--; right++;
    }
    // it stops at two letters that differ, or at an end of the text
    const inside = left >= 0 && right < n, twin = !every && i + 1 < n && s[i] === s[i + 1];
    if (inside) looks++;
    pair.to({ left, right });
    vars.mid = `left = ${left}, right = ${right}`;
    if (twin) { bar.lane = BAD; at[cell[i]].lane = at[cell[i + 1]].lane = BAD; }
    const why = inside ? `${w(NOW, s[left])} and ${w(NOW, s[right])}${first ? '' : ' come next, and they'} differ` : `${first ? 'n' : 'N'}othing stands ${left < 0 ? right >= n ? 'beside it' : 'on its left' : 'on its right'}`;
    step(['while', ...first ? ['mid', 'loop'] : []], twin ? `But the middle can also lie ${w(BAD, 'between')} the places ${i} and ${i + 1}: ${w(BAD, s.slice(i, i + 2))} ${w(BAD, 'is never counted')}.` : first ? `${where}: ${why}, so there is none.` : `${why}, so this middle has ${count(mine, 'palindrome')}.`, { depth: first ? 1 : 2, bad: twin, ids: cell.slice(Math.max(0, left), right + 1), trays: mine ? tray(KEPT, left + 1, right) : {}, tags: pair.look().tags });
    tape.close(bar);
  }
  return finish(every ? 'Done.' : 'Right by luck: no two neighbours are equal.');
}
