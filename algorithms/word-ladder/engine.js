/* Word Ladder, with no drawing in this file. trace(kind, { begin, end, list }) runs the real algorithm on two words and the list of words between them,
   and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { queue: {}, both: {}, deep: {}, count: {} };

const queueJava = kind => `import java.util.*;

class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {§root
        Set<String> left = new HashSet<>(wordList);§left
        left.remove(beginWord);§gone
        Queue<String> queue = new ArrayDeque<>();§queue
        queue.add(beginWord);§first
${kind === 'count' ? `        // Mistake: these are the steps between the words, and there is always one word more
        for (int length = 0; !queue.isEmpty(); length++) {§loop` : '        for (int length = 1; !queue.isEmpty(); length++) {§loop'}
            for (int size = queue.size(); size > 0; size--) {§for
                String word = queue.remove();§take
                if (word.equals(endWord)) return length;§ret
                char[] letters = word.toCharArray();§letters
                for (int i = 0; i < letters.length; i++) {§each
                    for (char c = 'a'; c <= 'z'; c++) {§try
                        letters[i] = c;
                        String next = new String(letters);§next
                        // Whatever joins the queue is not left any more, so nothing joins twice
                        if (left.remove(next)) queue.add(next);§add
                    }
                    letters[i] = word.charAt(i);§back
                }
            }
        }
        return 0;§none
    }
}`;
const bothJava = `import java.util.*;

class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {§root
        Set<String> left = new HashSet<>(wordList);§left
        if (!left.contains(endWord)) return 0;§missing
        Set<String> near = Set.of(beginWord), far = Set.of(endWord);§ends
        for (int length = 2; !near.isEmpty(); length++) {§loop
            left.removeAll(near);§gone
            Set<String> found = new HashSet<>();§found
            for (String word : near) {§take
                char[] letters = word.toCharArray();§letters
                for (int i = 0; i < letters.length; i++) {§each
                    for (char c = 'a'; c <= 'z'; c++) {§try
                        letters[i] = c;
                        String next = new String(letters);§next
                        if (far.contains(next)) return length;§ret
                        if (left.contains(next)) found.add(next);§add
                    }
                    letters[i] = word.charAt(i);§back
                }
            }
            // The side with fewer words goes on
            near = found.size() <= far.size() ? found : far;§swap
            far = near == found ? far : found;§other
        }
        return 0;§none
    }
}`;
const deepJava = `import java.util.*;

class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {§root
        Set<String> left = new HashSet<>(wordList);§left
        left.remove(beginWord);§gone
        return walk(beginWord, endWord, left, 1);§first
    }

    private int walk(String word, String endWord, Set<String> left, int length) {§walk
        if (word.equals(endWord)) return length;§ret
        char[] letters = word.toCharArray();§letters
        for (int i = 0; i < letters.length; i++) {§each
            for (char c = 'a'; c <= 'z'; c++) {§try
                letters[i] = c;
                String next = new String(letters);§next
                if (!left.remove(next)) continue;§skip
                int found = walk(next, endWord, left, length + 1);§go
                // Mistake: the ladder that is found first need not be the shortest
                if (found > 0) return found;§found
            }
            letters[i] = word.charAt(i);§back
        }
        return 0;§none
    }
}`;
const listing = kind => javaLines(kind === 'both' ? bothJava : kind === 'deep' ? deepJava : queueJava(kind));

// where two words differ, if that is in one letter only, and the order in which Java comes to the words beside one
const differ = (a, b) => { const places = [...a].flatMap((c, i) => c === b[i] ? [] : [i]); return a.length === b.length && places.length === 1 ? places[0] : -1; };
const nextTo = (word, words) => words.filter(other => differ(word, other) >= 0).sort((a, b) => differ(word, a) - differ(word, b) || (a < b ? -1 : 1));

function trace(kind, { begin, end, list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), both = kind === 'both', deep = kind === 'deep', off = kind === 'count', words = [...new Set([begin, ...list])], links = words.flatMap((a, i) => words.slice(i + 1).flatMap((b, k) => differ(a, b) >= 0 ? [[i, i + 1 + k]] : []));
  // the number of every word on the shortest ladder to it, and those before it
  const real = new Map([[begin, 1]]); { const wait = [begin]; for (const word of wait) for (const other of nextTo(word, words)) if (!real.has(other)) { real.set(other, real.get(word) + 1); wait.push(other); } }
  const want = list.includes(end) && real.has(end) ? real.get(end) : 0, level = i => real.get(words[i]) || 0, forward = links.flatMap(([a, b]) => level(a) === level(b) ? [] : [level(a) < level(b) ? [a, b] : [b, a]]);
  const graph = makeGraph(tape, 0, words, links, { seats: seatGraph(words.length, links, { forward }) }), idOf = word => graph.ids[words.indexOf(word)], queue = deep ? null : makeQueue(tape, 1);
  const board = { sheets: [{ name: 'words', ...graph.room }, ...deep ? [] : [{ name: both ? 'near' : 'queue', cols: 2, start: 1 }]] }, tags = [{ name: 'begin', id: idOf(begin), side: 'up', lane: IN }, ...words.includes(end) ? [{ name: 'end', id: idOf(end), side: 'up', lane: IN }] : []];
  const from = new Map([[begin, null]]), after = new Map, trail = new Map, done = new Set;
  let length = 0;
  const pair = (a, b) => [words.indexOf(a), words.indexOf(b)].sort((x, y) => x - y).join(' '), step = (lines, say, more) => snap(lines, say, { done: done.size, length, tags, edges: graph.lines((a, b) => trail.get(`${a} ${b}`) ?? IN), ...more }), listed = all => all.map(word => w(KEPT, word)).join(' ');
  function finish(answer, lines, path = []) {
    for (const key of Object.keys(vars)) delete vars[key];
    const right = answer === want;
    trail.clear();
    words.forEach(word => { at[idOf(word)].lane = path.includes(word) ? right ? KEPT : BAD : done.has(word) ? DONE : IN; });
    path.forEach((word, i) => { if (i) trail.set(pair(path[i - 1], word), right ? KEPT : BAD); });
    vars[lines[0]] = `${answer}`;
    length = answer;
    step(lines, right ? answer ? `${deep ? 'Right by luck: the first ladder was a shortest one. ' : 'Done. '}The shortest ladder has ${w(KEPT, count(answer, 'word'))}.` : `${deep || off ? 'Right by luck: no' : 'Done. No'} ladder leads to ${end}${list.includes(end) ? '' : ', because it is not in the list'}. The answer is 0.`
      : off ? `Wrong answer: ${w(BAD, answer)}. That is the number of steps, but the ladder has ${want} words.` : `Wrong answer: this ladder has ${w(BAD, count(answer, 'word'))}, but the shortest one has ${want}.`, { bad: !right, ids: path.length ? path.map(idOf) : null });
    tape.close(whole);
    if (queue) board.sheets[1].cols = Math.max(2, queue.most);
    return { kind, begin, end, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, seen: done.size };
  }
  const pathTo = (word, way) => word ? [...pathTo(way.get(word), way), word] : [];

  step(['root'], `A line joins words that differ in one letter. Which ladder from ${begin} to ${end} is the shortest?`);

  if (deep) {
    const path = [], left = new Set(list.filter(word => word !== begin)), firstOne = () => { const seen = new Set([begin]), go = (word, n) => { if (word === end) return n; for (const next of nextTo(word, list)) if (!seen.has(next)) { seen.add(next); const found = go(next, n + 1); if (found) return found; } return 0; }; return go(begin, 1); }, answer = firstOne();
    let bar = null, told = false;
    const show = () => { vars.left = `[${[...left].sort().join(', ')}]`; };
    const walk = word => {
      if (bar) tape.close(bar);
      const before = path.at(-1), number = path.length + 1, late = answer !== want && !told && number > real.get(word);
      bar = tape.open(late ? BAD : NOW, 1);
      told ||= late;
      left.delete(word);
      path.forEach(other => { at[idOf(other)].lane = KEPT; });
      path.push(word);
      done.add(word);
      if (before) trail.set(pair(before, word), KEPT);
      at[idOf(word)].lane = late ? BAD : NOW;
      length = number;
      vars.walk = `word = ${word}, length = ${number}`;
      show();
      step([...word === end ? ['ret'] : [], 'walk', ...before ? ['go', 'next', 'each'] : ['first']], late ? `${w(BAD, word)} becomes word number ${number} here. But a shorter ladder gets there ${w(BAD, `with ${real.get(word)} words`)}.` : before ? `${w(NOW, word)} differs from ${w(KEPT, before)} in one letter, so the walk goes on there. It is word number ${number}.` : `The walk starts at ${w(NOW, word)}, and always goes on to the first word that fits.`, { ids: [idOf(word), ...before ? [idOf(before)] : []], bad: late });
      if (word === end) return true;
      for (const next of nextTo(word, words)) if (left.has(next) && walk(next)) return true;
      path.pop();
      at[idOf(word)].lane = DONE;
      const back = path.at(-1);
      if (back) { trail.set(pair(back, word), DONE); at[idOf(back)].lane = NOW; vars.walk = `word = ${back}, length = ${path.length}`; }
      step(['none', 'each'], back ? `No word that is left fits after ${word}, so the walk goes back to ${w(NOW, back)}.` : `No word that is left fits after ${word}, so the walk ends.`, { depth: 2, ids: [idOf(word), ...back ? [idOf(back)] : []] });
      return false;
    };
    const arrived = walk(begin);
    tape.close(bar);
    return finish(arrived ? path.length : 0, [arrived ? 'ret' : 'none'], arrived ? [...path] : []);
  }

  const left = new Set(list.filter(word => both || word !== begin));
  if (both) {
    if (!list.includes(end)) return finish(0, ['missing']);
    let sides = [{ words: [begin], way: from }, { words: [end], way: after }];
    after.set(end, null);
    const show = () => { vars.ends = `near = [${sides[0].words.join(', ')}], far = [${sides[1].words.join(', ')}]`; vars.left = `[${[...left].sort().join(', ')}]`; };
    // the queue holds the words of the side that goes on
    const fill = () => { while (queue.size) queue.shift(); sides[0].words.forEach(word => queue.push(idOf(word), word, { lane: KEPT })); }, paint = () => { words.forEach(word => { at[idOf(word)].lane = sides.some(side => side.words.includes(word)) ? KEPT : done.has(word) ? DONE : IN; }); };
    let bar = tape.open(KEPT, 1);
    fill(); paint(); show();
    length = 2;
    step(['ends', 'left'], `One search starts at ${w(KEPT, begin)} and another one at ${w(KEPT, end)}. In the middle, they meet.`, { ids: [idOf(begin), idOf(end)] });
    tape.close(bar);
    for (; sides[0].words.length; length++) {
      const [near, far] = sides, found = [], way = new Map;
      let meet = null;
      near.words.forEach(word => { left.delete(word); });
      for (const word of near.words) for (const next of nextTo(word, words)) { if (far.words.includes(next)) { meet ||= [word, next]; } else if (left.has(next) && !way.has(next)) { way.set(next, word); found.push(next); } }
      bar = tape.open(NOW, 1);
      near.words.forEach(word => done.add(word));
      paint();
      near.words.forEach(word => { at[idOf(word)].lane = NOW; });
      queue.items.forEach(({ id }) => { at[id].lane = NOW; });
      vars.loop = `length = ${length}`;
      show();
      if (meet) {
        const [a, b] = meet, [first, second] = near.way === from ? [a, b] : [b, a];
        trail.set(pair(a, b), NOW);
        step(['ret', 'next', 'try', 'each', 'take', 'loop'], `${w(NOW, a)} and ${w(KEPT, b)} differ in one letter, so the two searches meet.`, { ids: [idOf(a), idOf(b)] });
        tape.close(bar);
        far.words.forEach(word => done.add(word));
        return finish(length, ['ret'], [...pathTo(first, from), ...pathTo(second, after).reverse()]);
      }
      found.forEach(next => { near.way.set(next, way.get(next)); at[idOf(next)].lane = KEPT; trail.set(pair(way.get(next), next), KEPT); });
      const go = near.words.length === 1 ? `${w(NOW, near.words[0])} goes` : `${near.words.map(word => w(NOW, word)).join(' ')} go`;
      vars.found = `[${found.join(', ')}]`;
      step([...found.length ? ['add', 'next'] : ['next'], 'try', 'each', 'take', 'gone', 'loop'], found.length ? `${go} on to all that differ in one letter: ${listed(found)}.` : `No word that is left differs from ${near.words.map(word => w(NOW, word)).join(' ')} in one letter.`, { ids: [...near.words, ...found].map(idOf) });
      delete vars.found;
      const swap = found.length > far.words.length;
      sides = swap ? [far, { words: found, way: near.way }] : [{ words: found, way: near.way }, far];
      fill(); paint(); show();
      if (sides[0].words.length) step(['swap', 'other'], `${swap ? 'Now the other side goes on, because it has fewer words' : 'The same side goes on, because the other one has as many or more'}: ${listed(sides[0].words)}.`, { depth: 2, ids: [...sides[0].words.map(idOf), ...queue.ids] });
      tape.close(bar);
    }
    return finish(0, ['none']);
  }

  const show = () => { vars.queue = `[${queue.items.map(({ item }) => item).join(', ')}]`; vars.left = `[${[...left].sort().join(', ')}]`; }, add = word => { left.delete(word); at[idOf(word)].lane = KEPT; return queue.push(idOf(word), word, { lane: KEPT }); };
  let bar = tape.open(KEPT, 1);
  add(begin);
  show();
  step(['first', 'queue', 'gone', 'left'], `${w(KEPT, begin)} joins the queue. The other words are all left.`, { ids: [idOf(begin), ...queue.ids] });
  tape.close(bar);
  for (let k = 1; queue.size; k++) {
    const number = off ? k - 1 : k;
    bar = tape.open(off && k === 1 && want > 0 ? BAD : KEPT, 1);
    for (let i = 0, size = queue.size; i < size; i++) {
      const word = queue.shift(), next = nextTo(word, words).filter(other => left.has(other)), first = off && k === 1 && want > 0;
      done.add(word);
      length = number;
      at[idOf(word)].lane = first ? BAD : NOW;
      vars.loop = `length = ${number}`; vars.take = `word = ${word}`;
      if (word === end) {
        show();
        step(['ret', 'take', 'for', 'loop'], off ? `${w(NOW, word)} is the end, and length is ${number} here.` : `${w(NOW, word)} is the end, and it is word number ${w(NOW, number)} of its ladder.`, { depth: i ? 2 : 1, ids: [idOf(word)] });
        tape.close(bar);
        return finish(number, ['ret'], pathTo(word, from));
      }
      const joined = next.map(other => { from.set(other, word); trail.set(pair(word, other), KEPT); return add(other); });
      show();
      step([...next.length ? ['add', 'next'] : ['next'], 'try', 'each', 'take', 'for', 'loop'], first ? `${w(BAD, word)} is word number 1, but length is ${w(BAD, 'still 0')} here.${next.length ? ` These join: ${listed(next)}.` : ''}`
        : `${w(NOW, word)} ${off ? `has length ${number}` : `is word number ${w(NOW, number)}`}. ${next.length ? `${next.length === 1 ? 'This word differs' : 'These differ'} in one letter and ${next.length === 1 ? 'joins' : 'join'}: ${listed(next)}.` : 'No word that is left differs in one letter.'}`, { depth: i ? 2 : 1, ids: [idOf(word), ...next.map(idOf), ...joined], bad: first });
      at[idOf(word)].lane = DONE;
    }
    tape.close(bar);
  }
  return finish(0, ['none']);
}
