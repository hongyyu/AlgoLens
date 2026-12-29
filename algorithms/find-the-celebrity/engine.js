/* Find the Celebrity, with no drawing in this file. trace(kind, { list }) runs the real algorithm on a table where row a has a 1 in column b if a
   knows b, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { ends: {}, pass: {}, check: {}, self: {} };

const checkJava = (name, kind) => kind === 'check' ? `        // Mistake: the one who is left can know someone, or be unknown to someone
        return left;§ret` : `        for (int i = 0; i < n; i++) {§check
${kind === 'self' ? `            // Mistake: i can be the one who is left, and everyone knows themselves
` : `            if (i == ${name}) continue;§same
`}            if (knows(${name}, i) || !knows(i, ${name})) return -1;§none
        }
        return ${name};§ret`;
const endsJava = kind => `public class Solution extends Relation {
    public int findCelebrity(int n) {§root
        int left = 0, right = n - 1;§start
        while (left < right) {§loop
            // A celebrity knows nobody, and everyone knows them
            if (knows(left, right)) left++;§left
            else right--;§right
        }
${checkJava('left', kind)}
    }
}`;
const passJava = `public class Solution extends Relation {
    public int findCelebrity(int n) {§root
        int candidate = 0;§start
        for (int i = 1; i < n; i++) {§loop
            // If the candidate knows i, only i can still be the celebrity
            if (knows(candidate, i)) candidate = i;§next
        }
${checkJava('candidate')}
    }
}`;
const listing = kind => javaLines(kind === 'pass' ? passJava : endsJava(kind));

// is c the celebrity? If not, the first one who shows it, and whether c knows them
function against(list, c) {
  for (let i = 0; i < list.length; i++) if (i !== c && (list[c][i] || !list[i][c])) return { i, known: !!list[c][i] };
  return null;
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), one = kind === 'pass', want = list.findIndex((_, c) => !against(list, c));
  const people = list.map((_, i) => tape.add(i, { col: i + 1 })), cell = list.map((row, a) => row.map((v, b) => tape.add(v, { sheet: 1, row: a, col: b + 1 }))), places = list.map((_, i) => i);
  const board = { sheets: [{ name: 'people', cols: n + 1 }, { name: 'knows', cols: n + 1, rows: n, print: places.flatMap(i => [[0, i, i], [i + 1, i]]) }] };
  const pair = makePair(tape, 0, people, one ? { before: DONE, inside: DONE, after: IN, ends: NOW } : CLOSING, { col: 1, names: one ? ['candidate', 'i'] : undefined });
  let asked = 0;
  const step = (lines, say, more) => snap(lines, say, { asked, celebrity: '-', ...more });
  // a cell between two people who can both still be the celebrity is plain
  const open = i => one ? i === pair.left || i >= pair.right : i >= pair.left && i <= pair.right;
  const paint = () => { pair.paint(); cell.forEach((ids, a) => ids.forEach((id, b) => { at[id].lane = open(a) && open(b) ? IN : DONE; })); };

  step(['root'], 'Everyone knows the celebrity, who knows nobody. A 1 says that the row knows the column.');

  for (Object.assign(pair, one ? { left: 0, right: 1 } : {}); one ? pair.right < n : pair.left < pair.right;) {
    const { left, right } = pair, yes = list[left][right], bar = tape.open(yes ? KEPT : NOW, 1), [a, b] = [w(NOW, left), w(NOW, right)];
    asked++;
    vars.start = one ? `candidate = ${left}` : `left = ${left}, right = ${right}`;
    if (one) vars.loop = `i = ${right}`;
    paint();
    at[cell[left][right]].lane = NOW;
    step([one ? 'next' : yes ? 'left' : 'right', 'loop', ...one && right === 1 || !one && left === 0 && right === n - 1 ? ['start'] : []], yes ? `${a} knows ${b}, so ${left} is no celebrity. ${one ? `Now ${right} is the candidate` : 'left goes on'}.` : `${a} does not know ${b}, so ${right} is no celebrity. ${one ? `${left} stays the candidate` : 'right goes on'}.`, { ids: [people[left], people[right], cell[left][right]], tags: pair.look().tags, ...one ? {} : { trays: pair.look().trays } });
    if (one) { if (yes) pair.left = right; pair.right++; } else if (yes) pair.left++; else pair.right--;
    tape.close(bar);
  }

  const c = pair.left, flaw = against(list, c), name = one ? 'candidate' : 'left', tag = { name, cell: [0, c + 1], side: 'up', lane: NOW };
  const line = checked => {                           // the row and the column of the one who is left, in which these are checked
    people.forEach((id, i) => { at[id].lane = i === c ? NOW : IN; });
    cell.forEach((ids, a) => ids.forEach((id, b) => { at[id].lane = a === b || a !== c && b !== c ? DONE : (a === c ? b : a) < checked ? KEPT : IN; }));
  };
  function finish(answer, lines) {
    const right = answer === want, ids = want < 0 ? [] : places.filter(i => i !== want).flatMap(i => [cell[want][i], cell[i][want]]);
    for (const key of Object.keys(vars)) delete vars[key];
    vars[lines[0]] = `${answer}`;
    [...people, ...cell.flat()].forEach(id => { at[id].lane = DONE; });
    ids.forEach(id => { at[id].lane = KEPT; });
    if (want >= 0) at[people[want]].lane = KEPT;
    const fine = want < 0 ? 'there is no celebrity, so the answer is -1.' : `everyone knows ${w(KEPT, want)}, and ${want} knows nobody.`;
    step(lines, right ? `${kind === 'check' ? 'Right by luck, without a check: ' : kind === 'self' ? 'Right by luck: ' : 'Done. '}${kind === 'check' || kind === 'self' ? fine : fine[0].toUpperCase() + fine.slice(1)}` : `Wrong answer: ${w(BAD, answer)}. ${want < 0 ? 'There is no celebrity, so it should be -1.' : `Everyone knows ${w(KEPT, want)}, and ${want} knows nobody.`}`, { on: want < 0 ? 0 : 1, ids: want < 0 ? null : [people[want], ...ids], celebrity: answer, bad: !right });
    tape.close(whole);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, asked };
  }

  vars.start = one ? `candidate = ${c}` : `left = ${c}, right = ${c}`;
  delete vars.loop;
  line(0);
  if (kind === 'check') {
    if (flaw) at[flaw.known ? cell[c][flaw.i] : cell[flaw.i][c]].lane = BAD;
    step(['loop'], `Only ${w(NOW, c)} is left, and this version returns it. ${flaw ? `But ${flaw.known ? `${c} ${w(BAD, `knows ${flaw.i}`)}` : `${flaw.i} ${w(BAD, `does not know ${c}`)}`}, so there is none.` : 'It does not check anything.'}`, { on: 1, ids: [people[c], ...flaw ? [flaw.known ? cell[c][flaw.i] : cell[flaw.i][c]] : []], tags: [tag], bad: !!flaw });
    return finish(c, ['ret']);
  }
  step(['loop'], `Only ${w(NOW, c)} is left. Now its row must have no other 1, and its column no 0.`, { on: 1, ids: [people[c], ...cell[c], ...cell.map(ids => ids[c])], tags: [tag] });
  const bar = tape.open(KEPT, 1);
  for (let i = 0, first = true; i < n; i++) {
    const own = i === c, a = w(NOW, c), more = { on: 1, depth: first ? 1 : 2 };
    if (own && kind !== 'self') continue;
    first = false;
    vars.check = `i = ${i}`;
    line(i);
    at[people[i]].lane = NOW;
    asked++;
    const tags = [tag, ...own ? [] : [{ name: 'i', cell: [0, i + 1], side: 'up', lane: NOW, tier: 1 }]], ids = [people[c], people[i], cell[c][i]], known = list[c][i], lane = own && !flaw ? BAD : known ? NOW : KEPT;
    at[cell[c][i]].lane = lane;
    if (known) {
      bar.lane = own && !flaw ? BAD : NOW;
      step(['none', 'check'], own ? `knows(${c}, ${c}) is true, as for everyone. So this version thinks that ${c} ${w(lane, 'knows someone')}.` : `${w(NOW, c)} knows ${w(NOW, i)}, so ${c} is no celebrity. The others are ruled out, so there is none.`, { ...more, ids, tags, bad: own && !flaw });
      tape.close(bar);
      return finish(-1, ['none']);
    }
    asked++;
    const back = list[i][c];
    ids.push(cell[i][c]);
    at[cell[i][c]].lane = back ? KEPT : NOW;
    if (!back) bar.lane = NOW;
    step(['none', 'check'], back ? `${a} does not know ${w(NOW, i)}, but ${i} knows ${c}. ${w(KEPT, 'That is right')} for a celebrity.` : `${w(NOW, i)} does not know ${w(NOW, c)}, so ${c} is no celebrity. The others are ruled out, so there is none.`, { ...more, ids, tags });
    if (!back) { tape.close(bar); return finish(-1, ['none']); }
  }
  tape.close(bar);
  return finish(c, ['ret']);
}
