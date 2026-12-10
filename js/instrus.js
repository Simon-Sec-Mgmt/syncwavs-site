/* Page Instrus (Beat Volt)
   - Catalogue lu dans /instrus/beats.json : [{"titre":"...","bpm":126,"apercu":"/instrus/apercus/fichier.mp3"}]
   - Bureau : cascade 3D (spectre qui défile en profondeur) + imageur stéréo (L/R), via Web Audio.
   - Mobile (≤ 820 px) : aucun visualiseur, aucune analyse audio ; lecture simple de l'élément <audio>. */
(function(){
  var PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>';
  var PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
  var LIMIT = 45; // secondes d'aperçu
  var $ = function(id){ return document.getElementById(id); };
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; }); };
  var desktop = matchMedia('(min-width: 821px)');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var au = $('au');

  var T = [], st = {q:'', sort:'az'}, cur = null, playing = false, shown = [];

  /* ---------- catalogue ---------- */
  fetch('/instrus/beats.json', {cache:'no-cache'}).then(function(r){ return r.ok ? r.json() : []; }).catch(function(){ return []; }).then(function(data){
    T = (Array.isArray(data) ? data : []).filter(function(b){ return b && b.titre && b.apercu; }).map(function(b, i){
      return {id:'b' + i, n:String(b.titre), bpm:+b.bpm || 0, ap:!!b.approx, src:String(b.apercu)};
    });
    if(T.length){ cur = T[0]; ['bigPlay','barPlay','bigPrev','bigNext','barPrev','barNext'].forEach(function(id){ $(id).disabled = false; }); }
    ui();
  });

  function bpmTxt(t){ return t.bpm ? (t.ap ? '\u2248 ' : '') + t.bpm + ' BPM' : ''; }
  function list(){
    var L = T.filter(function(t){ return t.n.toLowerCase().indexOf(st.q.toLowerCase()) > -1; });
    if(st.sort === 'az') L.sort(function(a,b){ return a.n.localeCompare(b.n, 'fr'); });
    if(st.sort === 'bpmA') L.sort(function(a,b){ return a.bpm - b.bpm; });
    if(st.sort === 'bpmD') L.sort(function(a,b){ return b.bpm - a.bpm; });
    shown = L;
    $('count').textContent = T.length ? L.length + (L.length > 1 ? ' instrus' : ' instru') : '';
    if(!T.length){ $('list').innerHTML = '<p class="empty">Les premières instrus Beat Volt arrivent bientôt.</p>'; return; }
    $('list').innerHTML = L.length ? L.map(function(t){
      var on = t === cur && playing;
      return '<div class="row' + (t === cur ? ' on' : '') + '" data-id="' + t.id + '">'
        + '<button class="pl" type="button" data-a="play" aria-label="' + (on ? 'Pause ' : 'Lecture ') + esc(t.n) + '">' + (on ? PAUSE : PLAY) + '</button>'
        + '<div class="ti">' + esc(t.n) + (on ? '<span class="eq"><s></s><s></s><s></s></span>' : '') + '</div>'
        + '<span class="num">' + bpmTxt(t) + '</span>'
        + '<button class="buy" type="button" data-a="buy">20 $</button></div>';
    }).join('') : '<p class="empty">Aucun titre ne correspond.</p>';
  }

  function ui(){
    $('bigPlay').innerHTML = $('barPlay').innerHTML = playing ? PAUSE : PLAY;
    $('bigPlay').setAttribute('aria-label', playing ? 'Pause' : 'Lecture');
    $('barPlay').setAttribute('aria-label', playing ? 'Pause' : 'Lecture');
    if(cur){
      $('nowT').textContent = $('barT').textContent = cur.n;
      $('nowM').textContent = bpmTxt(cur) || 'Aperçu';
      $('barM').textContent = 'Aperçu 45 s' + (cur.bpm ? ' · ' + bpmTxt(cur) : '');
    }
    var tag = $('vizTag'); if(tag) tag.textContent = playing ? 'en lecture' : 'en attente';
    list();
  }

  $('q').addEventListener('input', function(e){ st.q = e.target.value; list(); });
  $('sort').addEventListener('change', function(e){ st.sort = e.target.value; list(); });
  $('list').addEventListener('click', function(e){
    var b = e.target.closest('[data-a]'); if(!b) return;
    var id = b.closest('.row').dataset.id, t = T.filter(function(x){ return x.id === id; })[0];
    if(b.dataset.a === 'play') toggle(t);
    if(b.dataset.a === 'buy') openBuy(t);
  });
  $('bigPlay').addEventListener('click', function(){ if(cur) toggle(cur); });
  /* précédent / suivant : suit l'ordre affiché (recherche + tri), en boucle */
  function step(dir){
    var L = shown.length ? shown : T; if(!L.length) return;
    var i = L.indexOf(cur), n = i < 0 ? 0 : (i + dir + L.length) % L.length;
    if(au.currentTime > 3 && dir < 0 && i > -1 && playing){ au.currentTime = 0; return; } // comme un lecteur : revient au début
    play(L[n]);
  }
  ['bigPrev','barPrev'].forEach(function(id){ $(id).addEventListener('click', function(){ step(-1); }); });
  ['bigNext','barNext'].forEach(function(id){ $(id).addEventListener('click', function(){ step(1); }); });
  $('barPlay').addEventListener('click', function(){ if(cur) toggle(cur); });

  /* ---------- lecture ---------- */
  var ac = null, gain = null, anM = null, anL = null, anR = null;
  function initAudio(){ // bureau seulement
    if(ac || !desktop.matches) return;
    try{
      ac = new (window.AudioContext || window.webkitAudioContext)();
      var src = ac.createMediaElementSource(au);
      gain = ac.createGain(); gain.gain.value = +$('vol').value;
      anM = ac.createAnalyser(); anM.fftSize = 2048; anM.smoothingTimeConstant = .72;
      anL = ac.createAnalyser(); anR = ac.createAnalyser(); anL.fftSize = anR.fftSize = 1024;
      var sp = ac.createChannelSplitter(2);
      src.connect(gain); gain.connect(anM); anM.connect(ac.destination);
      gain.connect(sp); sp.connect(anL, 0); sp.connect(anR, 1);
    }catch(err){ ac = null; }
  }
  function play(t){
    initAudio(); if(ac && ac.state === 'suspended') ac.resume();
    if(cur !== t || au.getAttribute('src') !== t.src){ cur = t; au.src = t.src; }
    if(!ac) au.volume = +$('vol').value;
    var p = au.play(); if(p && p.catch) p.catch(function(){ playing = false; ui(); });
    playing = true; ui(); startViz();
  }
  function stop(){ au.pause(); playing = false; ui(); }
  function toggle(t){ (t === cur && playing) ? stop() : play(t); }
  au.addEventListener('timeupdate', function(){
    var el = Math.min(LIMIT, au.currentTime);
    $('tCur').textContent = '0:' + String(el | 0).padStart(2, '0');
    $('fill').style.width = (el / LIMIT * 100) + '%';
    if(au.currentTime >= LIMIT){ stop(); au.currentTime = 0; }
  });
  au.addEventListener('ended', function(){ playing = false; ui(); });
  $('vol').addEventListener('input', function(e){ if(gain) gain.gain.value = +e.target.value; else au.volume = +e.target.value; });

  /* ---------- visualiseurs (bureau) ---------- */
  var wf = $('wf'), stc = $('st'), wx = wf.getContext('2d'), sx = stc.getContext('2d');
  var ROWS = 48, BINS = 96, hist = [], fq = new Uint8Array(1024), tl = new Float32Array(1024), tr = new Float32Array(1024);
  var running = false;
  function fit(c){
    var r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    if(c.width !== Math.round(r.width * d) || c.height !== Math.round(r.height * d)){ c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); }
    return d;
  }
  function spectrum(){
    var row = new Float32Array(BINS);
    if(playing && anM){
      anM.getByteFrequencyData(fq);
      for(var i = 0; i < BINS; i++){ // échelle log : plus de détail dans les graves
        var a = Math.floor(Math.pow(i / BINS, 2) * 700) + 1, b = Math.floor(Math.pow((i + 1) / BINS, 2) * 700) + 2, m = 0;
        for(var k = a; k < b; k++) if(fq[k] > m) m = fq[k];
        row[i] = m / 255;
      }
    }
    return row;
  }
  function drawWaterfall(now){
    var d = fit(wf), W = wf.width, H = wf.height;
    hist.unshift(spectrum()); if(hist.length > ROWS) hist.pop();
    wx.clearRect(0, 0, W, H);
    var horizon = H * .16, base = H * .94;
    for(var r = hist.length - 1; r >= 0; r--){
      var z = r / ROWS, p = 1 - z * .78;                  // perspective : rangées lointaines plus étroites et plus hautes
      var y0 = horizon + (base - horizon) * Math.pow(1 - z, 1.6);
      var w = W * .92 * p, x0 = (W - w) / 2, amp = H * .34 * p, row = hist[r];
      if(!playing && r === 0){ for(var j = 0; j < BINS; j++) row[j] = .03 + .03 * Math.sin(now / 600 + j * .3) ** 2; }
      wx.beginPath(); wx.moveTo(x0, y0);
      for(var i = 0; i < BINS; i++) wx.lineTo(x0 + w * i / (BINS - 1), y0 - row[i] * amp);
      wx.lineTo(x0 + w, y0); wx.closePath();
      wx.fillStyle = 'rgba(6,8,13,' + (0.92 - z * .3).toFixed(2) + ')'; wx.fill();   // masque les rangées derrière
      wx.beginPath(); wx.moveTo(x0, y0 - row[0] * amp);                              // trait : le profil seulement
      for(var q = 1; q < BINS; q++) wx.lineTo(x0 + w * q / (BINS - 1), y0 - row[q] * amp);
      var a = (1 - z) * .95 + .05;
      wx.strokeStyle = r === 0 ? 'rgba(255,181,71,' + a + ')' : 'rgba(' + Math.round(255 - 255 * z) + ',' + Math.round(181 + 13 * z) + ',' + Math.round(71 + 138 * z) + ',' + a.toFixed(2) + ')';
      wx.lineWidth = (r === 0 ? 2 : 1) * d; wx.stroke();
    }
  }
  function drawStereo(){
    var d = fit(stc), W = stc.width, H = stc.height, cx = W / 2, cy = H * .55, R = Math.min(W, H) * .4;
    sx.fillStyle = 'rgba(4,6,10,.28)'; sx.fillRect(0, 0, W, H);       // traînée (persistance)
    sx.strokeStyle = 'rgba(138,154,166,.18)'; sx.lineWidth = d;
    sx.beginPath(); sx.moveTo(cx - R, cy); sx.lineTo(cx + R, cy); sx.moveTo(cx, cy - R); sx.lineTo(cx, cy + R);
    sx.moveTo(cx - R * .7, cy - R * .7); sx.lineTo(cx + R * .7, cy + R * .7); sx.moveTo(cx + R * .7, cy - R * .7); sx.lineTo(cx - R * .7, cy + R * .7); sx.stroke();
    sx.fillStyle = 'rgba(138,154,166,.55)'; sx.font = (11 * d) + 'px "Space Mono",monospace'; sx.textAlign = 'center';
    sx.fillText('L', cx - R * .78, cy - R * .78); sx.fillText('R', cx + R * .78, cy - R * .78); sx.fillText('M', cx, cy - R - 6 * d);
    var corr = 0;
    if(playing && anL){
      anL.getFloatTimeDomainData(tl); anR.getFloatTimeDomainData(tr);
      var sum = 0, sl = 0, sr = 0;
      sx.fillStyle = 'rgba(0,194,209,.75)';
      for(var i = 0; i < tl.length; i++){
        var l = tl[i], r = tr[i];
        sum += l * r; sl += l * l; sr += r * r;
        var xm = (r - l) * .7071, ym = (l + r) * .7071;           // rotation 45° : mono = vertical
        sx.fillRect(cx + xm * R * 1.4, cy - ym * R * 1.4, 1.5 * d, 1.5 * d);
      }
      corr = sl && sr ? sum / Math.sqrt(sl * sr) : 0;
    }
    // barre de corrélation (-1 hors phase … +1 mono)
    var by = H * .93, bw = W * .7, bx = (W - bw) / 2;
    sx.fillStyle = '#17202c'; sx.fillRect(bx, by, bw, 4 * d);
    sx.fillStyle = corr < 0 ? '#ff6b6b' : '#3dffa8';
    var px = bx + bw * (corr + 1) / 2; sx.fillRect(px - 3 * d, by - 3 * d, 6 * d, 10 * d);
    sx.fillStyle = 'rgba(138,154,166,.7)'; sx.font = (10 * d) + 'px "Space Mono",monospace';
    sx.textAlign = 'left'; sx.fillText('-1', bx, by - 6 * d); sx.textAlign = 'right'; sx.fillText('+1', bx + bw, by - 6 * d);
  }
  function loop(now){
    if(!desktop.matches || document.hidden){ running = false; return; }
    drawWaterfall(now); drawStereo();
    if(playing || !reduce) requestAnimationFrame(loop); else running = false;
  }
  function startViz(){ if(desktop.matches && !running){ running = true; requestAnimationFrame(loop); } }
  if(desktop.matches) startViz();
  desktop.addEventListener && desktop.addEventListener('change', startViz);
  document.addEventListener('visibilitychange', function(){ if(!document.hidden) startViz(); });

  /* ---------- achat ---------- */
  function openBuy(t){
    $('dlgT').textContent = t.n;
    $('dlgS').textContent = (t.bpm ? bpmTxt(t) + ' · ' : '') + 'Licence d’utilisation';
    $('dlgGo').href = 'mailto:support@syncwavs.com?subject=' + encodeURIComponent('Achat instru : ' + t.n);
    $('dlg').classList.add('open'); $('dlgGo').focus();
  }
  function closeBuy(){ $('dlg').classList.remove('open'); }
  $('dlgX').addEventListener('click', closeBuy);
  $('dlg').addEventListener('click', function(e){ if(e.target === $('dlg')) closeBuy(); });
  addEventListener('keydown', function(e){ if(e.key === 'Escape') closeBuy(); });
})();
