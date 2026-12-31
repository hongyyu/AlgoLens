/* Bulls and Cows, with no drawing in this file. trace(kind, { secret, guess }) runs the real algorithm on two texts of digits and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { counts: {}, once: {}, there: {}, both: {} };

const countsJava = both => `class Solution {
    public String getHint(String secret, String guess) {§root
        int bulls = 0, cows = 0;§start
        // How often each digit is in the secret, and in the guess
        int[] inSecret = new int[10], inGuess = new int[10];§counts
        for (int i = 0; i < secret.length(); i++) {§loop
${both ? `            // Mistake: a bull is counted here too, so it becomes a cow as well
            if (secret.charAt(i) == guess.charAt(i)) bulls++;§bull
            inSecret[secret.charAt(i) - '0']++;§secret
            inGuess[guess.charAt(i) - '0']++;§guess
` : `            if (secret.charAt(i) == guess.charAt(i)) {
                bulls++;§bull
            } else {
                inSecret[secret.charAt(i) - '0']++;§secret
                inGuess[guess.charAt(i) - '0']++;§guess
            }
`}        }
        for (int digit = 0; digit < 10; digit++) {§digits
            cows += Math.min(inSecret[digit], inGuess[digit]);§cow
        }
        return bulls + "A" + cows + "B";§ret
    }
}`;
const onceJava = `class Solution {
    public String getHint(String secret, String guess) {§root
        int bulls = 0, cows = 0;§start
        // More than 0: the secret has the digit left over. Less: the guess has it
        int[] left = new int[10];§counts
        for (int i = 0; i < secret.length(); i++) {§loop
            int s = secret.charAt(i) - '0', g = guess.charAt(i) - '0';§read
            if (s == g) {
                bulls++;§bull
            } else {
                if (left[s] < 0) cows++;§cowSecret
                left[s]++;§secret
                if (left[g] > 0) cows++;§cowGuess
                left[g]--;§guess
            }
        }
        return bulls + "A" + cows + "B";§ret
    }
}`;
const thereJava = `class Solution {
    public String getHint(String secret, String guess) {§root
        int bulls = 0, cows = 0;§start
        for (int i = 0; i < secret.length(); i++) {§loop
            char g = guess.charAt(i);§read
            if (secret.charAt(i) == g) {
                bulls++;§bull
            // Mistake: one digit of the secret can make more than one cow, or a cow and a bull
            } else if (secret.indexOf(g) >= 0) {§look
                cows++;§cow
            }
        }
        return bulls + "A" + cows + "B";§ret
    }
}`;
const listing = kind => javaLines(kind === 'once' ? onceJava : kind === 'there' ? thereJava : countsJava(kind === 'both'));

/* ---- what each version costs ---- */
const COSTS = {
  counts: {
    time: { worst: 'n', why: 'Each of the n digits is looked at once. After that, there are always ten more steps for the cows.' },
    space: { worst: '1', why: 'Two arrays with ten places, however long the numbers are.' }
  },
  once: {
    time: { worst: 'n', why: 'Each of the n digits is looked at once, and the cows are counted on the way.' },
    space: { worst: '1', why: 'One array with ten places, however long the numbers are.' }
  },
  there: {
    time: { average: 'n', worst: 'n²', why: 'indexOf looks through the secret for every digit. Usually it finds one soon. But a digit that is not there takes all n steps, and that can happen n times.' },
    space: { worst: '1', why: 'Only the two results.' }
  },
  both: {
    time: { worst: 'n', why: 'The same as Two counts. Only an else is missing.' },
    space: { worst: '1', why: 'Two arrays with ten places, however long the numbers are.' }
  },
  note: 'There are only ten digits, so the counts never need more room. That is why both solutions take O(1) space.'
};

// what the hint should be
function hint(secret, guess) {
  const bulls = [...secret].filter((s, i) => s === guess[i]).length, often = (text, d) => text.split(d).length - 1;
  return { bulls, cows: [...'0123456789'].reduce((all, d) => all + Math.min(often(secret, d), often(guess, d)), 0) - bulls };
}

