/* Zigzag Iterator, with no drawing in this file. trace(kind, { list, other }) runs the real algorithm on two lists and records every step
   on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { queue: {}, turns: {}, short: {} };

const queueJava = `import java.util.*;

class ZigzagIterator {
    // The lists stand in line, and the one in front has its turn
    private final Queue<Iterator<Integer>> queue = new LinkedList<>();§root

    public ZigzagIterator(List<Integer> v1, List<Integer> v2) {
        if (!v1.isEmpty()) queue.offer(v1.iterator());§one
        if (!v2.isEmpty()) queue.offer(v2.iterator());§two
    }

    public int next() {§next
        Iterator<Integer> turn = queue.poll();§poll
        int value = turn.next();§take
        // Back in line, if it has more
        if (turn.hasNext()) queue.offer(turn);§back
        return value;§ret
    }

    public boolean hasNext() {§has
        return !queue.isEmpty();§hasRet
    }
}`;
const turnsJava = short => `import java.util.*;

class ZigzagIterator {
    private final List<Integer> v1, v2;§root
    private int i = 0, j = 0;§ij

    public ZigzagIterator(List<Integer> v1, List<Integer> v2) {
        this.v1 = v1;§one
        this.v2 = v2;§two
    }

    public int next() {§next
        // v1 has its turn, unless it is ahead or used up
        boolean first = i <= j && i < v1.size() || j == v2.size();§first
        return first ? v1.get(i++) : v2.get(j++);§ret
    }

    public boolean hasNext() {§has
${short ? `        // Mistake: this stops as soon as one list is used up
        return i < v1.size() && j < v2.size();§hasRet` : '        return i < v1.size() || j < v2.size();§hasRet'}
    }
}`;
const listing = kind => javaLines(kind === 'queue' ? queueJava : turnsJava(kind === 'short'));

/* ---- what each version costs ---- */
const TWO_COUNTERS = { worst: '1', why: 'Two counters, however long the lists are. The lists are not copied.' };
const COSTS = {
  queue: {
    time: { calls: { 'next, hasNext': { worst: '1' } }, why: 'next takes the list in front, reads one number and puts the list back in line. hasNext only looks whether any list is waiting.' },
    space: { worst: '1', why: 'The queue holds two iterators, however long the lists are.' }
  },
  turns: { time: { calls: { 'next, hasNext': { worst: '1' } }, why: 'next compares the two counters and reads one number. hasNext compares them with the lengths of the lists.' }, space: TWO_COUNTERS },
  short: { time: { calls: { 'next, hasNext': { worst: '1' } }, why: 'The same as Two counters. Only one sign in hasNext is different.' }, space: TWO_COUNTERS },
  note: 'Both solutions need the same few steps for every number. With k lists, the queue would still take O(1) time for each and O(k) space.'
};

// one from each list in turn, and then what the longer one has left
const zigzag = (a, b) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]]).flat().filter(v => v !== undefined);

