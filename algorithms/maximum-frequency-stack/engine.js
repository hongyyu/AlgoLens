/* Maximum Frequency Stack, with no drawing in this file. trace(kind, { list }) runs the real algorithm on a list of calls and records every
   step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { stacks: {}, heap: {}, tie: {}, stays: {} };

const stacksJava = stays => `import java.util.*;

class FreqStack {
    private final Map<Integer, Integer> count = new HashMap<>();§count
    // Stack 1 has every number, stack 2 those that came a second time, and so on
    private final Map<Integer, Deque<Integer>> stacks = new HashMap<>();§stacks
    private int max = 0;§max

    public void push(int val) {§push
        int times = count.merge(val, 1, Integer::sum);§times
        max = Math.max(max, times);§grow
        stacks.computeIfAbsent(times, t -> new ArrayDeque<>()).push(val);§put
    }

    public int pop() {§pop
        int val = stacks.get(max).pop();§take
${stays ? `        // Mistake: the count stays, so val lands on a stack that is too high when it comes back` : `        count.merge(val, -1, Integer::sum);§less`}
        if (stacks.get(max).isEmpty()) max--;§shrink
        return val;§ret
    }
}`;
const heapJava = tie => `import java.util.*;

class FreqStack {
    private final Map<Integer, Integer> count = new HashMap<>();§count
${tie ? `    // Mistake: it says nothing about which of two equally frequent numbers is newer
    private final PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> b[1] - a[1]);§heap` : `    // On top is the number that was there most often when it came, and of those the newest
    private final PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> a[1] != b[1] ? b[1] - a[1] : b[2] - a[2]);§heap`}
    private int time = 0;

    public void push(int val) {§push
        heap.offer(new int[] { val, count.merge(val, 1, Integer::sum), time++ });§put
    }

    public int pop() {§pop
        int val = heap.poll()[0];§take
        count.merge(val, -1, Integer::sum);§less
        return val;§ret
    }
}`;
const listing = kind => javaLines(kind === 'heap' || kind === 'tie' ? heapJava(kind === 'tie') : stacksJava(kind === 'stays'));
const often = n => n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`;

// what every pop should return: of the most frequent numbers the one that came last
function popsOf(list) {
  const there = [], times = v => there.filter(x => x === v).length;
  return list.map(([name, x]) => {
    if (name === 'push') { there.push(x); return undefined; }
    const most = Math.max(...there.map(times)), at = there.findLastIndex(v => times(v) === most);
    return there.splice(at, 1)[0];
  });
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, heaped = kind === 'heap' || kind === 'tie', tie = kind === 'tie', stays = kind === 'stays', wants = popsOf(list), all = tape.open(IN, 0), MAIN = 0;
  const series = makeSeries(tape, 2, list, wants), map = makeMap(tape, 1), different = new Set(list.flatMap(([, x]) => x ?? [])).size, truth = new Map;           // truth: how often each number is really there
  // a dry run says how large the heap gets, or how many stacks there are
  let most = 1;
  { let size = 0; const counts = new Map, there = wants.map(() => 0); list.forEach(([name, x], i) => { if (name === 'push') { size++; counts.set(x, (counts.get(x) || 0) + 1); } else { size--; if (!stays) counts.set(wants[i], counts.get(wants[i]) - 1); } most = Math.max(most, heaped ? size : Math.max(...counts.values())); there[i] = size; }); }
  const heap = heaped ? makeHeap(tape, MAIN, (a, b) => a.times > b.times || !tie && a.times === b.times && a.time > b.time, { most }) : null, piles = Array.from({ length: most + 1 }, (_, times) => makePile(tape, MAIN, times));
  // the stacks can get high, so they stand at the back, where they hide nothing. Stack 1 is in column 1, beside the name of the sheet
  const board = { close: 24, sheets: [heaped ? { name: 'heap', ...heap.room } : { name: 'stacks', cols: Math.max(most, 3) + 1, print: Array.from({ length: most }, (_, i) => [i + 1, i + 1]) }, { name: 'count', cols: different + 1, rows: 2, pitch: 1.15, print: [[0, 'num', 0], [0, 'count', 1]] }, series.sheet(Math.max(series.count, 3))] };
  let size = 0, max = 0, time = 0, broken = false;
  const step = (lines, say, more) => snap(lines, say, { ...series.now, size, on: MAIN, edges: heap?.edges || [], tags: !heaped && max ? [{ name: 'max', ...piles[max].ids.length ? { id: piles[max].top } : { cell: [MAIN, max] }, side: 'up', lane: KEPT }] : [], ...more });
  const blocks = () => heaped ? heap.items.map(({ ids }) => ids.at(-1)) : piles.flatMap(({ ids }) => ids), key = v => map.ids(v)[0];
  const paint = () => { map.all.forEach(id => { at[id].lane = IN; }); blocks().forEach(id => { at[id].lane = IN; }); heap?.items.forEach(({ ids: [id] }) => { at[id].lane = IN; }); if (heaped && heap.size) at[heap.top.ids[1]].lane = KEPT; };
  const note = () => { vars.count = map.text(); if (!heaped) vars.max = `max = ${max}`; };

  step(heaped ? ['heap'] : ['stacks', 'max'], heaped ? tie ? 'The heap has the number on top that was there most often when it came.' : 'On top of the heap is the most frequent number, and of equally frequent ones the newest.' : 'A number that comes for the third time goes onto stack 3, although it is on 1 and 2 already.');
  note();
  for (const call of list) {
    const [name, x] = call, add = name === 'push';
    series.begin(add ? NOW : KEPT, callText(call));
    paint();
    if (add) {
      const real = (truth.get(x) || 0) + 1, times = (map.get(x) || 0) + 1, wrong = times !== real;
      truth.set(x, real);
      size++;
      const id = tape.add(x, { sheet: MAIN, col: 0, lane: NOW });
      map.put(x, times, id);
      vars.push = `val = ${x}`;
      if (heaped) { const foot = tape.add(times, { sheet: MAIN, col: 0 }); heap.offer({ v: x, times, time: time++, ids: [foot, id] }); } else { max = Math.max(max, times); piles[times].push(id); }
      paint();
      at[id].lane = at[key(x)].lane = wrong ? BAD : NOW;
      if (wrong) at[map.ids(x)[1]].lane = BAD;
      note();
      step(heaped ? ['put', 'push'] : ['put', 'grow', 'times', 'push'], wrong ? `${w(BAD, x)} is there ${often(real)}, but its count ${w(BAD, 'did not go down')} before. So it goes onto stack ${w(BAD, times)}.`
        : heaped ? `${w(NOW, x)} is there ${often(times)} now, and goes into the heap with that number.` : `${w(NOW, x)} is there ${often(times)} now, so it goes onto stack ${times}.`, { ids: [id, ...blocks()], bad: wrong });
      delete vars.push;
    } else if (!heaped && !piles[max].ids.length) {
      const { id } = series.give('error');
      broken = true;
      step(['take', 'pop'], `max is ${max}, but ${w(BAD, `stack ${max} is empty`)}. So Java stops with ${w(BAD, 'an error')}.`, { on: 2, ids: [id, ...blocks()], bad: true });
      series.end();
      break;
    } else {
      const want = series.want(), rivals = heaped ? heap.items.filter(({ times }) => times === heap.top.times).map(({ v }) => v) : [];
      let v, id, was = max;
      if (heaped) { const top = heap.poll(); v = top.v; id = top.ids[1]; at[top.ids[0]].gone = true; } else { id = piles[max].pop(); v = tape.blocks[id].marks[0]; if (!piles[max].ids.length) max--; }
      const { right } = series.give(v, id, true);
      truth.set(v, truth.get(v) - 1);
      size--;
      if (!stays) map.put(v, map.get(v) - 1);
      paint();
      at[id].lane = right ? KEPT : BAD;
      at[key(v)].lane = right ? KEPT : BAD;
      note();
      const other = right ? rivals.find(r => r !== v) : want, lower = !heaped && max < was ? ` max goes down to ${max}.` : '';
      step(['take', ...stays ? [] : ['less'], ...!heaped && max < was ? ['shrink'] : [], 'pop'], heaped ? right ? other === undefined || tie ? `${w(KEPT, v)} is on top of the heap, so pop returns it.` : `${w(KEPT, v)} and ${other} are there equally often, but ${v} is newer. So pop returns ${w(KEPT, v)}.` : `${w(BAD, v)} is on top and pop returns it. But ${want} is there as often, and ${w(BAD, 'is newer')}.`
        : right ? `${w(KEPT, v)} is on top of stack ${was}, the highest one, so pop returns it.${lower}` : `${w(BAD, v)} is on top of stack ${was}, so pop returns it. But ${want} ${w(BAD, 'should come now')}.${lower}`, { on: 2, ids: [id, ...blocks()], bad: !right });
    }
    series.end();
  }
  paint();
  const wrong = broken ? 1 : series.wrong();
  step(heaped ? ['heap'] : ['stacks'], broken ? `The ${w(BAD, 'error')} ends the program, because a number was on a stack that was too high.` : wrong ? `${count(wrong, 'answer is', 'answers are')} ${w(BAD, 'wrong')}, because ${tie ? 'the heap does not know what is newer' : 'a number was on a stack that was too high'}.`
    : tie ? 'Right by luck: the heap happened to give the newest number each time.' : stays ? 'Right by luck: no number that came back landed too high when it mattered.' : heaped ? 'Done. With more numbers, every call takes a little longer.' : 'Done. Every call took the same short time, however many numbers there are.', { on: series.count ? 2 : MAIN, bad: wrong > 0 });
  tape.close(all);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: series.got, right: !wrong, broken };
}
