// EP03 "The Boy Who Fed the Dragon" — warm fantasy, 493 words, END ~183s.
// EP03 RULES (from EP02 user QC): (1) NO DOF anywhere — deep focus, aperture ~0 every shot.
// (2) True shot-scale variety: XW/W/M/CU/INS alternating, never same class twice running.
// Dragon via engine kit dragon(); poses via wings/head overrides after tick().
import { THREE, TOD, V, lerp, clamp, eio, eo, run, look, dof, gradeSet, setTOD, mood, flash, handheld, shake, onReset, CAM, overlay, faceOf, scene, mat, box, cyl, ball, glow, at, group, seed, R, canvasTex, shadowAt, flicker } from './core.js';
import { cast, pose, walk } from './kits/characters.js';
import { clouds, pine, fence } from './kits/sets.js';
import { dragon } from './kits/creatures.js';

const SHARP = () => dof(90, 0.0001, 0.0006);   // deep focus — EP03 fix #1

TOD.dawnSoft = { top:'#46608c', hor:'#e8a06a', sun:'#ffc38a', si:2.0, sd:[.5,.45,.35], hs:'#9a7a68', hg:'#7a6a58', hi:.9, fog:'#7a6258', fn:45, ff:320, exp:1.28, cloud:'#8a6a72', stars:.15, ri:.25, ray:0, dark:.4 };
TOD.dayQuarry = { top:'#5f8fd0', hor:'#bcd8ee', sun:'#fff2d8', si:2.6, sd:[.3,.8,.45], hs:'#a8c4d8', hg:'#8aa878', hi:.9, fog:'#a8c4d8', fn:60, ff:380, exp:1.08, cloud:'#e8f2fa', stars:0, ri:.2, ray:0, dark:.3 };
TOD.winterDay = { top:'#7d94b8', hor:'#dfe8f2', sun:'#ffe8c8', si:2.0, sd:[.45,.6,.4], hs:'#b8c4d4', hg:'#aebdc8', hi:.9, fog:'#c8d4e2', fn:55, ff:340, exp:1.12, cloud:'#d4dee8', stars:0, ri:.2, ray:0, dark:.34 };
TOD.dusk = { top:'#3a3f6e', hor:'#e07840', sun:'#ff9a50', si:2.1, sd:[.6,.3,.4], hs:'#8a5a58', hg:'#6a5548', hi:.95, fog:'#6a4a4e', fn:42, ff:300, exp:1.3, cloud:'#5a4868', stars:.3, ri:.25, ray:0, dark:.4 };
TOD.nightCold = { top:'#0b1428', hor:'#24355c', sun:'#a8c2ec', si:1.35, sd:[.35,.65,.45], hs:'#6d84b0', hg:'#525f78', hi:1.0, fog:'#1e2c4a', fn:38, ff:260, exp:1.45, cloud:'#2c3a5c', stars:.9, ri:.3, ray:0, dark:.48 };
TOD.nightWarm = { top:'#141c38', hor:'#4a3a52', sun:'#c8a8d8', si:1.3, sd:[.4,.6,.45], hs:'#8a7a9a', hg:'#6a5f68', hi:1.0, fog:'#33283e', fn:38, ff:260, exp:1.3, cloud:'#3e3350', stars:.7, ri:.3, ray:0, dark:.44 };
TOD.dawnGold = { top:'#4a6aa8', hor:'#ffb45c', sun:'#ffd09a', si:2.0, sd:[.55,.4,.35], hs:'#b08a68', hg:'#8a7058', hi:.9, fog:'#8a6a58', fn:45, ff:330, exp:1.18, cloud:'#9a7a7a', stars:.05, ri:.25, ray:0, dark:.38 };

// ---------------- WORLD ----------------
const ground = at(new THREE.Mesh(new THREE.CircleGeometry(110, 48), mat('#6a8f4a', { roughness: 1 })), 0, 0, 0);
ground.rotation.x = -Math.PI/2; ground.receiveShadow = true; scene.add(ground);
// dirt paths: village square -> quarry (NE), village -> sheep pen (E)
const pathM = mat('#9a7f5c', { roughness: 1 });
for (const [x, z, w, l, ry] of [[13, -8, 4, 30, .72], [8, 2.5, 3.4, 16, 1.35], [1, 6, 3, 14, .1]]) {
  const p = at(box(w, .12, l, pathM), x, .06, z); p.rotation.y = ry; p.receiveShadow = true; scene.add(p);
}
// mountains far north
for (const [x, z, h, r] of [[-38, -105, 34, 30], [2, -118, 44, 38], [44, -102, 30, 26]]) {
  const m = at(new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat('#6d7f9c', { roughness: 1 })), x, h/2 - 2, z); scene.add(m);
  const cap = at(new THREE.Mesh(new THREE.ConeGeometry(r * .38, h * .34, 7), mat('#eef2f8', { roughness: 1 })), x, h - h * .17 - 2, z); scene.add(cap);
}
clouds(30);
// sun disc low east for dawn shots
const sunDisc = at(new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#ffd9a0', fog: false })), 120, 26, -60);
sunDisc.lookAt(0, 10, 0); scene.add(sunDisc);

// houses
const roofCols = ['#8a4a34', '#6e3b2c', '#93523a', '#7a4630'];
function houseAt(x, z, ry, w = 9, h = 6.5, wc = '#d9c39a') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const wm = mat(wc, { roughness: .92 });
  g.add(at(box(w, h, w * .8, wm), 0, h/2, 0));
  g.add(at(box(w + .5, .5, w * .8 + .5, mat('#8a7a68')), 0, .25, 0));
  for (const s of [-1, 1]) {
    const r = at(box(w + 1.4, .35, w * .52, mat(roofCols[Math.floor(R(0, 4))], { roughness: .9 })), 0, h + w * .2, s * w * .19);
    r.rotation.x = s * .66; g.add(r);
  }
  g.add(at(box(2, 3.4, .25, mat('#5a3a22')), 0, 1.7, w * .4 + .06));        // door +z
  g.add(at(box(1.6, 1.8, .15, mat('#3a2a1a')), -w * .28, 3.2, w * .4 + .05));
  g.add(at(box(1.3, 1.5, .1, glow('#ffc06a', 1.1)), -w * .28, 3.2, w * .4 + .12));
  g.add(at(box(1.6, 1.8, .15, mat('#3a2a1a')), w * .28, 3.2, w * .4 + .05));
  g.add(at(box(1.3, 1.5, .1, glow('#ffc06a', 1.1)), w * .28, 3.2, w * .4 + .12));
  g.add(at(cyl(.45, .6, 2.6, mat('#9a8f80')), w * .26, h + 1.6, 0));         // chimney
  scene.add(g); return g;
}
const miloHome = houseAt(12, 17, Math.PI + .5, 10, 7, '#e0cda4');             // faces NW into village
houseAt(-16, 10, Math.PI - .4, 8, 6, '#d3b48e');
houseAt(-19, -4, Math.PI/2 + .2, 9, 6.5, '#cdb28a');
houseAt(-8, -16, .3, 8.5, 6, '#d9c39a');
houseAt(5, -18, -.2, 9, 6.5, '#c9a87e');
houseAt(24, 10, -Math.PI/2 - .3, 8, 6, '#d3b48e');
houseAt(-3, 18, Math.PI, 8, 6, '#d9c39a');
// porch deck in front of Milo's door (characters stand here)
const deck = at(box(9, .5, 6, mat('#7a5a38', { roughness: .9 })), 7.4, .25, 10.8);
deck.rotation.y = Math.PI + .5; deck.receiveShadow = true; scene.add(deck);
const deckStep = at(box(3.4, .25, 1.4, mat('#6b4f30')), 6.2, .12, 12.6);
deckStep.rotation.y = Math.PI + .5; scene.add(deckStep);
// waiting stone in quarry (shot 21)
const waitStone = at(box(1.9, 1.4, 1.9, mat('#8f8a80', { roughness: 1 })), 26.8, .7, -15.6);
waitStone.rotation.y = .4; scene.add(waitStone);
// well in square
const well = new THREE.Group(); well.position.set(-1, 0, -3); scene.add(well);
well.add(at(cyl(1.6, 1.8, 1.6, mat('#8f897e')), 0, .8, 0));
well.add(at(box(.3, 3.6, .3, mat('#6b4a2f')), -1.4, 1.8, 0), at(box(.3, 3.6, .3, mat('#6b4a2f')), 1.4, 1.8, 0));
const wellRoof = at(box(4, .3, 2.6, mat('#8a4a34')), 0, 3.9, 0); wellRoof.rotation.x = .12; well.add(wellRoof);
// poster board (village notice post) at square edge, faces +z (south)
const posterTex = canvasTex(512, 640, g => {
  g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = '#5a3a22'; g.lineWidth = 16; g.strokeRect(14, 14, 484, 612);
  g.fillStyle = '#7a1f1f'; g.textAlign = 'center';
  g.font = '800 92px Pop'; g.fillText('WANTED', 256, 120);
  g.font = '800 64px Pop'; g.fillStyle = '#2a1c10'; g.fillText('THE DRAGON', 256, 208);
  g.fillStyle = '#7a1f1f'; g.font = '800 54px Pop';
  g.fillText('ONE SCALE =', 256, 330); g.fillText('A YEAR OF GRAIN', 256, 398);
  g.fillStyle = '#2a1c10'; g.font = '700 40px Pop';
  g.fillText('Bring proof.', 256, 492); g.fillText('Bring its head.', 256, 548);
});
const boardG = new THREE.Group(); boardG.position.set(2.5, 0, 6); boardG.rotation.y = .35; scene.add(boardG);
boardG.add(at(cyl(.22, .3, 6, mat('#5a3d24')), 0, 3, 0));
boardG.add(at(box(4.4, 3.4, .25, mat('#6b4a2f')), 0, 4.4, 0));
const posterPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.9),
  new THREE.MeshStandardMaterial({ map: posterTex, roughness: .9 }));
