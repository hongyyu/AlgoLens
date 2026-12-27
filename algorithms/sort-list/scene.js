/* The three.js scene. Uses LANE from engine.js, and the colours, light and materials in look.js.
   setTrace(run) lays out one sheet per call, show(step) moves everything to that step, dress(look) recolours it all. */

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = t => t < .5 ? 4 * t * t * t : 1 - ((2 - 2 * t) ** 3) / 2;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const $ = id => document.getElementById(id);

/* ---------- the scene: x is list order, y drops and z moves forward one sheet per nested call ---------- */
/* detail 2 draws blocks you really see through (WebGL 2 only), 1 paints them to look that way (for phones),
   0 also draws fewer pixels, coarser shapes and rougher shadows (for computers with no graphics chip) */
function makeScene(stage, tagBox, wake, look, detail = 2) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), hex = c => new THREE.Color(c);
  const ROW = 3.2, DROP = .7, BACK = .8, FRONT = 2.4, MOST = 32, GAP = [.07, .1];
  const HUE = look.block.map(hex), INK = look.ink.map(hex), PART = look.part.map(c => hex(c || '#fff')), RIM = look.edge.map(hex);   // shared by what they colour, see dress()

  const gl = new THREE.WebGLRenderer({ antialias: true }), raw = gl.getContext(), chip = raw.getExtension('WEBGL_debug_renderer_info');
  if (/swiftshader|llvmpipe|basic render|software/i.test(raw.getParameter(chip ? chip.UNMASKED_RENDERER_WEBGL : raw.RENDERER))) detail = 0;   // drawn by the processor, as on many remote desktops
  const fine = detail > 1 && gl.capabilities.isWebGL2;
  const [SEEK, TAPS, TURN, EDGE] = [[5, 7, 4, 2], [10, 14, 9, 4], [16, 30, 9, 4]][fine ? 2 : Math.min(detail, 1)];   // shadow samples, then steps round a corner and over an edge
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * (detail ? 1 : .6));
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  stage.prepend(gl.domElement);
  const canvas = gl.domElement, world = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -400, 400);
  // the view through a frosted block is blurred anyway, so three.js may draw that extra pass at half size
  const fullSize = gl.getDrawingBufferSize.bind(gl);
  if (fine) gl.getDrawingBufferSize = v => fullSize(v).multiplyScalar(.5).ceil();

  /* ---- light: an even fill, one big lamp, and a studio for the surfaces to reflect ---- */
  // strengths are in units of "a white surface facing it comes out white", so colours land on their hex values
  const sky = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), sunDir = V(...look.from).normalize();
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  world.add(sky, sun, sun.target);
  const lamp = { uLR: { value: V() }, uLU: { value: V() }, uLL: { value: sunDir }, uPen: { value: new THREE.Vector4(1, .01, 1, look.dim) } };
  {
    const studio = new THREE.Scene(), ball = new THREE.SphereGeometry(40, 32, 16), at = ball.attributes.position, up = hex(look.dome[0]), down = hex(look.dome[1]), shade = [];
    for (let i = 0; i < at.count; i++) shade.push(...up.clone().lerp(down, clamp(.5 - at.getY(i) / 40)).toArray());
    ball.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3));
    studio.add(new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    for (const [power, wide, tall, place] of look.panels) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(wide, tall), new THREE.MeshBasicMaterial({ color: hex('#fff').multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(...place); m.lookAt(0, 0, 0);
      studio.add(m);
    }
    const bake = new THREE.PMREMGenerator(gl);
    world.environment = bake.fromScene(studio, .02).texture;
    bake.dispose();
  }

  /* ---- skins: three.js materials whose colour, gloss and glow come from a surf() in look.js ---- */
  // these replace lines inside three.js r159's own shaders, so check them again when three.js is updated
  const tone = { uFace: { value: hex('#fff') }, uRing: { value: hex('#fff') }, uBehind: { value: hex('#fff') }, uRim: { value: 0 }, uGlow: { value: 1 } };
  const softly = (text, normal) => text
    .replace('#include <shadowmap_pars_fragment>', `#define SEEK ${SEEK}\n#define TAPS ${TAPS}\n` + THREE.ShaderChunk.shadowmap_pars_fragment.replace('float getShadow(', SOFT + 'float getShadow('))
    .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(/getShadow\( directionalShadowMap\[ i \][^;]*?\) : 1\.0;/, `mix(1., softShadow(directionalShadowMap[ i ], vDirectionalShadowCoord[ i ], ${normal}), uPen.w) : 1.0;`));
  const THROUGH = fine
    ? THREE.ShaderChunk.transmission_fragment.replace('material.attenuationColor = attenuationColor;', 'material.attenuationColor = sf.tint; material.diffuseColor = mix(vec3(1.), sf.tint, .3); material.transmission = sf.clear * smoothstep(.05, .35, normal.z);')
    : 'totalDiffuse = mix(totalDiffuse, sf.tint * mix(vec3(1.), sf.tint, .3) * uBehind, sf.clear * smoothstep(.05, .35, normal.z));';
  function skin(code, own) {
    const block = code === blockSkin;
    const m = block ? new THREE.MeshPhysicalMaterial({ envMapIntensity: look.shine[1], ior: 1.32, transmission: fine ? 1 : 0, thickness: .5, attenuationDistance: .5 })
      : new THREE.MeshStandardMaterial({ envMapIntensity: look.shine[0], blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    m.customProgramCacheKey = () => block ? 'block' : 'sheet';
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, own, lamp, tone);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vO = normal;');
      s.fragmentShader = softly(s.fragmentShader, 'normalize(vO)');
      const after = (chunk, add) => { s.fragmentShader = s.fragmentShader.replace(`#include <${chunk}>`, `#include <${chunk}>\n${add}`); };
      after('common', `varying vec3 vP, vO;
uniform vec3 uBase, uFace, uRing, uBehind, uZc[3]; uniform vec4 uZ[3];
uniform float uLit, uZone, uAct, uN, uLevel, uH, uRim, uGlow;
struct Surf { vec3 col, glow, n, tint; float rough, ao, clear, solid; };${code}`);
      after('color_fragment', 'Surf sf = Surf(uBase, vec3(0.), normalize(vO), uBase, .8, 1., 0., 1.);\nsurf(sf);\ndiffuseColor.rgb = sf.col;' + (block ? '' : ' diffuseColor.a = sf.solid;'));
      after('roughnessmap_fragment', 'roughnessFactor = sf.rough;');
      after('normal_fragment_maps', 'normal = normalize(mat3(viewMatrix) * sf.n);');
      after('emissivemap_fragment', 'totalEmissiveRadiance += sf.glow;');
      after('lights_fragment_maps', 'iblIrradiance *= .12;');
      after('aomap_fragment', 'reflectedLight.indirectDiffuse *= sf.ao; reflectedLight.indirectSpecular *= sf.ao; reflectedLight.directDiffuse *= mix(1., sf.ao, .4);');
      if (block) s.fragmentShader = s.fragmentShader.replace('#include <transmission_fragment>', THROUGH);
    };
    return m;
  }
  const dials = () => Object.fromEntries(Object.entries({
    uBase: hex('#fff'), uZ: [0, 0, 0].map(() => new THREE.Vector4(9, -9, 9, -9)), uZc: [0, 0, 0].map(() => hex('#fff')),
    uLit: 0, uZone: 0, uAct: 0, uN: 1, uLevel: 0, uH: 1
  }).map(([k, value]) => [k, { value }]));
  // a sheet that has not run lets the lamp through: its shadow is drawn as a fine sieve, which the soft edge then blurs
  function sieve(veil) {
    const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    m.customProgramCacheKey = () => 'sieve';
    m.onBeforeCompile = s => {
      s.uniforms.uVeil = veil;
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uVeil;').replace('void main() {', 'void main() {\nif (fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))) > uVeil) discard;');
    };
    return m;
  }

  /* ---- shapes ---- */
  const cache = make => { const m = new Map; return k => { if (!m.has(k)) m.set(k, make(k)); return m.get(k); }; };
  // a rounded plate standing on y = 0: its corners are superellipses, so they ease into the sides instead of starting abruptly
  function plate(w, d, h, r, b, fil = EDGE, seg = TURN) {
    const M = 2.5, X = w / 2 - r, Z = d / 2 - r, out = [], rows = [], pos = [], nor = [], idx = [];
    for (let q = 0; q < 4; q++) for (let i = 0; i <= seg; i++) {
      const t = i / seg * Math.PI / 2, px = Math.cos(t) ** (2 / M), pz = Math.sin(t) ** (2 / M), l = Math.hypot(px ** (M - 1), pz ** (M - 1)), nx = px ** (M - 1) / l, nz = pz ** (M - 1) / l;
      const [ax, az, bx, bz] = [[px, pz, nx, nz], [-pz, px, -nz, nx], [-px, -pz, -nx, -nz], [pz, -px, nz, -nx]][q], sx = [1, -1, -1, 1][q], sz = [1, 1, -1, -1][q];
      out.push([sx * X + ax * r, sz * Z + az * r, bx, bz]);
    }
    const N = out.length;
    for (let i = 0; i <= fil; i++) { const t = i / fil * Math.PI / 2; rows.push([b * (1 - Math.sin(t)), b * (1 - Math.cos(t)), -Math.cos(t), Math.sin(t)]); }
    for (let i = 0; i <= fil; i++) { const t = i / fil * Math.PI / 2; rows.push([b * (1 - Math.cos(t)), h - b + b * Math.sin(t), Math.sin(t), Math.cos(t)]); }
    for (const [inset, y, ny, nr] of rows) for (const [x, z, nx, nz] of out) { pos.push(x - nx * inset, y, z - nz * inset); nor.push(nx * nr, ny, nz * nr); }
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, c = j * N + (i + 1) % N; idx.push(a, a + N, c, c, a + N, c + N); }
    for (const [row, y, up] of [[0, 0, -1], [rows.length - 1, h, 1]]) {
      const base = pos.length / 3;
      pos.push(0, y, 0); nor.push(0, up, 0);
      for (let i = 0; i < N; i++) { const o = (row * N + i) * 3; pos.push(pos[o], pos[o + 1], pos[o + 2]); nor.push(0, up, 0); }
      for (let i = 0; i < N; i++) up > 0 ? idx.push(base, base + 1 + (i + 1) % N, base + 1 + i) : idx.push(base, base + 1 + i, base + 1 + (i + 1) % N);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    return g;
  }
  const sheetGeo = cache(n => plate(n - GAP[0] * 2, ROW - GAP[1] * 2, SHEET.thick, SHEET.corner, SHEET.edge).translate(0, -SHEET.thick, 0));

  /* ---- number faces: white glyphs, tinted by the block's ink ---- */
  const digits = new Map, font = px => `700 ${px}px "Google Sans Flex", system-ui, sans-serif`;
  function numberTex(v) {
    if (digits.has(v)) return digits.get(v);
    const c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = 384; c.height = 256;
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = gl.capabilities.getMaxAnisotropy();
    tex.draw = () => {
      const t = String(v).replace('-', '\u2212');
      x.clearRect(0, 0, 384, 256);
      x.font = font(236);
      x.font = font(Math.min(236, 236 * 340 / x.measureText(t).width));
      x.fillStyle = '#fff'; x.textAlign = 'center';
      const zero = x.measureText('0');
      x.fillText(t, 192, 128 + (zero.actualBoundingBoxAscent - zero.actualBoundingBoxDescent) / 2);
      tex.needsUpdate = true;
    };
    tex.draw();
    digits.set(v, tex);
    return tex;
  }
  document.fonts?.load(font(80), '0123456789').then(() => { digits.forEach(t => t.draw()); wake(); }).catch(() => {});
  const faceGeo = new THREE.PlaneGeometry(.60, .40), lidGeo = new THREE.PlaneGeometry(.60, .40).rotateX(-Math.PI / 2);

  /* ---- where a block meets its sheet: contact shade, and the colour the lamp carries through it ---- */
  const half = BLOCK.wide / 2, footGeo = new THREE.PlaneGeometry(3.4, 3.4).rotateX(-Math.PI / 2);
  const spill = { uSun: { value: sunDir }, uShade: { value: hex('#fff') }, uMix: { value: new THREE.Vector4() }, uStain: { value: true } };
  const blend = () => look.stain ? { blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor } : { blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
  const footMat = () => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, ...blend(),
    uniforms: { uTint: { value: hex('#fff') }, uOn: { value: 1 }, uH: { value: 1 }, uClip: { value: new THREE.Vector4(-9, 9, -9, 9) }, ...spill },
    vertexShader: 'varying vec2 vF; void main(){ vF = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    // through(): how much of the block a ray from this point to the lamp crosses
    fragmentShader: `varying vec2 vF; uniform vec3 uTint, uSun, uShade; uniform float uOn, uH; uniform vec4 uClip, uMix; uniform bool uStain;
      float through(vec2 p){ float h = ${half.toFixed(3)}; vec3 o = vec3(p.x, 0., p.y), a = (vec3(-h, 0., -h) - o) / uSun, b = (vec3(h, uH, h) - o) / uSun, lo = min(a, b), hi = max(a, b); return max(0., min(hi.x, min(hi.y, hi.z)) - max(max(lo.x, max(lo.y, lo.z)), 0.)); }
      float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
      void main(){
        float on = uOn * smoothstep(.0, -.03, box(vF - (uClip.xz + uClip.yw) * .5, (uClip.yw - uClip.xz) * .5, ${SHEET.corner.toFixed(3)}));
        float d = max(0., box(vF, vec2(${half.toFixed(3)}), ${BLOCK.corner.toFixed(3)}) + ${(BLOCK.edge * .6).toFixed(3)}), ao = exp(-d * 11.) * uMix.x, hue = smoothstep(.08, .5, max(uTint.r, max(uTint.g, uTint.b)) - min(uTint.r, min(uTint.g, uTint.b)));
        float t = 0., w = .05 + .10 * smoothstep(.3, 1.4, length(vF));
        for (int i = 0; i < 10; i++) { float q = float(i) * 2.399963; t += through(vF + vec2(cos(q), sin(q)) * w * sqrt((float(i) + .5) / 1.6)); }
        t = smoothstep(.0, .75, t / 10.);
        float glow = exp(-d * uMix.w) * uMix.z * smoothstep(1.7, .7, max(abs(vF.x), abs(vF.y)));
        if (uStain) gl_FragColor = vec4(mix(vec3(1.), mix(uTint, vec3(1.), .12), clamp(t * uMix.y + glow, 0., 1.) * hue * on) * mix(vec3(1.), uShade, ao * on), 1.);
        else gl_FragColor = vec4(uTint * (t * uMix.y + glow) * hue, ao) * on;
        #include <colorspace_fragment>
      }`
  });

  /* ---- the ground: a seamless backdrop that only takes shadow ---- */
  const groundMat = new THREE.MeshLambertMaterial({ color: '#ffffff' }), size = { value: new THREE.Vector2(1, 1) };
  const cloth = { uSea: { value: hex('#fff') }, uSea2: { value: hex('#fff') }, uFull: { value: 1 }, uShare: { value: 1 } };    // uFull: how bright it is in full light, uShare: the lamp's part of that
  groundMat.onBeforeCompile = s => {
    Object.assign(s.uniforms, lamp, cloth, { uShade: spill.uShade, uSize: size });
    s.fragmentShader = softly(s.fragmentShader, 'vec3(0., 1., 0.)').replace('#include <common>', '#include <common>\nuniform vec3 uSea, uSea2, uShade; uniform vec2 uSize; uniform float uFull, uShare;')
      .replace('#include <opaque_fragment>', `float shade = clamp((1. - dot(outgoingLight, vec3(.3333)) / uFull) / uShare, 0., 1.);
        vec3 cloth = mix(uSea, uSea2, smoothstep(1.15, .1, length((gl_FragCoord.xy / uSize - vec2(.42, .62)) * vec2(1., 1.1))));
        outgoingLight = mix(cloth, cloth * uShade, shade);\n#include <opaque_fragment>`);
  };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), groundMat);
  ground.receiveShadow = true; ground.renderOrder = -50;
  ground.onBeforeRender = () => { const into = gl.getRenderTarget(); into ? size.value.set(into.width, into.height) : fullSize(size.value); };   // the backdrop is painted in screen space
  world.add(ground);

  /* ---- state ---- */
  let tr = null, idx = 0, clock = 0, blocks = [], sheets = [], whole = [], focus = [], key = '', jump = true, atOnce = true, gone = false;
  let w = 1, h = 1, under = 0, manual = false, turned = false, top = false, over = 0;      // under: how much of the stage the playback pane covers
  const home = { az: -.36, el: .78 }, above = { az: 0, el: 1.53 };
  const view = { a: 0, b: 0, z: 30, az: home.az, el: home.el }, goal = { a: 0, b: 0, z: 30, az: home.az, el: home.el };
  const R = V(), U = V(), C = V();
  const live = new THREE.Group(), floor = new THREE.Group();
  world.add(floor, live);

  /* ---- next pointers: every arc shares one mesh, rebuilt from the live node positions ---- */
  const SEG = fine ? 30 : 20, RAD = fine ? 10 : 7, per = (SEG + 1) * RAD, WIDE = .03;
  const lp = new Float32Array(MOST * per * 3), lu = new Float32Array(MOST * per), ld = new Float32Array(MOST * per), li = [];
  for (let l = 0; l < MOST; l++) for (let s = 0; s < SEG; s++) for (let r = 0; r < RAD; r++) {
    const a = l * per + s * RAD + r, b = l * per + s * RAD + (r + 1) % RAD;
    li.push(a, b, a + RAD, b, b + RAD, a + RAD);
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(lp, 3).setUsage(THREE.DynamicDrawUsage));
  lg.setAttribute('aU', new THREE.BufferAttribute(lu, 1).setUsage(THREE.DynamicDrawUsage));
  lg.setAttribute('aDash', new THREE.BufferAttribute(ld, 1).setUsage(THREE.DynamicDrawUsage));
  lg.setIndex(li);
  const linkMat = new THREE.MeshBasicMaterial(), arcs = new THREE.Mesh(lg, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { uInk: { value: linkMat.color } },
    vertexShader: 'attribute float aU; attribute float aDash; varying float vU; varying float vDash; void main(){ vU = aU; vDash = aDash; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying float vU; varying float vDash; uniform vec3 uInk; void main(){ if (vDash > .5 && fract(vU * vDash) > .5) discard; gl_FragColor = vec4(uInk, 1.);\n#include <colorspace_fragment>\n}'
  }));
  // a rounded arrowhead, and a bead where the pointer leaves its node
  const headGeo = new THREE.LatheGeometry([[0, -.13], [.052, -.13], [.098, -.122], [.112, -.105], [.108, -.085], [.036, .1], [.02, .122], [0, .13]].map(p => new THREE.Vector2(...p)), 20);
  const tips = new THREE.InstancedMesh(headGeo, linkMat, MOST), beads = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), linkMat, MOST);
  for (const m of [arcs, tips, beads]) { m.frustumCulled = false; m.castShadow = true; }
  world.add(arcs, tips, beads);
  const links = Array.from({ length: MOST }, () => ({ to: -1, e0: V(), end: V(), v0: 0, vis: 0, t0: 0, dur: 0, moved: false, stale: false }));
  const P0 = V(), P3 = V(), Q1 = V(), Q2 = V(), dir = V(), side = V(), T = V(), N = V(), pt = V(), up = V(0, 1, 0), quat = new THREE.Quaternion(), mat = new THREE.Matrix4(), one = V(1, 1, 1), nil = new THREE.Matrix4().makeScale(0, 0, 0);

  function drawLinks() {
    let busy = false;
    const thick = Math.max(WIDE, WIDE * 30 / view.z), inset = .15 + .15 * over, big = clamp(thick / WIDE, 1, 1.4) * .88;
    for (let l = 0; l < blocks.length; l++) {
      const k = links[l], from = blocks[l];
      const t = k.dur ? clamp((clock - k.t0) / k.dur) : 1, e = ease(t);
      if (t < 1) busy = true;
      k.vis = k.v0 + ((k.to >= 0 ? 1 : 0) - k.v0) * e;
      if (k.vis < .01) { lp.fill(0, l * per * 3, (l + 1) * per * 3); tips.setMatrixAt(l, nil); beads.setMatrixAt(l, nil); continue; }
      const goalB = blocks[k.to];
      if (goalB) pt.copy(goalB.g.position).y += goalB.h; else pt.copy(from.g.position).y += from.h;
      P0.copy(from.g.position).y += from.h;
      const aim = k.moved ? P3.copy(k.e0).lerp(pt, e) : P3.copy(pt);
      dir.subVectors(aim, P0).setY(0);
      const flat = dir.length();
      if (flat < .02) dir.set(1, 0, 0); else dir.divideScalar(flat);
      if (goalB && !(k.moved && t < .5)) P3.addScaledVector(dir, -inset * (k.moved ? 2 * t - 1 : 1));
      k.end.copy(P3);
      P0.addScaledVector(dir, inset * Math.min(1, flat));
      const lift = Math.max(P0.y, P3.y) + .24 + Math.min(1.5, flat * .14);
      Q1.copy(P0).addScaledVector(dir, flat * .12).setY(P0.y + (lift - P0.y) * 1.33);
      Q2.copy(P3).addScaledVector(dir, -flat * .12).setY(P3.y + (lift - P3.y) * 1.33);
      T.subVectors(P3, Q2).normalize();
      quat.setFromUnitVectors(up, T);
      beads.setMatrixAt(l, mat.compose(P0, quat, one.setScalar(k.vis * thick * 1.75)));
      tips.setMatrixAt(l, mat.compose(pt.copy(P3).addScaledVector(T, -.12 * big), quat, one.setScalar(k.vis * big)));
      P3.addScaledVector(T, -.2 * big);
      side.crossVectors(up, dir).normalize();
      const dash = k.stale ? Math.max(4, Math.round((flat + 1) * 4)) : 0, rad = thick * k.vis * (k.stale ? .8 : 1);
      for (let s = 0; s <= SEG; s++) {
        const u = s / SEG, m = 1 - u;
        pt.set(0, 0, 0).addScaledVector(P0, m * m * m).addScaledVector(Q1, 3 * m * m * u).addScaledVector(Q2, 3 * m * u * u).addScaledVector(P3, u * u * u);
        T.set(0, 0, 0).addScaledVector(P0, -m * m).addScaledVector(Q1, m * m - 2 * m * u).addScaledVector(Q2, 2 * m * u - u * u).addScaledVector(P3, u * u).normalize();
        N.crossVectors(T, side);
        for (let r = 0; r < RAD; r++) {
          const q = r / RAD * Math.PI * 2, c = Math.cos(q) * rad, d = Math.sin(q) * rad, o = l * per + s * RAD + r;
          lp[o * 3] = pt.x + side.x * c + N.x * d; lp[o * 3 + 1] = pt.y + side.y * c + N.y * d; lp[o * 3 + 2] = pt.z + side.z * c + N.z * d;
          lu[o] = u; ld[o] = dash;
        }
      }
    }
    for (const a of ['position', 'aU', 'aDash']) lg.attributes[a].needsUpdate = true;
    tips.instanceMatrix.needsUpdate = beads.instanceMatrix.needsUpdate = true;
    return busy;
  }

  /* ---- pointer names, as real text over the canvas ---- */
  const tags = new Map;
  function setTags(list, dur) {
    const seen = new Set;
    for (const t of list) {
      seen.add(t.name);
      let k = tags.get(t.name);
      if (!k) {
        const el = document.createElement('div');
        el.textContent = t.name;
        el.style.opacity = 0;
        tagBox.append(el);
        k = { el, p: V(), p0: V(), fresh: true, stem: 9 };
        tags.set(t.name, k);
      }
      k.el.className = `tag mono ${t.side} ${LANE[t.lane]}`;
      k.wide = k.el.offsetWidth;
      if (!k.on) k.fresh = true;
      Object.assign(k, t, { on: true, t0: clock, dur: k.fresh ? 0 : dur });
      k.p0.copy(k.p);
    }
    tags.forEach((k, name) => { if (!seen.has(name) && k.on) { k.on = false; k.el.style.opacity = 0; } });
  }
  function drawTags(dt) {
    const placed = [];
    let busy = false;
    [...tags.values()].filter(k => k.on && blocks[k.id]).sort((a, b) => a.tier - b.tier).forEach(k => {
      const b = blocks[k.id], t = k.dur ? clamp((clock - k.t0) / k.dur) : 1;
      pt.copy(b.g.position);
      if (k.side === 'up') { pt.y += b.h + .5 * (1 - over); pt.z -= .4 * over; } else pt.z += .4;
      k.p.copy(k.p0).lerp(pt, k.fresh ? 1 : ease(t));
      if (t < 1) busy = true;
      const [x, y] = project(k.p), half = k.wide / 2 + 2, cx = clamp(x, half + 2, Math.max(half + 2, w - half - 2));
      let lift = 0;
      const box = l => k.side === 'up' ? y - 9 - l - 21 : y + 9 + l;
      while (placed.some(q => q.side === k.side && Math.abs(q.x - cx) < q.half + half && Math.abs(q.y - box(lift)) < 23) && lift < 120) lift += 4;
      placed.push({ side: k.side, x: cx, half, y: box(lift) });
      k.el.style.zIndex = 20 - placed.length;                       // a nearer tag hides the stem of one stacked past it
      const want = 9 + lift;
      k.stem = k.fresh || calm.matches ? want : k.stem + (want - k.stem) * (1 - Math.exp(-dt * 14));
      if (Math.abs(want - k.stem) > .5) busy = true;
      k.el.style.setProperty('--stem', k.stem.toFixed(1) + 'px');
      k.el.style.transform = `translate(${(cx - k.wide / 2).toFixed(1)}px,${(k.side === 'up' ? y - k.stem - 21 : y + k.stem).toFixed(1)}px)`;
      if (k.fresh) { k.el.style.opacity = 1; k.fresh = false; }
    });
    return busy;
  }

  /* ---- camera: orthographic, so equal floor always looks equal ---- */
  const turn = v => {
    const sa = Math.sin(v.az), ca = Math.cos(v.az), se = Math.sin(v.el), ce = Math.cos(v.el);
    R.set(ca, 0, -sa); U.set(-sa * se, ce, -ca * se); C.set(sa * ce, se, ca * ce);
  };
  const inset = () => h - under < 340 ? [12, 12, 40 + 22 * over, 30 + under] : [30, 30, 66, 44 + under];   // left, right, top, bottom
  const project = p => {
    const [l, r, t, b] = inset();
    return [(p.dot(R) - view.a) * view.z + (w + l - r) / 2, (h + t - b) / 2 - (p.dot(U) - view.b) * view.z];
  };
  const bounds = pts => {
    const q = [Infinity, -Infinity, Infinity, -Infinity];
    for (const p of pts) { const a = p.dot(R), b = p.dot(U); q[0] = Math.min(q[0], a); q[1] = Math.max(q[1], a); q[2] = Math.min(q[2], b); q[3] = Math.max(q[3], b); }
    return q;
  };
  const corners = (c, high, low) => [[0, 0], [c.n, 0], [0, ROW], [c.n, ROW]].flatMap(([x, z]) => [V(c.lo + x, -c.drop * DROP + (z ? 0 : high), c.level * ROW + z), V(c.lo + x, -c.drop * DROP - low, c.level * ROW + z)]);
  function aim() {
    turn(goal);
    const [l, r, t, b] = inset(), iw = w - l - r, ih = h - t - b, A = bounds(whole);
    const all = Math.min(iw / (A[1] - A[0]), ih / (A[3] - A[2]), 62), near = clamp(Math.min(w, (h - under) * 1.6) / 15, 29, 54);
    goal.z = all; goal.a = (A[0] + A[1]) / 2;
    const mid = (A[2] + A[3]) / 2;
    if (all < near * .85 && idx > 0 && idx < tr.steps.length - 1 && focus.length) {   // too small to read: follow the running call
      const F = bounds(focus), keep = (c, lo, hi, half) => hi - lo >= half * 2 ? (lo + hi) / 2 : clamp(c, hi - half, lo + half);
      goal.z = clamp(Math.min(iw / (F[1] - F[0]), ih / (F[3] - F[2])), all, near);
      const within = (c, lo, hi, half) => hi - lo <= half * 2 ? (lo + hi) / 2 : clamp(c, lo + half, hi - half), hw = iw / 2 / goal.z, hh = ih / 2 / goal.z;
      goal.a = keep(within(view.a, A[0], A[1], hw), F[0], F[1], hw);
      goal.b = keep(within(view.b, A[2], A[3], hh), F[2], F[3], hh);
    } else goal.b = mid;
    turn(view);
  }
  function drawCamera(dt) {
    if (!manual) aim();
    const f = jump || calm.matches ? 1 : 1 - Math.exp(-dt * 5);
    let off = 0;
    const go = (k, scale) => { const d = goal[k] - view[k]; view[k] = Math.abs(d * scale) < .0015 ? goal[k] : view[k] + d * f; off = Math.max(off, Math.abs((goal[k] - view[k]) * scale)); };
    go('az', 1); go('el', 1);
    if (!manual) { go('a', .2); go('b', .2); go('z', .1); }
    jump = false;
    turn(view);
    const [l, r, t, b] = inset(), a = view.a - (l - r) / 2 / view.z, v = view.b + (t - b) / 2 / view.z;
    pt.set(0, 0, 0).addScaledVector(R, a).addScaledVector(U, v);
    cam.up.copy(U);
    cam.position.copy(pt).addScaledVector(C, 100);
    cam.lookAt(pt);
    cam.left = -w / 2; cam.right = w / 2; cam.top = h / 2; cam.bottom = -h / 2; cam.zoom = view.z;
    cam.updateProjectionMatrix();
    // the shadow map follows what is on screen, in coarse hops so edges do not crawl
    const s = C.y ? -pt.y / C.y : 0, reach = Math.min(46, Math.hypot(w, h) / view.z / 2 + 8);
    pt.addScaledVector(C, s);
    sun.target.position.set(Math.round(pt.x / 4) * 4, 0, Math.round(pt.z / 4) * 4);
    sun.position.copy(sun.target.position).addScaledVector(sunDir, 80);
    const sc = sun.shadow.camera, q = Math.ceil(reach / 6) * 6;
    if (sc.right !== q) { sc.left = sc.bottom = -q; sc.right = sc.top = q; sc.near = 40; sc.far = 120; sc.updateProjectionMatrix(); }
    // the lamp's axes, as three.js will aim the shadow camera, and its size measured in shadow-map widths
    lamp.uLR.value.crossVectors(up, sunDir).normalize(); lamp.uLU.value.crossVectors(sunDir, lamp.uLR.value);
    lamp.uPen.value.set(80 * look.lamp / (2 * q), Math.min(1.5, look.lamp * 2.4) / (2 * q), 2 * q / 80, look.dim);
    over = clamp((view.el - .98) / .16);
    blocks.forEach(k => { k.lid.material.opacity = over; k.lid.visible = over > .02; });
    return off > .0015;
  }

  /* ---- drag to turn, wheel or pinch to zoom, right-drag or two fingers to move ---- */
  const fingers = new Map;
  const free = () => {                                // hold the point under the middle of the view while turning
    if (!manual) { manual = true; Object.assign(goal, { a: view.a, b: view.b, z: view.z, az: view.az, el: view.el }); onManual(true); }
  };
  let onManual = () => {};
  const orbit = (dx, dy) => {
    const y = -(tr ? Math.max(...tr.calls.map(c => c.drop)) : 0) * DROP / 2, s = (y - U.y * view.b) / Math.max(.05, C.y);
    pt.set(0, 0, 0).addScaledVector(R, view.a).addScaledVector(U, view.b).addScaledVector(C, s);
    view.az = goal.az = clamp(view.az - dx * .006, -1.35, 1.35);
    view.el = goal.el = clamp(view.el + dy * .006, .25, 1.55);
    turn(view);
    if (manual) { view.a = pt.dot(R); view.b = pt.dot(U); }
    top = view.el > 1.4; turned = true;
    onTop(top); onManual(true);
  };
  let onTop = () => {};
  const zoomAt = (x, y, k) => {
    free();
    const [l, r, t, b] = inset(), ox = x - (w + l - r) / 2, oy = y - (h + t - b) / 2, z = clamp(view.z * k, 6, 260);
    view.a += ox / view.z - ox / z; view.b -= oy / view.z - oy / z; view.z = z;
  };
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.offsetX, e.offsetY]); });
  canvas.addEventListener('pointermove', e => {
    const was = fingers.get(e.pointerId);
    if (!was) return;
    const now = [e.offsetX, e.offsetY], dx = now[0] - was[0], dy = now[1] - was[1];
    if (fingers.size > 1) {
      const other = [...fingers].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(was[0] - other[0], was[1] - other[1]), d1 = Math.hypot(now[0] - other[0], now[1] - other[1]);
      zoomAt((now[0] + other[0]) / 2, (now[1] + other[1]) / 2, d0 > 5 ? d1 / d0 : 1);
      view.a -= dx / 2 / view.z; view.b += dy / 2 / view.z;
    } else if (e.buttons & 2 || e.shiftKey) { free(); view.a -= dx / view.z; view.b += dy / view.z; }
    else orbit(dx, dy);
    fingers.set(e.pointerId, now);
    wake();
  });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => fingers.delete(e.pointerId));
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('wheel', e => {
    if (!e.ctrlKey && document.documentElement.scrollHeight > innerHeight + 2) return;   // let a scrolling page scroll
    e.preventDefault();
    zoomAt(e.offsetX, e.offsetY, Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)));
    wake();
  }, { passive: false });

  /* ---- the theme: every colour and strength that differs between the looks is set here ---- */
  function dress(next) {
    look = next;
    for (const [mine, theirs] of [[HUE, look.block], [INK, look.ink], [PART, look.part], [RIM, look.edge]]) mine.forEach((c, i) => c.set(theirs[i] || '#fff'));
    gl.setClearColor(look.rim);
    linkMat.color.set(look.link);
    sky.color.set(look.sky[0]); sky.groundColor.set(look.sky[1]); sky.intensity = look.sky[2] * Math.PI;
    sun.color.set(look.sun[0]); sun.intensity = look.sun[1] * Math.PI;
    tone.uFace.value.set(look.face); tone.uRing.value.set(look.ring); tone.uBehind.value.set(look.behind); tone.uRim.value = look.trayRim; tone.uGlow.value = look.glow;
    spill.uShade.value.set(look.shade); spill.uMix.value.set(...look.foot); spill.uStain.value = look.stain;
    const lit = look.sun[1] * sunDir.y, bright = c => (c.r + c.g + c.b) / 3;
    cloth.uSea.value.set(look.rim); cloth.uSea2.value.set(look.middle);
    cloth.uFull.value = bright(sky.color) * look.sky[2] + bright(sun.color) * lit; cloth.uShare.value = lit / (look.sky[2] + lit);
    sheets.forEach(s => { s.body.material.envMapIntensity = look.shine[0]; });
    blocks.forEach(b => { b.body.material.envMapIntensity = look.shine[1]; Object.assign(b.pad, blend()); b.c0.copy(b.c1); b.i0.copy(b.i1); });
  }
  dress(look);

  /* ---- build one run ---- */
  function setTrace(next, quick) {
    tr = next;
    sheets.forEach(s => { floor.remove(s.body); s.body.material.dispose(); s.body.customDepthMaterial.dispose(); });
    const first = !sheets.length, all = tr.calls.filter(c => c.level !== null);
    ground.position.y = -Math.max(...tr.calls.map(c => c.drop)) * DROP - 1.05;
    sheets = all.map(c => {
      const u = dials(), veil = { value: 1 }, y = -c.drop * DROP, body = new THREE.Mesh(sheetGeo(c.n), skin(sheetSkin, u));
      u.uBase.value = RIM[Math.min(c.drop, RIM.length - 1)]; u.uN.value = c.n; u.uLevel.value = c.level;
      c.zones.forEach(([lane, lo, n, row], i) => { u.uZ.value[i].set(lo - c.lo, lo - c.lo + n, row ? ROW / 2 : 0, row ? ROW : ROW / 2); u.uZc.value[i] = PART[lane]; });
      body.receiveShadow = body.castShadow = true;
      body.customDepthMaterial = sieve(veil);
      body.renderOrder = -20 - c.level;               // lower sheets first, so a see-through one above blends over them
      body.position.set(c.lo + c.n / 2, y, c.level * ROW + ROW / 2);
      floor.add(body);
      return { c, u, veil, body, y, t0: clock + c.level * .035, rise: quick || first || calm.matches || !c.level ? 0 : .5 };
    });
    whole = all.flatMap(c => corners(c, c.level ? .4 : 1.7, SHEET.thick + .1));
    const now = tr.values.join();
    if (now !== key) {
      key = now;
      blocks.forEach(b => { live.remove(b.g); b.g.traverse(o => { if (o.isMesh) { o.material.dispose(); if (o === b.body) o.geometry.dispose(); } }); });
      digits.forEach((t, v) => { if (!tr.values.includes(v)) { t.dispose(); digits.delete(v); } });
      const lo = Math.min(...tr.values), hi = Math.max(...tr.values);
      blocks = tr.values.map((v, id) => {
        const tall = hi === lo ? (BLOCK.low + BLOCK.high) / 2 : BLOCK.low + (BLOCK.high - BLOCK.low) * (v - lo) / (hi - lo), g = new THREE.Group(), u = dials();
        u.uBase.value.copy(HUE[0]); u.uH.value = tall;
        const body = new THREE.Mesh(plate(BLOCK.wide, BLOCK.wide, tall, BLOCK.corner, BLOCK.edge, EDGE + 1), skin(blockSkin, u));
        body.castShadow = body.receiveShadow = true;
        const ink = () => new THREE.MeshBasicMaterial({ map: numberTex(v), color: INK[0], transparent: true, depthWrite: false });
        const face = new THREE.Mesh(faceGeo, ink()), lid = new THREE.Mesh(lidGeo, ink()), foot = new THREE.Mesh(footGeo, footMat());
        face.position.set(0, tall - .255, half + .004); lid.position.y = tall + .004;
        face.renderOrder = lid.renderOrder = 4;
        foot.material.uniforms.uH.value = tall; foot.position.y = .008; foot.renderOrder = -1;
        g.add(foot, body, face, lid);
        live.add(g);
        const [level, drop, row, slot] = tr.steps[0].at[id];
        g.position.set(slot + .5, -drop * DROP, level * ROW + (row ? FRONT : BACK));
        return { g, u, body, face, lid, pad: foot.material, foot: foot.material.uniforms, h: tall, p0: V(), p1: V(), c0: HUE[0].clone(), c1: HUE[0], i0: INK[0].clone(), i1: INK[0], hop: 0, t0: 0, dur: 0 };
      });
      links.forEach(k => { k.to = -1; k.vis = k.v0 = 0; k.moved = false; k.dur = 0; });
      tips.count = beads.count = blocks.length; lg.setDrawRange(0, blocks.length * SEG * RAD * 6);
      tags.forEach(k => { k.on = false; k.el.style.opacity = 0; });
    }
    if (first) jump = true;
  }

  function show(i, dur) {
    const st = tr.steps[i], moving = [];
    idx = i;
    if (calm.matches) dur = 0;
    st.at.forEach(([level, drop, row, slot, lane], id) => {
      const b = blocks[id], z = row ? FRONT : BACK, on = tr.calls.find(c => c.level === level && slot >= c.lo && slot < c.lo + c.n) || tr.calls[0];
      b.p0.copy(b.g.position); b.c0.copy(b.u.uBase.value); b.c1 = HUE[lane]; b.i0.copy(b.face.material.color); b.i1 = INK[lane];
      b.p1.set(slot + .5, -drop * DROP, level * ROW + z);
      b.foot.uTint.value = HUE[lane];
      b.foot.uClip.value.set(on.lo - b.p1.x + GAP[0], on.lo + on.n - b.p1.x - GAP[0], GAP[1] - z, ROW - z - GAP[1]);       // its light stops at the edge of the sheet
      const far = b.p0.distanceTo(b.p1);
      b.hop = far > .02 ? .3 + Math.min(.9, far * .11) : 0;
      b.t0 = clock; b.dur = dur;
      if (b.hop) moving.push(b);
    });
    moving.sort((a, b) => a.p1.x - b.p1.x).forEach((b, k, m) => { b.t0 += dur * .6 * k / m.length; });      // a list walks, head first
    st.next.forEach((to, id) => {
      const k = links[id];
      k.moved = k.to !== to;
      if (k.moved) { if (k.vis < .05) k.end.copy(blocks[id].g.position).y += blocks[id].h; k.e0.copy(k.end); }
      k.to = to; k.v0 = k.vis; k.t0 = clock; k.dur = dur;
      k.stale = st.stale.includes(id);
    });
    setTags(st.tags, dur);
    const c = tr.calls[st.call], returned = i === c.end - 1 && c.parent && c.parent.level !== null;
    focus = returned ? blocks.filter((b, id) => st.at[id][0] === c.parent.level && st.at[id][3] >= c.lo && st.at[id][3] < c.lo + c.n).flatMap(b => [V(b.p1.x - .6, b.p1.y - .4, b.p1.z + .9), V(b.p1.x + .6, b.p1.y - .4, b.p1.z + .9), V(b.p1.x, b.p1.y + 2, b.p1.z - .4)])
      : c.level !== null ? corners(c, 2, .5) : sheets.filter(s => s.c.level === st.level).flatMap(s => corners(s.c, 2, .5));
  }

  function update(dt) {
    if (gone || !tr || !w || !h) return false;
    clock += dt;
    let busy = false;
    const st = tr.steps[idx], quickly = atOnce || calm.matches ? 1 : 1 - Math.exp(-dt * 7);
    const fade = (u, o) => { u.value = Math.abs(o - u.value) < .004 ? o : u.value + (o - u.value) * quickly; if (u.value !== o) busy = true; };
    atOnce = false;
    for (const s of sheets) {
      const { c } = s, begun = idx >= c.start, held = begun && idx < c.end, t = s.rise ? clamp((clock - s.t0) / s.rise) : 1;
      if (t < 1) busy = true;
      s.body.position.y = s.y - 2.4 * ((1 - t) ** 3);
      fade(s.u.uLit, begun ? 1 : 0);
      fade(s.u.uZone, held && idx >= c.zoneStart ? 1 : 0);
      fade(s.u.uAct, st.call === c.id ? 1 : held && tr.kind !== 'bottom' ? .4 : 0);
      s.veil.value = s.u.uLit.value;                  // a call that has not run is only an outline, so it casts no shadow yet
    }
    for (const b of blocks) {
      const t = b.dur ? clamp((clock - b.t0) / b.dur) : 1, e = ease(t), rise = b.hop * 4 * e * (1 - e);
      if (t < 1) busy = true;
      b.g.position.lerpVectors(b.p0, b.p1, e).y += rise;
      b.u.uBase.value.lerpColors(b.c0, b.c1, e);
      b.face.material.color.lerpColors(b.i0, b.i1, e); b.lid.material.color.copy(b.face.material.color);
      b.foot.uOn.value = t < 1 ? clamp(1 - rise * 6) * (b.hop ? ease(clamp(t * 3 - 2)) : 1) : 1;       // off while it is in the air
    }
    if (drawCamera(dt)) busy = true;
    if (drawLinks()) busy = true;
    if (drawTags(dt)) busy = true;
    gl.render(world, cam);
    return busy;
  }

  const fit = () => {
    w = stage.clientWidth; h = stage.clientHeight;
    if (!w || !h) return;
    gl.setSize(w, h, false);
    home.az = -clamp(.36 - (w / h - 1.7) * .2, .18, .36);
    if (!turned && !manual && !top) goal.az = home.az;
    jump = true;
    wake();
  };
  const watch = new ResizeObserver(fit);
  watch.observe(stage);
  fit();

  return {
    setTrace, show, update, dress, detail,
    listen(m, t, lost) { onManual = m; onTop = t; canvas.addEventListener('webglcontextrestored', () => { if (!gone) lost(); }); },   // the studio lives only in graphics memory
    reset() { manual = turned = top = false; Object.assign(goal, home); onManual(false); onTop(false); wake(); },
    flip() { top = !top; manual = turned = false; Object.assign(goal, top ? above : home); onManual(false); onTop(top); wake(); },
    shelf(px) { if (px !== under) { under = px; jump = true; wake(); } },
    camera() { return { ...view, az: goal.az, el: goal.el, manual, turned, top }; },
    setCamera(v) { for (const k in view) view[k] = goal[k] = v[k]; ({ manual, turned, top } = v); jump = !manual; },
    // compiles the shaders off the main thread, so the page keeps moving meanwhile
    async ready() {
      drawCamera(0);
      if (fine) { const small = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }); gl.setRenderTarget(small); gl.compile(world, cam); gl.setRenderTarget(null); small.dispose(); }   // the view through the blocks has its own versions
      gl.compile(world, cam);
      for (const end = performance.now() + 6000; performance.now() < end && !gone && !gl.info.programs.every(p => p.isReady());) await new Promise(r => setTimeout(r, 8));
    },
    dispose() { gone = true; watch.disconnect(); gl.dispose(); gl.forceContextLoss(); canvas.remove(); tagBox.remove(); }
  };
}
