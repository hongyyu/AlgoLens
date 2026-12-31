/* Implement Queue using Stacks, with no drawing in this file. trace(kind, { list }) runs the real algorithm on a list of calls and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { lazy: {}, eager: {}, always: {} };

const lazyJava = always => `import java.util.*;

class MyQueue {
    private final Deque<Integer> in = new ArrayDeque<>();§first
    private final Deque<Integer> out = new ArrayDeque<>();§second

    public void push(int x) {§push
        in.push(x);§add
    }

    public int pop() {§pop
        turn();§popTurn
        return out.pop();§take
    }

    public int peek() {§peek
        turn();§peekTurn
        return out.peek();§look
    }

    public boolean empty() {§empty
        return in.isEmpty() && out.isEmpty();§isEmpty
    }

    // Moved one by one, the oldest number ends up on top
    private void turn() {§turn
${always ? '        // Mistake: if out is not empty, newer numbers go on top of older ones' : '        if (!out.isEmpty()) return;§wait'}
        while (!in.isEmpty()) out.push(in.pop());§move
    }
}`;
const eagerJava = `import java.util.*;

class MyQueue {
    // The oldest number is always on top
    private final Deque<Integer> stack = new ArrayDeque<>();§first
    private final Deque<Integer> helper = new ArrayDeque<>();§second

    public void push(int x) {§push
        // To get x to the bottom, all others wait in the helper
        while (!stack.isEmpty()) helper.push(stack.pop());§move
        stack.push(x);§add
        while (!helper.isEmpty()) stack.push(helper.pop());§back
    }

    public int pop() {§pop
        return stack.pop();§take
    }

    public int peek() {§peek
        return stack.peek();§look
    }

    public boolean empty() {§empty
        return stack.isEmpty();§isEmpty
    }
}`;
const listing = kind => javaLines(kind === 'eager' ? eagerJava : lazyJava(kind === 'always'));

/* ---- what each version costs ---- */
const COSTS = {
  lazy: {
    time: { calls: { 'push, empty': { worst: '1' }, 'pop, peek': { average: '1', worst: 'n' } }, why: 'If out is empty, pop and peek first move everything over from in, which can be all n numbers. But each is only moved once, so on average a call takes a few steps.' },
    space: { worst: 'n', why: 'Each of the n numbers is in one of the two stacks.' }
  },
  eager: {
    time: { calls: { push: { worst: 'n' }, 'pop, peek, empty': { worst: '1' } }, why: 'push moves all others to the helper and back again, so that the new one gets to the bottom. After that, the oldest number is always on top.' },
    space: { worst: 'n', why: 'The stack holds all n numbers. During a push, they are in the helper.' }
  },
  always: {
    time: { calls: { 'push, empty': { worst: '1' }, 'pop, peek': { average: '1', worst: 'n' } }, why: 'The same as Move when needed. Every number is still moved only once, but some of them too early.' },
    space: { worst: 'n', why: 'Each of the n numbers is in one of the two stacks.' }
  },
  note: 'For n numbers in and out again, Move when needed takes O(n) steps in all, and Move at every push O(n²).'
};

