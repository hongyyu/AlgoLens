/* The page around the scene: code panel, timeline, playback and the 3D view. Every visualizer uses it, with scene.js.
   A page's engine.js gives it listing(kind) and runs with { kind, steps, calls }, and its app.js gives it:
     state, KEEP      kind, speed and whatever else makes a run, and the name they are remembered under
     makeRun()        runs the algorithm on the current input
     fillIn()         shows the run in the page's tabs and input
     readout(step)    the heading of the code panel, and the numbers beside the playback keys
     words()          the names in the code that have a colour
     midway(run)      the step that shows the idea, for the picture that tests/covers.js takes; the page itself opens on the first one
     unpack(saved)    checks what was remembered and puts it in state
   Its last line calls start(). */
let run = null, step = 0, playing = false, wait = 0, scene = null, lines = new Map, notes = new Map, lineHtml = new Map;

const rng = seed => () => {                       // same seed, same numbers
  seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const tint = (t, words) => esc(t).replace(/(\/\/.*)|\b(import|class|private|public|final|return|new|if|else|while|for|int|null|void|boolean|double|break|true|false|this)\b|\b([A-Za-z]\w*)\b/g,
  (m, note, key, id) => note ? `<em${/Mistake/.test(m) ? ' class="equal"' : ''}>${m}</em>` : key ? `<s>${m}</s>` : Object.hasOwn(words, id) ? `<span class="${words[id]}">${m}</span>` : m);

function drawCode() {
  const named = words();
  lineHtml = new Map;
  $('lines').innerHTML = listing(state.kind).map(({ text, key }) => {
    const body = text.trimStart(), pad = text.length - body.length, html = tint(body, named) || ' ';
    if (key) lineHtml.set(key, html);
    return `<li${key ? ` data-k="${key}"` : ''} style="--in:${pad / 2}"><code><span style="font-size:0">${' '.repeat(pad)}</span>${html}</code></li>`;
  }).join('');
  lines = new Map([...$('lines').querySelectorAll('[data-k]')].map(li => [li.dataset.k, li]));
  notes = new Map;
  $('lines').scrollTop = 0;
}

/* On pages whose engine.js has COSTS, a card under the code says how much time and space this version takes, and why. worst is what an input can cost at
   most, and there is an average if most of them cost less. A class has these for each of its methods instead, in calls: { push: { worst: 'n' }, 'pop, top':
   { worst: '1' } }. Once the card is folded, it is folded on every page. */
function drawCosts() {
  if (typeof COSTS === 'undefined') return;
  const FOLDED = 'kiwiledge-costs-folded', { [state.kind]: { time, space }, note } = COSTS;
  const lines = ({ average, worst }, of = []) => average ? [[average, ...of, 'average'], [worst, ...of, 'worst']] : [[worst, ...of]];
  const big = ({ calls, ...cost }) => (calls ? Object.entries(calls).flatMap(([names, each]) => lines(each, [names])) : lines(cost)).map(([cost, ...of]) => `<b>O(${cost})</b> ${of.join(', ')}`).join('<br>');
  const unbroken = text => text.replace(/O\((?:[^()]|\([^()]*\))+\)|\b\w [+·] \w\b/g, cost => cost.replaceAll(' ', '&nbsp;'));      // O(n log n) stays on one line, and so do m + n and m · n
  if (!$('costs')) {
    $('code').insertAdjacentHTML('afterend', '<section id="costs" aria-label="Time and space complexity"><details open></details></section>');
    const card = $('costs').firstElementChild;
    try { card.open = !localStorage.getItem(FOLDED); } catch { /* storage can be off */ }
    card.addEventListener('click', e => {               // before it folds or opens, because the browser tells of that too late for people who go on at once
      if (e.target.closest('summary')) try { card.open ? localStorage.setItem(FOLDED, 'yes') : localStorage.removeItem(FOLDED); } catch { /* it still folds */ }
    });
  }
  $('costs').firstElementChild.innerHTML = `<summary${time.calls || time.worst.length > 16 ? ' class="wide"' : ''}><span>Time complexity<br>${big(time)}</span><span>Space complexity<br>${big(space)}</span></summary>
    <p><b>Time.</b> ${unbroken(time.why)}</p><p><b>Space.</b> ${unbroken(space.why)}</p><p>${unbroken(note)}</p>`;
}

function drawFlame() {
  const N = run.steps.length, rows = Math.max(...run.calls.map(c => c.depth)) + 1, pct = x => (x / N * 100).toFixed(3) + '%', tall = 100 / Math.max(rows, 4);
  $('bars').innerHTML = run.calls.map(c => `<i class="${LANE[c.lane]}" style="left:${pct(c.start)};width:${pct(c.end - c.start)};top:${c.depth * tall}%;height:${tall}%"></i>`).join('');
  $('scrub').max = N - 1;
}

function build({ code = false, quick = false } = {}) {
  run = makeRun();
  if (code) { drawCode(); drawCosts(); }
  drawFlame();
  fillIn();
  scene?.setTrace(run, quick);
  go(0, quick ? 0 : .45);
  save();
}

// scrolls the code to the line that runs, unless that is well in view
function showLine() {
  const box = $('lines'), y = lines.get(run.steps[step].lines[0]).offsetTop, tall = box.clientHeight;
  if (y < box.scrollTop + tall * .15 || y > box.scrollTop + tall * .75) box.scrollTo({ top: y - tall * .4, behavior: calm.matches || playing && state.speed > 2 ? 'auto' : 'smooth' });
}

function go(i, dur = .45 / Math.max(1, state.speed * .8)) {
  const N = run.steps.length;
  step = clamp(Math.round(i), 0, N - 1);
  const s = run.steps[step], end = step === N - 1;
  $('say').firstElementChild.innerHTML = s.say;
  lines.forEach((li, k) => { li.className = k === s.lines[0] ? 'now' : s.lines.includes(k) ? 'near' : ''; });
  notes.forEach((u, k) => { if (!s.vars[k]) { u.remove(); notes.delete(k); } });
  for (const [k, text] of Object.entries(s.vars)) {
    let u = notes.get(k);
    if (!u) { u = document.createElement('u'); lines.get(k).firstElementChild.append(u); notes.set(k, u); }
    u.textContent = text;
  }
  showLine();
  $('lineNow').innerHTML = lineHtml.get(s.lines[0]);
  readout(s);
  $('needle').style.left = (step + .5) / N * 100 + '%';
  $('ahead').style.left = (step + 1) / N * 100 + '%';
  $('scrub').value = step;
  $('scrub').setAttribute('aria-valuetext', `Step ${step + 1} of ${N}`);
  $('toStart').disabled = $('prev').disabled = step === 0;
  $('next').disabled = $('over').disabled = end;
  if (end && playing) setPlaying(false);
  setPlayLabel();
  scene?.show(step, dur);
  wake();
}

const ICON = { play: 'M7 4.5v15L20 12z', pause: 'M6.5 5h4v14h-4zM13.5 5h4v14h-4z', again: 'M12 5V1.5L6.5 6.5 12 11V7.5a5.5 5.5 0 1 1-5.4 6.6H4A8 8 0 1 0 12 5z' };
function setPlayLabel() {
  const what = playing ? 'pause' : run && step === run.steps.length - 1 ? 'again' : 'play';
  $('play').firstElementChild.firstElementChild.setAttribute('d', ICON[what]);
  $('play').setAttribute('aria-label', { play: 'Play', pause: 'Pause', again: 'Play again' }[what]);
}
function setPlaying(on) {
  playing = on;
  $('say').setAttribute('aria-live', on ? 'off' : 'polite');
  if (on) { wait = .15; if (step === run.steps.length - 1) go(0); }
  setPlayLabel();
  wake();
}
const nudge = i => { setPlaying(false); go(i); setPlayLabel(); };
const over = () => { let j = step + 1; const d = run.steps[step].depth; while (j < run.steps.length - 1 && run.steps[j].depth > d) j++; nudge(j); };

let raf = 0, last = 0, late = 0;
function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
function frame(now) {
  raf = 0;
  const gap = (now - last) / 1000, dt = clamp(gap, 0, .05);
  last = now;
  if (playing && (wait -= dt) <= 0) { wait += .95 / state.speed; go(step + 1); }
  const busy = scene?.update(dt);
  if ((playing || busy) && !raf) raf = requestAnimationFrame(frame);
  // under 25 frames a second for a while: this graphics chip gets simpler blocks, then fewer pixels
  late = gap > .04 && gap < 1 ? late + 1 : Math.max(0, late - 1);
  if (late > 20 && detail && scene && built === mounts) { detail--; mount(); }
}

/* ---- playback ---- */
$('play').addEventListener('click', () => setPlaying(!playing));
$('toStart').addEventListener('click', () => nudge(0));
$('prev').addEventListener('click', () => nudge(step - 1));
$('next').addEventListener('click', () => nudge(step + 1));
$('over').addEventListener('click', over);
$('speed').addEventListener('change', () => { state.speed = +$('speed').value; wait = Math.min(wait, .95 / state.speed); save(); });
$('scrub').addEventListener('input', () => nudge(+$('scrub').value));
const flame = $('flame'), scrubTo = e => { const r = flame.getBoundingClientRect(); setPlaying(false); go(Math.floor((e.clientX - r.left) / r.width * run.steps.length), .14); setPlayLabel(); };
flame.addEventListener('pointerdown', e => { flame.setPointerCapture(e.pointerId); scrubTo(e); });
flame.addEventListener('pointermove', e => { if (flame.hasPointerCapture(e.pointerId)) scrubTo(e); });
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input,select')) return;
  const k = { ArrowLeft: () => nudge(step - 1), ArrowRight: () => nudge(step + 1), ArrowDown: over, Home: () => nudge(0), End: () => nudge(run.steps.length - 1), ' ': () => setPlaying(!playing) }[e.key];
  if (!k || e.key === ' ' && e.target.closest('button,summary')) return;
  e.preventDefault();
  k();
});
document.addEventListener('click', e => { if (e.detail) e.target.closest('button,summary')?.blur(); });
$('copy').addEventListener('click', async () => {
  const text = listing(state.kind).map(l => l.text).join('\n');
  let ok = true;
  try { await navigator.clipboard.writeText(text); } catch { ok = false; }
  $('copy').textContent = ok ? 'Copied' : 'Copy blocked';
  setTimeout(() => { $('copy').textContent = 'Copy code'; }, 1600);
});

