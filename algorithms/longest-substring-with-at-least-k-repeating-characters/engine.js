/* Longest Substring with At Least K Repeating Characters, with no drawing in this file. trace(kind, { s, k }) runs the real algorithm and
   records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { split: {}, window: {}, once: {}, whole: {} };

const COUNT = `        Map<Character, Integer> counts = new HashMap<>();§map
        for (char c : s.toCharArray()) counts.merge(c, 1, Integer::sum);§count`;
const splitJava = `import java.util.*;

class Solution {
    public int longestSubstring(String s, int k) {§root
${COUNT}
        for (int i = 0; i < s.length(); i++) {§loop
            // A letter that is too rare is in no answer, so that is left of it or right of it
            if (counts.get(s.charAt(i)) < k) {§rare
                int left = longestSubstring(s.substring(0, i), k);§left
                int right = longestSubstring(s.substring(i + 1), k);§right
                return Math.max(left, right);§more
            }
        }
        return s.length();§ret
    }
}`;
const windowJava = `import java.util.*;

class Solution {
    public int longestSubstring(String s, int k) {§root
        int best = 0;§zero
        // Each time, the window may have so many different letters
        for (int most = 1; most <= s.chars().distinct().count(); most++) {§most
            Map<Character, Integer> counts = new HashMap<>();§map
            int left = 0, enough = 0;§start
            for (int right = 0; right < s.length(); right++) {§loop
                if (counts.merge(s.charAt(right), 1, Integer::sum) == k) enough++;§add
                while (counts.size() > most) {§while
                    char c = s.charAt(left++);§left
                    if (counts.get(c) == k) enough--;§less
                    if (counts.merge(c, -1, Integer::sum) == 0) counts.remove(c);§gone
                }
                if (enough == counts.size()) best = Math.max(best, right - left + 1);§best
            }
        }
        return best;§ret
    }
}`;
const onceJava = `import java.util.*;

class Solution {
    public int longestSubstring(String s, int k) {§root
${COUNT}
        int length = 0, best = 0;§zero
        for (char c : s.toCharArray()) {§loop
            // Mistake: a letter that is there often enough in s can be too rare in this part
            length = counts.get(c) < k ? 0 : length + 1;§part
            best = Math.max(best, length);§best
        }
        return best;§ret
    }
}`;
const wholeJava = `import java.util.*;

class Solution {
    public int longestSubstring(String s, int k) {§root
${COUNT}
        int best = 0;§zero
        for (int count : counts.values()) {§loop
            // Mistake: these letters do not have to stand next to each other
            if (count >= k) best += count;§add
        }
        return best;§ret
    }
}`;
const listing = kind => javaLines({ split: splitJava, window: windowJava, once: onceJava, whole: wholeJava }[kind]);

const howMany = (text, c) => text.split(c).length - 1, kindsIn = text => [...new Set(text)];
const rareIn = (text, k) => kindsIn(text).filter(c => howMany(text, c) < k);
// the longest part whose letters are all there at least k times, [from, to] with to not in it
function longestOf(s, k) {
  let found = [0, 0];
  for (let from = 0; from < s.length; from++) for (let to = from + 1; to <= s.length; to++) if (to - from > found[1] - found[0] && !rareIn(s.slice(from, to), k).length) found = [from, to];
  return found;
}

function trace(kind, { s, k }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = s.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), found = longestOf(s, k), want = found[1] - found[0], names = kindsIn(s), letters = m => count(m, 'letter'), times = m => m === 1 ? 'once' : m === 2 ? 'twice' : `${m} times`;
  const cell = [...s].map((c, col) => tape.add(c, { col })), map = makeMap(tape, 1), board = { sheets: [{ name: 's', cols: n, index: true }, { name: 'counts', cols: Math.max(2, names.length) + 1, rows: 2, pitch: 1.15, start: 1, print: [[0, 'letter', 0], [0, 'count', 1]] }] };
  let done = 0, best = 0, work = 0;
  const step = (lines, say, more) => snap(lines, say, { done, best, ...more }), tray = (lane, [from, to]) => from < to ? { 0: [[lane, from, to]] } : {};
  const listed = list => list.length > 3 ? `${list.length} letters` : list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list.at(-1)}` : list[0];
  // the map with the counts of a part: what is there often enough is blue, and the rest amber
  function tally([from, to]) {
    for (const key of map.keys()) if (!s.slice(from, to).includes(key)) map.remove(key);
    for (const c of kindsIn(s.slice(from, to))) map.put(c, howMany(s.slice(from, to), c), map.has(c) ? undefined : cell[s.indexOf(c, from)]);
    for (const c of map.keys()) for (const id of map.ids(c)) at[id].lane = map.get(c) < k ? NOW : KEPT;
  }
  function finish(answer, lucky, line = 'ret') {
    const right = answer === want;
    for (const key of Object.keys(vars)) delete vars[key];
    vars[line] = `${answer}`;
    cell.forEach((id, i) => { at[id].lane = i >= found[0] && i < found[1] ? KEPT : DONE; });
    map.all.forEach(id => { at[id].lane = DONE; });
    best = answer;
    const why = want ? `${w(KEPT, `"${s.slice(...found)}"`)} has ${letters(want)}${answer === want && lucky ? '' : `, each at least ${times(k)}`}.` : `In no part is every letter there ${times(k)}.`;
    step([line], right ? `${lucky || 'Done.'} ${why}` : `Wrong answer: ${w(BAD, answer)}. ${why}`, { bad: !right, tags: [], trays: tray(KEPT, found), ids: want ? cell.slice(...found) : null });
    tape.close(all);
    return { kind, s, k, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, work, whole: kind === 'window' ? names.length : kind === 'split' ? work : n };
  }

  step(['root'], `What is the longest part in which every letter is there at least ${times(k)}?`);

  if (kind === 'split') {
    // every call looks at one part of s. White letters are in no answer any more
    const out = new Set, seen = [0, 0];
    const paint = part => cell.forEach((id, i) => { at[id].lane = out.has(i) ? DONE : i >= part[0] && i < part[1] ? KEPT : IN; });
    const solve = (from, to, depth, side) => {
      const text = s.slice(from, to), rare = rareIn(text, k), i = [...text].findIndex(c => rare.includes(c)), bar = depth ? tape.open(i < 0 ? KEPT : NOW, depth) : all, more = { depth: depth > 1 ? 2 : 1, ids: [...cell.slice(from, to), ...map.all] }, name = `"${text}"`;
      work++; done++;
      paint([from, to]);
      tally([from, to]);
      vars.root = `s = ${name}`;
      if (i < 0) {
        best = Math.max(best, to - from);
        step(['ret', 'count'], `${side}${w(KEPT, name)}: each letter is there at least ${times(k)}, so ${to - from === 1 ? 'it' : `its ${letters(to - from)}`} can stay.`, { ...more, trays: tray(KEPT, [from, to]) });
        if (depth) tape.close(bar);
        return to - from;
      }
      const c = text[i], cut = from + i;
      at[cell[cut]].lane = NOW;
      vars.rare = `${c}: ${howMany(text, c)} < ${k}`;
      step(['rare', 'count', 'loop'], `${side}${name}: ${w(NOW, c)} is there only ${times(howMany(text, c))}, ${to - from === 1 ? 'so nothing of it can stay' : 'so it cuts this part in two'}.`, { ...more, ids: [...cell.slice(from, to), ...map.all], trays: tray(KEPT, [from, to]) });
      delete vars.rare;
      out.add(cut);
      const parts = [[from, cut, 'left'], [cut + 1, to, 'right']].map(([a, b, name]) => { if (a === b) return 0; const v = solve(a, b, depth + 1, name === 'left' ? 'On the left, ' : 'On the right, '); if (!v) for (let j = a; j < b; j++) out.add(j); return v; }), longest = Math.max(...parts);
      if (depth && from < cut && cut + 1 < to) {
        paint([from, to]);
        tally([from, to]);
        vars.root = `s = ${name}`;
        step(['more'], longest ? `Back to ${name}: its longest part has ${w(KEPT, letters(longest))}.` : `Back to ${name}: neither side has anything that can stay.`, { depth: 2, ids: cell.slice(from, to), trays: tray(KEPT, [from, to]) });
      }
      if (depth) tape.close(bar);
      return longest;
    };
    const answer = solve(0, n, 0, '');
    return finish(answer, '', rareIn(s, k).length ? 'more' : 'ret');
  }

  if (kind === 'window') {
    const pair = makePair(tape, 0, cell, { ...WINDOW, right: LESS });
    for (let most = 1; most <= names.length; most++) {
      const bar = tape.open(IN, 1);
      let first = true, enough = 0, hit = false;
      done = most;
      pair.left = 0;
      map.keys().forEach(map.remove);
      vars.most = `most = ${most}`;
      for (let i = 0; i < n; i++) {
        const c = s[i], part = tape.open(IN, 2);
        work++;
        pair.to({ right: i });
        map.put(c, (map.get(c) || 0) + 1, map.has(c) ? undefined : cell[i]);
        if (map.get(c) === k) enough++;
        const show = () => { map.keys().forEach(key => map.ids(key).forEach(id => { at[id].lane = map.get(key) < k ? NOW : KEPT; })); cell.forEach((id, j) => { if (j >= pair.left && j <= i && map.get(s[j]) < k) at[id].lane = NOW; }); vars.start = `left = ${pair.left}, enough = ${enough}`; };
        show();
        vars.loop = `right = ${i}`;
        const from = pair.left, over = map.size > most;
        if (over) {
          part.lane = NOW;
          step(['add', 'loop', ...first ? ['most'] : []], `${c} joins, but that makes ${map.size} different letters. Now ${most === 1 ? 'just 1 is' : `only ${most} are`} allowed.`, { depth: first ? 1 : 2, tags: pair.look().tags, trays: pair.look().trays, ids: [...cell.slice(pair.left, i + 1), ...map.all] });
          first = false;
          while (map.size > most) {
            const gone = s[pair.left++], rest = map.get(gone) - 1;
            work++;
            if (rest === k - 1) enough--;
            if (rest) map.put(gone, rest); else map.remove(gone);
          }
          pair.paint();
          show();
        }
        const size = i + 1 - pair.left, fits = enough === map.size, better = fits && size > best, gone = [...s.slice(from, pair.left)], rare = map.keys().filter(key => map.get(key) < k);
        if (better) best = size;
        if (fits) { hit = true; part.lane = KEPT; }
        const state = fits ? `${map.size === 1 ? `${map.keys()[0]} is there` : 'All of them are there'} often enough: ${letters(size)}${better ? ', the most so far' : ''}.` : `${w(NOW, listed(rare))} ${rare.length > 1 ? 'are' : 'is'} not there often enough yet.`;
        step(over ? ['left', 'while', 'gone', ...fits ? ['best'] : []] : [fits ? 'best' : 'add', 'loop', ...first ? ['most'] : []], over ? `${listed(gone)} ${gone.length > 1 ? 'leave' : 'leaves'} on the left. ${state}` : `${first ? `With ${most === 1 ? 'just one kind of letter' : `up to ${most} different letters`}: ` : ''}${c} joins. ${state}`, { depth: first ? 1 : 2, tags: pair.look().tags, trays: pair.look().trays, ids: [...cell.slice(from, i + 1), ...map.all] });
        first = false;
        tape.close(part);
      }
      if (hit) bar.lane = KEPT;
      tape.close(bar);
      delete vars.loop;
    }
    return finish(best, '');
  }

  // the mistakes count the letters of s only once
  tally([0, n]);
  const often = names.filter(c => howMany(s, c) >= k), rare = names.filter(c => howMany(s, c) < k);
  work++;
  step(['count', 'map'], !rare.length ? `Every letter is in s at least ${times(k)}.` : often.length ? `${w(KEPT, listed(often))} ${often.length > 1 ? 'are' : 'is'} in s at least ${times(k)}. ${w(NOW, listed(rare))} ${rare.length > 1 ? 'are' : 'is'} too rare.` : `All letters of s are too rare.`, { on: 1, ids: map.all });

  if (kind === 'whole') {
    let sum = 0;
    const answer = often.reduce((all, c) => all + howMany(s, c), 0), bad = answer !== want;
    names.forEach((c, m) => {
      const bar = tape.open(IN, 1), v = howMany(s, c), fits = v >= k, wrong = bad && fits && c === often.at(-1);
      if (fits) { sum += v; bar.lane = wrong ? BAD : KEPT; }
      done += v;
      best = sum;
      work++;
      vars.zero = `best = ${sum}`; vars.loop = `count = ${v}`;
      cell.forEach((id, i) => { at[id].lane = names.indexOf(s[i]) <= m ? howMany(s, s[i]) >= k ? wrong ? BAD : KEPT : DONE : IN; });
      step(['add', 'loop'], fits ? wrong ? `${v} for ${c} makes ${sum} in all. But these letters ${w(BAD, 'do not stand together')}.` : `${w(KEPT, c)} is there ${times(v)}, so this version adds ${v}. That makes ${sum}.` : `${c} is there ${times(v)}, which is too few. So nothing is added.`, { ids: [...cell.filter((_, i) => wrong ? often.includes(s[i]) : s[i] === c), ...map.ids(c)], bad: wrong });
      tape.close(bar);
    });
    return finish(sum, `Right by luck: ${want ? 'they stand side by side' : 'nothing is there often enough'}.`);
  }

  let length = 0;
  const longest = Math.max(0, ...s.split('').map(c => rare.includes(c) ? ' ' : c).join('').split(' ').map(part => part.length)), astray = longest !== want;
  for (let i = 0; i < n; i++) {
    const c = s[i], cut = rare.includes(c), bar = tape.open(cut ? IN : KEPT, 1);
    done = i + 1; work++;
    length = cut ? 0 : length + 1;
    const from = i + 1 - length, part = s.slice(from, i + 1), few = rareIn(part, k), more = length > best, bad = astray && length > want && more;
    best = Math.max(best, length);
    vars.zero = `length = ${length}, best = ${best}`; vars.loop = `c = ${c}`;
    cell.forEach((id, j) => { at[id].lane = j >= from && j <= i ? KEPT : j <= i ? DONE : IN; });
    if (cut) at[cell[i]].lane = NOW;
    if (bad) { bar.lane = BAD; cell.forEach((id, j) => { if (j >= from && j <= i && few.includes(s[j])) at[id].lane = BAD; }); }
    step(['part', ...more ? ['best'] : [], 'loop'], cut ? `${w(NOW, c)} is too rare, so the part ends here.` : bad ? `${c} joins, which makes ${letters(length)}. But in this part, ${w(BAD, listed(few))} ${few.length > 1 ? 'are' : 'is'} ${w(BAD, few.length > 1 ? 'too rare' : `only there ${times(howMany(part, few[0]))}`)}.` : `${w(KEPT, c)} is often enough in s, so it joins. That makes ${letters(length)}${more ? ', the most so far' : ''}.`, { ids: length ? cell.slice(from, i + 1) : [cell[i]], trays: tray(bad ? BAD : KEPT, [from, i + 1]), bad });
    tape.close(bar);
  }
  return finish(best, `Right by luck: ${want ? 'one look was enough' : 'nothing is there often enough'}.`);
}
