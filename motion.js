/*
 * Motion — echte Spring-Physics für UI (nach D3-Motion-Prinzipien, @heyyashd).
 * Kein generisches ease/linear für physische Abläufe: jede Bewegung läuft über
 * gedämpfte Federn mit Stiffness/Damping. Läuft auch in Node (reduced => Sprung).
 */
var Motion = (function () {
  'use strict';

  /* Presets (stiffness, damping) — aus dem D3-Motion-System */
  var PRESETS = {
    follow:  [900, 50], /* Pointer-Follow, kein Overshoot */
    settle:  [280, 22], /* Loslassen/Landen, 1 subtiler Overshoot */
    soft:    [260, 24], /* Große Panels, Sheets, Layout-Shifts */
    lead:    [620, 36], /* Führende Kante (Rubber-Band) */
    trail:   [190, 19], /* Nachlaufende Kante */
    pop:     [520, 16]  /* Icon/Badge-Pop bei Selektion */
  };

  function reduced() {
    try {
      return typeof window === 'undefined' ||
        (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
        !window.requestAnimationFrame;
    } catch (e) { return true; }
  }

  function resolve(preset) {
    var p = typeof preset === 'string' ? PRESETS[preset] : null;
    if (!p) p = PRESETS.settle;
    return { k: p[0], c: p[1] };
  }

  /*
   * Motion.spring('pop', from, to, onUpdate, opts)
   *   onUpdate(value) wird pro Frame mit dem Federwert gerufen.
   *   opts.onDone() nach dem Stillstand. Rückgabe: { cancel() }.
   * Bei prefers-reduced-motion oder ohne rAF: sofort auf Zielwert.
   */
  function spring(preset, from, to, onUpdate, opts) {
    opts = opts || {};
    var s = resolve(preset);
    if (reduced()) {
      onUpdate(to);
      if (opts.onDone) opts.onDone();
      return { cancel: function () {} };
    }
    var x = from, v = 0, last = null, raf = 0, stopped = false;
    function step(now) {
      if (stopped) return;
      if (last === null) last = now;
      var dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      var a = -s.k * (x - to) - s.c * v;
      v += a * dt;
      x += v * dt;
      if (Math.abs(x - to) < 0.0006 && Math.abs(v) < 0.0006) {
        onUpdate(to);
        stopped = true;
        if (opts.onDone) opts.onDone();
        return;
      }
      onUpdate(x);
      raf = window.requestAnimationFrame(step);
    }
    onUpdate(x);
    raf = window.requestAnimationFrame(step);
    return {
      cancel: function () {
        stopped = true;
        if (window.cancelAnimationFrame) window.cancelAnimationFrame(raf);
      }
    };
  }

  /* Helper: transform-Kette auf einem Element federanimieren */
  function transform(el, preset, from, to, build, opts) {
    return spring(preset, from, to, function (v) {
      if (el && el.style) el.style.transform = build(v);
    }, opts);
  }

  return { spring: spring, transform: transform, presets: PRESETS, reduced: reduced, VERSION: '1.0.0' };
})();

if (typeof module !== 'undefined' && module.exports) { module.exports = Motion; }
