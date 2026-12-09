/* Fond spatial animé pour /cyber — canvas 2D, sans dépendance, CSP-safe. */
(function () {
  var c = document.getElementById("cbg");
  if (!c) return;
  var ctx = c.getContext("2d");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MOB = matchMedia("(max-width: 760px), (pointer: coarse)");
  var W = 0, H = 0, dpr = 1, last = -1e9;
  var stars = [], neb = [], t = 0;

  function rand(a, b) { return a + Math.random() * (b - a); }

  function build() {
    dpr = MOB.matches ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    c.style.width = W + "px"; c.style.height = H + "px";
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(MOB.matches ? 110 : 220, (W * H) / 9000));
    stars = [];
    for (var i = 0; i < n; i++) {
      stars.push({
        x: Math.random() * W, y: Math.random() * H,
        z: rand(0.25, 1),                 // profondeur (parallaxe + taille)
        r: rand(0.4, 1.5),
        tw: rand(0, Math.PI * 2),         // phase de scintillement
        tws: rand(0.6, 2.2)               // vitesse de scintillement
      });
    }
    // Nébuleuses : halos colorés diffus
    neb = [
      { x: W * 0.20, y: H * 0.28, r: Math.max(W, H) * 0.46, col: [61, 255, 168], a: 0.13 },
      { x: W * 0.82, y: H * 0.26, r: Math.max(W, H) * 0.44, col: [80, 150, 255], a: 0.13 },
      { x: W * 0.55, y: H * 0.72, r: Math.max(W, H) * 0.50, col: [150, 90, 255], a: 0.11 }
    ];
  }

  function drawNeb() {
    for (var i = 0; i < neb.length; i++) {
      var b = neb[i];
      var dx = Math.sin(t * 0.00008 + i) * 30;
      var dy = Math.cos(t * 0.00006 + i) * 24;
      var g = ctx.createRadialGradient(b.x + dx, b.y + dy, 0, b.x + dx, b.y + dy, b.r);
      g.addColorStop(0, "rgba(" + b.col[0] + "," + b.col[1] + "," + b.col[2] + "," + b.a + ")");
      g.addColorStop(1, "rgba(" + b.col[0] + "," + b.col[1] + "," + b.col[2] + ",0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function frame(now) {
    if (!reduce) {
      requestAnimationFrame(frame);
      // 30 i/s sur mobile, pause si onglet caché
      if (document.hidden || (MOB.matches && now - last < 33)) return;
      last = now;
    }
    t = now || 0;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#04060b";
    ctx.fillRect(0, 0, W, H);
    drawNeb();
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      if (!reduce) {
        s.y += s.z * 0.12;            // dérive lente vers le bas
        if (s.y > H + 2) { s.y = -2; s.x = Math.random() * W; }
      }
      var tw = reduce ? 0.9 : 0.6 + 0.4 * Math.sin(s.tw + t * 0.001 * s.tws);
      ctx.globalAlpha = tw * (0.45 + 0.55 * s.z);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * s.z, 0, Math.PI * 2);
      ctx.fillStyle = s.z > 0.8 ? "#eaf5f6" : "#cdd9e6";
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  var rt;
  window.addEventListener("resize", function () {
    // Mobile : la barre d'adresse fait varier la hauteur au défilement ; on ne régénère pas tout pour ça
    if (MOB.matches && window.innerWidth === W && Math.abs(window.innerHeight - H) < 160) return;
    clearTimeout(rt); rt = setTimeout(function () { build(); if (reduce) frame(0); }, 150);
  });
  window.addEventListener("load", function () { build(); if (reduce) frame(0); });
  build();
  if (reduce) frame(0); else requestAnimationFrame(frame);
})();
