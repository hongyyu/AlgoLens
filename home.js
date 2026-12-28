/* The main page: a cube of frosted acrylic that mixes itself up and solves itself, over and over.
   solver.js finds the way back, and this file draws the cube with three.js in the light of algorithms/shared/look.js. */

const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)');
const ease = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;

// what colour each side is when it is solved, in the order solver.js numbers the layers: left, right, bottom, top, back, front
const SIDES = ['#8b5cf6', DAY.block[EQUAL], '#76c043', DAY.block[GREATER], '#19bfd3', DAY.block[LESS]];

function makeCube(stage, room, look) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), hex = c => new THREE.Color(c);
  const SIZE = .95, ROUND = .18, FLOOR = -2.5, FAR = 15, VIEW = 24;            // a piece, its rounded edges, how low the ground is, how far the camera is, and its angle
  const gl = new THREE.WebGLRenderer({ antialias: true }), canvas = gl.domElement, world = new THREE.Scene(), cam = new THREE.PerspectiveCamera(VIEW, 1, 1, 80), slow = noChip(gl);
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  gl.shadowMap.autoUpdate = false;                    // see draw()
  stage.prepend(canvas);
  cam.position.set(0, Math.sin(.5) * FAR, Math.cos(.5) * FAR);
  cam.lookAt(0, 0, 0);

  /* ---- light, as in scene.js. The lamp stands still, so its shadow map only has to be aimed once ---- */
  const REACH = 4.4, DEEP = 22, sky = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), sunDir = V(-.3, 1, -.1).normalize(), eye = sun.shadow.camera;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.position.copy(sunDir).multiplyScalar(DEEP / 2);
  Object.assign(eye, { left: -REACH, right: REACH, bottom: -REACH, top: REACH, near: .5, far: DEEP + .5 });
  world.add(sky, sun, sun.target);
  sun.updateMatrixWorld();
  sun.shadow.updateMatrices(sun);
  const across = V(0, 1, 0).cross(sunDir).normalize();
  const lamp = { uLR: { value: across }, uLU: { value: sunDir.clone().cross(across) }, uLL: { value: sunDir }, uPen: { value: new THREE.Vector4() } };

  /* ---- 26 pieces, drawn as one mesh. Each knows the colour of its six sides: 0 for the inside of the cube, or a layer's number and 1 ---- */
  const plus = [], minus = [], pieces = [];
  for (let i = 0; i < 27; i++) {
    const at = [i % 3 - 1, Math.floor(i / 3) % 3 - 1, Math.floor(i / 9) - 1];
    if (!at.some(Boolean)) continue;
    pieces.push(new THREE.Matrix4().setPosition(...at));
    at.forEach((v, axis) => { minus.push(v < 0 ? axis * 2 + 1 : 0); plus.push(v > 0 ? axis * 2 + 2 : 0); });
  }
  const shape = rounded(SIZE, ROUND, 5);
  shape.setAttribute('aPlus', new THREE.InstancedBufferAttribute(new Float32Array(plus), 3));
  shape.setAttribute('aMinus', new THREE.InstancedBufferAttribute(new Float32Array(minus), 3));

  // a box whose edges are rounded: the middle of every side stays flat, and the rest of the grid is bent round
  function rounded(size, r, k) {
    const n = 2 * k + 1, box = new THREE.BoxGeometry(1, 1, 1, n, n, n), { position: at, normal } = box.attributes, flat = size / 2 - r, v = V(), core = V();
    const bend = t => Math.sign(t) * (flat + r * Math.tan(Math.max(0, Math.abs(t) * n - .5) / k * Math.PI / 4));
    for (let i = 0; i < at.count; i++) {
      v.set(bend(at.getX(i)), bend(at.getY(i)), bend(at.getZ(i)));
      core.copy(v).clampScalar(-flat, flat);
      v.sub(core).normalize();
      normal.setXYZ(i, v.x, v.y, v.z);
      v.multiplyScalar(r).add(core);
      at.setXYZ(i, v.x, v.y, v.z);
    }
    return box;
  }

  /* ---- acrylic: the blocks of the visualizers, with a colour for every side ---- */
  const tone = { uHue: { value: ['#fff', ...SIDES].map(hex) }, uBehind: { value: hex('#fff') }, uGlow: { value: 1 }, uHalf: { value: SIZE / 2 } };
  const PICK = `attribute vec3 aPlus, aMinus; uniform vec3 uHue[7]; varying vec4 vX, vY, vZ; varying vec3 vO;
vec4 side(float id) { return vec4(uHue[int(id + .5)], min(id, 1.)); }
void sides() { vO = normal; vX = side(normal.x > 0. ? aPlus.x : aMinus.x); vY = side(normal.y > 0. ? aPlus.y : aMinus.y); vZ = side(normal.z > 0. ? aPlus.z : aMinus.z); }`;
  const SHARE = `varying vec4 vX, vY, vZ; varying vec3 vO;
vec3 share() { vec3 w = pow(abs(normalize(vO)), vec3(24.)); return w / (w.x + w.y + w.z); }`;          // how much of each side shows here: all of one, except round an edge
  const acrylic = new THREE.MeshPhysicalMaterial({ ior: 1.32 });
  acrylic.onBeforeCompile = s => {
    Object.assign(s.uniforms, lamp, tone);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${PICK}\nvarying vec3 vP, vW; varying float vLow;`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nsides(); mat3 turn = mat3(modelMatrix) * mat3(instanceMatrix); vP = position; vW = turn * normal; vLow = -(turn * position).y;');
    s.fragmentShader = soften(s.fragmentShader, 'normalize(vW)', ...slow ? [5, 7] : [14, 22]);
    const after = (chunk, add) => { s.fragmentShader = s.fragmentShader.replace(`#include <${chunk}>`, `#include <${chunk}>\n${add}`); };
    after('common', `${SHARE}\nvarying vec3 vP, vW; varying float vLow; uniform vec3 uBehind; uniform float uGlow, uHalf;`);
    // light gathers along the edges and pools at the foot of a piece, whichever way up it is
    after('color_fragment', `vec3 w = share(), o = abs(normalize(vO)), p = abs(vP) / uHalf; vec4 here = vX * w.x + vY * w.y + vZ * w.z; vec3 tint = here.rgb;
float edge = 1. - smoothstep(.80, .995, max(o.x, max(o.y, o.z))), rim = here.a * dot(w, smoothstep(.70, 1., max(p.yxx, p.zzy))), low = smoothstep(-.1, 1., vLow / uHalf);
float hue = smoothstep(.08, .4, max(tint.r, max(tint.g, tint.b)) - min(tint.r, min(tint.g, tint.b)));
diffuseColor.rgb = tint * mix(.9, .86, hue);`);
    after('roughnessmap_fragment', 'roughnessFactor = mix(.36, .08, edge);');
    after('emissivemap_fragment', `totalEmissiveRadiance += tint * mix(.10, .16 + .16 * low, hue) * uGlow + mix(tint, vec3(1.), .5) * (low * hue * .26 + rim * .30 + edge * mix(.14, .32, here.a));`);
    after('lights_fragment_maps', 'iblIrradiance *= .12;');
    s.fragmentShader = s.fragmentShader.replace('#include <transmission_fragment>', 'totalDiffuse = mix(totalDiffuse, tint * mix(vec3(1.), tint, .3) * uBehind, mix(.70, .62 + .16 * low, hue) * smoothstep(.05, .35, normal.z));');
  };
  const mesh = new THREE.InstancedMesh(shape, acrylic, pieces.length), spun = new THREE.Group(), cube = new THREE.Group();
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  spun.add(mesh); cube.add(spun); world.add(cube);

  /* ---- the ground: a seamless backdrop, with the shadow of the cube and the colours the lamp carries through it ---- */
  const wash = new THREE.WebGLRenderTarget(256, 256, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const seen = new THREE.ShaderMaterial({             // the cube as the lamp sees it: only its colours
    uniforms: tone, vertexShader: `${PICK}\nvoid main() { sides(); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }`,
    fragmentShader: `${SHARE}\nvoid main() { vec3 w = share(); gl_FragColor = vec4(vX.rgb * w.x + vY.rgb * w.y + vZ.rgb * w.z, 1.); }`
  });
  const cloth = { uSea: { value: hex('#fff') }, uSea2: { value: hex('#fff') }, uShade: { value: hex('#fff') }, uSize: { value: new THREE.Vector2() }, uMid: { value: new THREE.Vector2() }, uLamp: { value: sun.shadow.matrix }, uWash: { value: wash.texture }, uStain: { value: true } };
  const paper = vertexShader => new THREE.ShaderMaterial({
    uniforms: cloth, vertexShader,
    // by day the light prints the colours on the shadow, and after dark it adds them, as under the blocks of the visualizers
    fragmentShader: `uniform vec3 uSea, uSea2, uShade; uniform vec2 uSize, uMid; uniform sampler2D uWash; uniform bool uStain; varying vec2 vAt;
#ifdef texture2DLodEXT
#define washAt(p) texture2DLodEXT(uWash, p, 2.)
#else
#define washAt(p) texture2D(uWash, p)
#endif
void main() {
  vec3 sea = mix(uSea, uSea2, smoothstep(1.15, .1, length((gl_FragCoord.xy / uSize - uMid) * vec2(1., 1.1)))); vec4 light = vec4(0.);
  float swirl = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2831853, near = smoothstep(.5, .4, max(abs(vAt.x - .5), abs(vAt.y - .5)));
  if (near > 0.) for (int i = 0; i < 16; i++) { float n = float(i), t = n * 2.39996323 + swirl; light += washAt(vAt + sqrt((n + .5) / 16.) * vec2(cos(t), sin(t)) * .055) / 16. * near; }
  vec3 tint = light.rgb / max(light.a, .001); tint = max(vec3(0.), mix(vec3(dot(tint, vec3(.3333))), tint, 1.3)); light.a *= light.a;
  gl_FragColor = vec4(uStain ? mix(sea, sea * mix(uShade, mix(vec3(1.), tint, .72), .66), light.a * .92) : mix(sea, sea * uShade, light.a * .8) + tint * light.a * .17, 1.);
  #include <colorspace_fragment>
}`
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), paper('uniform mat4 uLamp; varying vec2 vAt; void main() { vec4 at = modelMatrix * vec4(position, 1.); vAt = (uLamp * at).xy; gl_Position = projectionMatrix * viewMatrix * at; }'));
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), paper('varying vec2 vAt; void main() { vAt = vec2(9.); gl_Position = vec4(position.xy, .99999, 1.); }')), backdrop = new THREE.Group();      // everything the ground does not reach
  ground.position.y = FLOOR;
  wall.frustumCulled = false;
  backdrop.add(wall, ground);
  world.add(backdrop);

  /* ---- drawing ---- */
  const AXES = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)], M = new THREE.Matrix4(), R = new THREE.Matrix4();
  const inLayer = (m, layer) => m.elements[12 + (layer >> 1)] === (layer & 1 ? 1 : -1);
  let sharp = slow ? .5 : 1;

  function dress(next) {
    look = next;
    tone.uHue.value[0].set(look.block[IN]); tone.uBehind.value.set(look.behind); tone.uGlow.value = look.glow;
    acrylic.envMapIntensity = look.shine[1];
    sky.color.set(look.sky[0]); sky.groundColor.set(look.sky[1]); sky.intensity = look.sky[2] * Math.PI;
    sun.color.set(look.sun[0]); sun.intensity = look.sun[1] * Math.PI;
    lamp.uPen.value.set(DEEP * look.lamp / (2 * REACH), Math.min(1.5, look.lamp * 2.4) / (2 * REACH), 2 * REACH / DEEP, look.dim);
    cloth.uSea.value.set(look.rim); cloth.uSea2.value.set(look.middle); cloth.uShade.value.set(look.shade); cloth.uStain.value = look.stain;
  }

  function fit() {
    const all = stage.getBoundingClientRect(), free = room.getBoundingClientRect(), w = all.width, h = all.height, x = free.left - all.left + free.width / 2, y = free.top - all.top + free.height / 2;
    if (!w || !h) return;
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2, Math.sqrt(5e6 / (w * h))) * sharp);
    gl.setSize(w, h, false);
    cloth.uSize.value.set(canvas.width, canvas.height);
    cloth.uMid.value.set(x / w, 1 - y / h);
    cam.aspect = w / h;
    cam.zoom = Math.min(free.width, free.height) / 5.2 * 2 * FAR * Math.tan(VIEW / 360 * Math.PI) / h;        // the free area is 5.2 pieces across: the cube from corner to corner
    cam.setViewOffset(w, h, w / 2 - x, h / 2 - y, w, h);
  }

  function draw({ layer, angle, spread, yaw, twirl, tilt, hop }) {
    if (layer >= 0) R.makeRotationAxis(AXES[layer >> 1], angle);
    pieces.forEach((m, i) => {
      M.copy(m);
      for (const k of [12, 13, 14]) M.elements[k] *= spread;
      if (layer >= 0 && inLayer(m, layer)) M.premultiply(R);
      mesh.setMatrixAt(i, M);
    });
    mesh.instanceMatrix.needsUpdate = true;
    spun.rotation.y = yaw + twirl;
    cube.rotation.set(tilt, 0, -.12);
    cube.position.y = hop;
    // first from the lamp, for the colours on the ground. The shadows go with it: after the view, they would keep three.js from noticing that the pieces have moved
    gl.shadowMap.needsUpdate = true;
    backdrop.visible = false;
    world.overrideMaterial = seen;
    gl.setClearColor('#000', 0);
    gl.setRenderTarget(wash);
    gl.render(world, eye);
    backdrop.visible = true;
    world.overrideMaterial = null;
    gl.setClearColor(look.rim, 1);
    gl.setRenderTarget(null);
    gl.render(world, cam);
  }

  const studio = () => { world.environment = bakeStudio(gl, look); };
  studio();
  dress(look);
  fit();
  canvas.addEventListener('webglcontextrestored', () => { studio(); wake(); });      // the reflections live only in graphics memory
  return {
    draw, dress, fit, slow,
    settle(turn) {                                    // a turn is over: its pieces are in their new places, exactly
      R.makeRotationAxis(AXES[axisOf(turn)], quarters(turn) * Math.PI / 2);
      for (const m of pieces) if (inLayer(m, layerOf(turn))) { m.premultiply(R); m.elements.forEach((v, i, all) => { all[i] = Math.round(v); }); }
    },
    coarser() { if (sharp > .4) { sharp *= .75; fit(); } },
    async ready() {                                   // compiles the shaders off the main thread, so the page is not held up
      gl.compile(world, cam);
      for (const end = performance.now() + 6000; performance.now() < end && !gl.info.programs.every(p => p.isReady());) await new Promise(r => setTimeout(r, 8));
    }
  };
}

