// Heliverse — Air Force Base (v3): replaces the castle on the plateau.
// The old medieval castle is gone. Its flat plateau (y ~104) is now a
// proper airbase: runway, taxiway, apron, 4 hangars, control tower, HQ,
// 4 fighter jets, radar, 4 SAM launchers and 2 AA guns. Built from cheap
// shared materials / primitives (no textures, no new GLB) like the field
// base, so it costs far less than the castle it replaces.
// SAMs / AA guns are registered in `defences`; threats.js turns them into
// live engines (SAMs fire back from phase 1, AA from phase 2). Radar, jets
// and the HQ are silent, lockable, destructible targets. Static buildings
// are plain colliders ('house'/'prop') so cannon and rockets can hit them.
import * as THREE from 'three';
import { terrain, L } from './terrain.js';
import { world } from './world.js';

const H = (x, z) => terrain.height(x, z);
const AX = L.CASTLE.x, AZ = L.CASTLE.z; // airbase centre: the old castle plateau, -450, 0

function mat(color, rough = 0.85, metal = 0.15) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
}
const M = {
  concrete: mat(0x8f8d82, 0.95, 0),
  asphalt: mat(0x33363a, 0.95, 0),
  white: mat(0xd8d4c4, 0.8, 0),
  olive: mat(0x4a5240, 0.9, 0.05),
  oliveDark: mat(0x333a2c, 0.9, 0.05),
  sandbag: mat(0x8a7a58, 1, 0),
  dark: mat(0x2e3230, 0.7, 0.4),
  steel: mat(0x5a6066, 0.5, 0.7),
  glass: mat(0x2a4a5e, 0.15, 0.9),
  red: mat(0x8f2a22, 0.8, 0.1),
  orange: mat(0xc96a1e, 0.8, 0.1),
  fuel: mat(0x7a6a4a, 0.6, 0.4),
  jet: mat(0x6a7076, 0.45, 0.75),
};

function box(group, m, w, h, d, x, y, z, ry = 0, shadow = false) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z); mesh.rotation.y = ry;
  mesh.castShadow = shadow; mesh.receiveShadow = true;
  group.add(mesh); return mesh;
}
function cyl(group, m, rt, rb, h, x, y, z, seg = 12, shadow = false) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
  mesh.position.set(x, y, z); mesh.castShadow = shadow; mesh.receiveShadow = true;
  group.add(mesh); return mesh;
}

