/* Container With Most Water, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the heights of some lines and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { ends: {}, each: {}, higher: {}, wide: {} };

const endsJava = kind => `class Solution {
    public int maxArea(int[] height) {§root
        int left = 0, right = height.length - 1, most = 0;§start
        while (left < right) {§loop
${kind === 'wide' ? `            // Mistake: two lines that stand next to each other are 1 apart, and not 2
            int area = (right - left + 1) * Math.min(height[left], height[right]);§area` : `            // The water cannot be higher than the lower line
            int area = (right - left) * Math.min(height[left], height[right]);§area`}
            most = Math.max(most, area);§most
${kind === 'higher' ? `            // Mistake: the lower line stays, so the water can never get higher
            if (height[left] > height[right]) left++;§left` : `            // With a closer line, the lower one could only hold less
            if (height[left] < height[right]) left++;§left`}
            else right--;§right
        }
        return most;§ret
    }
}`;
const eachJava = `class Solution {
    public int maxArea(int[] height) {§root
        int most = 0;§start
        for (int left = 0; left < height.length; left++) {§first
            for (int right = left + 1; right < height.length; right++) {§loop
                // The water cannot be higher than the lower line
                int area = (right - left) * Math.min(height[left], height[right]);§area
                most = Math.max(most, area);§most
            }
        }
        return most;§ret
    }
}`;
const listing = kind => javaLines(kind === 'each' ? eachJava : endsJava(kind));

const holds = (list, i, j) => (j - i) * Math.min(list[i], list[j]);
// all pairs of lines that hold the most water
function largest(list) {
  const pairs = list.flatMap((_, i) => list.flatMap((_, j) => i < j ? [[i, j]] : [])), most = Math.max(...pairs.map(([i, j]) => holds(list, i, j)));
  return { most, pairs: pairs.filter(([i, j]) => holds(list, i, j) === most) };
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), wide = kind === 'wide', higher = kind === 'higher', want = largest(list), more = wide ? 1 : 0;
  const high = Math.max(1, ...list), tall = v => .45 + 1.25 * v / high, line = list.map((v, col) => tape.add(v, { col }, tall(v)));
  // the water between two lines is a block as high as the lower one, from the middle of one to the middle of the other. In front of it stands the most so far
  const block = sheet => tape.add('', { sheet, gone: true, ...span(.5, 1) }, .5, barShape(1)), water = block(1), top = block(2);
  const fill = (id, i, j, lane, more = 0) => Object.assign(at[id], { gone: false, text: (j - i + more) * Math.min(list[i], list[j]), h: tall(Math.min(list[i], list[j])), lane, ...span(i + .5 - more / 2, j - i + more) });
  const board = { sheets: [{ name: 'height', cols: n, index: true }, { name: 'area', cols: n, start: 1 }, { name: 'most', cols: n, start: 1 }] };
  let looks = 0, most = 0, best = null;               // best has the places of the two lines with the most water so far
  const step = (lines, say, more) => snap(lines, say, { looks, most, ...more });
  // what comes out in the end, without recording anything
  const ending = (() => { if (!wide && !higher) return want.most; let l = 0, r = n - 1, top = 0; while (l < r) { top = Math.max(top, (r - l + more) * Math.min(list[l], list[r])); if (higher ? list[l] > list[r] : list[l] < list[r]) l++; else r--; } return top; })(), astray = ending !== want.most;
  const sum = (i, j) => `${j - i + more} × ${Math.min(list[i], list[j])} = ${(j - i + more) * Math.min(list[i], list[j])}`;

  // the water between two lines: is it more than before?
  function look(i, j) {
    const area = (j - i + more) * Math.min(list[i], list[j]), better = area > most, bad = wide && astray && better;
    looks++;
    if (better) { most = area; best = [i, j]; fill(top, i, j, bad ? BAD : KEPT, more); } else if (best) at[top].lane = wide && astray ? BAD : KEPT;
    fill(water, i, j, bad ? BAD : better ? KEPT : NOW, more);
    vars.area = `area = ${area}`; vars[kind === 'each' ? 'most' : 'start'] = kind === 'each' ? `most = ${most}` : `left = ${i}, right = ${j}, most = ${most}`;
    return { better, bad, ids: [line[i], line[j], water, top] };
  }
  function finish() {
    const right = most === want.most, [i, j] = right && best || want.pairs[0];
    for (const key of Object.keys(vars)) delete vars[key];
    vars.ret = `${most}`;
    line.forEach((id, k) => { at[id].lane = k === i || k === j ? KEPT : DONE; });
    if (right) at[water].gone = true; else if (best) fill(water, ...best, BAD, more);
    fill(top, i, j, KEPT);
    const why = `${w(KEPT, list[i])} and ${w(KEPT, list[j])} hold ${j - i} × ${Math.min(list[i], list[j])} = ${want.most}`;
    step(['ret'], right ? wide ? 'Right by luck: no two of these lines hold any water.' : higher ? `Right by luck: ${why}, and they came up in time.` : `Done. ${why}, and no two hold more.` : `Wrong answer: ${w(BAD, most)}. ${why}${higher ? ', which is more' : ''}.`, { bad: !right, on: 2, ids: [line[i], line[j], top, ...right ? [] : [water]] });
    tape.close(whole);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: most, right, looks };
  }

  step(['root'], 'Each number is a line, as high as it says. Which two hold the most water between them?');

  if (kind === 'each') {
    for (let i = 0; i < n - 1; i++) {
      const bar = tape.open(IN, 1);
      vars.first = `left = ${i}`;
      for (let j = i + 1; j < n; j++) {
        line.forEach((id, k) => { at[id].lane = k === i || k === j ? NOW : IN; });
        vars.loop = `right = ${j}`;
        const { better, ids } = look(i, j);
        if (better) bar.lane = KEPT;
        step([better ? 'most' : 'area', 'area', 'loop', ...j === i + 1 ? ['first'] : []].filter((key, k, all) => all.indexOf(key) === k), `${w(NOW, list[i])} and ${w(NOW, list[j])} hold ${sum(i, j)}${better ? `, ${w(KEPT, 'the most so far')}` : ', which is not more'}.`, { depth: j === i + 1 ? 1 : 2, ids, tags: [['left', i], ['right', j]].map(([name, k]) => ({ name, cell: [0, k], side: 'up', lane: NOW, tier: name === 'left' ? 1 : 0 })) });
      }
      tape.close(bar);
    }
    return finish();
  }

  const pair = makePair(tape, 0, line, CLOSING);
  let told = false;
  while (pair.left < pair.right) {
    const { left: i, right: j } = pair, lower = list[i] < list[j], leftGoes = higher ? list[i] > list[j] : lower, bar = tape.open(leftGoes ? KEPT : NOW, 1);
    pair.paint();
    const { better, bad, ids } = look(i, j), next = leftGoes ? [i + 1, j] : [i, j - 1], goes = leftGoes ? 'left' : 'right';
    // from here on, the best two cannot come up any more
    const lose = higher && astray && !told && !want.pairs.some(([l, r]) => l >= next[0] && r <= next[1]);
    if (bad || lose) bar.lane = BAD;
    if (lose) at[line[leftGoes ? i : j]].lane = BAD;
    told ||= lose;
    const [a, b] = [i, j].map(k => w(lose && k === (leftGoes ? i : j) ? BAD : NOW, list[k])), gain = better ? `, ${w(KEPT, 'the most so far')}` : '', move = list[i] === list[j] ? `Both are equally high, so right goes on.` : higher ? `Here the higher one moves, so ${goes} goes on.` : `The ${goes} one is lower, so ${goes} goes on.`;
    step([goes, ...better ? ['most'] : [], 'area', 'loop'], wide ? `${a} and ${b} are ${j - i} apart, but this version ${bad ? w(BAD, `counts ${j - i + 1}`) : `counts ${j - i + 1}`}: ${sum(i, j)}${bad ? ', the most so far' : ''}.`
      : lose ? `${a} and ${b} hold ${sum(i, j)}. This version moves ${w(BAD, list[leftGoes ? i : j])}, but the best two ${w(BAD, 'need it')}.` : `${a} and ${b} hold ${sum(i, j)}${gain}. ${move}`, { bad: bad || lose, ids, ...pair.look() });
    tape.close(bar);
    [pair.left, pair.right] = next;
  }
  return finish();
}