/* ---- what the cube does, one movement after another ---- */
const SPIN = .36;                                     // how fast the whole cube turns, in radians a second
const pose = { layer: -1, angle: 0, spread: 1, yaw: -.62, twirl: 0, tilt: 0, hop: 0 };
let cube = null, playing = false, job = null, search = null, quiet = 0, resting = false, held = null, speed = SPIN;
const move = (time, step = () => {}) => new Promise(done => { job = { t: 0, time, step, done }; step(0); });
const think = state => new Promise(done => { search = { steps: solve(state), done }; });

async function show() {
  let state = SOLVED;
  const make = async (turn, time) => {
    const q = quarters(turn), full = (q === 3 ? -1 : q) * Math.PI / 2;
    pose.layer = layerOf(turn);
    await move(q === 2 ? time * 1.3 : time, t => { pose.angle = full * ease(t); });
    cube.settle(turn);
    pose.layer = -1;
    state = turned(state, turn);
  };
  for (const turn of mix(20)) { cube.settle(turn); state = turned(state, turn); }
  let way = think(state);
  if (playing) await move(1.7, t => { const far = (1 - t) ** 3; pose.spread = 1 + 2.4 * far; pose.hop = 2.4 * far; pose.twirl = -1.6 * far; });      // the pieces come down and together, mixed up already
  for (;;) {
    const turns = await way, last = turns.length - 1;
    await move(.5);
    for (const [i, turn] of turns.entries()) await make(turn, .21 + .2 * Math.max(0, 1 - i / 3) + .3 * Math.max(0, 1 - (last - i) / 4));      // slow to start, and slower again for the last few
    await move(1.6, t => { const up = Math.sin(t * Math.PI); pose.twirl = ease(t) * Math.PI * 2; pose.hop = up * .3; pose.spread = 1 + .2 * up * up; });
    pose.twirl = 0;
    if (quiet > 180) { setPlaying(false); resting = true; }              // nobody has been here for three minutes
    await move(1.8);
    const mess = mix(20);
    way = think(mess.reduce(turned, state));
    for (const turn of mess) await make(turn, .12);
  }
}

