/* Valid Parentheses, with no drawing in this file. trace(kind, { list }) runs the real algorithm on a text of brackets and records every step
   on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { open: {}, close: {}, count: {}, rest: {} };

const openJava = `import java.util.*;

class Solution {
    public boolean isValid(String s) {§root
        // The brackets that are open, the last one on top
        Deque<Character> stack = new ArrayDeque<>();§stack
        for (char c : s.toCharArray()) {§loop
            if (c == '(' || c == '[' || c == '{') {§opens
                stack.push(c);§push
            } else {
                if (stack.isEmpty()) return false;§none
                char open = stack.pop();§pop
                if (c == ')' && open != '(') return false;§round
                if (c == ']' && open != '[') return false;§square
                if (c == '}' && open != '{') return false;§curly
            }
        }
        return stack.isEmpty();§ret
    }
}`;
const closeJava = rest => `import java.util.*;

class Solution {
    public boolean isValid(String s) {§root
        // What has to come to close the open brackets, next one on top
        Deque<Character> stack = new ArrayDeque<>();§stack
        for (char c : s.toCharArray()) {§loop
            if (c == '(') stack.push(')');§round
            else if (c == '[') stack.push(']');§square
            else if (c == '{') stack.push('}');§curly
            else if (stack.isEmpty() || stack.pop() != c) return false;§pop
        }
${rest ? `        // Mistake: there can be brackets left that were never closed
        return true;§ret` : '        return stack.isEmpty();§ret'}
    }
}`;
const countJava = `class Solution {
    public boolean isValid(String s) {§root
        int round = 0, square = 0, curly = 0;§stack
        // Mistake: counting does not see which one has to be closed first
        for (char c : s.toCharArray()) {§loop
            if (c == '(') round++;§openRound
            if (c == ')') round--;§closeRound
            if (c == '[') square++;§openSquare
            if (c == ']') square--;§closeSquare
            if (c == '{') curly++;§openCurly
            if (c == '}') curly--;§closeCurly
            if (round < 0 || square < 0 || curly < 0) return false;§none
        }
        return round == 0 && square == 0 && curly == 0;§ret
    }
}`;
const listing = kind => javaLines({ open: openJava, count: countJava }[kind] || closeJava(kind === 'rest'));

/* ---- what each version costs ---- */
const COSTS = {
  open: {
    time: { worst: 'n', why: 'Each of the n characters is read once.' },
    space: { worst: 'n', why: 'If all n characters are open brackets, all of them wait on the stack.' }
  },
  close: {
    time: { worst: 'n', why: 'Each of the n characters is read once.' },
    space: { worst: 'n', why: 'The stack has a closing bracket for every open one, and that can be n of them.' }
  },
  count: {
    time: { worst: 'n', why: 'Each of the n characters is read once.' },
    space: { worst: 'n', why: 'It only keeps three numbers, but toCharArray makes a copy of the n characters. With s.charAt(i) it would be O(1).' }
  },
  rest: {
    time: { worst: 'n', why: 'The same as Stack of closing ones. Only the last look is missing.' },
    space: { worst: 'n', why: 'The stack has a closing bracket for every open one, and that can be n of them.' }
  },
  note: 'With only one kind of bracket, counting would be enough. With three kinds, their order matters, and the stack is what remembers it.'
};

