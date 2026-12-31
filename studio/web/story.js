// EP01 Part 1: "In this town, we live above the demons." — 56 shots, 2:29.6
// Segment times from segments.json (voice). Poses are pure functions of t.
import { THREE, TOD, V, lerp, clamp, eio, eo, run, look, dof, gradeSet, setTOD, mood, flash, handheld, shake, ramp, onReset, CAM, overlay, faceOf, scene, mat, box, cyl, ball, glow, at, group, seed, R, canvasTex, LOOK } from './core.js';
import { cast, avatar, pose, POSES, ACT, walk, runCycle, crowd, crowdPose, life } from './kits/characters.js';
import { town, clouds, house, tree, lamp, fence } from './kits/sets.js';
import { throne } from './kits/props.js';
import { burst, poof, lightning, chapterCard, motes } from './kits/fx.js';
import { monster } from './kits/horror.js';
import { bunker } from './kits/ruins.js';

// ---------------- WORLD: surface town ----------------
town(0, 0); clouds();
TOD.battle = { top:'#232a36', hor:'#5f6a7a', sun:'#ccd4e2', si:2.1, sd:[.2,.7,.3], hs:'#a8b2c2', hg:'#4c5258', hi:1.0, fog:'#77808f', fn:70, ff:520, exp:1.24, cloud:'#8a94a4', stars:0, ri:.7, ray:0, dark:.45 };
seed(7);
// bell tower (custom) at (-16,0,-20)
const stoneM = mat('#8a8378');
const tower = new THREE.Group();
tower.add(at(box(7, 12, 7, stoneM), 0, 6, 0));
tower.add(at(box(8,.9,8, mat('#6f6a60')), 0, 12.4, 0));
tower.add(at(box(8.4, 1, 8.4, mat('#6f6a60')), 0, .5, 0));
tower.add(at(box(2.6, 4.6, .3, mat('#14100c')), 0, 2.3, 3.55));
for (const [px, pz] of [[-2.85,-2.85],[2.85,-2.85],[-2.85,2.85],[2.85,2.85]])
  tower.add(at(box(1.3, 6.2, 1.3, stoneM), px, 15.9, pz));
tower.add(at(box(8.2, 1, 8.2, mat('#6f6a60')), 0, 19.2, 0));
const roof = at(new THREE.Mesh(new THREE.ConeGeometry(6.6, 5, 4), mat('#7a3b2e')), 0, 22.2, 0); roof.rotation.y = Math.PI / 4; tower.add(roof);
tower.add(at(ball(.55, mat('#c9a13c', { metalness: .7, roughness: .35 })), 0, 25, 0));
tower.position.set(-16, 0, -20); scene.add(tower);
const bellPivot = new THREE.Group(); bellPivot.position.set(-16, 18.6, -20); scene.add(bellPivot);
const bell = new THREE.Group();
bell.add(at(cyl(1.05, 1.8, 2.6, mat('#c9a13c', { metalness: .75, roughness: .3 })), 0, -1.6, 0));
bell.add(at(ball(.42, mat('#5a4a1a', { metalness: .6, roughness: .4 })), 0, -3.1, 0));
bell.add(at(box(4.6, .5, .5, mat('#4a3319')), 0, .1, 0));
bellPivot.add(bell);
// bakery stall (-6,0,7): counter + bread + awning
const stall = new THREE.Group();
stall.add(at(box(6, 1.1, 2.4, mat('#8a5a33')), 0, .55, 0));
for (let i = 0; i < 5; i++) stall.add(at(box(1.3, .55, .8, mat('#d99a4e')), -2.2 + i * 1.1, 1.35, .3));
for (const sx of [-2.6, 2.6]) stall.add(at(box(.22, 3, .22, mat('#6b4423')), sx, 1.5, -1));
stall.add(at(box(5.6, .2, .2, mat('#6b4423')), 0, 3.05, -1));
stall.position.set(-6, 0, 11.2); stall.rotation.y = .5; scene.add(stall);
// chess table (5,0,7)
const chessG = new THREE.Group();
chessG.add(at(box(.3, 1.5, .3, mat('#5a3a1a')), -.9, .75, -.9), at(box(.3, 1.5, .3, mat('#5a3a1a')), .9, .75, -.9),
           at(box(.3, 1.5, .3, mat('#5a3a1a')), -.9, .75, .9), at(box(.3, 1.5, .3, mat('#5a3a1a')), .9, .75, .9));
const boardTex = canvasTex(256, 256, g => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#3a2a18' : '#e8d5ae'; g.fillRect(x * 32, y * 32, 32, 32); } });
chessG.add(at(box(3.4, .18, 3.4, mat('#fff', { map: boardTex })), 0, 1.6, 0));
const piece = (x, z, col, big) => { const p = new THREE.Group(); const m = mat(col);
  p.add(at(cyl(big ? .34 : .26, big ? .4 : .3, big ? 1.15 : .7, m, 12), 0, (big ? .58 : .35), 0));
  p.add(at(ball(big ? .3 : .22, m, 1), 0, (big ? 1.3 : .82), 0));
  if (big) { p.add(at(box(.14, .5, .14, m), 0, 1.72, 0)); p.add(at(box(.46, .14, .14, m), 0, 1.78, 0)); }
  p.position.set(x, 1.7, z); chessG.add(p); return p; };
const kingPiece = piece(-.42, .42, '#1c1c22', true);       // black king — the one that moves
piece(-.42, 1.28, '#1c1c22', false); piece(.42, .42, '#1c1c22', false); piece(-1.28, -.42, '#1c1c22', false);
piece(1.28, .42, '#e8e0cc', false); piece(.42, -1.28, '#e8e0cc', false); piece(1.28, 1.28, '#e8e0cc', true);
chessG.position.set(5, 0, 7); chessG.rotation.y = -.6; scene.add(chessG);
// shelter bunker door (13,0,-5)
const shelter = bunker({}); shelter.position.set(13, 0, -5); shelter.rotation.y = -2.2; scene.add(shelter);
// chess chair for grandpa (seat ~1.5)
const chairG = new THREE.Group();
chairG.add(at(box(2, .3, 2, mat('#6b4423')), 0, 1.35, 0));
for (const [lx, lz] of [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]]) chairG.add(at(box(.28, 1.35, .28, mat('#5a3a1a')), lx, .62, lz));
chairG.add(at(box(2, 2.2, .25, mat('#6b4423')), 0, 2.6, -.9));
chairG.position.set(3.4, 0, 5.6); chairG.rotation.y = .85; scene.add(chairG);
// crates the knights/hero sit on
for (const [cx, cz, ch] of [[-2.5, -1.5, 1.2], [1.8, -2.2, 1.2], [1.8, 6.5, 1.1]]) {
  const crate = new THREE.Group();
  crate.add(at(box(2.1, ch, 2.1, mat('#7a5a33')), 0, ch / 2, 0));
  crate.add(at(box(2.3, .22, 2.3, mat('#8a6a3d')), 0, ch - .1, 0));
  crate.position.set(cx, 0, cz); scene.add(crate);
}
// three-meter marker pole (Rule One)
const pole3 = new THREE.Group();
pole3.add(at(cyl(.14, .18, 3.4, mat('#e8e4dc')), 0, 1.7, 0));
for (let i = 0; i < 3; i++) pole3.add(at(box(.42, .34, .42, mat('#c81e1e')), 0, .55 + i * 1.05, 0));
const signTex = canvasTex(256, 128, g => { g.fillStyle = '#f5efdd'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#3a2a18'; g.font = '800 72px Pop'; g.textAlign = 'center'; g.fillText('3 m', 128, 84); g.strokeStyle = '#3a2a18'; g.lineWidth = 8; g.strokeRect(4, 4, 248, 120); });
const sign = new THREE.Mesh(new THREE.PlaneGeometry(2, 1), new THREE.MeshStandardMaterial({ map: signTex, side: THREE.DoubleSide }));
sign.position.set(0, 3.5, .1); pole3.add(sign);
pole3.position.set(7.6, 0, -4.2); pole3.rotation.y = .9; scene.add(pole3);
// the crack in the square (0,0,-4)
const crackG = new THREE.Group(); crackG.position.set(0, 0, -4); scene.add(crackG);
const crackHole = at(new THREE.Mesh(new THREE.CircleGeometry(5.2, 24), mat('#070308')), 0, .07, 0); crackHole.rotation.x = -Math.PI / 2; crackG.add(crackHole);
const crackGlow = at(new THREE.Mesh(new THREE.CircleGeometry(3.6, 24), glow('#ff4d1a', 1.6)), 0, .1, 0); crackGlow.rotation.x = -Math.PI / 2; crackGlow.visible = false; crackG.add(crackGlow);
const crackRocks = new THREE.Group();
for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + .15; if (Math.sin(a) > .42) continue; const r = 4.8 + (i % 3); const rock = at(new THREE.Mesh(new THREE.ConeGeometry(.8 + (i % 3) * .3, 1.1 + (i % 4) * .35, 5), mat('#2a2320')), Math.cos(a) * r, .32, Math.sin(a) * r); rock.rotation.set(Math.sin(a) * .5, 0, Math.cos(a) * .5); crackRocks.add(rock); }
crackG.add(crackRocks); crackRocks.visible = false;
const crackLight = new THREE.PointLight(0xff5a26, 0, 40, 1.8); crackLight.position.set(0, 3, -4); scene.add(crackLight);
const crackBurst = burst({ col: 0xff8a4d, n: 900, size: 1.8, radius: 26 });
const thorn = new THREE.Group();
const thornM = glow('#c26bff', 3.2);
thorn.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.03, .4, 5.4, 8), thornM), 0, 0, 0));
thorn.add(at(ball(.42, glow('#e0a6ff', 4)), 0, 2.7, 0));
thorn.visible = false; scene.add(thorn);
const thornLight = new THREE.PointLight(0xb26bff, 0, 26, 1.8); scene.add(thornLight);

