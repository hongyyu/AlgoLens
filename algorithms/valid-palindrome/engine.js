/* Valid Palindrome, with no drawing in this file. trace(kind, { s }) runs the real algorithm and records every step on a tape from
   ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { ends: {}, clean: {}, caps: {}, spaces: {} };

const endsJava = kind => `class Solution {
    public boolean isPalindrome(String s) {§root
        int left = 0, right = s.length() - 1;§start
        while (left < right) {§loop
            char a = s.charAt(left), b = s.charAt(right);
${kind === 'spaces' ? `            // Mistake: commas and other signs do not count either
            if (a == ' ') left++;§left
            else if (b == ' ') right--;§right` : `            // Only letters and numbers count
            if (!Character.isLetterOrDigit(a)) left++;§left
            else if (!Character.isLetterOrDigit(b)) right--;§right`}
${kind === 'caps' ? `            // Mistake: here, N and n are the same letter
            else if (a != b) return false;§no` : `            else if (Character.toLowerCase(a) != Character.toLowerCase(b)) return false;§no`}
            else {
                left++;§both
                right--;
            }
        }
        return true;§yes
    }
}`;
const cleanJava = `class Solution {
    public boolean isPalindrome(String s) {§root
        StringBuilder clean = new StringBuilder();§clean
        for (char c : s.toCharArray()) {§loop
            // Only letters and numbers count, and capital ones become small
            if (Character.isLetterOrDigit(c)) clean.append(Character.toLowerCase(c));§add
        }
        String forward = clean.toString(), back = clean.reverse().toString();§turn
        return forward.equals(back);§ret
    }
}`;
const listing = kind => javaLines(kind === 'clean' ? cleanJava : endsJava(kind));

const counts = c => /[a-zA-Z0-9]/.test(c), cleaned = s => [...s].filter(counts).join('').toLowerCase(), turned = s => [...s].reverse().join('');

function trace(kind, { s }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = s.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), text = cleaned(s), want = text === turned(text), copied = kind === 'clean';
  const cell = [...s].map((c, col) => tape.add(c === ' ' ? '' : c, { col }, counts(c) ? .6 : .42)), size = Math.max(1, text.length);
  const cells = copied ? null : makeCells(tape, 1, ['a', 'b']), rows = copied ? [[], []] : [];
  const board = { close: 20, sheets: [{ name: 's', cols: n, index: true }, ...copied ? [{ name: 'forward', cols: size, start: 1 }, { name: 'back', cols: size, start: 2 }] : [{ ...cells.sheet, start: 1 }]] };
  let read = 0, pairs = 0;
  const step = (lines, say, more) => snap(lines, say, { read, pairs, ...more }), named = c => c === ' ' ? 'a space' : `"${c}"`;
  const end = (answer, more) => { tape.close(all); return { kind, s, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right: answer === want, pairs, read, ...more }; };
  const short = text.length > 16 ? 'the text' : `"${text}"`;

  step(['root'], 'Does it read the same from both sides, if only letters and numbers count?');

  if (copied) {
    const bar = tape.open(IN, 1);
    [...s].forEach((c, i) => { if (counts(c)) { const id = tape.copy(cell[i], c.toLowerCase()); Object.assign(at[id], { sheet: 1, col: rows[0].length, gone: false, lane: IN }); rows[0].push(id); } });
    cell.forEach((id, i) => { at[id].lane = counts(s[i]) ? IN : DONE; });
    read = n;
    vars.clean = text.length > 14 ? `${text.length} characters` : `"${text}"`;
    step(['add', 'loop', 'clean'], !text ? 'There is no letter and no number at all, so nothing is left.' : text.length === n ? 'Everything counts. Capital letters become small ones.' : `${n - text.length} of the ${n} characters do not count, so they stay out. Capital letters become small ones.`, { on: 1, ids: rows[0] });
    tape.close(bar);
    const turn = tape.open(IN, 1);
    rows[0].forEach((id, i) => { const back = tape.copy(id); Object.assign(at[back], { sheet: 2, col: text.length - 1 - i, gone: false }); rows[1].unshift(back); });
    step(['turn'], text ? 'The same once more, but backwards.' : 'Backwards, nothing is still nothing.', { on: 2, ids: rows.flat() });
    tape.close(turn);
    const check = tape.open(want ? KEPT : NOW, 1), back = turned(text), off = [...text].findIndex((c, i) => c !== back[i]);
    rows.forEach(row => row.forEach((id, i) => { at[id].lane = off < 0 || i < off ? KEPT : i === off ? NOW : IN; }));
    pairs = off < 0 ? text.length : off;
    step(['ret'], off < 0 ? text ? 'Every letter has the same one in front of it.' : 'So both are equal.' : `At place ${off}, one has ${w(NOW, text[off])} and the other one ${w(NOW, back[off])}.`, { on: 2, ids: off < 0 ? rows.flat() : [rows[0][off], rows[1][off]] });
    tape.close(check);
    vars.ret = `${want}`;
    step(['ret'], want ? `Done. ${`${text ? short : 'An empty text'} is the same backwards`}, so it is a palindrome.` : `Done. ${short} is not the same backwards, so it is no palindrome.`, { on: 1 });
    return end(want);
  }

  const pair = makePair(tape, 0, cell, { ...CLOSING, before: KEPT, after: KEPT }), skips = c => kind === 'spaces' ? c === ' ' : !counts(c), equal = (a, b) => kind === 'caps' ? a === b : a.toLowerCase() === b.toLowerCase();
  const paint = () => { pair.paint(); cell.forEach((id, i) => { if (skips(s[i]) && (i < pair.left || i > pair.right)) at[id].lane = DONE; }); };
  const names = () => ({ tags: pair.look().tags }), note = () => { vars.start = `left = ${pair.left}, right = ${pair.right}`; };
  function finish(answer) {
    const right = answer === want, off = [...text].findIndex((c, i) => c !== turned(text)[i]);
    delete vars.start;
    cells.hide('a', 'b');
    vars[answer ? 'yes' : 'no'] = `${answer}`;
    step([answer ? 'yes' : 'no'], right ? `${!text && (kind === 'caps' || kind === 'spaces') ? 'Right by luck: ' : kind === 'caps' ? 'Right by luck: capitals made no difference. ' : kind === 'spaces' ? 'Right by luck: other signs made no difference. ' : 'Done. '}${want ? !text ? `${kind === 'caps' || kind === 'spaces' ? 't' : 'T'}here is no letter and no number at all, and that is a palindrome.` : 'All pairs were equal, so it is a palindrome.' : 'These two are not equal, so it is no palindrome.'}`
      : `Wrong answer: ${w(BAD, answer)}. ${want ? `${text ? short : 'An empty text'} is the same backwards.` : `${short} is not the same backwards, because of ${text[off]} and ${turned(text)[off]}.`}`, { bad: !right, tags: want || !right ? [] : pair.look().tags });
    return end(answer);
  }
  // whether a pair that this version compares decides something wrong
  const answer = (() => { let l = 0, r = n - 1; while (l < r) if (skips(s[l])) l++; else if (skips(s[r])) r--; else if (!equal(s[l++], s[r--])) return false; return true; })(), astray = answer !== want;
  while (pair.left < pair.right) {
    const { left, right } = pair, [a, b] = [s[left], s[right]], bar = tape.open(IN, 1);
    vars.loop = `a = '${a}', b = '${b}'`;
    note();
    paint();
    if (skips(a) || skips(b)) {
      const first = skips(a), c = first ? a : b;
      read++;
      cells.hide('a', 'b');
      step([first ? 'left' : 'right', 'loop', 'start'], `${c === ' ' ? 'A space does not count' : `${named(c)} is no letter and no number`}, so ${first ? `left goes to ${left + 1}` : `right goes to ${right - 1}`}.`, { ids: [cell[first ? left : right]], ...names() });
      if (first) pair.left++; else pair.right--;
      tape.close(bar);
      continue;
    }
    const same = equal(a, b), bad = astray && !same, show = kind === 'caps' ? c => c : c => c.toLowerCase(), sign = [a, b].find(c => !counts(c)), plain = c => counts(c) ? c : named(c);
    read += 2;
    bar.lane = same ? KEPT : bad ? BAD : NOW;
    for (const [name, c] of [['a', a], ['b', b]]) cells.set(name, show(c), bar.lane);
    pair.ids.forEach(id => { at[id].lane = bar.lane; });
    if (same) pairs++;
    step([same ? 'both' : 'no', 'loop', 'start'], same ? `${w(KEPT, plain(a))} and ${w(KEPT, plain(b))} are ${a === b ? 'equal' : 'the same letter'}, so both pointers go on.`
      : bad ? kind === 'caps' ? `${w(BAD, a)} and ${w(BAD, b)} are not equal in this version. But they are ${w(BAD, 'the same letter')}.` : `${w(BAD, named(sign))} ${w(BAD, 'does not count')}, but this version compares it with ${named(sign === a ? b : a)}.` : `${w(NOW, plain(a))} and ${w(NOW, plain(b))} are not equal.`, { ids: [...pair.ids, cells.ids.a, cells.ids.b], ...names(), bad });
    tape.close(bar);
    if (!same) return finish(false);
    pair.left++; pair.right--;
  }
  delete vars.loop;
  paint();
  cell.forEach((id, i) => { at[id].lane = skips(s[i]) ? DONE : KEPT; });
  read = n;
  return finish(true);
}
