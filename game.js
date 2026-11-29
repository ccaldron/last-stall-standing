// LAST STALL STANDING — a deeply stupid WebXR game.
// One file, no build step. three.js comes from a CDN via the import map in index.html.
import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';

/* ============================== helpers ============================== */
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const nowS = () => performance.now() / 1000;
const FWD = V(0, 0, -1);
const _o = V(), _d = V(), _c = V(), _v = V();
const head = V(0, 1.3, 0);

/* ============================== the writing ============================== */
const MISS = [
  'You aim like a toddler with a garden hose.',
  'My grandmother shoots better. She is a lamp.',
  'Is the headset on backwards?',
  'Even the flies are embarrassed for you.',
  'This is why your houseplants die.',
  'You paid five hundred dollars to be bad at this.',
  'Somewhere, a participation trophy is being engraved.',
  'Your family tree is a cactus. Everyone on it is a prick.',
  'Bold strategy: hitting nothing.',
  'The plungers are filing a complaint.',
  'You fight like a wet napkin.',
];
const PRAISE = [
  'Okay. That was almost competent.',
  'Do not get cocky, toilet goblin.',
  'A streak! Your parents remain unimpressed.',
  'Fine. You are the best at the worst thing.',
  'Peak performance. On a toilet. In public.',
];
const BOMB = [
  'The E P A has been notified.',
  'That one registered on a seismograph.',
  'Somewhere, a canary just fainted.',
  'Chemical warfare. Bold. Disgusting. Effective.',
  'The front row is now the back row.',
];
const HURT = {
  turd: ['A turd just outsmarted you.', 'Assaulted by your own lunch.', 'It came back. They always come back.'],
  phone: ['You are trending. Hashtag toilet guy.', 'Your boss just liked the video.', 'Your mother shared it. With commentary.'],
  gull: ['A seagull pooped on a pooping man. Poetry.', 'There is no ocean here. It came for you personally.'],
  coon: ['The raccoon took your last square. Good luck.', 'Robbed by a trash panda. On brand.'],
  hoa: ['H O A fine: four hundred dollars for unapproved pooping.', 'Violation 7 B: your butt is not an approved exterior color.'],
  ball: ['Direct hit. You are now mostly beige.', 'Catch! Oh. You did. With your face.'],
};
const WAVES = [
  { name: 'WAVE 1: THE TURDLINGS', intro: 'They are back. And they are angry.', dur: 32, spawns: { turd: 1.5 } },
  { name: 'WAVE 2: THE INFLUENCERS', intro: 'They want content. You are the content.', dur: 38, spawns: { turd: 2.4, phone: 1.8 } },
  { name: 'WAVE 3: DESERT SEAGULLS', intro: 'Seagulls. In a desert. Do not think about it.', dur: 42, spawns: { gull: 2.0, turd: 2.6, phone: 3.2 } },
  { name: 'WAVE 4: TRASH PANDAS + THE HOA', intro: 'The raccoons want your toilet paper. The H O A wants your soul.', dur: 46, spawns: { coon: 2.0, hoa: 7, gull: 3.5, turd: 3 } },
  { name: 'WAVE 5: TOTAL CRAPSTORM', intro: 'Everything at once. Like your digestive system.', dur: 50, spawns: { turd: 1.8, phone: 2.4, gull: 2.6, coon: 2.8, hoa: 8 } },
];
const BOSS_NAME = 'FINAL BOSS: LORD SKIDMARK THE UNWIPED';
const HARD_STOP = 570; // seconds. Nobody should do this for more than ten minutes.

/* ============================== renderer / scene ============================== */
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local-floor');
document.body.appendChild(renderer.domElement);
const vrBtn = VRButton.createButton(renderer);
document.body.appendChild(vrBtn);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffb347);
scene.fog = new THREE.Fog(0xffa25a, 35, 120);
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.05, 400);
camera.position.set(0, 1.3, 0);
scene.add(camera);
scene.add(new THREE.HemisphereLight(0xfff1dd, 0x9a6a44, 2.2));
const sun = new THREE.DirectionalLight(0xffe2b8, 2.0);
sun.position.set(-6, 10, -4);
scene.add(sun);

const lam = c => new THREE.MeshLambertMaterial({ color: c });
const M = {
  brown: lam(0x6b4423), dbrown: lam(0x452a13), white: lam(0xffffff), black: lam(0x151515), blue: lam(0x1e6fd9),
  gray: lam(0x8a8f98), green: lam(0x3f8f4a), orange: lam(0xff8c1a), red: lam(0xd62828), gold: lam(0xffd23f),
  wood: lam(0xc8a26a), sand: lam(0xd9a066), dark: lam(0x2a2140),
  redD: new THREE.MeshLambertMaterial({ color: 0xd62828, side: THREE.DoubleSide }),
  glow: new THREE.MeshBasicMaterial({ color: 0xffffff }),
};
const G = {
  sph: new THREE.SphereGeometry(1, 14, 10),
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 14),
  cone: new THREE.ConeGeometry(1, 1, 10),
  tor: new THREE.TorusGeometry(1, 0.08, 8, 24),
  dome: new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2),
  plane: new THREE.PlaneGeometry(1, 1),
};
function mesh(geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  return m;
}
function eye(r, x, y, z) {
  const g = new THREE.Group();
  g.add(mesh(G.sph, M.white, 0, 0, 0, r));
  g.add(mesh(G.sph, M.black, 0, 0, r * 0.75, r * 0.45));
  g.position.set(x, y, z);
  return g;
}
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { c, ctx, tex };
}
function wrap(ctx, text, x, y, maxW, lh) {
  const words = String(text).split(' ');
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, y); y += lh; line = w; } else line = t;
  }
  if (line) ctx.fillText(line, x, y);
  return y + lh;
}

/* ============================== state ============================== */
const S = {
  mode: 'title', wave: -1, phase: 'idle', phaseT: 0, total: 0, score: 0, dignity: 100, shots: 0, hits: 0,
  streak: 0, missStreak: 0, viewers: 40000, fartCD: 0, line: '', banner: '', lastNarr: -99, overT: 0,
  result: null, boss: null, timers: {},
};
let dirty = true, jT = 0, flash = 0, ringT = 0, btnWas = false, doorKey = '';
let enemies = [], plungers = [], parts = [];
const plungerPool = [], partPool = [];

