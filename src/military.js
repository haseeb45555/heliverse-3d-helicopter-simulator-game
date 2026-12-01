// Heliverse — military base (v2): replaces the forest clearing in the field
// with an attackable base. Built from cheap shared materials / primitives
// (no textures, no new GLB) so it costs far less than the forest it replaces.
// SAM launchers and tanks are registered in `defences`; threats.js turns
// them into live engines (SAMs fire back like bombards, tanks are lockable
// targets). Static buildings are plain colliders ('house'/'prop') so cannon
// and rockets can hit them and set them alight, like village houses.
import * as THREE from 'three';
import { terrain, L } from './terrain.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { world } from './world.js';

const H = (x, z) => terrain.height(x, z);
const CX = L.FIELD.x, CZ = L.FIELD.z; // base centre: the flat field, 170, 0

function mat(color, rough = 0.85, metal = 0.15) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
}
const M = {
  olive: mat(0x4a5240, 0.9, 0.05),
  oliveDark: mat(0x333a2c, 0.9, 0.05),
  tan: mat(0x9a8a68, 0.95, 0),
  sandbag: mat(0x8a7a58, 1, 0),
  dark: mat(0x2e3230, 0.7, 0.4),
  steel: mat(0x5a6066, 0.5, 0.7),
  asphalt: mat(0x3c3f3c, 0.95, 0),
  white: mat(0xd8d4c4, 0.8, 0),
  red: mat(0x8f2a22, 0.8, 0.1),
  fuel: mat(0x7a6a4a, 0.6, 0.4),
};

function box(group, m, w, h, d, x, y, z, ry = 0, shadow = false) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z); mesh.rotation.y = ry;
  mesh.castShadow = shadow; mesh.receiveShadow = true;
  group.add(mesh); return mesh;
}
// camouflage paint for the tanks: olive base with dark-green / brown blotches
function camoTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#4a5240'; c.fillRect(0, 0, 256, 256);
  let sd = 1234567; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (const col of ['#333a2c', '#5c5a38', '#6b5a3a', '#2e3328']) {
    c.fillStyle = col; c.globalAlpha = 0.85;
    for (let i = 0; i < 16; i++) { const x = rnd() * 256, y = rnd() * 256, r = 14 + rnd() * 34; c.beginPath(); c.ellipse(x, y, r, r * (0.5 + rnd() * 0.6), rnd() * Math.PI, 0, Math.PI * 2); c.fill(); }
  }
  c.globalAlpha = 0.25; c.fillStyle = '#1c1f18';
  for (let i = 0; i < 900; i++) c.fillRect(rnd() * 256, rnd() * 256, 2, 2);
  c.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 8; return tex;
}
// transform a geometry in place (rotate, then move) for merging
function xg(geo, x, y, z, rx = 0, ry = 0, rz = 0) { if (rx) geo.rotateX(rx); if (ry) geo.rotateY(ry); if (rz) geo.rotateZ(rz); geo.translate(x, y, z); return geo; }

function cyl(group, m, rt, rb, h, x, y, z, seg = 12, shadow = false) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
  mesh.position.set(x, y, z); mesh.castShadow = shadow; mesh.receiveShadow = true;
  group.add(mesh); return mesh;
}

