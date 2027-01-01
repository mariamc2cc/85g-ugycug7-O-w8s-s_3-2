// EP02 "The Longest Night" — rule-horror, snow town. 43 segs, voice END ~179s.
// v2 framing: cameras pulled back (portrait hfov is narrow), wide monster staging,
// church board aimed/lit, grave sightlines cleared, bench flashback restaged,
// custom fitted cards. Shot times from segments.json; beats keyed to word times.
import { THREE, TOD, V, lerp, clamp, eio, eo, run, look, dof, gradeSet, setTOD, mood, flash, handheld, shake, ramp, onReset, CAM, overlay, faceOf, scene, mat, box, cyl, ball, glow, at, group, seed, R, canvasTex, LOOK } from './core.js';
import { cast, avatar, pose, POSES, ACT, walk, runCycle, crowd, crowdPose, life } from './kits/characters.js';
import { town, clouds, house, tree, pine, lamp, fence } from './kits/sets.js';
import { burst, poof, lightning, chapterCard, motes } from './kits/fx.js';
import { monster } from './kits/horror.js';

TOD.longnight = { top:'#0d1630', hor:'#2c4066', sun:'#a8c2ec', si:1.45, sd:[.35,.65,.45], hs:'#6d84b0', hg:'#525f78', hi:1.0, fog:'#26345a', fn:40, ff:280, exp:1.2, cloud:'#34466a', stars:.9, ri:.3, ray:0, dark:.5 };
TOD.dawn = { top:'#3a4f78', hor:'#cf9260', sun:'#ffb98a', si:1.7, sd:[.5,.45,.35], hs:'#8a6a5c', hg:'#7a6a5c', hi:.9, fog:'#6a564e', fn:42, ff:300, exp:1.16, cloud:'#6a5570', stars:.12, ri:.25, ray:0, dark:.42 };

// ---------------- WORLD ----------------
town(0, 0, { night: true });
clouds();
const snowGround = at(new THREE.Mesh(new THREE.CircleGeometry(52, 40), mat('#dde7f4', { roughness: 1 })), 0, .06, 0);
snowGround.rotation.x = -Math.PI/2; snowGround.receiveShadow = true; scene.add(snowGround);
// trampled path from porch to gate
const path = at(box(3.2, .1, 21, mat('#b6c3d8', { roughness: 1 })), .2, .12, -2.5); scene.add(path);
// moon (NW so town-wide shots looking NW include it)
const moon = at(new THREE.Mesh(new THREE.CircleGeometry(6, 32), new THREE.MeshBasicMaterial({ color: '#e9eff9', fog: false })), -34, 50, -118);
moon.lookAt(0, 8, 0); scene.add(moon);
const moonHalo = at(new THREE.Mesh(new THREE.CircleGeometry(11, 32), new THREE.MeshBasicMaterial({ color: '#bcd0ee', transparent: true, opacity: .18, fog: false })), -34, 50, -119);
moonHalo.lookAt(0, 8, 0); scene.add(moonHalo);

// hero house + porch (front faces north, -z; porch z ~5.2..8.4, door z~7.95)
const houseG = new THREE.Group(); scene.add(houseG);
const wallM = mat('#c9a876', { roughness: .9 });
houseG.add(at(box(11, 7, 8, wallM), 0, 3.5, 12));
houseG.add(at(box(11.6, .5, 8.6, mat('#e8eef6', { roughness: 1 })), 0, .25, 12)); // snowy base trim
for (const sx of [-1, 1]) {
  const roof = at(box(12.4, .4, 5.6, mat('#7a3b2e', { roughness: .9 })), 0, 8.6, 12 + sx * 2.1);
  roof.rotation.x = sx * .62; houseG.add(roof);
  const cap = at(box(12.6, .3, 5.8, mat('#f2f6fc', { roughness: 1 })), 0, 8.85, 12 + sx * 2.1);
  cap.rotation.x = sx * .62; houseG.add(cap);
}
houseG.add(at(cyl(.55, .7, 3.2, mat('#8a7a68')), 3.4, 10.2, 12.5)); // chimney
houseG.add(at(box(1.3, .35, 1.3, mat('#f2f6fc')), 3.4, 11.9, 12.5));
// porch
houseG.add(at(box(10.4, .8, 3.4, mat('#6b4a2f')), 0, .4, 6.7));
for (const sx of [-1, 1]) houseG.add(at(cyl(.22, .28, 4.4, mat('#5a3d24')), sx * 4.5, 3.0, 5.4));
const porchRoof = at(box(11, .35, 4.2, mat('#7a3b2e')), 0, 5.35, 6.5); porchRoof.rotation.x = .18; houseG.add(porchRoof);
const porchSnow = at(box(11.2, .3, 4.4, mat('#f2f6fc')), 0, 5.58, 6.5); porchSnow.rotation.x = .18; houseG.add(porchSnow);
// door + windows (front z=8)
houseG.add(at(box(2.3, 4.5, .3, mat('#4a2f1a', { roughness: .8 })), 0, 3.05, 7.92));
houseG.add(at(ball(.17, mat('#c9a13c', { metalness: .7, roughness: .35 })), .82, 3.0, 7.72));
for (const sx of [-1, 1]) {
  houseG.add(at(box(2.1, 2.5, .18, mat('#3a2a1a')), sx * 3.3, 3.6, 7.96));
  houseG.add(at(box(1.8, 2.2, .1, glow('#ffb45c', 1.5)), sx * 3.3, 3.6, 7.86));
  houseG.add(at(box(.16, 2.2, .12, mat('#3a2a1a')), sx * 3.3, 3.6, 7.8));
  houseG.add(at(box(1.8, .16, .12, mat('#3a2a1a')), sx * 3.3, 3.6, 7.8));
}
houseG.add(at(box(3.2, .45, 1.4, mat('#8a8378')), 0, .55, 4.9)); // doorstep stone
// porch bench + pillow (braid appears here in S32)
const benchG = new THREE.Group(); benchG.position.set(-2.7, .8, 7.2); houseG.add(benchG);
benchG.add(at(box(4.6, .35, 1.5, mat('#7a5a38')), 0, .55, 0));
benchG.add(at(box(4.6, 1.5, .3, mat('#7a5a38')), 0, 1.3, .65));
for (const sx of [-1, 1]) benchG.add(at(box(.35, .55, 1.3, mat('#5a3d24')), sx * 2.0, .27, 0));
const pillow = at(box(1.5, .55, 1.15, mat('#e8e2d4', { roughness: 1 })), 1.45, .95, 0); benchG.add(pillow);
// the braid (hidden until S32 reveal) — sits on the pillow, length fits it
const braidG = new THREE.Group();
const braidM = mat('#7a5a3c', { roughness: .95 });
for (let i = 0; i < 4; i++) braidG.add(at(new THREE.Mesh(new THREE.SphereGeometry(.34 - i * .045, 10, 8), braidM), i * .42, 0, 0));
braidG.add(at(box(.5, .28, .7, mat('#3f7fd8')), -.35, .05, 0)); // blue ribbon bow base
braidG.scale.setScalar(.001); braidG.position.set(-1.55, 2.08, 7.25); braidG.rotation.y = -.4; scene.add(braidG);
// firewood pile (logs along x) + lantern by the door
for (let i = 0; i < 5; i++) {
  const log = at(cyl(.3, .3, 2.6, mat('#6b4a2a'), 8), 5.6, .5 + (i > 2 ? .55 : 0), 7.6 + (i % 3) * .62);
  log.rotation.z = Math.PI/2; houseG.add(log);
}
const porchLampM = glow('#ffc06a', 2.2);
houseG.add(at(box(.5, .7, .5, porchLampM), -1.9, 4.7, 7.5));
const porchLight = new THREE.PointLight(0xffb45c, 26, 32, 1.8); porchLight.position.set(-2.2, 5.2, 3.2); scene.add(porchLight);
const winLight = new THREE.PointLight(0xffa64d, 8, 22, 1.8); winLight.position.set(0, 4.2, 4.2); scene.add(winLight);

// church tower + rules board (NW, -17,-19) rot .7 — front normal (sin.7,0,cos.7)
const towerG = new THREE.Group(); towerG.position.set(-17, 0, -19); towerG.rotation.y = .7; scene.add(towerG);
const stoneM = mat('#8f897e', { roughness: .95 });
towerG.add(at(box(7, 19, 7, stoneM), 0, 9.5, 0));
towerG.add(at(box(8, 1, 8, mat('#e8eef6')), 0, 19.4, 0));
for (const [px, pz] of [[-2.8,-2.8],[2.8,-2.8],[-2.8,2.8],[2.8,2.8]])
  towerG.add(at(box(.9, 5.5, .9, stoneM), px, 22.2, pz));
