/* Longest Palindrome, with no drawing in this file. trace(kind, { s }) runs the real algorithm and records every step on a tape from
   ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { pairs: {}, set: {}, odd: {}, middle: {} };

const countJava = kind => `class Solution {
    public int longestPalindrome(String s) {§root
        int[] counts = new int[128];§counts
        for (char c : s.toCharArray()) counts[c]++;§count
        int size = 0${kind === 'odd' ? ', middle = 0' : ''};§start
        for (int count : counts) {§loop
${kind === 'odd' ? `            // Mistake: of three equal letters, two still make a pair
            if (count % 2 == 0) size += count;§add
            else middle = 1;§odd` : `            // Half of them go to the left, and the others to the right
            size += count / 2 * 2;§add`}
        }
${kind === 'odd' ? `        return size + middle;§ret` : kind === 'middle' ? `        // Mistake: one letter with no partner can stand in the middle
        return size;§ret` : `        // One letter with no partner can stand in the middle
        return size < s.length() ? size + 1 : size;§ret`}
    }
}`;
const setJava = `import java.util.*;

class Solution {
    public int longestPalindrome(String s) {§root
        // The letters that still wait for a partner
        Set<Character> single = new HashSet<>();§single
        int size = 0;§start
        for (char c : s.toCharArray()) {§loop
            if (single.remove(c)) size += 2;§pair
            else single.add(c);§wait
        }
        // One of those that still wait can stand in the middle
        return single.isEmpty() ? size : size + 1;§ret
    }
}`;
const listing = kind => javaLines(kind === 'set' ? setJava : countJava(kind));

const howMany = (s, c) => s.split(c).length - 1;

function trace(kind, { s }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = s.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), names = [...new Set(s)].sort(), paired = names.reduce((sum, c) => sum + (howMany(s, c) >> 1) * 2, 0), want = paired < n ? paired + 1 : paired, waits = kind === 'set';
  // the palindrome grows from the middle to both sides
  const mid = (want - 1) / 2, cell = [...s].map((c, col) => tape.add(c, { col })), map = makeMap(tape, 1, { col: +!waits }), odd = want % 2;
  const board = { sheets: [{ name: 's', cols: n }, waits ? { name: 'single', cols: Math.max(2, names.length), start: 1 } : { name: 'counts', cols: names.length + 1, rows: 2, pitch: 1.15, start: 1, print: [[0, 'letter', 0], [0, 'count', 1]] }, { name: 'palindrome', cols: want }] };
  let used = 0, pairs = 0;                            // how many letters stand in the palindrome, and how many pairs of them
  const step = (lines, say, more) => snap(lines, say, { used, pairs, ...more }), times = m => m === 1 ? 'once' : m === 2 ? 'twice' : `${m} times`, letters = m => count(m, 'letter');
  const put = (i, col, lane) => Object.assign(at[cell[i]], { sheet: 2, col, lane });
  const pair = (i, j) => { const off = pairs++ + (odd ? 1 : .5); put(i, mid - off, KEPT); put(j, mid + off, KEPT); used += 2; };
  const word = () => { const row = at.map((place, id) => ({ ...place, id })).filter(({ sheet, gone }) => sheet === 2 && !gone).sort((a, b) => a.col - b.col); return row.map(({ id }) => tape.blocks[id].marks[0]).join(''); };
  const rest = () => cell.flatMap((id, i) => at[id].sheet ? [] : i);
  function finish(answer, lucky) {
    const right = answer === want;
    for (const key of Object.keys(vars)) delete vars[key];
    vars.ret = `${answer}`;
    if (!right) { const left = rest(); for (const c of names) { const mine = left.filter(i => s[i] === c && !at[cell[i]].sheet); for (let k = 0; k + 1 < mine.length; k += 2) pair(mine[k], mine[k + 1]); } if (used < want) { const i = rest()[0]; put(i, mid, KEPT); used++; } }
    map.all.forEach(id => { at[id].lane = DONE; });
    cell.forEach(id => { if (!at[id].sheet) at[id].lane = DONE; else at[id].lane = KEPT; });
    const why = `${w(KEPT, word())} has ${letters(want)}${right && lucky ? '' : ', and nothing longer is possible'}.`;
    step(['ret'], right ? `${lucky || 'Done.'} ${why}` : `Wrong answer: ${w(BAD, answer)}. ${why}`, { bad: !right, on: 2 });
    tape.close(all);
    return { kind, s, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right };
  }
  // what has no partner can stand in the middle, but only one of them
  function middle() {
    const left = rest();
    if (!left.length) return;
    put(left[0], mid, NOW);
    used++;
    const others = new Set(left.slice(1).map(i => s[i])).size;
    step(['ret'], left.length === 1 ? `Only ${w(NOW, s[left[0]])} is left over, and it can stand in the middle.` : `${left.length} letters are left over. One of them can stand in the middle: ${w(NOW, s[left[0]])}.`, { on: 2, ids: [cell[left[0]], ...others ? left.slice(1).map(i => cell[i]) : []] });
  }

  step(['root'], 'How long can a palindrome be that is made of these letters? Not all have to be used.');

  if (waits) {
    const waiting = new Map;
    for (let i = 0; i < n; i++) {
      const c = s[i], partner = waiting.get(c), bar = tape.open(partner === undefined ? NOW : KEPT, 1);
      vars.loop = `c = ${c}`;
      cell.forEach((id, k) => { if (!at[id].sheet) at[id].lane = k < i ? DONE : k === i ? NOW : IN; });
      if (partner === undefined) {
        waiting.set(c, i);
        const ids = map.put(c, undefined, cell[i]);
        ids.forEach(id => { at[id].lane = NOW; });
        map.keys().forEach(key => { if (key !== c) map.ids(key).forEach(id => { at[id].lane = IN; }); });
        step(['wait', 'loop'], `No ${c} is waiting, so ${w(NOW, c)} has to wait for a partner.`, { on: 1, ids: [cell[i], ...ids] });
      } else {
        waiting.delete(c);
        map.remove(c);
        map.all.forEach(id => { at[id].lane = IN; });
        pair(partner, i);
        vars.start = `size = ${used}`;
        step(['pair', 'loop'], `${w(KEPT, c)} has a partner that is waiting. One goes to the left and one to the right: ${letters(used)}.`, { on: 2, ids: [cell[partner], cell[i]] });
      }
      tape.close(bar);
    }
    delete vars.loop;
    cell.forEach(id => { if (!at[id].sheet) at[id].lane = IN; });
    middle();
    return finish(want);
  }

  for (const c of names) map.put(c, howMany(s, c), cell[s.indexOf(c)]);
  step(['count', 'counts'], 'First, every letter is counted.', { on: 1 });
  let length = 0, single = 0;
  for (const c of names) {
    const places = [...s].flatMap((d, i) => d === c ? i : []), v = places.length, out = kind === 'odd' && v % 2 === 1, take = out ? 0 : v >> 1 << 1, lost = out && v > 1, bar = tape.open(lost ? BAD : take ? KEPT : IN, 1);
    for (const key of map.keys()) for (const id of map.ids(key)) at[id].lane = names.indexOf(key) < names.indexOf(c) ? DONE : key === c ? lost ? BAD : take ? KEPT : NOW : IN;
    for (let k = 0; k < take; k += 2) pair(places[k], places[k + 1]);
    if (out) single = 1;
    length += take;
    places.slice(take).forEach(i => { at[cell[i]].lane = lost ? BAD : DONE; });
    vars.loop = `count = ${v}`; vars.start = kind === 'odd' ? `size = ${length}, middle = ${single}` : `size = ${length}`;
    const half = take / 2;
    step([out ? 'odd' : 'add', 'loop'], lost ? `${w(BAD, c)} is there ${v} times. That is odd, so all are left out. But ${w(BAD, `${v - 1} of them`)} could be used.`
      : take ? `${w(KEPT, c)} is there ${times(v)}. ${half > 1 ? `${half} go to each side` : 'One goes to each side'}${v % 2 ? ', and one is left over' : ''}.` : `${w(NOW, c)} is there once, so it has no partner.`, { on: take ? 2 : 1, ids: [...places.map(i => cell[i]), ...map.ids(c)], bad: lost });
    tape.close(bar);
  }
  delete vars.loop;
  if (kind === 'pairs') { middle(); return finish(want); }
  if (kind === 'odd') {
    if (single) {
      const i = rest().find(i => howMany(s, s[i]) % 2);
      put(i, mid, NOW);
      used++;
      step(['ret'], `At least one count was odd, so ${w(NOW, s[i])} can stand in the middle.`, { on: 2, ids: [cell[i]] });
    }
    return finish(length + single, 'Right by luck: no odd count was above 1.');
  }
  if (length < n) step(['ret'], `This version stops here. But ${w(BAD, 'one more letter')} could stand in the middle.`, { bad: true, on: 2, trays: { 2: [[BAD, mid, mid + 1]] } });
  return finish(length, 'Right by luck: every letter had a partner.');
}
