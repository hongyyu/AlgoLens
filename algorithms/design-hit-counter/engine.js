/* Design Hit Counter, with no drawing in this file. trace(kind, { list }) runs the real algorithm on a list of calls and records every step
   on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { queue: {}, buckets: {}, late: {} };

const queueJava = late => `import java.util.*;

class HitCounter {
    private final Queue<Integer> hits = new LinkedList<>();§root

    public void hit(int timestamp) {§hit
        hits.offer(timestamp);§offer
    }

    public int getHits(int timestamp) {§get
${late ? `        // Mistake: a hit from exactly 300 seconds ago is too old as well
        while (!hits.isEmpty() && hits.peek() < timestamp - 300) {§old` : `        // Hits from 300 seconds ago or more do not count
        while (!hits.isEmpty() && hits.peek() <= timestamp - 300) {§old`}
            hits.poll();§poll
        }
        return hits.size();§size
    }
}`;
const bucketsJava = `class HitCounter {
    // One bucket for each of the last 300 seconds
    private final int[] times = new int[300], hits = new int[300];§root

    public void hit(int timestamp) {§hit
        int i = timestamp % 300;§place
        if (times[i] != timestamp) {§other
            // What is in the bucket is 300 seconds old or more
            times[i] = timestamp;§time
            hits[i] = 0;§zero
        }
        hits[i]++;§plus
    }

    public int getHits(int timestamp) {§get
        int total = 0;§total
        for (int i = 0; i < 300; i++) {§each
            if (times[i] > timestamp - 300) total += hits[i];§sum
        }
        return total;§size
    }
}`;
const listing = kind => javaLines(kind === 'buckets' ? bucketsJava : queueJava(kind === 'late'));

/* ---- what each version costs ---- */
const COSTS = {
  queue: {
    time: { calls: { hit: { worst: '1' }, getHits: { average: '1', worst: 'n' } }, why: 'getHits throws out the hits that are too old, which can be all n of them. But each is only thrown out once, so on average a call takes a few steps.' },
    space: { worst: 'n', why: 'The queue holds a number for each of the n hits, until getHits finds that they are too old.' }
  },
  buckets: {
    time: { calls: { 'hit, getHits': { worst: '1' } }, why: 'hit changes one bucket. getHits always adds up all 300 of them, no matter how many hits there were.' },
    space: { worst: '1', why: 'Two arrays with 300 places, no matter how many hits there are.' }
  },
  late: {
    time: { calls: { hit: { worst: '1' }, getHits: { average: '1', worst: 'n' } }, why: 'The same as Queue. Only one sign is different.' },
    space: { worst: 'n', why: 'The queue holds a number for each of the n hits, until getHits finds that they are too old.' }
  },
  note: 'With few hits, the queue has less to do. With thousands in a second, the buckets still need no more room and never more than 300 steps.'
};