/* ============================== world ============================== */
{ // sunset sky
  const s = makeCanvas(4, 256);
  const g = s.ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#1b0b3a'); g.addColorStop(0.3, '#6a2c91'); g.addColorStop(0.45, '#ff5e7e');
  g.addColorStop(0.51, '#ffb347'); g.addColorStop(1, '#ffb347');
  s.ctx.fillStyle = g; s.ctx.fillRect(0, 0, 4, 256);
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), new THREE.MeshBasicMaterial({ map: s.tex, side: THREE.BackSide, fog: false })));
  const disc = new THREE.Mesh(new THREE.CircleGeometry(16, 32), new THREE.MeshBasicMaterial({ color: 0xfff3b0, fog: false }));
  disc.position.set(-60, 22, -260); scene.add(disc);
}
const ground = new THREE.Mesh(new THREE.CircleGeometry(280, 40), M.sand);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

// the porta-potty (you are in it; the door is not)
scene.add(mesh(G.box, M.blue, 0, 1.15, 0.78, 1.56, 2.3, 0.06));
scene.add(mesh(G.box, M.blue, -0.78, 1.15, 0.43, 0.06, 2.3, 0.7));
scene.add(mesh(G.box, M.blue, 0.78, 1.15, 0.43, 0.06, 2.3, 0.7));
scene.add(mesh(G.cyl, M.white, 0, 0.21, 0.15, 0.24, 0.42, 0.24));
{ const seat = mesh(G.tor, M.white, 0, 0.44, 0.15, 0.25, 0.25, 0.6); seat.rotation.x = Math.PI / 2; scene.add(seat); }
scene.add(mesh(G.box, M.white, 0, 0.62, 0.6, 0.5, 0.45, 0.18));
{ const tp = mesh(G.cyl, M.white, 0.7, 0.95, 0.35, 0.07, 0.12, 0.07); tp.rotation.z = Math.PI / 2; scene.add(tp); }

// cacti, tents, a stage, a ferris wheel, and 270 people who paid to watch this
function cactus(x, z, s) {
  const g = new THREE.Group();
  g.add(mesh(G.cyl, M.green, 0, 1.3 * s, 0, 0.3 * s, 2.6 * s, 0.3 * s));
  g.add(mesh(G.sph, M.green, 0, 2.6 * s, 0, 0.3 * s));
  g.add(mesh(G.box, M.green, 0.45 * s, 1.2 * s, 0, 0.6 * s, 0.26 * s, 0.26 * s));
  g.add(mesh(G.cyl, M.green, 0.75 * s, 1.65 * s, 0, 0.15 * s, 1.0 * s, 0.15 * s));
  g.add(mesh(G.box, M.green, -0.4 * s, 1.6 * s, 0, 0.5 * s, 0.24 * s, 0.24 * s));
  g.add(mesh(G.cyl, M.green, -0.65 * s, 1.95 * s, 0, 0.14 * s, 0.8 * s, 0.14 * s));
  g.position.set(x, 0, z); g.rotation.y = rand(0, 6.28);
  scene.add(g);
}
for (let i = 0; i < 16; i++) { const a = rand(0, 6.28), r = rand(48, 95); cactus(Math.sin(a) * r, Math.cos(a) * r, rand(0.8, 1.9)); }
const TENT = [0xff3fa4, 0x3fd0ff, 0xffe14d, 0x7dffb0, 0xff7a3f];
for (let i = 0; i < 10; i++) {
  const a = rand(1.2, 2.6) * (i % 2 ? 1 : -1), r = rand(30, 55);
  scene.add(mesh(G.cone, lam(pick(TENT)), Math.sin(a) * r, 1.6, -Math.cos(a) * r, 2.6, 3.2, 2.6));
}
scene.add(mesh(G.box, M.dark, 0, 0.9, -62, 22, 1.8, 7));
scene.add(mesh(G.box, M.dark, 0, 6, -65, 22, 9, 0.6));
scene.add(mesh(G.box, M.black, -9.5, 3.4, -60, 2.2, 3.4, 2));
scene.add(mesh(G.box, M.black, 9.5, 3.4, -60, 2.2, 3.4, 2));
const stageLights = [];
for (let i = 0; i < 7; i++) {
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
  scene.add(mesh(G.sph, m, -9 + i * 3, 10.4, -64, 0.55));
  stageLights.push(m);
}
const wheel = new THREE.Group();
wheel.add(mesh(G.tor, lam(0xff3fa4), 0, 0, 0, 9));
for (let i = 0; i < 4; i++) { const sp = mesh(G.box, M.white, 0, 0, 0, 18, 0.2, 0.2); sp.rotation.z = i * Math.PI / 4; wheel.add(sp); }
wheel.position.set(-38, 11, -52);
scene.add(wheel);
scene.add(mesh(G.box, M.gray, -38, 5.5, -52.6, 0.5, 11, 0.5));

const crowds = [];
{
  const dummy = new THREE.Object3D(), col = new THREE.Color();
  for (let k = 0; k < 3; k++) {
    const im = new THREE.InstancedMesh(G.sph, new THREE.MeshLambertMaterial({ color: 0xffffff }), 90);
    for (let i = 0; i < 90; i++) {
      const a = rand(-1.5, 1.5), r = rand(32, 52);
      dummy.position.set(Math.sin(a) * r, 0.8, -Math.cos(a) * r);
      dummy.scale.set(0.35, 0.85, 0.35);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
      im.setColorAt(i, col.setHSL(Math.random(), 0.8, 0.6));
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.frustumCulled = false;
    scene.add(im);
    crowds.push(im);
  }
}

/* ============================== screens ============================== */
const J = makeCanvas(1024, 400); // the festival jumbotron, broadcasting your shame
const jumbo = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.5), new THREE.MeshBasicMaterial({ map: J.tex, fog: false }));
jumbo.position.set(0, 5.4, -15);
jumbo.rotation.x = 0.22;
scene.add(jumbo);
{ const back = mesh(G.box, M.black, 0, 5.4, -15.2, 9.4, 3.9, 0.2); back.rotation.x = 0.22; scene.add(back); }
scene.add(mesh(G.cyl, M.gray, -4.4, 2, -15.3, 0.12, 4, 0.12));
scene.add(mesh(G.cyl, M.gray, 4.4, 2, -15.3, 0.12, 4, 0.12));

const D = makeCanvas(256, 512); // the fallen door, now your dashboard
const door = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.9), new THREE.MeshBasicMaterial({ map: D.tex }));
door.position.set(0, 0.03, -1.75);
door.rotation.x = -Math.PI / 2;
scene.add(door);

