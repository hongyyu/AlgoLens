/* Implement Stack using Queues, with no drawing in this file. trace(kind, { list }) runs the real algorithm on a list of calls and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { turn: {}, move: {}, over: {} };

const turnJava = over => `import java.util.*;

class MyStack {
    // The newest number is always in front
    private final Queue<Integer> queue = new LinkedList<>();§root

    public void push(int x) {§push
        queue.offer(x);§offer
${over ? `        // Mistake: one turn too many brings x to the back again
        for (int i = queue.size(); i > 0; i--) {§turns` : `        // Every number that was there before goes behind x
        for (int i = queue.size() - 1; i > 0; i--) {§turns`}
            queue.offer(queue.poll());§turn
        }
    }

    public int pop() {§pop
        return queue.poll();§poll
    }

    public int top() {§top
        return queue.peek();§peek
    }

    public boolean empty() {§empty
        return queue.isEmpty();§isEmpty
    }
}`;
const moveJava = `import java.util.*;

class MyStack {
    private Queue<Integer> queue = new LinkedList<>();§root
    private Queue<Integer> helper = new LinkedList<>();§helper

    public void push(int x) {§push
        queue.offer(x);§offer
    }

    public int pop() {§pop
        // All but the last number wait in the helper
        while (queue.size() > 1) helper.offer(queue.poll());§move
        int last = queue.poll();§last

        // The two queues change places
        Queue<Integer> swap = queue;§swap
        queue = helper;§swapA
        helper = swap;§swapB
        return last;§popRet
    }

    public int top() {§top
        int last = pop();§look
        push(last);§again
        return last;§topRet
    }

    public boolean empty() {§empty
        return queue.isEmpty();§isEmpty
    }
}`;
const listing = kind => javaLines(kind === 'move' ? moveJava : turnJava(kind === 'over'));

/* ---- what each version costs ---- */
const COSTS = {
  turn: {
    time: { calls: { push: { worst: 'n' }, 'pop, top, empty': { worst: '1' } }, why: 'push brings the new number to the front by turning all others round behind it, and that can be n of them. After that, the newest number is always there to take.' },
    space: { worst: 'n', why: 'The queue holds all n numbers of the stack.' }
  },
  move: {
    time: { calls: { 'pop, top': { worst: 'n' }, 'push, empty': { worst: '1' } }, why: 'push just puts the number at the back. To get it out again, pop has to move all others to the helper, and top calls pop.' },
    space: { worst: 'n', why: 'The two queues together hold the n numbers of the stack.' }
  },
  over: {
    time: { calls: { push: { worst: 'n' }, 'pop, top, empty': { worst: '1' } }, why: 'The same as One queue, with one turn more in every push.' },
    space: { worst: 'n', why: 'The queue holds all n numbers.' }
  },
  note: 'LeetCode also asks for a stack with only one queue. That one is better if you often look at the top, and Two queues if you push more than you take out.'
};

