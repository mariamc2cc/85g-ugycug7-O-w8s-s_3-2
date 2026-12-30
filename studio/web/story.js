// Production short: "In this town, every shadow knows its owner's secret."
// 38-word script, 6 shots cut on spoken words, camera always moving.
// pose fields: aL/aR = [x,y,z] arm rotations (x<0 raises forward), eL/eR elbows, hx/hy/hz head, lean, bob.
import { TOD, V, lerp, lerpV, clamp, eio, eo, run, look, dof, gradeSet, setTOD, shadowAt, flash, handheld, C, ws, wi, WD, onReset, CAM, overlay, faceOf } from './core.js';
import { cast, avatar, CAST, pose, POSES, walk, runCycle, crowd, crowdPose } from './kits/characters.js';
import { town, party, room, classroom, forest, spookyStreet, castle, iceWorld, beach, city, clouds, house, tree, TEX } from './kits/sets.js';
import { dragon, flock, beast, stranger, ghost, slime, pet } from './kits/creatures.js';
import { mysteryCube, portalDoor, chest, textPanel, clock, car, remote, trophy, goldify, throne, countdown } from './kits/props.js';
import { burst, twinkle, confetti, poof, weather, motes, lightning, portal, orb, dust, soundWord, hudPill, chapterCard } from './kits/fx.js';

// ---------- WORLD ----------
town(0, 0); clouds();
const baker = cast('heroine'); baker.position.set(2.2, 0, 1.5); baker.rotation.y = 1.15;
const mayor = cast('mayor');   mayor.position.set(-3.2, 0, 0.5); mayor.rotation.y = -0.3;
const hero = cast('hero');
const girl = cast('puffer', { hair: 'ponytail', hairCol: 0x9a6224 }); girl.position.set(3.7, 0, 2.4); girl.rotation.y = -0.5;
const folk = crowd(26, V(0, 0, 0), 14, 26);

onReset(t => { hero.visible = true; baker.visible = true; mayor.visible = true; girl.visible = true; });

// ---------- SHOTS ----------
const S = [
  // 1. HOOK: fly-over on the rule line
  [0, C(wi('The')), (t, u) => {
    setTOD('day'); gradeSet(1.3, 1.08, [1.02, 1, .97], .24); crowdPose(folk, t, 'idle');
    CAM.fly(u, V(-120, 78, 190), V(-30, 22, 46), V(0, 0, -20), V(0, 5, -2), 44); dof(200, .0004);
  }],
  // 2. the baker's shadow kneads bread at midnight (profile, pressing dough)
  [C(wi('The')), C(wi('The', 2)), (t, u) => {
    setTOD('day'); gradeSet(1.24, 1.06, [1.03, 1, .95], .26); crowdPose(folk, t, 'idle');
    girl.visible = false; hero.visible = false;
    const k = Math.sin(t * 5.2) * 0.16;
    pose(baker, { e: 'smile', hx: 0.55, aL: [-0.82, 0, 0.18 + k], aR: [-0.82, 0, -0.18 - k], eL: -0.7, eR: -0.7, lean: 0.2, bob: -0.04 + Math.abs(Math.sin(t * 5.2)) * 0.07 });
    const bd = lerp(12.5, 11.2, u);
    look(V(2.2 + 0.91 * bd * 0.82, 3.4, 1.5 + 0.41 * bd * 0.82 + 2.2).add(handheld(t)), faceOf(baker, 3.5), 44); dof(bd * 0.82, .004);
  }],
  // 3. the mayor's shadow counts gold coins (slow orbit, hands counting)
  [C(wi('The', 2)), C(wi('Mine')), (t, u) => {
    setTOD('golden'); gradeSet(1.25, 1.06, [1.02, 1, .96], .28); crowdPose(folk, t, 'idle');
    const a = lerp(-0.9, 0.7, u), r = 10.5;
    pose(mayor, { e: 'suspicious', hx: 0.45, hz: Math.sin(t * 3.4) * 0.05, aL: [-0.6, 0, 0.15], aR: [-0.6, 0, -0.15], eL: -1.0, eR: -1.0, bob: Math.abs(Math.sin(t * 3.4)) * 0.06 });
    look(V(mayor.position.x + Math.sin(a) * r, 3.6, mayor.position.z + Math.cos(a) * r).add(handheld(t)), faceOf(mayor, 4.2), 42); dof(10.5, .004);
  }],
  // 4. hero walks, stops, waves at the girl (who moved away)
  [C(wi('Mine')), C(wi('Last')), (t, u) => {
    setTOD('golden'); gradeSet(1.26, 1.07, [1.02, 1, .96], .27); crowdPose(folk, t, 'idle');
    baker.visible = false; mayor.visible = false;
    girl.position.set(4.3, 0, 2.0); girl.rotation.y = -0.62;
    pose(girl, { e: 'smile', bob: Math.sin(t * 1.8) * 0.03 });
    const wk = Math.min(1, u / 0.55), z = lerp(-5, 1.4, eio(wk));
    hero.position.set(0.4, 0, z); hero.rotation.y = lerp(0.12, 0.78, eo(Math.max(0, (u - 0.55) / 0.45)));
    if (u < 0.55) pose(hero, { ...walk(t), e: 'worried' });
    else pose(hero, { ...POSES.wave(t), e: 'surprised', hx: -0.12 });
    look(V(2.3, 3.9, lerp(16.5, 18.5, u)).add(handheld(t)), V(2.3, 3.2, 1.8), 42); dof(16, .003);
  }],
  // 5. LAST NIGHT — she waved back (close push on the girl, waving at him)
  [C(wi('Last')), C(wi('waved')), (t, u) => {
    setTOD('day'); gradeSet(1.22, 1.05, [1.04, .99, .94], .3); crowdPose(folk, t, 'idle');
    baker.visible = false; mayor.visible = false; hero.visible = false;
    girl.position.set(4.3, 0, 2.0); girl.rotation.y = -0.42;
    pose(girl, { ...POSES.wave(t + 0.3), e: 'joy', hx: -0.08, hz: 0, hy: 0.15 });
    const d = lerp(14.5, 12, eo(u));
    look(V(4.9, 4.0, 2.0 + d).add(handheld(t)), faceOf(girl, 4.0), 40); dof(d, .005);
  }],
  // 6. punch-in: hero frozen — she's gone again
  [C(wi('waved')), 99, (t, u) => {
    setTOD('golden'); gradeSet(1.12, 1.04, [0.99, 1, 1.04], .36); crowdPose(folk, t, 'idle');
    girl.visible = false; baker.visible = false; mayor.visible = false;
    hero.position.set(0.9, 0, 1.6); hero.rotation.y = 0.55;
    pose(hero, { e: 'shock', hx: -0.14, aR: [-0.9, 0, -0.4], eR: -0.4 });
    const fx = Math.sin(hero.rotation.y), fz = Math.cos(hero.rotation.y), d = lerp(9.5, 7.2, eo(u));
    look(V(hero.position.x + fx * d, 4.6, hero.position.z + fz * d).add(handheld(t)), faceOf(hero, 4.2), 38); dof(d, .006);
  }],
];
run(S, { tail: 1.0 });
