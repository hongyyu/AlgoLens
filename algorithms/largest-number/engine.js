/* Largest Number, with no drawing in this file. trace(kind, { list }) runs the real algorithm and records every step on a tape
   from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = {                                                 // whether a goes in front of b
  join: { first: (a, b) => a + b > b + a, java: 'return (a + b).compareTo(b + a) > 0;' },
  number: { first: (a, b) => +a > +b, java: 'return Integer.parseInt(a) > Integer.parseInt(b);', mistake: 'a larger number does not always belong in front' },
  text: { first: (a, b) => a > b, java: 'return a.compareTo(b) > 0;', mistake: 'when a starts with b, this always puts a in front' }
};

const listing = kind => { const { java, mistake } = KINDS[kind]; return javaLines(`class Solution {
    public String largestNumber(int[] nums) {§root
        String[] text = new String[nums.length];
        for (int i = 0; i < nums.length; i++) {
            text[i] = String.valueOf(nums[i]);§text
        }

        // Insertion sort: cur moves left while it belongs in front
        for (int i = 1; i < text.length; i++) {§loop
            String cur = text[i];§cur
            int j = i;
            while (j > 0 && first(cur, text[j - 1])) {§test
                text[j] = text[j - 1];§shift
                j--;
            }
            text[j] = cur;§put
        }

        // If a 0 is in front, all of them are 0
        if (text[0].equals("0")) return "0";§zero
        return String.join("", text);§ret
    }

    // Does a belong in front of b?
    private boolean first(String a, String b) {
${mistake ? `        // Mistake: ${mistake}
` : `        // Both are equally long, so comparing text compares numbers
`}        ${java}§rule
    }
}`); };

/* ---- what each version costs ---- */
const SAME_ROOM = { worst: 'n · d', why: 'The same as the solution: the numbers as text, and the answer.' };
const COSTS = {
  join: {
    time: { worst: 'n² · d', why: 'Insertion sort compares each of the n numbers with those before it until it finds its place, up to n²/2 comparisons in all. Each of them joins two numbers of up to d digits both ways.' },
    space: { worst: 'n · d', why: 'All n numbers are kept as text with up to d digits each, and the answer is as long as all of them together.' }
  },
  number: { time: { worst: 'n² · d', why: 'Up to n²/2 comparisons, like the solution. Each one turns two texts of up to d digits into numbers.' }, space: SAME_ROOM },
  text: { time: { worst: 'n² · d', why: 'Up to n²/2 comparisons, like the solution. Each one reads two texts of up to d digits until they differ.' }, space: SAME_ROOM },
  note: 'Insertion sort is easy to watch, but Arrays.sort with the same rule needs only O(n log n) comparisons: for 100 numbers about 540 instead of 2,600.'
};