function bar(c, x, y, w, h, f, label, color) {
  c.fillStyle = '#000'; c.fillRect(x, y, w, h);
  c.fillStyle = color; c.fillRect(x + 4, y + 4, Math.max(0, (w - 8) * Math.max(0, Math.min(1, f))), h - 8);
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold ' + Math.round(h * 0.6) + 'px Arial, sans-serif';
  c.fillText(label, x + w / 2, y + h / 2 + 1);
}
function drawJumbo() {
  const c = J.ctx, W = 1024, H = 400;
  c.fillStyle = '#14062b'; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#ff3fa4'; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const blink = Math.floor(nowS() * 2) % 2 === 0;
  if (S.mode === 'title') {
    c.fillStyle = '#ffe14d'; c.font = '900 88px Impact, "Arial Black", sans-serif'; c.fillText('LAST STALL STANDING', W / 2, 78);
    c.fillStyle = '#fff'; c.font = 'bold 29px Arial, sans-serif';
    c.fillText('You ate gas-station sushi at a desert music festival.', W / 2, 156);
    c.fillText('The porta-potty door just fell off. 40,000 people are watching.', W / 2, 196);
    c.fillStyle = '#7dffb0'; c.fillText('HOLD TRIGGER: plungers      GRIP or A/B/X/Y: FART BOMB', W / 2, 258);
    c.fillStyle = blink ? '#ff3fa4' : '#fff'; c.font = '900 42px Impact, "Arial Black", sans-serif';
    c.fillText('PULL TRIGGER TO DEFEND YOUR DIGNITY', W / 2, 332);
  } else if (S.mode === 'playing') {
    c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(42, 44, 12, 0, 6.3); c.fill();
    c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = 'bold 26px Arial, sans-serif';
    c.fillText('LIVE   ' + Math.floor(S.viewers).toLocaleString('en-US') + ' watching', 64, 45);
    c.textAlign = 'right'; c.fillStyle = '#ffe14d'; c.font = '900 40px Impact, "Arial Black", sans-serif';
    c.fillText('SCORE ' + S.score, W - 32, 45);
    c.textAlign = 'center'; c.fillStyle = '#7dffb0'; c.font = '900 44px Impact, "Arial Black", sans-serif';
    c.fillText(S.banner, W / 2, 108);
    c.fillStyle = '#fff'; c.font = 'italic bold 34px Georgia, serif';
    wrap(c, S.line, W / 2, 178, W - 120, 42);
    if (S.boss && !S.boss.dead) bar(c, 180, 262, W - 360, 30, S.boss.hp / S.boss.maxHp, 'LORD SKIDMARK', '#8a4f1d');
    bar(c, 60, 312, W - 120, 50, S.dignity / 100, 'DIGNITY ' + Math.ceil(S.dignity) + '%', S.dignity > 50 ? '#22a559' : S.dignity > 25 ? '#d98a00' : '#d62828');
  } else {
    const r = S.result || {};
    c.fillStyle = r.win ? '#7dffb0' : '#ff5e7e'; c.font = '900 46px Impact, "Arial Black", sans-serif'; c.fillText(r.head || '', W / 2, 58);
    c.fillStyle = '#ffe14d'; c.font = '900 58px Impact, "Arial Black", sans-serif'; c.fillText('RANK: ' + (r.rank || ''), W / 2, 136);
    c.fillStyle = '#fff'; c.font = 'bold 30px Arial, sans-serif';
    c.fillText('Score ' + S.score + '     Dignity ' + Math.ceil(S.dignity) + '%     Seen by ' + Math.floor(S.viewers).toLocaleString('en-US'), W / 2, 206);
    c.font = 'italic bold 30px Georgia, serif'; c.fillText(r.roast || '', W / 2, 262);
    if (S.overT > 3) { c.fillStyle = blink ? '#ff3fa4' : '#fff'; c.font = '900 38px Impact, "Arial Black", sans-serif'; c.fillText('PULL TRIGGER TO RELIVE YOUR SHAME', W / 2, 338); }
  }
  J.tex.needsUpdate = true;
}
function drawDoor() {
  const c = D.ctx;
  c.fillStyle = '#1e6fd9'; c.fillRect(0, 0, 256, 512);
  c.strokeStyle = '#0d47a1'; c.lineWidth = 8; c.strokeRect(8, 8, 240, 496);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#d62828'; c.fillRect(48, 28, 160, 44);
  c.fillStyle = '#fff'; c.font = 'bold 26px Arial, sans-serif'; c.fillText('OCCUPIED', 128, 51);
  c.font = 'bold 30px Arial, sans-serif'; c.fillText('DIGNITY', 128, 120);
  c.font = '900 84px Impact, "Arial Black", sans-serif'; c.fillStyle = S.dignity > 25 ? '#fff' : '#ffb3b3';
  c.fillText(Math.ceil(S.dignity) + '%', 128, 192);
  bar(c, 28, 248, 200, 30, S.dignity / 100, '', '#7dffb0');
  c.fillStyle = '#fff'; c.font = 'bold 28px Arial, sans-serif'; c.fillText('FART BOMB', 128, 340);
  const ready = S.fartCD <= 0;
  c.fillStyle = ready ? '#7dffb0' : '#ffe14d'; c.font = '900 50px Impact, "Arial Black", sans-serif';
  c.fillText(ready ? 'READY' : Math.ceil(S.fartCD) + 's', 128, 398);
  c.fillStyle = '#fff'; c.font = 'bold 20px Arial, sans-serif'; c.fillText(ready ? 'grip / A B X Y' : 'reloading beans', 128, 446);
  D.tex.needsUpdate = true;
}