// what a stack returns
function answersOf(list) {
  const stack = [];
  return list.map(([name, x]) => name === 'push' ? void stack.push(x) : name === 'pop' ? stack.pop() : name === 'top' ? stack.at(-1) : !stack.length);
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NEW = GREATER, NEXT = LESS, BAD = EQUAL, two = kind === 'move';
  let size = 0, room = 1, used = 0;
  for (const [name] of list) { size += name === 'push' ? 1 : name === 'pop' ? -1 : 0; room = Math.max(room, size); }
  const series = makeSeries(tape, two ? 2 : 1, list, answersOf(list)), cols = Math.max(room, series.count, 4);
  const board = { sheets: [{ name: 'queue', cols }, ...two ? [{ name: 'helper', cols }] : [], series.sheet(cols)] }, all = tape.open(IN, 0);
  const queue = makeLine(tape, 0), helper = makeLine(tape, 1), num = id => tape.blocks[id].marks[0];
  const front = () => queue.ids.length ? [{ name: 'front', id: queue.ids[0], side: 'up', lane: NEXT }] : [];
  const step = (lines, say, more) => snap(lines, say, { ...series.now, used, tags: front(), ...more });
  const paint = () => queue.ids.forEach((id, i) => { at[id].lane = i ? IN : NEXT; });
  const note = () => { vars.root = `[${queue.ids.map(num).join(', ')}]`; if (two) vars.helper = `[${helper.ids.map(num).join(', ')}]`; };

  step(['root'], two ? 'A new stack is made of two empty queues. A queue is served from the front.' : 'A new stack is made of one empty queue. A queue is served from the front.');

  function push(x) {
    const id = tape.add(x, { sheet: 0, col: cols - 1, gone: true });
    at[id].gone = false;
    queue.offer(id); used++;
    paint(); at[id].lane = NEW;
    note();
    return id;
  }
  // moves all but the last number to the helper and takes that one out. Both calls that need it go on from there
  function takeLast(line) {
    const near = () => [...queue.ids, ...helper.ids];
    while (queue.ids.length > 1) {
      const id = queue.poll();
      helper.offer(id); used += 2;
      paint(); at[id].lane = IN;
      note();
      step(['move', line], `${num(id)} waits in the helper, because ${queue.ids.length === 1 ? `${w(NEXT, num(queue.ids[0]))} is newer` : 'it is not the newest'}.`, { on: 1, ids: near() });
    }
    const last = queue.poll(); used++;
    return last;
  }
  function change() {
    while (helper.ids.length) queue.offer(helper.poll());
    paint(); note();
  }

  for (const call of list) {
    const [name, x] = call;
    series.begin(name === 'push' ? NEW : name === 'empty' ? IN : NEXT, callText(call));
    if (name === 'push') {
      const before = queue.ids.length, id = push(x);
      vars.push = `x = ${x}`;
      step(['offer', 'push'], !before ? `${w(NEW, x)} goes into the empty queue, so it is in front.` : two ? `${w(NEW, x)} goes to the back, and nothing else has to move.` : `${w(NEW, x)} goes to the back of the queue. But a stack needs it in front.`, { ids: queue.ids });
      if (!two) for (let i = queue.ids.length - (kind === 'over' ? 0 : 1); i > 0; i--) {
        const turned = queue.poll(), bad = turned === id && before > 0;
        queue.offer(turned); used += 2;
        paint();
        at[id].lane = bad ? BAD : NEW;
        note();
        vars.turns = `i = ${i}`;
        if (before || i > 1) step(['turn', 'turns'], bad ? `One turn too many: ${w(BAD, x)} goes to the back again. The ${w(BAD, 'oldest')} number is in front, not the newest.`
          : `${num(turned)} goes from the front to the back.${queue.ids[0] === id ? ` Now ${w(NEW, x)} is in front.` : ''}`, { ids: queue.ids, bad });
      }
      delete vars.push; delete vars.turns;
    } else if (name === 'empty') {
      const { id } = series.give(!queue.ids.length);
      vars.isEmpty = `${!queue.ids.length}`;
      step(['isEmpty', 'empty'], queue.ids.length ? `The queue has ${count(queue.ids.length, 'number')}, so the stack is not empty.` : 'The queue has no numbers, so the stack is empty.', { on: board.sheets.length - 1, ids: [id] });
      delete vars.isEmpty;
    } else if (two) {
      const last = takeLast(name === 'pop' ? 'pop' : 'look'), value = num(last), more = helper.ids.length;
      const { id } = series.give(value, last, name === 'pop');
      vars.last = `last: ${value}`;
      if (name === 'top') Object.assign(at[last], { gone: true });
      note();
      step(['last', name === 'pop' ? 'pop' : 'look'], `${w(NEXT, value)} is the newest number, so ${name} returns it.`, { on: 2, ids: [id, ...helper.ids] });
      change();
      if (name === 'top') { Object.assign(at[last], { gone: false }); queue.offer(last); used++; paint(); note(); }
      if (more || name === 'top') step(name === 'top' ? ['again', 'topRet', 'top', 'swap', 'swapA', 'swapB'] : ['swapA', 'swap', 'swapB', 'popRet'],
        name === 'top' ? `The queues change places, and ${w(NEXT, value)} is pushed again, because top only looks.` : 'The two queues change places, so the numbers are ready for the next call.', { ids: queue.ids });
      delete vars.last;
    } else {
      const from = queue.ids[0], value = num(from), pop = name === 'pop';
      if (pop) { queue.poll(); used++; }
      const { id, right } = series.give(value, from, pop), want = series.want();
      paint(); note();
      if (!pop) at[from].lane = right ? NEXT : BAD;
      step(pop ? ['poll', 'pop'] : ['peek', 'top'], right ? `${pop ? 'pop takes' : 'top only looks at'} the number in front, ${w(NEXT, value)}. ${kind === 'over' && queue.ids.length > (pop ? 0 : 1) ? 'A stack would give the same here, by luck.' : 'It is the newest one.'}`
        : `${pop ? 'pop takes' : 'top looks at'} the number in front, ${w(BAD, value)}. But ${want} is the newest one.`, { on: 1, ids: [id, ...queue.ids], bad: !right });
    }
    series.end();
  }

  const wrong = series.wrong();
  paint();
  step(['root'], wrong ? `${count(wrong, 'answer is', 'answers are')} ${w(BAD, 'wrong')}. This one works like a queue: the oldest number comes out first.`
    : kind === 'over' ? 'Right by luck: no call had to choose between an old and a new number.' : series.count ? 'Done. Every answer is the one a stack gives.' : 'Done. No call has asked for an answer yet.', { on: board.sheets.length - 1, bad: wrong > 0 });
  tape.close(all);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: series.got, right: !wrong, used };
}