// ---------------- WORLD: underground throne room (x=300) ----------------
const UX = 300;
const ug = new THREE.Group(); ug.position.set(UX, 0, 0); scene.add(ug);
const darkStone = mat('#221a22', { roughness: .95 });
ug.add(at(box(70, 1, 50, darkStone), 0, -.5, 0));
ug.add(at(box(70, 26, 2, darkStone), 0, 13, -16));
ug.add(at(box(2, 26, 50, darkStone), -24, 13, 0));
ug.add(at(box(2, 26, 50, darkStone), 24, 13, 0));
ug.add(at(box(70, 2, 50, mat('#17121a')), 0, 25, 0));
for (const [px, pz] of [[-11, -6], [11, -6], [-16, 4], [16, 4]]) {
  const pil = new THREE.Group();
  pil.add(at(box(2.4, 18, 2.4, mat('#2e2430')), 0, 9, 0));
  pil.add(at(box(3.4, 1.2, 3.4, mat('#3a2e3c')), 0, .6, 0));
  pil.add(at(box(3.4, 1.2, 3.4, mat('#3a2e3c')), 0, 17.4, 0));
  pil.position.set(px, 0, pz); ug.add(pil);
}
const ugThrone = throne({}); ugThrone.scale.setScalar(2.3); ugThrone.position.set(0, 2.4, -13.8); ug.add(ugThrone);
ug.add(at(box(12, 1.2, 6, mat('#2a2030')), 0, .6, -9.5));
ug.add(at(box(9, 1.2, 4.4, mat('#332636')), 0, 1.8, -10.4));
const brazierL = new THREE.PointLight(0xff8a3c, 90, 46, 1.9); brazierL.position.set(UX - 7.5, 4.2, -5); scene.add(brazierL);
const brazierR = new THREE.PointLight(0xff8a3c, 90, 46, 1.9); brazierR.position.set(UX + 7.5, 4.2, -5); scene.add(brazierR);
for (const bx of [-7.5, 7.5]) {
  const br = new THREE.Group();
  br.add(at(cyl(.5, .9, 3.2, mat('#3a3230', { metalness: .5, roughness: .5 })), 0, 1.6, 0));
  br.add(at(cyl(1.5, .7, 1, mat('#4a3a30', { metalness: .6, roughness: .4 })), 0, 3.6, 0));
  br.add(at(ball(1, glow('#ff9a3c', 3.4)), 0, 4.3, 0));
  br.position.set(UX + bx, 0, -5); scene.add(br);
}
const ugBurst = burst({ col: 0xffb36b, n: 700, size: 1.6, radius: 20 });

// ---------------- CAST ----------------
const hero = cast('hero', { acc: ['sword'] });
const girl = cast('heroine', { acc: [['wand', { col: '#ff9ad5' }]] });
const captain = cast('knight');
const knights = []; for (let i = 0; i < 6; i++) knights.push(cast('knight'));
const baker = cast('mom');
const grandpa = cast('grandpa');
const mother = cast('mom', { shirt: '#38bdf8' });
const kid1 = cast('heroine', { hair: 'swoop' }); kid1.scale.setScalar(.55);
const kid2 = cast('puffer', { hair: 'curlMass' }); kid2.scale.setScalar(.55);
const sch1 = cast('heroine', { hair: 'curlMass' }); sch1.scale.setScalar(.58);
const sch2 = cast('puffer', { hair: 'buzz' }); sch2.scale.setScalar(.58);
const dk = cast('king', { skin: '#ded4c8', hairCol: '#d8d4cc' }); dk.scale.setScalar(1.8);
const prince = cast('hero', { skin: '#e8e0d4', shirt: '#1d1428', dark: '#100a18', pants: '#171221', hair: 'long', hairCol: '#0b0b0e', acc: [['wand', { col: '#c26bff' }]] });
prince.scale.setScalar(1.3);
const mons = [monster('MN-01', { height: 3.4 }), monster('MN-01', { height: 3.8 }),
              monster('MN-11', { height: 2.6 }), monster('MN-13', { height: 4.6 }),
              monster('MN-01', { height: 3.6 })];
const folk = crowd(24, V(0, 0, 0), 13, 30);
const ALL = [hero, girl, captain, baker, grandpa, mother, kid1, kid2, sch1, sch2, dk, prince, ...knights, ...mons, ...folk];
// wound patch on girl (visible from seg40) + hero arm bandage (visible from seg28)
const wound = at(box(1.15, 1.3, .3, mat('#a11020')), -.2, 3.15, .52); girl.add(wound);
const bandage = at(box(1.25, .85, 1.25, mat('#e8e0d0')), 0, -1.35, 0);
hero.userData.armR.add(bandage);
// glowing eyes for the final shot
const eyeGlow = new THREE.Group();
for (const ex of [-.31, .31]) eyeGlow.add(at(ball(.13, glow('#ffb36b', 5)), ex, .68, .66));
hero.userData.head.add(eyeGlow);
const PACK = [hero, girl];

function only(list) { for (const o of ALL) o.visible = list.includes(o); }
function swingPose(t, ph = 0, speed = 5.2) {
  const s = Math.sin(t * speed + ph);
  return { aR: [-1.9 + s * 1.1, 0, -.5], eR: -.5 - Math.abs(s) * .4, aL: [-.5, 0, .7], lL: -.55, lR: .45, kR: .3, lean: .22 + s * .06, e: 'angry', bob: Math.abs(Math.cos(t * speed)) * .08 };
}
function guardPose(t, ph = 0) {
  return { aR: [-1.5, 0, -.25], eR: -.7, aL: [-.35, 0, .55], lL: -.4, lR: .35, lean: .12, e: 'worried', bob: Math.sin(t * 2.2 + ph) * .04 };
}
const standBG = (t, u) => { for (const o of [baker, grandpa]) o.visible = false; };
const fightBG = (t) => { crackGlow.visible = true; crackRocks.visible = true; crackLight.intensity = 60 + Math.sin(t * 7) * 18; };