/* ============================== audio (all synthesized, all farts) ============================== */
let AC = null, master = null, noiseBuf = null, nextNote = 0, step = 0;
function initAudio() {
  try {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    AC = new Ctor();
    master = AC.createGain(); master.gain.value = 0.55; master.connect(AC.destination);
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { AC = null; }
}
function fart(dur = 0.4, pitch = 80, vol = 0.5) {
  if (!AC) return;
  const t = AC.currentTime;
  const o = AC.createOscillator(); o.type = 'sawtooth';
  o.frequency.setValueAtTime(pitch * rand(0.9, 1.2), t);
  o.frequency.exponentialRampToValueAtTime(pitch * rand(0.45, 0.7), t + dur);
  const lfo = AC.createOscillator(); lfo.frequency.value = rand(18, 36);
  const lg = AC.createGain(); lg.gain.value = pitch * 0.25;
  lfo.connect(lg); lg.connect(o.frequency);
  const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; f.Q.value = 3;
  const g = AC.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f); f.connect(g); g.connect(master);
  o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
}
function noise(dur, f0, f1, vol) {
  if (!AC) return;
  const t = AC.currentTime;
  const src = AC.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  const f = AC.createBiquadFilter(); f.type = 'lowpass';
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = AC.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(master);
  src.start(t); src.stop(t + dur + 0.05);
}
function blip(freq, dur, type = 'square', vol = 0.2, endFreq = 0, delay = 0) {
  if (!AC) return;
  const t = AC.currentTime + delay;
  const o = AC.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
  const g = AC.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.03);
}
const sfx = {
  pfft() { fart(0.12, rand(140, 210), 0.22); },
  splat() { noise(0.18, 1400, 200, 0.45); fart(0.16, rand(60, 95), 0.3); },
  thunk() { blip(170, 0.07, 'square', 0.2, 90); },
  hurt() { blip(240, 0.4, 'sawtooth', 0.3, 60); noise(0.25, 700, 100, 0.3); },
  bomb() { fart(1.7, 52, 0.95); noise(1.3, 900, 70, 0.45); },
  dud() { fart(0.09, 320, 0.15); },
  fanfare() { [392, 523, 659, 784].forEach((f, i) => blip(f, 0.18, 'square', 0.14, 0, i * 0.12)); },
  flush() { noise(2.4, 2600, 140, 0.5); blip(320, 2.0, 'sine', 0.1, 50); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => blip(f, 0.22, 'square', 0.16, 0, i * 0.14)); fart(1.2, 70, 0.6); },
};
// oom-pah tuba loop, because of course
const BARS = [[98, 147, [392, 494]], [98, 147, [392, 494]], [131, 98, [523, 659]], [147, 110, [587, 740]]];
function music() {
  if (!AC || S.mode !== 'playing') return;
  if (nextNote < AC.currentTime) nextNote = AC.currentTime + 0.05;
  while (nextNote < AC.currentTime + 0.15) {
    const b = BARS[(step >> 2) % 4], s = step % 4, d = nextNote - AC.currentTime;
    if (s === 0) blip(b[0], 0.2, 'triangle', 0.22, 0, d);
    else if (s === 2) blip(b[1], 0.2, 'triangle', 0.22, 0, d);
    else b[2].forEach(f => blip(f, 0.07, 'square', 0.03, 0, d));
    step++;
    nextNote += S.phase === 'boss' ? 0.16 : 0.21;
  }
}
function say(t) {
  try {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.rate = 1.05; u.pitch = 0.7; u.volume = 1;
    window.speechSynthesis.speak(u);
  } catch (e) { /* silence is also an insult */ }
}
function narrate(t, force) {
  const n = nowS();
  if (!force && n - S.lastNarr < 3.2) return;
  S.lastNarr = n; S.line = t; dirty = true;
  say(t);
}

/* ============================== particles / effects ============================== */
const PMAT = {
  brown: new THREE.MeshBasicMaterial({ color: 0x6b4423 }), white: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  gray: new THREE.MeshBasicMaterial({ color: 0x8a8f98 }), green: new THREE.MeshBasicMaterial({ color: 0x9be564 }),
  gold: new THREE.MeshBasicMaterial({ color: 0xffd23f }),
};
function burst(pos, col, n = 10, spd = 4) {
  for (let i = 0; i < n && parts.length < 320; i++) {
    const m = partPool.pop() || new THREE.Mesh(G.sph, PMAT.brown);
    m.material = PMAT[col] || PMAT.brown;
    m.scale.setScalar(rand(0.04, 0.12));
    m.position.copy(pos);
    m.userData.v = (m.userData.v || V()).set(rand(-1, 1), rand(0.2, 1.6), rand(-1, 1)).multiplyScalar(spd * rand(0.4, 1));
    m.userData.life = rand(0.5, 1.1);
    scene.add(m);
    parts.push(m);
  }
}
const flashMat = new THREE.MeshBasicMaterial({ color: 0x7a3b10, transparent: true, opacity: 0, side: THREE.BackSide, depthTest: false, depthWrite: false, fog: false });
const flashMesh = mesh(G.sph, flashMat, 0, 0, 0, 0.4);
flashMesh.renderOrder = 999; flashMesh.frustumCulled = false; flashMesh.visible = false;
camera.add(flashMesh);
const ringMat = new THREE.MeshBasicMaterial({ color: 0x9be564, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, fog: false });
const ring = mesh(G.sph, ringMat, 0, 1, 0, 1);
ring.visible = false;
scene.add(ring);

/* ============================== enemies ============================== */
const phoneTex = makeCanvas(128, 256);
{ const c = phoneTex.ctx; c.fillStyle = '#3fd0ff'; c.fillRect(0, 0, 128, 256); c.fillStyle = '#d62828'; c.fillRect(14, 16, 100, 40);
  c.fillStyle = '#fff'; c.font = 'bold 30px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LIVE', 64, 37);
  c.fillStyle = '#14062b'; c.font = 'bold 20px Arial, sans-serif'; c.fillText('#ToiletGuy', 64, 130); c.fillText('lol', 64, 170); c.fillText('LOL', 64, 205); }
const phoneMat = new THREE.MeshBasicMaterial({ map: phoneTex.tex });
const hoaTex = makeCanvas(256, 320);
{ const c = hoaTex.ctx; c.fillStyle = '#fffbe8'; c.fillRect(0, 0, 256, 320); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#d62828'; c.font = '900 40px Impact, "Arial Black", sans-serif'; c.fillText('NOTICE OF', 128, 50); c.fillText('VIOLATION', 128, 96);
  c.fillStyle = '#111'; c.font = 'bold 22px Arial, sans-serif'; c.fillText('Unapproved pooping', 128, 160); c.fillText('Butt: wrong beige', 128, 194);
  c.fillText('Fine: $400', 128, 228); c.font = 'italic 18px Georgia, serif'; c.fillText('- your H.O.A.', 128, 284); }
const hoaMat = new THREE.MeshBasicMaterial({ map: hoaTex.tex });