posterPlane.position.set(0, 4.45, .34); boardG.add(posterPlane);
const boardLamp = at(box(.5, .6, .5, glow('#ffc06a', 2.0)), 2.6, 5.4, .4); boardG.add(boardLamp);

// sheep pen (east) + sheep
function sheepAt(x, z, ry, fallen = false) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const wool = mat('#efe9dc', { roughness: 1 });
  g.add(at(ball(1, wool, 1), 0, 1.15, 0));
  g.children[0].scale.set(1.25, 1, 1.5);
  g.add(at(box(.62, .7, .8, mat('#4a3f38')), 0, 1.35, 1.35));            // head
  g.add(at(ball(.42, wool, 1), 0, 1.75, 1.1));                            // top wool
  for (const [lx, lz] of [[-.5, .8], [.5, .8], [-.5, -.8], [.5, -.8]])
    g.add(at(box(.28, 1.1, .28, mat('#4a3f38')), lx, .55, lz));
  if (fallen) { g.rotation.z = 1.35; g.position.y = .85; }
  scene.add(g); return g;
}
const penSheep = [sheepAt(13.5, 5.5, .4), sheepAt(15.5, 3.5, -1.2), sheepAt(12, 1.5, 2.4)];
for (const [x, z, ry, len] of [[13.5, 7.6, 0, 9], [13.5, -.6, 0, 9], [9.2, 3.5, Math.PI/2, 8.4], [17.8, 3.5, Math.PI/2, 8.4]]) {
  const f = fence(len, { col: '#7a5a38' }); f.position.set(x, 0, z); f.rotation.y = ry; scene.add(f);
}
const gateFence = fence(3.4, { col: '#7a5a38' }); gateFence.position.set(16.5, 0, 7.6); gateFence.rotation.set(0, -.7, .18); scene.add(gateFence); // ajar gate

// quarry (NE): stone floor disc, cliffs, rubble, stream
const quarry = new THREE.Group(); quarry.position.set(28, 0, -17); scene.add(quarry);
const qfloor = at(new THREE.Mesh(new THREE.CircleGeometry(17, 36), mat('#a89a84', { roughness: 1 })), 0, .07, 0);
qfloor.rotation.x = -Math.PI/2; qfloor.receiveShadow = true; quarry.add(qfloor);
seed(77);
const rockM = mat('#8f8a80', { roughness: 1 }), rockM2 = mat('#7c766a', { roughness: 1 });
for (let i = 0; i < 7; i++) {  // stepped cliff wall north+east
  const cw = R(10, 16), ch = R(7, 15);
  const c = at(box(cw, ch, 6, i % 2 ? rockM : rockM2), -14 + i * 4.6, ch/2, -15 - (i % 3) * 2.5);
  c.rotation.y = R(-.3, .3); quarry.add(c);
}
for (let i = 0; i < 4; i++) {
  const cw = R(9, 14), ch = R(6, 12);
  const c = at(box(6, ch, cw, i % 2 ? rockM2 : rockM), 16 + (i % 2) * 3, ch/2, -12 + i * 5);
  c.rotation.y = R(-.3, .3); quarry.add(c);
}
for (let i = 0; i < 30; i++) {  // rubble + cut stone blocks
  const s = R(.8, 3.2), a = R(0, Math.PI * 2), d = R(3, 14);
  const rx = Math.cos(a) * d, rz = Math.sin(a) * d * .8;
  if (Math.hypot(rx, rz - 0.5) < 8.5 || (rx < 1.5 && rz > -3.5)) { i--; continue; }   // nest + entrance corridor clear
  const b = at(box(s, s * R(.5, .9), s, i % 3 ? rockM : rockM2), Math.cos(a) * d, s * .3, Math.sin(a) * d * .8);
  b.rotation.set(R(-.2, .2), R(0, 3), R(-.2, .2)); b.castShadow = b.receiveShadow = true; quarry.add(b);
}
// stream along west edge of quarry
const stream = at(box(3.4, .18, 30, mat('#5f9ec4', { roughness: .15, metalness: .1 })), 0, .1, 0);
stream.position.set(17.5, .1, -17); stream.rotation.y = .12; scene.add(stream);
// forest ring
for (let i = 0; i < 46; i++) {
  const a = R(0, Math.PI * 2), d = R(34, 58);
  const x = Math.cos(a) * d, z = Math.sin(a) * d - 4;
  if (x > 12 && z < -2 && x < 42 && z > -34) continue;   // keep quarry clearing
  const p = pine({ scale: R(1, 1.9), col: i % 3 ? '#2f6b3e' : '#38683f' });
  p.position.set(x, 0, z); p.rotation.y = R(0, 6); scene.add(p);
}
// a few near pines framing quarry south edge
for (const [x, z] of [[9, -7], [38, -4], [42, -24], [16, -28]]) {
  const p = pine({ scale: 1.7, col: '#2f6b3e' }); p.position.set(x, 0, z); scene.add(p);
}

// ---------------- DRAGON ----------------
const dragonG = dragon({ body: '#2f6b4f', belly: '#d9c9a3', wing: '#3f7d5a', horn: '#e8dcc0', cute: true });
// wing spear prop (baby phase) parented to right wing pivot
const wingSpear = new THREE.Group();
const shaftM = mat('#8a6a44');
const wshaft = at(cyl(.09, .11, 3.4, shaftM, 8), 0, 1.4, 0); wingSpear.add(wshaft);
const wtip = at(new THREE.Mesh(new THREE.ConeGeometry(.3, 1.1, 6), mat('#c8ccd4', { metalness: .8, roughness: .3 })), 0, 3.4, 0); wingSpear.add(wtip);
wingSpear.position.set(1.7, .1, .5); wingSpear.rotation.set(.5, 0, -.9);
dragonG.userData.wings[1][0].add(wingSpear);
// splint sticks (appear when Milo bandages, seg 8)
const splint = new THREE.Group();
for (const dx of [-.28, .28]) splint.add(at(cyl(.07, .07, 1.9, mat('#c9a86a'), 6), dx, 0, 0));
splint.position.set(1.7, .05, .5); splint.rotation.set(.5, 0, -.2); splint.visible = false;
dragonG.userData.wings[1][0].add(splint);
dragonG.visible = false;
const skyDragon = dragon({ body: '#241a2e', belly: '#241a2e', wing: '#1c1424', horn: '#2c2233', cute: false, scale: 3.0 });
skyDragon.visible = false;

