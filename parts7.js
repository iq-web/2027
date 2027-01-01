// Small building tools for the 3D figure.
const THREE = globalThis.THREE3; // put there by index.html, from whichever library host answers
import { grain } from './real7.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), V2 = (x, y) => new THREE.Vector2(x, y);
const cache = new Map();
export const mat = (color, rough = .5, metal = 0, extra) => {
  const key = extra ? null : color + rough + metal; if (key && cache.has(key)) return cache.get(key);
  const m = grain(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra }), metal > .5 ? 'metal' : rough > .68 ? 'matte' : 'plastic'); if (key) cache.set(key, m); return m;
};
export const locks = (list, m) => { const P = [], N = [], I = [], U = [], c = new THREE.Vector3(), q = new THREE.Vector3(); for (const [pts, r, end = .12] of list) { const curve = new THREE.CatmullRomCurve3(pts), S = r < .03 ? 14 : 20, K = r < .03 ? 5 : 9, g = new THREE.TubeGeometry(curve, S, r, K), p = g.attributes.position, base = P.length / 3; for (let i = 0; i <= S; i++) { const t = i / S; curve.getPointAt(t, c); const e = clamp((t - .6) / .4), k = (.45 + .75 * Math.sin(Math.min(1, t * 1.35) * Math.PI * .62)) * (1 - e * e * (3 - 2 * e) * (1 - end)); for (let j = 0; j <= K; j++) { const n = i * (K + 1) + j; q.fromBufferAttribute(p, n).sub(c).multiplyScalar(k).add(c); p.setXYZ(n, q.x, q.y, q.z); U.push(j / K, t); } } g.computeVertexNormals(); P.push(...p.array); N.push(...g.attributes.normal.array); for (const i of g.index.array) I.push(i + base); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return mesh(g, m); };
export const mesh = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; return o; };
export const lathe = (pts, m, seg = 56, a = 0, l = Math.PI * 2) => mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => V2(...p))).getPoints(44), seg, a, l), m);