const DEF = {
  turd: { hp: 1, r: 0.5, cy: 0.45, speed: 2.0, dmg: 8, score: 100, col: 'brown' },
  phone: { hp: 1, r: 0.52, cy: 0, speed: 2.3, dmg: 12, score: 150, col: 'white' },
  gull: { hp: 1, r: 0.58, cy: 0, speed: 4.2, dmg: 10, score: 200, col: 'white' },
  coon: { hp: 2, r: 0.52, cy: 0.4, speed: 3.3, dmg: 6, score: 250, col: 'gray' },
  hoa: { hp: 4, r: 0.68, cy: 0, speed: 1.1, dmg: 20, score: 500, col: 'white' },
  ball: { hp: 1, r: 0.48, cy: 0, speed: 6, dmg: 8, score: 50, col: 'brown' },
  boss: { hp: 160, r: 2.15, cy: 1.9, speed: 0.9, dmg: 0, score: 5000, col: 'brown' },
};
const BUILD = {
  turd() {
    const g = new THREE.Group();
    g.add(mesh(G.sph, M.brown, 0, 0.22, 0, 0.36, 0.26, 0.36));
    g.add(mesh(G.sph, M.brown, 0, 0.5, 0, 0.27, 0.2, 0.27));
    g.add(mesh(G.sph, M.brown, 0, 0.72, 0, 0.18, 0.14, 0.18));
    g.add(mesh(G.cone, M.brown, 0, 0.9, 0, 0.09, 0.2, 0.09));
    g.add(eye(0.09, -0.12, 0.52, 0.2)); g.add(eye(0.09, 0.12, 0.52, 0.2));
    const b1 = mesh(G.box, M.black, -0.12, 0.64, 0.26, 0.16, 0.035, 0.03); b1.rotation.z = -0.5; g.add(b1);
    const b2 = mesh(G.box, M.black, 0.12, 0.64, 0.26, 0.16, 0.035, 0.03); b2.rotation.z = 0.5; g.add(b2);
    return g;
  },
  phone() {
    const g = new THREE.Group();
    g.add(mesh(G.box, M.black, 0, 0, 0, 0.34, 0.62, 0.05));
    g.add(mesh(G.plane, phoneMat, 0, 0, 0.03, 0.3, 0.56, 1));
    const rg = mesh(G.tor, M.glow, 0, 0, -0.02, 0.5); g.add(rg); g.userData.ring = rg;
    g.add(mesh(G.cyl, M.gray, 0, -0.66, 0, 0.02, 0.7, 0.02));
    return g;
  },
  gull() {
    const g = new THREE.Group();
    g.add(mesh(G.sph, M.white, 0, 0, 0, 0.22, 0.18, 0.42));
    g.add(mesh(G.sph, M.white, 0, 0.13, 0.36, 0.13));
    const beak = mesh(G.cone, M.orange, 0, 0.11, 0.54, 0.05, 0.16, 0.05); beak.rotation.x = Math.PI / 2; g.add(beak);
    g.add(mesh(G.sph, M.black, -0.07, 0.18, 0.45, 0.025)); g.add(mesh(G.sph, M.black, 0.07, 0.18, 0.45, 0.025));
    const wl = new THREE.Group(); wl.position.x = -0.18; wl.add(mesh(G.box, M.white, -0.32, 0, 0, 0.64, 0.03, 0.26)); g.add(wl);
    const wr = new THREE.Group(); wr.position.x = 0.18; wr.add(mesh(G.box, M.white, 0.32, 0, 0, 0.64, 0.03, 0.26)); g.add(wr);
    g.userData.wl = wl; g.userData.wr = wr;
    return g;
  },
  coon() {
    const g = new THREE.Group();
    g.add(mesh(G.sph, M.gray, 0, 0.3, 0, 0.28, 0.26, 0.42));
    g.add(mesh(G.sph, M.gray, 0, 0.52, 0.36, 0.2));
    g.add(mesh(G.box, M.black, 0, 0.55, 0.52, 0.34, 0.09, 0.08));
    g.add(mesh(G.sph, M.white, -0.08, 0.55, 0.56, 0.035)); g.add(mesh(G.sph, M.white, 0.08, 0.55, 0.56, 0.035));
    g.add(mesh(G.cone, M.gray, -0.13, 0.72, 0.34, 0.06, 0.12, 0.06)); g.add(mesh(G.cone, M.gray, 0.13, 0.72, 0.34, 0.06, 0.12, 0.06));
    g.add(mesh(G.sph, M.black, 0, 0.46, 0.56, 0.04));
    const tail = mesh(G.cyl, M.black, 0, 0.45, -0.5, 0.07, 0.5, 0.07); tail.rotation.x = -0.8; g.add(tail);
    const roll = mesh(G.cyl, M.white, 0, 0.68, 0, 0.12, 0.16, 0.12); roll.rotation.z = Math.PI / 2; g.add(roll);
    return g;
  },
  hoa() {
    const g = new THREE.Group();
    g.add(mesh(G.box, M.dbrown, 0, 0, 0, 0.8, 1.05, 0.05));
    g.add(mesh(G.plane, hoaMat, 0, -0.04, 0.03, 0.7, 0.9, 1));
    g.add(mesh(G.box, M.gray, 0, 0.5, 0.04, 0.3, 0.12, 0.06));
    g.add(eye(0.1, -0.16, 0.72, 0.05)); g.add(eye(0.1, 0.16, 0.72, 0.05));
    const tie = mesh(G.cone, M.red, 0, -0.72, 0.03, 0.09, 0.35, 0.03); tie.rotation.z = Math.PI; g.add(tie);
    return g;
  },
  ball() {
    const g = new THREE.Group();
    g.add(mesh(G.sph, M.brown, 0, 0, 0, 0.3));
    g.add(mesh(G.sph, M.dbrown, 0.15, 0.1, 0.1, 0.18));
    return g;
  },
  boss() {
    const g = new THREE.Group();
    g.add(mesh(G.sph, M.brown, 0, 0.9, 0, 1.75, 1.1, 1.75));
    g.add(mesh(G.sph, M.brown, 0, 1.95, 0, 1.3, 0.85, 1.3));
    g.add(mesh(G.sph, M.brown, 0, 2.8, 0, 0.9, 0.6, 0.9));
    g.add(mesh(G.sph, M.brown, 0, 3.4, 0, 0.5, 0.38, 0.5));
    g.add(eye(0.36, -0.5, 2.1, 1.05)); g.add(eye(0.36, 0.5, 2.1, 1.05));
    const b1 = mesh(G.box, M.black, -0.5, 2.58, 1.2, 0.7, 0.13, 0.12); b1.rotation.z = -0.45; g.add(b1);
    const b2 = mesh(G.box, M.black, 0.5, 2.58, 1.2, 0.7, 0.13, 0.12); b2.rotation.z = 0.45; g.add(b2);
    g.add(mesh(G.box, M.black, 0, 1.25, 1.62, 1.0, 0.16, 0.2));
    g.add(mesh(G.box, M.white, -0.25, 1.3, 1.7, 0.16, 0.14, 0.08)); g.add(mesh(G.box, M.white, 0.25, 1.3, 1.7, 0.16, 0.14, 0.08));
    g.add(mesh(G.cyl, M.gold, 0, 3.85, 0, 0.45, 0.3, 0.45));
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; g.add(mesh(G.cone, M.gold, Math.sin(a) * 0.38, 4.12, Math.cos(a) * 0.38, 0.1, 0.3, 0.1)); }
    return g;
  },
};
function center(e) { return _c.copy(e.mesh.position).setY(e.mesh.position.y + e.cy); }
function spawn(type, at) {
  const xr = renderer.xr.isPresenting;
  const hf = Math.atan(Math.tan(37.5 * Math.PI / 180) * camera.aspect) * 0.85;
  const arc = xr ? 72 * Math.PI / 180 : Math.min(40 * Math.PI / 180, hf);
  const a = rand(-arc, arc), d = rand(22, 26);
  const e = Object.assign({ type, t: 0, seed: rand(0, 6.28), hitT: 0, dead: false, dive: false, vel: null, spawnT: 3, shootT: 5 }, DEF[type]);
  e.speed *= rand(0.85, 1.2);
  e.mesh = BUILD[type]();
  if (at) e.mesh.position.copy(at);
  else if (type === 'boss') e.mesh.position.set(0, 0, -32);
  else e.mesh.position.set(Math.sin(a) * d, 0, -Math.cos(a) * d);
  if (type === 'gull') e.mesh.position.y = rand(5.5, 7.5);
  if (type === 'phone' || type === 'hoa') e.mesh.position.y = 1.5;
  if (type === 'boss') { if (!xr) e.hp = 90; e.maxHp = e.hp; e.speed = 0.9; S.boss = e; }
  scene.add(e.mesh);
  enemies.push(e);
  return e;
}
function damage(e, n) {
  if (e.dead) return;
  e.hp -= n; e.hitT = 0.15;
  if (e.hp <= 0) kill(e);
  else { sfx.thunk(); burst(center(e), e.col, 4, 3); if (e.type === 'boss') dirty = true; }
}
function kill(e) {
  if (e.dead) return;
  e.dead = true;
  scene.remove(e.mesh);
  S.score += e.score; S.streak++;
  const big = e.type === 'boss';
  burst(center(e), e.col, big ? 70 : 12, big ? 10 : 4.5);
  if (big) burst(center(e), 'gold', 30, 8);
  sfx.splat();
  if (S.streak % 10 === 0) narrate(pick(PRAISE));
  dirty = true;
  if (big) { S.boss = null; S.score += Math.ceil(S.dignity) * 50; sfx.win(); finish(true, 'WIN'); }
}
function hurt(e) {
  if (e.dead) return;
  e.dead = true;
  scene.remove(e.mesh);
  S.dignity = Math.max(0, S.dignity - e.dmg);
  S.streak = 0; flash = 0.7;
  if (e.type === 'phone') S.viewers += Math.floor(rand(5000, 90000));
  sfx.hurt();
  burst(center(e), e.col, 8, 3);
  narrate(pick(HURT[e.type] || HURT.turd));
  dirty = true;
  if (S.dignity <= 0) finish(false, 'DIGNITY');
}
function updEnemy(e, dt, xr) {
  e.t += dt; e.hitT -= dt;
  const m = e.mesh, p = m.position;
  const d = Math.hypot(p.x, p.z) || 1, ux = -p.x / d, uz = -p.z / d;
  const wob = Math.sin(e.t * 2.5 + e.seed);
  switch (e.type) {
    case 'turd':
      p.x += ux * e.speed * dt; p.z += uz * e.speed * dt;
      p.y = Math.abs(Math.sin(e.t * 7 + e.seed)) * 0.3;
      m.lookAt(0, p.y, 0); m.rotateZ(Math.sin(e.t * 7) * 0.15);
      break;
    case 'coon':
      p.x += (ux * e.speed - uz * wob * 2.4) * dt; p.z += (uz * e.speed + ux * wob * 2.4) * dt;
      p.y = Math.abs(Math.sin(e.t * 11)) * 0.12;
      m.lookAt(0, p.y, 0);
      break;
    case 'phone':
      p.x += (ux * e.speed - uz * wob * 1.2) * dt; p.z += (uz * e.speed + ux * wob * 1.2) * dt;
      p.y = 1.5 + Math.sin(e.t * 1.8 + e.seed) * 0.4;
      m.lookAt(head); m.userData.ring.rotation.z += dt * 3;
      break;
    case 'hoa':
      p.x += ux * e.speed * dt; p.z += uz * e.speed * dt;
      p.y = 1.4 + Math.sin(e.t * 1.5 + e.seed) * 0.12;
      m.lookAt(head); m.rotateZ(Math.sin(e.t * 3) * 0.08);
      break;
    case 'gull': {
      const f = Math.sin(e.t * 16) * 0.7;
      m.userData.wl.rotation.z = f; m.userData.wr.rotation.z = -f;
      if (d > 9 && !e.dive) { p.x += ux * e.speed * dt; p.z += uz * e.speed * dt; p.y += Math.sin(e.t * 3) * dt * 0.8; }
      else {
        e.dive = true;
        _v.copy(head).sub(p);
        const L = _v.length() || 1;
        p.addScaledVector(_v, e.speed * 1.25 * dt / L);
        if (L < 0.75) { hurt(e); return; }
      }
      m.lookAt(head);
      return;
    }
    case 'ball':
      if (!e.vel) e.vel = head.clone().sub(p).normalize().multiplyScalar(e.speed);
      p.addScaledVector(e.vel, dt); m.rotation.x += dt * 6;
      if (p.distanceTo(head) < 0.7) hurt(e);
      else if (p.z > 3 || p.y < 0) { e.dead = true; scene.remove(m); }
      return;
    case 'boss':
      if (d > 9) { p.x += ux * e.speed * dt; p.z += uz * e.speed * dt; }
      p.y = Math.abs(Math.sin(e.t * 2.2)) * 0.35;
      m.lookAt(0, p.y, 0); m.rotateZ(Math.sin(e.t * 2.2) * 0.06);
      m.scale.setScalar(1 + Math.max(0, e.hitT) * 0.5);
      e.spawnT -= dt;
      if (e.spawnT <= 0) { e.spawnT = xr ? 2.2 : 3.4; spawn(Math.random() < 0.7 ? 'turd' : 'coon', V(p.x + rand(-4, 4), 0, p.z + rand(0.5, 2.5))); }
      e.shootT -= dt;
      if (e.shootT <= 0) { e.shootT = xr ? 2.6 : 3.8; spawn('ball', V(p.x, 2.7, p.z + 1.8)); fart(0.3, 110, 0.4); }
      return;
  }
  m.scale.setScalar(1 + Math.max(0, e.hitT) * 1.2);
  if (d < 1.0) hurt(e);
}

