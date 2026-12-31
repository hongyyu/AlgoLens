/* Asteroid Collision, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the asteroids and records every step on
   a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { stack: {}, place: {}, equal: {}, apart: {} };

const stackJava = kind => `import java.util.*;

class Solution {
    public int[] asteroidCollision(int[] asteroids) {§root
        // The ones that are still flying
        Deque<Integer> stack = new ArrayDeque<>();§stack
        for (int a : asteroids) {§loop
            boolean alive = true;§alive
${{ apart: `            // Mistake: a - in front and a + behind it fly away from each other
            while (alive && !stack.isEmpty() && stack.peek() < 0 != a < 0) {§meet
                alive = Math.abs(stack.peek()) < Math.abs(a);§smaller
                if (Math.abs(stack.peek()) <= Math.abs(a)) stack.pop();§pop
            }`, equal: `            while (alive && !stack.isEmpty() && stack.peek() > 0 && a < 0) {§meet
                // Mistake: of two that are equally large, one is left
                alive = stack.peek() <= -a;§smaller
                if (alive) stack.pop();§pop
            }` }[kind] || `            // They only meet if the one in front flies right, and a left
            while (alive && !stack.isEmpty() && stack.peek() > 0 && a < 0) {§meet
                alive = stack.peek() < -a;§smaller
                if (stack.peek() <= -a) stack.pop();§pop
            }`}
            if (alive) stack.push(a);§push
        }

        int[] left = new int[stack.size()];§left
        for (int i = left.length - 1; i >= 0; i--) left[i] = stack.pop();§fill
        return left;§ret
    }
}`;
const placeJava = `import java.util.*;

class Solution {
    public int[] asteroidCollision(int[] asteroids) {§root
        // The first n places are the stack
        int n = 0;§stack
        for (int a : asteroids) {§loop
            boolean alive = true;§alive
            while (alive && n > 0 && asteroids[n - 1] > 0 && a < 0) {§meet
                alive = asteroids[n - 1] < -a;§smaller
                if (asteroids[n - 1] <= -a) n--;§pop
            }
            if (alive) asteroids[n++] = a;§push
        }
        return Arrays.copyOf(asteroids, n);§ret
    }
}`;
const listing = kind => javaLines(kind === 'place' ? placeJava : stackJava(kind));

/* ---- what each version costs ---- */
const COSTS = {
  stack: {
    time: { worst: 'n', why: 'Each of the n asteroids goes onto the stack once at most, and comes off once at most. So all rounds of the inner loop together are no more than n.' },
    space: { worst: 'n', why: 'If none of them meet, the stack and the answer both hold all n asteroids.' }
  },
  place: {
    time: { worst: 'n', why: 'The same rounds as in Stack. Each asteroid is written once at most, and taken away once at most.' },
    space: { worst: 'n', why: 'The stack is in the array itself. Only the answer is a copy, which can have all n asteroids.' }
  },
  equal: {
    time: { worst: 'n', why: 'The same as Stack. Only one sign is different.' },
    space: { worst: 'n', why: 'If none of them meet, the stack and the answer both hold all n asteroids.' }
  },
  apart: {
    time: { worst: 'n', why: 'The same as Stack, but it lets asteroids meet that fly away from each other.' },
    space: { worst: 'n', why: 'If all of them fly the same way, the stack and the answer both hold all n asteroids.' }
  },
  note: 'Without the answer, In place needs only O(1) space. But it writes over the array it was given.'
};

