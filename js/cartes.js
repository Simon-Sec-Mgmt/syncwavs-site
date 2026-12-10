{
const W = 400, H = 630;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

/* ---------- données des kits (ordre d'affichage) ---------- */
const KITS = [
  { id: 'FACE TATTS', no: '006', stats: {'808':60,'BASSES':30,'CLAPS':40,'HIHATS':70,'KICKS':50,'RIMS':40,'SNARES':70} },
  { id: 'SPACE', no: '003', stats: {'808':15,'HHTS':26,'SNRS':30,'KCKS':12} },
  { id: 'BLACKLIGHTS', no: '004', stats: {'SNRS':72,'KCKS':35,'BASSES':31,'HHTS':27} },
  { id: 'BURN', no: '007', stats: {'808':37,'BASSES':23,'CLAPS':23,'HIHATS':23,'KICKS':23,'OPEN HATS':23,'RIMS':23,'SNARES':23} },
  { id: 'NOTEBOOKS', no: '001', stats: {'BASSES':115,'HHTS':74,'SNRS':129,'KCKS':35} },
  { id: 'INFINITY', no: '005', stats: {'BASSES':24,'HHTS':56,'KCKS':37,'PRCS':120,'SFX':33,'SNRS':54} },
  // Loop kit : catégories classées de la plus grosse à la plus petite ; démos = vrais extraits du kit (pas de Spotify)
  { id: 'ULTRA', no: '008', loop: true, stats: {'GUITARES':21,'DRUM LOOPS':21,'MELODIES':16,'BASSES':8},
    demos: [['GUITARES','/sons/demos/ultra-guitar.mp3'],['DRUM LOOPS','/sons/demos/ultra-drmbnc.mp3'],['MELODIES','/sons/demos/ultra-melodies.mp3'],['BASSES','/sons/demos/ultra-bass.mp3']] },
  { id: 'BEASTMODE', no: '009', stats: {'BASSES':31,'KCKS':23,'SNRS':73,'HHTS':55} },
  { id: 'KIT GRATUIT', no: '000', stats: {}, total: 50 }
];
KITS.forEach(k => { if (k.total === undefined) k.total = Object.values(k.stats).reduce((a, b) => a + b, 0); });
const COL = {'KIT GRATUIT':'#7a8699','NOTEBOOKS':'#d7263d','SPACE':'#3a5bff','BLACKLIGHTS':'#7b2ff7','INFINITY':'#00a99d','FACE TATTS':'#2bd9ff','BURN':'#ff6a00','ULTRA':'#1fe35f','BEASTMODE':'#ffd400'};
/* Liens de paiement Stripe (Payment Links « https://buy.stripe.com/... »).
   Colle l'URL de chaque kit ici ; laissé vide = bouton « achat sur demande » (courriel à support@syncwavs.com). */
const STRIPE = {
  'FACE TATTS':  'https://buy.stripe.com/aFafZiddufW04lWgQEbsc04',
  'SPACE':       'https://buy.stripe.com/cNiaEY0qI25adWw43Sbsc01',
  'BLACKLIGHTS': 'https://buy.stripe.com/7sYbJ2c9q6lq8CcgQEbsc07',
  'BURN':        'https://buy.stripe.com/aFacN62yQ39ef0A2ZObsc05',
  'NOTEBOOKS':   'https://buy.stripe.com/00w4gA7Ta9xC6u40RGbsc02',
  'INFINITY':    'https://buy.stripe.com/fZu28s0qI6lq19K43Sbsc03',
  'ULTRA':       'https://buy.stripe.com/bJe4gA4GY6lq9GgcAobsc00',
  'BEASTMODE':   'https://buy.stripe.com/3cIbJ27Ta7pu9Gg6c0bsc08'
};
const SPOTIFY = {'FACE TATTS':'28Idlvayll9iU5OgeQl2nS','SPACE':'4GE4YbQyofrYADkZwgJuFu','NOTEBOOKS':'03sL68YSV4bvmIYzedruuI','INFINITY':'6ZNmeaOD06EHgmvFx2OfhR','BLACKLIGHTS':'1Tc1grKvtll4rCXhpvFsWW','KIT GRATUIT':'1WZLGzDFKF9aseOSQF4iMh','BURN':'67HNKLCyhTemUnD6XZA6VZ','BEASTMODE':'4wTfnaC2xrJhm1FhplqBpf'};
const FREE_DESC = '50 sons pigés dans les 7 drum kits : 808, kicks, snares, hi-hats, claps et plus. Un avant-goût de tout l’univers XEKYEL, offert. Inclus : le template FL Studio « SYNCWAVS STARTUP », 63 pistes de mixer nommées et prêtes à produire.';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// Lien de téléchargement du kit gratuit (Google Drive)
const FREE_URL = 'https://drive.google.com/file/d/14xgaBebAAIfLmsXMi-Wj2f_VlOLQMkEw/view?usp=sharing';
function prix(k) { const n = +k.total; if (k.id === 'KIT GRATUIT') return 'GRATUIT'; return n < 150 ? '15 $' : n <= 250 ? '25 $' : '35 $'; }

/* ---------- fond abstrait des cartes ---------- */
function abs(id, k, bg) {
  const i = KITS.indexOf(k);
  const d = `<defs><filter id="${id}gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${i + 3}"/><feColorMatrix type="saturate" values="0"/></filter><filter id="${id}bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="34"/></filter><filter id="${id}bs" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.2"/></filter><pattern id="${id}q" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="2"/></pattern><linearGradient id="${id}rb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".35" stop-color="${bg}"/><stop offset=".6" stop-color="#7ad7ff"/><stop offset=".8" stop-color="#ffd59a"/><stop offset="1" stop-color="#ff8a3d"/></linearGradient><linearGradient id="${id}ed" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff5a3d"/><stop offset=".3" stop-color="#ffe45a"/><stop offset=".55" stop-color="#5affb4"/><stop offset=".8" stop-color="#4aa8ff"/><stop offset="1" stop-color="#b45aff"/></linearGradient><linearGradient id="${id}sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></linearGradient></defs>`;
  let a;
  if (i % 2 === 0) {
    a = `<rect width="${W}" height="${H}" fill="#04040a"/>
    <ellipse cx="300" cy="200" rx="260" ry="150" fill="${bg}" filter="url(#${id}bl)" transform="rotate(-22 300 200)"/>
    <ellipse cx="340" cy="150" rx="110" ry="40" fill="#e3eeff" opacity=".7" filter="url(#${id}bl)" transform="rotate(-22 340 150)"/>
    <ellipse cx="150" cy="470" rx="220" ry="90" fill="${bg}" opacity=".75" filter="url(#${id}bl)" transform="rotate(24 150 470)"/>
    <g filter="url(#${id}bs)" fill="none">${range(16, j => `<path d="M-30 ${60 + j * 36} C110 ${10 + j * 36} 250 ${130 + j * 36} 430 ${30 + j * 34}" stroke="${j % 3 ? bg : '#e3eeff'}" stroke-width="${6 + (j % 4) * 3}" opacity="${(0.12 + (j % 5) * 0.07).toFixed(2)}"/>`)}</g>
    <rect width="${W}" height="${H}" fill="url(#${id}q)" opacity=".6"/>`;
  } else {
    a = `<rect width="${W}" height="${H}" fill="#030305"/>
    ${range(5, j => { const x = -20 + j * 86, y = 210 - j * 34; return `<path d="M${x} ${y} C${x + 50} ${y - 16} ${x + 96} ${y + 6} ${x + 92} ${y + 90} C${x + 88} ${y + 220} ${x + 120} ${y + 330} ${x + 110} ${H} L${x - 6} ${H} C${x + 4} ${y + 330} ${x - 30} ${y + 160} ${x} ${y} Z" fill="url(#${id}rb)" opacity=".92"/><path d="M${x} ${y} C${x + 50} ${y - 16} ${x + 96} ${y + 6} ${x + 92} ${y + 90} C${x + 88} ${y + 220} ${x + 120} ${y + 330} ${x + 110} ${H}" fill="none" stroke="url(#${id}ed)" stroke-width="3" filter="url(#${id}bs)" opacity=".9"/>`; })}`;
  }
  return d + a + `<rect y="380" width="${W}" height="250" fill="url(#${id}sh)"/><rect width="${W}" height="${H}" filter="url(#${id}gr)" opacity=".22" class="grain"/>`;
}

/* ---------- recto / verso d'un pass ---------- */
const fitFs = (t, fs, max) => Math.min(fs, Math.floor(max / (String(t).length * .82)));
function face(k, side, pre) {
  const id = pre + KITS.indexOf(k) + side, bg = COL[k.id] || '#fff', ink = '#ffffff', guest = k.id === 'KIT GRATUIT';
  const U = 'font-family="Unbounded" font-weight="900"', B = 'font-family="Bungee"', M = 'font-family="Space Mono" font-weight="700"';
  const slot = `<rect x="160" y="22" width="80" height="16" rx="8" fill="#04141a"/>`;
  const foot = `<rect y="588" width="${W}" height="42" fill="${ink}"/><text x="200" y="614" text-anchor="middle" ${M} font-size="12" letter-spacing="1.5" fill="${bg}">${guest ? 'GUEST' : 'VIP'} · NON REMBOURSABLE · XEKYEL</text>`;
  let body;
  if (side === 'f') {
    const l1 = k.title1 || k.id, l2 = k.title2, fs = fitFs(l2 ? (l1.length > l2.length ? l1 : l2) : l1, 60, 344);
    body = `${abs(id, k, bg)}${slot}
    <rect y="56" width="${W}" height="92" fill="${ink}"/>
    <text x="200" y="120" text-anchor="middle" ${B} font-size="${guest ? 54 : 44}" letter-spacing="2" fill="${bg}">${guest ? 'GUEST' : 'ALL ACCESS'}</text>
    <text x="200" y="${l2 ? 262 : 292}" text-anchor="middle" ${U} font-size="${fs}" fill="${ink}">${esc(l1)}</text>
    ${l2 ? `<text x="200" y="${262 + fs * 1.1}" text-anchor="middle" ${U} font-size="${fs}" fill="${ink}">${esc(l2)}</text>` : ''}
    <text x="200" y="382" text-anchor="middle" ${B} font-size="22" letter-spacing="6" fill="${ink}">XEKYEL</text>
    <text x="200" y="408" text-anchor="middle" ${M} font-size="14" letter-spacing="2" fill="${ink}">SYNCWAVS TOUR 2026</text>
    <text x="30" y="508" ${U} font-size="${guest ? 34 : 46}" fill="${ink}">${prix(k)}</text>
    <text x="30" y="542" ${M} font-size="16" fill="${ink}">${k.total} ${k.loop ? 'LOOPS' : 'SONS'} · WAV</text>${guest ? `<text x="30" y="566" ${M} font-size="14" fill="${ink}">+ TEMPLATE FL STUDIO</text>` : ''}
    <g transform="translate(322 500)"><circle r="48" fill="url(#${id}ed)"/><circle r="48" fill="none" stroke="#fff" stroke-opacity=".7"/><text y="-6" text-anchor="middle" ${M} font-size="12" fill="#111">PASS</text><text y="16" text-anchor="middle" ${B} font-size="18" fill="#111">N°${k.no}</text></g>
    ${foot}`;
  } else {
    const rows = Object.entries(k.stats), step = rows.length > 6 ? 36 : 42;
    body = `${abs(id, k, bg)}${slot}
    <rect y="56" width="${W}" height="72" fill="${ink}"/><text x="200" y="106" text-anchor="middle" ${B} font-size="38" letter-spacing="3" fill="${bg}">SETLIST</text>
    <text x="30" y="176" ${U} font-size="${fitFs(k.id, 28, 340)}" fill="${ink}">${esc(k.id)}</text>
    ${rows.map(([t, n], i) => `<text x="30" y="${224 + i * step}" ${M} font-size="18" fill="${ink}">${String(i + 1).padStart(2, '0')}  ${t}</text><text x="370" y="${224 + i * step}" text-anchor="end" ${M} font-size="18" fill="${ink}">${n}</text><line x1="30" x2="370" y1="${236 + i * step}" y2="${236 + i * step}" stroke="${ink}" stroke-opacity=".25"/>`).join('')}
    ${rows.length ? '' : `<text x="30" y="230" ${M} font-size="17" fill="${ink}">50 sons pigés dans</text><text x="30" y="256" ${M} font-size="17" fill="${ink}">les 7 drum kits.</text><text x="30" y="310" ${B} font-size="20" fill="${ink}">+ BONUS</text><text x="30" y="342" ${M} font-size="17" fill="${ink}">Template FL Studio</text><text x="30" y="368" ${M} font-size="17" fill="${ink}">« SYNCWAVS STARTUP » :</text><text x="30" y="394" ${M} font-size="17" fill="${ink}">63 pistes de mixer nommées.</text>`}
    <text x="30" y="562" ${M} font-size="16" fill="${ink}">TOTAL</text><text x="370" y="564" text-anchor="end" ${U} font-size="24" fill="${ink}">${k.total} ${k.loop ? 'LOOPS' : 'SONS'}</text>
    ${foot}`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><clipPath id="${id}c"><rect width="${W}" height="${H}" rx="10"/></clipPath></defs><g clip-path="url(#${id}c)">${body}</g></svg><div class="spec"></div>`;
}

/* ---------- carrousel ---------- */
const front = document.getElementById('front'), back = document.getElementById('back'), deck = document.getElementById('deck');
const card = document.getElementById('card'), stage = document.getElementById('stage'), slices = document.getElementById('slices');
let cur = 0, minis = [], specs = [];
deck.addEventListener('pointerdown', e => { if (e.target.closest('.mini')) e.stopPropagation(); });
deck.addEventListener('click', e => { const b = e.target.closest('.mini'); if (!b) return; cur = +b.dataset.i; render(); });
document.querySelectorAll('.nav').forEach(b => { b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', () => { cur = (cur + (b.classList.contains('next') ? 1 : KITS.length - 1)) % KITS.length; render(); }); });
addEventListener('keydown', e => { if (e.key === 'ArrowRight') { cur = (cur + 1) % KITS.length; render(); } if (e.key === 'ArrowLeft') { cur = (cur + KITS.length - 1) % KITS.length; render(); } });

function render() {
  const k = KITS[cur];
  front.innerHTML = face(k, 'f', 'q'); back.innerHTML = face(k, 'b', 'q');
  if (!minis.length) { deck.innerHTML = KITS.map((kk, j) => `<button type="button" class="mini" data-i="${j}" aria-label="Voir le kit ${esc(kk.id)}">${face(kk, 'f', 'm')}</button>`).join(''); minis = [...deck.querySelectorAll('.mini')]; }
  const edge = COL[k.id] || '#ffffff';
  slices.textContent = '';
  for (let i = 0; i < 9; i++) {
    const d = document.createElement('div');
    d.className = 'slice';
    d.style.transform = `translateZ(${(2.5 - i * .6).toFixed(2)}px)`;
    d.style.background = edge;
    d.style.filter = `brightness(${(.55 + i * .03).toFixed(2)})`;
    slices.appendChild(d);
  }
  specs = [...card.querySelectorAll('.spec')];
  document.getElementById('mn').textContent = k.id;
  document.getElementById('md').textContent = k.id === 'KIT GRATUIT' ? FREE_DESC : k.loop ? prix(k) + ' · ' + k.total + ' loops WAV · écoute les démos sous la carte' : prix(k);
  document.getElementById('mr').innerHTML = Object.entries(k.stats).map(([t, n]) => `<div><span>${t}</span><b>${n}</b></div>`).join('');
  card.setAttribute('aria-label', 'Carte VIP du kit ' + k.id + ', ' + k.total + (k.loop ? ' loops' : ' sons'));
  const buy = document.getElementById('buy'), url = STRIPE[k.id] || '';
  buy.hidden = false;
  buy.style.setProperty('--kc', COL[k.id] || '#fff');
  if (k.id === 'KIT GRATUIT') {
    buy.href = FREE_URL; buy.target = '_blank'; buy.removeAttribute('aria-disabled');
    buy.style.setProperty('--kc', '#e6f3fb');   // bouton clair : bien visible
    buy.textContent = 'GRATUIT';
  }
  else {
    if (/^https:\/\/buy\.stripe\.com\//.test(url)) {
      buy.href = url; buy.target = '_blank'; buy.removeAttribute('aria-disabled');
      buy.textContent = 'Acheter ' + k.id + ' · ' + prix(k);
    } else {
      // Pas encore de lien de paiement : commande par courriel
      buy.href = 'mailto:support@syncwavs.com?subject=' + encodeURIComponent((k.loop ? 'Achat loop kit : ' : 'Achat drum kit : ') + k.id)
        + '&body=' + encodeURIComponent('Bonjour,\n\nJe souhaite acheter le ' + (k.loop ? 'loop kit ' : 'drum kit ') + k.id + ' (' + k.total + (k.loop ? ' loops, ' : ' sons, ') + prix(k) + ').\n\nMerci !');
      buy.removeAttribute('target'); buy.removeAttribute('aria-disabled');
      buy.textContent = 'ACHAT SUR DEMANDE · ' + prix(k);
    }
  }
  const sp = document.getElementById('sp');
  if (k.loop) { sp.hidden = true; setDemos(k); }
  else { sp.hidden = false; sp.href = 'https://open.spotify.com/track/' + SPOTIFY[k.id]; setPlayer(SPOTIFY[k.id], k.id); }
}

/* ---------- démos du loop kit (vrais extraits, lecteur maison) ---------- */
const demoAu = new Audio(); demoAu.preload = 'none';
let demoKit = null, demoI = -1;
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>';
const PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>';
function stopDemo() { demoAu.pause(); demoI = -1; demoKit = null; }
function setDemos(k) {
  if (demoKit === k) return;
  clearTimeout(playerTimer); playerId = null; stopDemo(); demoKit = k;
  const box = document.getElementById('spp');
  box.classList.add('lp-on'); box.style.setProperty('--kc', COL[k.id] || '#fff');
  box.innerHTML = `<div class="lp" role="group" aria-label="Démos du ${esc(k.id)}"><div class="lp-h"><b>DÉMOS</b><span>extraits réels du kit</span></div><div class="lp-l">${k.demos.map(([t], i) => `<button type="button" class="lp-t" data-i="${i}" aria-pressed="false" aria-label="Écouter la démo ${esc(t)}">${PLAY_I}<span>${esc(t)}</span></button>`).join('')}</div><div class="lp-bar"><i id="lpf"></i></div></div>`;
  box.querySelectorAll('.lp-t').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.i;
    if (i === demoI && !demoAu.paused) { demoAu.pause(); return; }
    if (i !== demoI) { demoI = i; demoAu.src = k.demos[i][1]; }
    demoAu.play().catch(() => {}); lpUi();
  }));
  lpUi();
}
function lpUi() {
  document.querySelectorAll('#spp .lp-t').forEach(b => {
    const on = +b.dataset.i === demoI && !demoAu.paused;
    b.classList.toggle('on', +b.dataset.i === demoI); b.setAttribute('aria-pressed', on);
    b.firstElementChild.outerHTML = on ? PAUSE_I : PLAY_I;
  });
}
['play', 'pause', 'ended'].forEach(ev => demoAu.addEventListener(ev, lpUi));
demoAu.addEventListener('timeupdate', () => { const f = document.getElementById('lpf'); if (f) f.style.width = (demoAu.duration ? demoAu.currentTime / demoAu.duration * 100 : 0) + '%'; });

/* ---------- lecteur Spotify intégré ---------- */
let playerId = null, playerTimer = 0;
function setPlayer(tid, name) {
  stopDemo();
  if (!tid || tid === playerId) return;
  playerId = tid;
  document.getElementById('spp').classList.remove('lp-on');
  clearTimeout(playerTimer);
  // petit délai : évite de charger un lecteur à chaque clic quand on fait défiler vite
  playerTimer = setTimeout(() => {
    const box = document.getElementById('spp'); if (!box) return;
    const f = document.createElement('iframe');
    f.src = 'https://open.spotify.com/embed/track/' + tid + '?utm_source=generator&theme=0';
    f.title = 'Lecteur Spotify : ' + name;
    f.width = '100%'; f.height = '80';
    f.loading = 'lazy';
    f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    f.className = 'sp-frame';
    box.replaceChildren(f); // nouvel iframe = pas d'entrée ajoutée à l'historique
  }, 250);
}
document.fonts && document.fonts.ready.then(() => { minis = []; render(); });

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let ry = -22, rx = 6, vy = reduce ? 0 : .18, drag = null, target = null, moved = 0, tx = 0, ty = 0;
stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; moved = 0; stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', e => {
  const r = stage.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5;
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved += Math.abs(dx) + Math.abs(dy);
  ry += dx * .45; rx = Math.max(-30, Math.min(30, rx - dy * .3)); vy = dx * .2; drag = { x: e.clientX, y: e.clientY };
});
stage.addEventListener('pointerup', () => { if (drag && moved < 6) target = Math.round(ry / 180) * 180 + 180; drag = null; });
stage.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
// Dimensions mises en cache (lues au redimensionnement seulement) : lire clientWidth/offsetWidth
// après avoir écrit des transforms forçait un recalcul de mise en page à chaque image.
const dims = { sw: 0, sh: 0, cw: 0 };
function measure() { dims.sw = stage.clientWidth; dims.sh = stage.clientHeight; dims.cw = card.offsetWidth; }
addEventListener('resize', measure); window.ResizeObserver && new ResizeObserver(measure).observe(stage);
let stageVisible = true;
window.IntersectionObserver && new IntersectionObserver(es => { stageVisible = es[0].isIntersecting; }).observe(stage);
function loop() {
  requestAnimationFrame(loop);
  if (document.hidden || (!stageVisible && !drag && target === null)) return; // carrousel hors écran : rien à calculer
  if (target !== null && !drag) { ry += (target - ry) * .1; vy = 0; if (Math.abs(target - ry) < .4) target = null; }
  else if (!drag) { vy += ((reduce ? 0 : .18) - vy) * .03; ry += vy; rx += (6 - rx) * .04; }
  const Y = ry + tx * 12, X = rx - ty * 8;
  card.style.transform = `rotateX(${X}deg) rotateY(${Y}deg)`;
  const n = minis.length, sw = dims.sw, sh = dims.sh, cw = dims.cw;
  minis.forEach((m, j) => {
    let o = ((j - cur) % n + n) % n; if (o > n / 2) o -= n;
    m._o = m._o === undefined ? o : m._o + (o - m._o) * .12;
    const a = Math.abs(m._o), s = Math.sign(m._o);
    const x = s * (cw * .66 * Math.min(1, a) + Math.max(0, a - 1) * cw * .34), sc = Math.max(.55, 1 - Math.max(0, a - 1) * .15);
    m.style.transform = `translate(-50%,-50%) translate(${(x - tx * sw * .05 * (1 + a)).toFixed(1)}px, ${(-ty * sh * .05).toFixed(1)}px) perspective(900px) rotateY(${(-s * Math.min(a, 1) * 28).toFixed(1)}deg) scale(${sc.toFixed(3)})`;
    const hide = a < .5 || a > 3.6;
    m.style.zIndex = String(10 - Math.round(a)); m.style.opacity = hide ? '0' : Math.max(.35, 1 - (a - 1) * .22).toFixed(2);
    m.style.pointerEvents = hide ? 'none' : 'auto'; m.tabIndex = hide ? -1 : 0;
  });
  const ang = ((Y % 360) + 360) % 360, band = 50 + Math.sin(ang * Math.PI / 180) * 70;
  specs.forEach(s => s.style.background = `linear-gradient(${105 + X}deg, rgba(255,255,255,0) ${band - 22}%, rgba(255,255,255,.55) ${band}%, rgba(255,255,255,0) ${band + 18}%)`);
}
render(); measure(); requestAnimationFrame(loop);
}