/* ============================== weapons ============================== */
function mkPlunger() {
  const g = new THREE.Group();
  const stick = mesh(G.cyl, M.wood, 0, 0, 0.2, 0.014, 0.4, 0.014); stick.rotation.x = Math.PI / 2; g.add(stick);
  const cup = mesh(G.dome, M.redD, 0, 0, 0.02, 0.08); cup.rotation.x = Math.PI / 2; g.add(cup);
  return g;
}
function mkLauncher() {
  const g = new THREE.Group();
  const barrel = mesh(G.cyl, M.gray, 0, 0, -0.12, 0.04, 0.3, 0.04); barrel.rotation.x = Math.PI / 2; g.add(barrel);
  g.add(mesh(G.box, M.black, 0, -0.07, 0.02, 0.04, 0.12, 0.05));
  const cup = mesh(G.dome, M.redD, 0, 0, -0.27, 0.06); cup.rotation.x = Math.PI / 2; g.add(cup);
  const laser = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([V(0, 0, -0.3), V(0, 0, -7)]),
    new THREE.LineBasicMaterial({ color: 0xfff27a, transparent: true, opacity: 0.45 }));
  g.add(laser);
  return g;
}
function shoot(o, d) {
  const p = plungerPool.pop() || mkPlunger();
  p.position.copy(o);
  p.quaternion.setFromUnitVectors(FWD, d);
  p.userData.v = (p.userData.v || V()).copy(d).multiplyScalar(26);
  p.userData.life = 1.5; p.userData.dead = false;
  scene.add(p);
  plungers.push(p);
  S.shots++;
  sfx.pfft();
}
function fartBomb() {
  if (S.mode !== 'playing') return;
  if (S.fartCD > 0) { sfx.dud(); return; }
  S.fartCD = 12; ringT = 0.8; ring.visible = true;
  sfx.bomb();
  narrate(pick(BOMB), true);
  for (const e of enemies.slice()) {
    if (e.dead) continue;
    if (e.type === 'boss') damage(e, 25);
    else if (e.mesh.position.distanceTo(head) < 12) kill(e);
  }
}