// how many hits came in the 300 seconds up to each getHits
const answersOf = list => list.map(([name, t], i) => name === 'hit' ? undefined : list.slice(0, i).filter(([other, at]) => other === 'hit' && at > t - 300).length);

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NEW = GREATER, KEPT = LESS, BAD = EQUAL, buckets = kind === 'buckets', hits = list.filter(([name]) => name === 'hit').length;
  const places = [...new Set(list.flatMap(([name, t]) => name === 'hit' ? t % 300 : []))].sort((a, b) => a - b);       // the buckets that any hit goes into
  const series = makeSeries(tape, 1, list, answersOf(list)), cols = Math.max(buckets ? places.length + 1 : hits, series.count, 4);
  const board = { sheets: [buckets ? { name: 'buckets', cols, rows: 2, pitch: 1.2, print: [[0, 'time', 0], [0, 'hits', 1], [0, 'i ='], ...places.map((i, col) => [col + 1, i])] } : { name: 'hits', cols }, series.sheet(cols)] }, all = tape.open(IN, 0);
  let most = 0;
  const queue = makeLine(tape, 0), num = id => tape.blocks[id].marks[0];
  const step = (lines, say, more) => snap(lines, say, { ...series.now, kept: buckets ? 300 : queue.ids.length, tags: !buckets && queue.ids.length ? [{ name: 'front', id: queue.ids[0], side: 'up', lane: KEPT }] : [], ...more });
  const note = () => { vars.root = `[${queue.ids.map(num).join(', ')}]`; };
  step(['root'], buckets ? 'There is a bucket for every second of 5 minutes. Only the ones that get a hit are drawn.' : 'Every hit waits in a queue, so the oldest one is always in front.');

  if (buckets) {
    // each bucket has two blocks, its time and its hits. They are 0 at first
    const cell = places.map((i, k) => [0, 1].map(row => tape.add(0, { col: k + 1, row, lane: IN }))), time = places.map(() => 0), sum = places.map(() => 0);
    for (const call of list) {
      const [name, t] = call, k = places.indexOf(t % 300), paint = lane => cell.forEach((ids, i) => ids.forEach(id => { at[id].lane = lane(i); }));
      series.begin(name === 'hit' ? NEW : KEPT, callText(call));
      if (name === 'hit') {
        const old = time[k], other = old !== t;
        vars.hit = `timestamp = ${t}`; vars.place = `i = ${t % 300}`;
        paint(i => i === k ? NEW : IN);
        if (other) { time[k] = t; sum[k] = 0; at[cell[k][0]].text = t; }
        sum[k]++;
        at[cell[k][1]].text = sum[k];
        step(other ? ['time', 'hit', 'place', 'other', 'zero', 'plus'] : ['plus', 'hit', 'place', 'other'], !other ? `${t} % 300 is ${t % 300}. That bucket has this second already, so its hits go up to ${w(NEW, sum[k])}.`
          : old ? `${t} % 300 is ${t % 300}. That bucket was from ${old}, which is too old now, so it starts again.` : `${t} % 300 is ${t % 300}, so the hit goes into bucket ${w(NEW, t % 300)}.`, { ids: cell[k] });
        delete vars.hit; delete vars.place;
      } else {
        const counts = time.map((at, i) => at > t - 300 && sum[i] > 0), value = sum.reduce((total, n, i) => total + (time[i] > t - 300 ? n : 0), 0);
        vars.get = `timestamp = ${t}`;
        paint(i => counts[i] ? KEPT : IN);
        const { id } = series.give(value), terms = sum.filter((_, i) => counts[i]);
        vars.total = `total = ${value}`;
        step(['sum', 'get', 'each', 'total', 'size'], `Buckets with a time after ${t} - 300 = ${t - 300} count: ${terms.length > 1 ? `${terms.length > 5 ? `${terms.length} buckets have` : `${terms.join(' + ')} =`} ` : ''}${w(KEPT, value)}${terms.length > 5 ? ' hits' : ''}.`, { on: 1, ids: [id, ...cell.flat()] });
        delete vars.get; delete vars.total;
      }
      paint(() => IN);
      series.end();
    }
  } else {
    note();
    for (const call of list) {
      const [name, t] = call, paint = () => queue.ids.forEach(id => { at[id].lane = IN; });
      series.begin(name === 'hit' ? NEW : KEPT, callText(call));
      if (name === 'hit') {
        const id = tape.add(t, { sheet: 0, col: cols - 1, gone: true });
        Object.assign(at[id], { gone: false });
        queue.offer(id);
        paint(); at[id].lane = NEW;
        most = Math.max(most, queue.ids.length);
        note();
        vars.hit = `timestamp = ${t}`;
        step(['offer', 'hit'], `The hit at ${w(NEW, t)} goes to the back of the queue.`, { ids: queue.ids });
        delete vars.hit;
      } else {
        const edge = t - 300, old = id => kind === 'late' ? num(id) < edge : num(id) <= edge;
        vars.get = `timestamp = ${t}`;
        while (queue.ids.length && old(queue.ids[0])) {
          const id = queue.ids[0];
          at[id].lane = BAD;
          vars.old = `${num(id)} ${kind === 'late' ? '<' : '<='} ${edge} is true`;
          step(['old', 'get'], `${t} - 300 = ${edge}. The hit in front, ${num(id)}, is ${num(id) === edge ? 'just ' : ''}too old.`, { ids: queue.ids });
          queue.poll();
          at[id].gone = true;
          note();
          step(['poll'], `${num(id)} leaves the queue. ${queue.ids.length ? `Now ${num(queue.ids[0])} is in front.` : 'The queue is empty.'}`, { ids: [id, ...queue.ids] });
        }
        const late = queue.ids.filter(id => num(id) <= edge), { id, right } = series.give(queue.ids.length);
        queue.ids.forEach(id => { at[id].lane = late.includes(id) ? BAD : KEPT; });
        if (queue.ids.length) vars.old = `${num(queue.ids[0])} ${kind === 'late' ? '<' : '<='} ${edge} is false`; else delete vars.old;
        step(['size', 'old', 'get'], !right ? `The answer is ${w(BAD, queue.ids.length)}, but ${late.length === 1 ? `the hit at ${num(late[0])} is` : `${late.length} hits at ${num(late[0])} are`} ${w(BAD, 'exactly 300 seconds')} old and should not count.`
          : queue.ids.length ? `${queue.ids.length === 1 ? `The hit at ${num(queue.ids[0])} is` : `${queue.ids.length === 2 ? 'Both' : `All ${queue.ids.length}`} hits in the queue are`} less than 300 seconds old at ${t}, so the answer is ${w(KEPT, queue.ids.length)}.` : `No hit is left, so the answer is ${w(KEPT, 0)}.`, { on: 1, ids: [id, ...queue.ids], bad: !right });
        delete vars.get; delete vars.old;
        paint();
      }
      series.end();
    }
  }

  const wrong = series.wrong();
  step(['root'], wrong ? `${count(wrong, 'answer is', 'answers are')} ${w(BAD, 'wrong')}: hits that are exactly 300 seconds old were counted.`
    : kind === 'late' ? 'Right by luck: no hit was exactly 300 seconds old.' : !series.count ? 'Done. No call has asked for the hits yet.' : buckets ? 'Done. The memory stays the same, however many hits there are.' : 'Done. Every hit went into the queue once, and left it once at most.', { on: 1, bad: wrong > 0 });
  tape.close(all);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: series.got, right: !wrong, most: buckets ? 300 : most };
}
