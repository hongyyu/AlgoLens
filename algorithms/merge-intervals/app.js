/* The input and the tabs of Merge Intervals. The rest of the page is in ../shared/player.js. */

const KEEP = 'merge-intervals-visualizer', MANY = 12, TOP = 10000;
const state = { kind: 'sweep', list: [[9, 11], [1, 5], [16, 19], [2, 4], [5, 7], [10, 13]], fill: '', base: 1, speed: 1 };
const show = list => `[${list.map(([s, e]) => `[${s},${e}]`).join(',')}]`;
const words = () => ({ last: 'less', cur: 'greater' });
const makeRun = () => trace(state.kind, state.list);
const midway = t => {                                 // open where the idea shows: at the first thing a mistake gets wrong, or as an interval meets the second block
  const bad = t.steps.findIndex(s => s.bad), checks = t.steps.flatMap((s, i) => s.lines[0] === 'gap' ? i : []);
  if (bad >= 0) return bad;
  return checks.find(i => t.steps[i].merged.length > 1 && t.steps[i + 1].lines[0] === 'grow') ?? checks[Math.floor(checks.length / 2)] ?? 0;
};

function fillIn() {
  for (const k of Object.keys(KINDS)) {
    const b = $('k-' + k), t = k === state.kind ? run : trace(k, state.list, false), n = t.answer.length;
    b.setAttribute('aria-pressed', k === state.kind);
    b.querySelector('small').textContent = `${n} block${n === 1 ? '' : 's'}${k === 'sweep' ? '' : t.right ? ', right by luck' : ', wrong'}`;
  }
  $('list').value = $('list').defaultValue = show(state.list);        // the default too: Safari goes back to it when the page is reopened with Back
  $('size').value = $('sizeOut').value = state.list.length;
  fillSize();
  document.querySelectorAll('[data-fill]').forEach(b => b.setAttribute('aria-pressed', b.dataset.fill === state.fill));
  problem('');
}

function readout(s) {
  const n = s.merged ? s.merged.length : 0;
  $('callName').textContent = s.merged ? `merged = ${show(s.merged)}` : `merge(${show(run.list)})`;
  $('workNow').textContent = s.read; $('workAll').textContent = run.list.length;
  $('deepNow').textContent = n; $('deepAll').textContent = n === 1 ? 'block' : 'blocks';
}

/* ---- lists ---- */
function makeList(fill, n) {
  const r = rng(state.base * 7919), pick = (a, b) => a + Math.floor(r() * (b - a + 1)), list = [];
  let at = pick(0, 2), big = null;
  for (let i = 0; i < n; i++) {
    let s = pick(0, 20), e = s + pick(1, 5);
    if (fill === 'touching') { s = at + (r() < .3 ? pick(1, 2) : 0); e = at = s + pick(1, 3); }
    if (fill === 'apart') { s = at + pick(1, 2); e = at = s + pick(1, 3); }
    if (fill === 'nested') {                          // one long interval, then two that fit inside it
      if (i % 3 === 0) { big = [s = at, e = at + pick(6, 8)]; at = e + pick(1, 2); }
      else { s = pick(big[0] + 1, big[1] - 3); e = s + pick(1, big[1] - s - 1); }
    }
    list.splice(pick(0, list.length), 0, [s, e]);     // shuffled as it grows, so a longer list keeps the order of the shorter one
  }
  return list;
}
function problem(text) { $('listError').textContent = text; $('listError').hidden = !text; $('list').toggleAttribute('aria-invalid', !!text); }
function useTyped() {
  const text = $('list').value, bits = text.split(/[\s,\[\]{}()]+/).filter(Boolean), bad = bits.find(b => !/^\d+$/.test(b) || +b > TOP);
  if (bad !== undefined) return problem(`"${bad}" won't work. Use whole numbers from 0 to ${TOP}.`);
  const inner = text.match(/[\[{(][^\[\]{}()]*[\]})]/g) || [], uneven = inner.find(p => p.split(/[^\d]+/).filter(Boolean).length !== 2);
  if (uneven && inner.length > 1 || bits.length % 2) return problem('Every interval needs a start and an end, like [1,3].');
  const list = bits.flatMap((b, i) => i % 2 ? [] : [[+b, +bits[i + 1]]]), back = list.find(([s, e]) => s > e);
  if (!list.length || list.length > MANY) return problem(`Type 1 to ${MANY} intervals. This list has ${list.length}.`);
  if (back) return problem(`[${back}] ends before it starts. Put the smaller number first.`);
  if (show(list) === show(state.list)) return fillIn();
  setPlaying(false);
  Object.assign(state, { list, fill: '' });
  build();
}
$('listForm').addEventListener('submit', e => { e.preventDefault(); useTyped(); $('list').blur(); });
$('list').addEventListener('change', useTyped);
document.querySelectorAll('[data-fill]').forEach(b => b.addEventListener('click', () => {
  state.base = 1 + Math.floor(Math.random() * 1e6);
  state.fill = b.dataset.fill;
  state.list = makeList(state.fill, state.list.length);
  setPlaying(false);
  build();
}));
let sizing = 0;
function fillSize() { $('size').style.setProperty('--p', ($('size').value - 1) / (MANY - 1) * 100 + '%'); }   // the dark part of the slider
$('size').addEventListener('input', () => {
  $('sizeOut').value = $('size').value;
  fillSize();
  cancelAnimationFrame(sizing);
  sizing = requestAnimationFrame(() => { state.fill = state.fill || 'random'; state.list = makeList(state.fill, +$('size').value); setPlaying(false); build({ quick: true }); });
});
document.querySelectorAll('[data-kind]').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.kind === state.kind) return;
  state.kind = b.dataset.kind;
  const on = playing;
  build({ code: true, at: on ? 0 : 'midway' });
  b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  setPlaying(on);
}));

function unpack(d) {
  if (!d || typeof d !== 'object') return;
  if (Object.hasOwn(KINDS, d.kind)) state.kind = d.kind;
  const good = p => Array.isArray(p) && p.length === 2 && p.every(v => Number.isInteger(v) && v >= 0 && v <= TOP) && p[0] <= p[1];
  if (Array.isArray(d.list) && d.list.length && d.list.length <= MANY && d.list.every(good)) state.list = d.list;
  if (['', 'random', 'nested', 'touching', 'apart'].includes(d.fill)) state.fill = d.fill;
  if (Number.isInteger(d.base)) state.base = d.base;
  if ([.5, 1, 2, 4, 8].includes(d.speed)) state.speed = d.speed;
}

start();