function trace(kind, { secret, guess }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = secret.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, once = kind === 'once', there = kind === 'there', both = kind === 'both', want = hint(secret, guess), all = tape.open(IN, 0);
  const cols = Math.max(n, 4) + 1, texts = { cols, rows: 2, pitch: 1.15, print: [[0, 'secret', 0], [0, 'guess', 1]] }, PAIR = there ? 0 : 1, HINT = PAIR + 1;
  const board = { sheets: [...there ? [] : [{ name: 'left', cols: 11, rows: 2, pitch: 1.5, print: [[0, 'secret', 0], [0, 'guess', 1], ...Array.from({ length: 10 }, (_, d) => [d + 1, d])] }], texts, { cols: 5, print: [[0, 'bulls'], [3, 'cows']] }] };
  const [top, low] = [secret, guess].map((text, row) => [...text].map((d, i) => tape.add(+d, { sheet: PAIR, row, col: i + 1 }))), counter = col => tape.add(0, { sheet: HINT, col, lane: IN }), bullsId = counter(0), cowsId = counter(3);
  const piles = there ? [] : [0, 1].map(row => Array.from({ length: 10 }, (_, d) => makePile(tape, 0, d + 1, row)));
  let bulls = 0, cows = 0, read = 0;
  const step = (lines, say, more) => snap(lines, say, { read, cows, bulls, on: PAIR, ...more });
  const tell = () => { at[bullsId].text = bulls; at[cowsId].text = cows; vars.start = `bulls = ${bulls}, cows = ${cows}`; };
  const paint = i => { [top, low].forEach(ids => ids.forEach((id, k) => { if (at[id].lane !== KEPT) at[id].lane = k < i ? DONE : k === i ? NOW : IN; })); [bullsId, cowsId].forEach(id => { at[id].lane = IN; }); piles.flat().forEach(({ ids }) => ids.forEach(id => { at[id].lane = IN; })); };
  const text = () => `${bulls}A${cows}B`, right = () => bulls === want.bulls && cows === want.cows;

  function finish(more) {
    const fine = right();
    [top, low].forEach(ids => ids.forEach(id => { if (at[id].lane !== KEPT) at[id].lane = DONE; }));
    vars.ret = `"${text()}"`;
    at[bullsId].lane = KEPT; at[cowsId].lane = fine ? KEPT : BAD;
    step(['ret'], fine ? there ? `Right by luck: no digit was used twice, so the hint is ${w(KEPT, text())}.` : both ? `Right by luck: without a bull, nothing is counted twice. The hint is ${w(KEPT, text())}.` : `Done. The hint is ${w(KEPT, text())}: ${count(bulls, 'bull')} and ${count(cows, 'cow')}.`
      : `${w(BAD, text())} is wrong. There ${want.cows === 1 ? 'is' : 'are'} only ${count(want.cows, 'cow')}, so it should be ${want.bulls}A${want.cows}B.`, { on: HINT, ids: [bullsId, cowsId], bad: !fine, ...more });
    tape.close(all);
    return { kind, secret, guess, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: text(), right: fine, bulls, cows };
  }

  step(['root', 'start'], there ? `A ${w(KEPT, 'bull')} is the right digit in the right place. Here, any other digit of the secret is a ${w(NOW, 'cow')}.` : `A ${w(KEPT, 'bull')} is the right digit in the right place, and a ${w(NOW, 'cow')} the right digit in a wrong one.`);
  tell();
  const pile = (row, d) => piles[row][d];
  // a digit goes on the pile it belongs to, on the sheet behind
  const drop = (row, i) => { const id = tape.copy([top, low][row][i]), d = +[secret, guess][row][i]; Object.assign(at[id], { gone: false, lane: NOW }); pile(row, d).push(id); return id; };
  const spare = [];                                   // there: the places of the secret that a cow or a bull can still use
  if (there) [...secret].forEach((s, i) => { if (s !== guess[i]) spare.push(s); });

  for (let i = 0; i < n; i++) {
    const s = +secret[i], g = +guess[i], bull = s === g, here = [top[i], low[i]], bar = tape.open(bull ? KEPT : IN, 1);
    paint(i);
    read = i + 1;
    vars.loop = `i = ${i}`;
    if (once) vars.read = `s = ${s}, g = ${g}`;
    if (there) vars.read = `g = '${g}'`;
    if (bull) {
      bulls++;
      tell();
      here.forEach(id => { at[id].lane = KEPT; });
      at[bullsId].lane = KEPT;
      let dropped = [];
      if (both) dropped = [drop(0, i), drop(1, i)].map(id => { at[id].lane = BAD; return id; });
      step(both ? ['bull', 'secret', 'guess', 'loop'] : ['bull', ...once || there ? ['read'] : [], 'loop'], both ? `Both have ${w(KEPT, g)} at place ${i}, so it is a bull. But it ${w(BAD, 'goes on the piles too')}, and becomes a cow.` : `Both have ${w(KEPT, g)} at place ${i}, so it is a bull.`, { ids: [...here, ...dropped, bullsId], bad: both });
    } else if (there) {
      const has = secret.includes(guess[i]), k = spare.indexOf(guess[i]), bad = has && k < 0;
      if (k >= 0) spare.splice(k, 1);
      if (has) { cows++; tell(); at[cowsId].lane = bad ? BAD : NOW; }
      if (bad) { at[low[i]].lane = BAD; bar.lane = BAD; } else if (has) bar.lane = NOW;
      const at0 = [...secret].flatMap((d, k) => d === guess[i] ? k : []);
      step([has ? 'cow' : 'look', ...has ? ['look'] : [], 'read', 'loop'], !has ? `${w(NOW, g)} is not in the secret at all, so it is nothing.` : bad ? `${w(BAD, g)} is in the secret, so it is called a cow. But the secret ${w(BAD, `has no ${g} left`)} for it.` : `${w(NOW, g)} is in the secret at another place, so it is a cow.`, { ids: [...here, ...at0.map(k => top[k]), cowsId], bad });
    } else if (!once) {
      const ids = [drop(0, i), drop(1, i)];
      step(['secret', 'guess', 'loop'], `${w(NOW, s)} and ${w(NOW, g)} are not the same, so both go on piles: the secret's behind, the guess's in front.`, { on: 0, ids: [...here, ...ids] });
    } else {
      // first the secret's digit and then the guess's. Each one looks if the other text has left the same digit over
      [[0, s, 'cowSecret', 'secret', 'guess'], [1, g, 'cowGuess', 'guess', 'secret']].forEach(([row, d, line, own, other], turn) => {
        const on = pile(1 - row, d), waits = on.top;
        paint(i);
        if (waits !== undefined) {
          on.pop();
          at[waits].gone = true;
          cows++;
          tell();
          at[cowsId].lane = NOW; bar.lane = NOW;
          step([line, own, 'read', ...turn ? [] : ['loop']], `The ${own} has ${w(NOW, d)} at place ${i}, and the ${other} has left one over. Together they make a cow.`, { on: 0, ids: [[top, low][row][i], waits, cowsId], depth: turn ? 2 : 1 });
        } else {
          const id = drop(row, i);
          step([own, line, 'read', ...turn ? [] : ['loop']], `The ${own} has ${w(NOW, d)} at place ${i}. The ${other} has none left over, so it waits.`, { on: 0, ids: [[top, low][row][i], id], depth: turn ? 2 : 1 });
        }
      });
    }
    tape.close(bar);
  }
  delete vars.loop; delete vars.read;
  if (kind === 'counts' || both) {
    paint(n);
    for (let d = 0; d < 10; d++) {
      const [a, b] = [pile(0, d).ids, pile(1, d).ids], m = Math.min(a.length, b.length);
      if (!a.length && !b.length) continue;           // nothing to see, and nothing to add
      const bar = tape.open(m ? NOW : IN, 1);
      paint(n);
      [...a, ...b].forEach(id => { at[id].lane = NOW; });
      cows += m;
      tell();
      vars.digits = `digit = ${d}`;
      if (m) at[cowsId].lane = NOW;
      const extra = both ? [...secret].filter((s, i) => s === guess[i] && +s === d).length : 0, bad = extra > 0;
      if (bad) { at[cowsId].lane = BAD; bar.lane = BAD; }
      step(['cow', 'digits'], bad ? `${w(NOW, d)} is ${a.length}× in the secret and ${b.length}× in the guess. That adds ${count(m, 'cow')}, but ${w(BAD, extra === 1 ? 'one is a bull' : `${extra} are bulls`)}.`
        : m ? `${w(NOW, d)} is ${a.length}× in the secret and ${b.length}× in the guess${a.length === b.length ? `, so it makes` : '. The smaller count makes'} ${count(m, 'cow')}.` : `Only the ${a.length ? 'secret' : 'guess'} has ${w(NOW, d)}, so it makes no cow.`, { on: 0, ids: [...a, ...b, cowsId], bad });
      tape.close(bar);
    }
    delete vars.digits;
    paint(n);
  }
  return finish();
}