// what is left in the end: the first two next to each other that fly at each other meet, until there are none
function survivors(list) {
  const left = [...list];
  for (let i; (i = left.findIndex((a, i) => a > 0 && left[i + 1] < 0)) >= 0;) { const a = left[i], b = -left[i + 1]; left.splice(a >= b ? i + 1 : i, 1); if (a === b) left.splice(i, 1); }
  return left;
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, RIGHT = GREATER, LEFT = LESS, BAD = EQUAL, place = kind === 'place', cols = Math.max(n, 4), way = a => a > 0 ? RIGHT : LEFT, want = survivors(list);
  const board = { sheets: [...place ? [] : [{ cols: 3, print: [[1, 'stack']] }], { name: 'asteroids', cols, index: place }] }, all = tape.open(IN, 0), SKY = place ? 0 : 1;
  const row = list.map((a, col) => tape.add(a, { sheet: SKY, col, lane: way(a) })), num = id => tape.blocks[id].marks[0], show = id => w(at[id].lane, num(id));
  const pile = place ? { ids: [], push(id) { Object.assign(at[id], { col: this.ids.length }); this.ids.push(id); }, pop() { return this.ids.pop(); }, get top() { return this.ids.at(-1); } } : makePile(tape, 0, 1);
  let done = 0, went = 0, slip = false;                 // slip: the mistake has made a difference, at least for a while
  const step = (lines, say, more) => snap(lines, say, { done, went, tags: place ? pile.ids.length < cols ? [{ name: 'n', cell: [0, pile.ids.length], side: 'down', lane: IN }] : [] : pile.ids.length ? [{ name: 'top', id: pile.top, side: 'up', lane: way(num(pile.top)) }] : [], ...more });
  const note = () => { vars.stack = place ? `n = ${pile.ids.length}` : `[${pile.ids.map(num).reverse().join(', ')}]`; };
  const explode = id => { at[id].gone = true; went++; };

  step(['root', 'stack'], `${w(RIGHT, '+')} flies right and ${w(LEFT, '-')} flies left, all equally fast. If two meet, the smaller one explodes.`);
  note();

  list.forEach((a, i) => {
    const id = row[i], bar = tape.open(way(a), 1);
    let alive = true, met = 0, wrong = false;
    done = i + 1;
    vars.loop = `a = ${a}`;
    while (alive && pile.ids.length && (kind === 'apart' ? num(pile.top) < 0 !== a < 0 : num(pile.top) > 0 && a < 0)) {
      const other = pile.top, b = num(other), same = Math.abs(a) === Math.abs(b), apart = b < 0;
      alive = kind === 'equal' ? b <= -a : Math.abs(b) < Math.abs(a);
      const pops = kind === 'equal' ? alive : Math.abs(b) <= Math.abs(a);
      wrong = apart || same && kind === 'equal';
      slip ||= wrong;
      vars.alive = `alive: ${alive}`;
      if (pops) { pile.pop(); at[other].lane = BAD; }
      if (!alive) at[id].lane = BAD;
      note();
      step([pops ? 'pop' : 'smaller', ...pops ? ['smaller'] : [], 'meet', ...met ? [] : ['loop']], apart ? `${show(other)} flies left and ${show(id)} right, ${w(BAD, 'away from each other')}. This version lets them meet all the same.`
        : same ? kind === 'equal' ? `${show(id)} meets ${show(other)}, which is equally large. ${w(BAD, 'Both')} should explode, but here ${a} flies on.` : `${show(id)} meets ${show(other)}. They are equally large, so both explode.`
        : alive ? `${show(id)} meets ${show(other)}, which is smaller and explodes.` : `${show(id)} meets ${show(other)}, which is larger, so ${a} explodes.`, { on: SKY, ids: [other, id], bad: wrong, depth: met ? 2 : 1 });
      if (pops) explode(other); else at[other].lane = way(b);
      if (!alive) explode(id);
      met++;
    }
    if (alive) {
      const before = pile.top;
      pile.push(id);
      vars.alive = 'alive: true';
      note();
      step(['push', ...met ? [] : ['loop']], `${met ? `Nothing is left that ${show(id)} could meet` : before === undefined ? `Nothing flies in front of ${show(id)}` : a > 0 ? `${show(id)} flies right, away from all that came before` : `${show(id)} flies left, and so does ${show(before)} in front of it`}. ${place ? `It stays, at place ${pile.ids.length - 1}` : 'It goes on the stack'}.`, { on: 0, ids: [id, ...before === undefined ? [] : [before]], depth: met ? 2 : 1 });
    }
    delete vars.alive;
    tape.close(bar);
  });
  delete vars.loop;

  const answer = pile.ids.map(num), right = answer.join() === want.join(), text = `[${answer.join(', ')}]`;
  if (!place) {
    board.sheets.push({ name: 'left', cols, start: tape.now });
    pile.ids.forEach((id, col) => Object.assign(at[id], { sheet: 2, col, level: 0 }));
  }
  vars.ret = text;
  const ids = [...pile.ids];
  if (!place) pile.ids.length = 0;
  step(place ? ['ret'] : ['ret', 'left', 'fill'], right ? slip ? 'Right by luck: in the end, what went wrong made no difference.' : kind === 'equal' ? 'Right by luck: no two that met were equally large.' : kind === 'apart' ? 'Right by luck: nothing that flies right came behind one that flies left.' : answer.length ? `Done. ${answer.length === 1 ? 'One asteroid flies' : `${answer.length} asteroids fly`} on.` : 'Done. All of them have exploded.'
    : `${w(BAD, 'Wrong answer')}: ${want.length ? `[${want.join(', ')}]` : 'none'} should be left.`, { on: place ? 0 : 2, ids: ids.length ? ids : null, bad: !right });
  tape.close(all);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, went };
}
