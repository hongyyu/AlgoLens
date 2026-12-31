/* Word Pattern, with no drawing in this file. trace(kind, { pattern, list }) runs the real algorithm on a text of letters and a list of words
   and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { two: {}, last: {}, one: {}, length: {} };

const LENGTH = '        if (words.length != pattern.length()) return false;§length\n';
const twoJava = kind => `import java.util.*;

class Solution {
    public boolean wordPattern(String pattern, String s) {§root
        String[] words = s.split(" ");§split
${kind === 'length' ? '        // Mistake: with more words than letters, nobody looks at the rest\n' : LENGTH}        Map<Character, String> wordOf = new HashMap<>();§wordOf
${kind === 'one' ? '' : '        Map<String, Character> letterOf = new HashMap<>();§letterOf\n'}        for (int i = 0; i < pattern.length()${kind === 'length' ? ' && i < words.length' : ''}; i++) {§loop
            char c = pattern.charAt(i);§read
            if (!wordOf.getOrDefault(c, words[i]).equals(words[i])) return false;§checkWord
${kind === 'one' ? '            // Mistake: nobody looks if another letter has this word already\n' : '            if (letterOf.getOrDefault(words[i], c) != c) return false;§checkLetter\n'}            wordOf.put(c, words[i]);§put
${kind === 'one' ? '' : '            letterOf.put(words[i], c);§back\n'}        }
        return true;§ret
    }
}`;
const lastJava = `import java.util.*;

class Solution {
    public boolean wordPattern(String pattern, String s) {§root
        String[] words = s.split(" ");§split
${LENGTH}        // Where each letter and each word came last
        Map<Character, Integer> lastLetter = new HashMap<>();§wordOf
        Map<String, Integer> lastWord = new HashMap<>();§letterOf
        for (int i = 0; i < words.length; i++) {§loop
            Integer a = lastLetter.put(pattern.charAt(i), i);§a
            Integer b = lastWord.put(words[i], i);§b
            if (!Objects.equals(a, b)) return false;§check
        }
        return true;§ret
    }
}`;
const listing = kind => javaLines(kind === 'last' ? lastJava : twoJava(kind));

/* ---- what each version costs ---- */
const COPY = { worst: 'n', why: 'words is a copy of the n characters of s, cut into pieces. The maps stay small, because there are only 26 letters.' };
const COSTS = {
  two: { time: { worst: 'n', why: 'Cutting s into words reads each of its n characters once. After that, every word and its letter are looked up in the maps.' }, space: COPY },
  last: { time: { worst: 'n', why: 'Cutting s into words reads each of its n characters once. After that, every word and its letter only need to have come last at the same place.' }, space: COPY },
  one: { time: { worst: 'n', why: 'The same as Two maps, but nobody looks up the words.' }, space: COPY },
  length: { time: { worst: 'n', why: 'The same as Two maps. Only one check at the start is missing.' }, space: COPY },
  note: 'Both solutions grow in the same way. They stop at the first word that does not fit, so a wrong pattern is often found early.'
};

// whether every letter stands for one word, and every word for one letter
const fits = (pattern, list) => pattern.length === list.length && list.every((word, i) => list.every((other, k) => (word === other) === (pattern[i] === pattern[k])));

