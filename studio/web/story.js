// EP01 Part 1: "In this town, we live above the demons." — 56 shots, 2:29.6
// Segment times from segments.json (voice). Poses are pure functions of t.
import { THREE, TOD, V, lerp, clamp, eio, eo, run, look, dof, gradeSet, setTOD, mood, flash, handheld, shake, ramp, onReset, CAM, overlay, faceOf, scene, mat, box, cyl, ball, glow, at, group, seed, R, canvasTex } from './core.js';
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
const wound = at(box(1.15, 1.3, .3, mat('#a11020')), -.2, 3.15, .52); wound.visible = false; girl.add(wound);
const bandage = at(box(1.25, .85, 1.25, mat('#e8e0d0')), 0, -1.35, 0); bandage.visible = false;
hero.userData.armR.add(bandage);
// glowing eyes for the final shot
const eyeGlow = new THREE.Group();
for (const ex of [-.31, .31]) eyeGlow.add(at(ball(.13, glow('#ffb36b', 5)), ex, .68, .66));
eyeGlow.visible = false; hero.userData.head.add(eyeGlow);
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

// ---------------- SHOTS ----------------
// times: segment starts (segments.json). Split points inside long segments estimated by word fraction.
const S = [
  // 0 HOOK fly-over the rule
  [0, 1.83, (t, u) => {
    setTOD('day'); gradeSet(1.32, 1.1, [1.03, 1, .96], .22); only([folk]);
    crowdPose(folk, t, 'idle');
    CAM.fly(u, V(-95, 62, 145), V(-15, 11, 30), V(0, 0, -20), V(0, 2, -2), 46); dof(160, .0004);
  }],
  // 1 below the streets: throne room wide
  [1.83, 4.01, (t, u) => {
    setTOD('tomb'); gradeSet(1.05, 1.12, [.95, .9, 1.02], .5); only([dk, prince]);
    dk.position.set(UX, 0, -6.5); dk.rotation.y = 0;
    pose(dk, { e: 'suspicious', aL: [-.5, 0, .5], aR: [-.5, 0, -.5], eL: -.8, eR: -.8, hx: .18, bob: 0 });
    prince.position.set(UX - 5.5, 0, -2); prince.rotation.y = .7;
    pose(prince, { e: 'smirk', aL: [.1, 0, .3], aR: [.1, 0, -.3], hx: .06 });
    brazierL.intensity = 90 * flickerish(t, 3); brazierR.intensity = 90 * flickerish(t, 8);
    CAM.dolly(u, V(UX - 24, 8, 18), V(UX - 12, 5, 9), V(UX, 5, -5), V(UX, 5.5, -6.5), 42); dof(26, .002);
  }],
  // 2 morning tremor in the street
  [4.01, 6.24, (t, u) => {
    setTOD('day'); gradeSet(1.28, 1.08, [1.03, 1, .95], .26); only([folk, baker]);
    baker.position.set(-6, 0, 9.2); baker.rotation.y = .35;
    pose(baker, { e: 'smile', aL: [-.9, 0, .25], aR: [-.9, 0, -.25], eL: -.6, eR: -.6, lean: .25, hx: .15, bob: -Math.abs(Math.sin(t * 6.3)) * .1 });
    shake(t, 4.4, .5, .9); shake(t, 5.4, .4, .7);
    look(V(-1, 4, 17).add(handheld(t, .6)), faceOf(baker, 4.2), 44); dof(15, .003);
  }],
  // 3 heartbeat: grandpa + mug rattles
  [6.24, 9.14, (t, u) => {
    setTOD('day'); gradeSet(1.24, 1.06, [1.03, 1, .94], .28); only([grandpa, folk]);
    grandpa.position.set(4.2, 0, 9.6); grandpa.rotation.y = Math.PI + .5;
    pose(grandpa, { e: 'smile', aR: [-1.15, 0, -.35], eR: -1.5, aL: [-.7, 0, .3], eL: -.9, lean: .1, hx: .2, bob: Math.sin(t * 2) * .03 });
    shake(t, 6.7, .55, 1.1);
    look(V(4.2 + Math.sin(grandpa.rotation.y) * 11, 4.4, 9.6 + Math.cos(grandpa.rotation.y) * 11).add(handheld(t, .5)), faceOf(grandpa, 4.1), 42); dof(9, .004);
  }],
  // 4 above us: bakery + bell tower
  [9.14, 11.72, (t, u) => {
    setTOD('day'); gradeSet(1.3, 1.08, [1.04, 1, .95], .24); only([baker, sch1, sch2]);
    baker.position.set(-6, 0, 9.2); baker.rotation.y = .35;
    pose(baker, { e: 'joy', aL: [-.9, 0, .3], aR: [-.9, 0, -.3], eL: -.55, eR: -.55, lean: .28, hx: .18, bob: -Math.abs(Math.sin(t * 5.6)) * .12 });
    for (const [k, kd] of [[sch1, 1], [sch2, -1]]) {
      const zz = lerp(-6, 5, clamp((t - 9.3) / 2.2)); k.position.set(-3.5 + kd * 1.1, 0, zz); k.rotation.y = 0;
      pose(k, { ...runCycle(t + kd), e: 'joy' });
    }
    bellPivot.rotation.z = Math.sin(t * 3.4) * .05;
    CAM.dolly(u, V(-3, 5.5, 18), V(-4.5, 5, 16.5), V(-9, 4, -4), V(-10, 5, -8), 44); dof(24, .002);
  }],
  // 5 below us: the king with no reflection — mirror-dark pool
  [11.72, 14.29, (t, u) => {
    setTOD('tomb'); gradeSet(1.02, 1.14, [.94, .88, 1.04], .55); only([dk]);
    dk.position.set(UX, 0, -6.5); dk.rotation.y = 0;
    pose(dk, { e: 'suspicious', aL: [.05, 0, .5], aR: [.05, 0, -.5], eL: -.35, eR: -.35, hx: .3, lean: .06 });
    brazierL.intensity = 95 * flickerish(t, 5); brazierR.intensity = 95 * flickerish(t, 11);
    const a = lerp(-.55, .35, u);
    look(V(UX + Math.sin(a) * 13.5, 5.6, -6.5 + Math.cos(a) * 13.5), faceOf(dk, 4.65), 40); dof(13.5, .004);
  }],
  // 6a the baker kneads
  [14.29, 16.6, (t, u) => {
    setTOD('day'); gradeSet(1.28, 1.08, [1.03, 1, .95], .25); only([baker]);
    baker.position.set(-6, 0, 9.2); baker.rotation.y = .35;
    pose(baker, { e: 'smile', aL: [-.95 + Math.sin(t * 5.4) * .17, 0, .22], aR: [-.95 - Math.sin(t * 5.4) * .17, 0, -.22], eL: -.5, eR: -.5, lean: .3, hx: .18, bob: -Math.abs(Math.sin(t * 5.4)) * .1 });
    look(V(-6 + Math.sin(.35) * 7.5, 4.2, 9.2 + Math.cos(.35) * 7.5).add(handheld(t)), faceOf(baker, 4.0), 42); dof(7.5, .004);
  }],
  // 6b the kids race
  [16.6, 19.49, (t, u) => {
    setTOD('day'); gradeSet(1.3, 1.1, [1.03, 1, .94], .24); only([sch1, sch2, kid1, kid2]);
    const kids = [sch1, sch2, kid1, kid2];
    kids.forEach((k, i) => {
      const zz = lerp(14, -8, clamp((t - 16.6 - i * .35) / 2.6 + u * .18));
      k.position.set(-2.5 + (i % 2) * 2.4 + Math.sin(t * 9 + i) * .25, 0, zz); k.rotation.y = Math.PI;
      pose(k, { ...runCycle(t * 1.05 + i * 1.7), e: 'joy' });
    });
    CAM.track(u, sch1, 9, 3.6, 2.5, 42); dof(12, .003);
  }],
  // 7 the tremor moves his king exactly one square
  [19.49, 22.25, (t, u) => {
    setTOD('day'); gradeSet(1.18, 1.1, [1.0, .98, .95], .34); only([grandpa]);
    grandpa.position.set(3.4, 0, 5.6); grandpa.rotation.y = .85;
    pose(grandpa, { ...ACT.sit(1.5), e: 'worried', hx: .42, hz: .06 });
    const slide = clamp((t - 20.85) / .55); const se = eio(slide);
    kingPiece.position.x = -.42 + se * .86; kingPiece.position.z = .42 - se * .2;
    shake(t, 20.85, .35, .6);
    CAM.dolly(u, V(10.5, 4.6, 11.5), V(9, 3.8, 10), V(4.4, 1.6, 6.4), V(4.4, 1.9, 6.4), 44); dof(8, .005);
  }],
  // 8 knights polish swords at the gate
  [22.25, 24.34, (t, u) => {
    setTOD('day'); gradeSet(1.22, 1.1, [1.0, 1, .96], .3); only([knights[0], knights[1], captain]);
    knights[0].position.set(-2.5, 0, -1.5); knights[0].rotation.y = Math.PI + .3;
    pose(knights[0], { ...ACT.sit(1.2), e: 'smile', hx: .45, aR: [-1.5 + Math.sin(t * 7) * .25, 0, -.2], eR: -.7 });
    knights[1].position.set(1.8, 0, -2.2); knights[1].rotation.y = Math.PI - .2;
    pose(knights[1], { ...ACT.sit(1.2), e: 'smile', hx: .45, aR: [-1.5 + Math.sin(t * 7 + 2) * .25, 0, -.2], eR: -.7 });
    captain.position.set(-.3, 0, -.6); captain.rotation.y = Math.PI;
    pose(captain, { ...guardPose(t, 1), e: 'smile', aR: [-.2, 0, -.15] });
    CAM.dolly(u, V(-8, 3.6, 7), V(-6.5, 3.1, 5.5), V(-.5, 1.9, -1.4), V(-.5, 2.2, -1.4), 44); dof(11, .003);
  }],
  // 9 rule one: three-meter marker
  [24.34, 28.31, (t, u) => {
    setTOD('battle'); gradeSet(.95, 1.12, [.92, .96, 1.04], .4); only([hero, folk]);
    hero.position.set(6.5, 0, -3); hero.rotation.y = .9;
    pose(hero, { e: 'worried', hx: -.06, aL: [-.5, 0, .4], aR: [-.5, 0, -.4], eL: -.6, eR: -.6 });
    crowdPose(folk, t, 'idle');
    CAM.dolly(u, V(13, 4.4, 5.5), V(12.3, 4.1, 4.8), V(6.7, 3.4, -3.3), V(6.7, 3.4, -3.3), 42); dof(12, .004);
  }],
  // 10 rule two: the bell, still
  [28.31, 30.48, (t, u) => {
    setTOD('golden'); gradeSet(1.12, 1.12, [1.0, .97, .98], .36); only([]);
    bellPivot.rotation.z = Math.sin(t * 1.1) * .012;
    CAM.dolly(u, V(-13.5, 13, -2), V(-14.8, 15.5, -8.5), V(-16, 16, -20), V(-16, 15.5, -20), 44); dof(20, .002);
  }],
  // 11 DK: "Let them enjoy their last sunrise."
  [30.48, 32.71, (t, u) => {
    setTOD('tomb'); gradeSet(.98, 1.16, [.93, .87, 1.05], .58); only([dk]);
    dk.position.set(UX, 0, -6.5); dk.rotation.y = 0;
    pose(dk, { e: 'smirk', aR: [-.5, 0, -.7], eR: -.5, aL: [-.2, 0, .5], hx: .12, hy: -.25 });
    brazierL.intensity = 100 * flickerish(t, 2); brazierR.intensity = 100 * flickerish(t, 9);
    CAM.punch(u, faceOf(dk, 4.65), 13, 10.5, .8, 38, 32); dof(12, .004);
  }],
  // 12 Prince: "Father, give me the surface."
  [32.71, 34.56, (t, u) => {
    setTOD('tomb'); gradeSet(1.0, 1.14, [.94, .88, 1.04], .55); only([prince, dk]);
    dk.position.set(UX, 0, -6.5); dk.rotation.y = 0;
    pose(dk, { e: 'suspicious', hx: .22, aL: [-.4, 0, .5], eL: -1.0 });
    prince.position.set(UX - 4.5, 0, -3.5); prince.rotation.y = 2.0;
    const step = eio(clamp((t - 33) / 1.2));
    prince.position.x = UX - 4.5 + step * 1.6;
    pose(prince, { e: 'angry', aL: [-1.2, 0, .3], eL: -.4, lean: .12, hx: -.05 });
    brazierL.intensity = 95 * flickerish(t, 4); brazierR.intensity = 95 * flickerish(t, 7);
    CAM.dolly(u, V(UX - 9.5, 4.8, 6.5), V(UX - 7.8, 4.4, 4.5), V(UX - 3.2, 4.4, -3.5), V(UX - 2.4, 4.8, -5), 42); dof(11, .003);
  }],
  // 13 DK: "Patience, my son…"
  [34.56, 39.13, (t, u) => {
    setTOD('tomb'); gradeSet(.98, 1.15, [.93, .88, 1.04], .56); only([dk, prince]);
    dk.position.set(UX, 0, -6.5); dk.rotation.y = .3;
    pose(dk, { e: 'smirk', aR: [-1.1, 0, -.3], eR: -.5, aL: [.1, 0, .45], hx: .1, hy: -.15 });
    prince.position.set(UX - 3.2, 0, -4); prince.rotation.y = 2.4;
    pose(prince, { e: 'worried', aL: [.15, 0, .25], aR: [.15, 0, -.25], hx: .18 });
    brazierL.intensity = 92 * flickerish(t, 6); brazierR.intensity = 92 * flickerish(t, 12);
    CAM.orbit(u, V(UX, 0, -7), 15, -.5, .45, 6.5, 6, 42); dof(15, .002);
  }],
  // 14 the heartbeat didn't stop
  [39.13, 41.09, (t, u) => {
    setTOD('battle'); gradeSet(.96, 1.14, [.92, .96, 1.05], .42); only([folk, hero]);
    hero.position.set(1.5, 0, 5); hero.rotation.y = Math.PI;
    pose(hero, { e: 'worried', aL: [-.3, 0, .5], aR: [-.3, 0, -.5], hx: -.15, bob: Math.sin(t * 3) * .05 });
    crowdPose(folk, t, 'scared');
    shake(t, 39.13, 1, Infinity);
    CAM.dolly(u, V(10, 7.5, 17), V(8, 5.5, 14), V(0, 2.2, 1), V(0, 2.6, -1), 46); dof(20, .002);
  }],
  // 15a through the bakery
  [41.09, 42.7, (t, u) => {
    setTOD('battle'); gradeSet(.98, 1.14, [.93, .96, 1.04], .4); only([baker]);
    baker.position.set(-6, 0, 9.2); baker.rotation.y = .35;
    pose(baker, { e: 'shock', aL: [-1.3, 0, .6], aR: [-1.3, 0, -.6], eL: -1.2, eR: -1.2, hx: -.2, bob: Math.abs(Math.sin(t * 9)) * .14 });
    shake(t, 41.09, .9, Infinity);
    look(V(-1.5, 4, 16.5).add(handheld(t, 1.2)), faceOf(baker, 4.2), 44); dof(13, .004);
  }],
  // 15b through the schoolyard
  [42.7, 44.25, (t, u) => {
    setTOD('battle'); gradeSet(.98, 1.14, [.93, .96, 1.04], .4); only([sch1, sch2, kid1, kid2]);
    [sch1, sch2, kid1, kid2].forEach((k, i) => {
      k.position.set(-3 + i * 1.9, 0, 10 - (i % 2) * 2.2); k.rotation.y = .4 + i * .3;
      pose(k, { e: 'shock', aL: [-1.6, 0, .8], aR: [-1.6, 0, -.8], eL: -.4, eR: -.4, hx: -.18, bob: Math.abs(Math.sin(t * 8 + i)) * .16 });
    });
    shake(t, 42.7, .9, Infinity);
    look(V(3.5, 3.2, 16).add(handheld(t, 1.2)), V(0, 1.8, 9), 46); dof(13, .003);
  }],
  // 15c through the great bell itself
  [44.25, 45.78, (t, u) => {
    setTOD('battle'); gradeSet(.95, 1.15, [.92, .96, 1.06], .44); only([]);
    bellPivot.rotation.z = Math.sin(t * 4.6) * .34; bellPivot.rotation.x = Math.sin(t * 3.1) * .1;
    shake(t, 44.25, 1, Infinity);
    CAM.dolly(u, V(-13, 14, -8), V(-14.5, 15.5, -11), V(-16, 15.5, -20), V(-16, 15.5, -20), 44); dof(14, .003);
  }],
  // 16 the bell rang once. By itself.
  [45.78, 49.70, (t, u) => {
    setTOD('battle'); gradeSet(.92, 1.16, [.9, .95, 1.07], .48); only([hero, folk]);
    bellPivot.rotation.z = Math.sin((t - 46.4) * 3.4) * .5 * clamp((t - 46.4) / .8);
    bellPivot.rotation.x = Math.sin((t - 46.4) * 2.3) * .16 * clamp((t - 46.4) / .8);
    hero.position.set(-7, 0, -8); hero.rotation.y = -.9;
    pose(hero, { e: 'shock', hx: -.3, aL: [-.4, 0, .4], aR: [-.4, 0, -.4] });
    crowdPose(folk, t, 'scared');
    shake(t, 46.4, .8, Infinity);
    CAM.dolly(u, V(-8, 13.5, -5), V(-10, 15, -9), V(-16, 15.8, -20), V(-16, 15, -20), 46); dof(15, .002);
  }],
  // 17 Prince at the surface: "Little town. Big feelings."
  [49.70, 52.37, (t, u) => {
    setTOD('battle'); gradeSet(.92, 1.18, [.9, .94, 1.08], .5); only([prince]);
    crackGlow.visible = true; crackRocks.visible = true; crackLight.intensity = 70;
    prince.position.set(0, 1.6, -5.5); prince.rotation.y = 0;
    pose(prince, { e: 'smirk', aR: [-.55, 0, -.6], eR: -.9, aL: [.15, 0, .4], hx: -.22, hy: .2 * Math.sin(t * .8) });
    crackBurst.at(t, 52.37, V(0, 1, -4));
    CAM.dolly(u, V(5, 3, 6.5), V(4, 4, 4.5), V(0, 5, -5.5), V(0, 5.8, -6), 44); dof(11, .004);
  }],
  // 18 the ground split open like an eye
  [52.37, 54.06, (t, u) => {
    setTOD('battle'); gradeSet(.9, 1.2, [.88, .93, 1.1], .52); only([]);
    crackGlow.visible = true; crackRocks.visible = true;
    const open = eio(clamp((t - 52.6) / .9));
    crackGlow.scale.setScalar(.3 + open * .9); crackHole.scale.setScalar(.4 + open * .75);
    crackLight.intensity = 30 + open * 90;
    crackBurst.at(t, 52.37, V(0, 1, -4));
    flash(Math.max(0, .55 - (t - 52.7) * 1.4), [1, .55, .35]);
    shake(t, 52.6, 1.1, 1.2);
    CAM.dolly(u, V(8, 9, 10), V(5.5, 5.5, 5), V(0, .5, -4), V(0, 1, -4), 46); dof(15, .002);
  }],
  // 19 forty knights held the gate
  [54.06, 58.15, (t, u) => {
    setTOD('battle'); gradeSet(.94, 1.16, [.91, .95, 1.06], .46); only([...knights, captain, ...mons]);
    fightBG(t);
    knights.forEach((k, i) => {
      const x = -7.5 + i * 3; k.position.set(x, 0, -.5); k.rotation.y = Math.PI + (i % 2 ? .12 : -.12);
      const lunge = Math.sin(t * 5.2 + i * 1.3) > .55;
      pose(k, lunge ? swingPose(t, i * 1.7, 5.2) : guardPose(t, i));
    });
    captain.position.set(0, 0, .8); captain.rotation.y = Math.PI;
    pose(captain, swingPose(t, .5, 6));
    mons.forEach((m, i) => {
      const z = lerp(-6.5, -2.2 - (i % 2) * 1.2, clamp((t - 54.3 - i * .5) / 2.2));
      m.position.set(-6 + i * 3.1, 0, z); m.rotation.y = 0;
      try { m.userData.tick(t, 'walk', .5); } catch (e) {}
    });
    shake(t, 55.2, .5, .8); shake(t, 56.8, .6, .9);
    CAM.dolly(u, V(8, 4.6, 10.5), V(6, 3.8, 8.5), V(-1, 2.6, -3), V(-1, 3, -3), 44); dof(16, .003);
  }],
  // 20 something tore my arm
  [58.15, 60.09, (t, u) => {
    setTOD('battle'); gradeSet(.94, 1.16, [.91, .95, 1.05], .46); only([hero, captain]);
    fightBG(t);
    hero.position.set(1.2, 0, 1.6); hero.rotation.y = 1.9;
    const flinch = clamp((t - 58.5) / .3);
    pose(hero, { e: 'shock', aR: [-.4 - flinch * .5, 0, -.5], eR: -1.4, aL: [-1.2, 0, .5], hx: -.1, lean: .18 + flinch * .12, bob: Math.sin(t * 6) * .05 });
    captain.position.set(-1.5, 0, .4); captain.rotation.y = Math.PI + .3;
    pose(captain, guardPose(t, 2));
    look(V(hero.position.x + 6.5, 3.8, hero.position.z + 2.5).add(handheld(t, .7)), faceOf(hero, 4), 42); dof(10, .004);
  }],
  // 21 the Captain took the blow
  [60.09, 64.96, (t, u) => {
    setTOD('battle'); gradeSet(.9, 1.13, [.92, .94, 1.04], .42); only([hero, captain, mons[3]]);
    fightBG(t);
    const fall = eio(clamp((t - 61.4) / 1.1));
    captain.position.set(-.8, 0, 2.0); captain.rotation.y = Math.PI;
    captain.rotation.x = -fall * 1.35; captain.position.y = fall * .55;
    pose(captain, { e: 'sad', aL: [.3, 0, .8], aR: [.3, 0, -.8], hx: -.15, lean: .05 });
    hero.position.set(2.4, 0, 2.4); hero.rotation.y = Math.PI + .5;
    const kneel = eio(clamp((t - 61.8) / .8));
    pose(hero, { e: 'shock', lL: -1.5 * kneel, kL: 1.5 * kneel, lR: -.4 * kneel, kR: 1.2 * kneel, drop: -1.15 * kneel, lean: .45 * kneel, hx: .3, aL: [-.3, 0, .5], aR: [-.3, 0, -.5], eR: -1.2 });
    mons[3].position.set(-2.5, 0, -3); mons[3].rotation.y = .4;
    try { mons[3].userData.tick(t, 'smash', clamp((t - 61) / .8)); } catch (e) {}
    flash(Math.max(0, .4 - (t - 61.4) * 1.2), [.9, .5, .4]);
    CAM.dolly(u, V(-7.5, 2.8, 5), V(-6.8, 2.4, 4.4), V(0, 1.4, 1.6), V(0, 1.2, 1.6), 42); dof(9, .004);
  }],
  // 22 "Hold the gate, boy."
  [64.96, 66.30, (t, u) => {
    setTOD('battle'); gradeSet(.88, 1.1, [.92, .94, 1.03], .4); only([hero, captain]);
    captain.position.set(-.8, .55, 2.0); captain.rotation.set(-1.35, Math.PI, 0);
    pose(captain, { e: 'sad', aR: [-1.2, 0, -.6], eR: -.9, hx: -.1 });
    hero.position.set(1.6, 0, 2.2); hero.rotation.y = Math.PI + .7;
    pose(hero, { lL: -1.5, kL: 1.5, lR: -.4, kR: 1.2, drop: -1.15, lean: .5, hx: .42, e: 'worried', aR: [-.5, 0, -.3], eR: -1.15, aL: [-.6, 0, .5] });
    look(V(-5.5, 3.2, 7).add(handheld(t, .4)), V(-.5, 1.4, 1.9), 40); dof(8.5, .005);
  }],
  // 23 carried two kids to the shelter
  [66.30, 71.93, (t, u) => {
    setTOD('battle'); gradeSet(.94, 1.14, [.91, .95, 1.05], .44); only([hero, kid1, kid2, mother]);
    fightBG(t);
    const run = clamp((t - 66.6) / 4.4);
    const hx = lerp(-2, 10.5, eio(run)), hz = lerp(3.5, -2.5, eio(run));
    hero.position.set(hx, 0, hz); hero.rotation.y = Math.atan2(12.5, -6);
    pose(hero, { ...runCycle(t), e: 'worried', aR: [-.9, 0, -.5], eR: -1.3 });
    const hd = Math.atan2(hero.position.x + 1.15 - hx, hero.position.z - hz);
    kid1.position.set(hx + 1.15, 0, hz - .3); kid1.rotation.y = hero.rotation.y;
    pose(kid1, { ...runCycle(t + .4), e: 'shock' });
    kid2.position.set(hx - 1.15, 0, hz + .3); kid2.rotation.y = hero.rotation.y;
    pose(kid2, { ...runCycle(t + .8), e: 'shock' });
    mother.position.set(12.3, 0, -3.4); mother.rotation.y = -2.1;
    pose(mother, { e: 'worried', aL: [-1.4 + Math.sin(t * 2.4) * .2, 0, .7], aR: [-1.4 - Math.sin(t * 2.4) * .2, 0, -.7], eL: -.5, eR: -.5, hx: -.18, bob: Math.abs(Math.sin(t * 4.8)) * .07 });
    look(V(hx - 5.5, 4.2, hz + 10).add(handheld(t, .5)), V(hx + 1, 2.2, hz), 46); dof(12, .003);
  }],
  // 24 she stepped in front of me
  [71.93, 73.39, (t, u) => {
    setTOD('battle'); gradeSet(.92, 1.15, [.91, .94, 1.06], .46); only([hero, girl, mons[0]]);
    fightBG(t);
    hero.position.set(0, 0, 2.2); hero.rotation.y = 0;
    pose(hero, { ...guardPose(t, 3), e: 'worried' });
    const step = eio(clamp((t - 72.2) / .8));
    girl.position.set(lerp(-3.4, -.1, step), 0, lerp(3.6, 3.1, step)); girl.rotation.y = -.3 + step * .3;
    pose(girl, { ...guardPose(t, 1), e: 'angry', aR: [-2, 0, -.4] });
    mons[0].position.set(1.5, 0, -2.2); mons[0].rotation.y = .2;
    try { mons[0].userData.tick(t, 'reach', .6); } catch (e) {}
    CAM.dolly(u, V(4.6, 3.6, 11), V(3.8, 3.3, 9.6), V(-.3, 2.8, 2.8), V(-.3, 3, 2.9), 42); dof(11, .003);
  }],
  // 25 "Let me stand beside you."
  [73.39, 76.97, (t, u) => {
    setTOD('battle'); gradeSet(.9, 1.15, [.91, .94, 1.05], .44); only([hero, girl]);
    fightBG(t);
    hero.position.set(-.9, 0, 2.8); hero.rotation.y = .55; girl.position.set(1.15, 0, 3.1); girl.rotation.y = -.55;
    pose(hero, { e: 'worried', aL: [-.4, 0, .4], aR: [-.4, 0, -.4], hx: -.05, hy: .4 });
    pose(girl, { e: 'smile', aL: [.2, 0, .5], aR: [-.8, 0, -.4], eR: -.8, hy: -.4, hx: -.05 });
    look(V(0, 4.2, 12.5).add(handheld(t, .5)), V(0, 3.4, 3), 40); dof(9.5, .004);
  }],
  // 26 since we were seven
  [76.97, 79.14, (t, u) => {
    setTOD('day'); gradeSet(1.28, 1.05, [1.05, 1, .94], .24); only([kid1, kid2, folk]);
    crackGlow.visible = false; crackLight.intensity = 0;
    kid1.position.set(-.8, 0, 6); kid1.rotation.y = .35; kid2.position.set(.85, 0, 6.1); kid2.rotation.y = -.35;
    pose(kid1, { e: 'joy', aR: [-.9, 0, -.5], eR: -.6, bob: Math.sin(t * 3) * .05 });
    pose(kid2, { e: 'joy', aL: [-.9, 0, .5], eL: -.6, bob: Math.sin(t * 3 + 1) * .05 });
    crowdPose(folk, t, 'idle');
    CAM.dolly(u, V(3.5, 3, 12), V(2.2, 2.4, 10.5), V(0, 1.6, 6), V(0, 1.8, 6), 42); dof(7, .004);
  }],
  // 27 polishing my boots
  [79.14, 82.83, (t, u) => {
    setTOD('battle'); gradeSet(.92, 1.13, [.91, .94, 1.05], .44); only([hero]);
    fightBG(t);
    hero.position.set(1.8, 0, 6.5); hero.rotation.y = Math.PI - .5;
    pose(hero, { ...ACT.sit(1.1), e: 'sad', hx: .5, lean: .35, aR: [-.8 + Math.sin(t * 8) * .3, 0, -.3], eR: -.8, aL: [-.4, 0, .4], eL: -.9 });
    CAM.dolly(u, V(7.5, 3.8, 14), V(6.6, 3.4, 12.6), V(1.8, 2.9, 6.5), V(1.8, 3.1, 6.5), 42); dof(11, .004);
  }],
  // 28 she tied his arm
  [82.83, 86.20, (t, u) => {
    setTOD('battle'); gradeSet(.9, 1.14, [.91, .94, 1.05], .44); only([hero, girl]);
    fightBG(t); bandage.visible = true;
    hero.position.set(-.6, 0, 3.4); hero.rotation.y = .8;
    pose(hero, { e: 'worried', aR: [.3, 0, -.4], eR: -.6, aL: [.1, 0, .3], hx: .25, hy: -.3 });
    girl.position.set(1.1, 0, 4.1); girl.rotation.y = -.85;
    const tie = .5 + Math.sin((t - 82.83) * 4.4) * .5;
    pose(girl, { e: 'worried', hx: .38, lean: .3, aL: [-1.25, 0, .35], aR: [-1.15, 0, -.45], eL: -1 + tie * .35, eR: -1.1 + tie * .35 });
    look(V(-4.6, 3.2, 11).add(handheld(t, .4)), V(.3, 2.9, 3.9), 42); dof(11, .004);
  }],
  // 29 G: "You're going to say it someday. Right?"
  [86.20, 88.96, (t, u) => {
    setTOD('battle'); gradeSet(.9, 1.13, [.92, .94, 1.04], .42); only([hero, girl]);
    fightBG(t);
    girl.position.set(1.1, 0, 4.1); girl.rotation.y = -.85;
    pose(girl, { e: 'smile', hx: -.08, hy: .3, aL: [.15, 0, .35], aR: [-.5, 0, -.5], eR: -.9 });
    hero.position.set(-.6, 0, 3.4); hero.rotation.y = .8;
    pose(hero, { e: 'worried', hx: .1, hy: .35, aR: [-.6, 0, -.5], eR: -1.2 });
    look(V(-1.6, 4.1, 10).add(handheld(t, .35)), faceOf(girl, 4.3), 40); dof(8.5, .005);
  }],
  // 30 H: "Yeah. Someday."
  [88.96, 90.71, (t, u) => {
    setTOD('battle'); gradeSet(.9, 1.13, [.92, .94, 1.04], .42); only([hero, girl]);
    fightBG(t);
    hero.position.set(-.6, 0, 3.4); hero.rotation.y = .8;
    pose(hero, { e: 'sad', hx: .22, hy: .1, aR: [.25, 0, -.35], eR: -.55, aL: [.15, 0, .4] });
    girl.position.set(1.1, 0, 4.1); girl.rotation.y = -.85;
    pose(girl, { e: 'worried', hx: .05, hy: -.4 });
    look(V(.4, 3.9, 10).add(handheld(t, .35)), faceOf(hero, 4.1), 40); dof(8.5, .005);
  }],
  // 31 she fought like sunrise
  [90.71, 93.65, (t, u) => {
    setTOD('battle'); gradeSet(.98, 1.16, [.93, .94, 1.04], .4); only([girl, mons[1], mons[2]]);
    fightBG(t);
    girl.position.set(-1.2, 0, .8); girl.rotation.y = Math.PI + .3;
    pose(girl, swingPose(t, 0, 6.4));
    mons[1].position.set(-3.4, 0, -2); mons[1].rotation.y = .3;
    try { mons[1].userData.tick(t, 'reach', .5 + Math.sin(t * 3) * .3); } catch (e) {}
    mons[2].position.set(1.6, 0, -2.6); mons[2].rotation.y = -.3;
    try { mons[2].userData.tick(t, 'walk', .6); } catch (e) {}
    flash(Math.max(0, .13 - Math.abs(Math.sin(t * 6.4)) * .05), [1, .75, .85]);
    CAM.orbit(u, V(-1, 0, 1.5), 10.5, .85, .1, 4.2, 3, 42); dof(11, .003);
  }],
  // 32 I fought like a shield with a grudge
  [93.65, 95.21, (t, u) => {
    setTOD('battle'); gradeSet(.98, 1.16, [.93, .94, 1.04], .4); only([hero, mons[0]]);
    fightBG(t);
    hero.position.set(1.6, 0, 1.2); hero.rotation.y = Math.PI - .3;
    pose(hero, swingPose(t, 2, 5.6));
    mons[0].position.set(2.8, 0, -1.8); mons[0].rotation.y = -.2;
    try { mons[0].userData.tick(t, 'smash', .4 + Math.abs(Math.sin(t * 2.8)) * .5); } catch (e) {}
    shake(t, 94.2, .4, .5);
    CAM.dolly(u, V(7.5, 4, 10.5), V(6.2, 3.5, 9), V(2, 2.8, 0), V(2, 3, 0), 42); dof(11, .004);
  }],
  // 33 baker with rolling pin / schoolkids carry water
  [95.21, 98.70, (t, u) => {
    setTOD('battle'); gradeSet(.96, 1.15, [.92, .94, 1.05], .42); only([baker, sch1, sch2]);
    fightBG(t);
    baker.position.set(-3.5, 0, 1); baker.rotation.y = Math.PI + .4;
    pose(baker, swingPose(t, 1, 4.4));
    sch1.position.set(2.5, 0, 4.5); sch1.rotation.y = Math.PI + .5;
    pose(sch1, { ...walk(t, 8, .5), e: 'worried', aL: [-1.2, 0, .4], aR: [-1.2, 0, -.4], eL: -.7, eR: -.7 });
    sch2.position.set(3.6, 0, 3.4); sch2.rotation.y = Math.PI + .5;
    pose(sch2, { ...walk(t + .5, 8, .5), e: 'worried', aL: [-1.2, 0, .4], aR: [-1.2, 0, -.4], eL: -.7, eR: -.7 });
    CAM.dolly(u, V(4, 4, 11), V(1.5, 3.4, 9), V(-1, 2.4, 2), V(0, 2.6, 2.5), 44); dof(12, .003);
  }],
  // 34 we held the square
  [98.70, 101.34, (t, u) => {
    setTOD('battle'); gradeSet(.95, 1.17, [.91, .94, 1.06], .44); only([hero, girl, baker, knights[0], knights[1], ...mons]);
    fightBG(t);
    hero.position.set(-1.5, 0, 1.5); hero.rotation.y = Math.PI; pose(hero, guardPose(t, 1));
    girl.position.set(1.5, 0, 1.8); girl.rotation.y = Math.PI; pose(girl, swingPose(t, 3, 6));
    baker.position.set(-4.5, 0, 2.5); baker.rotation.y = Math.PI + .3; pose(baker, swingPose(t, 5, 4.4));
    knights[0].position.set(-3, 0, .5); knights[0].rotation.y = Math.PI; pose(knights[0], guardPose(t, 2));
    knights[1].position.set(3.2, 0, .8); knights[1].rotation.y = Math.PI; pose(knights[1], guardPose(t, 4));
    mons.forEach((m, i) => { m.position.set(-6 + i * 3, 0, -3.4 - (i % 2)); m.rotation.y = 0; try { m.userData.tick(t, 'walk', .5); } catch (e) {} });
    CAM.dolly(u, V(0, 6.5, 17), V(0, 5, 14.5), V(0, 2.5, 0), V(0, 3, -2), 46); dof(20, .002);
  }],
  // 35 P: "Enough playing with my food."
  [101.34, 103.04, (t, u) => {
    setTOD('battle'); gradeSet(.92, 1.18, [.9, .93, 1.08], .5); only([prince, hero, girl]);
    fightBG(t);
    const drop = eio(clamp((t - 101.5) / 1.2));
    prince.position.set(0, lerp(9, 1.6, drop), -5.5); prince.rotation.y = 0;
    pose(prince, { e: 'smirk', aL: [.2, 0, .7], aR: [-.7, 0, -.6], eR: -1, hx: .2, lean: -.05 });
    hero.position.set(-1.2, 0, 2.2); hero.rotation.y = Math.PI; pose(hero, guardPose(t, 2));
    girl.position.set(1.2, 0, 2.4); girl.rotation.y = Math.PI; pose(girl, guardPose(t, 5));
    CAM.dolly(u, V(6, 3.6, 7.5), V(4.8, 4.2, 5.5), V(0, 4.2, -3), V(0, 4.8, -5), 44); dof(12, .003);
  }],
  // 36 P: "Two humans. How touching."
  [103.04, 105.59, (t, u) => {
    setTOD('battle'); gradeSet(.92, 1.18, [.9, .93, 1.08], .5); only([prince, hero, girl]);
    fightBG(t);
    prince.position.set(0, 1.6, -5.5); prince.rotation.y = 0;
    pose(prince, { e: 'smirk', aL: [-.9, 0, .8], aR: [-.9, 0, -.8], eL: -.6, eR: -.6, hx: .22, hz: .08 });
    hero.position.set(-1.2, 0, 2.2); hero.rotation.y = Math.PI; pose(hero, { ...guardPose(t, 2), hx: -.12 });
    girl.position.set(1.2, 0, 2.4); girl.rotation.y = Math.PI; pose(girl, { ...guardPose(t, 5), hx: -.12 });
    CAM.dolly(u, V(6.5, 5.5, 10.5), V(5.2, 5, 8.8), V(0, 4.4, -1.5), V(0, 4.7, -4), 42); dof(13, .003);
  }],
  // 37 he raised his thorn arm
  [105.59, 107.91, (t, u) => {
    setTOD('battle'); gradeSet(.9, 1.19, [.89, .92, 1.09], .52); only([prince, hero, girl]);
    fightBG(t); thorn.visible = true;
    prince.position.set(0, 1.6, -5.5); prince.rotation.y = 0;
    const raise = eio(clamp((t - 105.8) / 1.1));
    pose(prince, { e: 'angry', aR: [-.4 - raise * 2.2, 0, -.5], eR: -.4, aL: [.2, 0, .6], hx: -.2, lean: -.08 });
    hero.position.set(-1.2, 0, 2.2); hero.rotation.y = Math.PI; pose(hero, guardPose(t, 2));
    girl.position.set(1.2, 0, 2.4); girl.rotation.y = Math.PI; pose(girl, guardPose(t, 5));
    look(V(6, 5, 6).add(handheld(t, .3)), V(0, 5.2, -5), 42); dof(12, .003);
  }],
  // 38 it came for my back — slow thorn flight (ramp slow-mo)
  [107.91, 109.86, (t, u) => {
    setTOD('battle'); gradeSet(.88, 1.2, [.88, .91, 1.1], .54); only([prince, hero, girl]);
    fightBG(t); thorn.visible = true;
    hero.position.set(0, 0, 2.4); hero.rotation.y = 0;      // back to the prince
    pose(hero, { e: 'worried', hx: .15, aL: [-.5, 0, .5], aR: [-.5, 0, -.5] });
    girl.position.set(-2.2, 0, 2.6); girl.rotation.y = Math.PI; pose(girl, guardPose(t, 7));
    prince.position.set(0, 1.6, -5.5); prince.rotation.y = 0;
    pose(prince, { e: 'angry', aR: [-2.6, 0, -.5], eR: -.4, hx: -.2 });
    const k = clamp((t - 107.91) / 1.95);
    thorn.position.set(lerp(0, -.2, k), lerp(8.6, 4.6, k) + Math.sin(k * Math.PI) * .8, lerp(-5, 4.6, k));
    thorn.rotation.x = Math.PI / 2 + .18; thorn.rotation.z = Math.sin(t * 30) * .05;
    thornLight.position.copy(thorn.position); thornLight.intensity = 26;
    look(V(6, 4.6, 9.5).add(handheld(t, .25)), V(-.3, 4, 0), 44); dof(12, .003);
  }],
  // 39 she saw it first (slow-mo step into the path)
  [109.86, 114.98, (t, u) => {
    setTOD('battle'); gradeSet(.86, 1.2, [.88, .91, 1.08], .56); only([prince, hero, girl]);
    fightBG(t); thorn.visible = true;
    const st = ramp(t, 109.86, 114.98, .55);
    const stepK = eio(clamp((st - 110.3) / 2.2));
    hero.position.set(0, 0, 2.4); hero.rotation.y = 0;
    pose(hero, { e: 'worried', hx: .1, aL: [-.5, 0, .5], aR: [-.5, 0, -.5] });
    girl.position.set(lerp(-2.2, -.15, stepK), 0, lerp(2.6, 3.3, stepK));
    girl.rotation.y = lerp(Math.PI, 2.6, stepK);
    pose(girl, { e: 'shock', hx: -.15, aL: [-1.8, 0, .9], aR: [-1.8, 0, -.9], eL: -.3, eR: -.3, lean: -.06 });
    prince.position.set(0, 1.6, -5.5); prince.rotation.y = 0;
    pose(prince, { e: 'angry', aR: [-2.4, 0, -.5], eR: -.5, hx: -.18 });
    const k = clamp((st - 109.9) / 2.7);
    thorn.position.set(lerp(-.2, .1, k), lerp(4.9, 4.1, k), lerp(4.6, 3.55, k));
    thorn.rotation.set(Math.PI / 2 + .15, 0, Math.sin(st * 24) * .04);
    thornLight.position.copy(thorn.position); thornLight.intensity = 30;
    look(V(6.4, 4.4, -1).add(handheld(t, .2)), V(-.3, 3.2, 2.4), 44); dof(12, .004);
  }],
  // 40 "I… I…" — she took it (slow, drifting close)
  [114.98, 121.62, (t, u) => {
    setTOD('battle'); mood('sad', .85); only([hero, girl]);
    crackLight.intensity = 26; thorn.visible = false; thornLight.intensity = 0; wound.visible = true;
    const fall = eio(clamp((t - 115.15) / 1.1));
    girl.position.set(-.15, fall * .5, 3.3); girl.rotation.set(-fall * 1.38, .4, 0);
    pose(girl, { e: 'sad', hx: -.2, aL: [-.6, 0, 1], aR: [-.6, 0, -1], eL: -.4, eR: -.4 });
    hero.position.set(-1.9, 0, 1.2); hero.rotation.y = 1.25;
    const kneel = eio(clamp((t - 115.3) / .9));
    pose(hero, { lL: -1.5 * kneel, kL: 1.5 * kneel, lR: -.4 * kneel, kR: 1.2 * kneel, drop: -1.15 * kneel, lean: .5 * kneel, hx: .5, e: 'shock', aR: [-1.3, 0, -.5], eR: -.6, aL: [-.9, 0, .6], eL: -.8 });
    CAM.dolly(u, V(-5.2, 5.6, 10.2), V(-4.4, 4.9, 9.2), V(-.7, 1.1, 1.2), V(-.7, 1.1, 1.2), 42); dof(10, .004);
  }],
  // 41 H: "No— stay with me!"
  [121.62, 124.41, (t, u) => {
    setTOD('battle'); mood('sad', .9); only([hero, girl]);
    crackLight.intensity = 22;
    girl.position.set(-.15, .5, 3.3); girl.rotation.set(-1.38, .4, 0);
    pose(girl, { e: 'sad', hx: -.25, hz: .12, aL: [-.6, 0, 1], aR: [-.6, 0, -1] });
    hero.position.set(-1.9, 0, 1.2); hero.rotation.y = 1.25;
    const shakeK = Math.sin(t * 11) * .03;
    pose(hero, { lL: -1.5, kL: 1.5, lR: -.4, kR: 1.2, drop: -1.15, lean: .55, hx: .55 + shakeK, e: 'shock', aL: [-1.1, 0, .8], aR: [-1.4, 0, -.7], eL: -.5, eR: -.4, bob: Math.abs(Math.sin(t * 9)) * .05 });
    look(V(-4.4, 4.8, 9.6).add(handheld(t, .5)), V(-1, 1.4, 1.3), 42); dof(9.5, .005);
  }],
  // 42 G: "I…"
  [124.41, 128.13, (t, u) => {
    setTOD('battle'); mood('sad', 1); only([hero, girl]);
    crackLight.intensity = 18;
    girl.position.set(-.15, .5, 3.3); girl.rotation.set(-1.38, .4, 0);
    pose(girl, { e: 'sad', hx: -.3, aL: [-.7, 0, 1], aR: [-1.1, 0, -.8], eR: -.5 });
    hero.position.set(-1.9, 0, 1.2); hero.rotation.y = 1.25;
    pose(hero, { lL: -1.5, kL: 1.5, lR: -.4, kR: 1.2, drop: -1.15, lean: .5, hx: .5, e: 'worried', aL: [-.8, 0, .6], eL: -.7, aR: [-1.2, 0, -.6], eR: -.5 });
    look(V(2.8, 3, -3.2).add(handheld(t, .25)), V(-.15, 1.3, -1.2), 40); dof(5.2, .005);
  }],
  // 43 H: "Say it. Please…"
  [128.13, 133.19, (t, u) => {
    setTOD('battle'); mood('sad', 1); only([hero, girl]);
    crackLight.intensity = 16;
    girl.position.set(-.15, .5, 3.3); girl.rotation.set(-1.38, .4, 0);
    pose(girl, { e: 'sad', hx: -.32, hz: .15, aL: [-.7, 0, 1], aR: [-1.1, 0, -.8], eR: -.4 });
    hero.position.set(-1.9, 0, 1.2); hero.rotation.y = 1.25;
    pose(hero, { lL: -1.5, kL: 1.5, lR: -.4, kR: 1.2, drop: -1.15, lean: .48, hz: Math.sin(t * 2.2) * .04, hx: .48, e: 'worried', aL: [-.9, 0, .7], eL: -.6, aR: [-1.25, 0, -.6], eR: -.5 });
    look(V(-4.6, 5, 9.8).add(handheld(t, .3)), V(-1.1, 1.5, 1.2), 42); dof(9.5, .005);
  }],
  // 44 the heartbeat stopped. It was listening.
  [133.19, 136.82, (t, u) => {
    setTOD('battle'); mood('sad', .95); only([hero, girl, folk]);
    crackLight.intensity = 12 + Math.sin(t * 1.5) * 4;
    girl.position.set(-.15, .5, 3.3); girl.rotation.set(-1.38, .4, 0);
    pose(girl, { e: 'sad', hx: -.34, aL: [-.7, 0, 1], aR: [-1.1, 0, -.8] });
    hero.position.set(-1.9, 0, 1.2); hero.rotation.y = 1.25;
    pose(hero, { lL: -1.5, kL: 1.5, lR: -.4, kR: 1.2, drop: -1.15, lean: .5, hx: .52, e: 'sad', aL: [-.9, 0, .7], aR: [-1.25, 0, -.6] });
    crowdPose(folk, t, 'idle');
    CAM.dolly(u, V(0, 9, 20), V(0, 7.5, 17.5), V(0, 1.2, 1), V(0, 1, 1), 46); dof(22, .002);
  }],
  // 45 brought the words all the way to her lips
  [136.82, 138.65, (t, u) => {
    setTOD('battle'); mood('sad', 1); only([hero, girl]);
    crackLight.intensity = 10;
    girl.position.set(-.15, .5, 3.3); girl.rotation.set(-1.38, .4, 0);
    pose(girl, { e: 'sad', hx: -.36, hz: .18, aL: [-.7, 0, 1], aR: [-1.1, 0, -.8] });
    hero.position.set(-1.9, 0, 1.2); hero.rotation.y = 1.25;
    pose(hero, { lL: -1.5, kL: 1.5, lR: -.4, kR: 1.2, drop: -1.15, lean: .55, hx: .55, e: 'sad', aL: [-.9, 0, .7], aR: [-1.25, 0, -.6] });
    look(V(2.4, 2.6, -3.4).add(handheld(t, .18)), V(-.15, 1.25, -1.25), 38); dof(5, .006);
  }],
  // 46 they died with her
  [138.65, 141.52, (t, u) => {
    setTOD('battle'); mood('sad', 1); only([hero, girl]);
    crackLight.intensity = 8;
    girl.position.set(-.15, .5, 3.3); girl.rotation.set(-1.38, .4, 0);
    pose(girl, { e: 'sad', hx: -.38, hz: .2, aL: [-.7, 0, 1], aR: [-1.1, 0, -.8] });
    hero.position.set(-1.9, 0, 1.2); hero.rotation.y = 1.25;
    pose(hero, { lL: -1.5, kL: 1.5, lR: -.4, kR: 1.2, drop: -1.15, lean: .6, hx: .6, hz: .06, e: 'sad', aL: [-.9, 0, .7], eL: -.5, aR: [-1.25, 0, -.6], eR: -.4 });
    CAM.dolly(u, V(-5, 5.4, 10.4), V(-4.4, 5, 9.6), V(-.8, 1.1, 1.3), V(-.8, 1.1, 1.3), 42); dof(9.5, .004);
  }],
  // 47 "NO!"
  [141.52, 142.82, (t, u) => {
    setTOD('battle'); gradeSet(.75, 1.22, [.9, .92, 1.08], .55); only([hero, girl]);
    crackLight.intensity = 6;
    girl.position.set(-.15, .5, 3.3); girl.rotation.set(-1.38, .4, 0);
    pose(girl, { e: 'sad', hx: -.38, hz: .2 });
    hero.position.set(-1.9, 0, 1.2); hero.rotation.y = 1.25;
    pose(hero, { lL: -1.5, kL: 1.5, lR: -.4, kR: 1.2, drop: -1.15, lean: .2, hx: -.35, e: 'shock', aL: [-2.2, 0, .9], aR: [-2.2, 0, -.9], eL: -.3, eR: -.3 });
    flash(Math.max(0, .5 - (t - 141.52) * 1.6), [.85, .8, 1]);
    look(V(2.6, 3.2, 7.8).add(handheld(t, .8)), V(-1.8, 3.05, 1.2), 40); dof(8, .005);
  }],
  // 48 above us, the sky was still blue
  [142.82, 144.50, (t, u) => {
    setTOD('day'); gradeSet(1.15, 1.05, [1.0, 1, 1.0], .3); only([]);
    crackLight.intensity = 0; crackGlow.visible = false; bellPivot.rotation.set(0, 0, 0);
    CAM.dolly(u, V(-10, 26, -6), V(-4, 34, -12), V(-16, 20, -20), V(-6, 30, -22), 44); dof(300, .0003);
  }],
  // 49 below us, a thousand years of hiding had ended
  [144.50, 146.66, (t, u) => {
    setTOD('tomb'); gradeSet(.95, 1.18, [.92, .86, 1.06], .58); only([dk, prince]);
    dk.position.set(UX, 0, -6.5); dk.rotation.y = 0;
    pose(dk, { e: 'smirk', aR: [-.4, 0, -.6], eR: -.5, aL: [-.2, 0, .5], hx: .15 });
    prince.position.set(UX + 3, 0, -4); prince.rotation.y = -.8;
    pose(prince, { e: 'surprised', hx: -.2, aL: [.3, 0, .5], aR: [.3, 0, -.5] });
    brazierL.intensity = 110 * flickerish(t, 1); brazierR.intensity = 110 * flickerish(t, 13);
    ugBurst.at(t, 144.5, V(UX, 3, -7));
    CAM.dolly(u, V(UX - 18, 7, 14), V(UX - 12, 5.5, 10), V(UX, 5, -6), V(UX, 5.5, -7), 42); dof(24, .002);
  }],
  // 50 something ancient stood up
  [146.66, 149.61, (t, u) => {
    setTOD('battle'); gradeSet(.82, 1.2, [.9, .9, 1.1], .52); only([hero, girl]);
    crackLight.intensity = 10; eyeGlow.visible = true;
    girl.position.set(-.15, .5, 3.3); girl.rotation.set(-1.38, .4, 0);
    pose(girl, { e: 'sad', hx: -.38, hz: .2 });
    const rise = eio(clamp((t - 147.3) / 1.5));
    hero.position.set(-1.9, 0, 1.2); hero.rotation.y = 1.25;
    pose(hero, { lL: -1.5 * (1 - rise), kL: 1.5 * (1 - rise), lR: -.4 * (1 - rise), kR: 1.2 * (1 - rise), drop: -1.15 * (1 - rise), lean: .6 - rise * .75, hx: .6 - rise * .95, e: rise > .6 ? 'angry' : 'sad', aL: [-.9 + rise * .5, 0, .7], aR: [-1.25 + rise * .5, 0, -.6] });
    eyeGlow.scale.setScalar(1 + Math.sin(t * 9) * .15);
    flash(Math.max(0, .35 - (t - 148.2) * .8), [1, .7, .45]);
    CAM.dolly(u, V(5, 5, 10.4), V(4, 4.6, 9), V(-1.6, 1.9, 1.2), V(-1.6, 3.4, 1.2), 40); dof(9.5, .004);
  }],
];

function flickerish(t, s) { const h = x => { const v = Math.sin(x * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
  const i = Math.floor(t * 11), f = t * 11 - i; return .75 + .25 * (h(i) * (1 - f) + h(i + 1) * f); }

overlay((ctx, t) => {
  chapterCard(ctx, t, 24.9, 27.9, 'RULE ONE', { col: '#ffd23f' });
  chapterCard(ctx, t, 28.7, 30.2, 'RULE TWO', { col: '#ffd23f' });
  chapterCard(ctx, t, 148.0, 149.61, 'PART 2', { col: '#ff6b4a' });
});

run(S, { tail: 1.0, trans: 'whip' });
