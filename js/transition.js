/* SYNCWAVS — transition entre les pages.
   Séquence inspirée des clips de référence (≈1,2 s, 60 ips) :
   barres qui tombent en V → logo étiré à balayage → désagrégation → fondu.
   Fichier externe (pas de script inline) pour rester compatible avec la CSP de _headers. */
(function () {
  'use strict';

  /* ---------- Configuration ---------- */
  var CFG = {
    selector: 'a[data-sync]',          // liens qui déclenchent la transition
    logoSrc: '/assets/logo.avif',      // logo ; si absent, texte « SYNCWAVS »
    logoText: 'SYNCWAVS',
    ink: '#eaf5f6',                    // couleur des barres (--fg du site)
    bg: '#050709',                     // fond opaque (--bg du site)
    trails: true,                      // traînées verticales sous les barres
    bars: 90
  };
  var COVER_MS = 700;                  // barres → logo → maintien
  var REVEAL_MS = 450;                 // désagrégation → fondu
  var REVEAL_KEY = 'sync-reveal';
  var REVEAL_MAX_AGE = 5000;           // ms : évite un drapeau périmé
  var FONT = '900 100px "Unbounded", "Arial Black", Impact, sans-serif';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mob = window.matchMedia('(max-width: 820px), (pointer: coarse)').matches;
  if (mob) { CFG.bars = 45; CFG.logoSrc = '/assets/logo-400.avif'; }   // moitié moins de barres, logo léger

  var cv = document.createElement('canvas');
  cv.id = 'sync-fx';
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;display:none';
  document.body.appendChild(cv);
  var ctx = cv.getContext('2d');

  var dpr = 1, W = 1, H = 1, s = 1;
  var logo = null, bars = null, burst = null;
  var busy = false, raf = 0, fontsOK = false;

  var logoImage = null;
  if (CFG.logoSrc) { logoImage = new Image(); logoImage.src = CFG.logoSrc; }

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function easeOut(p) { return 1 - Math.pow(1 - p, 3); }

  /* ---------- Préparation ---------- */
  function setup() {
    dpr = mob ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px';
    cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    s = Math.min(W, H) / 900;
  }

  function buildLogo() {
    var off = document.createElement('canvas');
    off.width = cv.width; off.height = cv.height;
    var o = off.getContext('2d');
    o.setTransform(dpr, 0, 0, dpr, 0, 0);

    var boxW = W * 0.42, boxH = H * 0.5;
    var top = H / 2 - boxH / 2;

    if (logoImage && logoImage.complete && logoImage.naturalWidth) {
      var r = Math.min(boxW / logoImage.naturalWidth, boxH / logoImage.naturalHeight);
      var w = logoImage.naturalWidth * r, h = logoImage.naturalHeight * r;
      o.drawImage(logoImage, (W - w) / 2, (H - h) / 2, w, h);
    } else {
      o.fillStyle = CFG.ink;
      o.font = FONT;
      var m = o.measureText(CFG.logoText);
      var asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
      var sx = boxW / m.width, sy = boxH / (asc + desc);
      o.save();
      o.translate(W / 2 - boxW / 2, top + asc * sy);
      o.scale(sx, sy);
      o.fillText(CFG.logoText, 0, 0);
      o.restore();
    }

    // Pixels opaques échantillonnés pour la désagrégation
    var data = o.getImageData(0, 0, off.width, off.height).data;
    var step = Math.max(2, Math.round(4 * s * dpr));
    var pts = [];
    for (var y = 0; y < off.height; y += step) {
      for (var x = 0; x < off.width; x += step) {
        if (data[(y * off.width + x) * 4 + 3] > 127) pts.push({ x: x / dpr, y: y / dpr });
      }
    }
    return { cv: off, pts: pts };
  }

  function buildBars() {
    var arr = [];
    for (var i = 0; i < CFG.bars; i++) {
      var x = Math.random() * W;
      var d = Math.abs(x - W / 2) / (W / 2);     // 0 au centre, 1 sur les bords
      arr.push({
        x: x,
        y0: -Math.random() * H * 0.2,
        yEnd: H * (0.9 - 0.55 * d) + (Math.random() - 0.5) * H * 0.05,   // forme de V
        delay: Math.random() * 100,
        dur: 150 + Math.random() * 110,
        len: CFG.trails ? (30 + Math.random() * 120) * s : 0,
        w: (4 + Math.random() * 4) * s
      });
    }
    return arr;
  }

  function buildBurst(pts) {
    return pts.map(function (p) {
      var dx = p.x - W / 2, dy = p.y - H / 2;
      var d = Math.hypot(dx, dy) || 1;
      var k = (120 + Math.random() * 360) * s;
      return {
        x: p.x, y: p.y,
        vx: (dx / d) * k + (Math.random() - 0.5) * 80 * s,
        vy: (dy / d) * k - Math.random() * 120 * s
      };
    });
  }

  function prepare() {
    var fontsReady = (!fontsOK && document.fonts)
      ? document.fonts.load(FONT).catch(function () {}).then(function () { fontsOK = true; })
      : Promise.resolve();
    var imgReady = (logoImage && !logoImage.complete)
      ? logoImage.decode().catch(function () {})
      : Promise.resolve();
    return Promise.all([fontsReady, imgReady]).then(function () {
      setup();
      logo = buildLogo();
      bars = buildBars();
    });
  }

  /* ---------- Dessin ---------- */
  function drawBars(t, fade) {
    ctx.globalAlpha = 1 - fade;
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i];
      var p = clamp((t - b.delay) / b.dur);
      if (p <= 0) continue;
      var y = b.y0 + (b.yEnd - b.y0) * easeOut(p);
      if (b.len > 0) {
        var g = ctx.createLinearGradient(0, y - b.len, 0, y);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(1, CFG.ink);
        ctx.fillStyle = g;
        ctx.fillRect(b.x - b.w / 2, y - b.len, b.w, b.len);
      }
      ctx.fillStyle = CFG.ink;
      ctx.fillRect(b.x - b.w / 2, y, b.w, 2 * s);
    }
    ctx.globalAlpha = 1;
  }

  function drawLogo(alpha, jitter) {
    if (alpha <= 0) return;
    var slice = Math.max(2, Math.round(4 * s));
    ctx.globalAlpha = alpha;
    for (var y = 0; y < H; y += slice) {
      var dx = jitter ? (Math.random() - 0.5) * 2 * jitter : 0;   // tranches décalées
      ctx.drawImage(logo.cv, 0, y * dpr, logo.cv.width, slice * dpr, dx, y, W, slice);
    }
    // lignes de balayage
    ctx.fillStyle = CFG.bg;
    ctx.globalAlpha = 0.4 * alpha;
    var gap = Math.max(3, Math.round(4 * s));
    for (var yy = 0; yy < H; yy += gap) ctx.fillRect(0, yy, W, Math.max(1, 1.2 * s));
    ctx.globalAlpha = 1;
  }

  // 0–260 ms : chute des barres · 260–460 : le logo apparaît · 460–700 : maintien
  function coverFrame(t) {
    ctx.fillStyle = CFG.bg;
    ctx.fillRect(0, 0, W, H);
    if (t < 260) {
      drawBars(t, 0);
    } else if (t < 460) {
      var a = easeOut(clamp((t - 260) / 200));
      drawBars(t, a);
      drawLogo(a, (1 - a) * 10 * s);
    } else {
      drawLogo(1, Math.random() < 0.05 ? 3 * s : 0);
    }
  }

  // 0–250 ms : le logo se désagrège · 250–450 : fondu de l'overlay
  function revealFrame(t) {
    var p = clamp(t / 250);
    var bgA = t < 250 ? 1 : 1 - clamp((t - 250) / 200);
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = bgA;
    ctx.fillStyle = CFG.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;

    if (t < 250) drawLogo(1 - p, p * 8 * s);

    ctx.globalAlpha = t < 250 ? 1 : bgA;
    ctx.fillStyle = CFG.ink;
    var e = easeOut(p), sz = 2 * s;
    for (var i = 0; i < burst.length; i++) {
      var q = burst[i];
      ctx.fillRect(q.x + q.vx * e, q.y + q.vy * e, sz, sz);
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- Boucle ---------- */
  function run(frameFn, dur, done) {
    cancelAnimationFrame(raf);
    var t0 = performance.now();
    cv.style.display = 'block';
    frameFn(0);
    function tick(now) {
      var t = Math.min(now - t0, dur);
      frameFn(t);
      if (t < dur) raf = requestAnimationFrame(tick);
      else done();
    }
    raf = requestAnimationFrame(tick);
  }

  function finish() {
    cancelAnimationFrame(raf);
    ctx.clearRect(0, 0, W, H);
    cv.style.display = 'none';
    busy = false;
  }

  /* ---------- Navigation ---------- */
  function reveal() {
    busy = true;
    prepare().then(function () {
      burst = buildBurst(logo.pts);
      run(revealFrame, REVEAL_MS, finish);
    });
  }

  function navigate(url) {
    if (busy) return;
    if (reduce) { location.href = url; return; }
    busy = true;
    prepare().then(function () {
      run(coverFrame, COVER_MS, function () {
        sessionStorage.setItem(REVEAL_KEY, String(Date.now()));
        location.href = url;
      });
    });
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest(CFG.selector);
    if (!a || !a.href || a.href === location.href) return;
    if (a.target && a.target !== '_self') return;
    if (new URL(a.href).origin !== location.origin) return;
    e.preventDefault();
    navigate(a.href);
  });

  /* Arrivée : révéler si on vient d'une transition (drapeau récent seulement) */
  var stamp = Number(sessionStorage.getItem(REVEAL_KEY));
  sessionStorage.removeItem(REVEAL_KEY);
  if (stamp && Date.now() - stamp < REVEAL_MAX_AGE && !reduce) {
    cv.style.display = 'block';
    setup();
    ctx.fillStyle = CFG.bg;
    ctx.fillRect(0, 0, W, H);      // écran plein dès le premier affichage
    reveal();
  }

  window.SyncTransition = { navigate: navigate };
})();
