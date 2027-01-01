// All music is played live by the browser: the old English carol "We Wish You a Merry Christmas and a Happy New Year" (traditional), arranged for this page.
// It follows the show: tiptoe while he plans, a drum roll before the launch, silence in the air, the party afterwards.
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = s => N[s[0]] + 12 * (+s[s.length - 1] + 1) + (s.includes('#') ? 1 : s.includes('b') ? -1 : 0);
const hz = m => 440 * 2 ** ((m - 69) / 12);
const line = s => s.split(/[\s|]+/).filter(Boolean).map(x => { const [p, d] = x.split(':'); return [p === '-' ? null : midi(p), +d]; });

// each part opens on the upbeat ("We"), so its last bar is one beat short
const WISH = 'G4:1|C5:1 C5:.5 D5:.5 C5:.5 B4:.5|A4:1 A4:1 A4:1|D5:1 D5:.5 E5:.5 D5:.5 C5:.5|B4:1 G4:1 G4:1|E5:1 E5:.5 F5:.5 E5:.5 D5:.5|C5:1 A4:1 G4:.5 G4:.5|A4:1 D5:1 B4:1|C5:2';
const TIDINGS = 'G4:1|C5:1 C5:1 C5:1|B4:2 B4:1|C5:1 B4:1 A4:1|G4:2 D5:1|E5:1 D5:1 C5:1|G5:1 G4:1 G4:.5 G4:.5|A4:1 D5:1 B4:1|C5:2';
const WISH_CH = 'C F D G E Am Dm-G C', TIDINGS_CH = 'C G Am G C Em Dm-G C';
// drums, one letter for each half beat of a three-beat bar: K kick, S snare, t tom, . rest
const TUNES = {
  sneak: { bpm: 150, key: -7, mel: WISH, drum: '......', string: 1, sleigh: .5 },
  warm: { bpm: 114, key: 5, mel: [WISH, TIDINGS].join('|'), ch: [WISH_CH, TIDINGS_CH].join(' '), drum: 'K.....', sleigh: .7, bass: .16, pad: 1.2 },
  party: { bpm: 164, key: 5, mel: [WISH, TIDINGS, WISH].join('|'), ch: [WISH_CH, TIDINGS_CH, WISH_CH].join(' '), drum: 'K.S.S.|K.S.S.|K.S.S.|K.S.St', sleigh: 1, bass: .26, pad: 1, full: 1, clap: 1 },
};
const CH = { C: [48, 55, 64], G: [43, 55, 62], Am: [45, 57, 64], F: [41, 57, 60], Em: [40, 55, 59], D: [38, 57, 66], Dm: [38, 57, 65], E: [40, 56, 59] };

let ac, out, wet, musicBus, voiceBus, noiseBuf, playing = null, want = null, timer, on = true;
const strings = new Map();
export const sound = {
  get on() { return on; },
  unlock() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC(); wire();
    }
    if (ac.state !== 'running' && on) ac.resume();
    if (on && want && !playing) play(want);
  },
  toggle() { on = !on; if (!on) { stop(); hush(); ac?.suspend(); } else { ac?.resume(); this.unlock(); } return on; },
  // which music the scene needs; null is silence
  tune(name) { want = name; if (!name) return stop(); if (ac && on && playing?.name !== name) play(name); },
  roll(sec = 1) { if (!live()) return; stop(); const n = Math.round(sec * 26); let t = ac.currentTime + .02; for (let i = 0; i < n; i++) { const k = i / n; slap(t + sec * (1 - (1 - k) ** 1.15), .12 + k * .5, 1 + k * .5); } const o = osc('sawtooth', 110, t, sec, env2(t, .05, sec)); o.frequency.exponentialRampToValueAtTime(440, t + sec); },
};
const live = () => ac && on && ac.state === 'running';
function wire() {
  out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.connect(ac.destination);
  const len = ac.sampleRate * 1.5 | 0, ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.4; }
  const rev = ac.createConvolver(); rev.buffer = ir; wet = ac.createGain(); wet.gain.value = .2; wet.connect(rev); rev.connect(out);
  musicBus = ac.createGain(); musicBus.gain.value = .8; musicBus.connect(out); musicBus.connect(wet);
  voiceBus = ac.createGain(); voiceBus.gain.value = 4.5; voiceBus.connect(out);
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const n = noiseBuf.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
}
document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend() : on && ac.resume(); });