function trace(kind, { list, other }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, total = list.length + other.length, ONE = LESS, TWO = GREATER, BAD = EQUAL, NAME = ['v1', 'v2'], line = kind === 'queue';
  const cols = Math.max(total, list.length + 1, other.length + 1, 4), lanes = [ONE, TWO], out = line ? 2 : 1;
  // the name of each list stands in front of its numbers
  const rows = [list, other].map((v, row) => v.map((x, i) => tape.add(x, { col: i + 1, row, lane: lanes[row] }))), want = zigzag(list, other);
  const board = { sheets: [{ name: 'lists', cols, rows: 2, pitch: 1.2, print: [[0, 'v1', 0], [0, 'v2', 1]] }, ...line ? [{ name: 'queue', cols }] : [], { name: 'returns', cols }] }, all = tape.open(IN, 0);
  const got = [], at_ = [0, 0], left = k => rows[k].length - at_[k], tell = k => w(lanes[k], NAME[k]);
  const pointers = () => ['i', 'j'].flatMap((name, k) => ({ name, side: k ? 'down' : 'up', lane: lanes[k], cell: [0, at_[k] + 1, k] })).filter(({ cell }) => cell[1] < cols);
  const step = (lines, say, more) => snap(lines, say, { done: got.length, tags: line ? [] : pointers(), ...more });
  const take = k => { const id = rows[k][at_[k]++]; Object.assign(at[id], { sheet: out, col: got.length, row: 0 }); got.push(tape.blocks[id].marks[0]); return id; };

  function finish(say, more) {
    const right = got.length === total;
    step(['hasRet', 'has'], say, { on: out, bad: !right, ...more });
    tape.close(all);
    return { kind, list, other, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: got, right: right && got.every((v, i) => v === want[i]), total };
  }

  if (line) {
    const queue = makeLine(tape, 1), iterators = NAME.map((name, k) => rows[k].length ? tape.add(name, { sheet: 1, col: cols - 1, lane: lanes[k], gone: true }) : null);
    const note = () => { vars.root = `[${queue.ids.map(id => tape.blocks[id].marks[0]).join(', ')}]`; };
    step(['root'], 'Take a number from each list in turn. The lists themselves will stand in a queue.');
    iterators.forEach(id => { if (id !== null) { at[id].gone = false; queue.offer(id); } });
    note();
    step(['one', 'two'], queue.ids.length > 1 ? `${tell(0)} gets in line first, and ${tell(1)} behind it.` : `Only ${tell(rows[0].length ? 0 : 1)} has numbers, so it is alone in the queue.`, { on: 1, ids: queue.ids });
    while (queue.ids.length) {
      const id = queue.poll(), k = iterators.indexOf(id), bar = tape.open(lanes[k], 1);
      at[id].col = cols - 1;                                    // out of the line, while it has its turn
      const block = take(k), value = tape.blocks[block].marks[0];
      note();
      vars.take = `value: ${value}`;
      step(['poll', 'take', 'next'], `${tell(k)} is in front, so it has its turn and gives ${w(lanes[k], value)}.`, { on: 1, ids: [id, block, ...queue.ids] });
      const more = left(k);
      if (more) queue.offer(id); else at[id].gone = true;
      note();
      vars.back = `${more > 0}`;
      step(['back', 'ret'], more ? `${tell(k)} has ${count(more, 'more number', 'more numbers')}, so it goes to the back of the queue.` : `${tell(k)} has no more numbers, so it does not get in line again.`, { on: 1, depth: 2, ids: [id, block, ...queue.ids] });
      delete vars.back; delete vars.take;
      tape.close(bar);
    }
    vars.hasRet = 'false';
    return finish('The queue is empty, so hasNext is false. Every number has come out.');
  }

  const note = () => { vars.ij = `i = ${at_[0]}, j = ${at_[1]}`; }, more = () => kind === 'short' ? left(0) > 0 && left(1) > 0 : left(0) + left(1) > 0;
  note();
  step(['ij', 'root'], `Take a number from each list in turn. ${w(ONE, 'i')} and ${w(TWO, 'j')} count how many each has given.`);
  while (more()) {
    const [i, j] = at_, k = i <= j && left(0) || !left(1) ? 0 : 1, bar = tape.open(lanes[k], 1), block = take(k), value = tape.blocks[block].marks[0];
    note();
    vars.first = `${!k}`; vars.hasRet = 'true';
    step(['ret', 'first', 'next', 'hasRet'], `${!(k ? rows[0].length - i : rows[1].length - j) ? `${tell(1 - k)} is used up, so ${tell(k)} goes on` : i === j ? `Both have given ${i}, so ${tell(0)} has its turn` : `${tell(0)} is one ahead, so ${tell(1)} has its turn`}: ${w(lanes[k], value)}.`, { ids: [block, rows[k][at_[k]]].filter(id => id !== undefined) });
    tape.close(bar);
  }
  delete vars.first;
  vars.hasRet = 'false';
  const lost = left(0) + left(1), k = left(0) ? 0 : 1;
  if (lost) for (const id of rows[k].slice(at_[k])) at[id].lane = BAD;
  return finish(lost ? `${tell(1 - k)} is used up, so this hasNext is false. But ${tell(k)} still has ${w(BAD, count(lost, 'number'))}, and ${lost === 1 ? 'it never comes' : 'they never come'} out.` : 'Both lists are used up, so hasNext is false. Every number has come out.', { ids: lost ? rows[k].slice(at_[k]) : null });
}
