/* Group Anagrams, with no drawing in this file. trace(kind, { list }) runs the real algorithm on a list of words and records every step on
   a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { sorted: {}, counts: {}, sum: {}, set: {} };

const KEY = {
  sorted: `            char[] letters = s.toCharArray();§letters
            Arrays.sort(letters);§key
            String key = new String(letters);§made`,
  counts: `            int[] count = new int[26];§letters
            for (char c : s.toCharArray()) count[c - 'a']++;§key
            // Every letter with its count, such as a1e1t1
            StringBuilder key = new StringBuilder();§made
            for (int i = 0; i < 26; i++) {
                if (count[i] > 0) key.append((char) ('a' + i)).append(count[i]);§write
            }`,
  sum: `            // Mistake: other letters can have the same sum
            int key = 0;§made
            for (char c : s.toCharArray()) key += c - 'a' + 1;§key`,
  set: `            // Mistake: a set forgets how often a letter is there
            Set<Character> key = new TreeSet<>();§made
            for (char c : s.toCharArray()) key.add(c);§key`
};
const listing = kind => javaLines(`import java.util.*;

class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {§root
        // Anagrams have the same key, so they come into one group
        Map<${{ sum: 'Integer', set: 'Set<Character>' }[kind] || 'String'}, List<String>> groups = new HashMap<>();§map
        for (String s : strs) {§loop
${KEY[kind]}
            groups.computeIfAbsent(key${kind === 'counts' ? '.toString()' : ''}, k -> new ArrayList<>()).add(s);§add
        }
        return new ArrayList<>(groups.values());§ret
    }
}`);

/* ---- what each version costs ---- */
const SHORT_KEYS = { worst: 'n + k', why: 'The map and its groups have an entry for each of the n words, with a short key. toCharArray copies one word of k letters at a time.' };
const COSTS = {
  sorted: {
    time: { worst: 'n · k log k', why: 'Each of the n words can have k letters, and sorting them takes O(k log k).' },
    space: { worst: 'n · k', why: 'The map can get a key for each of the n words, and a key has all k letters.' }
  },
  counts: {
    time: { worst: 'n · k', why: 'Each of the n words can have k letters, and each letter is counted once. To write the key, there are always 26 steps more.' },
    space: { worst: 'n + k', why: 'The map can get a key for each of the n words, but a key never has more than 26 letters with their counts. toCharArray copies one word of k letters at a time.' }
  },
  sum: { time: { worst: 'n · k', why: 'Each of the n words can have k letters, and each letter is added once.' }, space: SHORT_KEYS },
  set: { time: { worst: 'n · k', why: 'Each of the n words can have k letters. To put one into a set of 26 letters at most, it takes a few steps.' }, space: SHORT_KEYS },
  note: 'For long words, Counted letters is better in both time and space. For short ones, it hardly makes a difference.'
};

