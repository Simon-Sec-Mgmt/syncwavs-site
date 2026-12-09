(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MQ = matchMedia('(max-width: 820px)');
  var mobile = MQ.matches;

  /* Parallaxe des couches (+ léger mouvement du logo) — bureau seulement */
  var layers = [].slice.call(document.querySelectorAll('.layer'));
  var brand = document.getElementById('brand');
  var tx = 0, ty = 0, cx = 0, cy = 0, t0 = performance.now();
  addEventListener('pointermove', function(e){
    if(mobile || e.pointerType !== 'mouse') return;
    tx = (e.clientX / innerWidth - .5) * 2;
    ty = (e.clientY / innerHeight - .5) * 2;
  }, {passive:true});
  addEventListener('pointerleave', function(){ tx = 0; ty = 0; });

  function setMode(){
    mobile = MQ.matches;
    if(mobile){ // une seule écriture au lieu d'une par image
      brand.style.transform = '';
      layers.forEach(function(l){ l.style.transform = ''; });
    }
  }
  MQ.addEventListener ? MQ.addEventListener('change', function(){ setMode(); size(true); }) : 0;

  /* Fond : champ de particules en profondeur */
  var cv = document.getElementById('bg'), ctx = cv.getContext('2d', {alpha:true}), W = 0, H = 0, dpr, pts = [], lastW = 0, lastH = 0;
  var cols = ['0,194,209','61,255,168','155,123,255'];
  var styles = []; // couleurs précalculées (évite de recréer une chaîne par particule et par image)
  function size(force){
    var w = innerWidth, h = innerHeight;
    // Mobile : la barre d'adresse qui apparaît/disparaît change la hauteur à chaque défilement.
    // On ignore ces petits écarts (le canvas s'étire en CSS) au lieu de tout reconstruire.
    if(!force && mobile && w === lastW && Math.abs(h - lastH) < 160) return;
    lastW = w; lastH = h;
    dpr = mobile ? 1 : Math.min(devicePixelRatio || 1, 1.5);
    W = cv.width = Math.round(w * dpr); H = cv.height = Math.round(h * dpr);
    pts = []; styles = [];
    var n = Math.round(w * h / (mobile ? 12000 : 9000));
    for(var i=0;i<n;i++){
      var z = Math.random()*.9+.1, c = cols[Math.random()*3|0];
      pts.push({x:Math.random()*W, y:Math.random()*H, z:z, r:z*1.6*dpr, s:Math.random()*.4+.1});
      styles.push('rgba(' + c + ',' + (z*.55).toFixed(2) + ')');
    }
  }
  var rt; addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(size, 120); });
  setMode(); size(true);

  // 60 i/s au bureau, 30 i/s sur mobile (mouvement lent : imperceptible, batterie ménagée). Pause si onglet caché.
  var last = -1e9;
  function frame(now){
    requestAnimationFrame(frame);
    if(document.hidden) return;
    var step = mobile ? 33 : 0;
    if(now - last < step) return;
    var dt = Math.min(3, (now - last) / 16.7); last = now;
    var t = (now - t0) / 1000;
    var ax, ay;
    if(mobile){ ax = Math.sin(t*.3)*.4; ay = Math.cos(t*.25)*.3; }
    else {
      cx += (tx - cx) * .06; cy += (ty - cy) * .06; ax = cx; ay = cy;
      for(var l=0;l<layers.length;l++){
        var d = +layers[l].dataset.depth;
        layers[l].style.transform = 'translate3d(' + (-ax*d*28).toFixed(2) + 'px,' + (-ay*d*20).toFixed(2) + 'px,0)';
      }
      brand.style.transform = 'perspective(600px) rotateY(' + (ax*6).toFixed(2) + 'deg) rotateX(' + (-ay*5).toFixed(2) + 'deg)';
    }

    ctx.clearRect(0,0,W,H);
    var ox = ax * 60 * dpr, oy = ay * 40 * dpr;
    for(var i=0;i<pts.length;i++){
      var p = pts[i];
      if(!reduce){ p.y -= p.s * p.z * dpr * dt; if(p.y < -10) { p.y = H + 10; p.x = Math.random()*W; } }
      ctx.fillStyle = styles[i];
      if(mobile){ // petits carrés : bien moins coûteux qu'un arc, identique à cette taille
        ctx.fillRect(p.x - ox*p.z - p.r, p.y - oy*p.z - p.r, p.r*2, p.r*2);
      } else {
        ctx.beginPath(); ctx.arc(p.x - ox*p.z, p.y - oy*p.z, p.r, 0, 6.283); ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(0,194,209,.10)'; ctx.lineWidth = dpr;
    var stepX = (mobile ? 16 : 8) * dpr;
    for(var k=0;k<3;k++){
      ctx.beginPath();
      for(var xx=0; xx<=W; xx+=stepX){
        var yy = H*.8 + k*14*dpr + Math.sin(xx/(140*dpr) + t*(.6+k*.2) + k) * (10+k*6) * dpr - ay*10*dpr;
        xx ? ctx.lineTo(xx - ax*15*dpr, yy) : ctx.moveTo(xx - ax*15*dpr, yy);
      }
      ctx.stroke();
    }
  }
  requestAnimationFrame(frame);

  /* Animations CSS en boucle : en pause quand l'objet est hors écran (gros gain sur mobile, page défilante) */
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ e.target.classList.toggle('idle', !e.isIntersecting); if(e.target.classList.contains('o-cyber')) termVisible = e.isIntersecting; });
    }, {rootMargin:'80px'});
    [].forEach.call(document.querySelectorAll('.obj'), function(o){ io.observe(o); });
  }

  /* Terminal qui se tape tout seul (en pause hors écran) */
  var termVisible = true;
  var lines = [
    ['<span class="pr">agxny@kali ~ $</span> ','tree -L 1 docs'],
    ['', '├── <span class="d">kali/</span>'],
    ['', '├── <span class="d">web/</span>'],
    ['', '├── <span class="d">reseau/</span>'],
    ['', '└── LISEZMOI.txt'],
    ['<span class="pr">agxny@kali ~ $</span> ','cd docs/kali']
  ];
  var el = document.getElementById('typed');
  function render(done, partial){
    el.innerHTML = done.join('<br>') + (partial !== undefined ? (done.length ? '<br>' : '') + partial : '') + '<span class="cur"></span>';
  }
  if(reduce){ render(lines.map(function(l){ return l[0] + l[1]; })); return; }
  function later(fn, ms){ setTimeout(function wait(){ (termVisible && !document.hidden) ? fn() : setTimeout(wait, 400); }, ms); }
  function play(){
    var done = [], li = 0;
    (function nextLine(){
      if(li >= lines.length){ later(play, 3200); return; }
      var pre = lines[li][0], txt = lines[li][1];
      if(!pre){ done.push(txt); li++; render(done); later(nextLine, 140); return; }
      var i = 0;
      (function ch(){
        render(done, pre + txt.slice(0, i));
        if(i++ < txt.length) later(ch, 55 + Math.random()*60);
        else { done.push(pre + txt); li++; later(nextLine, 380); }
      })();
    })();
  }
  play();
})();