function env(t, a, peak, dec, dest) { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); g.connect(dest); return g; }
function env2(t, peak, len) { const g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + len * .95); g.gain.linearRampToValueAtTime(.0001, t + len); lp.connect(g); g.connect(out); return lp; }
function osc(type, f, t, dur, dest) { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.connect(dest); o.start(t); o.stop(t + dur); return o; }
function hiss(t, f, q, v, dec, dest = musicBus, type = 'bandpass') { const s = ac.createBufferSource(); s.buffer = noiseBuf; const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(env(t, .002, v, dec, dest)); s.start(t, Math.random() * .5, dec + .1); return b; }
// a plucked string: a short burst of noise running round a loop as long as one wave
function string(m) { if (strings.has(m)) return strings.get(m); const sr = ac.sampleRate, f = hz(m), P = sr / f, L = Math.floor(P - .5), fr = P - .5 - L, n = sr * 1.3 | 0, b = ac.createBuffer(1, n, sr), d = b.getChannelData(0), ring = new Float32Array(L + 1); let last = 0;
  for (let i = 0; i <= L; i++) { const w = Math.random() * 2 - 1; last = last * .35 + w * .65; ring[i] = last; } const loss = .9965 - Math.min(.006, 60 / f * .004); let p = 0, y1 = 0, top = 0;
  for (let i = 0; i < n; i++) { const a = ring[p], q = ring[(p + 1) % (L + 1)], y = (a * fr + q * (1 - fr)); ring[p] = (y + y1) * .5 * loss; y1 = y; d[i] = y * Math.min(1, (n - i) / 2000); top = Math.max(top, Math.abs(d[i])); p = (p + 1) % (L + 1); } for (let i = 0; i < n; i++) d[i] /= top || 1; strings.set(m, b); return b; }
function pluck(m, t, v = .3) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = string(m); g.gain.value = v; s.connect(g); g.connect(musicBus); s.start(t); }
function bell(m, t, v = .16) { const f = hz(m); osc('sine', f, t, 1.5, env(t, .003, v, 1.3, musicBus)); osc('sine', f * 2, t, .7, env(t, .002, v * .3, .5, musicBus)); osc('sine', f * 5.4, t, .2, env(t, .001, v * .18, .14, musicBus)); }
function pad(tri, t, d, v) { const lp = ac.createBiquadFilter(), g = ac.createGain(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(700, t); lp.frequency.linearRampToValueAtTime(1500, t + d * .5); lp.frequency.linearRampToValueAtTime(800, t + d); lp.Q.value = .8; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.03 * v, t + .12); g.gain.setValueAtTime(.03 * v, t + d * .85); g.gain.linearRampToValueAtTime(0, t + d * 1.08); lp.connect(g); g.connect(musicBus);
  for (const m of [tri[1], tri[2], tri[1] + 12]) for (const c of [-7, 7]) osc('sawtooth', hz(m), t, d * 1.1, lp).detune.value = c; }
function low(m, t, d, v) { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(220, t + d); lp.connect(env(t, .006, v, d, musicBus)); osc('sawtooth', hz(m), t, d + .05, lp); osc('sine', hz(m), t, d + .05, lp); }
function kick(t, v) { const o = osc('sine', 150, t, .3, env(t, .002, v, .22, musicBus)); o.frequency.exponentialRampToValueAtTime(48, t + .09); hiss(t, 1800, .8, v * .15, .015); }
function snare(t, v) { hiss(t, 1900, .5, v, .2); hiss(t, 5200, .7, v * .5, .14, wet); osc('triangle', 196, t, .14, env(t, .001, v * .5, .1, musicBus)); }
function tom(t, v) { const o = osc('sine', 170, t, .3, env(t, .002, v, .24, musicBus)); o.frequency.exponentialRampToValueAtTime(90, t + .2); }
function sleigh(t, v) { hiss(t, 7800, 6, v, .08); hiss(t, 10400, 8, v * .7, .06); }
function slap(t, v = .3, k = 1) { const o = osc('triangle', 420 * k, t, .1, env(t, .001, v * .8, .07, musicBus)); o.frequency.exponentialRampToValueAtTime(300 * k, t + .07); hiss(t, 2400, .9, v * .8, .04); }
function clap(t, v = .3) { for (const d of [0, .011, .024]) hiss(t + d, 1500, 1.3, v, d ? .11 : .02); }