function trace(kind, { pattern, list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, places = kind === 'last', one = kind === 'one', cols = Math.max(pattern.length, list.length, 4) + 1, want = fits(pattern, list), all = tape.open(IN, 0);
  const wide = Math.max(new Set(pattern).size, places ? new Set(list).size : 0, 3) + 1, map = (a, b) => ({ cols: wide, rows: 2, pitch: 1.15, print: [[0, a, 0], [0, b, 1]] }), TEXT = places ? 2 : 1;
  const board = { sheets: [...places ? [{ ...map('letter', 'last'), name: 'lastLetter' }, { ...map('word', 'last'), name: 'lastWord' }] : [{ ...map('letter', 'word'), name: one ? 'wordOf' : undefined }], { cols, rows: 2, pitch: 1.15, print: [[0, 'pattern', 0], [0, 's', 1]] }] };
  const letters = [...pattern].map((c, i) => tape.add(c, { sheet: TEXT, row: 0, col: i + 1 })), words = list.map((word, i) => tape.add(word, { sheet: TEXT, row: 1, col: i + 1 })), n = Math.min(pattern.length, list.length);
  const first = makeMap(tape, 0), second = places ? makeMap(tape, 1) : null, text = map => map.text();
  let done = 0, size = 0;
  const step = (lines, say, more) => snap(lines, say, { done, size, on: TEXT, ...more });
  const paint = i => { [letters, words].forEach(ids => ids.forEach((id, k) => { at[id].lane = k < i ? DONE : k === i ? NOW : IN; })); [first, second].forEach(map => map?.all.forEach(id => { at[id].lane = IN; })); };
  const twin = word => first.keys().find(c => first.get(c) === word);                         // the letter that has this word
  const note = () => { vars.wordOf = text(first); if (places) vars.letterOf = text(second); else if (!one) vars.letterOf = `{${first.keys().map(c => `${first.get(c)}=${c}`).join(', ')}}`; };

  function finish(answer, lines, say, { bar, ...more } = {}) {
    const right = answer === want;
    vars[lines[0]] = `${answer}`;                     // beside the line that returns it
    step(lines, say, { bad: !right, ...more });
    if (bar) tape.close(bar);
    if (!answer) {                                    // what does not fit gets a step of its own, before the answer
      for (const name of ['loop', 'read', 'a', 'b']) delete vars[name];
      step([lines[0]], one ? 'Right by luck: here, one map was enough to see that the text does not fit.' : kind !== 'length' ? 'Done. The answer is false, because the text does not fit the pattern.'
        : pattern.length === list.length ? 'Right by luck: there are as many words as letters.' : 'Right by luck: a pair did not fit before the end came.', more);
    }
    tape.close(all);
    return { kind, pattern, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right };
  }

  step(['root', 'split'], places ? 'If a letter stands for a word, both always come back at the same time.' : one ? 'Every letter stands for a word. This version keeps them in just one map.' : 'Every letter has to stand for one word, and every word for one letter.');
  if (pattern.length !== list.length) {
    const more = pattern.length > list.length, rest = (more ? letters : words).slice(n);
    if (kind !== 'length') {
      rest.forEach(id => { at[id].lane = BAD; });
      return finish(false, ['length'], `There ${pattern.length === 1 ? 'is' : 'are'} ${count(pattern.length, 'letter')} but ${count(list.length, 'word')}, so the ${more ? 'pattern' : 'text'} ${w(BAD, 'does not fit')}.`, { ids: rest });
    }
  }
  note();

  for (let i = 0; i < n; i++) {
    const c = pattern[i], word = list[i], here = [letters[i], words[i]], bar = tape.open(IN, 1);
    paint(i);
    done = i;
    vars.loop = `i = ${i}`;
    const stop = (lines, say, ids) => { bar.lane = BAD; return finish(false, lines, say, { ids: [...here, ...ids], bar }); };
    if (places) {
      const a = first.get(c), b = second.get(word), ids = [...first.ids(c), ...second.ids(word)], both = a === b, was = v => v === undefined ? 'is new' : `was at place ${v} last`;
      vars.a = `a = ${a ?? 'null'}`; vars.b = `b = ${b ?? 'null'}`;
      if (!both) {
        [...here, ...ids].forEach(id => { at[id].lane = BAD; });
        return stop(['check', 'b', 'a', 'loop'], `${w(BAD, c)} ${was(a)}, but ${w(BAD, word)} ${was(b)}. So they ${w(BAD, 'do not go together')}.`, ids);
      }
      const again = a !== undefined, now = [...first.put(c, i, letters[i]), ...second.put(word, i, words[i])];
      size = first.size;
      now.forEach(id => { at[id].lane = again ? KEPT : NOW; });
      bar.lane = again ? KEPT : NOW;
      done = i + 1;
      note();
      step(['check', 'b', 'a', 'loop'], again ? `${w(KEPT, c)} and ${w(KEPT, word)} were both at place ${a} last. So they go together, and now their last place is ${i}.` : `${w(NOW, c)} and ${w(NOW, word)} are both new. Their last place is ${i} now.`, { ids: [...here, ...now], on: 0 });
      delete vars.a; delete vars.b;
      tape.close(bar);
      continue;
    }
    vars.read = `c = '${c}'`;
    const known = first.has(c), old = first.get(c), other = twin(word);
    if (known && old !== word) {
      [...here, ...first.ids(c)].forEach(id => { at[id].lane = BAD; });
      return stop(['checkWord', 'read', 'loop'], `${w(BAD, c)} already stands for ${w(BAD, old)}, but here comes ${w(BAD, word)}. So the text does not fit.`, first.ids(c));
    }
    if (!known && other !== undefined && !one) {
      [...here, ...first.ids(other)].forEach(id => { at[id].lane = BAD; });
      return stop(['checkLetter', 'checkWord', 'read', 'loop'], `${w(BAD, word)} already belongs to ${w(BAD, other)}, but here it comes with ${w(BAD, c)}. So the text does not fit.`, first.ids(other));
    }
    const bad = !known && other !== undefined, ids = first.put(c, word, letters[i]);
    size = first.size;
    done = i + 1;
    ids.forEach(id => { at[id].lane = known ? KEPT : bad ? BAD : NOW; });
    if (bad) { at[words[i]].lane = BAD; at[letters[i]].lane = BAD; first.ids(other).forEach(id => { at[id].lane = BAD; }); }
    bar.lane = known ? KEPT : bad ? BAD : NOW;
    note();
    step(known ? ['checkWord', 'read', 'loop'] : ['put', ...one ? [] : ['back'], 'read', 'loop'], known ? `${w(KEPT, c)} stands for ${w(KEPT, word)}, and that is what comes here too.` : bad ? `${w(BAD, c)} is new, so it stands for ${w(BAD, word)} now. But ${w(BAD, `${other} does too`)}, and nobody looks.`
      : `${w(NOW, c)} and ${w(NOW, word)} are both new, so ${w(NOW, c)} stands for ${w(NOW, word)} now.`, { on: known ? TEXT : 0, ids: [...here, ...ids, ...bad ? first.ids(other) : []], bad });
    tape.close(bar);
  }
  delete vars.loop; delete vars.read;
  paint(n);
  const more = pattern.length !== list.length;
  if (more) { const rest = (pattern.length > list.length ? letters : words).slice(n); rest.forEach(id => { at[id].lane = BAD; }); return finish(true, ['ret', 'loop'], `This version says true. But ${pattern.length > list.length ? `${count(rest.length, 'letter has', 'letters have')} no word` : `${count(rest.length, 'word has', 'words have')} no letter`}, and ${w(BAD, 'nobody saw that')}.`, { ids: rest }); }
  return finish(true, ['ret'], want ? one ? 'Right by luck: no two letters stand for the same word.' : kind === 'length' ? 'Right by luck: there are as many words as letters.' : `Done. ${size === 1 ? 'The letter stands' : 'Every letter stands'} for one word, and every word for one letter.` : `This version says true. But ${w(BAD, 'two letters stand for the same word')}, and that does not fit.`);
}