function dragonTick(t, rate, amp, wingFold = null, headPitch = 0, sweep = 0) {
  dragonG.userData.tick(t, rate, amp);
  if (wingFold !== null) for (const [p, s] of dragonG.userData.wings) p.rotation.z = s * wingFold;
  if (sweep) for (const [p, s] of dragonG.userData.wings) p.rotation.y = s * sweep;
  dragonG.userData.head.rotation.x += headPitch;
}
function dragonAt(scale, x, y, z, ry) {
  dragonG.scale.setScalar(scale); dragonG.position.set(x, y, z); dragonG.rotation.set(0, ry, 0);
  dragonG.visible = true; shadowAt(x, z, 55);
}
function neckTop() {  // world pos of neck-ride spot (local 0,1.85,2.2)
  dragonG.updateMatrixWorld();
  return dragonG.localToWorld(V(0, 1.85, 2.2));
}
function snoutTip() {
  dragonG.updateMatrixWorld();
  const hp = dragonG.userData.head.getWorldPosition(V(0, 0, 0));
  const d = dragonG.userData.head.getWorldDirection(V(0, 0, 1));
  return hp.addScaledVector(d, 2.4 * dragonG.scale.x);
}
// breath puffs (smoke sprites from snout)
const puffTex = canvasTex(128, 128, g => {
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(235,232,225,0.85)'); gr.addColorStop(1, 'rgba(235,232,225,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const puffs = [];
for (let i = 0; i < 7; i++) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, opacity: 0, depthWrite: false }));
  scene.add(sp); puffs.push(sp);
}
function breath(t, strength = 1, rate = 2.2) {
  const tip = snoutTip();
  const fwd = V(0, 0, 1).applyEuler(dragonG.rotation);
  puffs.forEach((sp, i) => {
    const ph = ((t * rate + i / puffs.length) % 1);
    const life = ph * 1.6;
    sp.position.copy(tip).addScaledVector(fwd, life * 2.2 * dragonG.scale.x).add(V(0, life * .8, 0));
    const sc = (1 + life * 3) * dragonG.scale.x * .3 * strength;
    sp.scale.set(sc, sc, 1);
    sp.material.opacity = clamp(1 - ph, 0, 1) * .35 * strength;
  });
}
// dragon wing-shadow sweep plane (seg 2)
const shadowPlane = new THREE.Mesh(new THREE.CircleGeometry(12, 24),
  new THREE.MeshBasicMaterial({ color: '#141210', transparent: true, opacity: .34, depthWrite: false }));
shadowPlane.rotation.x = -Math.PI/2; shadowPlane.scale.set(1.6, 1, 1); shadowPlane.visible = false; scene.add(shadowPlane);
// glowing scale prop (seg 36 insert)
const palmScale = new THREE.Group();
const psMain = at(new THREE.Mesh(new THREE.ConeGeometry(.55, 1.5, 8), glow('#ffbe5a', 1.6)), 0, .4, 0);
psMain.scale.set(1, 1, .45); palmScale.add(psMain);
const ps2 = at(new THREE.Mesh(new THREE.ConeGeometry(.4, 1.1, 8), glow('#ffb45c', 1.8)), -.55, .15, -.1);
ps2.scale.set(1, 1, .45); ps2.rotation.z = .5; palmScale.add(ps2);
palmScale.visible = false; scene.add(palmScale);

// ---------------- CAST ----------------
const milo = cast('hero', { hair: 'swoop', hairCol: '#5a3d22', shirt: '#7a9a4a', dark: '#5c7a38', pants: '#6b4f35' });
milo.scale.setScalar(.62);
const bram = cast('hero', { hair: 'short', hairCol: '#8a8a8a', shirt: '#5d4a33', dark: '#423322', pants: '#4a3b2a' });
bram.scale.setScalar(1.07);
const mother = cast('mom', { hair: 'bun', hairCol: '#4a3220', shirt: '#7d5a78', dark: '#5f445c' });
mother.scale.setScalar(.95);
const villagers = [];
const vCols = ['#6a5a42', '#54606e', '#71543a', '#5f6650', '#6e4a52', '#4f5a63'];
for (let i = 0; i < 6; i++) {
  const v = cast(i % 2 ? 'heroine' : 'hero', { hair: i % 3 ? 'short' : 'bun', shirt: vCols[i], hairCol: '#3a2a1c' });
  v.scale.setScalar(R(.92, 1.02)); villagers.push(v); scene.add(v);
}
const ALLCAST = [milo, bram, mother, ...villagers];
function only(list) {
  lanternLight.intensity = 0;
  for (const c of ALLCAST) c.visible = list.includes(c);
  if (!list.includes('dragon')) dragonG.visible = false;
}
// Bram's spear (in hand shots: parented to scene, positioned per-shot)
const bramSpear = new THREE.Group();
bramSpear.add(at(cyl(.09, .11, 9, mat('#8a6a44'), 8), 0, 0, 0));
bramSpear.add(at(new THREE.Mesh(new THREE.ConeGeometry(.32, 1.6, 6), mat('#c8ccd4', { metalness: .8, roughness: .3 })), 0, 5.1, 0));
bramSpear.visible = false; scene.add(bramSpear);
// villager spears (5 sticks, visible in confrontation)
const vSpears = villagers.map(() => {
  const s = new THREE.Group();
  s.add(at(cyl(.08, .1, 8, mat('#8a6a44'), 8), 0, 0, 0));
  s.add(at(new THREE.Mesh(new THREE.ConeGeometry(.28, 1.4, 6), mat('#c8ccd4', { metalness: .8, roughness: .3 })), 0, 4.6, 0));
  s.visible = false; scene.add(s); return s;
});
// torches (3 flaming)
const torches = [];
for (let i = 0; i < 3; i++) {
  const tg = new THREE.Group();
  tg.add(at(cyl(.12, .16, 3.2, mat('#5a4028'), 8), 0, 0, 0));
  const fl = at(ball(.5, glow('#ff9a3c', 3.2), 1), 0, 1.9, 0); fl.scale.set(1, 1.5, 1); tg.add(fl);
  tg.userData.fl = fl; tg.visible = false; scene.add(tg); torches.push(tg);
}
const torchLight = new THREE.PointLight(0xff9a4d, 0, 30, 1.8); scene.add(torchLight);
const lanternLight = new THREE.PointLight(0xffb45c, 0, 26, 1.8); scene.add(lanternLight);
// bread basket + milk bowl props
const basket = new THREE.Group();
basket.add(at(cyl(1.1, .8, 1, mat('#a9824e'), 10), 0, 0, 0));
basket.add(at(ball(.55, mat('#e0aa62', { roughness: 1 }), 1), -.3, .55, .1));
basket.add(at(ball(.5, mat('#e8bc78', { roughness: 1 }), 1), .35, .5, -.15));
basket.visible = false; scene.add(basket);
const milkBowl = new THREE.Group();
milkBowl.add(at(cyl(.9, .55, .5, mat('#b8b0a0'), 12), 0, 0, 0));
milkBowl.add(at(cyl(.8, .8, .12, mat('#f4efe2', { roughness: .3 }), 12), 0, .22, 0));
milkBowl.visible = false; scene.add(milkBowl);
// wolves (forest-edge silhouettes, seg 32/33)
const wolves = [];
for (let i = 0; i < 3; i++) {
  const w = new THREE.Group();
  w.add(at(rbox2(1.1, 1.1, 2.6), 0, 1.3, 0));
  w.add(at(rbox2(.8, .8, 1.1), 0, 1.7, 1.7));
  for (const s of [-1, 1]) w.add(at(box(.24, .24, .12, glow('#ffd23f', 5)), s * .3, 1.85, 2.26));
  for (const [lx, lz] of [[-.35, .9], [.35, .9], [-.35, -.9], [.35, -.9]])
    w.add(at(box(.3, 1.2, .3, mat('#2c2622')), lx, .6, lz));
  w.scale.setScalar(1.3); w.visible = false; scene.add(w); wolves.push(w);
}
function rbox2(w, h, d) { return box(w, h, d, mat('#4a4038', { roughness: 1 })); }
const wolfLight = new THREE.PointLight(0xffc98a, 0, 26, 1.8); scene.add(wolfLight);

const STAND = { aL: [.1, 0, .18], aR: [.1, 0, -.18] };
function faceCam(a, dist, hgt = .5, side = 0) {
  const fp = faceOf(a, 4.9 * a.scale.y);
  const f = V(Math.sin(a.rotation.y), 0, Math.cos(a.rotation.y));
  const r = V(Math.cos(a.rotation.y), 0, -Math.sin(a.rotation.y));
  return V(fp.x, fp.y + hgt, fp.z).addScaledVector(f, dist).addScaledVector(r, side);
}