export const military = {
  defences: [], // { kind: 'sam' | 'tank', x, y, z, obj, name }
  group: null,

  build(scene) {
    const g = this.group = new THREE.Group(); g.name = 'military-base'; scene.add(g);
    this.defences = [];
    M.camo = new THREE.MeshStandardMaterial({ map: camoTexture(), roughness: 0.75, metalness: 0.25 });

    // ---- tarmac apron ----
    const gy = H(CX, CZ);
    box(g, M.asphalt, 170, 0.5, 120, CX, gy + 0.1, CZ);
    // painted H + runway lines (thin white boxes, cheap)
    box(g, M.white, 1.2, 0.06, 14, CX - 60, gy + 0.4, CZ);
    box(g, M.white, 1.2, 0.06, 14, CX + 60, gy + 0.4, CZ);

    // ---- perimeter: Hesco barriers, with a gap on the east side ----
    const bx0 = CX - 130, bx1 = CX + 130, bz0 = CZ - 95, bz1 = CZ + 95;
    const barrier = (x, z, ry) => {
      box(g, M.sandbag, 5.5, 2.4, 1.9, x, H(x, z) + 1.2, z, ry);
      world.addBox(x, z, 2.75, 0.95, ry, H(x, z), H(x, z) + 2.6, 'prop');
    };
    for (let x = bx0; x <= bx1; x += 6) { barrier(x, bz0, 0); barrier(x, bz1, 0); }
    for (let z = bz0 + 6; z <= bz1 - 6; z += 6) {
      barrier(bx0, z, Math.PI / 2);
      if (Math.abs(z - CZ) > 14) barrier(bx1, z, Math.PI / 2); // east gate gap
    }

    // ---- HQ + hangar (big, shadow-casting, destructible by proximity like houses) ----
    this._building(g, CX - 78, CZ - 68, 26, 7, 12, 0, 'HQ');
    this._building(g, CX + 78, CZ - 68, 32, 9, 20, 0, 'HANGAR');
    // ---- fuel farm ----
    for (let i = 0; i < 3; i++) {
      const x = CX - 92 + i * 16, z = CZ + 70, y = H(x, z);
      cyl(g, M.fuel, 3.6, 3.6, 7, x, y + 3.5, z, 16, true);
      world.addCyl(x, z, 3.8, y, y + 7.5, 'prop');
    }
    // ---- radar tower ----
    {
      const x = CX + 92, z = CZ + 70, y = H(x, z);
      cyl(g, M.steel, 1.1, 1.6, 18, x, y + 9, z, 10);
      const dish = box(g, M.white, 6, 0.3, 4, x, y + 19, z, 0.6); dish.rotation.x = -0.5;
      box(g, M.dark, 4, 3, 4, x, y + 16.5, z);
      world.addCyl(x, z, 2.2, y, y + 19, 'prop');
    }
    // ---- watchtowers on the four corners ----
    for (const [x, z] of [[bx0 + 6, bz0 + 6], [bx1 - 6, bz0 + 6], [bx0 + 6, bz1 - 6], [bx1 - 6, bz1 - 6]]) {
      const y = H(x, z);
      for (const [dx, dz] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]])
        box(g, M.oliveDark, 0.35, 7, 0.35, x + dx, y + 3.5, z + dz);
      box(g, M.olive, 4.4, 3, 4.4, x, y + 8.5, z);
      box(g, M.dark, 5, 0.4, 5, x, y + 10.2, z);
      world.addCyl(x, z, 2.4, y, y + 10.5, 'prop');
    }
    // ---- ammo crates / sandbag nests ----
    for (let i = 0; i < 10; i++) {
      const x = CX - 100 + (i % 5) * 50, z = CZ + 38 + Math.floor(i / 5) * 12, y = H(x, z);
      box(g, M.oliveDark, 2.4, 1.4, 2.4, x, y + 0.7, z, i * 0.7);
    }

    // ---- 4x SAM missile launchers (corners of the apron) ----
    for (const [dx, dz] of [[-95, -58], [95, -58], [-95, 58], [95, 58]])
      this._sam(g, CX + dx, CZ + dz);
    // ---- 6x tanks (two rows across the apron) ----
    for (const [dx, dz] of [[-58, -18], [0, -18], [58, -18], [-58, 28], [0, 28], [58, 28]])
      this._tank(g, CX + dx, CZ + dz);
  },

  _building(g, x, z, w, h, d, ry, label) {
    const y = H(x, z);
    box(g, M.olive, w, h, d, x, y + h / 2, z, ry, true);
    box(g, M.dark, w + 0.6, 0.5, d + 0.6, x, y + h + 0.25, z, ry);
    box(g, M.white, w * 0.5, 1.2, 0.2, x, y + h * 0.55, z + d / 2 + 0.05, ry);
    world.addBox(x, z, w / 2, d / 2, ry, y, y + h + 1, 'house');
    return { x, y, z };
  },

  _sam(g, x, z) {
    const y = H(x, z);
    const grp = new THREE.Group(); grp.position.set(x, y, z);
    // face outward from the base centre
    grp.rotation.y = Math.atan2(x - CX, z - CZ);
    // truck chassis + cab
    box(grp, M.oliveDark, 5.4, 1.1, 2.4, 0, 1.0, 0);
    box(grp, M.olive, 1.8, 1.7, 2.2, 0, 1.5, 3.2);
    for (const [wx, wz] of [[-1.25, -1.8], [1.25, -1.8], [-1.25, 0], [1.25, 0], [-1.25, 1.8], [1.25, 1.8]]) {
      const w = cyl(grp, M.dark, 0.55, 0.55, 0.4, wx, 0.55, wz, 10);
      w.rotation.z = Math.PI / 2;
    }
    // launcher frame, elevated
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
    this.defences.push({ kind: 'sam', x, y, z, obj: grp, name: 'SAM Launcher' });
  },

  _tank(g, x, z) {
    const y = H(x, z);
    const grp = new THREE.Group(); grp.position.set(x, y, z);
    grp.rotation.y = Math.atan2(CX - x, CZ - z) + Math.PI; // barrels face outward
    // forward is -x: sloped glacis, long barrel, rear bustle, antenna
    const camo = [], dark = [], steel = [];
    const B = (w, h, d, px, py, pz, rx = 0, ry = 0, rz = 0) => xg(new THREE.BoxGeometry(w, h, d), px, py, pz, rx, ry, rz);
    const C = (rt, rb, h, px, py, pz, seg = 12, rx = 0, ry = 0, rz = 0) => xg(new THREE.CylinderGeometry(rt, rb, h, seg), px, py, pz, rx, ry, rz);
    // tracks + road wheels
    dark.push(B(6.6, 0.9, 1.1, 0, 0.55, -1.15), B(6.6, 0.9, 1.1, 0, 0.55, 1.15));
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) dark.push(C(0.42, 0.42, 0.24, -2.4 + i * 1.2, 0.5, s * 1.72, 10, Math.PI / 2));
    // hull: main + sloped glacis + rear deck + side skirts
    camo.push(B(6.2, 1.3, 2.6, 0, 1.55, 0), B(1.7, 1.0, 2.4, -3.6, 1.35, 0, 0, 0, 0.45), B(1.4, 0.7, 2.4, 3.2, 1.9, 0), B(6.4, 0.55, 0.14, 0, 1.35, -1.38), B(6.4, 0.55, 0.14, 0, 1.35, 1.38));
    // turret: angular block + sloped front + roof + rear bustle
    camo.push(B(2.6, 0.8, 2.0, 0.4, 2.6, 0), B(1.1, 0.6, 1.8, -1.05, 2.5, 0, 0, 0, 0.35), B(1.7, 0.35, 1.5, 0.6, 3.15, 0), B(1.3, 0.6, 1.6, 1.95, 2.7, 0));
    // gun: long barrel + muzzle brake + mantlet
    dark.push(C(0.13, 0.16, 4.6, -2.6, 2.65, 0, 8, 0, 0, Math.PI / 2), C(0.21, 0.21, 0.55, -4.7, 2.65, 0, 8, 0, 0, Math.PI / 2));
    camo.push(B(0.7, 0.7, 1.1, -0.9, 2.65, 0));
    // hatch + antenna
    steel.push(C(0.45, 0.45, 0.16, 0.9, 3.4, 0.5, 12), C(0.03, 0.03, 2.4, 1.7, 4.3, -0.8, 6));
    for (const [list, mat] of [[camo, M.camo], [dark, M.dark], [steel, M.steel]]) {
      const mesh = new THREE.Mesh(mergeGeometries(list), mat);
      mesh.castShadow = true; mesh.receiveShadow = true; grp.add(mesh);
    }
    g.add(grp);
    world.addCyl(x, z, 3.6, y, y + 3.4, 'prop');
    this.defences.push({ kind: 'tank', x, y, z, obj: grp, name: 'Tank' });
  }
};