/* ============================== flow ============================== */
const overlay = document.getElementById('overlay');
function clearField() {
  for (const e of enemies) if (!e.dead) { e.dead = true; scene.remove(e.mesh); }
  S.boss = null;
}
function toTitle() { clearField(); S.mode = 'title'; S.phase = 'idle'; dirty = true; }
function nextWave() {
  S.wave++; S.phase = 'intro'; S.phaseT = 0;
  if (S.wave < WAVES.length) {
    const w = WAVES[S.wave];
    S.banner = w.name; S.timers = {};
    for (const k in w.spawns) S.timers[k] = rand(0.2, w.spawns[k]);
    narrate(w.intro, true);
  } else {
    S.banner = BOSS_NAME;
    narrate('He is everything you ever flushed. And he remembers.', true);
  }
  sfx.fanfare();
  dirty = true;
}
function start() {
  Object.assign(S, { mode: 'playing', wave: -1, total: 0, score: 0, dignity: 100, shots: 0, hits: 0, streak: 0, missStreak: 0,
    viewers: 40000, fartCD: 0, result: null, boss: null, overT: 0 });
  clearField();
  if (overlay) overlay.style.display = 'none';
  nextWave();
}
function tryStart() {
  initAudio();
  if (S.mode === 'title' || (S.mode === 'over' && S.overT > 3)) start();
}
function finish(win, why) {
  if (S.mode !== 'playing') return;
  S.mode = 'over'; S.overT = 0;
  clearField();
  const acc = S.shots ? Math.round(100 * S.hits / S.shots) : 0;
  let rank;
  if (win) rank = S.dignity >= 70 ? 'ADMIRAL OF THE POOP DECK' : S.dignity >= 35 ? 'DUKE OF DOOKIE' : 'BARELY-WIPED SURVIVOR';
  else rank = S.wave >= 5 ? 'SKIDMARK LIEUTENANT' : S.wave >= 3 ? 'HUMAN WET WIPE' : S.wave >= 1 ? 'PROFESSIONAL DISAPPOINTMENT' : 'FLUSHED ON ARRIVAL';
  const headline = win ? 'YOU SURVIVED. BARELY.' : why === 'TIME' ? "TIME'S UP. THE FESTIVAL LEFT WITHOUT YOU." : 'DIGNITY: 0%. YOU ARE A MEME NOW.';
  const roast = acc < 25 ? 'Accuracy ' + acc + '%. A blindfolded goat does better.'
    : acc < 50 ? 'Accuracy ' + acc + '%. Mediocre, like your life choices.'
    : 'Accuracy ' + acc + '%. Great aim. Still pooped in public.';
  S.result = { win, head: headline, rank, roast };
  if (!win) sfx.flush();
  narrate((win ? 'You win. ' : 'You lose. ') + 'Your rank: ' + rank.toLowerCase() + '. ' + roast, true);
  dirty = true;
}

