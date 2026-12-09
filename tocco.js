/* Comandi a sfioramento: compaiono solo sui dispositivi touch
   e simulano la tastiera, così i livelli si giocano anche dal telefono. */
(function () {
  if (!window.matchMedia || !matchMedia('(pointer: coarse)').matches) return;

  var premuti = {};
  function bersaglio() { return document.body || document.documentElement; }
  function giu(k) {
    if (premuti[k]) return;
    premuti[k] = 1;
    bersaglio().dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
  }
  function su(k) {
    if (!premuti[k]) return;
    delete premuti[k];
    bersaglio().dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true }));
  }
  var frecce = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  function aggiorna(attive) {
    frecce.forEach(function (k) { attive.indexOf(k) < 0 ? su(k) : giu(k); });
  }

  var stile = document.createElement('style');
  stile.textContent =
    '#tocco{position:fixed;inset:0;z-index:60;pointer-events:none;touch-action:none}' +
    '#leva{position:absolute;left:20px;bottom:20px;width:150px;height:150px;border-radius:50%;' +
    'background:rgba(16,27,44,.40);border:2px solid rgba(247,240,225,.5);pointer-events:auto;touch-action:none}' +
    '#leva i{position:absolute;left:50%;top:50%;width:62px;height:62px;margin:-31px 0 0 -31px;border-radius:50%;' +
    'background:rgba(232,169,60,.88);box-shadow:0 2px 10px rgba(0,0,0,.45)}' +
    '#tasti{position:absolute;right:20px;bottom:28px;display:flex;gap:12px;pointer-events:auto}' +
    '#tasti button{width:88px;height:88px;border-radius:50%;border:2px solid rgba(247,240,225,.55);' +
    'background:rgba(23,56,111,.72);color:#f7f0e1;font:600 16px/1 system-ui,-apple-system,sans-serif;' +
    'touch-action:none;-webkit-tap-highlight-color:transparent}';
  document.head.appendChild(stile);

  var scatola = document.createElement('div');
  scatola.id = 'tocco';
  scatola.innerHTML = '<div id="leva"><i></i></div><div id="tasti">' +
    '<button data-k=" ">SPAZIO</button><button data-k="e">E</button></div>';
  (document.body || document.documentElement).appendChild(scatola);

  var leva = scatola.querySelector('#leva');
  var pallina = leva.querySelector('i');
  var centro = null;

  function centroLeva() {
    var r = leva.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  function muovi(t) {
    if (!centro) return;
    var dx = t.clientX - centro.x, dy = t.clientY - centro.y;
    var dist = Math.sqrt(dx * dx + dy * dy) || 1;
    var f = Math.min(1, 44 / dist);
    pallina.style.transform = 'translate(' + (dx * f) + 'px,' + (dy * f) + 'px)';
    var soglia = 15, attive = [];
    if (dx < -soglia) attive.push('ArrowLeft'); else if (dx > soglia) attive.push('ArrowRight');
    if (dy < -soglia) attive.push('ArrowUp'); else if (dy > soglia) attive.push('ArrowDown');
    aggiorna(attive);
  }
  function rilascia(e) {
    if (e) e.preventDefault();
    centro = null;
    aggiorna([]);
    pallina.style.transform = 'translate(0,0)';
  }
  leva.addEventListener('touchstart', function (e) {
    e.preventDefault(); centro = centroLeva(); muovi(e.touches[0]);
  }, { passive: false });
  leva.addEventListener('touchmove', function (e) {
    e.preventDefault(); muovi(e.touches[0]);
  }, { passive: false });
  leva.addEventListener('touchend', rilascia, { passive: false });
  leva.addEventListener('touchcancel', rilascia, { passive: false });

  Array.prototype.forEach.call(scatola.querySelectorAll('#tasti button'), function (b) {
    var k = b.getAttribute('data-k');
    b.addEventListener('touchstart', function (e) { e.preventDefault(); giu(k); }, { passive: false });
    b.addEventListener('touchend', function (e) { e.preventDefault(); su(k); }, { passive: false });
    b.addEventListener('touchcancel', function (e) { e.preventDefault(); su(k); }, { passive: false });
  });

  window.addEventListener('blur', function () { frecce.concat([' ', 'e']).forEach(su); });
})();