const digits = v => `<code>${v}</code>`;
const short = v => digits(v.length > 14 ? `${v.slice(0, 6)}…${v.slice(-4)}` : v);        // a long answer has to fit in a sentence, and the code shows all of it
function differ(a, b) {                               // how two long answers differ: both up to the first digit that is not the same
  const at = [...a].findIndex((digit, i) => digit !== b[i]);
  return at < 12 ? [a, b].map(v => digits(`${v.slice(0, at + 1)}…`)) : null;
}
function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, { first } = KINDS[kind], text = list.map(String);
  const cell = text.map((v, col) => tape.add(v, { col })), board = { sheets: [{ name: 'text', cols: Math.max(n, 2), rows: 2, pitch: 1.05 }] }, all = tape.open(IN, 0);
  let looks = 0, done = Math.min(1, n);
  const step = (lines, say, more) => snap(lines, say, { looks, spelled: text.join(''), trays: { 0: [[LESS, 0, done, 0]] }, ...more });
  snap(['root'], `Put ${count(n, 'number')} in the order that spells the largest number.`, { looks, spelled: '' });

  // the sheet in front spells both orders of the two numbers that are compared
  const mid = Math.max(n, 2) / 2 - 1, pairs = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([col, row]) => tape.add('', { sheet: 1, col: mid + col, row, gone: true }));
  const spell = (a, b) => {
    [[a, GREATER], [b, IN], [b, IN], [a, GREATER]].forEach(([word, lane], i) => Object.assign(at[pairs[i]], { gone: false, lane, text: word }));
  };
  const clear = () => pairs.forEach(id => { at[id].gone = true; });
  const names = [{ name: 'a + b', id: pairs[0], side: 'up', lane: GREATER }, { name: 'b + a', id: pairs[2], side: 'down', lane: IN }];
  step(['text'], n > 1 ? `Turn them into text, so two can be joined. ${w(LESS, 'Blue')} is the part that is in order.` : 'Turn it into text. There is only one, so it is in order.', { trays: { 0: [[LESS, 0, done, 0]] } });
  board.sheets.push({ name: 'first(a, b)', cols: Math.max(n, 2), rows: 2, pitch: 1.4, start: n > 1 ? 3 : 1e9 });

  for (let i = 1; i < n; i++) {
    const pass = tape.open(GREATER, 1), cur = text[i], id = cell[i];
    let j = i;
    Object.assign(at[id], { row: 1, lane: GREATER });
    vars.loop = `i = ${i}`; vars.cur = `cur: ${cur}`;
    const curTag = { name: 'cur', id, side: 'up', lane: GREATER };
    step(['cur', 'loop'], `Take ${w(GREATER, cur)} out and find its place among the ${w(LESS, 'blue')} ones.`, { ids: [id], tags: [curTag] });
    while (j > 0) {
      const prev = text[j - 1], yes = first(cur, prev), ab = cur + prev, ba = prev + cur, best = ab > ba, bad = yes !== best && ab !== ba;
      looks++;
      spell(cur, prev);
      vars.test = `${yes}`; vars.rule = kind === 'join' ? `${ab} > ${ba} is ${yes}` : `${cur} > ${prev} is ${yes}`;
      const why = kind === 'join' ? `${digits(ab)} is ${best ? 'more than' : ab === ba ? 'the same as' : 'less than'} ${digits(ba)}, so ${w(GREATER, cur)} ${yes ? 'goes in front of' : 'stays behind'} ${prev}.`
        : `As ${kind === 'text' ? 'text' : 'a number'}, ${w(GREATER, cur)} is ${yes ? 'more' : +cur === +prev ? 'the same' : 'less'}${+cur === +prev ? ' as' : ' than'} ${prev}, so it ${yes ? 'goes in front' : 'stays behind'}.${bad ? ` But ${digits(yes ? ba : ab)} ${w(EQUAL, 'beats')} ${digits(yes ? ab : ba)}.` : ''}`;
      step(['rule', 'test'], why, { on: 1, depth: 2, bad, ids: [id, cell[j - 1], ...pairs], tags: [curTag, ...names], trays: { 0: [[LESS, 0, done, 0]], 1: [[ab === ba ? IN : bad ? EQUAL : LESS, mid - .3, mid + 2.3, ab >= ba ? 0 : 1]] } });
      if (!yes) break;
      text[j] = prev; cell[j] = cell[j - 1];
      at[cell[j]].col = j;
      j--;
      at[id].col = j;
      text[j] = cur; cell[j] = id;                              // the Java writes this one at the end, but cur stands in front of its place already
      vars.shift = `j = ${j}`;
      clear();
      step(['shift', 'test'], `${prev} moves over to place ${j + 1}, and ${w(GREATER, cur)} is now ${j ? `in place ${j}` : 'at the front'}.`, { depth: 2, ids: [id, cell[j + 1]], tags: [curTag] });
    }
    clear();
    text[j] = cur; cell[j] = id;
    Object.assign(at[id], { row: 0, col: j, lane: IN });
    done = i + 1;
    delete vars.test; delete vars.rule; delete vars.shift;
    vars.put = `j = ${j}`;
    step(['put'], `${w(LESS, cur)} goes in place ${j}. The first ${done} are in order.`, { ids: [id], tags: [] });
    delete vars.put;
    tape.close(pass);
  }

  delete vars.loop; delete vars.cur;
  const zero = text[0] === '0', answer = zero ? '0' : text.join(''), want = kind === 'join' ? answer : trace('join', { list }, false).answer, right = answer === want;
  cell.forEach(id => { at[id].lane = right ? LESS : EQUAL; });
  vars[zero ? 'zero' : 'ret'] = `"${answer}"`;
  const starts = !right && answer.length > 14 && differ(answer, want);
  step([zero ? 'zero' : 'ret'], !right ? answer.length <= 14 ? `Wrong answer: ${w(EQUAL, digits(answer))}. The best order gives ${digits(want)}.`
    : starts ? `Wrong answer: it starts with ${w(EQUAL, starts[0])}, and the best order with ${starts[1]}` : `Wrong answer: the best order gives a ${w(EQUAL, 'larger')} number.`
    : `${kind === 'join' ? 'Done' : 'Right by luck: this rule gives the best order here'}. ${zero ? `They are all 0, so the answer is ${digits('0')}${n > 1 ? `, not ${digits('0'.repeat(n))}` : ''}.` : `The largest number is ${w(LESS, short(answer))}.`}`, { bad: !right, spelled: answer });
  tape.close(all);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, looks };
}