const inOrder = word => [...word].sort().join(''), anagrams = (a, b) => inOrder(a) === inOrder(b), valueOf = letter => letter.charCodeAt(0) - 96;
// the key of a word, the way each version makes it
const keyOf = {
  sorted: inOrder, sum: word => [...word].reduce((sum, c) => sum + valueOf(c), 0), set: word => [...new Set(inOrder(word))].join(''),
  counts: word => [...new Set(inOrder(word))].map(c => c + (word.split(c).length - 1)).join('')
};

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, key = keyOf[kind], keys = [...new Set(list.map(key))], long = Math.max(...list.map(word => word.length)), all = tape.open(IN, 0);
  const board = { sheets: [{ name: 'groups', cols: Math.max(keys.length, 3) + 1, rows: 2, pitch: 1.3, print: [[0, 'words', 0], [0, 'key', 1]] }, { cols: Math.max(long, 4) + 1, ...kind === 'sum' ? { rows: 2, pitch: 1.1, print: [[0, 'letter', 0], [0, 'number', 1]] } : { print: [[0, 'letters', 0]] } }, { name: 'strs', cols: Math.max(n, 4) }] };
  const row = list.map((word, col) => tape.add(word, { sheet: 2, col })), piles = [], keyIds = [], groups = [];
  let done = 0, wrong = null;                         // wrong: two words in one group that are not anagrams
  const step = (lines, say, more) => snap(lines, say, { done, size: groups.length, ...more });
  const paint = () => [...piles.flatMap(({ ids }) => ids), ...keyIds].forEach(id => { at[id].lane = IN; });
  const java = v => typeof v === 'number' ? v : kind === 'set' ? `[${[...v].join(', ')}]` : v, note = () => { vars.map = `{${groups.map((words, k) => `${java(key(words[0]))}=[${words.join(', ')}]`).join(', ')}}`; };
  const spell = letters => letters.length === 1 ? letters[0] : `${letters.slice(0, -1).join(', ')} and ${letters.at(-1)}`;

  step(['root', 'map'], { sorted: 'Anagrams have the same letters. If those are sorted, they spell the same key.', counts: 'Anagrams have the same letters, and each of them equally often. So the counts can be the key.', sum: 'Anagrams have the same letters. This version adds them up, with 1 for a and 26 for z.', set: 'Anagrams have the same letters. This version puts them into a set, and that is the key.' }[kind]);
  vars.map = '{}';

  list.forEach((word, i) => {
    const bar = tape.open(IN, 1), k = key(word), letters = [...word], from = row[i];
    paint();
    at[from].lane = NOW;
    done = i;
    vars.loop = `s = "${word}"`;
    const out = letters.map((c, col) => { const id = tape.copy(from, c); Object.assign(at[id], { sheet: 1, row: 0, col: col + 1, lane: NOW, gone: false }); return id; });
    if (kind === 'sorted') vars.letters = `[${letters.join(', ')}]`;
    step([...kind === 'sorted' || kind === 'counts' ? ['letters'] : ['loop'], ...kind === 'sorted' || kind === 'counts' ? ['loop'] : []], `${w(NOW, word)} has the ${letters.length === 1 ? 'letter' : 'letters'} ${spell(letters)}.`, { on: 1, ids: [from, ...out] });

    // the letters make the key
    const order = letters.map((_, k) => k).sort((a, b) => letters[a] < letters[b] ? -1 : letters[a] > letters[b] ? 1 : a - b), extra = [];
    let say;
    if (kind === 'sorted') {
      const moves = k !== word;
      order.forEach((from, col) => { at[out[from]].col = col + 1; });
      vars.letters = `[${[...k].join(', ')}]`;
      say = moves ? `Sorted, they spell ${w(NOW, k)}. That is the key.` : letters.length > 1 ? `They are in order already, so the key is ${w(NOW, k)}.` : `One letter is always sorted, so the key is ${w(NOW, k)}.`;
    } else if (kind === 'counts') {
      const different = [...new Set(inOrder(word))], high = different.map(() => 0);
      order.forEach(from => { const c = different.indexOf(letters[from]); Object.assign(at[out[from]], { col: c + 1, level: high[c]++ }); });
      say = `Counted, they make the key ${w(NOW, k)}.`;
    } else if (kind === 'sum') {
      letters.forEach((c, col) => { const id = tape.copy(out[col], valueOf(c)); Object.assign(at[id], { row: 1, gone: false }); extra.push(id); });
      say = `${letters.length > 1 ? `${letters.map(valueOf).join(' + ')} = ${w(NOW, k)}` : `${word} is number ${w(NOW, k)}`}. That is the key.`;
    } else {
      const lost = [];
      let col = 0;
      order.forEach((from, j) => { const again = j > 0 && letters[from] === letters[order[j - 1]]; if (again) { lost.push(letters[from]); Object.assign(at[out[from]], { ...at[out[order[j - 1]]], gone: true }); } else at[out[from]].col = ++col; });
      say = lost.length ? `As a set they are ${w(NOW, spell([...k]))}. ${lost.length === 1 ? `One ${lost[0]} is lost` : `${count(lost.length, 'letter')} are lost`}, and that is the key.` : `As a set they are ${w(NOW, spell([...k]))}. That is the key.`;
    }
    vars.made = `key = ${typeof k === 'number' ? k : kind === 'set' ? java(k) : `"${k}"`}`;
    step(kind === 'sorted' ? ['key', 'made'] : kind === 'counts' ? ['write', 'made', 'key'] : ['key', 'made'], say, { on: 1, ids: [from, ...out, ...extra], depth: 2 });

    // and the key says which group it is
    const g = keys.indexOf(k), fresh = !groups[g], stranger = fresh ? undefined : groups[g].find(other => !anagrams(other, word)), bad = stranger !== undefined && !anagrams(groups[g][0], word);
    if (fresh) {
      groups[g] = []; piles[g] = makePile(tape, 0, g + 1, 0);
      keyIds[g] = tape.copy(out[0], k);
      Object.assign(at[keyIds[g]], { sheet: 0, row: 1, col: g + 1, level: 0, lane: NOW, gone: false });
    } else at[keyIds[g]].lane = bad ? BAD : KEPT;
    [...out, ...extra].forEach(id => Object.assign(at[id], { ...at[keyIds[g]], gone: true }));
    const mine = tape.copy(from);
    Object.assign(at[mine], { lane: bad ? BAD : NOW, gone: false });
    piles[g].push(mine);
    if (bad) { wrong ||= [groups[g][0], word]; at[piles[g].ids[0]].lane = BAD; bar.lane = BAD; } else if (!fresh) { piles[g].ids.slice(0, -1).forEach(id => { at[id].lane = KEPT; }); bar.lane = KEPT; } else bar.lane = NOW;
    groups[g].push(word);
    done = i + 1;
    note();
    step(['add', 'map'], fresh ? `${w(NOW, k)} is a new key, so ${w(NOW, word)} starts a group.` : bad ? `${w(BAD, k)} is in the map, so ${w(BAD, word)} joins the group of ${w(BAD, groups[g][0])}. But they are ${w(BAD, 'not anagrams')}.`
      : `${w(KEPT, k)} is in the map, so ${w(NOW, word)} joins the group of ${w(KEPT, groups[g][0])}.`, { on: 0, ids: [from, ...piles[g].ids, keyIds[g]], bad, depth: 2 });
    at[from].lane = DONE;
    delete vars.letters; delete vars.made;
    tape.close(bar);
  });
  delete vars.loop;
  paint();
  // the first two in one group that do not belong together
  const right = !wrong;
  if (right) piles.forEach(({ ids }) => ids.forEach(id => { at[id].lane = KEPT; }));
  else piles[keys.indexOf(key(wrong[1]))].ids.forEach((id, j) => { if (wrong.includes(groups[keys.indexOf(key(wrong[1]))][j])) at[id].lane = BAD; });
  vars.ret = `[${groups.map(words => `[${words.join(', ')}]`).join(', ')}]`;
  step(['ret'], right ? kind === 'sum' ? 'Right by luck: no two words with other letters had the same sum.' : kind === 'set' ? 'Right by luck: no two words had the same letters in other numbers.' : `Done. There ${groups.length === 1 ? 'is one group' : `are ${groups.length} groups`} of anagrams.`
    : `${w(BAD, 'Wrong answer')}: ${wrong[0]} and ${wrong[1]} are in one group, but they are not anagrams.`, { on: 0, bad: !right });
  tape.close(all);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: groups, right };
}
