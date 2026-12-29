/* Valid Palindrome II, with no drawing in this file. trace(kind, { s }) runs the real algorithm and records every step on a tape from
   ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { both: {}, each: {}, left: {}, next: {} };

const TRY = {
  both: `                // One of these two has to go, so try it without each of them
                return same(s, left + 1, right) || same(s, left, right - 1);§try`,
  left: `                // Mistake: the right one can be the one that is too many
                return same(s, left + 1, right);§try`,
  next: `                // Mistake: one more equal pair does not say which one has to go
                if (s.charAt(left + 1) == s.charAt(right)) return same(s, left + 1, right);§try
                return same(s, left, right - 1);§other`
};
const endsJava = kind => `class Solution {
    public boolean validPalindrome(String s) {§root
        int left = 0, right = s.length() - 1;§start
        while (left < right) {§loop
            if (s.charAt(left) != s.charAt(right)) {§test
${TRY[kind]}
            }
            left++;§next
            right--;
        }
        return true;§yes
    }

    // Is this part of s the same from both sides?
    private boolean same(String s, int left, int right) {§same
        while (left < right) {§while
            if (s.charAt(left++) != s.charAt(right--)) return false;§no
        }
        return true;§fine
    }
}`;
const eachJava = `class Solution {
    public boolean validPalindrome(String s) {§root
        if (same(s)) return true;§whole
        for (int i = 0; i < s.length(); i++) {§loop
            String rest = s.substring(0, i) + s.substring(i + 1);§rest
            if (same(rest)) return true;§yes
        }
        return false;§none
    }

    private boolean same(String s) {
        return new StringBuilder(s).reverse().toString().equals(s);§same
    }
}`;
const listing = kind => javaLines(kind === 'each' ? eachJava : endsJava(kind));

const turned = s => [...s].reverse().join(''), same = s => s === turned(s), without = (s, i) => s.slice(0, i) + s.slice(i + 1);

function trace(kind, { s }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = s.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), out = same(s) ? -1 : [...s].findIndex((_, i) => same(without(s, i))), want = same(s) || out >= 0;
  const cell = [...s].map((c, col) => tape.add(c, { col })), board = { sheets: [{ name: 's', cols: n, index: true }, { name: 'left out', cols: n }] };
  let looks = 0, gone = null;                         // gone is the place of the letter that is left out
  const step = (lines, say, more) => snap(lines, say, { looks, gone: gone === null ? '-' : s[gone], ...more });
  const drop = i => { if (gone !== null) Object.assign(at[cell[gone]], { sheet: 0 }); gone = i; if (i !== null) Object.assign(at[cell[i]], { sheet: 1, lane: DONE }); };
  function finish(answer, lines) {
    const right = answer === want, extra = gone === null && out >= 0 && !same(s) ? out : gone;
    for (const key of Object.keys(vars)) delete vars[key];
    drop(want && !same(s) ? right && gone !== null ? gone : out : null);
    cell.forEach((id, i) => { if (i !== gone) at[id].lane = want ? KEPT : DONE; });
    vars[lines[0]] = `${answer}`;
    const why = !want ? 'Leaving out one letter is not enough.' : same(s) ? 'It is a palindrome as it is.' : `Without ${s[gone]} at place ${gone}, it is a palindrome.`;
    step(lines, right ? `${kind === 'left' ? `Right by luck${want ? same(s) ? ': nothing had to go. ' : ': the left one was too many. ' : '. '}` : kind === 'next' ? `Right by luck${want && !same(s) ? ': the next pair was a good hint. ' : '. '}` : 'Done. '}${why}` : `Wrong answer: ${w(BAD, answer)}. ${why}`, { bad: !right, ids: extra === null ? null : cell });
    tape.close(all);
    return { kind, s, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, looks };
  }

  step(['root'], 'Is it a palindrome, the same from both sides, if at most one letter is left out?');

  if (kind === 'each') {
    const bar = tape.open(same(s) ? KEPT : IN, 1);
    looks++;
    if (same(s)) cell.forEach(id => { at[id].lane = KEPT; });
    step(['whole', 'same'], same(s) ? 'It is the same backwards already.' : `Backwards it is ${turned(s)}, which differs. So each letter is left out in turn.`);
    tape.close(bar);
    if (same(s)) return finish(true, ['whole']);
    for (let i = 0; i < n; i++) {
      const rest = without(s, i), fits = same(rest), bar = tape.open(fits ? KEPT : IN, 1);
      looks++;
      drop(i);
      cell.forEach((id, k) => { at[id].lane = fits ? k === i ? DONE : KEPT : k === i ? NOW : IN; });
      vars.loop = `i = ${i}`; vars.rest = `"${rest}"`;
      step([...fits ? ['yes'] : [], 'rest', 'loop', 'same'], fits ? `Without ${s[i]}, it is ${w(KEPT, rest)}. That is the same backwards.` : `Without ${w(NOW, s[i])}, it is ${rest}. Backwards, that is ${turned(rest)}.`, { ids: [cell[i]] });
      tape.close(bar);
      if (fits) return finish(true, ['yes']);
    }
    return finish(false, ['none']);
  }

  const pair = makePair(tape, 0, cell, { ...CLOSING, before: KEPT, after: KEPT }), names = () => ({ tags: pair.look().tags });
  const note = key => { vars[key] = `left = ${pair.left}, right = ${pair.right}`; };
  const paint = () => { pair.paint(); if (gone !== null) at[cell[gone]].lane = DONE; };
  // goes on from both ends without the letter that is left out, up to the first two that differ
  function attempt(left, right, i) {
    const bar = tape.open(IN, 1);
    drop(i);
    Object.assign(pair, { left, right });
    paint();
    note('same');
    if (left >= right) {
      bar.lane = KEPT;
      cell.forEach((id, k) => { if (k !== i) at[id].lane = KEPT; });
      step(['fine', 'same'], `Without ${s[i]} at place ${i}, no pair is left that could differ. So the rest fits.`, { ids: [cell[i]] });
      tape.close(bar);
      return true;
    }
    let first = true;
    while (pair.left < pair.right) {
      const [a, b] = [s[pair.left], s[pair.right]], fits = a === b;
      looks++;
      note('same');
      paint();
      pair.ids.forEach(id => { at[id].lane = fits ? KEPT : NOW; });
      const last = fits && pair.left + 1 >= pair.right - 1;
      if (last) { bar.lane = KEPT; cell.forEach((id, k) => { if (k !== i) at[id].lane = KEPT; }); } else if (!fits) bar.lane = NOW;
      step([last ? 'fine' : fits ? 'while' : 'no', 'same'], `${first ? `Without ${s[i]} at place ${i}: ` : ''}${w(fits ? KEPT : NOW, a)} and ${w(fits ? KEPT : NOW, b)} are ${fits ? last ? 'equal, and that was the last pair' : 'equal' : 'not equal, so that does not help'}.`, { depth: first ? 1 : 2, ids: pair.ids, ...names() });
      first = false;
      if (!fits) { tape.close(bar); return false; }
      pair.left++; pair.right--;
    }
    tape.close(bar);
    return true;
  }
  while (pair.left < pair.right) {
    const { left, right } = pair, [a, b] = [s[left], s[right]], fits = a === b, bar = tape.open(fits ? KEPT : NOW, 1), astray = kind === 'left' ? want && !same(without(s, left)) : kind === 'next' && want && s[left + 1] === b && !same(without(s, left));
    looks++;
    note('start');
    paint();
    pair.ids.forEach(id => { at[id].lane = fits ? KEPT : NOW; });
    if (fits) {
      step(['next', 'test', 'loop'], `${w(KEPT, a)} and ${w(KEPT, b)} are equal, so both pointers go on.`, { ids: pair.ids, ...names() });
      tape.close(bar);
      pair.left++; pair.right--;
      continue;
    }
    const ahead = s[left + 1] === b, toLeft = kind === 'left' || kind === 'next' && ahead;
    if (astray) { bar.lane = BAD; at[cell[right]].lane = BAD; }
    step([kind === 'next' && !ahead ? 'other' : 'try', 'test', 'loop'], kind === 'both' ? `${w(NOW, a)} and ${w(NOW, b)} are not equal. One of them has to go, so both ways are tried.`
      : astray ? kind === 'left' ? `${w(NOW, a)} and ${b} differ, and this version only leaves out ${a}. But ${w(BAD, `${b} is too many`)}.` : `Next to ${w(NOW, a)} is ${s[left + 1]}, just like on the right. So ${a} is left out. But ${w(BAD, `${b} is too many`)}.`
      : kind === 'left' ? `${w(NOW, a)} and ${w(NOW, b)} are not equal. This version only tries it without the left one.` : ahead ? `Next to ${w(NOW, a)} is ${s[left + 1]}, just like on the right. So this version leaves out ${a}.` : `${w(NOW, a)} and ${w(NOW, b)} differ, and ${s[left + 1]} is next. So this version leaves out the right one.`, { ids: pair.ids, bad: astray, ...names() });
    tape.close(bar);
    const answer = kind === 'both' ? attempt(left + 1, right, left) || attempt(left, right - 1, right) : toLeft ? attempt(left + 1, right, left) : attempt(left, right - 1, right);
    return finish(answer, [kind === 'next' && !ahead ? 'other' : 'try']);
  }
  return finish(true, ['yes']);
}
