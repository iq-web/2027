// Mustafa on the river bank: enters, talks, holds the card and throws it into the sky.
const THREE = globalThis.THREE3; // put there by index.html, from whichever library host answers
import { makeHero } from './hero7.js';
import { mat, mesh } from './parts7.js';
import { paint } from './real7.js';
import { sound, sfx, voice } from './music7.js';
export { sound, sfx, voice };

const out3 = t => 1 - (1 - t) ** 3;
export function makeStage(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.06; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setClearColor(0, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 40); cam.position.set(0, 2.15, 9.6); cam.lookAt(0, 1.7, 0);
  const er = new THREE.Scene(), panel = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); er.add(m); };
  er.background = new THREE.Color('#7d4a4a'); panel('#fff4e4', 9, 7, 5, -6, 7, 6); panel('#ffe2c0', 5, 4, 8, 9, 2, 3); panel('#ffb48a', 4, 9, 3, 0, 3, -9); panel('#ffffff', 3, 9, 9, 0, 11, 0); panel('#a8505a', 1.3, 18, 18, 0, -9, 0); panel('#ffffff', 6, 6, 1.4, 2, 2.4, 9);
  scene.environment = new THREE.PMREMGenerator(R).fromScene(er, .03).texture; scene.environmentIntensity = .72;
  const sun = new THREE.DirectionalLight('#fff0dc', 2.4); sun.position.set(-3, 6, 7); sun.castShadow = true; sun.shadow.mapSize.setScalar(1024); Object.assign(sun.shadow.camera, { left: -2.4, right: 2.4, top: 3.6, bottom: -1, near: 1, far: 20 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .025; sun.shadow.radius = 5;
  const rims = [-1, 1].map(s => { const l = new THREE.DirectionalLight('#ffc27a', 1.4); l.position.set(s * 5, 3.5, -4); scene.add(l); return l; });
  scene.add(sun, sun.target, new THREE.HemisphereLight('#fff6ec', '#7a3b45', .5));
  // soft shadow on the stone
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(2.3, .62), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: paint(128, 64, (x, w, h) => { x.scale(1, .5); const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(20,0,5,.75)'); g.addColorStop(1, 'rgba(20,0,5,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }) })); blob.position.set(0, .0, -.1); scene.add(blob);

  const me = makeHero(); scene.add(me.g);
  // the party hat of the night
  const hat = new THREE.Group(), stripes = paint(512, 256, (x, w, h) => { x.fillStyle = '#c91f3d'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff3e2'; for (let i = -4; i < 12; i++) { x.beginPath(); x.moveTo(i * 64, h); x.lineTo(i * 64 + 30, h); x.lineTo(i * 64 + 158, 0); x.lineTo(i * 64 + 128, 0); x.fill(); } });
  hat.add(mesh(new THREE.ConeGeometry(.31, .66, 48, 1, true), new THREE.MeshPhysicalMaterial({ map: stripes, roughness: .42, clearcoat: .6, side: THREE.DoubleSide }), 0, .33, 0), mesh(new THREE.TorusGeometry(.31, .035, 14, 48), mat('#e8b04a', .24, 1), 0, .01, 0, Math.PI / 2), mesh(new THREE.IcosahedronGeometry(.095, 1), mat('#e8b04a', .3, 1), 0, .69, 0));
  hat.position.set(.13, 1.2, .02); hat.rotation.z = -.2; me.head.add(hat);
  // the card he carries: thick paper, a flap, a wax seal
  const card = new THREE.Group(), front = paint(512, 340, (x, w, h) => { x.fillStyle = '#fff3e0'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(150,90,60,.35)'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, h); x.lineTo(w * .42, h * .5); x.moveTo(w, h); x.lineTo(w * .58, h * .5); x.stroke(); const g = x.createLinearGradient(0, 0, 0, h * .62); g.addColorStop(0, '#fff9ee'); g.addColorStop(1, '#ffe6c4'); x.shadowColor = 'rgba(110,40,30,.45)'; x.shadowBlur = 16; x.shadowOffsetY = 5; x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(w / 2, h * .62); x.lineTo(w, 0); x.fill(); });
  const paper = new THREE.MeshStandardMaterial({ color: '#ffeed6', roughness: .8 }); card.add(mesh(new THREE.BoxGeometry(1.12, .74, .05), [paper, paper, paper, paper, new THREE.MeshStandardMaterial({ map: front, roughness: .75 }), paper]), mesh(new THREE.CylinderGeometry(.125, .135, .05, 40), new THREE.MeshPhysicalMaterial({ color: '#c4142f', roughness: .3, clearcoat: 1 }), 0, -.07, .04, Math.PI / 2), mesh(new THREE.TorusGeometry(.075, .012, 10, 30), new THREE.MeshPhysicalMaterial({ color: '#e0405a', roughness: .3, clearcoat: 1 }), 0, -.07, .068)); card.visible = false; scene.add(card);

  // his firework
  const rk = new THREE.Group(), red = new THREE.MeshPhysicalMaterial({ color: '#c91f3d', roughness: .35, clearcoat: .8 }), flame = new THREE.Group(), fire = (c, r, h) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 24), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .92, toneMapped: false })); m.rotation.x = Math.PI; m.position.y = -h / 2; return m; };
  flame.add(fire('#ff8a2a', .17, .7), fire('#fff0b0', .1, .42)); flame.children[1].position.z = .06; flame.position.y = -.42; flame.visible = false;
  rk.add(mesh(new THREE.CylinderGeometry(.2, .2, .76, 40), new THREE.MeshPhysicalMaterial({ map: stripes, roughness: .4, clearcoat: .7 })), mesh(new THREE.ConeGeometry(.24, .38, 40), mat('#e8b04a', .25, 1), 0, .57, 0), mesh(new THREE.TorusGeometry(.2, .03, 12, 40), mat('#e8b04a', .25, 1), 0, -.37, 0, Math.PI / 2), ...[0, 1, 2, 3].map(i => { const q = new THREE.Group(); q.add(mesh(new THREE.BoxGeometry(.2, .3, .035), red, .27, -.27, 0, 0, 0, .22)); q.rotation.y = i * Math.PI / 2 + .4; return q; }), mesh(new THREE.CylinderGeometry(.025, .025, .9, 12), mat('#c98d50', .8), 0, -.75, 0), flame);
  rk.visible = false; scene.add(rk); let grip = false, lift = 0, onTrail = null; const unit = () => H / 4.15, top = () => innerHeight / unit() + 1.5, P = (d, fn) => new Promise(r => tween(d, fn, r)), setLift = v => { lift = v; };
  let base = 'idle', until = 0, now = 0, W = 1, H = 1, held = false, tw = [], boomC = new THREE.Color('#ffc27a'), boomV = 0, side = 0; const a = new THREE.Vector3(), b = new THREE.Vector3(), warm = new THREE.Color('#ffc27a');
  const tween = (d, fn, end) => tw.push({ t: 0, d, fn, end });
  const S = {
    size(w, h, dpr) { W = w; H = h; R.setPixelRatio(dpr); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); },
    lite() { R.shadowMap.enabled = false; sun.castShadow = false; },
    base(p) { base = p; until = 0; me.set(p); }, pose(p, s = 1.2) { me.set(p); until = now + s; }, talk(s) { me.talk(s); }, look(x, y) { me.look(x, y); clearTimeout(S.lt); S.lt = setTimeout(() => me.look(0, 0), 1500); }, dance(s) { me.dance(s); },
    lean: 0, held: () => held,
    reset() { tw = []; lift = 0; onTrail = null; grip = false; rk.visible = flame.visible = false; me.walk(0); me.g.position.set(0, 0, 0); me.g.rotation.set(0, 0, 0); me.root.rotation.z = 0; hat.visible = true; hat.position.set(.13, 1.2, .02); hat.rotation.set(0, 0, -.2); if (!held) S.base('idle'); },
    enter() { return new Promise(done => { const from = 2.05 * W / H + 1.2; me.g.position.x = from; me.g.rotation.y = -1.15; me.walk(1);
      tween(1.35, k => { me.g.position.x = from * (1 - out3(k) * .5 - k * .5); }, () => { me.walk(0); tween(.35, k => { me.g.rotation.y = -1.15 * (1 - k); }); tween(.5, k => { me.g.position.y = Math.sin(k * Math.PI) * .6; }, () => { me.squash(-4.5); S.pose('wave', 1.6); setTimeout(done, 1500); }); }); }); },
    hop() { tween(.46, k => { me.g.position.y = Math.sin(k * Math.PI) * .55; }, () => me.squash(-4)); },
    hold(on) { held = on; card.visible = on; card.scale.setScalar(1); card.rotation.set(0, 0, 0); S.base(on ? 'hold' : 'idle'); },
    async bonk(hit) { held = false; base = 'idle'; const p = card.position.clone(); me.squash(-5); S.pose('up', 1.15); me.look(0, 1);
      await P(.5, k => { const e = Math.sin(k * Math.PI / 2); card.position.set(p.x, p.y + e * 2.3, p.z - k * .3); card.rotation.set(k * 6.3, 0, k * .6); });
      await P(.36, k => { card.position.set(0, p.y + 2.3 + (2.75 - p.y - 2.3) * k * k, p.z - .3 + (.45 - p.z + .3) * k); card.rotation.z = .6 + k * 2.6; }); hit(); me.look(0, 0); me.squash(-9); S.pose('ouch', 1.5);
      await P(.6, k => { card.position.set(k * 1.7, 2.75 + Math.sin(k * Math.PI) * .7 - k * k * 3, .45 + k * .5); card.rotation.z = 3.2 + k * 7; }); card.visible = false; },
    async rocket() { rk.visible = true; grip = false; const x0 = 2.1 * W / H + .8; S.look(1, 0); rk.rotation.set(0, 0, 0);
      await P(.75, k => { const e = out3(k); rk.position.set(x0 + (1.02 - x0) * e, 1.18 + Math.abs(Math.sin(k * 9)) * .22 * (1 - k), .3); rk.rotation.z = (e - 1) * .8; }); S.base('cheer'); me.squash(3); grip = true; },
    async fuse() { S.look(1, .8); S.base('cheer'); flame.visible = true; await P(.95, k => { me.g.position.x = Math.sin(k * 90) * .035 * (1 + k); flame.scale.setScalar(.25 + k * .8); }); me.g.position.x = 0; },
    async launch(trail) { onTrail = trail; me.squash(-6); me.walk(1); const T = top(); await P(1.25, k => { setLift(T * k ** 2.6); me.root.rotation.z = Math.sin(k * 14) * .16; }); me.walk(0); me.root.rotation.z = 0; onTrail = null; rk.visible = flame.visible = false; grip = false; hat.visible = false; },
    async fall() { S.base('cheer'); me.walk(1); const T = top(); await P(.8, k => { setLift(T * (1 - k * k)); me.g.rotation.z = (1 - k) * 8; }); setLift(0); me.g.rotation.z = 0; me.walk(0); me.squash(-15); S.base('idle'); S.pose('ouch', 1.1); },
    async hatBack() { hat.visible = true; await P(.42, k => { hat.position.y = 1.2 + 2 * (1 - k * k); hat.rotation.set(0, 0, -.2 + (1 - k) * 7); }); me.squash(-4); },
    async flip() { me.squash(-6); await P(.7, k => { me.g.position.y = Math.sin(k * Math.PI) * .75; me.g.rotation.y = k * Math.PI * 4; }); me.g.position.y = 0; me.g.rotation.y = 0; me.squash(-8); },
    flash(c, x) { boomC.setStyle('rgb(' + c + ')'); boomV = 1; side = x < .5 ? 0 : 1; },
    tick(t, dt) { now = t; if (until && t > until) { until = 0; me.set(base); }
      for (const q of [...tw]) { q.t += dt; const k = Math.min(1, q.t / q.d); q.fn(k); if (k === 1) { tw.splice(tw.indexOf(q), 1); q.end?.(); } }
      me.level = voice.level; me.tick(t, dt); boomV *= Math.exp(-dt * 2.6); rims.forEach((l, i) => { l.color.copy(warm).lerp(boomC, Math.min(1, boomV * 1.5)); l.intensity = 1.4 + boomV * (i === side ? 7 : 3); });
      blob.position.x = me.g.position.x; blob.material.opacity = 1 - me.g.position.y * .9;
      if (grip) { me.g.updateMatrixWorld(); me.hand(1, a); rk.position.lerp(a.setY(a.y + .62).setZ(a.z + .1), Math.min(1, dt * 16)); rk.rotation.z = -.1 + me.root.rotation.z; }
      if (flame.visible) flame.children.forEach((q, i) => { q.scale.y = .8 + Math.sin(t * 60 + i * 2) * .25; });
      if (onTrail) onTrail(innerWidth / 2 + rk.position.x * unit(), innerHeight - 128 - (rk.position.y + lift + .1) * unit());
      canvas.style.transform = `translate3d(${(-S.lean * 5).toFixed(1)}px,${(-lift * unit()).toFixed(1)}px,0)`; blob.visible = lift < .05;
      if (held) { me.g.updateMatrixWorld(); me.hand(1, a); me.hand(-1, b); card.position.copy(a).add(b).multiplyScalar(.5); card.position.z += .12; card.position.y += .12; card.rotation.set(-.12, Math.sin(t * 1.3) * .08, Math.sin(t * 2.1) * .03); }
      R.render(scene, cam); },
    snap(w, h, pose) { const o = document.createElement('canvas'); o.width = w; o.height = h; const keep = [W, H, R.getPixelRatio()], x = me.g.position.x; me.g.position.set(0, 0, 0); me.g.rotation.y = 0; me.set(pose); me.look(0, 0); for (let i = 0; i < 90; i++) me.tick(1 + i / 60, 1 / 60); const c = card.visible; card.visible = false; blob.position.x = 0; S.size(w, h, 1); R.render(scene, cam); o.getContext('2d').drawImage(canvas, 0, 0, w, h); card.visible = c; me.g.position.x = x; me.set(base); S.size(...keep); return o; },
  };
  me.g.position.x = 99; return S;
}
