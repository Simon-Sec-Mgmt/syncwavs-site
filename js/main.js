(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobile = function(){ return innerWidth <= 820; };

  /* Parallaxe des couches (+ léger mouvement du logo) */
  var layers = [].slice.call(document.querySelectorAll('.layer'));
  var brand = document.getElementById('brand');
  var tx = 0, ty = 0, cx = 0, cy = 0, t0 = performance.now();
  addEventListener('pointermove', function(e){
    tx = (e.clientX / innerWidth - .5) * 2;
    ty = (e.clientY / innerHeight - .5) * 2;
  });
  addEventListener('pointerleave', function(){ tx = 0; ty = 0; });

  /* Fond : champ de particules en profondeur */
  var cv = document.getElementById('bg'), ctx = cv.getContext('2d'), W, H, dpr, pts = [];
  var cols = ['0,194,209','61,255,168','155,123,255'];
  function size(){
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    pts = [];
    var n = Math.round(innerWidth * innerHeight / 9000);
    for(var i=0;i<n;i++) pts.push({x:Math.random()*W, y:Math.random()*H, z:Math.random()*.9+.1, c:cols[Math.random()*3|0], s:Math.random()*.4+.1});
  }
  size(); addEventListener('resize', size);

  function frame(now){
    var t = (now - t0) / 1000;
    cx += (tx - cx) * .06; cy += (ty - cy) * .06;
    var ax = cx, ay = cy;
    if(mobile()){ ax = Math.sin(t*.3)*.4; ay = Math.cos(t*.25)*.3; }

    if(!mobile()){
      layers.forEach(function(l){
        var d = parseFloat(l.dataset.depth);
        l.style.transform = 'translate3d(' + (-ax*d*28).toFixed(2) + 'px,' + (-ay*d*20).toFixed(2) + 'px,0)';
      });
      brand.style.transform = 'perspective(600px) rotateY(' + (ax*6).toFixed(2) + 'deg) rotateX(' + (-ay*5).toFixed(2) + 'deg)';
    } else { brand.style.transform = ''; }

    ctx.clearRect(0,0,W,H);
    for(var i=0;i<pts.length;i++){
      var p = pts[i];
      if(!reduce){ p.y -= p.s * p.z * dpr; if(p.y < -10) { p.y = H + 10; p.x = Math.random()*W; } }
      var x = p.x - ax * p.z * 60 * dpr, y = p.y - ay * p.z * 40 * dpr;
      ctx.fillStyle = 'rgba(' + p.c + ',' + (p.z*.55).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(x, y, p.z * 1.6 * dpr, 0, 6.283); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(0,194,209,.10)'; ctx.lineWidth = dpr;
    for(var k=0;k<3;k++){
      ctx.beginPath();
      for(var xx=0; xx<=W; xx+=8*dpr){
        var yy = H*.8 + k*14*dpr + Math.sin(xx/(140*dpr) + t*(.6+k*.2) + k) * (10+k*6) * dpr - ay*10*dpr;
        xx ? ctx.lineTo(xx - ax*15*dpr, yy) : ctx.moveTo(xx - ax*15*dpr, yy);
      }
      ctx.stroke();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* Terminal qui se tape tout seul */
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
  function play(){
    var done = [], li = 0;
    (function nextLine(){
      if(li >= lines.length){ setTimeout(play, 3200); return; }
      var pre = lines[li][0], txt = lines[li][1];
      if(!pre){ done.push(txt); li++; render(done); setTimeout(nextLine, 140); return; }
      var i = 0;
      (function ch(){
        render(done, pre + txt.slice(0, i));
        if(i++ < txt.length) setTimeout(ch, 55 + Math.random()*60);
        else { done.push(pre + txt); li++; setTimeout(nextLine, 380); }
      })();
    })();
  }
  play();
})();
