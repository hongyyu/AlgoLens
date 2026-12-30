/* Course Schedule, with no drawing in this file. trace(kind, { n, links }) runs the real algorithm on n courses and pairs [a, b] that say that b has to
   be taken before a, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { queue: {}, deep: {}, seen: {}, union: {} };

const AFTER = `        // What becomes possible with every course
        List<List<Integer>> after = new ArrayList<>();§after
        for (int i = 0; i < numCourses; i++) after.add(new ArrayList<>());
`;
const queueJava = `import java.util.*;

class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {§root
${AFTER}        int[] needs = new int[numCourses];§needs
        for (int[] pair : prerequisites) {§pairs
            after.get(pair[1]).add(pair[0]);§arrow
            needs[pair[0]]++;§count
        }
        Queue<Integer> queue = new ArrayDeque<>();§queue
        for (int i = 0; i < numCourses; i++) {§start
            if (needs[i] == 0) queue.add(i);§free
        }
        int taken = 0;§taken
        while (!queue.isEmpty()) {§loop
            int course = queue.remove();§take
            taken++;§done
            for (int next : after.get(course)) {§each
                // At 0, nothing is missing for it any more
                if (--needs[next] == 0) queue.add(next);§add
            }
        }
        return taken == numCourses;§ret
    }
}`;
const deepJava = kind => `import java.util.*;

class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {§root
${AFTER}        for (int[] pair : prerequisites) after.get(pair[1]).add(pair[0]);§arrow
${kind === 'seen' ? '        boolean[] seen = new boolean[numCourses];§state' : `        // 1 for the courses on the way to the one that is looked at, and 2 for those that are done
        int[] state = new int[numCourses];§state`}
        for (int i = 0; i < numCourses; i++) {§start
            ${kind === 'seen' ? 'if (!seen[i] && circle(i, after, seen)) return false;§bad' : 'if (state[i] == 0 && circle(i, after, state)) return false;§bad'}
        }
        return true;§ret
    }

    // Says if the arrows lead round in a circle
    private boolean circle(int course, List<List<Integer>> after, ${kind === 'seen' ? 'boolean[] seen' : 'int[] state'}) {§visit
${kind === 'seen' ? `        // Mistake: two ways can lead to the same course, and that is no circle
        if (seen[course]) return true;§back
        seen[course] = true;§on` : `        if (state[course] == 1) return true;§back
        if (state[course] == 2) return false;§known
        state[course] = 1;§on`}
        for (int next : after.get(course)) {§each
            if (circle(next, after, ${kind === 'seen' ? 'seen' : 'state'})) return true;§next
        }
${kind === 'seen' ? '' : '        state[course] = 2;§off\n'}        return false;§fine
    }
}`;
const unionJava = `class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {§root
        int[] parent = new int[numCourses];§parent
        for (int i = 0; i < numCourses; i++) parent[i] = i;§own
        for (int[] pair : prerequisites) {§pairs
            int a = find(parent, pair[0]), b = find(parent, pair[1]);§find
            // Mistake: this does not look which way the arrows go, and not every ring of them is a circle
            if (a == b) return false;§same
            parent[a] = b;§join
        }
        return true;§ret
    }

    private int find(int[] parent, int course) {
        while (parent[course] != course) course = parent[course];§up
        return course;
    }
}`;
const listing = kind => javaLines(kind === 'queue' ? queueJava : kind === 'union' ? unionJava : deepJava(kind));

// the courses that can be taken one after the other
function possible(n, links) {
  const taken = [];
  for (let more = true; more;) { more = false; for (let i = 0; i < n; i++) if (!taken.includes(i) && links.every(([a, b]) => a !== i || taken.includes(b))) { taken.push(i); more = true; } }
  return taken;
}

function trace(kind, { n, links }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), byQueue = kind === 'queue', union = kind === 'union', only = kind === 'seen', want = possible(n, links).length === n;
  const names = Array.from({ length: n }, (_, i) => i), arrows = links.map(([a, b]) => [b, a]), graph = makeGraph(tape, 0, names, arrows, { directed: true, wide: n }), { ids } = graph, after = besideOf(n, arrows, true), values = names.map(i => union ? i : arrows.filter(([, b]) => b === i).length);
  const row = byQueue || union ? makeRow(tape, 1, graph, names, values) : null, queue = byQueue ? makeQueue(tape, 2) : null, trail = arrows.map(() => IN);
  const board = { sheets: [{ name: 'courses', ...graph.room }, ...row ? [{ name: union ? 'parent' : 'needs', ...row.sheet }] : [], ...queue ? [{ name: 'queue', cols: 2, start: 1 }] : []] };
  const met = new Set, followed = new Set;
  const step = (lines, say, more) => snap(lines, say, { seen: met.size, followed: followed.size, edges: graph.lines((a, b, i) => trail[i]), ...more }), arrowAt = (a, b) => arrows.findIndex(([x, y]) => x === a && y === b), listed = (all, lane = KEPT) => all.map(i => w(lane, i)).join(all.length > 2 ? ', ' : ' and ');
  function finish(answer, lines, say, circle = []) {
    for (const key of Object.keys(vars)) delete vars[key];
    const right = answer === want, lane = right ? KEPT : BAD;
    vars[lines[0]] = String(answer);
    if (want) { graph.paint(lane); trail.fill(IN); } else { graph.paint(DONE); trail.fill(DONE); circle.forEach((i, k) => { at[ids[i]].lane = NOW; trail[arrowAt(i, circle[(k + 1) % circle.length])] = NOW; }); }
    step(lines, right ? say : `Wrong answer: ${w(BAD, answer)}. ${want ? 'The arrows never lead round in a circle, so all courses can be taken.' : 'These arrows lead round in a circle.'}`, { bad: !right });
    tape.close(whole);
    if (queue) board.sheets[2].cols = Math.max(2, queue.most);
    return { kind, n, links, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right };
  }

  step(['root'], 'An arrow goes from a course to one that needs it. Do the arrows lead round in a circle?');

  if (union) {
    const parent = names.map(i => i), find = i => { const path = [i]; while (parent[path.at(-1)] !== path.at(-1)) path.push(parent[path.at(-1)]); return path; };
    for (const [k, [a, b]] of links.entries()) {
      const bar = tape.open(KEPT, 1), [pa, pb] = [find(a), find(b)], [ra, rb] = [pa.at(-1), pb.at(-1)], same = ra === rb, odd = same && want;
      graph.paint(IN); row.paint(IN);
      trail.forEach((_, i) => { trail[i] = i < k ? KEPT : IN; });
      trail[k] = odd ? BAD : NOW;
      [a, b].forEach(i => { at[ids[i]].lane = odd ? BAD : NOW; });
      [...pa, ...pb].forEach(i => { at[row.ids[i]].lane = KEPT; });
      if (!same) { parent[ra] = rb; row.set(ra, rb); at[row.ids[ra]].lane = NOW; }
      met.add(a).add(b); followed.add(k);
      if (odd) bar.lane = BAD;
      vars.pairs = `pair = [${a}, ${b}]`; vars.find = `a = ${ra}, b = ${rb}`; vars.parent = `[${parent.join(', ')}]`;
      step([same ? 'same' : 'join', 'find', ...pa.length + pb.length > 2 ? ['up'] : [], 'pairs'], same ? odd ? `${w(BAD, a)} and ${w(BAD, b)} hang together already, which counts as a circle here. But the arrows ${w(BAD, 'do not lead back')}.` : `${w(NOW, a)} and ${w(NOW, b)} hang together already, so this version says that there is a circle.` : `${w(NOW, a)} belongs to ${ra}, and ${w(NOW, b)} to ${rb}. Now ${w(KEPT, rb)} is the parent of ${ra}, so they hang together.`, { on: 1, ids: [ids[a], ids[b], ...row.ids], bad: odd });
      tape.close(bar);
      if (same) return finish(false, ['same'], 'Right by luck: this ring of arrows is a circle, or there is another one.', []);
    }
    return finish(true, ['ret'], 'Right by luck: there was no ring of arrows at all.');
  }

  if (!byQueue) {
    const state = names.map(() => 0), path = [], show = () => { vars.state = only ? `[${names.filter(i => state[i]).join(', ')}]` : `[${state.join(', ')}]`; }, paint = now => { names.forEach(i => { at[ids[i]].lane = i === now ? NOW : path.includes(i) ? KEPT : state[i] ? DONE : IN; }); trail.forEach((_, k) => { const [a, b] = arrows[k], p = path.indexOf(a); trail[k] = p >= 0 && path[p + 1] === b ? KEPT : IN; }); };
    let bar = null, circle = null, k = 0;
    const visit = (course, from) => {
      const again = state[course] && (only || state[course] === 1), odd = again && want;
      if (again) {
        bar.lane = odd ? BAD : bar.lane;
        paint(from);
        followed.add(arrowAt(from, course));
        trail[arrowAt(from, course)] = odd ? BAD : NOW;
        at[ids[course]].lane = odd ? BAD : NOW;
        vars.visit = `course = ${course}`;
        circle = path.includes(course) ? path.slice(path.indexOf(course)) : [];
        step(['back', 'visit', 'next', 'each'], odd ? `${w(BAD, course)} was seen before, and this version calls that a circle. But only ${w(BAD, 'a second way leads there')}.` : path.includes(course) ? `An arrow leads from ${w(NOW, from)} back to ${w(NOW, course)}, which is on the way here. That is a circle.` : `${w(NOW, course)} was seen before, so this version says that there is a circle.`, { depth: 2, ids: [ids[course], ids[from]], bad: odd });
        return true;
      }
      if (state[course]) {
        paint(from);
        followed.add(arrowAt(from, course));
        trail[arrowAt(from, course)] = NOW;
        vars.visit = `course = ${course}`;
        step(['known', 'visit', 'next', 'each'], `${course} is done already, and no circle was found from there.`, { depth: 2, ids: [ids[course], ids[from]] });
        return false;
      }
      if (from === null) { if (bar) tape.close(bar); bar = tape.open(KEPT, 1); k = 0; }
      state[course] = 1;
      path.push(course);
      met.add(course);
      if (from !== null) followed.add(arrowAt(from, course));
      paint(course);
      vars.visit = `course = ${course}`;
      show();
      step(['on', 'visit', ...from === null ? ['bad', 'start'] : ['next', 'each']], from === null ? `The search starts at ${w(NOW, course)} and follows its arrows.` : `An arrow leads from ${w(KEPT, from)} to ${w(NOW, course)}, so the search goes on there.`, { depth: k++ ? 2 : 1, ids: [ids[course], ...from === null ? [] : [ids[from]]] });
      for (const next of after[course]) if (visit(next, course)) return true;
      path.pop();
      state[course] = 2;
      paint(path.at(-1) ?? null);
      at[ids[course]].lane = DONE;
      vars.visit = `course = ${course}`;
      show();
      step([...only ? ['fine'] : ['off', 'fine'], 'visit'], `No circle leads through ${course}${path.length ? `, so the search goes back to ${w(NOW, path.at(-1))}` : ''}.`, { depth: 2, ids: [ids[course], ...path.length ? [ids[path.at(-1)]] : []] });
      return false;
    };
    for (let i = 0; i < n; i++) if (!state[i]) { vars.start = `i = ${i}`; if (visit(i, null)) { tape.close(bar); return finish(false, ['bad'], `${only ? 'Right by luck: there is' : 'Done. There is'} a circle, so some courses can never be taken.`, circle); } }
    if (bar) tape.close(bar);
    return finish(true, ['ret'], only ? 'Right by luck: no course can be reached in two ways.' : `Done. The arrows never lead round in a circle, so all courses can be taken.`);
  }

  const needs = [...values], free = names.filter(i => !needs[i]), show = () => { vars.needs = `[${needs.join(', ')}]`; vars.queue = `[${queue.items.map(({ item }) => item).join(', ')}]`; vars.taken = `taken = ${met.size}`; }, add = i => { at[ids[i]].lane = at[row.ids[i]].lane = KEPT; return queue.push(ids[i], i, { lane: KEPT }); };
  let bar = tape.open(KEPT, 1);
  free.forEach(add);
  show();
  step(['free', 'start', 'queue', 'needs'], free.length ? `${listed(free)} ${free.length === 1 ? 'needs' : 'need'} nothing, so ${free.length === 1 ? 'it joins' : 'they join'} the queue.` : 'Every course needs another one, so none of them joins the queue.', { ids: free.length ? [...free.flatMap(i => [ids[i], row.ids[i]]), ...queue.ids] : null });
  tape.close(bar);
  while (queue.size) {
    const course = queue.shift(), next = after[course], opened = [];
    bar = tape.open(KEPT, 1);
    met.add(course);
    trail.forEach((lane, i) => { if (lane === NOW) trail[i] = DONE; });
    row.paint(IN); queue.items.forEach(({ item }) => { at[row.ids[item]].lane = KEPT; });
    names.forEach(i => { if (at[ids[i]].lane === DONE) at[row.ids[i]].lane = DONE; });
    at[ids[course]].lane = at[row.ids[course]].lane = NOW;
    next.forEach(i => { needs[i]--; row.set(i, needs[i]); trail[arrowAt(course, i)] = NOW; followed.add(arrowAt(course, i)); if (!needs[i]) opened.push(i); });
    const joined = opened.map(add), waiting = next.filter(i => needs[i]);
    vars.take = `course = ${course}`;
    show();
    step([...opened.length ? ['add'] : [], ...next.length ? ['each'] : [], 'done', 'take', 'loop'], `${w(NOW, course)} is taken. ${!next.length ? 'No course was waiting for it.' : [...opened.length ? [`${listed(opened)} ${opened.length === 1 ? 'needs' : 'need'} nothing more and ${opened.length === 1 ? 'joins' : 'join'} the queue.`] : [], ...waiting.length ? [`${waiting.join(waiting.length > 2 ? ', ' : ' and ')} still ${waiting.length === 1 ? 'needs' : 'need'} ${waiting.length === 1 ? needs[waiting[0]] : 'more'}.`] : []].join(' ')}`, { on: 1, ids: [ids[course], row.ids[course], ...next.flatMap(i => [ids[i], row.ids[i]]), ...joined] });
    at[ids[course]].lane = at[row.ids[course]].lane = DONE;
    tape.close(bar);
  }
  const left = names.filter(i => needs[i]);
  if (!left.length) return finish(true, ['ret'], `Done. ${n === 1 ? 'The only course' : `All ${n} courses`} can be taken.`);
  // from a course that is left, the arrows backwards never end, so they lead into a circle
  const back = [left[0]]; for (;;) { const before = arrows.find(([a, b]) => b === back[0] && left.includes(a))[0], again = back.indexOf(before); if (again >= 0) { return finish(false, ['ret'], `Done. ${met.size ? `Only ${count(met.size, 'course')} can` : 'No course can ever'} be taken, because these arrows lead round in a circle.`, back.slice(0, again + 1)); } back.unshift(before); }
}
