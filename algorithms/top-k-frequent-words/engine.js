/* Top K Frequent Words, with no drawing in this file. trace(kind, { list, k }) runs the real algorithm on a list of words and records every
   step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { heap: {}, sort: {}, tie: {}, turned: {} };

const heapJava = kind => `import java.util.*;

class Solution {
    public List<String> topKFrequent(String[] words, int k) {§root
        Map<String, Integer> count = new HashMap<>();§map
        for (String word : words) count.merge(word, 1, Integer::sum);§count
${kind === 'tie' ? `        // Mistake: of two equally frequent words, the first in the alphabet is on top, so it leaves
        PriorityQueue<String> heap = new PriorityQueue<>((a, b) ->
                count.get(a).equals(count.get(b)) ? a.compareTo(b) : count.get(a) - count.get(b));§heap` : `        // On top is what leaves first: the least frequent word, and of equally frequent ones the last in the alphabet
        PriorityQueue<String> heap = new PriorityQueue<>((a, b) ->
                count.get(a).equals(count.get(b)) ? b.compareTo(a) : count.get(a) - count.get(b));§heap`}
        for (String word : count.keySet()) {§loop
            heap.offer(word);§offer
            if (heap.size() > k) heap.poll();§poll
        }
        LinkedList<String> top = new LinkedList<>();§top
${kind === 'turned' ? `        // Mistake: the heap gives the least frequent word first, and that is where it stays
        while (!heap.isEmpty()) top.add(heap.poll());§fill` : `        while (!heap.isEmpty()) top.addFirst(heap.poll());§fill`}
        return top;§ret
    }
}`;
const sortJava = `import java.util.*;

class Solution {
    public List<String> topKFrequent(String[] words, int k) {§root
        Map<String, Integer> count = new HashMap<>();§map
        for (String word : words) count.merge(word, 1, Integer::sum);§count
        List<String> top = new ArrayList<>(count.keySet());§list
        // The most frequent first, and equally frequent ones in the order of the alphabet
        top.sort((a, b) -> count.get(a).equals(count.get(b)) ? a.compareTo(b) : count.get(b) - count.get(a));§sort
        return top.subList(0, k);§ret
    }
}`;
const listing = kind => javaLines(kind === 'sort' ? sortJava : heapJava(kind));

const often = n => n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`;
// how often each word is there, and the k that come first
const counts = list => { const all = new Map; for (const word of list) all.set(word, (all.get(word) || 0) + 1); return all; };
const ranked = list => { const all = counts(list); return [...all.keys()].sort((a, b) => all.get(b) - all.get(a) || (a < b ? -1 : 1)); };

function trace(kind, { list, k }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, sorted = kind === 'sort', tie = kind === 'tie', turned = kind === 'turned', all = tape.open(IN, 0);
  const often_ = counts(list), size = often_.size, want = ranked(list).slice(0, k), order = hashOrder(list), MAP = 1, WORK = 2, early = (a, b) => a < b;
  const row = list.map((v, col) => tape.add(v, { sheet: 0, col })), map = makeMap(tape, MAP);
  const heap = sorted ? null : makeHeap(tape, WORK, (a, b) => a.n - b.n < 0 || a.n === b.n && early(...tie ? [a.word, b.word] : [b.word, a.word]), { most: Math.min(size, k + 1), cols: n - k - 1.5 }), out = sorted ? 0 : heap.room.cols + 1.5, middle = sorted ? 0 : (heap.room.rows - 1) / 2;
  const board = { close: 24, sheets: [{ name: 'words', cols: n }, { name: 'count', cols: size + 1, rows: 2, pitch: 1.15, start: 1, print: [[0, 'word', 0], [0, 'count', 1]] },
    sorted ? { name: 'top', cols: Math.max(size, 3), start: 2 } : { name: 'heap', ...heap.room, cols: out + k, start: 2, print: [[out - 1, 'top', middle]] }] };
  let seen = 0, kept = 0, done = 0;
  const step = (lines, say, more) => snap(lines, say, { seen, kept, done, on: WORK, edges: heap?.edges || [], ...more });
  const lit = (word, lane) => { at[map.ids(word)[0]].lane = lane; }, result = [], cells = [];
  // a pile with the word on its count
  const pile = word => [...map.ids(word)].reverse().map((id, level) => { const copy = tape.copy(id, tape.blocks[id].marks[0] === word ? word : often_.get(word)); at[copy].gone = false; at[copy].level = level; return copy; });
  function finish(lines, good) {
    const right = result.join() === want.join();
    result.forEach((word, i) => { const fine = word === want[i]; at[cells[i]].lane = fine ? KEPT : BAD; lit(word, fine ? KEPT : BAD); });
    const missed = want.find(word => !result.includes(word)), extra = result.find(word => !want.includes(word)), first = want.find((word, i) => result[i] !== word);
    if (missed) lit(missed, BAD);
    vars.ret = `[${result.join(', ')}]`;
    step(lines, right ? good : missed ? `Wrong answer: ${w(BAD, missed)} should be there, not ${w(BAD, extra)}. It comes first in the alphabet.`
      : turned ? `Wrong answer: these are the right words, but ${w(BAD, first)} should come ${w(BAD, 'first')}.` : `Wrong answer: ${w(BAD, first)} is as frequent as ${w(BAD, result[want.indexOf(first)])}, and should come before it.`, { ids: cells, bad: !right });
    tape.close(all);
    return { kind, list, k, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: result, right, size };
  }

  step(['root', 'map'], 'First, a map counts how often each word is there.', { on: 0 });
  for (const word of order) map.put(word, often_.get(word), row[list.indexOf(word)]);
  map.all.forEach(id => { at[id].lane = IN; });
  row.forEach(id => { at[id].lane = DONE; });
  vars.map = map.text();
  step(['count', 'map'], size === 1 ? `${list[0]} is the only word.` : `There are ${size} different words, and the map has the count of each.`, { on: MAP, ids: map.all });

  if (sorted) {
    let piles = order.map(word => ({ word, ids: pile(word) }));
    const seat = () => piles.forEach(({ ids }, col) => ids.forEach((id, level) => Object.assign(at[id], { sheet: WORK, row: 0, col, level })));
    seat();
    piles.forEach(({ ids }) => { at[ids[0]].lane = IN; at[ids[1]].lane = NOW; });
    seen = kept = size;
    vars.list = `[${order.join(', ')}]`;
    step(['list'], size === 1 ? 'It goes into a list.' : `All ${size} go into a list, in no special order.`, { ids: piles.flatMap(({ ids }) => ids) });
    piles = ranked(list).map(word => piles.find(pile => pile.word === word));
    seat();
    vars.list = `[${piles.map(({ word }) => word).join(', ')}]`;
    step(['sort', 'list'], 'The most frequent word comes first. Equally frequent ones stand in the order of the alphabet.', { ids: piles.flatMap(({ ids }) => ids) });
    piles.forEach(({ word, ids }, i) => { at[ids[1]].lane = i < k ? KEPT : DONE; lit(word, i < k ? KEPT : DONE); if (i < k) { result.push(word); cells.push(ids[1]); } });
    done = k;
    return finish(['ret'], `Done. The first ${k > 1 ? `${k} words are` : 'word is'} the answer.`);
  }

  const paint = () => heap.items.forEach(({ word, ids }) => { at[ids[0]].lane = IN; at[ids[1]].lane = KEPT; lit(word, KEPT); });
  step(['heap'], `The heap keeps ${count(k, 'word')}. ${k > 1 ? 'The one that should leave first is on top.' : 'Any other one leaves.'}`);
  for (const word of order) {
    const bar = tape.open(NOW, 1), times = often_.get(word), ids = pile(word), full = heap.size >= k;
    heap.offer({ word, n: times, ids });
    paint();
    at[ids[1]].lane = NOW; lit(word, NOW);
    seen++; kept = heap.size;
    vars.loop = `word = ${word}`;
    step(['offer', 'loop'], `${w(NOW, word)} is there ${often(times)}. It goes into the heap${heap.top.word === word && heap.size > 1 ? ', and to the top.' : '.'}`, { ids: heap.ids });
    if (full) {
      const gone = heap.take(), bad = want.includes(gone.word), equal = heap.items.filter(({ n }) => n === gone.n).map(({ word }) => word).sort()[bad ? 'at' : 'slice'](-1);
      heap.sink();
      paint();
      gone.ids.forEach(id => { at[id].gone = true; });
      lit(gone.word, bad ? BAD : DONE);
      kept = heap.size;
      step(['poll', 'loop'], bad ? `One too many, so the top leaves. But ${w(BAD, gone.word)} ${w(BAD, 'comes before')} ${equal}, which is as frequent.`
        : `One too many, so the top leaves: ${gone.word}, ${equal.length ? `as frequent as ${equal[0]}${early(gone.word, equal[0]) ? '' : ' but later in the alphabet'}` : 'the least frequent'}.`, { depth: 2, ids: heap.ids, bad });
    }
    tape.close(bar);
  }
  delete vars.loop;
  for (let i = k - 1; i >= 0; i--) {
    const { word, ids } = heap.take(), col = turned ? k - 1 - i : i, bad = turned && want[col] !== word, id = ids[1];
    heap.sink();
    at[ids[0]].gone = true;
    Object.assign(at[id], { sheet: WORK, row: middle, col: out + col, level: 0, lane: bad ? BAD : KEPT });
    if (turned) { result.push(word); cells.push(id); } else { result.unshift(word); cells.unshift(id); }
    done++;
    vars.top = `[${result.join(', ')}]`;
    step(['fill', 'top'], turned ? i === k - 1 ? k > 1 ? `The least frequent of them comes out first, and ${w(BAD, word)} ${w(BAD, 'stays in front')}.` : `${w(KEPT, word)} is the only one in the heap.` : `${w(bad ? BAD : KEPT, word)} comes out next, and goes behind it.`
      : i ? `${w(KEPT, word)} is on top now, so it comes ${i === k - 1 ? 'last' : 'before the others'} in the result.` : `${w(KEPT, word)} was ${k > 1 ? 'in the heap to the end, so it comes first' : 'the only one in the heap'}.`, { ids: [...heap.ids, ...cells], bad });
  }
  return finish(['ret'], tie ? `Right by luck: ${size === k ? 'no word had to leave, and no two are there equally often' : 'no two words were equally frequent where it matters'}.` : turned ? 'Right by luck: one word has no order.' : `Done. ${k > 1 ? `These ${k} words are` : 'This word is'} there most often.`);
}