const towerRoof = at(new THREE.Mesh(new THREE.ConeGeometry(5.6, 4.2, 4), mat('#4a3b30')), 0, 27, 0);
towerRoof.rotation.y = Math.PI/4; towerG.add(towerRoof);
towerG.add(at(box(2.4, 4.6, .3, mat('#3a2a1a')), 0, 2.3, 3.62));
const bellPivot = new THREE.Group(); bellPivot.position.set(0, 24.6, 0); towerG.add(bellPivot);
const bell = new THREE.Group();
bell.add(at(cyl(1.05, 1.8, 2.6, mat('#c9a13c', { metalness: .75, roughness: .3 })), 0, -1.6, 0));
bell.add(at(ball(.42, mat('#5a4a1a', { metalness: .6, roughness: .4 })), 0, -3.1, 0));
bellPivot.add(bell);
const rulesTex = canvasTex(512, 360, g => {
  g.fillStyle = '#6a5040'; g.fillRect(0,0,512,360);
  g.strokeStyle = '#3a2a1a'; g.lineWidth = 14; g.strokeRect(10,10,492,340);
  g.fillStyle = '#f7ecd2'; g.textAlign = 'center';
  g.font = '800 56px Pop'; g.fillText('RULE ONE', 256, 96);
  g.font = '700 42px Pop'; g.fillText('stay inside after dark', 256, 158);
  g.font = '800 56px Pop'; g.fillText('RULE TWO', 256, 244);
  g.font = '700 42px Pop'; g.fillText('never answer a voice', 256, 306);
});
const rulesBoard = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.65),
  new THREE.MeshStandardMaterial({ map: rulesTex, emissive: '#ffedc9', emissiveMap: rulesTex, emissiveIntensity: .45, roughness: .9 }));
rulesBoard.position.set(0, 3.9, 3.78); towerG.add(rulesBoard);
// board world pos ≈ (-14.55, 3.9, -16.1); lantern post lights it
towerG.add(at(cyl(.12, .16, 3.6, mat('#2a2018')), 3.4, 1.8, 4.6));
towerG.add(at(box(.55, .75, .55, glow('#ffc06a', 2.4)), 3.4, 3.9, 4.6));
const churchLight = new THREE.PointLight(0xffb45c, 55, 24, 1.8); churchLight.position.set(-11.4, 3.9, -17.7); scene.add(churchLight);
const moonLight = new THREE.DirectionalLight(0xa8c2ec, .5); moonLight.position.set(-40, 55, -120); scene.add(moonLight);

// graveyard (NW hill edge) — random stones clustered WEST, momStone isolated SE
const graveG = new THREE.Group(); graveG.position.set(-13, 0, -9); graveG.rotation.y = .5; scene.add(graveG);
const stoneMat = mat('#a6a6ae', { roughness: 1 });
seed(41);
for (let i = 0; i < 9; i++) {
  const gx = -6 + (i % 3) * 3.2 + R(-.6, .6), gz = -3.5 + Math.floor(i/3) * 3.4 + R(-.5, .5);
  const st = new THREE.Group();
  st.add(at(box(1.25, 2.1, .32, stoneMat), 0, 1.05, 0));
  const capS = at(new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .32, 12, 1, false, 0, Math.PI), stoneMat), 0, 2.1, 0);
  capS.rotation.x = Math.PI/2; capS.rotation.z = Math.PI/2; st.add(capS);
  st.position.set(gx, 0, gz); st.rotation.set(R(-.06,.06), R(-.4,.4), R(-.09,.09));
  graveG.add(st);
}
// mother's stone (isolated, SE edge) world ≈ (-8.2, 0, -7.7), front faces SSE
const momStone = new THREE.Group(); momStone.position.set(3.6, 0, 3.4); momStone.rotation.y = -.15; graveG.add(momStone);
momStone.add(at(box(1.5, 2.6, .36, mat('#b4b4bc')), 0, 1.3, 0));
for (let i = 0; i < 5; i++) momStone.add(at(ball(.22, mat(i % 2 ? '#e8e4da' : '#c24a6a')), -.5 + i * .25, .42, .5));
momStone.add(at(box(.5, .65, .5, glow('#ffc06a', 1.8)), 1.5, .55, .9));
const graveLight = new THREE.PointLight(0xffb45c, 9, 11, 1.8); graveLight.position.set(-6.4, 1.4, -6.3); scene.add(graveLight);
// dead trees
function deadTree(x, z, s, ry) {
  const g = new THREE.Group(); const bm = mat('#241a12', { roughness: 1 });
  g.add(at(cyl(.3*s, .55*s, 5.5*s, bm, 7), 0, 2.75*s, 0));
  for (let i = 0; i < 4; i++) {
    const br = at(cyl(.07*s, .2*s, 3*s, bm, 6), 0, 0, 0);
    br.position.set(Math.sin(i*1.7)*1.1*s, (4.4 + (i%2)*.9)*s, Math.cos(i*1.7)*1.1*s);
    br.rotation.set(Math.cos(i*2.1)*.9, 0, Math.sin(i*2.1)*.9 + .5);
    g.add(br);
  }
  g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g;
}
deadTree(-9, -14, 1.2, .4); deadTree(-19, -6, 1.0, 2.2); deadTree(9, -16, 1.15, 1.1);
// snowy pines around edges
for (const [px, pz, s] of [[14,-16,1.3],[-22,4,1.2],[18,10,1.4],[-8,-24,1.1],[22,-6,1.0],[-26,-14,1.3]])
  { const p = pine({ snow: true, scale: s }); p.position.set(px, 0, pz); scene.add(p); }
// square bench (flashback) at (4.5,0,0) rot -1.1: length dir (.454,.891), sitters face NE (ry 2.04)
const sqBench = new THREE.Group(); sqBench.position.set(4.5, 0, 0); sqBench.rotation.y = -1.1; scene.add(sqBench);
sqBench.add(at(box(5, .35, 1.5, mat('#7a5a38')), 0, 1.15, 0));
sqBench.add(at(box(5, 1.6, .3, mat('#7a5a38')), 0, 2.1, .68));
for (const sx of [-1,1]) sqBench.add(at(box(.35, 1.15, 1.3, mat('#5a3d24')), sx*2.2, .57, 0));
// gate posts at path north end
for (const sx of [-1,1]) {
  scene.add(at(box(.7, 4.2, .7, mat('#4a3826')), sx*2.4, 2.1, -9));
  scene.add(at(box(1.1, .5, 1.1, mat('#f2f6fc')), sx*2.4, 4.4, -9));
}
// footprints trail (appear S30): from street (z-11) to porch steps (z4.5), centered x~1
const prints = new THREE.Group(); prints.visible = false; scene.add(prints);
for (let i = 0; i < 15; i++) {
  const fp = at(cyl(.5, .55, .08, mat('#a9bcd6', { roughness: 1 }), 10), 1.0 + (i%2 ? .5 : -.45), .16, -11 + i * 1.12);
  fp.scale.set(1, 1, 1.55); prints.add(fp);
}
// snowfall points (deterministic function of t)
const SNOW_N = 900;
const snowPos = new Float32Array(SNOW_N*3); const snowSeed = [];
seed(7); for (let i = 0; i < SNOW_N; i++) snowSeed.push([R(-38,38), R(0,34), R(-38,38), R(.6,1.6), R(0,6.28)]);
const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snowPts = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: .22, transparent: true, opacity: .85, depthWrite: false }));
snowPts.frustumCulled = false; scene.add(snowPts);
function snowAt(t, speed = 1) {
  const p = snowGeo.attributes.position.array;
  for (let i = 0; i < SNOW_N; i++) {
    const s = snowSeed[i];
    p[i*3]   = s[0] + Math.sin(t*.6 + s[4]) * 1.4;
    p[i*3+1] = 34 - ((s[1] + t * s[3] * 2.2 * speed) % 34);
    p[i*3+2] = s[2] + Math.cos(t*.5 + s[4]) * 1.1;
  }
  snowGeo.attributes.position.needsUpdate = true;
}