const PAIR = { '(': ')', '[': ']', '{': '}' }, NAME = { '(': 'round', ')': 'round', '[': 'square', ']': 'square', '{': 'curly', '}': 'curly' };

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, s = [...list], NOW = GREATER, OPEN = LESS, BAD = EQUAL, counts = kind === 'count', types = Object.keys(PAIR);
  const board = { sheets: [{ cols: 3, print: counts ? types.map((c, col) => [col, NAME[c]]) : [[1, 'stack']] }, { name: 's', cols: Math.max(s.length, 4) }] }, all = tape.open(IN, 0);
  const row = s.map((c, col) => tape.add(c, { sheet: 1, col })), piles = counts ? types.map((_, k) => makePile(tape, 0, k)) : [makePile(tape, 0, 1)];
  const from = new Map, mark = id => tape.blocks[id].marks[0], size = () => piles.reduce((n, { ids }) => n + ids.length, 0);          // from: the place in s that a block of a pile stands for
  const open = [];                                    // the places in s that are open, as they really are: the mistakes do not know them
  let done = 0, lost = -1;
  const step = (lines, say, more) => snap(lines, say, { done, open: size(), tags: !counts && piles[0].ids.length ? [{ name: 'top', id: piles[0].top, side: 'up', lane: OPEN }] : [], ...more });
  const note = () => { vars.stack = counts ? piles.map(({ ids }, k) => `${NAME[types[k]]} = ${ids.length}`).join(', ') : `[${piles[0].ids.map(mark).reverse().join(', ')}]`; };
  const now = (n, c) => `Now ${n ? count(n, `${NAME[c]} one is`, `${NAME[c]} ones are`) : `no ${NAME[c]} one is`} open.`;
  const lines = (c, opens) => counts ? [`${opens ? 'open' : 'close'}${NAME[c][0].toUpperCase()}${NAME[c].slice(1)}`, 'loop'] : kind === 'open' ? opens ? ['push', 'opens', 'loop'] : ['pop', NAME[c], 'loop'] : opens ? [NAME[c], 'loop'] : ['pop', 'loop'];

  step(['root', 'stack'], counts ? 'This version only counts how many brackets of each kind are open.' : kind === 'open' ? 'The bracket that was opened last has to be closed first. On a stack, that is the one on top.' : 'The bracket opened last has to be closed first. So the stack has what must come next on top.');
  note();

  function finish(answer, says, say, more) {
    const want = !open.length && lost < 0, right = answer === want;
    row.forEach((id, k) => { at[id].lane = open.includes(k) ? OPEN : DONE; });
    vars.ret = `${answer}`;
    step(['ret'], say, { bad: !right, ...more });
    tape.close(all);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: says, right };
  }

  for (let i = 0; i < s.length; i++) {
    const c = s[i], opens = c in PAIR, bar = tape.open(opens ? NOW : OPEN, 1), pile = counts ? piles[types.indexOf(opens ? c : types.find(t => PAIR[t] === c))] : piles[0];
    vars.loop = `c = '${c}'`;
    done = i + 1;
    row.forEach((id, k) => { if (k < i && at[id].lane !== BAD) at[id].lane = open.includes(k) ? OPEN : DONE; });
    at[row[i]].lane = NOW;
    piles.forEach(({ ids }) => ids.forEach(id => { at[id].lane = OPEN; }));
    if (opens) {
      const id = pile.push(tape.copy(row[i], kind === 'open' || counts ? c : PAIR[c]));
      from.set(id, i); open.push(i);
      at[id].lane = NOW;
      note();
      step(lines(c, true), counts ? `${w(NOW, c)} opens. ${now(pile.ids.length, c)}` : kind === 'open' ? `${w(NOW, c)} opens, so it goes on the stack.` : `${w(NOW, c)} opens, so ${w(NOW, PAIR[c])} has to close it. That goes on the stack.`, { on: 0, ids: [id, row[i]] });
    } else {
      const last = open.at(-1), fits = last !== undefined && PAIR[s[last]] === c, id = pile.pop();
      // the versions that look at the top end here, if it does not fit
      if (id === undefined || !counts && !fits) {
        at[row[i]].lane = BAD;
        if (id !== undefined) { at[id].lane = BAD; at[row[last]].lane = BAD; pile.push(id); }
        lost = i;
        vars[counts ? 'none' : 'pop'] = 'false';
        step([counts || kind === 'open' && id === undefined ? 'none' : kind === 'open' ? NAME[c] : 'pop', 'loop'], id === undefined ? `${w(BAD, c)} comes, but ${counts ? `no ${NAME[c]} bracket is` : 'nothing is'} open. So s is not valid.`
          : kind === 'open' ? `${w(BAD, c)} cannot close ${w(BAD, s[last])}, which was opened last. So s is not valid.` : `${w(BAD, c)} comes, but ${w(BAD, mark(id))} has to come first. So s is not valid.`, { on: 0, ids: [...id === undefined ? [] : [id], row[i]] });
        tape.close(bar);
        tape.close(all);
        return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: false, right: true };
      }
      const partner = from.get(id);
      at[id].gone = true;
      at[row[partner]].lane = OPEN;
      if (fits) open.pop(); else { if (lost < 0) lost = i; open.splice(open.indexOf(partner), 1); at[row[i]].lane = BAD; at[row[last]].lane = BAD; }
      note();
      step(lines(c, false), fits || !counts ? kind === 'open' ? `${w(NOW, c)} closes ${w(OPEN, s[partner])}, which was opened last.` : counts ? `${w(NOW, c)} closes. ${now(pile.ids.length, c)}` : `${w(NOW, c)} is what had to come next, so it leaves the stack.`
        : `${w(BAD, c)} comes, but ${w(BAD, s[last])} was opened last and is still open. Counting does not see that.`, { on: 0, ids: [id, row[i], ...pile.ids.slice(-1)], bad: !fits });
      if (!fits) { at[row[last]].lane = OPEN; at[row[i]].lane = DONE; }
    }
    tape.close(bar);
  }

  delete vars.loop;
  const left = size(), still = `${count(left, 'bracket is', 'brackets are')} still open`;
  if (kind === 'rest') return finish(true, true, left ? `This version says true, but ${w(BAD, still)}.` : 'Right by luck: nothing was left on the stack.');
  if (counts) return finish(!left, !left, left ? `The counts are not all 0: ${still}. So s is not valid.` : lost >= 0 ? `All counts are 0, so this version says true. But the ${w(BAD, 'order')} was wrong.` : 'All counts are 0, so this version says true. Here that is right by luck.');
  return finish(!left, !left, left ? `${still[0].toUpperCase()}${still.slice(1)}, so s is not valid.` : 'The stack is empty, so every bracket was closed and s is valid.');
}
