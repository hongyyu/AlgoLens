/* Reverse Words in a String II, with no drawing in this file. trace(kind, { s }) runs the real algorithm on the characters of s and records every
   step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { twice: {}, split: {}, last: {}, once: {} };

const twiceJava = kind => `class Solution {
    public void reverseWords(char[] s) {§root
        // Turned around, the words are in the right order, but backwards
        reverse(s, 0, s.length - 1);§whole
${kind === 'once' ? `        // Mistake: the letters of every word are still backwards
    }§end` : `        int start = 0;§start
${kind === 'last' ? `        // Mistake: no space comes after the last word
        for (int end = 0; end < s.length; end++) {§loop
            if (s[end] != ' ') continue;§go` : `        for (int end = 0; end <= s.length; end++) {§loop
            // A word ends before a space, or where the row ends
            if (end < s.length && s[end] != ' ') continue;§go`}
            reverse(s, start, end - 1);§word
            start = end + 1;§next
        }
    }§end`}

    private void reverse(char[] s, int left, int right) {§reverse
        while (left < right) {§while
            char c = s[left];§keep
            s[left++] = s[right];§swap
            s[right--] = c;§swap2
        }
    }
}`;
const splitJava = `class Solution {
    public void reverseWords(char[] s) {§root
        // This makes a copy of every word
        String[] words = new String(s).split(" ");§split
        int next = 0;§start
        for (int i = words.length - 1; i >= 0; i--) {§loop
            for (char c : words[i].toCharArray()) s[next++] = c;§put
            if (next < s.length) s[next++] = ' ';§space
        }
    }§end
}`;
const listing = kind => javaLines(kind === 'split' ? splitJava : twiceJava(kind));

const backwards = text => [...text].reverse().join(''), quoted = (lane, text) => w(lane, `"${text}"`);

function trace(kind, { s }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = s.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), split = kind === 'split', words = s.split(' '), want = words.toReversed().join(' ');
  const shape = c => ({ text: c === ' ' ? '' : c, h: c === ' ' ? .42 : .6 }), cell = [...s].map((c, col) => tape.add(c === ' ' ? '' : c, { col, ...shape(c) }, .6)), now = [...s];
  const board = { sheets: [{ name: 's', cols: n, index: true }, ...split ? [{ name: 'words', cols: n, start: 1 }] : []] };
  let moves = 0, turned = 0;                          // turned says how many words are in their place and the right way round
  const step = (lines, say, more) => snap(lines, say, { moves, turned, ...more }), text = (from, to) => now.slice(from, to).join('');
  function finish(line) {
    const answer = now.join(''), right = answer === want;
    for (const key of Object.keys(vars)) delete vars[key];
    vars[line] = answer;
    cell.forEach((id, i) => { at[id].lane = now[i] === want[i] ? KEPT : BAD; });
    if (split) at.slice(n).forEach(place => { place.gone = true; });
    if (right) turned = words.length;
    const same = words.length > 1 ? 'the first word reads' : 'the word reads';
    step([line], right ? `${kind === 'last' ? `Right by luck: ${same} the same both ways.` : kind === 'once' ? `Right by luck: ${words.length > 1 ? 'every word reads' : 'the word reads'} the same both ways.` : `Done. Now it says ${quoted(KEPT, want)}.`}` : `${w(BAD, 'Wrong answer')}. It should be "${want}".`, { bad: !right, on: 0 });
    tape.close(whole);
    return { kind, s, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, moves };
  }

  step(['root'], words.length > 1 ? 'Put the words in the opposite order, the last one first. Every word itself stays as it is.' : 'There is just one word, so it has to stay as it is.');

  if (split) {
    const copies = [...s].map((c, col) => c === ' ' ? null : tape.copy(cell[col])), from = words.map((_, i) => words.slice(0, i).join(' ').length + (i ? 1 : 0));
    copies.forEach(id => { if (id !== null) Object.assign(at[id], { sheet: 1, gone: false, lane: IN }); });
    vars.split = `${count(words.length, 'word')}`;
    step(['split'], `${words.length > 1 ? 'Every word' : 'The word'} is copied. Now the row can be written once more, from the last word to the first.`, { on: 1, ids: copies.filter(id => id !== null) });
    for (let i = words.length - 1, next = 0; i >= 0; i--) {
      const word = words[i], bar = tape.open(KEPT, 1), ids = copies.slice(from[i], from[i] + word.length), to = next + word.length, places = cell.slice(next, to);
      vars.start = `next = ${next}`; vars.loop = `i = ${i}`;
      at.slice(n).forEach(place => { if (place.lane === NOW) place.lane = DONE; });
      [...word].forEach((c, k) => { now[next + k] = c; Object.assign(at[cell[next + k]], shape(c), { lane: KEPT }); });
      ids.forEach(id => { at[id].lane = NOW; });
      moves += word.length;
      if (to < n) { now[to] = ' '; Object.assign(at[cell[to]], shape(' '), { lane: KEPT }); moves++; }
      turned++;
      step(['put', ...to < n ? ['space'] : [], 'loop', ...next ? [] : ['start']], `${quoted(NOW, word)} goes to ${next === 0 ? 'the front' : `place ${next}`}${to < n ? ', and a space comes after it' : ', up to the end of the row'}.`, { ids: [...ids, ...places], trays: { 0: [[KEPT, next, to, 0]] } });
      next = to + 1;
      tape.close(bar);
    }
    return finish('end');
  }

  const pair = makePair(tape, 0, cell, CLOSING), paint = () => { cell.forEach((id, i) => { at[id].lane = i < done ? KEPT : IN; }); };
  let done = 0;                                       // all words before this place are ready
  // swaps from both ends of a part, and says what is still left of it
  function reverse(left, right, line, first) {
    while (left < right) {
      const [a, b] = [now[left], now[right]], [x, y] = [cell[left], cell[right]], name = (c, first) => c === ' ' ? first ? 'A space' : 'a space' : quoted(NOW, c);
      Object.assign(pair, { left, right });
      vars.reverse = `left = ${left}, right = ${right}`;
      now[left] = b; now[right] = a;
      cell[left] = y; cell[right] = x;
      at[y].col = left; at[x].col = right;
      paint();
      for (let i = line === 'whole' ? 0 : done; i < (line === 'whole' ? n : right + 1); i++) if (i < left || i > right) at[cell[i]].lane = line === 'whole' ? DONE : KEPT;
      [x, y].forEach(id => { at[id].lane = NOW; });
      moves++;
      const { tags, trays } = pair.look();
      step(['swap2', 'swap', 'keep', 'while', line], `${name(a, true)} and ${name(b)} change places${first ? `. Letter by letter, ${line === 'whole' ? 'the whole row' : 'the word'} is turned around` : ''}.`, { depth: first ? 1 : 2, ids: [x, y], tags, trays });
      first = false;
      left++; right--;
    }
    delete vars.reverse;
    return first;
  }

  if (n > 1) { const bar = tape.open(NOW, 1); reverse(0, n - 1, 'whole', true); tape.close(bar); }
  if (kind === 'once') {
    const bad = now.join('') !== want;
    if (bad) cell.forEach((id, i) => { at[id].lane = now[i] === want[i] ? IN : BAD; }); else paint();
    step(['end'], `${words.length > 1 ? 'The words are in order now, and' : 'The row is turned around, and'} this version stops here. ${bad ? `But ${w(BAD, words.length > 1 ? 'their letters are backwards' : 'its letters are backwards')}.` : ''}`.trim(), { bad });
    return finish('end');
  }
  for (let end = 0, start = 0; end <= n; end++) {
    if (end < n && now[end] !== ' ') continue;
    const word = text(start, end), long = word.length > 9, range = { trays: { 0: [[KEPT, start, end, 0]] }, tags: [{ name: 'start', cell: [0, start], side: 'up', lane: NOW, tier: 1 }, ...end < n ? [{ name: 'end', cell: [0, end], side: 'up', lane: NOW }] : []] }, ids = cell.slice(start, end), more = { ids, ...range };
    const missed = kind === 'last' && end === n, bad = missed && word !== backwards(word), bar = tape.open(bad ? BAD : missed ? NOW : KEPT, 1);
    vars.start = `start = ${start}`; vars.loop = `end = ${missed ? n - 1 : end}`;
    paint();
    ids.forEach(id => { at[id].lane = bad ? BAD : NOW; });
    if (missed) {
      step(['go', 'loop'], `No space comes after ${long ? 'the last word' : quoted(bad ? BAD : NOW, word)}, so this version ${bad ? w(BAD, 'never turns it around') : 'does not turn it around'}.`, { ...more, trays: { 0: [[bad ? BAD : KEPT, start, end, 0]] }, bad });
      tape.close(bar);
      break;
    }
    const single = word.length === 1;
    step(['word', 'loop', ...start ? [] : ['start']], `${end < n ? 'A word ends before the space' : 'The last word ends with the row'}${long ? '' : `: ${quoted(NOW, word)}`}. ${single ? 'One letter is the same both ways.' : 'It is turned around as well.'}`, more);
    reverse(start, end - 1, 'word', false);
    turned++;
    done = Math.min(end + 1, n);
    start = end + 1;
    tape.close(bar);
  }
  return finish('end');
}