let raf = 0, last = 0, late = 0;
function wake() { if (!raf && cube) { last = performance.now(); raf = requestAnimationFrame(frame); } }
function frame(now) {
  raf = 0;
  const gap = (now - last) / 1000, dt = Math.min(gap, .05);
  last = now;
  if (playing) {
    quiet += dt;
    if (job) {
      job.t = Math.min(1, job.t + dt / job.time);
      job.step(job.t);
      if (job.t === 1) { const { done } = job; job = null; done(); }
    }
    if (search) {                                     // a few milliseconds of looking for the way back in every frame
      const end = performance.now() + 4;
      let next;
      do next = search.steps.next(); while (!next.done && performance.now() < end);
      if (next.done) { search.done(next.value); search = null; }
    }
    if (!held) {
      speed += (SPIN - speed) * (1 - Math.exp(-dt * 1.4));
      pose.yaw += speed * dt;
      pose.tilt *= Math.exp(-dt * .9);
    }
  }
  cube.draw(pose);
  if (playing) wake();
  // under 25 frames a second for a while: this graphics chip gets fewer pixels
  late = gap > .04 && gap < 1 ? late + 1 : Math.max(0, late - 1);
  if (late > 20) { late = 0; cube.coarser(); }
}

/* ---- the page ---- */
function setPlaying(on) {
  playing = on;
  resting = false;
  quiet = 0;
  const b = $('pause');
  b.querySelector('path').setAttribute('d', on ? 'M6.5 5h4v14h-4zM13.5 5h4v14h-4z' : 'M7 4.5v15L20 12z');
  b.title = on ? 'Pause' : 'Play';
  b.setAttribute('aria-label', `${b.title} the cube`);
  wake();
}
function stir() { quiet = 0; if (resting) setPlaying(true); }