// ---- PART 2 extra props ----
TOD.bruise = { top:'#241432', hor:'#6e3d5c', sun:'#b48ac8', si:1.7, sd:[.3,.5,.4], hs:'#8a6a9a', hg:'#3a2a3a', hi:.85, fog:'#5c4460', fn:60, ff:480, exp:1.15, cloud:'#7a5570', stars:.3, ri:.6, ray:0, dark:.7 };
// scarecrow at the gate (-8,0,-2)
const scare = new THREE.Group();
scare.add(at(cyl(.16, .22, 7, mat('#5a4630')), 0, 3.5, 0));
scare.add(at(box(5.2, .3, .3, mat('#5a4630')), 0, 5.4, 0));
scare.add(at(box(1.5, 1.6, 1.5, mat('#c9a86a')), 0, 6.7, 0));
const sHat = at(new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.1, 12), mat('#8a6a35')), 0, 8, 0); scare.add(sHat);
for (const sd of [-1, 1]) {
  const sl = at(box(2.4, .55, .55, mat('#6b5a3a')), sd * 1.8, 5.1, 0); sl.rotation.z = sd * .18; scare.add(sl);
  scare.add(at(new THREE.Mesh(new THREE.ConeGeometry(.4, 1.1, 6), mat('#c9a86a')), sd * 3.1, 4.7, 0));
}
const scareEyes = new THREE.Group();
for (const ex of [-.32, .32]) scareEyes.add(at(ball(.14, glow('#c6ff7a', 4)), ex, 6.85, .8));
scareEyes.scale.setScalar(0); scare.add(scareEyes);
scare.position.set(-8, 0, -2); scare.rotation.y = .7; scene.add(scare);
// tendrils that take the hero down
const tendrils = new THREE.Group();
const tendM = mat('#3a1028', { roughness: .5, emissive: '#5a1030', emissiveIntensity: .5 });
for (let i = 0; i < 6; i++) {
  const a = i / 6 * Math.PI * 2, tg = new THREE.Group();
  let par = tg;
  for (let k = 0; k < 3; k++) { const seg = new THREE.Group(); seg.position.y = k ? 2.1 : 0; seg.rotation.z = .35 - k * .12; seg.add(at(cyl(.3 - k * .07, .42 - k * .07, 2.3, tendM, 8), 0, 1.05, 0)); par.add(seg); par = seg; }
  tg.position.set(Math.cos(a) * 2.2, 0, Math.sin(a) * 2.2); tg.rotation.y = -a + Math.PI / 2;
  tendrils.add(tg);
}
tendrils.position.set(-1.4, 0, .4); tendrils.visible = false; scene.add(tendrils);
// the rot: black disk that eats the square
const rotDisk = at(new THREE.Mesh(new THREE.CircleGeometry(1, 40), mat('#0a0608', { roughness: 1 })), 0, .09, .5);
rotDisk.rotation.x = -Math.PI / 2; rotDisk.scale.setScalar(0); scene.add(rotDisk);
// crack across the bell (appears in AK)
const bellCrack = at(box(.16, 2.3, .12, mat('#14100c')), .85, -1.7, 1.15); bellCrack.rotation.z = .25; bellCrack.visible = false; bell.add(bellCrack);
function girlDown(t) {
  girl.position.set(1.2, .5, 3.0); girl.rotation.set(-1.38, .5, 0);
  pose(girl, { e: 'sad', hx: -.38, hz: .2, aL: [-.7, 0, 1], aR: [-1.1, 0, -.8] });
}

