/* K Closest Points to Origin, with no drawing in this file. trace(kind, { list, k }) runs the real algorithm on a list of points and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { heap: {}, sort: {}, near: {}, grid: {} };

const distJava = grid => grid ? `
    private int dist(int[] p) {
        // Mistake: this is how far it is along the grid, not in a straight line
        return Math.abs(p[0]) + Math.abs(p[1]);§dist
    }
}` : `
    // Without the square root, the order is the same
    private int dist(int[] p) {
        return p[0] * p[0] + p[1] * p[1];§dist
    }
}`;
const heapJava = kind => `import java.util.*;

class Solution {
    public int[][] kClosest(int[][] points, int k) {§root
${kind === 'near' ? `        // Mistake: the closest point is on top, so it is the one that leaves
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(dist(a), dist(b)));§heap` : `        // The farthest point is on top, so it is the one that leaves
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(dist(b), dist(a)));§heap`}
        for (int[] point : points) {§loop
            heap.offer(point);§offer
            if (heap.size() > k) heap.poll();§poll
        }
        return heap.toArray(new int[k][]);§ret
    }
${distJava(kind === 'grid')}`;
const sortJava = `import java.util.*;

class Solution {
    public int[][] kClosest(int[][] points, int k) {§root
        Arrays.sort(points, (a, b) -> Integer.compare(dist(a), dist(b)));§sort
        return Arrays.copyOf(points, k);§ret
    }
${distJava(false)}`;
const listing = kind => javaLines(kind === 'sort' ? sortJava : heapJava(kind));

const far = ([x, y]) => x * x + y * y, named = ([x, y]) => `[${x}, ${y}]`;
// the distances of the k closest points
const closest = (list, k) => list.map(far).sort((a, b) => a - b).slice(0, k);

function trace(kind, { list, k }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, sorted = kind === 'sort', near = kind === 'near', grid = kind === 'grid', want = closest(list, k), all = tape.open(IN, 0);
  const dist = grid ? ([x, y]) => Math.abs(x) + Math.abs(y) : far, sum = ([x, y]) => grid ? `${Math.abs(x)} + ${Math.abs(y)} = ${dist([x, y])}` : `${x * x} + ${y * y} = ${far([x, y])}`;
  // the plane reaches as far as the points do, with the numbers of its axes along two sides
  const R = Math.max(3, ...list.flat().map(Math.abs)), axis = Array.from({ length: R * 2 + 1 }, (_, i) => i - R), wide = R * 2 + 2;
  const dots = list.map(([x, y]) => tape.add('', { sheet: 0, col: x + R + 1, row: R - y })), points = list.map((p, i) => ({ p, i, d: dist(p) }));
  const heap = sorted ? null : makeHeap(tape, 1, (a, b) => near ? a.d < b.d : a.d > b.d, { most: Math.min(n, k + 1), cols: wide });
  const board = { close: 24, sheets: [{ name: 'points', cols: wide, rows: R * 2 + 1, pitch: 1, print: [...axis.map(x => [x + R + 1, x]), ...axis.map(y => [0, y, R - y]), ...axis.flatMap(v => v ? [[v + R + 1, '·', R], [R + 1, '·', R - v]] : [[R + 1, '+', R]])] },
    sorted ? { name: 'sorted', cols: Math.max(n, wide), start: 1 } : { name: 'heap', ...heap.room, start: 1 }] };
  let seen = 0, size = 0;
  const step = (lines, say, more) => snap(lines, say, { seen, size, on: 1, edges: heap?.edges || [], tags: heap?.size ? [{ name: 'top', id: heap.top.ids[0], side: 'up', lane: KEPT }] : [], ...more });
  const finish = (lines, answer, say, more) => {
    const right = answer.map(({ d }, i) => far(answer[i].p)).sort((a, b) => a - b).join() === want.join();
    step(lines, say(right), { bad: !right, ...more });
    tape.close(all);
    return { kind, list, k, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: answer.map(({ p }) => p), right, most };
  };
  let most = 0;

  if (sorted) {
    step(['root'], `This version sorts all ${count(n, 'point')} by how far away they are, and takes the first${k > 1 ? ` ${k}` : ''}.`, { on: 0 });
    points.forEach(({ i, d }) => { at[dots[i]].text = d; at[dots[i]].lane = NOW; });
    seen = n;
    step(['dist', 'sort'], 'Every point gets x · x + y · y. That is the square of its distance.', { on: 0, ids: dots });
    const order = [...points].sort((a, b) => a.d - b.d), row = order.map(({ i, d }, col) => { const id = tape.copy(dots[i], d); Object.assign(at[id], { sheet: 1, row: 0, col, lane: NOW, text: undefined }); return id; });
    dots.forEach(id => { at[id].lane = IN; });
    size = most = n;
    step(['sort'], 'Sorted, the closest point comes first, and the farthest one last.', { ids: row });
    order.forEach(({ i }, col) => { at[row[col]].lane = at[dots[i]].lane = col < k ? KEPT : DONE; });
    return finish(['ret'], order.slice(0, k), () => `Done. The first ${k > 1 ? `${k} are` : 'one is'} the closest.`, { ids: row.slice(0, k) });
  }

  // whether a point that leaves would have to be in the answer
  const thrown = [], limit = want.at(-1), lost = d => d < limit || d === limit && points.filter(({ p }) => far(p) === limit).length - thrown.filter(v => v === limit).length < want.filter(v => v === limit).length;
  const paint = () => { heap.items.forEach(({ i, ids: [id] }) => { at[id].lane = at[dots[i]].lane = KEPT; }); };
  step(['heap', 'root'], near ? 'This version has the closest point on top of the heap.' : `The heap keeps the ${k > 1 ? `${k} closest points` : 'closest point'}. ${k > 1 ? 'The farthest of them is on top.' : 'Any other one leaves.'}`);
  for (const point of points) {
    const { p, i, d } = point, pass = tape.open(NOW, 1);
    at[dots[i]].text = d;
    const id = tape.copy(dots[i], d);
    Object.assign(at[id], { text: undefined, gone: false });
    heap.offer({ ...point, ids: [id] });
    paint();
    at[id].lane = at[dots[i]].lane = NOW;
    seen = i + 1; size = heap.size; most = Math.max(most, size);
    vars.loop = `point = ${named(p)}`; vars.heap = `${count(size, 'point')} in it`; vars.dist = `${dist(p)}`;
    step(['offer', 'dist', 'loop'], `${w(NOW, named(p))} gets ${sum(p)}, and goes into the heap${heap.top.i === i && size > 1 ? '. Now it is on top.' : '.'}`, { ids: heap.ids });
    delete vars.dist;
    if (size > k) {
      const out = heap.take(), old = far(out.p);
      thrown.push(old);
      const bad = lost(old);
      heap.sink();
      paint();
      at[out.ids[0]].gone = true;
      at[dots[out.i]].lane = bad ? BAD : DONE;
      size = heap.size;
      vars.heap = `${count(size, 'point')} in it`;
      step(['poll', 'loop'], `${count(k + 1, 'point')} are one too many, so the top leaves${bad ? `. But that is ${w(BAD, named(out.p))}, ${w(BAD, k > 1 ? `one of the ${k} closest` : 'the closest')}.` : `: ${named(out.p)}${near ? '. That is no loss.' : ', the farthest.'}`}`, { depth: 2, ids: heap.ids, bad });
    }
    tape.close(pass);
  }
  delete vars.loop;
  const answer = heap.items, extra = [...answer].sort((a, b) => far(b.p) - far(a.p))[0], missed = points.filter(({ i }) => !answer.some(item => item.i === i)).sort((a, b) => far(a.p) - far(b.p))[0];
  paint();
  return finish(['ret'], answer, right => {
    if (!right) answer.forEach(({ p, i, ids: [id] }) => { if (far(p) > limit) at[id].lane = at[dots[i]].lane = BAD; });
    return right ? near ? `Right by luck: ${k === n ? 'no point had to leave' : 'the points that left were far enough away'}.` : grid ? 'Right by luck: along the grid, the same points are the closest.' : `Done. The ${k > 1 ? `${k} points` : 'point'} in the heap ${k > 1 ? 'are' : 'is'} the closest.`
      : `Wrong answer: ${w(BAD, named(extra.p))} is in the heap, but ${w(BAD, named(missed.p))} is closer.`;
  }, { ids: heap.ids });
}
