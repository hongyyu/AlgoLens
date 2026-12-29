/* Alien Dictionary, with no drawing in this file. trace(kind, { list }) runs the real algorithm on words that are sorted by an alphabet that nobody
   knows, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { queue: {}, deep: {}, all: {}, alone: {} };

const readJava = kind => `${kind === 'alone' ? '' : `        for (String word : words) {§letters
            for (char c : word.toCharArray()) {
                after.putIfAbsent(c, new TreeSet<>());§letter
${kind === 'deep' ? '' : '                needs.putIfAbsent(c, 0);\n'}            }
        }
`}        for (int w = 1; w < words.length; w++) {§pairs
            String a = words[w - 1], b = words[w];§two
            // A word never comes after a longer one that starts with it
            if (a.length() > b.length() && a.startsWith(b)) return "";§prefix
            for (int i = 0; i < Math.min(a.length(), b.length()); i++) {§each
                char x = a.charAt(i), y = b.charAt(i);§chars
                if (x == y) continue;§same
${kind === 'alone' ? `                // Mistake: letters that no pair says anything about never get into these maps
                after.putIfAbsent(x, new TreeSet<>());§letter
                after.putIfAbsent(y, new TreeSet<>());
                needs.putIfAbsent(x, 0);
                needs.putIfAbsent(y, 0);
` : ''}                ${kind === 'deep' ? 'after.get(x).add(y);§arrow' : 'if (after.get(x).add(y)) needs.merge(y, 1, Integer::sum);§arrow'}
${kind === 'all' ? `                // Mistake: behind the first difference, the letters can come in any order
` : `                // Whatever comes behind the first difference says nothing
                break;§stop
`}            }
        }`;
const queueJava = kind => `import java.util.*;

class Solution {
    public String alienOrder(String[] words) {§root
        // Which letters come after each one, and how many come before it
        Map<Character, Set<Character>> after = new TreeMap<>();§after
        Map<Character, Integer> needs = new TreeMap<>();§needs
${readJava(kind)}
        Queue<Character> queue = new ArrayDeque<>();§queue
        for (char c : needs.keySet()) {§start
            if (needs.get(c) == 0) queue.add(c);§free
        }
        StringBuilder order = new StringBuilder();§order
        while (!queue.isEmpty()) {§loop
            char c = queue.remove();§take
            order.append(c);§put
            for (char next : after.get(c)) {§next
                if (needs.merge(next, -1, Integer::sum) == 0) queue.add(next);§add
            }
        }
        return order.length() == needs.size() ? order.toString() : "";§ret
    }
}`;
const deepJava = `import java.util.*;

class Solution {
    private final Map<Character, Set<Character>> after = new TreeMap<>();§after
    // 1 for the letters on the way to the one that is looked at, and 2 for those that are done
    private final Map<Character, Integer> state = new HashMap<>();§state
    private final StringBuilder order = new StringBuilder();§order

    public String alienOrder(String[] words) {§root
${readJava('deep')}
        for (char c : after.keySet()) {§start
            if (!visit(c)) return "";§empty
        }
        return order.reverse().toString();§ret
    }

    // Says false if the arrows lead round in a circle
    private boolean visit(char c) {§visit
        if (state.containsKey(c)) return state.get(c) == 2;§known
        state.put(c, 1);§on
        for (char next : after.get(c)) {§next
            if (!visit(next)) return false;§go
        }
        state.put(c, 2);§off
        // All letters that come after this one are in the order already
        order.append(c);§put
        return true;§fine
    }
}`;
const listing = kind => javaLines(kind === 'deep' ? deepJava : queueJava(kind));

// what two words that follow each other say: whether the second is a wrong prefix, or the places where they differ, up to the first one or all of them
function compare(a, b, all) {
  if (a.length > b.length && a.startsWith(b)) return { prefix: true, places: [] };
  const places = Array.from({ length: Math.min(a.length, b.length) }, (_, i) => i).filter(i => a[i] !== b[i]);
  return { prefix: false, places: all ? places : places.slice(0, 1) };
}
// all letters, the arrows between them, and the place of a wrong prefix or -1
function readWords(list, kind) {
  const letters = [...new Set(list.join(''))].sort(), arrows = [];
  for (let k = 1; k < list.length; k++) {
    const { prefix, places } = compare(list[k - 1], list[k], kind === 'all');
    if (prefix) return { letters, arrows, bad: k };
    for (const i of places) if (!arrows.some(([x, y]) => x === list[k - 1][i] && y === list[k][i])) arrows.push([list[k - 1][i], list[k][i]]);
  }
  return { letters, arrows, bad: -1 };
}
// whether this alphabet sorts the words, and has every letter once. Without any, whether there really is none
function sorts(order, list) {
  const { letters, arrows, bad } = readWords(list);
  if (order) return bad < 0 && [...order].sort().join('') === letters.join('') && arrows.every(([x, y]) => order.indexOf(x) < order.indexOf(y));
  let left = letters;
  for (let free; (free = left.filter(c => !arrows.some(([x, y]) => y === c && left.includes(x)))).length;) left = left.filter(c => !free.includes(c));
  return bad >= 0 || left.length > 0;
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), deep = kind === 'deep', all = kind === 'all', alone = kind === 'alone', { letters, arrows, bad } = readWords(list, kind), real = readWords(list);
  const n = letters.length, spot = new Map(letters.map((c, i) => [c, i])), links = arrows.map(([x, y]) => [spot.get(x), spot.get(y)]), LEFT = .8, long = Math.max(...list.map(({ length }) => length));
  const rows = list.map((word, row) => [...word].map((c, i) => tape.add(c, { sheet: 0, row, col: LEFT + i }))), graph = makeGraph(tape, 1, letters, links, { directed: true }), { ids } = graph, queue = deep ? null : makeQueue(tape, 2), ORDER = deep ? 2 : 3, lanes = links.map(() => null), wide = Math.max(n, 2);
  const board = { close: 21, sheets: [{ name: 'words', cols: LEFT + long, rows: list.length, pitch: 1.05, print: list.map((_, row) => [-.15, row, row]) }, { name: 'letters', ...graph.room, beside: true }, ...deep ? [] : [{ name: 'queue', cols: 2, start: 1 }], { name: 'order', cols: wide, start: 1 }] };
  // the letters that this version knows of
  const known = new Set(alone ? arrows.flat() : letters), order = Array(n), after = new Map(letters.map(c => [c, arrows.filter(([x]) => x === c).map(([, y]) => y).sort()]));
  let read = 1, filled = 0, told = false;
  const step = (lines, say, more) => snap(lines, say, { read, filled, edges: graph.lines((a, b, i) => lanes[i]), ...more }), id = c => ids[spot.get(c)], listed = (cs, lane = KEPT) => cs.map(c => w(lane, c)).join(cs.length > 2 ? ', ' : ' and '), text = map => `{${map.join(', ')}}`;
  const quiet = () => { rows.forEach(row => row.forEach(block => { at[block].lane = IN; })); lanes.forEach((lane, i) => { if (lane !== null) lanes[i] = IN; }); graph.paint(IN); };
  const put = (c, place, lane) => { const block = tape.copy(id(c)); Object.assign(at[block], { sheet: ORDER, row: 0, col: place, lane, gone: false }); order[place] = { c, block }; filled++; vars.order = `"${deep ? Array.from({ length: n }, (_, i) => order[n - 1 - i]?.c || '').join('') : order.map(({ c }) => c).join('')}"`; return block; };
  function finish(answer, lines, say, circle = []) {
    for (const key of Object.keys(vars)) delete vars[key];
    const right = sorts(answer, list);
    quiet();
    vars[lines[0]] = `"${answer}"`;
    if (answer && right) graph.paint(KEPT);
    order.forEach(({ block }) => { at[block].lane = !answer ? DONE : right ? KEPT : IN; });
    circle.forEach((c, i) => { at[id(c)].lane = right ? NOW : BAD; const k = links.findIndex(([a, b]) => a === spot.get(c) && b === spot.get(circle[(i + 1) % circle.length])); lanes[k] = right ? NOW : BAD; });
    const lost = letters.filter(c => !answer.includes(c)), odd = real.arrows.find(([x, y]) => answer.indexOf(x) > answer.indexOf(y));
    if (!right && answer) lost.forEach(c => { at[id(c)].lane = BAD; });
    if (!right && answer && !lost.length && odd) odd.forEach(c => { at[id(c)].lane = at[order.find(one => one.c === c).block].lane = BAD; });
    step(lines, right ? say : !answer ? `Wrong answer: this version finds ${w(BAD, 'no alphabet')}, but the words are sorted by one.` : lost.length ? `Wrong answer: ${listed(lost, BAD)} ${lost.length === 1 ? 'is' : 'are'} missing in "${answer}".` : odd ? `Wrong answer: in "${answer}", ${w(BAD, odd[1])} comes before ${w(BAD, odd[0])}.` : `Wrong answer: "${answer}". No alphabet sorts these words.`, { bad: !right });
    tape.close(whole);
    if (queue) board.sheets[2].cols = Math.max(2, queue.most);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, letters: n };
  }
  // what every version says in the end, to know if a step is a mistake that matters
  const right = (() => {
    if (!all && !alone) return true;
    if (bad >= 0) return sorts('', list);
    const mine = letters.filter(c => known.has(c)), needs = new Map(mine.map(c => [c, arrows.filter(([, y]) => y === c).length])), line = mine.filter(c => !needs.get(c));
    for (const c of line) for (const y of after.get(c)) { needs.set(y, needs.get(y) - 1); if (!needs.get(y)) line.push(y); }
    return sorts(line.length === mine.length ? line.join('') : '', list);
  })();

  step(['root'], 'The words are sorted by an unknown alphabet. Two words in a row tell us a part of it.');

  let bar;
  for (let k = 1; k < list.length; k++) {
    const [a, b] = [list[k - 1], list[k]], { prefix, places } = compare(a, b, all), first = [...a].findIndex((c, i) => i < b.length && c !== b[i]);
    bar = tape.open(NOW, 1);
    read = k + 1;
    vars.pairs = `w = ${k}`; vars.two = `a = "${a}", b = "${b}"`;
    if (!places.length) {
      quiet();
      [k - 1, k].forEach(r => rows[r].slice(0, b.length).forEach((block, i) => { if (a[i] === b[i]) at[block].lane = KEPT; }));
      if (prefix) rows[k - 1].slice(b.length).forEach(block => { at[block].lane = NOW; });
      step([prefix ? 'prefix' : 'each', 'two', 'pairs'], prefix ? `${w(NOW, a)} starts with ${w(KEPT, b)}, so it has to come after it. No alphabet sorts these words.` : `${w(KEPT, a)} and ${w(KEPT, b)} do not differ in any place, so they say nothing about the letters.`, { ids: [...rows[k - 1], ...rows[k]] });
      tape.close(bar);
      if (prefix) return finish('', ['prefix'], `${all || alone ? 'Right by luck: the' : 'Done. The'} words are not sorted by any alphabet, so the answer is empty.`);
      continue;
    }
    places.forEach((i, j) => {
      const [x, y] = [a[i], b[i]], link = links.findIndex(([p, q]) => p === spot.get(x) && q === spot.get(y)), fresh = lanes[link] === null, extra = i !== first, odd = extra && !right && !told && !real.arrows.some(([p, q]) => p === x && q === y), lane = odd ? BAD : NOW;
      quiet();
      if (odd) { told = true; bar.lane = BAD; }
      [k - 1, k].forEach(r => { rows[r].slice(0, i).forEach((block, c) => { if (a[c] === b[c]) at[block].lane = KEPT; }); at[rows[r][i]].lane = lane; });
      lanes[link] = lane;
      at[id(x)].lane = at[id(y)].lane = lane;
      vars.each = `i = ${i}`; vars.chars = `x = '${x}', y = '${y}'`;
      vars.after = text(letters.flatMap(c => { const next = after.get(c).filter(y => lanes[links.findIndex(([p, q]) => p === spot.get(c) && q === spot.get(y))] !== null); return next.length ? [`${c}=[${next.join(', ')}]`] : []; }));
      step(['arrow', ...all ? [] : ['stop'], 'chars', 'each', 'two', 'pairs'], odd ? `${a} and ${b} also differ in ${w(BAD, x)} and ${w(BAD, y)}. But ${w(BAD, 'only the first difference')} says something.`
        : `${a} and ${b} ${extra ? 'also' : 'first'} differ in ${w(NOW, x)} and ${w(NOW, y)}${fresh ? `, so ${w(NOW, x)} comes before ${w(NOW, y)}` : ', which was known already'}.`, { depth: j ? 2 : 1, ids: [...rows[k - 1], ...rows[k], id(x), id(y)], bad: odd });
    });
    tape.close(bar);
  }
  for (const key of ['pairs', 'two', 'each', 'chars']) delete vars[key];
  quiet();

  const done = new Set, colour = lane => link => { lanes[link] = lane; }, linkOf = (x, y) => links.findIndex(([p, q]) => p === spot.get(x) && q === spot.get(y));
  const sayDone = answer => `Done. "${answer}" has all ${w(KEPT, count(n, 'letter'))}, and it sorts the words.`;
  if (deep) {
    const state = new Map, path = [], paint = now => { letters.forEach(c => { at[id(c)].lane = c === now ? NOW : path.includes(c) ? KEPT : state.get(c) === 2 ? DONE : IN; }); links.forEach(([p, q], k) => { const i = path.indexOf(letters[p]); lanes[k] = i >= 0 && path[i + 1] === letters[q] ? KEPT : IN; }); order.forEach(({ block }) => { at[block].lane = KEPT; }); }, show = () => { vars.state = text([...state].map(([c, v]) => `${c}=${v}`)); };
    let circle = [], k = 0;
    bar = null;
    const visit = (c, from) => {
      if (state.has(c)) {
        const back = state.get(c) === 1;
        paint(from);
        colour(NOW)(linkOf(from, c));
        vars.visit = `c = '${c}'`;
        if (back) { at[id(c)].lane = NOW; circle = path.slice(path.indexOf(c)); }
        step(['known', 'visit', 'go', 'next'], back ? `An arrow leads from ${w(NOW, from)} back to ${w(NOW, c)}, which is on the way here. That is a circle.` : `${c} comes after ${w(NOW, from)} too, but it is in the order already.`, { depth: 2, ids: [id(c), id(from)] });
        return !back;
      }
      if (from === null) { if (bar) tape.close(bar); bar = tape.open(KEPT, 1); k = 0; }
      state.set(c, 1);
      path.push(c);
      paint(c);
      vars.visit = `c = '${c}'`;
      show();
      step(['on', 'visit', ...from === null ? ['empty', 'start'] : ['go', 'next']], from === null ? `The search starts at ${w(NOW, c)} and follows its arrows.` : `An arrow leads from ${w(KEPT, from)} to ${w(NOW, c)}, so the search goes on there.`, { depth: k++ ? 2 : 1, ids: [id(c), ...from === null ? [] : [id(from)]] });
      for (const next of after.get(c)) if (!visit(next, c)) return false;
      path.pop();
      state.set(c, 2);
      paint(null);
      at[id(c)].lane = NOW;
      const block = put(c, n - 1 - filled, NOW);
      vars.visit = `c = '${c}'`;
      show();
      step(['put', 'off', 'visit'], after.get(c).length ? `All that comes after ${w(NOW, c)} is in the order already, so it goes in front of that.` : `Nothing has to come after ${w(NOW, c)}, so it goes ${filled > 1 ? 'in front of the others' : 'to the end of the order'}.`, { depth: 2, on: ORDER, ids: [id(c), block] });
      return true;
    };
    for (const c of letters) if (!state.has(c)) { vars.start = `c = '${c}'`; if (!visit(c, null)) { tape.close(bar); return finish('', ['empty'], 'Done. The letters go round in a circle, so no alphabet sorts these words.', circle); } }
    tape.close(bar);
    return finish(order.map(({ c }) => c).join(''), ['ret'], sayDone(order.map(({ c }) => c).join('')));
  }

  const mine = letters.filter(c => known.has(c)), needs = new Map(mine.map(c => [c, arrows.filter(([, y]) => y === c).length])), show = () => { vars.needs = text(mine.map(c => `${c}=${needs.get(c)}`)); vars.queue = `[${queue.items.map(({ item }) => item).join(', ')}]`; }, add = c => { at[id(c)].lane = KEPT; return queue.push(id(c), c, { lane: KEPT }); };
  const free = mine.filter(c => !needs.get(c)), lost = letters.filter(c => !known.has(c)), odd = alone && !right && lost.length > 0;
  bar = tape.open(odd ? BAD : KEPT, 1);
  free.forEach(add);
  if (odd) lost.forEach(c => { at[id(c)].lane = BAD; });
  show();
  step(['free', 'start', 'queue', 'needs'], odd ? `${free.length ? `${listed(free)} ${free.length === 1 ? 'joins' : 'join'} the queue. But ` : ''}${listed(lost, BAD)} ${lost.length === 1 ? 'has' : 'have'} no arrow, and this version ${w(BAD, `does not know ${lost.length === 1 ? 'it' : 'them'}`)}.` : free.length ? `Nothing comes before ${listed(free)}, so ${free.length === 1 ? 'it joins' : 'they join'} the queue.` : 'Something comes before every letter, so none of them joins the queue.', { ids: free.length ? [...free.map(id), ...queue.ids] : null, bad: odd });
  tape.close(bar);
  while (queue.size) {
    const c = queue.shift(), next = after.get(c), opened = [];
    bar = tape.open(KEPT, 1);
    lanes.forEach((lane, i) => { if (lane === NOW) lanes[i] = DONE; });
    letters.forEach(c => { at[id(c)].lane = done.has(c) ? DONE : queue.items.some(({ item }) => item === c) ? KEPT : IN; });
    order.forEach(({ block }) => { at[block].lane = KEPT; });
    done.add(c);
    next.forEach(y => { needs.set(y, needs.get(y) - 1); lanes[linkOf(c, y)] = NOW; if (!needs.get(y)) opened.push(y); });
    const block = put(c, filled, NOW), joined = opened.map(add), rest = next.filter(y => needs.get(y));
    at[id(c)].lane = NOW;
    vars.take = `c = '${c}'`;
    show();
    step(['put', ...opened.length ? ['add'] : [], ...next.length ? ['next'] : [], 'take', 'loop'], `${w(NOW, c)} is next in the order. ${!next.length ? 'No letter was waiting for it.' : [...opened.length ? [`Nothing else comes before ${listed(opened)}, so ${opened.length === 1 ? 'it joins' : 'they join'}${rest.length ? '' : ' the queue'}.`] : [], ...rest.length ? [`${rest.join(rest.length > 2 ? ', ' : ' and ')} still ${rest.length === 1 ? 'has' : 'have'} to wait.`] : []].join(' ')}`, { on: ORDER, ids: [id(c), block, ...next.map(id), ...joined] });
    at[id(c)].lane = DONE;
    tape.close(bar);
  }
  const answer = order.map(({ c }) => c).join('');
  if (filled === mine.length) return finish(answer, ['ret'], all ? 'Right by luck: what the other letters say fits as well.' : alone ? 'Right by luck: every letter has an arrow.' : sayDone(answer));
  const left = mine.filter(c => !done.has(c)), back = [left[0]];
  for (;;) {
    const before = arrows.find(([x, y]) => y === back[0] && left.includes(x))[0], again = back.indexOf(before);
    if (again >= 0) return finish('', ['ret'], `${all || alone ? 'Right by luck: these' : 'Done. These'} letters go round in a circle, so no alphabet sorts the words.`, back.slice(0, again + 1));
    back.unshift(before);
  }
}