function events(p) { const ev = [], spb = 60 / p.bpm, bars = p.drum.split('|'), ch = p.ch?.split(' '), notes = line(p.mel), len = notes.reduce((a, n) => a + n[1], 0); let b = 0;
  const add = (at, f, tag) => ev.push([at % len, f, tag]); // the last bar runs over into the next upbeat
  for (const [m, d] of notes) { if (m) add(b, t => { const k = m + p.key; if (p.string) return pluck(k, t, .34); bell(k, t, p.full ? .2 : .15); pluck(k - 12, t, p.full ? .18 : .1); if (p.full) bell(k + 12, t, .06); }, 'tune'); b += d; }
  for (let i = 0; i < len / 3; i++) { const at = 1 + i * 3, two = ch && ch[i].split('-');
    two?.forEach((c, h) => { const tri = CH[c].map(m => m + p.key), q = at + h, d = two.length > 1 ? h + 1 : 3, r = tri[0] > 46 ? tri[0] - 12 : tri[0]; add(q, t => { pad(tri, t, d * spb, p.pad); low(r, t, spb * Math.min(d, 1.5), p.bass); }); });
    if (p.full) { const tri = CH[two[two.length - 1]].map(m => m + p.key); for (const j of [1, 2]) add(at + j, t => { pluck(tri[1], t, .1); pluck(tri[2], t, .1); }); }
    [...bars[i % bars.length]].forEach((c, j) => { const q = at + j / 2; if (c === 'K') add(q, t => kick(t, p.full ? .6 : .25)); if (c === 'S') add(q, t => { snare(t, .16); if (p.clap) clap(t, .1); }); if (c === 't') add(q, t => tom(t, .4)); });
    for (let j = 0; j < 6; j++) add(at + j / 2, t => sleigh(t, (j % 2 ? .05 : .1) * p.sleigh)); }
  return { ev: ev.sort((x, y) => x[0] - y[0]), len: len * spb, spb }; }
function play(name) { stop(); if (!ac) return; const p = events(TUNES[name]), me = playing = { name }; let i = 0, t0 = ac.currentTime + .08; const T = TUNES[name]; for (const [m] of line(T.mel)) if (m) string(m + T.key - (T.string ? 0 : 12));
  const g = musicBus.gain; g.cancelScheduledValues(ac.currentTime); g.setTargetAtTime(speaking ? .3 : .8, ac.currentTime, .02);
  const tick = () => { if (playing !== me) return; if (ac.state === 'running') while (true) { if (i >= p.ev.length) { i = 0; t0 += p.len; } const e = p.ev[i], t = t0 + e[0] * p.spb; if (t > ac.currentTime + .35) break; if (t > ac.currentTime - .05) e[1](Math.max(t, ac.currentTime)); i++; } timer = setTimeout(tick, 90); }; tick(); }
function stop() { playing = null; clearTimeout(timer); if (ac && musicBus) { const g = musicBus.gain; g.cancelScheduledValues(ac.currentTime); g.setTargetAtTime(0, ac.currentTime, .04); } }

// ---------- his voice: the little cartoon chatter, but read off the words themselves
// every syllable takes its vowel and its first sound from the letters, so it is as long as the sentence and pauses where it does
const VOWEL = { a: [730, 1150], i: [420, 2000], u: [380, 850], e: [600, 1700] }, AIR = 'سشصزخحهفثذظغج', HUM = 'منلرعوي';
const LONG = { 'ا': 'a', 'آ': 'a', 'ى': 'a', 'ة': 'a', 'و': 'u', 'ي': 'i' }, SEAT = { 'أ': 'a', 'إ': 'i', 'ؤ': 'u', 'ئ': 'i' };
let speaking = null; const read = new Map();
function syllables(s) { const k = s.trim(); if (read.has(k)) return read.get(k); const list = []; let t = 0;
  for (const part of k.split(/\s{2,}/)) { for (const w of part.split(' ')) { const c = [...w.replace(/[^\u0621-\u064A\u0686\u06AF\u067E]/g, '')], from = list.length;
      for (let i = 0; i < c.length; i++) { let on = c[i], v, long = 0; if (on === 'ء') continue;
        if (SEAT[on]) { v = SEAT[on]; on = ''; } else if (SEAT[c[i + 1]]) v = SEAT[c[++i]]; else if (LONG[on] && (i || !LONG[c[i + 1]]) && !(LONG[c[i + 1]] && on !== 'ا')) { v = LONG[on]; long = 1; on = ''; }
        else if (LONG[c[i + 1]] && (!LONG[c[i + 2]] || c[i + 1] === 'ا')) { v = LONG[c[++i]]; long = 1; } else v = i + 1 < c.length ? 'ea'[i % 2] : null;
        if (v === null) { if (list.length > from) list[list.length - 1].d += .03; continue; } // a closing consonant only lengthens
        if (!long && i + 1 < c.length && !LONG[c[i + 1]] && !SEAT[c[i + 1]] && !LONG[c[i + 2]]) i++; // it takes the next consonant along
        const d = long ? .15 : .105; list.push({ t, d, v, on: !on ? '' : AIR.includes(on) ? 'air' : HUM.includes(on) ? 'hum' : 'tap' }); t += d; }
      for (let j = from; j < list.length; j++) { list[j].t = j > from ? list[j - 1].t + list[j - 1].d : list[from].t; } if (list.length > from) t = list[list.length - 1].t + list[list.length - 1].d; t += .055; } t += .16; }
  const o = { list, len: Math.max(.1, t - .2) }; read.set(k, o); return o; }
