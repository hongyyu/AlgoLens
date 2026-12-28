/* High Five, with no drawing in this file. trace(kind, { list }) runs the real algorithm on pairs of an id and a score, and records every step
   on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { heap: {}, sort: {}, early: {}, hash: {} };

const heapJava = kind => `import java.util.*;

class Solution {
    public int[][] highFive(int[][] items) {§root
${kind === 'hash' ? `        // Mistake: a HashMap does not keep the ids in order
        Map<Integer, PriorityQueue<Integer>> best = new HashMap<>();§best` : `        // The scores of each student, with the lowest on top. A TreeMap keeps the ids in order
        Map<Integer, PriorityQueue<Integer>> best = new TreeMap<>();§best`}
        for (int[] item : items) {§loop
            PriorityQueue<Integer> heap = best.computeIfAbsent(item[0], id -> new PriorityQueue<>());§heap
            heap.offer(item[1]);§offer
            if (heap.size() > 5) heap.poll();§poll
        }
        int[][] result = new int[best.size()][];§result
        int n = 0;
        for (int id : best.keySet()) {§ids
            int sum = 0;
${kind === 'early' ? `            // Mistake: every score is divided on its own, and what is left over each time is lost
            for (int score : best.get(id)) sum += score / 5;§sum
            result[n++] = new int[] { id, sum };§put` : `            for (int score : best.get(id)) sum += score;§sum
            result[n++] = new int[] { id, sum / 5 };§put`}
        }
        return result;§ret
    }
}`;
const sortJava = `import java.util.*;

class Solution {
    public int[][] highFive(int[][] items) {§root
        // By id, and for each student from the highest score down
        Arrays.sort(items, (a, b) -> a[0] != b[0] ? a[0] - b[0] : b[1] - a[1]);§sort
        List<int[]> result = new ArrayList<>();§result
        for (int i = 0; i < items.length; i++) {§loop
            if (i > 0 && items[i][0] == items[i - 1][0]) continue;§skip
            int sum = 0;
            for (int j = i; j < i + 5; j++) sum += items[j][1];§sum
            result.add(new int[] { items[i][0], sum / 5 });§put
        }
        return result.toArray(new int[0][]);§ret
    }
}`;
const listing = kind => javaLines(kind === 'sort' ? sortJava : heapJava(kind));

const five = Math.trunc, add = list => list.reduce((sum, v) => sum + v, 0);
// what the answer should be: every id with the average of its five best scores
const wanted = list => [...new Set(list.map(([id]) => id))].sort((a, b) => a - b).map(id => [id, Math.floor(add(list.filter(item => item[0] === id).map(([, score]) => score).sort((a, b) => b - a).slice(0, 5)) / 5)]);

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, sorted = kind === 'sort', early = kind === 'early', hash = kind === 'hash', want = wanted(list), all = tape.open(IN, 0), OUT = 2, ZONE = 5;
  // every item is a pile, with the id on the score
  const items = list.map(([id, score], col) => [tape.add(score, { sheet: 0, col, level: 0 }), tape.add(id, { sheet: 0, col, level: 1 })]), result = [], cells = [];
  const students = want.length, board = { close: 24, sheets: [{ name: 'items', cols: n }, sorted ? { name: 'sorted', cols: n, start: 1 } : { name: 'best', cols: students * ZONE - 1, rows: 3, pitch: 1.25, start: 1 }, { name: 'result', cols: Math.max(students, 3), start: 1 }] };
  const everybody = students === 1 ? 'The student has the average of the' : `${students === 2 ? 'Both' : `All ${students}`} students have the average of their`, heaps = new Map;                              // id: { id, name: its block, heap }
  let seen = 0, kept = 0;
  const step = (lines, say, more) => snap(lines, say, { seen, kept, done: result.length, on: 1, edges: [...heaps.values()].flatMap(({ heap }) => heap.edges), ...more });
  function finish(good) {
    const right = JSON.stringify(result) === JSON.stringify(want), off = result.findIndex((pair, i) => pair.join() !== want[i].join());
    vars.ret = `[${result.map(pair => `[${pair.join(', ')}]`).join(', ')}]`;
    step(['ret'], right ? good : hash ? `Wrong answer: the averages are right, but student ${w(BAD, want[off][0])} should come ${off ? 'before' : 'first, not'} ${w(BAD, result[off][0])}.`
      : `Wrong answer: the average of student ${result[off][0]} is ${want[off][1]}, and not ${w(BAD, result[off][1])}.`, { on: OUT, ids: cells.flat(), bad: !right });
    tape.close(all);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: result, right, students };
  }
  // one more pair for the result, from the block with the id
  function put(id, average, from) {
    const i = result.length, off = want[i], pair = [tape.add(average, { sheet: OUT, row: 0, col: i, level: 0 }), tape.copy(from, id)];
    result.push([id, average]);
    cells.push(pair);
    Object.assign(at[pair[1]], { sheet: OUT, row: 0, col: i, level: 1, gone: false, text: undefined });
    const wrong = off[0] !== id ? 1 : off[1] !== average ? 0 : -1;
    pair.forEach((block, k) => { at[block].lane = k === wrong ? BAD : k ? KEPT : IN; });
    return { pair, wrong: wrong >= 0 };
  }

  if (sorted) {
    step(['root'], 'After sorting the items, the five best scores of each student stand side by side.', { on: 0 });
    const order = list.map((_, i) => i).sort((a, b) => list[a][0] - list[b][0] || list[b][1] - list[a][1] || a - b);
    const row = order.map((i, col) => items[i].map((from, level) => { const id = tape.copy(from); Object.assign(at[id], { sheet: 1, row: 0, col, level, lane: level ? NOW : IN, gone: false }); return id; }));
    items.flat().forEach(id => { at[id].lane = DONE; });
    kept = n;
    step(['sort'], 'They are sorted by id, and the scores of each student go down from the highest one.', { ids: row.flat() });
    for (let i = 0; i < n; i++) {
      const id = list[order[i]][0];
      if (i && id === list[order[i - 1]][0]) continue;
      const bar = tape.open(KEPT, 1), scores = order.slice(i, i + 5).map(k => list[k][1]), sum = add(scores), end = order.filter(k => list[k][0] <= id).length;
      row.forEach((pair, col) => { at[pair[1]].lane = col < i ? DONE : col < i + 5 ? KEPT : col < end ? DONE : IN; });
      seen = end;
      vars.loop = `i = ${i}`; vars.sum = `sum = ${sum}`;
      put(id, five(sum / 5), row[i][1]);
      step(['put', 'sum', 'loop'], `Student ${w(KEPT, id)}: ${scores.join(' + ')} = ${sum}, and ${sum} / 5 is ${five(sum / 5)}.`, { ids: [...row.slice(i, i + 5).flat(), ...cells.flat()] });
      tape.close(bar);
    }
    delete vars.loop; delete vars.sum;
    row.forEach(pair => { at[pair[1]].lane = DONE; });
    cells.forEach(([score, id]) => { at[id].lane = KEPT; at[score].lane = IN; });
    seen = n;
    return finish(`Done. ${everybody} five best scores.`);
  }

  // the students in the order in which the map gives them, each with a place for a tree of 6 scores
  const order = () => hash ? hashOrder(list.slice(0, seen).map(([id]) => id)) : [...heaps.keys()].sort((a, b) => a - b);
  const seat = () => order().forEach((id, i) => { const student = heaps.get(id), moved = student.zone !== i; student.zone = i; if (moved) { const next = makeHeap(tape, 1, (a, b) => a.v < b.v, { most: 6, col: i * ZONE }); next.items.push(...student.heap?.items || []); student.heap = next; next.seat(); } Object.assign(at[student.name], { sheet: 1, row: 0, col: i * ZONE, level: 0 }); });
  const paint = () => heaps.forEach(({ name, heap }) => { at[name].lane = IN; heap.items.forEach(({ ids: [id], from }) => { at[id].lane = KEPT; at[items[from][0]].lane = KEPT; }); });
  step(['best', 'root'], hash ? 'Every student gets a heap for the five best scores. Here, a HashMap keeps these heaps.' : 'Every student gets a heap for the five best scores, with the lowest of them on top.');
  list.forEach(([id, v], i) => {
    const bar = tape.open(NOW, 1), fresh = !heaps.has(id);
    seen = i + 1;
    if (fresh) { const name = tape.copy(items[i][1], id); at[name].gone = false; heaps.set(id, { id, name, zone: -1 }); }
    seat();
    const { heap, name } = heaps.get(id), copy = tape.copy(items[i][0], v);
    at[copy].gone = false;
    heap.offer({ v, ids: [copy], from: i });
    kept++;
    paint();
    items.slice(0, i).forEach(pair => { at[pair[1]].lane = DONE; });
    [name, copy, ...items[i]].forEach(id => { at[id].lane = NOW; });
    vars.loop = `item = [${id}, ${v}]`;
    step(['offer', 'heap', 'loop'], fresh ? `Student ${w(NOW, id)} is new and gets a heap. ${w(NOW, v)} goes into it.` : `${w(NOW, v)} goes into the heap of student ${w(NOW, id)}${heap.top.from === i ? ', and to the top' : ''}.`, { ids: [name, ...heap.ids] });
    if (heap.size > 5) {
      const out = heap.poll();
      kept--;
      paint();
      at[name].lane = NOW;
      items[i].forEach(id => { at[id].lane = DONE; });
      if (out.from !== i) at[items[i][0]].lane = KEPT;
      at[out.ids[0]].gone = true;
      at[items[out.from][0]].lane = DONE;
      step(['poll', 'loop'], `6 scores are one too many, so the top leaves: ${out.v}, the lowest.`, { depth: 2, ids: [name, ...heap.ids] });
    }
    tape.close(bar);
  });
  delete vars.loop;
  paint();
  items.forEach(pair => { at[pair[1]].lane = DONE; });
  for (const id of order()) {
    const bar = tape.open(KEPT, 1), { heap, name } = heaps.get(id), scores = heap.items.map(({ v }) => v), sum = early ? add(scores.map(v => five(v / 5))) : add(scores), average = early ? sum : five(sum / 5);
    heaps.forEach(other => { [other.name, ...other.heap.ids].forEach(block => { at[block].lane = other.id === id ? KEPT : IN; }); });
    vars.ids = `id = ${id}`; vars.sum = `sum = ${sum}`;
    const i = result.length, { pair, wrong } = put(id, average, name), before = want[i][0];
    step(['put', 'sum', 'ids'], early ? `Student ${w(KEPT, id)}: ${scores.map(v => five(v / 5)).join(' + ')} is ${wrong ? w(BAD, average) : average}.${wrong ? ` But ${add(scores)} / 5 ${w(BAD, `would be ${five(add(scores) / 5)}`)}.` : ' Not enough is lost to make a difference.'}`
      : wrong ? `The HashMap gives student ${w(BAD, id)} ${i ? 'now' : 'first'}, but ${before} should come ${i ? 'here' : 'before that'}.` : `Student ${w(KEPT, id)}: ${scores.join(' + ')} = ${sum}, and ${sum} / 5 is ${average}.`, { ids: [name, ...heap.ids, ...pair], bad: wrong });
    tape.close(bar);
  }
  delete vars.ids; delete vars.sum;
  heaps.forEach(({ name, heap }) => { [name, ...heap.ids].forEach(id => { at[id].lane = IN; }); });
  return finish(early ? 'Right by luck: too little was left over to change an average.' : hash ? `Right by luck: ${students > 1 ? 'this HashMap happens to give the ids in order' : 'one student has no order'}.` : `Done. ${everybody} five best scores.`);
}
