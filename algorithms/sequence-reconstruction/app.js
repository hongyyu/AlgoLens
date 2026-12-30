/* What is special about the input and the tabs of Sequence Reconstruction. The rest is in ../shared/inputs.js. */
// nums in pieces that overlap by one number. Without one of them, two numbers are not fixed to each other
const pieces = (pick, nums, skip = -1) => { const all = []; for (let i = 0; i < nums.length - 1;) { const long = pick(1, 3), cut = i <= skip && skip < i + long ? [nums.slice(i, skip + 1), nums.slice(skip + 1, i + long + 1)] : [nums.slice(i, i + long + 1)]; all.push(...cut.filter(({ length }) => length > 1)); i += long; } return all; };
const orderOf = (pick, n) => mixed(pick, Array.from({ length: n }, (_, i) => i + 1)), some = (nums, list) => ({ nums, list: list.length ? list : nums.map(v => [v]) });
page({
  keep: 'sequence-reconstruction-visualizer',
  start: { kind: 'queue', nums: [4, 1, 5, 2, 3, 6], list: [[4, 1, 5, 2], [5, 2, 3], [2, 6]] },
  boxes: { nums: numbers({ most: 8, low: 1, high: 8 }), list: lists({ least: 1, most: 7, all: 32, low: 1, high: 8, sorted: false }) },
  settle(next, from) {
    const { nums } = next, list = next.list = next.list.filter(({ length }) => length), missing = nums.findIndex((_, i) => !nums.includes(i + 1));
    if (missing >= 0) return { box: 'nums', why: `This needs every number from 1 to ${nums.length} once. ${missing + 1} is missing.` };
    if (!list.length) return { box: 'list', why: 'Type at least one sequence, like [[1,2],[2,3]].' };
    for (const sequence of list) {
      const odd = sequence.find(v => !nums.includes(v)), turned = sequence.findIndex((v, i) => i && nums.indexOf(sequence[i - 1]) >= nums.indexOf(v));
      if (odd !== undefined) return { box: from, why: `${odd} is not in nums, so ${showList(sequence)} does not fit it.` };
      if (turned >= 0) return { box: from, why: `${showList(sequence)} does not fit nums, where ${sequence[turned - 1]} does not come before ${sequence[turned]}.` };
    }
  },
  fills: {
    random(pick, n) { const nums = orderOf(pick, n); return some(nums, [...pieces(pick, nums, pick(0, 2) && n > 1 ? pick(0, n - 2) : -1), nums.filter(() => pick(0, 1))].filter(({ length }) => length > 1)); },
    fixed(pick, n) { const nums = orderOf(pick, n); return some(nums, mixed(pick, pieces(pick, nums))); },
    open(pick, n) { const nums = orderOf(pick, n); return some(nums, mixed(pick, pieces(pick, nums, n > 1 ? pick(0, n - 2) : -1))); }
  },
  size: ({ nums }) => nums.length,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'queue' || kind === 'pairs' ? String(answer) : right ? 'Right by luck' : 'Wrong',
  readout: (s, { kind, nums, list }) => [`sequenceReconstruction(${showList(nums)}, ${showRows(list)})`, s.seen, kind === 'queue' || kind === 'any' ? nums.length : list.length, s.fixed, s.fixed === 1 ? 'place' : 'places'],
  words: { queue: 'less', needs: 'less', after: 'less', num: 'greater', place: 'greater', next: 'less', fixed: 'less', missing: 'less', sequence: 'greater', a: 'greater', b: 'greater' },
  midway({ steps }) {                                 // the mistake, or the middle of the search
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.fixed >= 3);
    return bad >= 0 ? bad : some >= 0 ? some : steps.length - 1;
  }
});