// ---------------- PART 2 SHOTS (wide framing: cameras ~40% farther than Pt1) ----------------
const S = [
  // 0 he felt it stand up (wide-medium, hero over her body)
  [0, 2.24, (t, u) => {
    setTOD('battle'); gradeSet(.92, 1.14, [.9, .93, 1.06], .44); only([hero, girl]);
    crackGlow.visible = true; crackRocks.visible = true; crackLight.intensity = 55;
    girlDown(t);
    hero.position.set(-2.6, 0, .6); hero.rotation.y = 1.1;
    pose(hero, { e: 'angry', hx: -.1, lean: .15, aL: [-.4, 0, .5], aR: [.3, 0, -.4], eR: -.5 });
    eyeGlow.visible = true; eyeGlow.scale.setScalar(1 + Math.sin(t * 7) * .12);
    CAM.dolly(u, V(6.5, 8, 16), V(5.8, 7.6, 15), V(-1.0, 1.8, 2.0), V(-1.0, 2.0, 2.0), 46); dof(20, .003);
  }],
  // 1 something ancient looked out of his eyes (push-in, face fully framed)
  [2.24, 5.55, (t, u) => {
    setTOD('battle'); gradeSet(.9, 1.18, [.89, .92, 1.07], .48); only([hero, girl]);
    crackLight.intensity = 50; girlDown(t);
    hero.position.set(-1.9, 0, 1.2); hero.rotation.y = 1.25;
    const rise = eio(clamp((t - 2.3) / 1.6));
    pose(hero, { e: 'angry', hx: .08 - rise * .22, lean: .15 - rise * .2, aL: [-.4, 0, .5], aR: [.3, 0, -.4], eR: -.5, bob: Math.sin(t * 2) * .02 });
    eyeGlow.visible = true; eyeGlow.scale.setScalar(.8 + rise * .5 + Math.sin(t * 9) * .08);
    const fx = Math.sin(1.25), fz = Math.cos(1.25), d = lerp(13.5, 11.5, eo(u));
    const fp = faceOf(hero, 4.5);
    look(V(hero.position.x + fx * d, 4.1, hero.position.z + fz * d).add(handheld(t, .35)), V(fp.x, fp.y + 1.2, fp.z), lerp(42, 38, u)); dof(d, .004);
  }],
  // 2 monsters step back (wide line)
  [5.55, 8.81, (t, u) => {
    setTOD('battle'); gradeSet(.94, 1.16, [.91, .94, 1.05], .44); only([mons[0], mons[1], mons[2], prince]);
    fightBG(t);
    const back = eio(clamp((t - 6.7) / 1.2));
    [mons[0], mons[1], mons[2]].forEach((m, i) => {
      m.position.set(-5.8 + i * 5.8, 0, lerp(-2.2, -5.6, back) - (i % 2) * 1.2); m.rotation.y = 0;
      try { m.userData.tick(t, 'idle', .3); } catch (e) {}
    });
    prince.position.set(5.4, 1.6, -1.6); prince.rotation.y = .3;
    pose(prince, { e: 'smirk', aL: [.2, 0, .6], aR: [-.5, 0, -.5], eR: -.8, hx: .15 });
    CAM.dolly(u, V(0, 10, 28), V(0, 9, 26), V(0, 3.8, -4.5), V(0, 4.0, -4.5), 48); dof(30, .002);
  }],
  // 3 prince smiles like a bonfire he lit (medium)
  [8.81, 11.84, (t, u) => {
    setTOD('battle'); gradeSet(.92, 1.17, [.9, .93, 1.07], .46); only([prince]);
    crackLight.intensity = 65;
    prince.position.set(0, 1.6, -5.5); prince.rotation.y = .15;
    pose(prince, { e: 'smirk', aL: [.15, 0, .65], aR: [-.4, 0, -.5], eR: -.9, hx: .12, hy: .25 * Math.sin(t * .7) });
    CAM.dolly(u, V(7, 6, 11), V(6, 5.6, 9.6), V(0, 4.6, -5.5), V(0, 4.8, -5.5), 44); dof(17, .004);
  }],
  // 4 one step — ground cracks (low wide)
  [11.84, 15.13, (t, u) => {
    setTOD('battle'); gradeSet(.92, 1.17, [.9, .93, 1.07], .46); only([hero, prince, mons[0]]);
    fightBG(t);
    const step = eio(clamp((t - 12) / 1.1));
    hero.position.set(lerp(-1.9, -.4, step), 0, lerp(1.2, .2, step)); hero.rotation.y = lerp(1.25, 2.5, step);
    pose(hero, { e: 'angry', lL: -.7 * Math.sin(step * Math.PI), lR: .5 * Math.sin(step * Math.PI), lean: .18, hx: -.05, aR: [.3, 0, -.4], aL: [-.4, 0, .5] });
    crackLight.intensity = 55 + eio(clamp((t - 12.55) / .4)) * 70;
    shake(t, 12.55, .7, .8);
    prince.position.set(2.8, 1.4, -6); prince.rotation.y = .5; pose(prince, { e: 'smirk', hx: .1 });
    mons[0].position.set(-3.4, 0, -3.4); mons[0].rotation.y = .2;
    try { mons[0].userData.tick(t, 'idle', .4); } catch (e) {}
    CAM.dolly(u, V(1.5, 3.6, 17), V(.8, 3.4, 15.4), V(-.5, 2.4, -1), V(-.5, 2.6, -1), 46); dof(19, .003);
  }],
  // 5 one swing, three monsters (wide action)
  [15.13, 18.48, (t, u) => {
    setTOD('battle'); gradeSet(.96, 1.18, [.91, .93, 1.05], .42); only([hero, mons[0], mons[1], mons[2], mons[3]]);
    fightBG(t);
    hero.position.set(-.4, 0, .2); hero.rotation.y = 2.7;
    pose(hero, swingPose(t, 1, 5.8));
    [0, 1, 2].forEach((mi, k) => {
      const m = mons[mi], fall = eio(clamp((t - 15.75 - k * .45) / .8));
      m.position.set(-3.8 + k * 3.4, 0, -2.8 - k * .5); m.rotation.y = .3 - k * .3;
      m.rotation.x = -fall * 1.3; m.position.y = fall * .4;
      try { m.userData.tick(t, fall > .1 ? 'smash' : 'reach', .5); } catch (e) {}
    });
    mons[3].position.set(4.2, 0, -4); mons[3].rotation.y = -.3;
    try { mons[3].userData.tick(t, 'idle', .5); } catch (e) {}
    crackBurst.at(t, 15.55, V(-.4, 3.4, -.8));
    flash(Math.max(0, .35 - (t - 15.6) * 1.1), [1, .8, .55]);
    shake(t, 15.8, .6, .7);
    CAM.dolly(u, V(-4.5, 5.5, 16.5), V(-3.6, 5, 15), V(-.8, 2.8, -2), V(-.8, 3, -2), 46); dof(19, .003);
  }],
  // 6 second swing splits the square (higher wide)
  [18.48, 22.52, (t, u) => {
    setTOD('battle'); gradeSet(.95, 1.18, [.91, .93, 1.06], .44); only([hero, mons[3], mons[4], mons[0]]);
    fightBG(t);
    hero.position.set(-.4, 0, .2); hero.rotation.y = 2.4;
    pose(hero, swingPose(t + .7, 3, 6.2));
    const fall = eio(clamp((t - 19.6) / .9));
    mons[3].position.set(3.8, 0, -3.6); mons[3].rotation.y = -.4;
    mons[3].rotation.x = -fall * 1.25; mons[3].position.y = fall * .5;
    try { mons[3].userData.tick(t, 'smash', .6); } catch (e) {}
    mons[4].position.set(6.4, 0, -4.4); mons[4].rotation.y = -.6;
    try { mons[4].userData.tick(t, 'walk', .4); } catch (e) {}
    mons[0].position.set(-3.8, .4, -2.8); mons[0].rotation.set(-1.3, .3, 0);
    crackGlow.scale.set(1.6, 1, .7);
    crackLight.intensity = 90;
    shake(t, 19.6, .8, .9);
    CAM.dolly(u, V(0, 11, 21), V(0, 9, 18.5), V(0, 2, -2), V(0, 2.2, -2), 46); dof(22, .002);
  }],
  // 7 townsfolk stopped cheering (wide frozen crowd)
  [22.52, 26.01, (t, u) => {
    setTOD('battle'); gradeSet(.9, 1.15, [.9, .94, 1.06], .46); only([hero, ...folk]);
    crackLight.intensity = 45;
    folk.forEach((f, i) => {
      const row = i < 12 ? 0 : 1, k = i % 12;
      const a = (k / 11 - .5) * 2.2, r = 8.5 + row * 3.5;
      f.position.set(-.4 + Math.sin(a) * r, 0, .6 + Math.cos(a) * r);
      f.rotation.y = a + Math.PI;
    });
    crowdPose(folk, t, 'idle');
    hero.position.set(-.4, 0, .6); hero.rotation.y = .2;
    pose(hero, { e: 'angry', lean: .12, hx: -.05, aR: [.3, 0, -.4], aL: [-.4, 0, .5], bob: Math.sin(t * 1.8) * .03 });
    eyeGlow.visible = true;
    CAM.dolly(u, V(0, 11, 24), V(0, 10, 22.2), V(0, 2.2, -.5), V(0, 2.4, -.5), 47); dof(25, .002);
  }],
  // 8 baker lowers pin, kids hide (medium-wide)
  [26.01, 29.81, (t, u) => {
    setTOD('battle'); gradeSet(.9, 1.14, [.9, .94, 1.06], .46); only([baker, sch1, sch2, hero]);
    crackLight.intensity = 40;
    const lower = eio(clamp((t - 26.6) / 1.4));
    baker.position.set(-3.8, 0, 2.4); baker.rotation.y = .45;
    pose(baker, { ...swingPose(t, 1, 4.4), aR: [-1.9 + lower * 1.5, 0, -.5], eR: -.5, e: lower > .6 ? 'worried' : 'angry', lean: .22 - lower * .12 });
    hero.position.set(-1.6, 0, -.6); hero.rotation.y = .15;
    pose(hero, { e: 'angry', lean: .1, aR: [.3, 0, -.4], aL: [-.4, 0, .5] });
    const duck = eio(clamp((t - 27) / 1));
    sch1.position.set(-.2, 0, 5.6); sch1.rotation.y = .25;
    pose(sch1, { drop: -.95 * duck, lL: -1.5 * duck, kL: 1.5 * duck, lR: -1.5 * duck, kR: 1.5 * duck, hx: .35, e: 'worried', aL: [-.5, 0, .7], aR: [-.5, 0, -.7] });
    sch2.position.set(1.7, 0, 5.3); sch2.rotation.y = .1;
    pose(sch2, { drop: -.95 * duck, lL: -1.5 * duck, kL: 1.5 * duck, lR: -1.5 * duck, kR: 1.5 * duck, hx: .35, e: 'worried', aL: [-1.5, 0, .8], aR: [-.5, 0, -.7] });
    CAM.dolly(u, V(-1.2, 5, 19.5), V(-1.5, 4.7, 18.3), V(-.6, 2.2, 2.6), V(-.6, 2.4, 2.6), 47); dof(20, .003);
  }],
  // 9 he crossed the square and knelt beside her (tracking wide)
  [29.81, 31.77, (t, u) => {
    setTOD('battle'); gradeSet(.9, 1.15, [.9, .94, 1.06], .46); only([hero, girl]);
    crackLight.intensity = 38; girlDown(t);
    const walkK = eio(clamp((t - 29.9) / 1.5));
    const hx = lerp(1.6, -1.9, walkK), hz = lerp(.6, 1.2, walkK);
    hero.position.set(hx, 0, hz); hero.rotation.y = lerp(2.9, 1.25, walkK);
    const kneel = eio(clamp((t - 31.2) / .55));
    const wc = walkK < 1 ? { ...walk(t, 7.5, .55) } : {};
    pose(hero, { ...wc, e: 'angry', lL: -1.5 * kneel, kL: 1.5 * kneel, lR: -.4 * kneel, kR: 1.2 * kneel, drop: -1.15 * kneel, lean: .4 * kneel, hx: .4 * kneel, aR: [.3, 0, -.4], aL: [-.4, 0, .5] });
    look(V(hx + 9.5, 5.2, hz + 14.5).add(handheld(t, .4)), V(-1.0, 1.8, 2.2), 46); dof(17, .003);
  }],
  // 10 her sleeve still tied around his arm (close two-shot)
  [31.77, 33.80, (t, u) => {
    setTOD('battle'); gradeSet(.88, 1.13, [.92, .94, 1.04], .42); only([hero, girl]);
    crackLight.intensity = 30; girlDown(t);
    hero.position.set(-1.9, 0, 1.2); hero.rotation.y = 1.25;
    pose(hero, { lL: -1.5, kL: 1.5, lR: -.4, kR: 1.2, drop: -1.15, lean: .35, hx: .45, e: 'sad', aR: [.15, 0, -.55], eR: -.9, aL: [.1, 0, .4] });
    CAM.dolly(u, V(1.5, 4.5, 14.5), V(1, 4.2, 13.6), V(-.7, 1.9, 2.2), V(-.7, 2.1, 2.2), 44); dof(15, .004);
  }],
  // 11 he touched it (hand to bandage)
  [33.80, 35.89, (t, u) => {
    setTOD('battle'); gradeSet(.88, 1.13, [.92, .94, 1.04], .42); only([hero, girl]);
    crackLight.intensity = 28; girlDown(t);
    hero.position.set(-1.9, 0, 1.2); hero.rotation.y = 1.25;
    pose(hero, { lL: -1.5, kL: 1.5, lR: -.4, kR: 1.2, drop: -1.15, lean: .42, hx: .5, e: 'sad', aL: [-1.1, -.4, .3], eL: -1.3, aR: [.15, 0, -.55], eR: -.9 });
    look(V(2.5, 3.8, 11.5).add(handheld(t, .3)), V(-.6, 1.8, 2.2), 43); dof(12, .004);
  }],
  // 12-13 ancient taunts (face medium push)
  [35.89, 42.37, (t, u) => {
    setTOD('battle'); gradeSet(.86, 1.16, [.9, .92, 1.08], .48); only([hero, girl]);
    crackLight.intensity = 24; girlDown(t);
    hero.position.set(-1.9, 0, 1.2); hero.rotation.y = 1.25;
    const turn = clamp((t - 35.9) / 5);
    pose(hero, { lL: -1.5, kL: 1.5, lR: -.4, kR: 1.2, drop: -1.15, lean: .3, hx: .18 - turn * .3, hy: Math.sin(t * .9) * .12, e: 'angry', aL: [-1.1, -.4, .3], eL: -1.3, aR: [.15, 0, -.55], eR: -.9 });
    eyeGlow.visible = true; eyeGlow.scale.setScalar(1.1 + Math.sin(t * 5) * .18);
    const fx = Math.sin(1.25), fz = Math.cos(1.25), d = lerp(13.5, 11.5, eo(u));
    const fp = faceOf(hero, 4.5);
    look(V(hero.position.x + fx * d, 4.0, hero.position.z + fz * d).add(handheld(t, .3)), V(fp.x, fp.y + 1.3, fp.z), lerp(42, 38, u)); dof(d, .004);
  }],
  // 14 it said — wearing his face (two-shot, prince behind)
  [42.37, 45.96, (t, u) => {
    setTOD('battle'); gradeSet(.86, 1.16, [.9, .92, 1.08], .48); only([hero, girl, prince]);
    crackLight.intensity = 26; girlDown(t);
    hero.position.set(-1.9, 0, 1.2); hero.rotation.y = 1.5;
    pose(hero, { lL: -1.5, kL: 1.5, lR: -.4, kR: 1.2, drop: -1.15, lean: .28, hx: .05, hy: .3, e: 'angry', aL: [-1.1, -.4, .3], eL: -1.3, aR: [.15, 0, -.55], eR: -.9 });
    prince.position.set(2.5, 1.4, -4.5); prince.rotation.y = -.4;
    pose(prince, { e: 'smirk', hx: .15, aL: [.2, 0, .5], aR: [-.4, 0, -.5], eR: -.8 });
    CAM.dolly(u, V(6, 4.4, 9), V(5.2, 4.1, 8.2), V(-.4, 3, -.5), V(-.4, 3.2, -.5), 42); dof(11, .003);
  }],
  // 15-16 "Run," — he whispered back (face struggle)
  [45.96, 49.18, (t, u) => {
    setTOD('battle'); gradeSet(.86, 1.16, [.9, .92, 1.08], .48); only([hero, girl]);
    crackLight.intensity = 22; girlDown(t);
    hero.position.set(-1.9, 0, 1.2); hero.rotation.y = 1.25;
    pose(hero, { lL: -1.5, kL: 1.5, lR: -.4, kR: 1.2, drop: -1.15, lean: .38, hx: .3 + Math.sin(t * 6) * .03, hz: Math.sin(t * 7) * .05, e: 'worried', aL: [-.9, 0, .5], eL: -1.5, aR: [-.9, 0, -.5], eR: -1.5 });
    const fx = Math.sin(1.25), fz = Math.cos(1.25);
    const fp = faceOf(hero, 4.5);
    look(V(hero.position.x + fx * 11.5, 4, hero.position.z + fz * 11.5).add(handheld(t, .4)), V(fp.x, fp.y + 1.2, fp.z), 40); dof(11.5, .004);
  }],
  // 17 prince laughs and claps (medium-wide)
  [49.18, 54.48, (t, u) => {
    setTOD('battle'); gradeSet(.88, 1.17, [.9, .92, 1.07], .47); only([prince, hero]);
    crackLight.intensity = 30;
    prince.position.set(0, 1.6, -5.5); prince.rotation.y = 0;
    const clap = Math.abs(Math.sin((t - 49.6) * 2.2));
    pose(prince, { e: 'joy', aL: [-1.15 + clap * .12, 0, .28], aR: [-1.15 + clap * .12, 0, -.28], eL: -.35, eR: -.35, hx: .18, hz: Math.sin(t * 2.2) * .07 });
    hero.position.set(-1.9, 0, 1.2); hero.rotation.y = 1.25;
    pose(hero, { lL: -1.5, kL: 1.5, lR: -.4, kR: 1.2, drop: -1.15, lean: .35, hx: .35, e: 'worried' });
    CAM.dolly(u, V(8, 5.5, 12), V(7, 5.2, 10.8), V(0, 4.8, -5), V(0, 5, -5.2), 43); dof(17, .003);
  }],
  // 18-20 "Beautiful... doors." (slow push)
  [54.48, 58.91, (t, u) => {
    setTOD('battle'); gradeSet(.87, 1.18, [.9, .92, 1.08], .5); only([prince]);
    crackLight.intensity = 34;
    prince.position.set(0, 1.6, -5.5); prince.rotation.y = 0;
    pose(prince, { e: 'smirk', aL: [.2, 0, .6], aR: [-.7, 0, -.55], eR: -.6, hx: .2, hy: .15 * Math.sin(t * .6) });
    const d = lerp(13, 9.8, eo(u));
    look(V(prince.position.x + Math.sin(prince.rotation.y) * d + 1.5, 6.4, prince.position.z + Math.cos(prince.rotation.y) * d).add(handheld(t, .3)), V(0, 6.9, -5.5), 40); dof(d, .004);
  }],
  // 21 steps over the bodies (low wide tracking)
  [58.91, 61.10, (t, u) => {
    setTOD('battle'); gradeSet(.87, 1.17, [.9, .92, 1.08], .48); only([prince, mons[0], mons[1], mons[3]]);
    crackLight.intensity = 32;
    const wk = eio(clamp((t - 59) / 2));
    prince.position.set(lerp(-1, .2, wk), 1.6 - Math.abs(Math.sin(t * 5)) * .18, lerp(-5.5, -1.6, wk)); prince.rotation.y = 0;
    pose(prince, { ...walk(t, 5.5, .5), e: 'smirk', hx: .22 });
    mons[0].position.set(-2.2, .4, -3); mons[0].rotation.set(-1.3, .3, 0);
    mons[1].position.set(1.4, .35, -2.6); mons[1].rotation.set(-1.25, -.8, 0);
    mons[3].position.set(-3.6, .5, -3.4); mons[3].rotation.set(-1.25, .5, 0);
    look(V(12, 4.2, 9).add(handheld(t, .4)), V(prince.position.x, 4.5, prince.position.z), 44); dof(16, .003);
  }],
  // 22 sword raised — caught bare-handed (wide two-shot climax)
  [61.10, 63.80, (t, u) => {
    setTOD('battle'); gradeSet(.88, 1.19, [.9, .92, 1.08], .5); only([hero, prince, girl]);
    crackLight.intensity = 36; girlDown(t);
    hero.position.set(-1.6, 0, 1.8); hero.rotation.y = 2.71;
    const raise = eio(clamp((t - 61.3) / .7));
    pose(hero, { e: 'angry', aR: [-.6 - raise * 2.1, 0, -.4], eR: -.5, aL: [-.5, 0, .7], lL: -.5, lR: .4, lean: .22, hx: -.18 });
    prince.position.set(.2, 1.2, -1.6); prince.rotation.y = -.49;
    const catchK = eio(clamp((t - 62) / .8));
    pose(prince, { e: 'smirk', aR: [-1.5 * catchK, 0, -.15], eR: -.25, aL: [.2, 0, .7], hx: .1, lean: .05 });
    crackBurst.at(t, 62.15, V(-.6, 5.2, .1));
    flash(Math.max(0, .28 - (t - 62.1) * 1.2), [1, .85, .6]);
    shake(t, 62.15, .5, .6);
    CAM.dolly(u, V(1.5, 6, 16.5), V(.8, 5.6, 15.2), V(-.7, 3.1, .1), V(-.7, 3.3, .1), 45); dof(18, .003);
  }],
  // 23 glow died in his palm (hands close-medium)
  [63.80, 65.91, (t, u) => {
    setTOD('battle'); gradeSet(.86, 1.18, [.9, .92, 1.08], .5); only([hero, prince]);
    crackLight.intensity = 30;
    hero.position.set(-1.6, 0, 1.8); hero.rotation.y = 2.71;
    pose(hero, { e: 'shock', aR: [-2.4, 0, -.4], eR: -.5, aL: [-.5, 0, .7], lL: -.5, lR: .4, lean: .2, hx: -.15 });
    prince.position.set(.2, 1.2, -1.6); prince.rotation.y = -.49;
    pose(prince, { e: 'smirk', aR: [-1.5, 0, -.15], eR: -.25, aL: [.2, 0, .7], hx: .14 });
    eyeGlow.scale.setScalar(Math.max(.2, 1 - (t - 63.8) * .5));
    CAM.dolly(u, V(3.2, 5, 11.5), V(2.6, 4.8, 10.6), V(-.7, 4.3, .2), V(-.7, 4.4, .2), 43); dof(13, .004);
  }],
  // 24 power was never his (hero face falls, glow dies)
  [65.91, 68.66, (t, u) => {
    setTOD('battle'); gradeSet(.85, 1.17, [.9, .92, 1.07], .5); only([hero, prince, girl]);
    crackLight.intensity = 28; girlDown(t);
    if (t > 66.3) eyeGlow.visible = false;
    hero.position.set(-1.6, 0, 1.8); hero.rotation.y = 2.71;
    pose(hero, { e: 'worried', aR: [-2.2, 0, -.4], eR: -.6, aL: [-.5, 0, .7], lL: -.5, lR: .4, lean: .24, hx: .18 });
    prince.position.set(.2, 1.2, -1.6); prince.rotation.y = -.49;
    pose(prince, { e: 'smirk', aR: [-1.5, 0, -.15], eR: -.25, hx: .16 });
    const fa = 3.62;
    const fp = faceOf(hero, 4.5);
    look(V(hero.position.x + Math.sin(fa) * 12.5, 4.6, hero.position.z + Math.cos(fa) * 12.5).add(handheld(t, .3)), V(fp.x, fp.y + 1.1, fp.z), 41); dof(12.5, .004);
  }],
  // 25 bait / door (prince orbit)
  [68.66, 72.02, (t, u) => {
    setTOD('battle'); gradeSet(.86, 1.18, [.9, .92, 1.08], .5); only([prince, hero]);
    crackLight.intensity = 30;
    prince.position.set(.2, 1.2, -1.6); prince.rotation.y = -.49;
    pose(prince, { e: 'smirk', aR: [-1.2, 0, -.3], eR: -.5, aL: [.25, 0, .65], hx: .18, hy: .3 });
    hero.position.set(-1.6, 0, 1.8); hero.rotation.y = 2.71;
    pose(hero, { e: 'worried', aR: [-1.6, 0, -.4], eR: -.8, hx: .3, lean: .2 });
    CAM.orbit(u, V(.2, 1.2, -1.6), 14, .7, -.15, 5.8, 5.6, 43); dof(14, .003);
  }],
  // 26 sky turned the color of a bruise (wide town, purple grade)
  [72.02, 74.21, (t, u) => {
    setTOD('bruise'); gradeSet(.8, 1.16, [.95, .85, 1.12], .5); only([hero, prince, folk]);
    crackLight.intensity = 22;
    crowdPose(folk, t, 'idle');
    hero.position.set(-1.6, 0, 1.8); hero.rotation.y = 2.71;
    pose(hero, { e: 'worried', aR: [-.8, 0, -.5], eR: -.9, hx: .25, lean: .18 });
    prince.position.set(.2, 1.2, -1.6); prince.rotation.y = -.49;
    pose(prince, { e: 'smirk', hx: .1 });
    CAM.dolly(u, V(0, 11, 24), V(0, 9.5, 21), V(0, 3, -3), V(0, 3.5, -4), 46); dof(26, .002);
  }],
  // 27 demon king steps out of the dark (wide entrance at crack)
  [74.21, 77.40, (t, u) => {
    setTOD('bruise'); gradeSet(.82, 1.17, [.94, .86, 1.12], .52); only([dk, prince, hero]);
    crackGlow.visible = true; crackRocks.visible = true;
    crackLight.intensity = 45;
    const rise = eio(clamp((t - 74.4) / 1.8));
    dk.position.set(0, -2.5 + rise * 2.5, -4.2); dk.rotation.y = 0;
    pose(dk, { e: 'suspicious', aL: [.05, 0, .5], aR: [.05, 0, -.5], eL: -.35, eR: -.35, hx: .12 });
    prince.position.set(-3.4, 0, -2.6); prince.rotation.y = .7;
    pose(prince, { e: 'worried', hx: .2, aL: [.2, 0, .4], aR: [.2, 0, -.4] });
    hero.position.set(-1.6, 0, 1.8); hero.rotation.y = 2.71;
    pose(hero, { e: 'shock', aR: [-.8, 0, -.5], eR: -.9, hx: -.1, lean: .1 });
    crackBurst.at(t, 74.6, V(0, 2, -4));
    shake(t, 74.8, .6, 1);
    CAM.dolly(u, V(-11, 4.6, 14), V(-10, 4.4, 12.8), V(0, 4.2, -4.2), V(0, 4.5, -4.2), 46); dof(19, .003);
  }],
  // 28 temperature fell, fire leaned away (wide square going cold)
  [77.40, 80.54, (t, u) => {
    setTOD('bruise'); gradeSet(.78, 1.18, [.88, .9, 1.14], .54); only([dk, hero, prince, folk, girl]);
    girlDown(t);
    crackLight.intensity = Math.max(6, 45 - (t - 77.4) * 13);
    crowdPose(folk, t, 'idle');
    dk.position.set(0, 0, -4.2); dk.rotation.y = 0;
    pose(dk, { e: 'suspicious', aL: [.05, 0, .5], aR: [.05, 0, -.5], eL: -.35, eR: -.35, hx: .18 });
    prince.position.set(3.4, 0, -3); prince.rotation.y = -.8; pose(prince, { e: 'worried', hx: .22 });
    hero.position.set(-1.6, 0, 1.8); hero.rotation.y = 2.71;
    pose(hero, { e: 'shock', hx: -.12, aR: [-.8, 0, -.5], eR: -.9 });
    CAM.dolly(u, V(0, 6.5, 19), V(0, 5.5, 17), V(0, 3.9, -2), V(0, 4.1, -2), 46); dof(20, .002);
  }],
  // 29 K: "No revenge story survives contact with a king."
  [80.54, 84.38, (t, u) => {
    setTOD('bruise'); gradeSet(.8, 1.19, [.92, .87, 1.13], .55); only([dk]);
    crackLight.intensity = 10;
    dk.position.set(0, 0, -4.2); dk.rotation.y = .15;
    pose(dk, { e: 'smirk', aR: [-.6, 0, -.6], eR: -.5, aL: [-.2, 0, .5], hx: .1, hy: -.2 });
    CAM.dolly(u, V(6.8, 7.2, 10), V(5.9, 6.8, 8.6), V(0, 7.3, -4.2), V(0, 7.5, -4.2), 42); dof(16, .004);
  }],
  // 30 he broke the hero's sword arm (wide grab + snap)
  [84.38, 86.18, (t, u) => {
    setTOD('bruise'); gradeSet(.8, 1.19, [.92, .87, 1.13], .55); only([dk, hero, girl]);
    crackLight.intensity = 10; girlDown(t);
    const grab = eio(clamp((t - 84.6) / .7));
    dk.position.set(lerp(.8, -.2, grab), 0, lerp(-3.4, -2.2, grab)); dk.rotation.y = .2;
    pose(dk, { e: 'angry', aR: [-1.3 * grab, 0, -.3], eR: -.4, aL: [.05, 0, .5], lean: .15 * grab, hx: .15 });
    hero.position.set(-1.6, 0, 1.8); hero.rotation.y = 2.71;
    const brk = eio(clamp((t - 85.1) / .5));
    pose(hero, { e: 'shock', aR: [-.8 + brk * .5, 0, -.9], eR: -.9 + brk * 1.1, aL: [-.5, 0, .7], hx: -.25, lean: .3 * brk, bob: Math.sin(t * 8) * .03 * brk });
    crackBurst.at(t, 85.15, V(-1.1, 3.6, .6));
    shake(t, 85.15, .9, .7);
    CAM.dolly(u, V(4.2, 4.8, 15), V(3.5, 4.5, 13.8), V(-.8, 3.8, -.4), V(-.8, 4.0, -.4), 45); dof(18, .003);
  }],
  // 31 tendrils took him down (wide)
  [86.18, 91.02, (t, u) => {
    setTOD('bruise'); gradeSet(.78, 1.19, [.91, .86, 1.14], .56); only([dk, hero, girl]);
    crackLight.intensity = 9; girlDown(t); tendrils.visible = true;
    dk.position.set(-.2, 0, -6.2); dk.rotation.y = .2;
    pose(dk, { e: 'suspicious', aR: [-.9, 0, -.4], eR: -.5, aL: [.05, 0, .5], hx: .2 });
    const fall = eio(clamp((t - 86.6) / 1.6));
    hero.position.set(lerp(-1.6, -1.5, fall), 0, lerp(1.8, .6, fall)); hero.rotation.y = 2.71;
    hero.rotation.x = -fall * .5; hero.position.y = fall * .2;
    pose(hero, { e: 'shock', aR: [-.3, 0, -.9], eR: .2, aL: [-.8, 0, .8], drop: -1.15 * fall, lL: -1.5 * fall, kL: 1.5 * fall, lR: -.4 * fall, kR: 1.2 * fall, lean: .35, hx: .3 });
    tendrils.position.set(hero.position.x, 0, hero.position.z);
    tendrils.scale.setScalar(.35 + fall * .45);
    tendrils.rotation.y = Math.sin(t * 1.3) * .08;
    CAM.dolly(u, V(-9, 7, 13), V(-8.2, 6.6, 12), V(-1.0, 3.4, 0), V(-1.0, 3.5, 0), 46); dof(21, .003);
  }],
  // 32 he tried to stand (medium-wide struggle)
  [91.02, 96.51, (t, u) => {
    setTOD('bruise'); gradeSet(.76, 1.18, [.91, .86, 1.14], .56); only([hero, girl, dk]);
    crackLight.intensity = 8; girlDown(t); tendrils.visible = true;
    dk.position.set(-.2, 0, -5.5); dk.rotation.y = .2;
    pose(dk, { e: 'suspicious', aR: [-.5, 0, -.5], eR: -.6, hx: .3 });
    const at1 = eio(clamp((t - 91.3) / 1.6)), at2 = eio(clamp((t - 94.2) / 1.2));
    const rise = at1 * (1 - at2 * .75);
    hero.position.set(-1.5, 0, .6); hero.rotation.y = 2.71; hero.rotation.x = -.5 * (1 - rise * .6); hero.position.y = .2 * (1 - rise);
    pose(hero, { e: 'worried', aR: [-.3, 0, -.95], eR: .25, aL: [-1, 0, .8], eL: -.4, drop: -1.15 + rise * .75, lL: -1.5 + rise * 1.1, kL: 1.5 - rise * 1.1, lR: -.4 + rise * .2, kR: 1.2 - rise * .8, lean: .35 - rise * .15, hx: .35 - rise * .3, bob: Math.sin(t * 9) * .04 * (1 - rise) });
    tendrils.scale.setScalar(.85 - rise * .15);
    CAM.dolly(u, V(-7.5, 6, 13), V(-6.8, 5.7, 12), V(-1.2, 2.9, .6), V(-1.2, 3.1, .6), 45); dof(19, .003);
  }],
  // 33 he died still reaching for her sleeve (wide tableau)
  [96.51, 98.35, (t, u) => {
    setTOD('bruise'); gradeSet(.74, 1.17, [.91, .86, 1.13], .58); only([hero, girl, dk]);
    crackLight.intensity = 7; girlDown(t); tendrils.visible = true;
    dk.position.set(-.2, 0, -6.2); dk.rotation.y = .2;
    pose(dk, { e: 'suspicious', aR: [-.3, 0, -.5], hx: .32 });
    const die = eio(clamp((t - 96.7) / .9));
    hero.position.set(-1.5, .2 * (1 - die), .6); hero.rotation.set(-.5 - die * .85, 2.71, 0);
    pose(hero, { e: 'sad', aR: [-1.5, 0, -.6], eR: .15, aL: [-.5, 0, .8], drop: -.4 * (1 - die), lL: -.4, kL: .8, hx: .2, hz: .15 });
    CAM.dolly(u, V(-11, 5, 14.5), V(-10.2, 4.7, 13.4), V(-.7, 2.6, .6), V(-.7, 2.5, .6), 46); dof(21, .003);
  }],
  // 34 ground began to rot (disk spreads)
  [98.35, 100.31, (t, u) => {
    setTOD('bruise'); gradeSet(.72, 1.17, [.91, .85, 1.14], .58); only([hero, girl, dk]);
    girlDown(t); tendrils.visible = false;
    crackGlow.visible = false; crackLight.intensity = 4;
    const grow = eio(clamp((t - 98.5) / 1.6));
    rotDisk.scale.setScalar(.5 + grow * 13);
    dk.position.set(-.2, 0, -5.5); dk.rotation.y = .2; pose(dk, { e: 'suspicious', hx: .3 });
    hero.position.set(-1.5, 0, .6); hero.rotation.set(-1.35, 2.71, 0);
    pose(hero, { e: 'sad', aR: [-1.5, 0, -.6], eR: .15, aL: [-.5, 0, .8], hx: .2, hz: .15 });
    CAM.dolly(u, V(0, 9, 19), V(0, 7.5, 17), V(0, 2.3, .5), V(0, 2.2, .5), 46); dof(20, .002);
  }],
  // 35 flowers blackened, well tar (pan across ruined square)
  [100.31, 103.37, (t, u) => {
    setTOD('bruise'); gradeSet(.7, 1.16, [.9, .84, 1.15], .6); only([hero, girl, dk, baker]);
    girlDown(t);
    rotDisk.scale.setScalar(20);
    dk.position.set(-.2, 0, -5.5); dk.rotation.y = .2; pose(dk, { e: 'suspicious', hx: .3 });
    hero.position.set(-1.5, 0, .6); hero.rotation.set(-1.35, 2.71, 0);
    pose(hero, { e: 'sad', aR: [-1.5, 0, -.6], eR: .15, hx: .2, hz: .15 });
    baker.position.set(-6, 0, 9.2); baker.rotation.y = .35;
    pose(baker, { e: 'shock', hx: -.1, aL: [.2, 0, .4], aR: [.2, 0, -.4] });
    CAM.dolly(u, V(-11, 5, 15), V(8, 4.2, 12.5), V(-4, 2, 4), V(2, 2, 1), 44); dof(18, .002);
  }],
  // 36 grass black ring, windows frost (high wide)
  [103.37, 106.85, (t, u) => {
    setTOD('bruise'); gradeSet(.68, 1.15, [.9, .84, 1.15], .62); only([hero, girl, dk, folk]);
    LOOK.night = 1;
    girlDown(t);
    rotDisk.scale.setScalar(30);
    dk.position.set(-.2, 0, -5.5); dk.rotation.y = .2; pose(dk, { e: 'suspicious', hx: .3 });
    hero.position.set(-1.5, 0, .6); hero.rotation.set(-1.35, 2.71, 0);
    pose(hero, { e: 'sad', aR: [-1.5, 0, -.6], eR: .15, hx: .2, hz: .15 });
    crowdPose(folk, t, 'idle');
    CAM.dolly(u, V(0, 14, 27), V(0, 12, 24), V(0, 2, -4), V(0, 2, -5), 46); dof(30, .0015);
  }],
  // 37 scarecrow grew a face (medium)
  [106.85, 108.53, (t, u) => {
    LOOK.night = 0;
    setTOD('bruise'); gradeSet(.7, 1.16, [.9, .84, 1.15], .58); only([]);
    const growF = eio(clamp((t - 107.3) / .7));
    scareEyes.scale.setScalar(Math.max(.001, growF));
    CAM.dolly(u, V(-2.2, 4.2, 5.2), V(-3, 4, 4.2), V(-8, 4.9, -2), V(-8, 5.1, -2), 43); dof(11, .004);
  }],
  // 38 great bell cracked (belfry)
  [108.53, 111.29, (t, u) => {
    LOOK.night = 0;
    setTOD('bruise'); gradeSet(.72, 1.17, [.9, .85, 1.14], .56); only([]);
    const amp = Math.max(0, 1 - (t - 108.7) / .8);
    bellPivot.rotation.z = Math.sin((t - 108.5) * 3.2) * .3 * amp;
    bellPivot.rotation.x = Math.sin((t - 108.5) * 2.1) * .1 * amp;
    bellCrack.visible = t > 109;
    shake(t, 109, .5, .6);
    CAM.dolly(u, V(-13, 14.5, -8), V(-14, 15.2, -10.5), V(-16, 15.5, -20), V(-16, 15.4, -20), 44); dof(14, .003);
  }],
  // 39 heartbeat slower, hungrier (underground pulse)
  [111.29, 115.83, (t, u) => {
    LOOK.night = 0;
    setTOD('tomb'); gradeSet(.9, 1.18, [.9, .84, 1.1], .58); only([dk]);
    dk.position.set(UX, 0, -6.5); dk.rotation.y = 0;
    pose(dk, { e: 'suspicious', aL: [.05, 0, .5], aR: [.05, 0, -.5], eL: -.35, eR: -.35, hx: .2 });
    const pulse = Math.max(0, Math.sin(t * 3.1)) ** 3;
    brazierL.intensity = 60 + pulse * 70; brazierR.intensity = 60 + pulse * 70;
    ugBurst.at(t, 111.4, V(UX, 3, -7));
    CAM.dolly(u, V(UX - 16, 6.5, 13), V(UX - 11, 5, 8.5), V(UX, 5.5, -6.5), V(UX, 5.8, -7), 42); dof(18, .002);
  }],
  // 40 something settled in to wait (slow push on throne)
  [115.83, 118.66, (t, u) => {
    LOOK.night = 0;
    setTOD('tomb'); gradeSet(.88, 1.19, [.9, .84, 1.11], .6); only([dk]);
    dk.position.set(UX, 0, -6.5); dk.rotation.y = 0;
    pose(dk, { e: 'smirk', aL: [.05, 0, .5], aR: [.05, 0, -.5], eL: -.35, eR: -.35, hx: .25 });
    const pulse = Math.max(0, Math.sin(t * 3.1)) ** 3;
    brazierL.intensity = 55 + pulse * 65; brazierR.intensity = 55 + pulse * 65;
    CAM.dolly(u, V(UX - 11, 5, 8), V(UX - 8.5, 4.6, 6), V(UX, 6, -7), V(UX, 6.5, -8), 42); dof(15, .003);
  }],
  // 41 sky no longer blue (belfry against bruised sky)
  [118.66, 120.67, (t, u) => {
    LOOK.night = 0;
    setTOD('bruise'); gradeSet(.75, 1.14, [.95, .85, 1.12], .5); only([]);
    CAM.dolly(u, V(-8, 9, -6), V(-10, 11.5, -9), V(-16, 19, -20), V(-16, 21, -20), 44); dof(60, .0008);
  }],
  // 42 in this town we USED to live above the demons (town wide, warmer memory tint)
  [120.67, 122.78, (t, u) => {
    LOOK.night = 0;
    setTOD('bruise'); gradeSet(.82, 1.1, [1.0, .92, 1.05], .48); only([hero, girl, dk]);
    girlDown(t);
    rotDisk.scale.setScalar(30);
    dk.position.set(-.2, 0, -5.5); dk.rotation.y = .2; pose(dk, { e: 'suspicious', hx: .3 });
    hero.position.set(-1.5, 0, .6); hero.rotation.set(-1.35, 2.71, 0);
    pose(hero, { e: 'sad', aR: [-1.5, 0, -.6], eR: .15, hx: .2, hz: .15 });
    CAM.dolly(u, V(0, 8, 23), V(0, 7, 21), V(0, 3, -3), V(0, 3.2, -3), 46); dof(24, .002);
  }],
  // 43 demons live above us (low angle, DK looming over crack rim)
  [122.78, 124.25, (t, u) => {
    LOOK.night = 0;
    setTOD('bruise'); gradeSet(.78, 1.18, [.92, .85, 1.13], .55); only([dk]);
    crackLight.intensity = 14;
    dk.position.set(0, 0, -4.6); dk.rotation.y = 0;
    pose(dk, { e: 'suspicious', aL: [.05, 0, .55], aR: [.05, 0, -.55], eL: -.3, eR: -.3, hx: .22 });
    CAM.dolly(u, V(-3.5, 1.6, 9), V(-3, 2.4, 7.6), V(0, 5.6, -4.6), V(0, 6, -4.6), 44); dof(15, .003);
  }],
  // 44 every morning it trembles (grey morning town)
  [124.25, 126.47, (t, u) => {
    LOOK.night = 0;
    setTOD('battle'); gradeSet(.8, 1.12, [.9, .93, 1.1], .5); only([folk]);
    crowdPose(folk, t, 'idle');
    shake(t, 124.7, .5, .9);
    CAM.dolly(u, V(0, 7, 21), V(0, 6.4, 19.5), V(0, 2.5, -2), V(0, 2.7, -2), 46); dof(22, .002);
  }],
  // 45 heartbeat (bell tower wide, still)
  [126.47, 128.67, (t, u) => {
    LOOK.night = 0;
    setTOD('battle'); gradeSet(.78, 1.13, [.9, .93, 1.1], .52); only([]);
    bellPivot.rotation.z = Math.sin(t * 1.2) * .008;
    CAM.dolly(u, V(-7, 12, -2), V(-9, 13.5, -6), V(-16, 15, -20), V(-16, 15, -20), 44); dof(20, .002);
  }],
  // 46 then we make breakfast (haunted stall wide)
  [128.67, 129.82, (t, u) => {
    LOOK.night = 0;
    setTOD('battle'); gradeSet(.78, 1.12, [.92, .94, 1.08], .5); only([baker]);
    baker.position.set(-6, 0, 9.2); baker.rotation.y = .35;
    pose(baker, { e: 'sad', hx: .3, aL: [-.9, 0, .25], aR: [-.9, 0, -.25], eL: -.6, eR: -.6, lean: .22, bob: -Math.abs(Math.sin(t * 2.6)) * .06 });
    CAM.dolly(u, V(2, 4.5, 20), V(1.4, 4.2, 19), V(-6, 3.2, 9.2), V(-6, 3.4, 9.2), 44); dof(16, .003);
  }],
  // 47 and we never — ever — dig. (sign push, final)
  [129.82, 132.05, (t, u) => {
    LOOK.night = 0;
    setTOD('battle'); gradeSet(.72, 1.14, [.9, .92, 1.1], .56); only([hero, girl]);
    girlDown(t);
    pole3.rotation.y = .15;
    hero.position.set(6.1, 0, -2.1); hero.rotation.set(-1.35, .8, 0);
    pose(hero, { e: 'sad', aR: [-1.5, 0, -.6], eR: .15, hx: .2, hz: .15 });
    CAM.push(u, V(1, 4.2, 3.5), V(2.2, 4, 2.2), V(7.6, 2.9, -4.2), 43);
  }],
];

overlay((ctx, t) => {
  chapterCard(ctx, t, 35.9, 38.4, 'THE ANCIENT', { col: '#ff9a5c' });
});

run(S, { tail: 1.0, trans: 'whip' });