export const voice = {
  // how long a sentence takes, in milliseconds
  ms(s) { return syllables(s).len * 1000; },
  say(s) { hush(); const { list, len } = syllables(s); if (!live() || !list.length) return len * 1000; const T = ac.currentTime + .03, bus = ac.createGain(), n = list.length; bus.connect(voiceBus);
    list.forEach((y, i) => { const t = T + y.t, d = y.d * .93, [a, b] = VOWEL[y.v], f = 215 * (1 + Math.sin(i / n * 3) * .16 + (Math.random() - .5) * .12) * (i === n - 1 ? 1.2 : 1), g = env(t, y.on === 'hum' ? .03 : .01, .5, d, bus), o = ac.createOscillator();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * .88, t + d); [[a, 7, 1], [b, 9, .6]].forEach(([q, w, v]) => { const p = ac.createBiquadFilter(), m = ac.createGain(); p.type = 'bandpass'; p.Q.value = w; p.frequency.setValueAtTime(q * (y.on === 'hum' ? .55 : .85) * 1.12, t); p.frequency.linearRampToValueAtTime(q * 1.12, t + .04); m.gain.value = v; o.connect(p); p.connect(m); m.connect(g); }); o.start(t); o.stop(t + d + .05);
      if (y.on === 'air') hiss(t - .012, 4200, 1.2, .1, .045, bus); if (y.on === 'tap') hiss(t - .006, 1700, 1.4, .22, .014, bus); });
    const me = speaking = { bus, t: T, list, end: T + len }, m = musicBus.gain; if (playing) { m.cancelScheduledValues(T); m.setTargetAtTime(.3, T, .05); m.setTargetAtTime(.8, T + len, .25); } setTimeout(() => { if (speaking === me) speaking = null; }, len * 1000 + 60); return len * 1000; },
  // how open the mouth is right now, 0 to 1; null when he is silent
  get level() { if (!speaking) return null; const t = ac.currentTime - speaking.t; for (const y of speaking.list) if (t >= y.t && t < y.t + y.d) return Math.sin(Math.min(1, (t - y.t) / y.d) * Math.PI) ** .6 * (y.v === 'a' ? 1 : y.v === 'e' ? .75 : .5); return 0; },
};
function hush() { const s = speaking; speaking = null; if (s) s.bus.disconnect(); }

// ---- short effects
const fx = {
  tick(t) { osc('sine', 1500, t, .06, env(t, .001, .06, .05, out)); },
  whoosh(t) { const b = hiss(t, 500, 1.2, .35, .5, out); b.frequency.setValueAtTime(300, t); b.frequency.exponentialRampToValueAtTime(2600, t + .3); },
  smack(t) { hiss(t, 1800, .6, .9, .12, out); const o = osc('sine', 150, t, .3, env(t, .001, .8, .22, out)); o.frequency.exponentialRampToValueAtTime(50, t + .2); [3100, 4300, 5700].forEach((f, i) => osc('sine', f, t + .02 * i, .3, env(t + .02 * i, .001, .06, .22, wet))); },
  chime(t) { [74, 78, 81, 86].forEach((m, i) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = string(m); g.gain.value = .25; s.connect(g); g.connect(out); s.start(t + i * .07); }); },
  clink(t) { [2900, 4550, 7100].forEach((f, i) => osc('sine', f, t, .7, env(t, .001, .09 / (i + 1), .5, out))); },
  plop(t) { const o = osc('sine', 300, t, .2, env(t, .004, .35, .13, out)); o.frequency.exponentialRampToValueAtTime(950, t + .1); },
  match(t) { hiss(t, 3500, .7, .4, .25, out); },
  launch(t) { const o = osc('sine', 400, t, 1, env(t, .05, .16, .85, out)); o.frequency.exponentialRampToValueAtTime(2400, t + .85); hiss(t, 1600, .8, .3, .9, out); },
  boom(t) { hiss(t, 260, .5, 1, .9, out, 'lowpass'); hiss(t + .15, 4200, .8, .2, 1.1, wet); },
  thump(t) { const o = osc('sine', 130, t, .3, env(t, .003, .7, .2, out)); o.frequency.exponentialRampToValueAtTime(55, t + .15); hiss(t, 700, .7, .2, .2, out, 'lowpass'); },
  boing(t) { const o = osc('triangle', 170, t, .34, env(t, .004, .34, .28, out)); o.frequency.exponentialRampToValueAtTime(520, t + .1); o.frequency.exponentialRampToValueAtTime(260, t + .28); },
};
export function sfx(name) { if (live()) fx[name]?.(ac.currentTime + .005); }