/* ============================== input ============================== */
const hands = [];
for (let i = 0; i < 2; i++) {
  const c = renderer.xr.getController(i);
  c.userData.firing = false; c.userData.cool = 0;
  c.addEventListener('selectstart', () => { c.userData.firing = true; tryStart(); });
  c.addEventListener('selectend', () => { c.userData.firing = false; });
  c.addEventListener('squeezestart', () => { initAudio(); fartBomb(); });
  c.add(mkLauncher());
  scene.add(c);
  hands.push(c);
}
const mouse = { x: 0, y: 0, down: false, cool: 0 };
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const el = renderer.domElement;
function setMouse(ev) { mouse.x = (ev.clientX / window.innerWidth) * 2 - 1; mouse.y = -(ev.clientY / window.innerHeight) * 2 + 1; }
el.addEventListener('pointerdown', ev => { if (renderer.xr.isPresenting) return; setMouse(ev); mouse.down = true; tryStart(); });
el.addEventListener('pointermove', setMouse);
for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, () => { mouse.down = false; });
window.addEventListener('keydown', ev => { if (ev.code === 'Space' || ev.code === 'KeyF') { ev.preventDefault(); initAudio(); fartBomb(); } });
const fartBtn = document.getElementById('fart');
if (fartBtn) fartBtn.addEventListener('click', () => { initAudio(); fartBomb(); });
vrBtn.addEventListener('click', initAudio);
renderer.xr.addEventListener('sessionstart', () => { initAudio(); toTitle(); if (overlay) overlay.style.display = 'none'; });
renderer.xr.addEventListener('sessionend', () => {
  toTitle(); camera.position.set(0, 1.3, 0); camera.rotation.set(0, 0, 0);
  if (overlay) overlay.style.display = 'flex';
});
window.addEventListener('resize', () => {
  if (renderer.xr.isPresenting) return;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* ============================== loop ============================== */
function compact(arr, deadOf) {
  let j = 0;
  for (let i = 0; i < arr.length; i++) if (!deadOf(arr[i])) arr[j++] = arr[i];
  arr.length = j;
}
const isDeadE = e => e.dead, isDeadP = p => p.userData.dead;
function update(dt) {
  const xr = renderer.xr.isPresenting, t = nowS();
  camera.getWorldPosition(head);

  // scenery
  wheel.rotation.z += dt * 0.15;
  for (let i = 0; i < stageLights.length; i++) stageLights[i].color.setHSL((t * 0.5 + i * 0.17) % 1, 1, 0.6);
  for (let i = 0; i < crowds.length; i++) crowds[i].position.y = Math.abs(Math.sin(t * 3 + i * 1.3)) * 0.35;

  // firing
  if (S.mode === 'playing') {
    if (xr) {
      for (const c of hands) {
        c.userData.cool -= dt;
        if (c.userData.firing && c.userData.cool <= 0 && c.visible) {
          c.getWorldPosition(_o); c.getWorldDirection(_d).negate();
          _o.addScaledVector(_d, 0.3);
          shoot(_o, _d);
          c.userData.cool = 0.28;
        }
      }
      const ses = renderer.xr.getSession();
      let pressed = false;
      if (ses && ses.inputSources) {
        for (const src of ses.inputSources) {
          const b = src.gamepad && src.gamepad.buttons;
          if (b && ((b[4] && b[4].pressed) || (b[5] && b[5].pressed))) pressed = true;
        }
      }
      if (pressed && !btnWas) fartBomb();
      btnWas = pressed;
    } else {
      mouse.cool -= dt;
      if (mouse.down && mouse.cool <= 0) {
        ndc.set(mouse.x, mouse.y);
        ray.setFromCamera(ndc, camera);
        _v.copy(ray.ray.origin).addScaledVector(ray.ray.direction, 30);
        _o.set(0.22, -0.28, -0.4); camera.localToWorld(_o);
        _d.copy(_v).sub(_o).normalize();
        shoot(_o, _d);
        mouse.cool = 0.2;
      }
    }
  }

  // plungers
  for (const p of plungers) {
    p.position.addScaledVector(p.userData.v, dt);
    p.userData.life -= dt;
    let hit = false;
    for (const e of enemies) {
      if (e.dead) continue;
      const m = e.mesh.position, rr = e.r + 0.12;
      const dx = p.position.x - m.x, dy = p.position.y - (m.y + e.cy), dz = p.position.z - m.z;
      if (dx * dx + dy * dy + dz * dz < rr * rr) { hit = true; S.hits++; S.missStreak = 0; damage(e, 1); break; }
    }
    if (hit || p.userData.life <= 0 || p.position.y < 0) {
      if (!hit && S.mode === 'playing') { S.missStreak++; if (S.missStreak >= 7) { S.missStreak = 0; narrate(pick(MISS)); } }
      p.userData.dead = true;
      scene.remove(p);
      plungerPool.push(p);
    }
  }
  compact(plungers, isDeadP);

  // enemies
  if (S.mode === 'playing') {
    for (let i = 0, n = enemies.length; i < n; i++) { const e = enemies[i]; if (!e.dead) updEnemy(e, dt, xr); }
  }
  compact(enemies, isDeadE);

  // particles
  for (const m of parts) {
    m.userData.v.y -= 9.8 * dt;
    m.position.addScaledVector(m.userData.v, dt);
    m.userData.life -= dt;
    if (m.userData.life <= 0 || m.position.y < 0) { m.userData.life = -1; scene.remove(m); partPool.push(m); }
  }
  compact(parts, m => m.userData.life < 0);

  // fart shockwave + splat flash
  if (ringT > 0) {
    ringT -= dt;
    const k = 1 - Math.max(0, ringT) / 0.8;
    ring.position.copy(head); ring.scale.setScalar(0.5 + k * 12); ringMat.opacity = 0.4 * (1 - k);
    if (ringT <= 0) ring.visible = false;
  }
  if (flash > 0) { flash -= dt; flashMat.opacity = Math.max(0, flash) * 0.8; flashMesh.visible = flash > 0; }

  // wave machine
  if (S.mode === 'playing') {
    S.total += dt; S.phaseT += dt; S.viewers += dt * rand(0, 60);
    if (S.fartCD > 0) S.fartCD -= dt;
    if (S.total > HARD_STOP) finish(false, 'TIME');
    else if (S.phase === 'intro') {
      if (S.phaseT > 4) {
        S.phaseT = 0;
        if (S.wave < WAVES.length) S.phase = 'fight';
        else { S.phase = 'boss'; spawn('boss'); fart(1.5, 45, 0.8); }
      }
    } else if (S.phase === 'fight') {
      const w = WAVES[S.wave], mul = xr ? 1 : 1.5;
      for (const k in w.spawns) {
        S.timers[k] -= dt;
        if (S.timers[k] <= 0) { spawn(k); S.timers[k] = w.spawns[k] * rand(0.7, 1.3) * mul; }
      }
      if (S.phaseT > w.dur) { S.phase = 'clear'; S.phaseT = 0; }
    } else if (S.phase === 'clear') {
      if (enemies.length === 0 || S.phaseT > 12) nextWave();
    }
    music();
  } else if (S.mode === 'over') S.overT += dt;

  // screens
  jT += dt;
  if ((dirty && jT > 0.1) || jT > 0.5) { drawJumbo(); jT = 0; dirty = false; }
  const key = Math.ceil(S.dignity) + '|' + Math.ceil(Math.max(0, S.fartCD));
  if (key !== doorKey) { doorKey = key; drawDoor(); }
}
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  update(dt);
  renderer.render(scene, camera);
});