// poses library
const P = {
  miloDetermined: { e: 'determined', hx: -.05, lean: .08, aL: [.1, 0, .3], aR: [-.6, 0, -.4], eR: -.5 },
  miloKneel: { e: 'worried', hx: .3, lean: .35, drop: -.9, lL: -1.9, kL: 2.2, lR: -1.9, kR: 2.2, aL: [-.9, 0, .4], aR: [-1.0, 0, -.4], eL: -.6, eR: -.6 },
  miloCarry: { e: 'worried', hx: .15, lean: .18, aL: [-1.1, 0, .5], aR: [-1.1, 0, -.5], eL: -1.1, eR: -1.1 },
  miloRide: { e: 'joy', hx: -.12, lean: -.06, drop: -1.15, lL: -.9, kL: 1.5, lR: -.9, kR: 1.5, aL: [-.5, 0, .7], aR: [-.5, 0, -.7] },
  miloSpread: { e: 'determined', hx: -.08, lean: .05, aL: [.1, 0, 1.5], aR: [.1, 0, -1.5] },
  miloShout: { e: 'angry', hx: -.1, lean: .1, aL: [0, 0, 1.2], aR: [-2.2, 0, -.5] },
  miloSitStone: { e: 'sad', hx: .2, lean: .2, drop: -1.7, lL: -1.7, kL: 1.9, lR: -1.7, kR: 1.9, aL: [.1, 0, .3], aR: [.1, 0, -.25] },
  miloSitSteps: { e: 'sad', hx: .25, lean: .15, drop: -1.65, lL: -1.6, kL: 1.8, lR: -1.6, kR: 1.8, aL: [-.9, 0, .35], eL: -1.2, aR: [.1, 0, -.2] },
  bramStand: { e: 'angry', hx: -.05, lean: .04, aL: [.1, 0, .25], aR: [.1, 0, -.25] },
  bramPin: { e: 'angry', hx: -.1, lean: .22, aR: [-2.0, 0, -.4], eR: -.3, aL: [.1, 0, .3] },
  bramShout: { e: 'angry', hx: -.12, lean: .12, aL: [.1, 0, .9], aR: [-1.6, 0, -.9], eR: -.4 },
  bramBow: { e: 'sad', hx: .45, lean: .35, aL: [.3, 0, .3], aR: [.3, 0, -.3] },
  momDoor: { e: 'worried', hx: .12, lean: .15, aL: [-1.1, 0, .4], eL: -1.0, aR: [.1, 0, -.2] },
  momCalm: { e: 'sad', hx: .08, lean: .05, aL: [.1, 0, .18], aR: [.1, 0, -.18] },
  villagerThreat: { e: 'angry', hx: -.08, lean: .1, aR: [-2.4, 0, -.3], aL: [.1, 0, .4] },
};