// what a queue returns
function answersOf(list) {
  const queue = [];
  return list.map(([name, x]) => name === 'push' ? void queue.push(x) : name === 'pop' ? queue.shift() : name === 'peek' ? queue[0] : !queue.length);
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NEW = GREATER, NEXT = LESS, BAD = EQUAL, eager = kind === 'eager', names = eager ? ['stack', 'helper'] : ['in', 'out'], INTO = '<code>in</code>', OUT = '<code>out</code>';
  const series = makeSeries(tape, 1, list, answersOf(list)), board = { sheets: [{ cols: 3, print: [[0, names[0]], [2, names[1]]] }, series.sheet(Math.max(series.count, 4))] }, all = tape.open(IN, 0);
  const first = makePile(tape, 0, 0), second = makePile(tape, 0, 2), ready = eager ? first : second, num = id => tape.blocks[id].marks[0], born = [];         // ready: where the next number is on top. born: the blocks in the order they came
  let used = 0, moving = false;                       // moving: numbers are on their way from one stack to the other, so nothing is next for a while
  const step = (lines, say, more) => snap(lines, say, { ...series.now, used, size: first.ids.length + second.ids.length, tags: !moving && ready.ids.length ? [{ name: 'next', id: ready.top, side: 'up', lane: NEXT }] : [], ...more });
  const paint = () => { [...first.ids, ...second.ids].forEach(id => { at[id].lane = IN; }); if (!moving && ready.ids.length) at[ready.top].lane = NEXT; };
  const note = () => { [['first', first], ['second', second]].forEach(([key, { ids }]) => { vars[key] = `[${ids.map(num).reverse().join(', ')}]`; }); };
  const near = (...ids) => [...ids, first.top, second.top].filter(id => id !== undefined), older = (a, b) => born.indexOf(a) < born.indexOf(b);

  step(['first', 'second'], `A new queue is made of two empty stacks. ${eager ? 'The oldest number is always on top of the first one.' : `Numbers go on ${INTO}, and come off ${OUT}.`}`);
  note();

  // moves the top of one stack to the other
  function move(from, to) { const id = from.pop(); to.push(id); used += 2; moving = (eager ? second : first).ids.length > 0; paint(); note(); return id; }

  for (const call of list) {
    const [name, x] = call;
    series.begin(name === 'push' ? NEW : name === 'empty' ? IN : NEXT, callText(call));
    if (name === 'push') {
      vars.push = `x = ${x}`;
      const others = first.ids.length;
      if (eager) while (first.ids.length) {
        const id = move(first, second);
        step(['move', 'push'], `${num(id)} waits in the helper, so that ${w(NEW, x)} gets to the bottom.`, { ids: near(id) });
      }
      const id = first.push(tape.add(x, { sheet: 0, level: first.ids.length }));
      born.push(id); used++;
      paint();
      at[id].lane = NEW;
      note();
      step(['add', 'push'], eager ? others ? `Now ${w(NEW, x)} goes to the bottom, as it is the last one to come out.` : `${w(NEW, x)} goes on the stack. It is the only number, so it is next.` : `${w(NEW, x)} goes on top of ${INTO}. It does not have to move yet.`, { ids: near(id) });
      if (eager) for (let k = 0; second.ids.length; k++) {
        const id = move(second, first);
        step(['back', 'push'], `${num(id)} goes back on top${second.ids.length ? '' : `. ${w(NEXT, num(id))} is the oldest, so it is next`}.`, { ids: near(id) });
      }
      delete vars.push;
    } else if (name === 'empty') {
      const answer = !first.ids.length && !second.ids.length, { id } = series.give(answer);
      vars.isEmpty = `${answer}`;
      step(['isEmpty', 'empty'], answer ? `${eager ? 'The stack is' : 'Both stacks are'} empty, so the queue is empty.` : eager ? `The stack has ${count(first.ids.length, 'number')}, so the queue is not empty.` : `${[[first, INTO], [second, OUT]].filter(([{ ids }]) => ids.length).map(([{ ids }, where]) => `${where} has ${count(ids.length, 'number')}`).join(' and ')}, so the queue is not empty.`, { on: 1, ids: [id] });
      delete vars.isEmpty;
    } else {
      const pop = name === 'pop', line = pop ? 'popTurn' : 'peekTurn', waits = !eager && second.ids.length > 0;
      if (!eager && (kind === 'always' || !waits)) while (first.ids.length) {
        const below = second.top, id = move(first, second), under = second.ids.findLast(other => older(other, id)), bad = under !== undefined;       // under: an older one that has to wait now
        at[id].lane = bad ? BAD : moving ? NEW : NEXT;
        if (bad) at[under].lane = BAD;
        step(['move', 'turn', line], bad ? `${w(BAD, num(id))} goes ${under === below ? 'on top of' : 'above'} ${w(BAD, num(under))}, although ${num(under)} is older. It moved too early.` : `${w(moving ? NEW : NEXT, num(id))} goes from ${INTO} to ${OUT}.${moving ? '' : below === undefined ? ' It is the only one there.' : ' Now the oldest one is on top.'}`, { ids: near(id), bad });
      }
      const from = ready.top, v = num(from);
      if (pop) { ready.pop(); used++; }
      const { id, right } = series.give(v, from, pop);
      paint();
      if (!pop && !right) at[from].lane = BAD;
      if (!pop && right) at[id].lane = NEXT;
      note();
      step([pop ? 'take' : 'look', ...waits && kind === 'lazy' ? ['wait'] : [], name], !right ? `${name} returns the top of ${OUT}, ${w(BAD, v)}. But ${series.want()} came first.`
        : eager ? `${pop ? 'pop takes' : 'peek only looks at'} the number on top, ${w(NEXT, v)}. It is the oldest one.` : waits && kind === 'lazy' ? `${OUT} still has numbers, so the oldest one is on top there. ${pop ? 'pop takes' : 'peek only looks at'} ${w(NEXT, v)}.` : `${pop ? 'pop takes' : 'peek only looks at'} the top of ${OUT}, ${w(NEXT, v)}. It came first.`, { on: 1, ids: near(id), bad: !right });
    }
    series.end();
    paint();
  }

  const wrong = series.wrong();
  step(['first'], wrong ? `${count(wrong, 'answer is', 'answers are')} ${w(BAD, 'wrong')}, because newer numbers went on top of older ones.`
    : kind === 'always' ? 'Right by luck: nothing newer was on top when a number was asked for.' : !series.count ? 'Done. No call has asked for an answer yet.' : eager ? 'Done. Every answer is the one a queue gives, but each push had to move all numbers.' : 'Done. Every answer is the one a queue gives, and no number moved more than once.', { on: 1, bad: wrong > 0 });
  tape.close(all);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: series.got, right: !wrong, used };
}