// ---------------- CAST ----------------
const boy = cast('hero', { hair: 'swoop' }); boy.scale.setScalar(.8);
const sis = cast('heroine', { hair: 'long', shirt: '#b65a78', dark: '#8e3a56' }); sis.scale.setScalar(.6);
const mom = cast('mom', { hair: 'bun', hairCol: '#4a3220' });
const marta = cast('mom', { hair: 'long', hairCol: '#cfcfcf', shirt: '#5a4a3a', pants: '#33302e', dark: '#2e2a26' }); marta.scale.setScalar(.95);
// sis braid (flashback only) — attached behind head, hangs down her back
const sisBraid = new THREE.Group();
for (let i = 0; i < 4; i++) sisBraid.add(at(new THREE.Mesh(new THREE.SphereGeometry(.3 - i*.04, 10, 8), mat('#7a5a3c')), 0, 4.7 - i*.5, -.62));
sisBraid.visible = false; sis.add(sisBraid);
// THE THING: tall black-robed figure, pale elongated face, long hair, claw hands —
// deliberately NOT a color-block monster: organic silhouette vs the blocky humans.
const thing = new THREE.Group();
const robeM = mat('#0b0b10', { roughness: 1 });
thing.add(at(cyl(1.0, 2.35, 7.8, robeM, 14), 0, 3.9, 0));
thing.add(at(box(2.9, 1.5, 1.7, robeM), 0, 7.45, 0));
const thingHead = new THREE.Group(); thingHead.position.set(0, 8.55, 0); thing.add(thingHead);
thingHead.add(at(box(1.4, 2.05, 1.5, mat('#b3aa9c', { roughness: .85 })), 0, 0, 0));
thingHead.add(at(box(1.05, .75, 1.1, mat('#a89e8e', { roughness: .9 })), 0, -1.18, .18)); // jaw
for (const ex of [-.32, .32]) thingHead.add(at(ball(.17, mat('#050505')), ex, .22, .77));
thingHead.add(at(box(.5, .07, .06, mat('#1a1512')), 0, -.5, .77));
thingHead.add(at(box(1.6, 4.4, .45, robeM), 0, -1.9, -.68)); // hair down the back
thingHead.add(at(box(1.62, 1.1, .4, robeM), 0, .85, -.55));  // hair over crown
for (const sx of [-1,1]) {
  const arm = at(cyl(.26, .42, 5.4, robeM, 8), sx*1.62, 4.85, .12); arm.rotation.z = sx * .1; thing.add(arm);
  thing.add(at(ball(.34, mat('#a89e8e')), sx*1.9, 2.0, .2)); // pale hand
  for (let f = 0; f < 3; f++) {
    const fin = at(cyl(.05, .09, .85, mat('#a89e8e'), 6), sx*1.9 + (f-1)*.22, 1.45, .28);
    fin.rotation.x = .25; thing.add(fin);
  }
}
thing.scale.setScalar(1.05);
scene.add(thing);
const ALL = [boy, sis, mom, marta, thing];
function only(list) { for (const o of ALL) o.visible = list.includes(o); }
function thingAt(x, y, z, ry, tilt) {
  thing.position.set(x, y, z); thing.rotation.y = ry;
  thingHead.rotation.z = .16 + tilt * .3; thingHead.rotation.x = .08 + tilt * .12;
}

// porch flicker helper: dips porch light near t0
function flick(t, t0) {
  const k = clamp(1 - Math.abs(t - t0) / .5);
  return 1 - k * .75 * Math.max(0, Math.sin(t * 47)) * Math.max(0, Math.sin(t * 31 + 2));
}
// seated-on-porch-bench config for sis (reused)
const SIS_SIT = { drop: -.6, lL: -1.9, kL: 2.2, lR: -1.9, kR: 2.2, aL: [-1.3, 0, .5], aR: [-1.3, 0, -.5], eL: -1.3, eR: -1.3 };
const SIS_SLEEP = { ...SIS_SIT, hx: .55, hz: .18, lean: .34, aL: [-1.2, 0, .5], aR: [-1.2, 0, -.5], eL: -1.2, eR: -1.2 };

