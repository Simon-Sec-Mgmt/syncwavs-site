{
const cv = document.getElementById('nbg'), bx = cv.getContext('2d');
const CO = 44, RO = 18;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const SYN = []; for (let n = 0; n < 140; n++) { const i = Math.floor(rnd() * CO), j = Math.floor(rnd() * RO); SYN.push([i, j, Math.min(CO - 1, Math.max(0, i + Math.floor(rnd() * 9 - 4))), Math.min(RO - 1, Math.max(0, j + Math.floor(rnd() * 7 - 3))), rnd(), .4 + rnd() * .9]); }
function spec(i, j, t) {
  const f = i / (CO - 1), beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 1.15)), 8);
  const low = Math.exp(-Math.pow((f - .18) / .16, 2)) * (.55 + .45 * beat), mid = Math.exp(-Math.pow((f - .55) / .22, 2)) * (.35 + .25 * Math.sin(t * 3.1 + i * .4));
  const hi = .18 * (.5 + .5 * Math.sin(t * 7 + i * 1.7 + j * .9)), wave = .5 + .5 * Math.sin(j * .55 - t * 2.4 + i * .12);
  return (low + mid + hi) * (.35 + .65 * wave) * Math.exp(-j * .045);
}
function proj(i, j, h) { const X = (i / (CO - 1) - .5) * 3400, Z = 340 + j * 120, Y = -h * 330, f = 560 / Z; return [800 + X * f, 560 + (300 + Y) * f, f]; }
const MOB = matchMedia('(max-width: 860px), (pointer: coarse)');
let Wc = 0, Hc = 0, D = 1;
// Mobile : résolution 1x (≈ 2 à 4 fois moins de pixels) et on ignore les petits changements de hauteur
// causés par la barre d'adresse au défilement (sinon le canvas est réalloué en continu).
function size(force) {
  const w = innerWidth, h = innerHeight;
  if (force !== true && MOB.matches && w === Wc && Math.abs(h - Hc) < 160) return;
  D = MOB.matches ? 1 : Math.min(1.5, devicePixelRatio || 1); Wc = w; Hc = h; cv.width = Wc * D; cv.height = Hc * D;
}
size(true); let rsz; addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(size, 120); });
function draw(t) {
  bx.setTransform(D, 0, 0, D, 0, 0); bx.globalCompositeOperation = 'source-over'; bx.fillStyle = '#000'; bx.fillRect(0, 0, Wc, Hc);
  const s = Math.max(Wc / 1600, Hc / 900); bx.setTransform(D * s, 0, 0, D * s, D * (Wc - 1600 * s) / 2, D * (Hc - 900 * s) / 2);
  bx.globalCompositeOperation = 'lighter'; bx.lineWidth = 1.1;
  const P = []; for (let j = 0; j < RO; j++) for (let i = 0; i < CO; i++) { const h = spec(i, j, t); P[j * CO + i] = [...proj(i, j, h), h]; }
  for (let j = RO - 1; j >= 0; j--) for (let i = 0; i < CO; i++) {
    const a = P[j * CO + i], dep = 1 - j / RO;
    if (i < CO - 1) { const b = P[j * CO + i + 1]; bx.strokeStyle = `rgba(150,80,255,${(.08 + .45 * dep * (a[3] + b[3])).toFixed(3)})`; bx.beginPath(); bx.moveTo(a[0], a[1]); bx.lineTo(b[0], b[1]); bx.stroke(); }
    if (j < RO - 1) { const b = P[(j + 1) * CO + i]; bx.strokeStyle = `rgba(120,60,230,${(.05 + .25 * dep * a[3]).toFixed(3)})`; bx.beginPath(); bx.moveTo(a[0], a[1]); bx.lineTo(b[0], b[1]); bx.stroke(); }
  }
  SYN.forEach(([i, j, i2, j2, ph, sp]) => {
    const a = P[j * CO + i], b = P[j2 * CO + i2], mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 60 * a[2];
    bx.strokeStyle = 'rgba(190,120,255,.10)'; bx.beginPath(); bx.moveTo(a[0], a[1]); bx.quadraticCurveTo(mx, my, b[0], b[1]); bx.stroke();
    const u = (t * sp + ph) % 1, x = (1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * mx + u * u * b[0], y = (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * my + u * u * b[1];
    bx.fillStyle = 'rgba(225,190,255,.75)'; bx.beginPath(); bx.arc(x, y, 1.6 + 2 * a[2], 0, 7); bx.fill();
  });
  for (const [x, y, f, h] of P) {
    const r = (1 + 3.2 * h) * f * 1.3;
    bx.fillStyle = `rgba(123,47,247,${(.10 + .25 * h).toFixed(3)})`; bx.beginPath(); bx.arc(x, y, r * 4, 0, 7); bx.fill();
    bx.fillStyle = `rgba(${Math.round(170 + 80 * h)},${Math.round(120 + 110 * h)},255,${(.35 + .6 * h).toFixed(3)})`; bx.beginPath(); bx.arc(x, y, r, 0, 7); bx.fill();
  }
  bx.globalCompositeOperation = 'source-over'; bx.setTransform(D, 0, 0, D, 0, 0);
  const vg = bx.createLinearGradient(0, 0, 0, Hc); vg.addColorStop(0, 'rgba(0,0,0,.8)'); vg.addColorStop(.45, 'rgba(0,0,0,.1)'); vg.addColorStop(1, 'rgba(0,0,0,.3)');
  bx.fillStyle = vg; bx.fillRect(0, 0, Wc, Hc);
}
if (matchMedia('(prefers-reduced-motion: reduce)').matches) draw(1.3);
else {
  // Fond animé : 60 i/s, ou 30 i/s sur mobile et machines modestes (le mouvement est lent, l'écart est imperceptible).
  // Pause quand l'onglet est caché.
  const modest = MOB.matches || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  const step = modest ? 1000 / 30 : 0, t0 = performance.now(); let last = -Infinity;
  const go = n => {
    requestAnimationFrame(go);
    if (document.hidden || n - last < step) return;
    last = n; draw((n - t0) / 1000);
  };
  requestAnimationFrame(go);
}
}