/* ---- remember the last input and settings in this browser ---- */
function save() { try { localStorage.setItem(KEEP, JSON.stringify(state)); } catch { /* storage can be off */ } }
function boot() {
  try { unpack(JSON.parse(localStorage.getItem(KEEP))); } catch { /* nothing saved */ }
  $('speed').value = state.speed;
  build({ code: true });
}

/* ---- the 3D view joins when three.js arrives; the code and steps work without it ---- */
const three = $('three'), flat = why => { $('no3d').textContent = why; $('no3d').hidden = false; };
const missing = () => flat('three.js did not load, so there is no 3D view. The code and steps still work.');
const palette = () => theme.dark ? NIGHT : DAY;
let detail = matchMedia('(pointer: coarse)').matches ? 1 : 2, mounts = 0, built = 0;

// on wide screens the playback pane floats over the scene, so the camera frames what is above it
function shelve(s = scene) {
  const under = $('stage').getBoundingClientRect().bottom - $('dock').getBoundingClientRect().top;
  s?.shelf(under > 8 ? under : 0);
}

// makes the scene, at the start and again when its drawing is lost or has to get simpler; an older one stays up until the new one can draw
async function mount() {
  if (!window.THREE) return;
  const turn = ++mounts, names = document.createElement('div'), drawn = run;
  let next;
  names.style.visibility = 'hidden';                  // names are measured as they are made, so they need a layout
  $('tags').append(names);
  try { next = makeScene($('stage'), names, wake, palette(), detail); }
  catch {
    names.remove();
    built = turn;
    return scene || flat('This browser has WebGL turned off, so there is no 3D view. The code and steps still work.');
  }
  detail = next.detail;
  shelve(next);
  next.setTrace(run, true);
  next.show(step, 0);
  await next.ready();
  if (turn !== mounts) return next.dispose();         // a newer one is on its way
  if (drawn !== run) next.setTrace(run, true);        // the list changed meanwhile
  next.dress(palette());                              // and so may have the theme
  next.show(step, 0);
  const old = scene, seen = old?.camera();
  if (seen?.manual || seen?.turned || seen?.top) next.setCamera(seen);
  next.listen(on => { $('resetView').hidden = !on; }, on => { $('topView').textContent = on ? 'From the side' : 'From above'; $('topView').setAttribute('aria-pressed', on); }, mount);
  scene = next;
  built = turn;
  late = 0;
  shelve();
  scene.update(0);
  old?.dispose();
  names.style.visibility = '';
  $('no3d').hidden = true;
  $('views').hidden = false;
  wake();
}
$('resetView').addEventListener('click', () => scene.reset());
$('topView').addEventListener('click', () => scene.flip());
addEventListener('themechange', () => { scene?.dress(palette()); wake(); });
function start() {
  boot();
  setTimeout(() => { if (!scene && $('no3d').hidden) flat('Loading the 3D view…'); }, 1000);
  new ResizeObserver(() => shelve()).observe($('dock'));
  // the line that runs stays in view when the code gets less room, because the card below it opens or its font arrives
  let room = $('lines').clientHeight;
  new ResizeObserver(() => {
    const box = $('lines'), seen = lines.get(run.steps[step].lines[0]).offsetTop < box.scrollTop + room;      // if not, someone has scrolled away from it
    room = box.clientHeight;
    if (seen) showLine();
  }).observe($('lines'));
  three.addEventListener('error', missing);
  if (window.THREE) mount(); else three.addEventListener('load', mount);
  addEventListener('load', () => { if (!window.THREE) missing(); });
}