const S = [
  // 0 hook: porch wide from the street, boy+sis at the door in the snow
  [0, 3.88, (t, u) => {
    setTOD('longnight'); gradeSet(.95, 1.12, [.9, .95, 1.1], .5); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .8); prints.visible = false; braidG.scale.setScalar(.001); porchLight.intensity = 26;
    boy.position.set(1.15, .8, 6.6); boy.rotation.y = Math.PI + .12;
    pose(boy, { e: 'worried', hx: .18, lean: .06, aL: [.1, 0, .18], aR: [.1, 0, -.18] });
    sis.position.set(-1.35, .8, 7.05); sis.rotation.y = Math.PI - .15;
    pose(sis, { e: 'sad', hx: .3, aL: [-.3, 0, .5], aR: [-.3, 0, -.5], eL: -.7, eR: -.7 });
    CAM.dolly(u, V(-10.5, 4.6, -7.5), V(-9.2, 4.4, -6.4), V(0, 3.1, 6.8), V(0, 3.2, 6.8), 47); dof(17, .003);
  }],
  // 1 push to boy's face (head fully framed, porch behind)
  [3.88, 7.07, (t, u) => {
    setTOD('longnight'); gradeSet(.94, 1.13, [.9, .95, 1.1], .52); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .8); porchLight.intensity = 26;
    boy.position.set(1.15, .8, 6.6); boy.rotation.y = Math.PI + .12;
    pose(boy, { e: 'worried', hx: .14, hy: .2 * Math.sin(t * .5), lean: .05, aL: [.1, 0, .18], aR: [.1, 0, -.18] });
    sis.position.set(-1.35, .8, 7.05); sis.rotation.y = Math.PI - .15;
    pose(sis, { e: 'sad', hx: .32, aL: [-.3, 0, .5], aR: [-.3, 0, -.5], eL: -.7, eR: -.7 });
    const fp = faceOf(boy, 5.15);
    look(V(fp.x - 2, fp.y + .4, fp.z - 12.5).add(handheld(t, .3)), fp, lerp(44, 41, u)); dof(12.5, .004);
  }],
  // 2 longest night: town high wide + church + moon
  [7.07, 11.19, (t, u) => {
    setTOD('longnight'); gradeSet(.92, 1.12, [.9, .95, 1.12], .52); only([]);
    snowPts.visible = true; snowAt(t, 1);
    CAM.dolly(u, V(24, 13, 14), V(22, 12.5, 12), V(-8, 8.2, -16), V(-9, 8.4, -17), 52); dof(44, .0015);
  }],
  // 3 rules carved on the church door (board aimed + lantern-lit)
  [11.19, 15.43, (t, u) => {
    setTOD('longnight'); gradeSet(.94, 1.13, [.9, .95, 1.1], .5); only([marta]);
    snowPts.visible = true; snowAt(t, .7);
    marta.position.set(-14.48, 0, -12.25); marta.rotation.y = 3.12;
    pose(marta, { e: 'sad', hx: .3, aL: [-.5, 0, .4], aR: [-.5, 0, -.4], eL: -.8, eR: -.8, lean: .15 });
    bellPivot.rotation.z = Math.sin(t * 1.1) * .015;
    CAM.dolly(u, V(-2.8, 5.3, -1.2), V(-4, 5, -2.6), V(-14.55, 3.9, -16.1), V(-14.55, 4, -16.1), 46); dof(17, .002);
  }],
  // 4 rule one / rule two at the porch (cards carry the text, top-third)
  [15.43, 21.28, (t, u) => {
    setTOD('longnight'); gradeSet(.93, 1.13, [.9, .95, 1.1], .52); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .8); porchLight.intensity = 26;
    boy.position.set(1.15, .8, 6.6); boy.rotation.y = Math.PI + .12;
    pose(boy, { e: 'worried', hx: .1, lean: .08, aL: [-.4, 0, .5], aR: [-.4, 0, -.5], eL: -.6, eR: -.6 });
    sis.position.set(-1.35, .8, 7.05); sis.rotation.y = Math.PI - .15;
    pose(sis, { e: 'sad', hx: .28, lean: .12, aL: [-.8, 0, .55], aR: [-.8, 0, -.55], eL: -.9, eR: -.9 });
    CAM.dolly(u, V(-10.5, 4.3, -5.5), V(-9.4, 4.2, -4.6), V(0, 3.4, 6.9), V(0, 3.5, 6.9), 47); dof(15, .003);
  }],
  // 5 Marta kneels at her son's stone (sightline from SE, stone isolated)
  [21.28, 26.12, (t, u) => {
    setTOD('longnight'); gradeSet(.9, 1.12, [.88, .94, 1.12], .54); only([marta]);
    snowPts.visible = true; snowAt(t, .8);
    marta.position.set(-10.2, 0, -7.4); marta.rotation.y = 1.72;
    pose(marta, { e: 'sad', hx: .3, lean: .18, aL: [-.7, 0, .4], aR: [-.95, -.2, -.35], eL: -.35, eR: -.35 });
    CAM.dolly(u, V(-13, 5.8, 4.2), V(-12.2, 5.5, 3.4), V(-8.4, 2.2, -7.6), V(-8.5, 2.3, -7.6), 46); dof(13, .003);
  }],
  // 6 mother's grave, boy + sis kneeling/standing before the stone
  [26.12, 30.91, (t, u) => {
    setTOD('longnight'); gradeSet(.9, 1.11, [.88, .94, 1.12], .54); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .8);
    boy.position.set(-10.4, 0, -6.8); boy.rotation.y = 1.85;
    pose(boy, { e: 'sad', hx: .38, lean: .22, aL: [.1, 0, .18], aR: [.1, 0, -.18] });
    sis.position.set(-6.0, 0, -6.8); sis.rotation.y = -1.85;
    pose(sis, { e: 'sad', hx: .38, lean: .18, aL: [-.7, 0, .5], aR: [-.7, 0, -.5], eL: -.8, eR: -.8 });
    CAM.dolly(u, V(-13.5, 6, 5), V(-12.8, 5.7, 4.2), V(-8.2, 2.3, -7.5), V(-8.3, 2.4, -7.6), 46); dof(14, .003);
  }],
  // 7 FLASHBACK: golden bench — mom behind sis, braiding; boy watches from the east
  [30.91, 34.13, (t, u) => {
    setTOD('golden'); gradeSet(1.02, 1.08, [1.05, .98, .92], .38); only([mom, sis, boy]);
    snowPts.visible = false; sisBraid.visible = true;
    sis.position.set(5.75, 1.32, -0.25); sis.rotation.y = 2.04;
    pose(sis, { drop: -1.05, lL: -1.5, kL: 1.5, lR: -1.5, kR: 1.5, e: 'joy', hx: .15, aL: [.2, 0, .3], aR: [.2, 0, -.3] });
    mom.position.set(4.43, 1.32, 0.54); mom.rotation.y = 2.04;
    const braidSwing = Math.sin(t * 2.2) * .08;
    pose(mom, { drop: -1.05, lL: -1.5, kL: 1.5, lR: -1.5, kR: 1.5, e: 'joy', hx: .35, lean: .22, aL: [-.75 + braidSwing, -.3, .45], aR: [-.75 - braidSwing, -.3, -.45], eL: -.35, eR: -.35 });
    boy.position.set(1.2, 0, -3.4); boy.rotation.y = 0.77;
    pose(boy, { e: 'joy', hx: .05, aL: [.1, 0, .18], aR: [.1, 0, -.18], bob: Math.sin(t * 1.4) * .02 });
    CAM.dolly(u, V(15.5, 4.8, -5.5), V(14.6, 4.6, -4.9), V(4.7, 3.3, 0), V(4.7, 3.4, 0), 45); dof(12.5, .003);
  }],
  // 8 MOM's rule (warm memory line) — two-shot on their faces
  [34.13, 40.27, (t, u) => {
    setTOD('golden'); gradeSet(1.03, 1.08, [1.05, .98, .92], .38); only([mom, sis]);
    snowPts.visible = false; sisBraid.visible = true;
    sis.position.set(5.75, 1.32, -0.25); sis.rotation.y = 2.04;
    pose(sis, { drop: -1.05, lL: -1.5, kL: 1.5, lR: -1.5, kR: 1.5, e: 'joy', hx: .18, aL: [.2, 0, .3], aR: [.2, 0, -.3] });
    mom.position.set(4.43, 1.32, 0.54); mom.rotation.y = 2.04 - .35;
    pose(mom, { drop: -1.05, lL: -1.5, kL: 1.5, lR: -1.5, kR: 1.5, e: 'joy', hx: .3, hy: .25, lean: .2, aL: [-.75, -.3, .45], aR: [-.75, -.3, -.45], eL: -.35, eR: -.35 });
    CAM.dolly(u, V(13.5, 5, -4.5), V(12.8, 4.8, -4), V(5.0, 3.9, .1), V(5.0, 4.0, .1), 44); dof(10.5, .003);
  }],
  // 9 wrong note: boy alone in golden light, lost in the memory
  [40.27, 44.7, (t, u) => {
    setTOD('golden'); gradeSet(1.0, 1.07, [1.04, .99, .94], .4); only([boy]);
    snowPts.visible = false; sisBraid.visible = false;
    boy.position.set(1.5, 0, -3); boy.rotation.y = 2.4;
    pose(boy, { e: 'sad', hx: .22, hz: .08, lean: .08, aL: [.1, 0, .18], aR: [.1, 0, -.18], bob: Math.sin(t * 1.2) * .015 });
    const fp = faceOf(boy, 5.15);
    look(V(fp.x + 7.4, fp.y + .5, fp.z - 8.1).add(handheld(t, .25)), fp, 42); dof(11, .004);
  }],
  // 10 snow started: empty street wide
  [44.7, 48.81, (t, u) => {
    setTOD('longnight'); gradeSet(.93, 1.12, [.9, .95, 1.1], .52); only([]);
    snowPts.visible = true; snowAt(t, 1.8);
    CAM.dolly(u, V(13, 8, -1), V(12, 7.6, -2), V(-2, 2.2, -13), V(-2, 2.3, -14), 48); dof(24, .002);
  }],
  // 11 can't sleep: sis hugging knees on the porch bench
  [48.81, 53.92, (t, u) => {
    setTOD('longnight'); gradeSet(.93, 1.12, [.9, .95, 1.1], .52); only([boy, sis]);
    snowPts.visible = true; snowAt(t, 1.2); sisBraid.visible = false; porchLight.intensity = 26;
    sis.position.set(-2.4, 1.55, 7.2); sis.rotation.y = Math.PI - .2;
    pose(sis, { ...SIS_SIT, e: 'sad', hx: .3, lean: .25 });
    boy.position.set(.6, .8, 6.4); boy.rotation.y = Math.PI + .5;
    pose(boy, { e: 'sad', hx: .3, hy: -.2, lean: .12, aL: [.1, 0, .18], aR: [.1, 0, -.18] });
    CAM.dolly(u, V(-10.5, 4.4, -5), V(-9.6, 4.3, -4.2), V(-1, 3.3, 7), V(-1, 3.4, 7), 47); dof(15, .003);
  }],
  // 12 sister's line, two-shot
  [53.92, 55.77, (t, u) => {
    setTOD('longnight'); gradeSet(.94, 1.12, [.9, .95, 1.1], .52); only([boy, sis]);
    snowPts.visible = true; snowAt(t, 1.2); porchLight.intensity = 26;
    sis.position.set(-2.4, 1.55, 7.2); sis.rotation.y = Math.PI - .35;
    pose(sis, { ...SIS_SIT, e: 'worried', hx: -.3, lean: .12 });
    boy.position.set(.6, .8, 6.4); boy.rotation.y = Math.PI + .65;
    pose(boy, { e: 'sad', hx: .2, lean: .12, aL: [.1, 0, .18], aR: [.1, 0, -.18] });
    CAM.dolly(u, V(-8.6, 4.3, -3), V(-7.9, 4.2, -2.4), V(-1, 3.4, 6.9), V(-1, 3.5, 6.9), 46); dof(13, .003);
  }],
  // 13 boy's guilt face
  [55.77, 60.61, (t, u) => {
    setTOD('longnight'); gradeSet(.93, 1.13, [.9, .95, 1.11], .54); only([boy, sis]);
    snowPts.visible = true; snowAt(t, 1.1); porchLight.intensity = 26;
    boy.position.set(.6, .8, 6.4); boy.rotation.y = Math.PI - .1;
    pose(boy, { e: 'sad', hx: .34, lean: .1, aL: [.1, 0, .18], aR: [.1, 0, -.18] });
    sis.position.set(-2.4, 1.55, 7.2); sis.rotation.y = Math.PI - .2;
    pose(sis, { ...SIS_SIT, e: 'sad', hx: .3, lean: .25 });
    const fp = faceOf(boy, 5.15);
    look(V(fp.x - 2.2, fp.y + .4, fp.z - 13).add(handheld(t, .3)), fp, 43); dof(13, .004);
  }],
  // 14 humming: head snaps toward the window at 61.61
  [60.61, 63.37, (t, u) => {
    setTOD('longnight'); gradeSet(.92, 1.14, [.9, .94, 1.12], .56); only([boy, sis]);
    snowPts.visible = true; snowAt(t, 1); porchLight.intensity = 26;
    const snap = eio(clamp((t - 61.61) / .35));
    boy.position.set(.6, .8, 6.4); boy.rotation.y = Math.PI - .1;
    pose(boy, { e: 'worried', hx: .3 - snap * .35, hy: snap * .55, hz: snap * .1, lean: .1 + snap * .08, aL: [.1, 0, .18], aR: [.1, 0, -.18] });
    sis.position.set(-2.4, 1.55, 7.2); sis.rotation.y = Math.PI - .2;
    pose(sis, { ...SIS_SIT, e: 'worried', hx: .2, lean: .28 });
    CAM.dolly(u, V(-9.6, 4.4, -4.6), V(-8.7, 4.3, -3.8), V(.4, 3.6, 6.6), V(.6, 3.8, 6.6), 46); dof(13, .003);
  }],
  // 15 perfect tune: slow push on his frozen face
  [63.37, 67.42, (t, u) => {
    setTOD('longnight'); gradeSet(.9, 1.15, [.9, .94, 1.13], .58); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .9); porchLight.intensity = 26;
    boy.position.set(.6, .8, 6.4); boy.rotation.y = Math.PI - .1;
    pose(boy, { e: 'shock', hx: -.02, hy: .5, lean: .16, aL: [.1, 0, .18], aR: [.1, 0, -.18], bob: Math.sin(t * 7) * .012 });
    sis.position.set(-2.4, 1.55, 7.2); sis.rotation.y = Math.PI - .2;
    pose(sis, { ...SIS_SIT, e: 'worried', hx: -.05, hy: .45, lean: .2 });
    const fp = faceOf(boy, 5.15);
    const d = lerp(13, 11.5, eo(u));
    look(V(fp.x - 2.5, fp.y + .4, fp.z - d).add(handheld(t, .35)), fp, lerp(44, 40, u)); dof(d, .004);
  }],
  // 16 never got it right: hand to his chest
  [67.42, 71.67, (t, u) => {
    setTOD('longnight'); gradeSet(.9, 1.14, [.9, .94, 1.12], .56); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .9); porchLight.intensity = 26;
    boy.position.set(.6, .8, 6.4); boy.rotation.y = Math.PI - .1;
    pose(boy, { e: 'sad', hx: .25, hy: .25, lean: .1, aR: [-.9, 0, -.3], eR: -1.6, aL: [.1, 0, .18] });
    sis.position.set(-2.4, 1.55, 7.2); sis.rotation.y = Math.PI - .2;
    pose(sis, { ...SIS_SIT, e: 'worried', hx: -.05, hy: .45, lean: .2 });
    CAM.dolly(u, V(-9.2, 4.4, -3.6), V(-8.4, 4.3, -2.9), V(.4, 3.6, 6.6), V(.4, 3.7, 6.6), 45); dof(13, .003);
  }],
  // 17 stood in the snow: WIDE from the east — tiny kids at lit porch, huge Thing in street
  [71.67, 76.93, (t, u) => {
    setTOD('longnight'); gradeSet(.88, 1.15, [.89, .93, 1.14], .6); only([boy, sis, thing]);
    snowPts.visible = true; snowAt(t, 1.1); porchLight.intensity = 26;
    boy.position.set(.6, .8, 6.4); boy.rotation.y = Math.PI;
    pose(boy, { e: 'shock', hx: -.1, lean: .1, aL: [.2, 0, .4], aR: [.2, 0, -.4] });
    sis.position.set(-2.4, 1.55, 7.2); sis.rotation.y = Math.PI - .2;
    pose(sis, { ...SIS_SIT, e: 'worried', hx: .1, lean: .26 });
    thingAt(2.2, 0, -5, -0.8, .2);
    thing.rotation.y = -0.8 + Math.sin(t * .4) * .03;
    CAM.dolly(u, V(-32, 7.5, -2), V(-30, 7.2, -2.4), V(0, 3.5, -1), V(0, 3.6, -0.6), 52); dof(32, .002);
  }],
  // 18 THE VOICE: porch medium, lamp flickers on her words
  [76.93, 82.03, (t, u) => {
    setTOD('longnight'); gradeSet(.87, 1.16, [.89, .93, 1.15], .62); only([boy, sis, thing]);
    snowPts.visible = true; snowAt(t, 1);
    boy.position.set(.6, .8, 6.4); boy.rotation.y = Math.PI;
    pose(boy, { e: 'shock', hx: -.08, lean: .12, aL: [.2, 0, .4], aR: [.2, 0, -.4], bob: Math.sin(t * 9) * .01 });
    sis.position.set(-2.4, 1.55, 7.2); sis.rotation.y = Math.PI - .1;
    pose(sis, { ...SIS_SIT, e: 'worried', hx: -.1, lean: .18 });
    thingAt(1, 0, -6, .12, .3);
    porchLight.intensity = 26 * flick(t, 77.6) * flick(t, 79.4);
    CAM.dolly(u, V(-10, 4.4, -4.6), V(-9, 4.3, -3.8), V(0, 3.4, 6.8), V(0, 3.5, 6.8), 47); dof(15, .003);
  }],
  // 19 sis stands, smiling
  [82.03, 84.87, (t, u) => {
    setTOD('longnight'); gradeSet(.89, 1.15, [.9, .94, 1.13], .58); only([boy, sis, thing]);
    snowPts.visible = true; snowAt(t, 1); porchLight.intensity = 26;
    const rise = eio(clamp((t - 82.2) / .8));
    sis.position.set(-2.4 + rise * 1.5, 1.55 - rise * .75, 7.2 - rise * 1.05); sis.rotation.y = Math.PI - .1;
    pose(sis, { drop: -.6 * (1 - rise), lL: -1.9 * (1 - rise), kL: 2.2 * (1 - rise), lR: -1.9 * (1 - rise), kR: 2.2 * (1 - rise), e: 'joy', hx: -.15, lean: .1, aL: [-.6, 0, .5], aR: [-.6, 0, -.5], eL: -.6, eR: -.6 });
    boy.position.set(.6, .8, 6.4); boy.rotation.y = Math.PI + .3;
    pose(boy, { e: 'worried', hx: .1, hy: -.3, lean: .12, aL: [.2, 0, .4], aR: [.2, 0, -.4] });
    thingAt(1, 0, -6, .12, .3);
    CAM.dolly(u, V(-9.8, 4.4, -4.2), V(-9, 4.3, -3.5), V(-.3, 3.4, 6.7), V(-.3, 3.5, 6.7), 46); dof(14, .003);
  }],
  // 20 "That's her" — sis excited
  [84.87, 86.82, (t, u) => {
    setTOD('longnight'); gradeSet(.9, 1.15, [.9, .94, 1.13], .56); only([boy, sis]);
    snowPts.visible = true; snowAt(t, 1); porchLight.intensity = 26;
    sis.position.set(-.9, .8, 6.15); sis.rotation.y = Math.PI;
    pose(sis, { e: 'joy', hx: -.12, lean: .06, aL: [-.9, 0, .6], aR: [-.9, 0, -.6], eL: -.4, eR: -.4, bob: Math.sin(t * 3) * .03 });
    boy.position.set(.7, .8, 6.6); boy.rotation.y = Math.PI + .35;
    pose(boy, { e: 'worried', hx: .15, lean: .12, aL: [.2, 0, .4], aR: [.2, 0, -.4] });
    CAM.dolly(u, V(-8.2, 4.3, -3), V(-7.6, 4.2, -2.4), V(-.4, 3.4, 6.4), V(-.4, 3.5, 6.4), 45); dof(12, .003);
  }],
  // 21 hand on lock -> GRABBED at 88.52 (door insert)
  [86.82, 89.62, (t, u) => {
    setTOD('longnight'); gradeSet(.89, 1.15, [.9, .94, 1.14], .6); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .8); porchLight.intensity = 26;
    const grab = eio(clamp((t - 88.52) / .3));
    sis.position.set(-.55, .8, 6.35); sis.rotation.y = 0.12;
    pose(sis, { e: 'joy', hx: -.15, lean: .18, aR: [-.95, -.85, -.3], eR: -.3, aL: [-.4, 0, .5] });
    boy.position.set(1.25, .8, 5.67); boy.rotation.y = -0.85;
    pose(boy, { e: 'shock', hx: -.2, lean: .3 - grab * .08, aL: [-1.2, -.35, .3], eL: -.55, aR: [.2, 0, -.35] });
    CAM.dolly(u, V(-7.6, 5.2, -1.4), V(-7, 5, -.7), V(.45, 3.7, 7.2), V(.45, 3.8, 7.2), 45); dof(11, .003);
  }],
  // 22 hand over her mouth at 90.87 ("mouth.")
  [89.62, 92.81, (t, u) => {
    setTOD('longnight'); gradeSet(.88, 1.15, [.89, .94, 1.15], .62); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .8); porchLight.intensity = 26;
    const cover = eio(clamp((t - 90.1) / .45));
    sis.position.set(-.9, .8, 6.15); sis.rotation.y = Math.PI;
    pose(sis, { e: 'shock', hx: -.3, hz: .08, lean: .16, aR: [-1.25, 0, -.55], eR: -.5, aL: [-.9, 0, .6], eL: -.7 });
    boy.position.set(.35, .8, 7.15); boy.rotation.y = Math.PI - .15;
    pose(boy, { e: 'worried', hx: .05, lean: .18 + cover * .14, aL: [-1.5, -.2, .45], eL: -.9, aR: [.2, 0, -.4] });
    CAM.dolly(u, V(-9, 4.3, -3.2), V(-8.3, 4.2, -2.5), V(-.5, 3.6, 6.7), V(-.5, 3.7, 6.7), 45); dof(12, .003);
  }],
  // 23 struggle: she kicks, sobs; he holds on
  [92.81, 98.14, (t, u) => {
    setTOD('longnight'); gradeSet(.87, 1.16, [.89, .94, 1.15], .64); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .8);
    const wig = Math.sin(t * 9) * .06 * Math.max(0, 1 - (t - 92.81) / 4.5);
    sis.position.set(-.9, .8, 6.15); sis.rotation.y = Math.PI; sis.rotation.z = wig;
    pose(sis, { e: 'worried', hx: -.2, hz: wig * 1.6, lean: .2, lL: -.5 + wig * 2, kL: .8, lR: -.3 - wig * 2, kR: .7, aR: [-1.25, 0, -.55], eR: -.5, aL: [-.9, 0, .6], eL: -.7, bob: Math.abs(Math.sin(t * 4.5)) * .03 });
    boy.position.set(.35, .8, 7.15); boy.rotation.y = Math.PI - .15;
    pose(boy, { e: 'worried', hx: .1, lean: .3, aL: [-1.25, -.2, .35], eL: -.7, aR: [-.9, 0, -.5], eR: -.6 });
    porchLight.intensity = 26 * (0.85 + flick(t, 95) * .15);
    CAM.dolly(u, V(-9.6, 4.4, -2.8), V(-8.8, 4.3, -2), V(-.4, 3.6, 6.7), V(-.4, 3.7, 6.7), 45); dof(12, .003);
  }],
  // 24 THING: "Why won't you answer me?" — east two-shot, Thing advancing in the yard
  [98.14, 101.12, (t, u) => {
    setTOD('longnight'); gradeSet(.86, 1.17, [.89, .93, 1.16], .66); only([boy, sis, thing]);
    snowPts.visible = true; snowAt(t, .9); porchLight.intensity = 24;
    boy.position.set(.35, .8, 7.15); boy.rotation.y = Math.PI;
    pose(boy, { e: 'shock', hx: -.1, lean: .26, aL: [-1.25, -.2, .35], eL: -.7, aR: [-.9, 0, -.5], eR: -.6 });
    sis.position.set(-.9, .8, 6.15); sis.rotation.y = Math.PI;
    pose(sis, { e: 'shock', hx: -.15, lean: .18, aR: [-1.25, 0, -.55], eR: -.5, aL: [-.9, 0, .6], eL: -.7 });
    const adv = eio(clamp((t - 98.4) / 2.2));
    thingAt(1.6, 0, lerp(-1, 1.8, adv), -.7, .55);
    CAM.dolly(u, V(-14.5, 4.6, -3), V(-13.8, 4.5, -2.6), V(.3, 3.8, 3.6), V(.3, 3.9, 3.8), 50); dof(17, .003);
  }],
  // 25 name in her voice: boy three-quarter close
  [101.12, 104.8, (t, u) => {
    setTOD('longnight'); gradeSet(.87, 1.16, [.89, .93, 1.16], .64); only([boy, sis, thing]);
    snowPts.visible = true; snowAt(t, .9); porchLight.intensity = 24;
    boy.position.set(.35, .8, 7.15); boy.rotation.y = Math.PI + .55;
    pose(boy, { e: 'shock', hx: -.15, hy: .35, lean: .22, aL: [-1.25, -.2, .35], eL: -.7, aR: [-.9, 0, -.5], eR: -.6 });
    sis.position.set(-.9, .8, 6.15); sis.rotation.y = Math.PI;
    pose(sis, { e: 'shock', hx: -.1, lean: .18, aR: [-1.25, 0, -.55], eR: -.5, aL: [-.9, 0, .6], eL: -.7 });
    thingAt(1.6, 0, 1.8, -.7, .55);
    const fp = faceOf(boy, 5.15);
    look(V(fp.x - 6.5, fp.y + .5, fp.z - 8.5).add(handheld(t, .4)), fp, 42); dof(11, .004);
  }],
  // 26 mouth opened at 105.18: face push, breath held
  [104.8, 111.71, (t, u) => {
    setTOD('longnight'); gradeSet(.86, 1.17, [.89, .93, 1.17], .68); only([boy, sis, thing]);
    snowPts.visible = true; snowAt(t, .7); porchLight.intensity = 24;
    const part = eio(clamp((t - 105.18) / .6));
    boy.position.set(.35, .8, 7.15); boy.rotation.y = Math.PI + .35;
    pose(boy, { e: 'shock', hx: -.2 - part * .12, hy: .3 - part * .15, lean: .2 + part * .12, aL: [-1.25, -.2, .35], eL: -.7, aR: [-.9, 0, -.5], eR: -.6, bob: Math.sin(t * 6) * .008 });
    sis.position.set(-.9, .8, 6.15); sis.rotation.y = Math.PI;
    pose(sis, { e: 'shock', hx: -.1, hz: .06, lean: .18, aR: [-1.25, 0, -.55], eR: -.5, aL: [-.9, 0, .6], eL: -.7 });
    thingAt(1.6, 0, 1.8, -.7, .5);
    const fp = faceOf(boy, 5.15);
    const d = lerp(13.5, 12, eo(u));
    look(V(fp.x - 3.2, fp.y + .5, fp.z - d).add(handheld(t, .45)), fp, lerp(42, 39, u)); dof(d, .004);
  }],
  // 27 remembered: tiny head-shake no
  [111.71, 114.53, (t, u) => {
    setTOD('longnight'); gradeSet(.87, 1.16, [.89, .93, 1.16], .66); only([boy, sis, thing]);
    snowPts.visible = true; snowAt(t, .7); porchLight.intensity = 24;
    boy.position.set(.35, .8, 7.15); boy.rotation.y = Math.PI + .35;
    pose(boy, { e: 'worried', hx: -.28, hy: .25 + Math.sin(t * 3.2) * .12, lean: .24, aL: [-1.25, -.2, .35], eL: -.7, aR: [-.9, 0, -.5], eR: -.6 });
    sis.position.set(-.9, .8, 6.15); sis.rotation.y = Math.PI;
    pose(sis, { e: 'shock', hx: -.1, lean: .18, aR: [-1.25, 0, -.55], eR: -.5, aL: [-.9, 0, .6], eL: -.7 });
    thingAt(1.6, 0, 1.8, -.7, .5);
    CAM.dolly(u, V(-9, 4.9, -3), V(-8.3, 4.7, -2.3), V(-.2, 3.6, 6.7), V(-.2, 3.7, 6.7), 45); dof(12, .003);
  }],
  // 28 never ask: boy resolved, sis sobbing into palm
  [114.53, 120.41, (t, u) => {
    setTOD('longnight'); gradeSet(.88, 1.15, [.9, .94, 1.14], .62); only([boy, sis, thing]);
    snowPts.visible = true; snowAt(t, .7); porchLight.intensity = 26;
    boy.position.set(.35, .8, 7.15); boy.rotation.y = Math.PI + .2;
    pose(boy, { e: 'sad', hx: .05, lean: .2, aL: [-1.25, -.2, .35], eL: -.7, aR: [-.9, 0, -.5], eR: -.6 });
    sis.position.set(-.9, .8, 6.15); sis.rotation.y = Math.PI;
    pose(sis, { e: 'sad', hx: .3, hz: .1, lean: .26, aR: [-1.25, 0, -.55], eR: -.5, aL: [-.9, 0, .6], eL: -.7, bob: Math.sin(t * 5.5) * .025 });
    thingAt(1.6, 0, 1.8, -.7, .45);
    CAM.dolly(u, V(-10, 5.1, -4), V(-9.2, 4.9, -3.2), V(-.3, 3.5, 6.7), V(-.3, 3.6, 6.7), 46); dof(13, .003);
  }],
  // 29 the silent hour: long crane back
  [120.41, 125.74, (t, u) => {
    setTOD('longnight'); gradeSet(.84, 1.14, [.89, .93, 1.16], .68); only([boy, sis, thing]);
    snowPts.visible = true; snowAt(t, .9);
    boy.position.set(.35, .8, 7.15); boy.rotation.y = Math.PI;
    pose(boy, { e: 'sad', hx: .3, lean: .24, aL: [-1.25, -.2, .35], eL: -.7, aR: [-.9, 0, -.5], eR: -.6, bob: Math.sin(t * 1.1) * .012 });
    sis.position.set(-.9, .8, 6.15); sis.rotation.y = Math.PI;
    pose(sis, { e: 'sad', hx: .3, lean: .24, aR: [-1.25, 0, -.55], eR: -.5, aL: [-.9, 0, .6], eL: -.7, bob: Math.sin(t * 1.3) * .015 });
    thingAt(1.6, 0, 1.8, -.7, .45);
    porchLight.intensity = 26 * (0.8 + 0.2 * Math.sin(t * .9));
    CAM.dolly(u, V(-12, 5.2, -4.5), V(-19, 8.5, -9), V(0, 4.1, 6.8), V(0, 4.3, 2.5), 50); dof(20, .002);
  }],
  // 30 street silent: thing gone, footprints trail to the gate
  [125.74, 130.03, (t, u) => {
    setTOD('longnight'); gradeSet(.86, 1.14, [.89, .93, 1.15], .64); only([]);
    snowPts.visible = true; snowAt(t, .6); prints.visible = true;
    CAM.dolly(u, V(-4.5, 5.5, -7), V(-3.8, 5.2, -7.8), V(.8, 1.1, 1.5), V(.9, 1.2, 2), 47); dof(11, .003);
  }],
  // 31 sis asleep on bench, boy beside
  [130.03, 134.68, (t, u) => {
    setTOD('longnight'); gradeSet(.88, 1.13, [.9, .94, 1.13], .6); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .7); prints.visible = true; porchLight.intensity = 26;
    sis.position.set(-3.6, 1.55, 7.2); sis.rotation.y = Math.PI - .15;
    pose(sis, { ...SIS_SLEEP, e: 'sad' });
    boy.position.set(.1, .8, 6.9); boy.rotation.y = Math.PI + .2;
    pose(boy, { e: 'sad', hx: .32, lean: .18, aL: [.1, 0, .3], aR: [-.8, 0, -.5], eR: -.7, bob: Math.sin(t * 1.1) * .012 });
    CAM.dolly(u, V(-10, 5, -4), V(-9.2, 4.8, -3.2), V(-1.4, 3.1, 7.1), V(-1.4, 3.2, 7.1), 46); dof(13, .003);
  }],
  // 32 saw it on the pillow (136.74): insert, braid scales in
  [134.68, 138.69, (t, u) => {
    setTOD('longnight'); gradeSet(.9, 1.13, [.9, .94, 1.12], .58); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .6); prints.visible = true; porchLight.intensity = 26;
    const bs = clamp((t - 136.74) / .8);
    braidG.scale.setScalar(Math.max(.001, eio(bs) * .72));
    sis.position.set(-3.6, 1.55, 7.2); sis.rotation.y = Math.PI - .15;
    pose(sis, { ...SIS_SLEEP, e: 'sad' });
    boy.position.set(.4, .8, 6.9); boy.rotation.y = Math.PI + .7;
    pose(boy, { e: 'shock', hx: .15, hy: -.4, lean: .2 + bs * .1, aR: [-.7, 0, -.5], eR: -.7, aL: [.1, 0, .3] });
    CAM.dolly(u, V(-4.8, 4.8, 0.8), V(-4.2, 4.4, 1.8), V(-1.25, 2.2, 7.25), V(-1.25, 2.3, 7.25), 44); dof(7.5, .004);
  }],
  // 33 braid insert push at dawn + boy's hand reaches
  [138.69, 144.49, (t, u) => {
    setTOD('dawn'); gradeSet(.96, 1.1, [.98, .96, 1.04], .5); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .5); prints.visible = true; porchLight.intensity = 22;
    braidG.scale.setScalar(.72);
    boy.position.set(.4, .8, 6.9); boy.rotation.y = Math.PI + .85;
    pose(boy, { e: 'sad', hx: .3, hy: -.5, hz: .1, lean: .3, aR: [-1.1, -.2, -.4], eR: -.6, aL: [.1, 0, .3] });
    sis.position.set(-3.6, 1.55, 7.2); sis.rotation.y = Math.PI - .15;
    pose(sis, { ...SIS_SLEEP, e: 'sad' });
    CAM.dolly(u, V(-4.2, 4.4, 1.6), V(-3.8, 4.2, 2.3), V(-1.35, 2.2, 7.3), V(-1.35, 2.3, 7.3), 43); dof(6.5, .004);
  }],
  // 34 dawn: she stood at the window — pale figure at porch edge, then gone (147.5)
  [144.49, 149.52, (t, u) => {
    setTOD('dawn'); gradeSet(.98, 1.1, [.99, .97, 1.03], .48); only([boy, sis, thing]);
    snowPts.visible = true; snowAt(t, .5); prints.visible = true; porchLight.intensity = 20;
    braidG.scale.setScalar(.72);
    const gone = clamp((t - 147.5) / .8);
    thing.visible = gone < 1;
    if (gone < 1) thingAt(2.6, 0, 4.6, -.76, .35);
    boy.position.set(.4, .8, 6.9); boy.rotation.y = Math.PI - .5;
    pose(boy, { e: 'shock', hx: -.2, hy: .3, lean: .12, aL: [.1, 0, .18], aR: [.1, 0, -.18] });
    sis.position.set(-3.6, 1.55, 7.2); sis.rotation.y = Math.PI - .15;
    pose(sis, { ...SIS_SLEEP, e: 'sad' });
    CAM.dolly(u, V(-11, 5.2, -5.5), V(-10.3, 5, -4.9), V(1.2, 4.3, 5.2), V(1.3, 4.4, 5.2), 46); dof(14, .003);
  }],
  // 35 boy dawn medium (figure gone)
  [149.52, 154.29, (t, u) => {
    setTOD('dawn'); gradeSet(.99, 1.1, [1.0, .97, 1.02], .46); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .5); prints.visible = true; porchLight.intensity = 20;
    braidG.scale.setScalar(.72);
    boy.position.set(.4, .8, 6.9); boy.rotation.y = Math.PI - .2;
    pose(boy, { e: 'sad', hx: .18, lean: .1, aL: [.1, 0, .18], aR: [.1, 0, -.18], bob: Math.sin(t * 1.2) * .01 });
    sis.position.set(-3.6, 1.55, 7.2); sis.rotation.y = Math.PI - .15;
    pose(sis, { ...SIS_SLEEP, e: 'sad' });
    CAM.dolly(u, V(-9.5, 5.1, -4), V(-8.8, 4.9, -3.3), V(.2, 3.5, 6.8), V(.2, 3.6, 6.8), 46); dof(13, .003);
  }],
  // 36 walls: boy walks the porch, palm to the wall
  [154.29, 159.62, (t, u) => {
    setTOD('dawn'); gradeSet(.99, 1.1, [1.0, .97, 1.02], .46); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .5); prints.visible = true; porchLight.intensity = 20;
    braidG.scale.setScalar(.72);
    const wk = eio(clamp((t - 154.6) / 3.2));
    boy.position.set(lerp(.4, 2.6, wk), .8, lerp(6.9, 7.1, wk)); boy.rotation.y = Math.PI - .3 - wk * .5;
    pose(boy, { ...walk(t, 3.5, .3), e: 'sad', hx: .25, lean: .14, aL: [.1, 0, .3], aR: [-1.2, 0, -.5], eR: -.6 });
    sis.position.set(-3.6, 1.55, 7.2); sis.rotation.y = Math.PI - .15;
    pose(sis, { ...SIS_SLEEP, e: 'sad' });
    CAM.dolly(u, V(-9, 4.6, -3), V(-7.8, 4.5, -1), V(.2, 3.3, 7), V(.8, 3.4, 7), 47); dof(14, .003);
  }],
  // 37 learn mine: boy front dawn push
  [159.62, 164.6, (t, u) => {
    setTOD('dawn'); gradeSet(.98, 1.11, [1.0, .97, 1.02], .48); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .5); prints.visible = true; porchLight.intensity = 20;
    braidG.scale.setScalar(.72);
    boy.position.set(2.2, .8, 6.8); boy.rotation.y = Math.PI + .1;
    pose(boy, { e: 'worried', hx: .05, lean: .08, aL: [.1, 0, .18], aR: [.1, 0, -.18] });
    sis.position.set(-3.6, 1.55, 7.2); sis.rotation.y = Math.PI - .15;
    pose(sis, { ...SIS_SLEEP, e: 'sad' });
    const fp = faceOf(boy, 5.15);
    const d = lerp(12.5, 10.8, eo(u));
    look(V(fp.x - 1.8, fp.y + .4, fp.z - d).add(handheld(t, .3)), fp, lerp(44, 40, u)); dof(d, .004);
  }],
  // 38 "So if she calls your name tonight..." looks to street
  [164.6, 167.12, (t, u) => {
    setTOD('dawn'); gradeSet(.98, 1.11, [1.0, .97, 1.02], .48); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .5); prints.visible = true; porchLight.intensity = 20;
    braidG.scale.setScalar(.72);
    boy.position.set(2.2, .8, 6.8); boy.rotation.y = Math.PI + .1;
    pose(boy, { e: 'sad', hx: -.15, hy: .45, lean: .1, aL: [.1, 0, .18], aR: [.1, 0, -.18] });
    sis.position.set(-3.6, 1.55, 7.2); sis.rotation.y = Math.PI - .15;
    pose(sis, { ...SIS_SLEEP, e: 'sad' });
    CAM.dolly(u, V(-8.5, 5, -2), V(-7.8, 4.8, -1.2), V(1.4, 3.5, 6.8), V(1.6, 3.6, 6.8), 46); dof(13, .003);
  }],
  // 39 "don't answer." face fully framed
  [167.12, 169.11, (t, u) => {
    setTOD('dawn'); gradeSet(.97, 1.12, [1.0, .96, 1.03], .52); only([boy]);
    snowPts.visible = true; snowAt(t, .45); prints.visible = true; porchLight.intensity = 20;
    braidG.scale.setScalar(.72);
    boy.position.set(2.2, .8, 6.8); boy.rotation.y = Math.PI + .05;
    pose(boy, { e: 'worried', hx: -.05, lean: .06, aL: [.1, 0, .18], aR: [.1, 0, -.18] });
    const fp = faceOf(boy, 5.15);
    look(V(fp.x - 1.2, fp.y + .4, fp.z - 12).add(handheld(t, .35)), fp, 41); dof(12, .004);
  }],
  // 40 never ask you / will beg: porch wide dawn, arm over sis as she stands
  [169.11, 173.89, (t, u) => {
    setTOD('dawn'); gradeSet(.99, 1.1, [1.0, .97, 1.02], .46); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .5); prints.visible = true; porchLight.intensity = 20;
    braidG.scale.setScalar(.72);
    const rise = eio(clamp((t - 169.3) / 1.2));
    sis.position.set(-3.6 + rise * 2.6, 1.55 - rise * .75, 7.2 - rise * .9); sis.rotation.y = Math.PI - .1;
    pose(sis, { drop: -.6 * (1 - rise), lL: -1.9 * (1 - rise), kL: 2.2 * (1 - rise), lR: -1.9 * (1 - rise), kR: 2.2 * (1 - rise), e: 'sad', hx: .25, lean: .15, aL: [-.4, 0, .5], aR: [-.4, 0, -.5], eL: -.7, eR: -.7 });
    boy.position.set(1.2, .8, 6.7); boy.rotation.y = Math.PI;
    pose(boy, { e: 'sad', hx: .2, lean: .12, aL: [-.9, 0, .6], eL: -.6, aR: [.1, 0, -.3] });
    CAM.dolly(u, V(-12, 5.5, -7), V(-10.8, 5.2, -6), V(.4, 3.1, 6.8), V(.4, 3.2, 6.8), 47); dof(16, .003);
  }],
  // 41 profile into the street
  [173.89, 176.67, (t, u) => {
    setTOD('dawn'); gradeSet(.98, 1.11, [1.0, .96, 1.03], .5); only([boy, sis]);
    snowPts.visible = true; snowAt(t, .5); prints.visible = true; porchLight.intensity = 18;
    braidG.scale.setScalar(.72);
    boy.position.set(1.2, .8, 6.7); boy.rotation.y = Math.PI + .75;
    pose(boy, { e: 'sad', hx: .1, hy: .4, lean: .1, aL: [-.9, 0, .6], eL: -.6, aR: [.1, 0, -.3] });
    sis.position.set(-1.0, .8, 6.3); sis.rotation.y = Math.PI - .05;
    pose(sis, { e: 'sad', hx: .28, lean: .15, aL: [-.4, 0, .5], aR: [-.4, 0, -.5], eL: -.7, eR: -.7 });
    CAM.dolly(u, V(-9, 5, -3), V(-8.3, 4.8, -2.2), V(.8, 3.4, 6.7), V(.8, 3.5, 6.7), 46); dof(13, .003);
  }],
  // 42 LOOP: boy before the rules board at dawn (callback to S3)
  [177.21, 180.15, (t, u) => {
    setTOD('dawn'); gradeSet(.97, 1.1, [1.0, .97, 1.02], .5); only([boy]);
    snowPts.visible = true; snowAt(t, .5); prints.visible = true;
    boy.position.set(-10.5, 0, -15.3); boy.rotation.y = -1.76;
    pose(boy, { e: 'sad', hx: .25, lean: .08, aL: [.1, 0, .18], aR: [.1, 0, -.18] });
    bellPivot.rotation.z = Math.sin(t * 1.1) * .015;
    CAM.push(u, V(-4, 6, -3.5), V(-5, 5.6, -4.8), V(-14.55, 3.9, -16.1), 46);
  }],
];

// fitted title cards (chapterCard's fixed 200px font crops long titles in portrait)
function bigCard(ctx, t, t0, t1, txt, y, col, size = 120) {
  const k = t - t0;
  if (k < 0 || t > t1) return;
  const a = clamp((t1 - t) / .12) * clamp(k / .12);
  ctx.save(); ctx.globalAlpha = a;
  ctx.translate(ctx.canvas.width / 2, y); ctx.rotate(-.04);
  let fs = size;
  ctx.font = `800 ${fs}px Pop`;
  const w = ctx.measureText(txt).width;
  if (w > 930) { fs = Math.floor(fs * 930 / w); ctx.font = `800 ${fs}px Pop`; }
  ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#120a10'; ctx.lineWidth = fs * .16;
  ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0);
  ctx.restore();
}
overlay((ctx, t) => {
  bigCard(ctx, t, 7.2, 10.2, 'THE LONGEST NIGHT', 330, '#9db8e8', 118);
  bigCard(ctx, t, 15.7, 17.6, 'RULE ONE', 330, '#ffd9a0', 132);
  bigCard(ctx, t, 18.7, 20.9, 'RULE TWO', 330, '#ff9a8a', 132);
});

run(S, { tail: 1.0, trans: 'whip' });