export const airbase = {
  defences: [], // { kind: 'sam' | 'aa' | 'radar' | 'jet' | 'hq', x, y, z, obj, name, base: 'airbase' }
  group: null, dish: null,

  build(scene) {
    const g = this.group = new THREE.Group(); g.name = 'airbase'; scene.add(g);
    this.defences = [];
    const gy = H(AX, AZ);

    // ---- runway (260 m, east-west) + centreline + thresholds ----
    box(g, M.asphalt, 260, 0.5, 28, AX, gy + 0.1, AZ);
    for (let x = AX - 110; x <= AX + 110; x += 20)
      box(g, M.white, 6, 0.06, 1.2, x, gy + 0.4, AZ);
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++)
      box(g, M.white, 2, 0.06, 8, AX + sx * 122, gy + 0.4, AZ - 9 + i * 6);
    // ---- taxiway + apron ----
    box(g, M.asphalt, 200, 0.4, 10, AX, gy + 0.08, AZ + 48);
    box(g, M.concrete, 220, 0.4, 60, AX, gy + 0.08, AZ + 88);
    box(g, M.white, 1.2, 0.06, 50, AX - 100, gy + 0.35, AZ + 88);
    box(g, M.white, 1.2, 0.06, 50, AX + 100, gy + 0.35, AZ + 88);

    // ---- perimeter: Hesco barriers, east gate gap ----
    const bx0 = AX - 150, bx1 = AX + 150, bz0 = AZ - 110, bz1 = AZ + 150;
    const barrier = (x, z, ry) => {
      box(g, M.sandbag, 5.5, 2.4, 1.9, x, H(x, z) + 1.2, z, ry);
      world.addBox(x, z, 2.75, 0.95, ry, H(x, z), H(x, z) + 2.6, 'prop');
    };
    for (let x = bx0; x <= bx1; x += 6) { barrier(x, bz0, 0); barrier(x, bz1, 0); }
    for (let z = bz0 + 6; z <= bz1 - 6; z += 6) {
      barrier(bx0, z, Math.PI / 2);
      if (Math.abs(z - AZ) > 14) barrier(bx1, z, Math.PI / 2);
    }

    // ---- 4 hangars along the south side of the apron ----
    for (const hx of [-530, -470, -410, -350]) this._hangar(g, hx, AZ + 128);
    // ---- control tower (east, north side) ----
    {
      const x = AX + 130, z = AZ - 60, y = H(x, z);
      cyl(g, M.concrete, 3, 3.8, 22, x, y + 11, z, 12, true);
      cyl(g, M.glass, 5, 4, 4, x, y + 24, z, 12);
      cyl(g, M.dark, 5.4, 5.4, 0.5, x, y + 26.2, z, 12);
      cyl(g, M.steel, 0.15, 0.15, 5, x, y + 28.5, z, 6);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3020, fog: false }));
      beacon.position.set(x, y + 31, z); g.add(beacon);
      world.addCyl(x, z, 4, y, y + 26, 'prop');
    }
    // ---- HQ / command building (phase 3 target) ----
    {
      const x = AX + 70, z = AZ - 60, y = H(x, z);
      const grp = new THREE.Group(); grp.position.set(x, y, z); g.add(grp);
      box(grp, M.olive, 26, 8, 14, 0, 4, 0, 0, true);
      box(grp, M.dark, 26.6, 0.5, 14.6, 0, 8.25, 0);
      box(grp, M.white, 13, 1.2, 0.2, 0, 4.4, 7.05);
      box(grp, M.glass, 8, 2.4, 0.2, -6, 5, 7.05);
      box(grp, M.glass, 8, 2.4, 0.2, 6, 5, 7.05);
      // v10: flag removed — sandbags only
      for (let i = 0; i < 6; i++) box(grp, M.sandbag, 3, 1.1, 1.4, -12 + i * 4.8, 0.55, 8.2);
      world.addBox(x, z, 13, 7, 0, y, y + 9, 'house');
      this.defences.push({ kind: 'hq', x, y, z, obj: grp, name: 'Airbase HQ', base: 'airbase' });
    }
    // ---- 4 fighter jets parked in a row on the apron (v6: bigger, brighter) ----
    this._jet(g, AX - 90, AZ + 88, 0.12);
    this._jet(g, AX - 30, AZ + 88, -0.1);
    this._jet(g, AX + 30, AZ + 88, 0.1);
    this._jet(g, AX + 90, AZ + 88, -0.12);
    // ---- radar tower (rotating dish) ----
    {
      const x = AX + 120, z = AZ + 80, y = H(x, z);
      cyl(g, M.steel, 1.1, 1.6, 16, x, y + 8, z, 10);
      box(g, M.dark, 4, 3, 4, x, y + 14.5, z);
      const dish = box(g, M.white, 6, 0.3, 4, x, y + 17, z, 0.6); dish.rotation.x = -0.5;
      this.dish = dish; dish.userData.cx = x; dish.userData.cz = z;
      world.addCyl(x, z, 2.2, y, y + 17, 'prop');
      this.defences.push({ kind: 'radar', x, y, z, obj: dish, name: 'Radar', base: 'airbase' });
    }
    // ---- fuel farm (west) ----
    for (let i = 0; i < 3; i++) {
      const x = AX - 110, z = AZ + 55 + i * 14, y = H(x, z);
      cyl(g, M.fuel, 3.4, 3.4, 6.5, x, y + 3.25, z, 16, true);
      world.addCyl(x, z, 3.6, y, y + 7, 'prop');
    }
    // ---- blast walls + ammo crates ----
    for (const [x, z] of [[-500, 60], [-440, 60], [-380, 60]])
      for (let i = 0; i < 4; i++) box(g, M.sandbag, 3, 1.4, 1.6, x - 6 + i * 4, H(x, z) + 0.7, z);
    for (let i = 0; i < 8; i++) {
      const x = AX - 120 + (i % 4) * 80, z = AZ + 118 + Math.floor(i / 4) * 10, y = H(x, z);
      box(g, M.oliveDark, 2.4, 1.4, 2.4, x, y + 0.7, z, i * 0.7);
    }
    // v10: windsock (flag) removed from the runway threshold
    // ---- 4x SAM launchers (corners) + 2x AA guns ----
    for (const [dx, dz] of [[-130, -70], [130, -70], [-130, 110], [130, 110]])
      this._sam(g, AX + dx, AZ + dz);
    for (const [dx, dz] of [[0, -95], [140, 60]]) // south AA sits east of the apron, clear of the hangars
      this._aa(g, AX + dx, AZ + dz);
  },

  update(dt) {
    if (this.dish) this.dish.rotation.y += dt * 0.5;
  },

  _hangar(g, x, z) {
    const y = H(x, z);
    box(g, M.concrete, 26, 9, 18, x, y + 4.5, z, 0, true);
    box(g, M.dark, 27, 0.6, 19, x, y + 9.3, z);
    box(g, M.steel, 22, 7, 0.4, x, y + 3.8, z - 9.1); // big door, north face
    box(g, M.white, 6, 1, 0.2, x, y + 7.5, z - 9.15);
    world.addBox(x, z, 13, 9, 0, y, y + 10, 'house');
  },

  _jet(g, x, z, ry = 0) {
    const y = H(x, z);
    const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry; grp.scale.setScalar(1.3); // nose points +x (toward the field), 30% bigger so they read from the air
    const fus = cyl(grp, M.jet, 1.05, 1.15, 11, 0, 1.3, 0, 12);
    fus.rotation.z = Math.PI / 2;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(1.05, 3, 12), M.jet);
    nose.position.set(7, 1.3, 0); nose.rotation.z = -Math.PI / 2; grp.add(nose);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.2, 12), M.red);
    tip.position.set(8.9, 1.3, 0); tip.rotation.z = -Math.PI / 2; grp.add(tip); // red nose tip — visible from the air
    box(grp, M.white, 0.5, 0.2, 2.4, -2.5, 2.35, 0); // white band on the spine
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 8), M.glass);
    canopy.scale.set(1.8, 0.8, 0.9); canopy.position.set(2.6, 2.1, 0); grp.add(canopy);
    box(grp, M.jet, 3.2, 0.18, 7.6, -0.5, 1.25, 0); // main wing
    box(grp, M.jet, 2.2, 0.15, 4.4, -4.6, 1.5, 0); // tailplane
    box(grp, M.jet, 0.18, 2.2, 2.4, -4.8, 2.4, 0); // tail fin
    box(grp, M.dark, 1.6, 0.9, 0.5, -5.6, 1.3, 0); // exhaust
    for (const [wx, wz] of [[3.5, -0.9], [3.5, 0.9], [-3.5, -0.9], [-3.5, 0.9]]) {
      const w = cyl(grp, M.dark, 0.4, 0.4, 0.3, wx, 0.4, wz, 8); w.rotation.x = Math.PI / 2;
    }
    g.add(grp);
    world.addCyl(x, z, 4.5, y, y + 3.5, 'prop');
    this.defences.push({ kind: 'jet', x, y, z, obj: grp, name: 'Fighter Jet', base: 'airbase' });
  },

  _sam(g, x, z) {
    const y = H(x, z);
    const grp = new THREE.Group(); grp.position.set(x, y, z);
    grp.rotation.y = Math.atan2(x - AX, z - AZ);
    box(grp, M.oliveDark, 5.4, 1.1, 2.4, 0, 1.0, 0);
    box(grp, M.olive, 1.8, 1.7, 2.2, 0, 1.5, 3.2);
    for (const [wx, wz] of [[-1.25, -1.8], [1.25, -1.8], [-1.25, 0], [1.25, 0], [-1.25, 1.8], [1.25, 1.8]]) {
      const w = cyl(grp, M.dark, 0.55, 0.55, 0.4, wx, 0.55, wz, 10);
      w.rotation.z = Math.PI / 2;
    }
    const frame = new THREE.Group(); frame.position.set(0, 2.1, -0.4); frame.rotation.x = -0.55; grp.add(frame);
    box(frame, M.steel, 4.6, 0.5, 2.4, 0, 0, 0);
    for (const [tx, tz] of [[-0.65, -0.6], [0.65, -0.6], [-0.65, 0.6], [0.65, 0.6]]) {
      const tube = cyl(frame, M.dark, 0.3, 0.3, 4.4, tx, 0.4, tz, 10);
      tube.rotation.x = Math.PI / 2;
      const tip = cyl(frame, M.red, 0.31, 0.31, 0.25, tx, 0.4, tz + 2.2, 10);
      tip.rotation.x = Math.PI / 2;
    }
    g.add(grp);
    world.addCyl(x, z, 3.4, y, y + 5, 'prop');
    this.defences.push({ kind: 'sam', x, y, z, obj: grp, name: 'SAM Launcher', base: 'airbase' });
  },

  _aa(g, x, z) {
    const y = H(x, z);
    const grp = new THREE.Group(); grp.position.set(x, y, z);
    grp.rotation.y = Math.atan2(x - AX, z - AZ);
    cyl(grp, M.oliveDark, 2.2, 2.6, 0.8, 0, 0.4, 0, 12);
    cyl(grp, M.olive, 1.1, 1.4, 1.2, 0, 1.4, 0, 10);
    for (const s of [-0.5, 0.5]) {
      const b = cyl(grp, M.dark, 0.12, 0.14, 4.2, s, 3.4, -0.6, 8);
      b.rotation.x = -0.7;
    }
    box(grp, M.sandbag, 6.5, 1.2, 6.5, 0, 0.6, 0);
    g.add(grp);
    world.addCyl(x, z, 3.2, y, y + 4.5, 'prop');
    this.defences.push({ kind: 'aa', x, y, z, obj: grp, name: 'AA Gun', base: 'airbase' });
  },
};
