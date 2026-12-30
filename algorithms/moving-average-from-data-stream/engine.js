/* Moving Average from Data Stream, with no drawing in this file. trace(kind, { list, span }) runs the real algorithm on the numbers of the
   stream, with span as the size of the window, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { queue: {}, ring: {}, size: {}, whole: {} };

const queueJava = kind => `import java.util.*;

class MovingAverage {
    private final Queue<Integer> window = new LinkedList<>();§window
    private final int size;§size
    private int sum = 0;§sum

    public MovingAverage(int size) {§root
        this.size = size;
    }

    public double next(int val) {§next
        window.offer(val);§offer
        sum += val;§add
        // One too many, so the oldest number leaves
        if (window.size() > size) {§full
            sum -= window.poll();§poll
        }
${{ size: `        // Mistake: at first there are fewer numbers than size
        return (double) sum / size;§ret`, whole: `        // Mistake: two ints make an int, without what is after the point
        return sum / window.size();§ret` }[kind] || '        return (double) sum / window.size();§ret'}
    }
}`;
const ringJava = `class MovingAverage {
    private final int[] window;§window
    private int count = 0, sum = 0;§sum

    public MovingAverage(int size) {§root
        window = new int[size];§size
    }

    public double next(int val) {§next
        // The oldest number is in the place that comes next
        int place = count % window.length;§place
        sum += val - window[place];§add
        window[place] = val;§put
        count++;§count
        return (double) sum / Math.min(count, window.length);§ret
    }
}`;
const listing = kind => javaLines(kind === 'ring' ? ringJava : queueJava(kind));

/* ---- what each version costs ---- */
const LIKE_QUEUE = { time: { calls: { next: { worst: '1' } }, why: 'The same as Queue. Only the division at the end is different.' }, space: { worst: 'k', why: 'The queue holds the last k numbers, if the window has room for k.' } };
const COSTS = {
  queue: {
    time: { calls: { next: { worst: '1' } }, why: 'One number comes in and at most one leaves. The sum is only corrected by these two, so the window never has to be added up again.' },
    space: { worst: 'k', why: 'The queue holds the last k numbers, if the window has room for k, and one more for a moment.' }
  },
  ring: {
    time: { calls: { next: { worst: '1' } }, why: 'The new number takes the place of the oldest one, and the sum is only corrected by these two.' },
    space: { worst: 'k', why: 'An array with a place for each of the k numbers in the window. It has all of them from the start.' }
  },
  size: LIKE_QUEUE,
  whole: LIKE_QUEUE,
  note: 'Adding up the window again for every new number would take O(k) each time.'
};

function trace(kind, { list, span: size }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NEW = GREATER, KEPT = LESS, BAD = EQUAL, ring = kind === 'ring';
  const wants = list.map((_, i) => { const part = list.slice(Math.max(0, i + 1 - size), i + 1); return part.reduce((a, b) => a + b, 0) / part.length; });
  const cols = Math.max(n, ring ? size : Math.min(size, n) + 1, 4), stream = list.map((v, col) => tape.add(v, { col }));
  const series = makeSeries(tape, 2, list.map(() => ['next']), wants);
  const board = { sheets: [{ name: 'stream', cols }, ring ? { name: 'window', cols, print: Array.from({ length: size }, (_, i) => [i, i]) } : { name: 'window', cols }, series.sheet(cols)] }, all = tape.open(IN, 0);
  const window = makeLine(tape, 1), cells = Array(size).fill(null), num = id => list[id];
  let sum = 0, came = 0;
  const step = (lines, say, more) => snap(lines, say, { ...series.now, sum, ...more });
  const inside = () => ring ? cells.filter(id => id !== null) : window.ids;
  const paint = newest => inside().forEach(id => { at[id].lane = id === newest ? NEW : KEPT; });
  const home = id => { Object.assign(at[id], { sheet: 0, col: id, row: 0, lane: DONE }); };         // out of the window, and back in the row it came from
  const note = () => { vars.sum = ring ? `count = ${came}, sum = ${sum}` : `sum = ${sum}`; vars.window = `[${(ring ? cells.map(id => id === null ? 0 : num(id)) : window.ids.map(num)).join(', ')}]`; };
  vars.size = `size = ${size}`;
  step(['root', 'size'], `The average is always taken of the last ${size === 1 ? 'number' : `${size} numbers`}${size > n ? ', or of all if there are fewer' : ''}.`);
  note();

  list.forEach((v, i) => {
    const id = stream[i];
    series.begin(i % 2 ? KEPT : NEW, `next(${v})`);
    vars.next = `val = ${v}`;
    if (ring) {
      const place = came % size, old = cells[place];
      vars.place = `${came} % ${size} = ${place}`;
      at[id].lane = NEW;
      if (old !== null) at[old].lane = IN;
      step(['place', 'next'], old === null ? `${w(NEW, v)} goes to place ${came} % ${size} = ${place}, which is still empty.` : `${w(NEW, v)} goes to place ${came} % ${size} = ${place}. The oldest number is there, ${num(old)}.`, { on: 1, ids: [id, ...inside()] });
      if (old !== null) { sum -= num(old); home(old); }
      sum += v; cells[place] = id; came++;
      Object.assign(at[id], { sheet: 1, col: place });
      paint(id); note();
      step(['put', 'add', 'count'], old === null ? `The sum gets ${w(NEW, v)}, and is ${sum} now.` : `The sum loses ${num(old)} and gets ${w(NEW, v)}. It is ${sum} now.`, { on: 1, ids: inside() });
    } else {
      window.offer(id); sum += v;
      paint(id); note();
      step(['offer', 'add', 'next'], `${w(NEW, v)} joins the window at the back, and the sum is ${sum}.`, { on: 1, ids: window.ids });
      if (window.ids.length > size) {
        const out = window.poll();
        sum -= num(out); home(out);
        paint(id); note();
        vars.full = 'true';
        step(['poll', 'full'], `The window has one too many. The oldest number, ${num(out)}, leaves, and the sum is ${sum}.`, { on: 1, ids: [out, ...window.ids] });
        delete vars.full;
      }
    }
    const k = inside().length, by = kind === 'size' ? size : k, exact = sum / by, value = kind === 'whole' ? Math.trunc(exact) + 0 : exact, { id: answer, right } = series.give(value);
    vars.ret = `${sum} / ${by} = ${short(value)}`;
    step(['ret'], right ? `The average is ${sum} / ${by} = ${w(KEPT, short(value))}.`
      : kind === 'size' ? `${sum} / ${by} is ${w(BAD, short(value))}. But the window has only ${count(k, 'number')} yet, so it should be ${short(series.want())}.`
      : `${sum} / ${by} is ${w(BAD, value)} for Java, because both are ints. It should be ${short(series.want())}.`, { on: 2, ids: [answer, ...inside()], bad: !right });
    delete vars.ret; delete vars.place; delete vars.next;
    series.end();
  });

  const wrong = series.wrong();
  paint();
  step(['root'], wrong ? `${count(wrong, 'average is', 'averages are')} ${w(BAD, 'wrong')}${kind === 'size' ? ', from when the window was not full yet' : `, because ${wrong === 1 ? 'it has' : 'they have'} lost what comes after the point`}.`
    : kind === 'size' ? 'Right by luck: the window was full from the first number on.' : kind === 'whole' ? 'Right by luck: every average is a whole number.' : 'Done. No call had to add up the window again.', { on: 2, bad: wrong > 0 });
  tape.close(all);
  return { kind, list, size, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: series.got, right: !wrong, wrong };
}
