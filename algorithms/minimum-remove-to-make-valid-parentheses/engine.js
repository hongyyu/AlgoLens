/* Minimum Remove to Make Valid Parentheses, with no drawing in this file. trace(kind, { list }) runs the real algorithm on a text and
   records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { stack: {}, passes: {}, half: {} };

const stackJava = `import java.util.*;

class Solution {
    public String minRemoveToMakeValid(String s) {§root
        // The places of the brackets that are open
        Deque<Integer> stack = new ArrayDeque<>();§stack
        boolean[] remove = new boolean[s.length()];§remove
        for (int i = 0; i < s.length(); i++) {§loop
            if (s.charAt(i) == '(') {§opens
                stack.push(i);§push
            } else if (s.charAt(i) == ')') {§closes
                if (stack.isEmpty()) remove[i] = true;§extra
                else stack.pop();§pop
            }
        }
        // What is open now was never closed
        while (!stack.isEmpty()) remove[stack.pop()] = true;§rest

        StringBuilder result = new StringBuilder();§result
        for (int i = 0; i < s.length(); i++) {
            if (!remove[i]) result.append(s.charAt(i));§keep
        }
        return result.toString();§ret
    }
}`;
const passesJava = half => `class Solution {
    public String minRemoveToMakeValid(String s) {§root
        // From the left: leave out each ) that closes nothing
        StringBuilder kept = new StringBuilder();§kept
        int open = 0;§open
        for (char c : s.toCharArray()) {§loop
            if (c == ')' && open == 0) continue;§extra
            if (c == '(') open++;§push
            if (c == ')') open--;§pop
            kept.append(c);§keep
        }
${half ? `        // Mistake: a ( that was never closed is still in there
        return kept.toString();§ret` : `
        // From the right: leave out as many ( as are still open
        StringBuilder result = new StringBuilder();§result
        for (int i = kept.length() - 1; i >= 0; i--) {§back
            if (kept.charAt(i) == '(' && open > 0) open--;§rest
            else result.append(kept.charAt(i));§add
        }
        return result.reverse().toString();§ret`}
    }
}`;
const listing = kind => javaLines(kind === 'stack' ? stackJava : passesJava(kind === 'half'));

/* ---- what each version costs ---- */
const COSTS = {
  stack: {
    time: { worst: 'n', why: 'It goes through the n characters twice: once to find what has to go, and once to write down the rest.' },
    space: { worst: 'n', why: 'A mark for each of the n characters, the places of the open brackets, and the answer.' }
  },
  passes: {
    time: { worst: 'n', why: 'It goes through the n characters from the left, and through what is kept from the right.' },
    space: { worst: 'n', why: 'kept and result can both get all n characters. For the brackets, one number is enough.' }
  },
  half: {
    time: { worst: 'n', why: 'It goes through the n characters only once, and that is the mistake.' },
    space: { worst: 'n', why: 'kept can get all n characters.' }
  },
  note: 'Two passes needs no stack, because with one kind of bracket it is enough to count. But the text it writes takes O(n) space in any case.'
};

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, s = [...list], n = s.length, NOW = GREATER, OPEN = LESS, BAD = EQUAL, places = kind === 'stack', cols = Math.max(n, 4);
  const board = { sheets: [{ cols: 3, print: [[1, places ? 'stack' : 'open']] }, { name: 's', cols, index: true }] }, all = tape.open(IN, 0);
  const row = s.map((c, col) => tape.add(c, { sheet: 1, col })), pile = makePile(tape, 0, 1), from = new Map;                      // from: the place in s that a block of the pile stands for
  const gone = [];
  let done = 0;
  const step = (lines, say, more) => snap(lines, say, { done, open: pile.ids.length, removed: gone.length, tags: pile.ids.length ? [{ name: places ? 'top' : 'open', id: pile.top, side: 'up', lane: OPEN }] : [], ...more });
  const note = () => { if (places) vars.stack = `[${pile.ids.map(id => from.get(id)).reverse().join(', ')}]`; else vars.open = `open = ${pile.ids.length}`; };
  const drop = i => { gone.push(i); at[row[i]].lane = BAD; }, plain = () => row.forEach((id, i) => { if (at[id].lane === NOW) at[id].lane = '('.includes(s[i]) ? OPEN : DONE; });

  step(['root', places ? 'stack' : 'kept'], places ? 'Letters always stay. A stack keeps the places of the brackets that are open.' : 'Letters always stay. The brackets that are open only have to be counted.');
  note();

  for (let i = 0; i < n;) {
    const c = s[i], letter = !'()'.includes(c), bar = tape.open(c === '(' ? NOW : c === ')' ? OPEN : IN, 1);
    let to = i + 1;
    while (letter && to < n && !'()'.includes(s[to])) to++;                    // letters that stand together are read in one step
    plain();
    pile.ids.forEach(id => { at[id].lane = OPEN; });
    for (let k = i; k < to; k++) at[row[k]].lane = NOW;
    vars.loop = places ? `i = ${to - 1}` : `c = '${s[to - 1]}'`;
    if (letter) step([places ? 'loop' : 'keep', ...places ? [] : ['loop']], `${to - i > 1 ? `${w(NOW, s.slice(i, to).join(''))} has only letters, and those stay` : `${w(NOW, c)} is a letter, so it stays`}.`, { on: 1, ids: row.slice(i, to) });
    else if (c === '(') {
      const id = pile.push(tape.copy(row[i], places ? i : c));
      from.set(id, i);
      at[id].lane = NOW;
      note();
      step(['push', ...places ? ['opens'] : ['keep'], 'loop'], places ? `${w(NOW, c)} opens at place ${i}, so ${w(NOW, i)} goes on the stack.` : `${w(NOW, c)} opens at place ${i}. Now ${pile.ids.length === 1 ? 'one is' : `${pile.ids.length} are`} open.`, { on: 0, ids: [id, row[i]] });
    } else if (pile.ids.length) {
      const id = pile.pop(), partner = from.get(id);
      at[id].gone = true;
      note();
      step(['pop', ...places ? ['closes'] : ['keep'], 'loop'], places ? `${w(NOW, c)} closes the ${w(OPEN, s[partner])} at place ${partner}, which leaves the stack.` : `${w(NOW, c)} closes one of them. Now ${pile.ids.length ? pile.ids.length === 1 ? 'one is' : `${pile.ids.length} are` : 'none is'} open.`, { on: 0, ids: [id, row[i], ...pile.ids.slice(-1)] });
      at[row[partner]].lane = DONE;
    } else {
      drop(i);
      step(['extra', ...places ? ['closes'] : [], 'loop'], `${w(BAD, c)} at place ${i} closes nothing, so it has to go.`, { on: 1, ids: [row[i]] });
    }
    done = i = to;
    tape.close(bar);
  }
  delete vars.loop;
  plain();

  if (kind !== 'half' && pile.ids.length) {
    const bar = tape.open(BAD, 1), stay = places ? [] : s.flatMap((c, i) => c === '(' && !gone.includes(i) ? i : []);
    row.forEach((id, i) => { if (at[id].lane === OPEN) at[id].lane = places ? DONE : OPEN; });
    for (let first = true; pile.ids.length; first = false) {
      // the stack knows which ones were never closed. The count does not, so there the last ones go
      const still = pile.ids.length, id = pile.pop(), i = places ? from.get(id) : stay.pop();
      at[id].gone = true;
      drop(i);
      note();
      step(places ? ['rest'] : ['rest', 'back'], places ? `The ${w(BAD, '(')} at place ${i} was never closed, so it has to go too.` : `From the right, the ${first ? 'first' : 'next'} ${w(BAD, '(')} is at place ${i}. It goes, because ${still === 1 ? 'one is' : `${still} are`} still open.`, { depth: first ? 1 : 2, on: 1, ids: [id, row[i]] });
    }
    tape.close(bar);
  }

  // what is left moves together, on a sheet of its own
  const left = row.filter((_, i) => !gone.includes(i)), answer = left.map(id => tape.blocks[id].marks[0]).join(''), wrong = pile.ids.length;
  board.sheets.push({ name: 'result', cols, start: tape.now });
  left.forEach((id, col) => Object.assign(at[id], { sheet: 2, col, lane: wrong && pile.ids.some(open => row[from.get(open)] === id) ? BAD : DONE }));
  vars.ret = `"${answer}"`;
  step(['ret', ...kind === 'stack' ? ['keep', 'result'] : []], wrong ? `This version stops here, but ${wrong === 1 ? `a ${w(BAD, '(')} is` : `${wrong} ${w(BAD, '(')} are`} still open. So the result is not valid.`
    : kind === 'half' ? 'Right by luck: every ( had been closed.' : !answer ? `Done. Without ${gone.length === 1 ? 'that bracket' : `those ${gone.length} brackets`} nothing is left, and an empty text is valid.` : gone.length ? `Done. Without ${gone.length === 1 ? 'that bracket' : `those ${gone.length} brackets`}, the text is valid.` : 'Done. The text was valid already, so nothing had to go.', { on: 2, ids: left.length ? left : null, bad: wrong > 0 });
  tape.close(all);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right: !wrong, removed: gone.length };
}