const stage = $('stage'), palette = () => theme.dark ? NIGHT : DAY;
stage.addEventListener('pointerdown', e => { if (held) return; held = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp }; stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', e => {
  if (e.pointerId !== held?.id) return;
  const dx = (e.clientX - held.x) * .008, dy = (e.clientY - held.y) * .005, dt = Math.max(8, e.timeStamp - held.at) / 1000;
  Object.assign(held, { x: e.clientX, y: e.clientY, at: e.timeStamp });
  pose.yaw += dx;
  pose.tilt = Math.min(.7, Math.max(-.7, pose.tilt + dy));
  speed = speed * .6 + Math.min(6, Math.max(-6, dx / dt)) * .4;         // let go, and it spins on
  wake();
});
for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, e => {
  if (e.pointerId !== held?.id) return;
  if (e.timeStamp - held.at > 80) speed = 0;          // it was held still first
  held = null;
});
for (const n of ['pointermove', 'pointerdown', 'keydown']) addEventListener(n, stir);
$('pause').addEventListener('click', () => setPlaying(!playing));
addEventListener('themechange', () => { cube?.dress(palette()); wake(); });

async function start() {
  let next;
  try { next = makeCube(stage, $('room'), palette()); } catch { return flat(); }
  await next.ready();
  cube = next;
  cube.dress(palette());                              // the theme may have changed meanwhile
  setPlaying(!calm.matches && !cube.slow);            // a processor would have to work hard to keep it moving
  show();
  new ResizeObserver(() => { cube.fit(); cube.draw(pose); }).observe($('room'));
  stage.classList.add('on');
  $('pause').hidden = false;
}
function flat() {                                     // no 3D here: a still picture instead
  const still = $('room').appendChild(new Image), pick = () => { still.src = `algorithms/sort-list/cover${theme.dark ? '-dark' : ''}.webp`; };
  still.alt = '';
  pick();
  addEventListener('themechange', pick);
}
const three = $('three');
three.addEventListener('error', flat);
if (window.THREE) start(); else three.addEventListener('load', start);