// ---------------- SHOTS ----------------
// class rotation: XW -> CU -> W -> INS -> M -> CU -> W -> INS -> M -> CU -> M -> W -> M -> XW ...
const S = [
  // 0 HOOK XW: dawn village wide, mountain backdrop (0-2.65)
  [0, 2.65, (t, u) => {
    setTOD('dawnSoft'); gradeSet(1.2, 1.06, [1.05, .98, .92], .35); only([milo]);
    milo.position.set(8, 0, 10.5); milo.rotation.y = Math.PI * .85; pose(milo, P.miloDetermined);
    CAM.dolly(u, V(-20, 11, 20), V(-17, 10, 17), V(2, 4, -2), V(2, 4, -2), 52); SHARP();
  }],
  // 1 CU Milo face: "only one who fed it" (2.65-5.09)
  [2.65, 5.09, (t, u) => {
    setTOD('dawnSoft'); gradeSet(1.18, 1.08, [1.04, .99, .94], .4); only([milo]);
    milo.position.set(8, 0, 10.5); milo.rotation.y = Math.PI * .85;
    pose(milo, { ...P.miloDetermined, bob: Math.sin(t * 1.3) * .012 });
    const p = faceCam(milo, lerp(11.5, 9.5, eo(u)), .6, 1.2).add(handheld(t, .25));
    lanternLight.position.copy(p); lanternLight.intensity = 24;
    look(p, faceOf(milo, 4.9 * milo.scale.y), 42); SHARP();
  }],
  // 2 W rooftops + dragon shadow sweeps (5.09-7.63)
  [5.09, 7.63, (t, u) => {
    setTOD('dawnSoft'); gradeSet(1.22, 1.05, [1.06, .98, .9], .38); only([]);
    shadowPlane.visible = true; skyDragon.visible = true;
    const k = clamp(u * 1.15);
    skyDragon.position.set(lerp(-70, 70, eio(k)), 26 + Math.sin(k * Math.PI) * 2, -55);
    skyDragon.rotation.set(0, Math.PI / 2, 0);
    skyDragon.userData.tick(t, 3.2, .6);
    shadowPlane.position.set(lerp(-30, 26, eio(k)), 11, lerp(-8, 8, k));
    shadowPlane.material.opacity = .5 * Math.sin(Math.PI * clamp(k));
    CAM.dolly(u, V(-21, 12.5, 23), V(-18, 11.5, 20), V(0, 10, -16), V(1, 10, -16), 54); SHARP();
  }],
  // 3 INS empty sheep pen, broken trough, ajar gate (7.63-10.48)
  [7.63, 10.48, (t, u) => {
    setTOD('dawnSoft'); gradeSet(1.15, 1.1, [1.03, 1, .95], .42); only([]);
    penSheep.forEach(s => s.visible = false); shadowPlane.visible = false; skyDragon.visible = false;
    CAM.dolly(u, V(10.5, 3.4, 8.8), V(11.5, 2.9, 8.1), V(13.6, 1.0, 3.4), V(13.8, 0.9, 3.3), 45); SHARP();
  }],
  // 4 M Bram walks into square with spear (10.48-14.33) — sheep visible again later shots
  [10.48, 14.33, (t, u) => {
    setTOD('dawnSoft'); gradeSet(1.18, 1.08, [1.03, .99, .95], .4); only([bram, milo]);
    penSheep.forEach(s => s.visible = true);
    const wk = clamp((t - 10.7) / 3.2);
    bram.position.set(lerp(-12, -0.5, eio(wk)), 0, lerp(3, 4.5, eio(wk)));
    bram.rotation.y = Math.PI/2 - .15;
    pose(bram, { ...walk(t, 4, .2), e: 'angry', lean: .06 });
    bramSpear.visible = true;
    bramSpear.position.set(bram.position.x + .9, 4.6, bram.position.z - .3); bramSpear.rotation.set(.35, 0, .18);
    milo.position.set(4.5, 0, 6.5); milo.rotation.y = -2.2; pose(milo, { e: 'scared', hx: .1, aL: [.1, 0, .3], aR: [.1, 0, -.3] });
    const bp4 = bram.position;
    look(V(bp4.x + 7.5, 4.6, bp4.z + 8.5).add(handheld(t, .35)), V(bp4.x - 1, 3.2, bp4.z), 47); SHARP();
  }],
  // 5a M two-shot at poster board: Bram points (14.33-17.9)
  [14.33, 17.95, (t, u) => {
    setTOD('dawnSoft'); gradeSet(1.16, 1.1, [1.02, .99, .96], .42); only([bram, milo]);
    posterPlane.visible = true;
    bram.position.set(1.2, 0, 3.4); bram.rotation.y = -.45;
    pose(bram, { ...P.bramPin, bob: Math.sin(t * 2) * .01 });
    lanternLight.position.set(2.5, 5.5, 8); lanternLight.intensity = 22;
    bramSpear.visible = false;
    milo.position.set(4.6, 0, 5.2); milo.rotation.y = -2.4; pose(milo, { e: 'worried', hx: .15, lean: .12, aL: [.1, 0, .3], aR: [.1, 0, -.3] });
    CAM.dolly(u, V(-3.5, 5.2, 12.5), V(-2.4, 4.9, 11.6), V(2.0, 3.8, 5.0), V(2.1, 3.8, 5.0), 46); SHARP();
  }],
  // 5b CU Bram face low, grain line (17.95-21.58)
  [17.95, 21.58, (t, u) => {
    setTOD('dawnSoft'); gradeSet(1.14, 1.12, [1.01, .99, .97], .46); only([bram, milo]);
    bram.position.set(1.2, 0, 3.4); bram.rotation.y = -.45;
    pose(bram, { e: 'angry', hx: -.15, lean: .14, aR: [-1.5, 0, -.6], eR: -.5, aL: [.1, 0, .3] });
    milo.position.set(4.6, 0, 5.2); milo.rotation.y = -2.4; pose(milo, { e: 'worried', hx: .15, lean: .12, aL: [.1, 0, .3], aR: [.1, 0, -.3] });
    const p = faceCam(bram, lerp(11.5, 10, eo(u)), .9, -1.4).add(handheld(t, .3));
    lanternLight.position.copy(p); lanternLight.intensity = 24;
    look(p, faceOf(bram, 4.9 * bram.scale.y), 41); SHARP();
  }],
  // 6 W quarry discovery: baby dragon behind stones (21.58-26.29)
  [21.58, 26.29, (t, u) => {
    setTOD('dayQuarry'); gradeSet(1.24, 1.04, [1.0, 1.0, .98], .3); only(['dragon', milo]);
    dragonAt(.62, 27.2, .9, -15.6, -0.6);
    dragonTick(t, 1.2, .1, .5, .3);
    wingSpear.visible = true; splint.visible = false;
    milo.position.set(23.4, 0, -12.4); milo.rotation.y = 2.6; pose(milo, { e: 'shock', hx: -.1, lean: .22, aL: [.1, 0, .5], aR: [-.6, 0, -.4], eR: -.5 });
    CAM.dolly(u, V(22, 4.5, -6), V(22.6, 4.2, -6.8), V(27.4, 1.6, -15.8), V(27.5, 1.5, -15.9), 49); SHARP();
  }],
  // 7 INS spear in baby wing (26.29-28.63)
  [26.29, 28.63, (t, u) => {
    setTOD('dayQuarry'); gradeSet(1.22, 1.08, [1.0, 1.0, .98], .36); only(['dragon']);
    dragonAt(.85, 28, 1.23, -16.5, -0.6);
    dragonTick(t, 1, .06, .5, .3);
    wingSpear.visible = true;
    CAM.dolly(u, V(32.5, 3.4, -11.5), V(32, 3.2, -12), V(28, 1.6, -16.2), V(28.1, 1.5, -16.2), 46); SHARP();
  }],
  // 8 M Milo kneels, splinting (28.63-33.46)
  [28.63, 33.46, (t, u) => {
    setTOD('dayQuarry'); gradeSet(1.24, 1.06, [1.0, 1.0, .97], .34); only(['dragon', milo]);
    dragonAt(.55, 28, .8, -16.5, -0.6);
    dragonTick(t, 1, .08, .5, .3);
    splint.visible = true;
    const work = Math.sin(t * 2.4) * .05;
    milo.position.set(23.8, 0, -14.6); milo.rotation.y = 2.0;
    pose(milo, { ...P.miloKneel, aR: [-1.1 + work, 0, -.4], hx: .38 + work });
    CAM.dolly(u, V(20.5, 4.4, -10), V(21.2, 4.1, -10.6), V(27.8, 1.5, -16.3), V(27.9, 1.4, -16.3), 50); SHARP();
  }],
  // 9 CU baby dragon face + Milo's hands (33.46-38.31)
  [33.46, 38.31, (t, u) => {
    setTOD('dayQuarry'); gradeSet(1.22, 1.1, [1.01, 1.0, .96], .4); only(['dragon', milo]);
    dragonAt(.58, 28, .84, -16.5, -0.6);
    dragonTick(t, 1.1, .08, .55, .15);
    breath(t, .5, 1.4);
    milo.position.set(26.8, 0, -14.8); milo.rotation.y = 2.5;
    pose(milo, { ...P.miloKneel, aR: [-.8, 0, -.5], e: 'sad', hx: .35 });
    const hp = dragonG.userData.head.getWorldPosition(V(0, 0, 0));
    const f = V(0, 0, 1).applyEuler(dragonG.rotation);
    const camP = hp.clone().addScaledVector(f, lerp(6.5, 5.4, eo(u))).add(V(1.4, 1.3, 0));
    look(camP.add(handheld(t, .2)), hp, 42); SHARP();
  }],
  // 10 M morning: Milo steals bread, hugs basket (38.31-41.53)
  [38.31, 41.53, (t, u) => {
    setTOD('dawnSoft'); gradeSet(1.2, 1.07, [1.04, .99, .93], .38); only([milo]);
    for (const sp of puffs) sp.material.opacity = 0;
    basket.visible = true; basket.position.set(8, 0, 10.4); basket.rotation.y = 2.8;
    milo.position.set(8.2, 0, 9.2); milo.rotation.y = -0.4;
    pose(milo, { ...P.miloCarry, bob: Math.sin(t * 2.2) * .015 });
    CAM.dolly(u, V(2, 4.4, 14.5), V(2.8, 4.1, 13.8), V(8.2, 1.9, 9.6), V(8.2, 1.9, 9.6), 45); SHARP();
  }],
  // 11 W evening quarry: milk bowl, dragon bigger (.85) (41.53-45.34)
  [41.53, 45.34, (t, u) => {
    setTOD('dusk'); gradeSet(1.2, 1.08, [1.06, .97, .9], .4); only(['dragon', milo]);
    basket.visible = false;
    dragonAt(.95, 28, 1.38, -16.5, -0.6);
    dragonTick(t, 1.4, .12, .45, .5);
    torchLight.position.set(24, 5, -11); torchLight.intensity = 60;
    wingSpear.visible = false; splint.visible = false; milkBowl.visible = true;
    milkBowl.position.set(26.6, .28, -14.6);
    milo.position.set(24.6, 0, -15.2); milo.rotation.y = 1.93;
    pose(milo, { ...P.miloKneel, e: 'joy', aR: [-.7, 0, -.5], hx: .3 });
    CAM.dolly(u, V(19, 5.5, -7), V(20, 5, -8), V(27.8, 2.2, -16.6), V(28, 2.1, -16.6), 49); SHARP();
  }],
  // 12 M summer: horse-size dragon at stream (45.34-47.51)
  [45.34, 47.51, (t, u) => {
    setTOD('dayQuarry'); gradeSet(1.26, 1.03, [1.0, 1.0, .97], .3); only(['dragon', milo]);
    milkBowl.visible = false;
    dragonAt(1.3, 22, 1.9, -14, -0.9);
    dragonTick(t, 1.8, .2, .3, .55);   // head lowered to drink
    milo.position.set(21.5, 0, -9.8); milo.rotation.y = 3.0;
    pose(milo, { ...P.miloKneel, e: 'joy', hx: .3 });
    CAM.dolly(u, V(14.5, 4.6, -5.5), V(15.2, 4.3, -6.2), V(23, 2.5, -13.5), V(23.1, 2.4, -13.5), 46); SHARP();
  }],
  // 13 XW winter: house-size dragon over Milo's house (47.51-51.65)
  [47.51, 51.65, (t, u) => {
    setTOD('winterDay'); gradeSet(1.05, 1.1, [.94, .98, 1.08], .42); only(['dragon', milo]);
    dragonAt(3.2, 13, 4.64, 8, 2.9);
    dragonTick(t, 1.6, .15, -1.15, .2, .3);
    breath(t, .8, 1.2);
    milo.position.set(8, 0, 10.5); milo.rotation.y = 2.39;
    pose(milo, { ...P.miloDetermined, e: 'joy', hx: -.25 });
    CAM.dolly(u, V(24, 9, 26), V(23, 8.6, 25), V(13, 6.5, 9), V(13.2, 6.7, 9), 52); SHARP();
  }],
  // 14 CU mother at door, lantern (51.65-56.17)
  [51.65, 56.17, (t, u) => {
    setTOD('dusk'); gradeSet(1.1, 1.12, [1.05, .97, .94], .48); only([mother]);
    for (const sp of puffs) sp.material.opacity = 0;
    mother.position.set(6.8, 0, 11.2); mother.rotation.y = Math.PI * .72;
    pose(mother, { ...P.momDoor, bob: Math.sin(t * 1.1) * .01 });
    milo.position.set(7.6, 0, 12.6); milo.rotation.y = -2.62;
    pose(milo, { e: 'scared', hx: .2, lean: .18, aL: [.1, 0, .3], aR: [.1, 0, -.3] });
    lanternLight.position.set(5.6, 3.6, 10); lanternLight.intensity = 30;
    const p = faceCam(mother, lerp(10.5, 9, eo(u)), .5, 1.3).add(handheld(t, .25));
    lanternLight.position.copy(p); lanternLight.intensity = 24;
    look(p, faceOf(mother, 4.9 * mother.scale.y), 42); SHARP();
  }],
  // 15 M Milo guilty at doorway, mother behind (56.17-58.9)
  [56.17, 58.9, (t, u) => {
    setTOD('dusk'); gradeSet(1.12, 1.1, [1.04, .98, .94], .44); only([mother, milo]);
    mother.position.set(6.8, 0, 11.2); mother.rotation.y = Math.PI * .72; pose(mother, P.momDoor);
    milo.position.set(10.5, 0, 10.8); milo.rotation.y = -1.46;
    pose(milo, { e: 'sad', hx: .3, lean: .22, aL: [.1, 0, .3], aR: [-.9, -.3, -.5], eR: -.8 });
    lanternLight.position.set(5.6, 3.6, 10); lanternLight.intensity = 30;
    CAM.dolly(u, V(13.5, 3.8, 6.5), V(12.8, 3.6, 7.2), V(8.8, 2.2, 10.8), V(8.9, 2.2, 10.8), 45); SHARP();
  }],
  // 16 INS Milo's hand gripping basket behind back (58.9-61.8)
  [58.9, 61.8, (t, u) => {
    setTOD('dusk'); gradeSet(1.12, 1.12, [1.04, .98, .93], .48); only([milo]);
    basket.visible = true; basket.position.set(8.6, .8, 10.2); basket.rotation.y = Math.PI * .55;
    milo.position.set(7.9, 0, 9.9); milo.rotation.y = -0.7;
    pose(milo, { e: 'sad', hx: .32, lean: .2, aR: [-.4, -.2, -.5], eR: -.6, aL: [.1, 0, .3] });
    lanternLight.position.set(10.5, 3, 8); lanternLight.intensity = 26;
    CAM.dolly(u, V(11.5, 2.2, 8), V(11, 2.1, 8.6), V(8.5, 1.3, 10), V(8.5, 1.25, 10), 44); SHARP();
  }],
  // 17 W night: Milo rides dragon's neck (61.8-65.62)
  [61.8, 65.62, (t, u) => {
    setTOD('nightWarm'); gradeSet(1.12, 1.1, [1.02, .98, 1.02], .46); only(['dragon', milo]);
    basket.visible = false; lanternLight.intensity = 0;
    dragonAt(2.7, 28, 3.9, -17, -0.7);
    dragonTick(t, 1.2, .1, -.3, .1, .3);
    torchLight.position.set(19, 7, -5); torchLight.intensity = 70;
    lanternLight.position.set(22, 9, -9); lanternLight.intensity = 40;
    const nt = neckTop();
    milo.position.copy(nt); milo.rotation.y = -0.7;
    pose(milo, { ...P.miloRide, bob: Math.sin(t * 1.6) * .02 });
    CAM.dolly(u, V(15, 11, -9), V(16, 10.6, -9.6), V(25.5, 9, -15), V(25.7, 9, -15.2), 50); SHARP();
  }],
  // 18 CU dragon snout close, Milo hand on scale, breath puffs (65.62-71.57)
  [65.62, 71.57, (t, u) => {
    setTOD('nightWarm'); gradeSet(1.1, 1.12, [1.02, .98, 1.03], .5); only(['dragon', milo]);
    dragonAt(2.7, 28, 3.9, -17, -0.7);
    dragonTick(t, 1.1, .08, .2, .12, .3);
    breath(t, .9, 1.1);
    torchLight.position.set(19, 7, -5); torchLight.intensity = 70;
    const nt = neckTop();
    milo.position.copy(nt); milo.rotation.y = -0.65;
    pose(milo, { ...P.miloRide, aR: [-1.2, 0, -.3], eR: -.7, e: 'joy' });
    const hp = dragonG.userData.head.getWorldPosition(V(0, 0, 0));
    const f = V(0, 0, 1).applyEuler(dragonG.rotation);
    const camP = hp.clone().addScaledVector(f, 10.5).add(V(-3.5, 2, 0));
    look(camP.add(handheld(t, .25)), hp.clone().add(V(0, -.5, 0)), 40); SHARP();
  }],
  // 19 M Bram pins poster at board, dusk (71.57-75.84)
  [71.57, 75.84, (t, u) => {
    setTOD('dusk'); gradeSet(1.14, 1.1, [1.04, .98, .93], .44); only([bram]);
    for (const sp of puffs) sp.material.opacity = 0;
    posterPlane.visible = true;
    bram.position.set(0.6, 0, 8.2); bram.rotation.y = 2.43;
    lanternLight.position.set(6, 4.5, 11); lanternLight.intensity = 22;
    const pin = Math.sin(t * 3) * .04;
    pose(bram, { ...P.bramPin, aR: [-2.2 + pin, 0, -.3] });
    CAM.dolly(u, V(8.5, 4.8, 14.5), V(7.8, 4.6, 13.6), V(2.2, 3.9, 6.9), V(2.3, 3.9, 6.9), 46); SHARP();
  }],
  // 20 INS poster text (75.84-80.32)
  [75.84, 80.32, (t, u) => {
    setTOD('dusk'); gradeSet(1.12, 1.14, [1.03, .99, .94], .5); only([]);
    CAM.dolly(u, V(5.2, 5.4, 11.5), V(4.8, 5.1, 10.8), V(2.55, 4.45, 6.2), V(2.55, 4.4, 6.2), 44); SHARP();
  }],
  // 21 W night empty quarry, Milo alone waiting (80.32-85.21)
  [80.32, 85.21, (t, u) => {
    setTOD('nightCold'); gradeSet(1.02, 1.12, [.92, .98, 1.12], .44); only([milo]);
    lanternLight.position.set(24, 3.5, -12); lanternLight.intensity = 30;
    milo.position.set(26.8, 1.4, -15.6); milo.rotation.y = .9;
    pose(milo, { ...P.miloSitStone, hx: .28, hy: .3 });
    CAM.dolly(u, V(17, 6, -7), V(18, 5.5, -8), V(26.4, 2.8, -15.4), V(26.4, 2.7, -15.4), 51); SHARP();
  }],
  // 22 M torchlight in trees: villagers emerge (85.21-90.2)
  [85.21, 90.2, (t, u) => {
    setTOD('nightCold'); gradeSet(1.04, 1.12, [.95, .99, 1.08], .48); only([milo, ...villagers]);
    dragonG.visible = false;
    villagers.forEach((v, i) => {
      const a = -2.5 + i * .32, d = 13 + (i % 3) * 1.5;
      v.position.set(26 + Math.cos(a) * d, 0, -14 + Math.sin(a) * d * .8);
      v.rotation.y = Math.atan2(26 - v.position.x, -15 - v.position.z);
      pose(v, { ...P.villagerThreat, bob: Math.sin(t * 1.4 + i) * .012 });
      vSpears[i].visible = true;
      vSpears[i].position.set(v.position.x + .8, 4.2, v.position.z + .3); vSpears[i].rotation.set(-.5, 0, .15);
    });
    torches.forEach((tg, i) => {
      tg.visible = true;
      tg.position.set(villagers[i * 2].position.x + 1.2, 3.4, villagers[i * 2].position.z);
      tg.rotation.z = -.3;
      tg.userData.fl.scale.y = 1.5 + Math.sin(t * 17 + i * 4) * .25;
    });
    torchLight.position.set(26, 5, -12); torchLight.intensity = 55;
    milo.position.set(24.6, 0, -13.6); milo.rotation.y = -2.8;
    pose(milo, { e: 'scared', hx: -.1, lean: -.05, aL: [.1, 0, .4], aR: [.1, 0, -.4] });
    CAM.dolly(u, V(33, 5.5, -4), V(32.2, 5.2, -5), V(26, 2.6, -14.5), V(26.1, 2.5, -14.5), 47); SHARP();
  }],
  // 23 CU Bram shouting (90.2-96.35)
  [90.2, 96.35, (t, u) => {
    setTOD('nightCold'); gradeSet(1.06, 1.14, [.97, .99, 1.06], .5); only([bram, milo]);
    torches.forEach(tg => tg.visible = false); torchLight.intensity = 18;
    torchLight.position.set(24, 6, -10);
    bram.position.set(22.5, 0, -12.5); bram.rotation.y = .85;
    pose(bram, { ...P.bramShout, bob: Math.abs(Math.sin(t * 3)) * .03 });
    bramSpear.visible = true;
    bramSpear.position.set(22.9, 4.2, -13.1); bramSpear.rotation.set(-.35, 0, -.25);
    milo.position.set(26.4, 0, -15.2); milo.rotation.y = 2.4;
    pose(milo, { e: 'scared', hx: .15, lean: .1, aL: [.1, 0, .3], aR: [.1, 0, -.3] });
    const p = faceCam(bram, lerp(11, 9.4, eo(u)), .5, 1.5).add(handheld(t, .35));
    lanternLight.position.copy(p); lanternLight.intensity = 24;
    look(p, faceOf(bram, 4.9 * bram.scale.y), 41); SHARP();
  }],
  // 24 M Milo between Bram and dragon, arms spread (96.35-102.87)
  [96.35, 102.87, (t, u) => {
    setTOD('nightCold'); gradeSet(1.05, 1.12, [.96, .99, 1.07], .48); only(['dragon', milo, bram]);
    for (const sp of vSpears) sp.visible = false;
    torchLight.intensity = 40; torchLight.position.set(24, 5, -12);
    dragonAt(3.0, 30, 4.35, -19, -0.85);
    dragonTick(t, 1.5, .15, .45, .25);
    torchLight.position.set(24, 5, -12); torchLight.intensity = 120;
    lanternLight.position.set(19, 7, -5); lanternLight.intensity = 400;
    bram.position.set(22, 0, -13); bram.rotation.y = .8; pose(bram, P.bramStand);
    bramSpear.visible = false;
    milo.position.set(24.8, 0, -13.8); milo.rotation.y = -0.8;
    pose(milo, { ...P.miloSpread, bob: Math.sin(t * 2) * .015 });
    CAM.dolly(u, V(16, 5, -4), V(16.6, 4.8, -4.8), V(25.5, 3.8, -14.5), V(25.7, 3.8, -14.6), 46); SHARP();
  }],
  // 25 XW dragon RISES behind Milo, wings spread, smoke (102.87-107.08)
  [102.87, 107.08, (t, u) => {
    setTOD('nightCold'); gradeSet(1.0, 1.16, [.9, .97, 1.14], .52); only(['dragon', milo]);
    const rise = eio(clamp((t - 102.9) / 1.6));
    dragonAt(3.1, 36 + rise * 4, 4.5 + rise * 5.5, -23 - rise * 3, -0.85);
    dragonG.rotation.x = -.5 * rise;
    dragonTick(t, 2.2, .45, null, .1, .6);
    breath(t, 1.2, 1.6);
    milo.position.set(25.8, 0, -14.6); milo.rotation.y = -0.8;
    pose(milo, { e: 'determined', hx: -.2, lean: -.08, aL: [0, 0, 1.3], aR: [0, 0, -1.3] });
    CAM.dolly(u, V(10, 11, 3), V(12, 10.4, 1.5), V(30, 8, -18), V(30.2, 8.2, -18), 54); SHARP();
  }],
  // 26 CU dragon head low, smoke nostrils, Milo tiny silhouette (107.08-111.41)
  [107.08, 111.41, (t, u) => {
    setTOD('nightCold'); gradeSet(1.02, 1.14, [.92, .97, 1.1], .5); only(['dragon', milo]);
    dragonAt(3.1, 33, 4.5, -21, -0.85);
    dragonG.rotation.x = -.32;
    dragonTick(t, 1.8, .3, null, .35);
    breath(t, .7, 1.3);
    milo.position.set(26.2, 0, -14.4); milo.rotation.y = 2.9;
    pose(milo, { e: 'determined', hx: -.15, aL: [.1, 0, .8], aR: [.1, 0, -.8] });
    const hp = dragonG.userData.head.getWorldPosition(V(0, 0, 0));
    const f = V(0, 0, 1).applyEuler(dragonG.rotation);
    const camP = hp.clone().addScaledVector(f, 10.5).add(V(-3, 2.2, 3.5));
    look(camP.add(handheld(t, .3)), hp.clone().add(V(0, -1.5, 0)), 42); SHARP();
    shake(t, 107.1, .6, .8);
  }],
  // 27 M head lowered, eye looking at Milo (111.41-114.95)
  [111.41, 114.95, (t, u) => {
    setTOD('nightCold'); gradeSet(1.04, 1.12, [.94, .98, 1.08], .48); only(['dragon', milo]);
    dragonAt(3.1, 36, 4.5, -23, -0.85);
    torchLight.position.set(23, 6, -10); torchLight.intensity = 200;
    dragonTick(t, 1.4, .18, null, .4);
    for (const sp of puffs) sp.material.opacity = 0;
    milo.position.set(26.2, 0, -13.9); milo.rotation.y = 2.4;
    pose(milo, { e: 'sad', hx: -.12, lean: .08, aR: [-.7, 0, -.4], eR: -.5, aL: [.1, 0, .3] });
    const hp27 = dragonG.userData.head.getWorldPosition(V(0, 0, 0));
    const f27 = V(0, 0, 1).applyEuler(dragonG.rotation);
    const cam27 = hp27.clone().addScaledVector(f27, 9.5).add(V(-2, 2.2, 3));
    look(cam27.add(handheld(t, .25)), hp27.clone().add(V(0, -3.2, 0)), 45); SHARP();
  }],
  // 28 INS hand on snout (114.95-120.16)
  [114.95, 120.16, (t, u) => {
    setTOD('nightCold'); gradeSet(1.06, 1.12, [.95, .98, 1.06], .5); only(['dragon', milo]);
    dragonAt(3.1, 36, 4.5, -23, -0.85);
    dragonTick(t, 1.2, .12, null, .65);
    torchLight.position.set(23, 6, -10); torchLight.intensity = 150;
    milo.position.set(26.4, 0, -13.6); milo.rotation.y = 2.5;
    pose(milo, { e: 'determined', hx: -.1, lean: .12, aR: [-1.5, 0, -.3], eR: -.4, aL: [.1, 0, .3] });
    const handP28 = milo.position.clone(); handP28.y += 3.6;
    look(handP28.clone().add(V(-3.6, -0.6, 4.8)).add(handheld(t, .2)), handP28.clone().add(V(-0.5, 1.4, -0.5)), 44); SHARP();
  }],
  // 29 M Milo shouting at villagers, dragon head behind (120.16-127.11)
  [120.16, 127.11, (t, u) => {
    setTOD('nightCold'); gradeSet(1.05, 1.14, [.95, .99, 1.07], .48); only(['dragon', milo, ...villagers]);
    dragonAt(3.1, 30, 4.5, -19, -0.85);
    dragonG.rotation.x = -.12;
    dragonTick(t, 1.3, .18, .45, .45);
    torchLight.position.set(24, 5, -12); torchLight.intensity = 120;
    lanternLight.position.set(19, 7, -5); lanternLight.intensity = 400;
    villagers.forEach((v, i) => {
      const a = -2.6 + i * .35, d = 12 + (i % 3) * 1.4;
      v.position.set(25 + Math.cos(a) * d, 0, -13.5 + Math.sin(a) * d * .8);
      v.rotation.y = Math.atan2(28 - v.position.x, -17 - v.position.z);
      pose(v, { ...P.villagerThreat, e: 'scared', hx: .1 });
    });
    torches.forEach((tg, i) => {
      tg.visible = true;
      tg.position.set(villagers[i * 2].position.x + 1.2, 3.4, villagers[i * 2].position.z);
      tg.rotation.z = -.3; tg.userData.fl.scale.y = 1.5 + Math.sin(t * 19 + i * 3) * .3;
    });
    torchLight.intensity = 50; torchLight.position.set(24, 5, -11);
    milo.position.set(25.6, 0, -13.9); milo.rotation.y = -2.6;
    pose(milo, { ...P.miloShout, bob: Math.abs(Math.sin(t * 3.2)) * .03 });
    CAM.dolly(u, V(12, 6.5, -1), V(12.8, 6.2, -1.8), V(26, 6, -14.8), V(26.2, 6.1, -14.9), 48); SHARP();
  }],
  // 30 W night flashback: dragon guarding fence line, sheep safe (127.11-131.43)
  [127.11, 131.43, (t, u) => {
    setTOD('nightCold'); gradeSet(1.0, 1.14, [.9, .97, 1.12], .5); only(['dragon']);
    torches.forEach(tg => tg.visible = false); torchLight.intensity = 0;
    penSheep.forEach(s => s.visible = true);
    dragonAt(2.2, 19.5, 3.2, 3.5, -2.0);
    dragonTick(t, 1.3, .18, -.2, .3, .4);
    torchLight.position.set(14, 5, 8); torchLight.intensity = 60;
    CAM.dolly(u, V(6, 6.5, 13), V(7, 6, 12), V(16, 3, 2), V(16.2, 2.9, 2), 50); SHARP();
  }],
  // 31 M dawn after: Milo at fence, sheep safe, dragon gone from fence (131.43-136.99)
  [131.43, 136.99, (t, u) => {
    setTOD('dawnSoft'); gradeSet(1.14, 1.1, [1.02, .99, .96], .42); only([milo]);
    dragonG.visible = false;
    milo.position.set(10.5, 0, 6.8); milo.rotation.y = 1.2;
    pose(milo, { e: 'sad', hx: .1, lean: .08, aR: [-.5, 0, -.4], eR: -.4, aL: [.1, 0, .3] });
    CAM.dolly(u, V(4, 4.6, 12.5), V(4.8, 4.3, 11.8), V(12.5, 2, 4.5), V(12.6, 1.9, 4.5), 46); SHARP();
  }],
  // 32 CU Bram stunned (136.99-139.21)
  [136.99, 139.21, (t, u) => {
    setTOD('nightCold'); gradeSet(1.04, 1.14, [.95, .99, 1.07], .5); only([bram]);
    bram.position.set(22.5, 0, -12.5); bram.rotation.y = 1.5;
    pose(bram, { e: 'shock', hx: -.25, lean: -.06, aL: [.1, 0, .5], aR: [.1, 0, -.5] });
    bramSpear.visible = false;
    const p = faceCam(bram, 10, .6, 1).add(handheld(t, .3));
    lanternLight.position.copy(p); lanternLight.intensity = 24;
    look(p, faceOf(bram, 4.9 * bram.scale.y), 41); SHARP();
  }],
  // 33 W forest edge: wolves in trees, eyes glow (139.21-145.5)
  [139.21, 145.5, (t, u) => {
    setTOD('nightCold'); gradeSet(.98, 1.16, [.88, .96, 1.14], .54); only([]);
    dragonG.visible = false;
    wolves.forEach((w, i) => {
      w.visible = true;
      w.position.set(12 + i * 3.5, 0, -20 - i * .5);
      w.rotation.y = -0.64 + i * .15;
    });
    wolfLight.position.set(16, 4, -18); wolfLight.intensity = 80;
    CAM.dolly(u, V(7, 3.6, -12), V(8, 3.4, -13), V(16, 1.8, -20.5), V(16.2, 1.7, -20.6), 50); SHARP();
  }],
  // 34 M dragon turns toward forest, Milo protected (145.5-153.16)
  [145.5, 153.16, (t, u) => {
    setTOD('nightCold'); gradeSet(1.02, 1.14, [.92, .97, 1.11], .5); only(['dragon', milo]);
    wolves.forEach(w => w.visible = false); wolfLight.intensity = 0;
    const turn = eio(clamp((t - 146) / 2.4));
    dragonAt(2.6, 36, 3.77, -23, lerp(-0.85, -2.2, turn));
    dragonTick(t, 1.7, .3, -.3, .2, 1.0);
    milo.position.set(25.4, 0, -14); milo.rotation.y = 2.55;
    pose(milo, { e: 'scared', hx: -.1, aL: [.1, 0, .4], aR: [.1, 0, -.4] });
    CAM.dolly(u, V(16, 10, -2), V(17, 9.4, -3), V(28, 5.5, -17.5), V(28.2, 5.4, -17.5), 47); SHARP();
  }],
  // 35 XW flight east at dawn (153.16-157.32)
  [153.16, 157.32, (t, u) => {
    setTOD('dawnGold'); gradeSet(1.18, 1.1, [1.05, .99, .92], .44); only(['dragon', milo]);
    const fly = eio(clamp((t - 153.3) / 3.6));
    dragonAt(3.1, lerp(27, 95, fly), lerp(9, 34, fly), lerp(-18, -72, fly), 2.24);
    dragonG.rotation.x = -.12;
    dragonTick(t, 4.2, .8, null, -.1);
    milo.position.set(25.5, 0, -13); milo.rotation.y = 1.9;
    pose(milo, { e: 'sad', hx: -.3, lean: -.06, aR: [-1.6, 0, -.5], aL: [.1, 0, .3] });
    CAM.dolly(u, V(10, 10, 6), V(11, 10.6, 5), V(48, 17, -38), V(50, 18, -40), 52); SHARP();
  }],
  // 36 M Bram lowers spear, bowed (157.32-161.41)
  [157.32, 161.41, (t, u) => {
    setTOD('dawnGold'); gradeSet(1.16, 1.1, [1.04, .99, .93], .44); only([bram, milo]);
    dragonG.visible = false;
    bram.position.set(22.5, 0, -12.5); bram.rotation.y = .8;
    const low = eio(clamp((t - 157.6) / 1.8));
    pose(bram, { ...P.bramBow, aR: [lerp(-.6, .4, low), 0, -.3] });
    bramSpear.visible = true;
    bramSpear.position.set(23.3, lerp(4.6, 2.6, low), -12.1); bramSpear.rotation.set(lerp(-.7, .15, low), 0, .2);
    milo.position.set(25.8, 0, -14); milo.rotation.y = 2.2;
    pose(milo, { e: 'sad', hx: .15, aL: [.1, 0, .3], aR: [.1, 0, -.3] });
    CAM.dolly(u, V(11, 6, -1), V(11.8, 5.6, -1.8), V(23.5, 2.8, -13), V(23.6, 2.7, -13), 46); SHARP();
  }],
  // 37 INS glowing scale in palm (161.41-167.8)
  [161.41, 167.8, (t, u) => {
    setTOD('dawnGold'); gradeSet(1.2, 1.1, [1.05, .99, .92], .46); only([milo]);
    bramSpear.visible = false;
    palmScale.visible = true;
    const grow = eio(clamp((t - 163.4) / 1.2));
    palmScale.scale.setScalar(Math.max(.001, grow) * 0.9);
    palmScale.position.set(25.9, 3.1, -13.6); palmScale.rotation.set(-1.1, 2.2, .3);
    milo.position.set(25.8, 0, -14); milo.rotation.y = 2.2;
    pose(milo, { e: 'sad', hx: .3, lean: .15, aR: [-1.3, 0, -.3], eR: -1.3, aL: [.1, 0, .3] });
    CAM.dolly(u, V(23.2, 4.9, -8.6), V(23.6, 4.6, -9.2), V(25.9, 3.2, -13.7), V(25.9, 3.2, -13.7), 43); SHARP();
    flash(.12 * grow, [1, .8, .5]);
  }],
  // 38 CU mother gentle (167.8-170.24)
  [167.8, 170.24, (t, u) => {
    setTOD('dawnSoft'); gradeSet(1.16, 1.08, [1.03, .99, .95], .44); only([mother]);
    palmScale.visible = false;
    mother.position.set(6.8, 0, 11.2); mother.rotation.y = Math.PI * .72;
    pose(mother, { ...P.momCalm, hx: .05, aR: [-.7, 0, -.4], eR: -.5 });
    lanternLight.position.set(5.6, 3.6, 10); lanternLight.intensity = 24;
    const p = faceCam(mother, 10, .5, 1.2).add(handheld(t, .25));
    lanternLight.position.copy(p); lanternLight.intensity = 24;
    look(p, faceOf(mother, 4.9 * mother.scale.y), 42); SHARP();
  }],
  // 39 M Milo on porch steps with cloth bundle (170.24-175.07)
  [170.24, 175.07, (t, u) => {
    setTOD('dusk'); gradeSet(1.14, 1.1, [1.04, .98, .93], .46); only([milo]);
    lanternLight.position.set(5.6, 3.6, 10); lanternLight.intensity = 34;
    basket.visible = true; basket.position.set(8.1, 1.25, 9.9); basket.rotation.y = Math.PI * .6;
    milo.position.set(7.9, .9, 10.1); milo.rotation.y = -0.5;
    pose(milo, { ...P.miloSitSteps, aR: [-1.0, 0, -.35], eR: -1.1, e: 'sad' });
    CAM.dolly(u, V(2.5, 3.2, 14.5), V(3.2, 3.0, 13.8), V(8, 2.2, 10.2), V(8, 2.1, 10.2), 46); SHARP();
  }],
  // 40 CU loop line 1+2 Milo face dawn (175.07-179.5)
  [175.07, 179.5, (t, u) => {
    setTOD('dawnSoft'); gradeSet(1.18, 1.1, [1.04, .99, .94], .46); only([milo]);
    basket.visible = false; lanternLight.intensity = 0;
    milo.position.set(7.9, .9, 10.1); milo.rotation.y = Math.PI * .62;
    pose(milo, { e: 'determined', hx: -.02, lean: .05, aL: [.1, 0, .25], aR: [-.8, 0, -.4], eR: -.6, bob: Math.sin(t * 1.2) * .01 });
    const p = faceCam(milo, lerp(11, 9.6, eo(u)), .6, 1).add(handheld(t, .25));
    lanternLight.position.copy(p); lanternLight.intensity = 24;
    look(p, faceOf(milo, 4.9 * milo.scale.y), 42); SHARP();
  }],
  // 41 XW finale: Milo on roof? no—on hill above village, dawn wide, sky empty (179.5-183)
  [179.5, 183.0, (t, u) => {
    setTOD('dawnGold'); gradeSet(1.2, 1.1, [1.05, .99, .92], .42); only([milo]);
    milo.position.set(7.9, .9, 10.1); milo.rotation.y = Math.PI * .62;
    pose(milo, { e: 'sad', hx: -.05, lean: .04, aL: [.1, 0, .25], aR: [.1, 0, -.25] });
    CAM.dolly(u, V(-24, 12, 30), V(-20, 10.5, 26), V(6, 3.5, 2), V(6.3, 3.6, 2.2), 53); SHARP();
  }],
];

// title cards
function bigCard(ctx, t, t0, t1, txt, y, col, size = 118) {
  const k = t - t0;
  if (k < 0 || t > t1) return;
  const a = clamp((t1 - t) / .12) * clamp(k / .12);
  ctx.save(); ctx.globalAlpha = a;
  ctx.translate(ctx.canvas.width / 2, y); ctx.rotate(-.04);
  let fs = size;
  ctx.font = `800 ${fs}px Pop`;
  const w = ctx.measureText(txt).width;
  if (w > 940) { fs = Math.floor(fs * 940 / w); ctx.font = `800 ${fs}px Pop`; }
  ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#120a10'; ctx.lineWidth = fs * .16;
  ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0);
  ctx.restore();
}
overlay((ctx, t) => {
  bigCard(ctx, t, 2.8, 4.9, 'THE BOY WHO FED THE DRAGON', 300, '#ffc46a', 112);
});

onReset(() => { skyDragon.visible = false; for (const sp of puffs) sp.material.opacity = 0; lanternLight.intensity = 0; torchLight.intensity = 0; wolfLight.intensity = 0; });
run(S, { tail: 1.2, trans: 'whip' });
