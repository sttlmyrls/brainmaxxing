/* Brainmaxxing App — Aufgaben, Streak, Journal. Offline (file://), Light-Design nach
   D3-Motion-Prinzipien: ein Akzent, konzentrische Radien, tabellarische Ziffern,
   echte Spring-Physics (motion.js) statt generischer Easings. */
(function () {
  'use strict';

  var LS_KEY = 'brainmax_state_v1';
  var WD = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  var MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

  /* ---------- State ---------- */
  function freshState() { return { fields: [], onboarded: false, days: {} }; }
  function load() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      var s = raw ? JSON.parse(raw) : null;
      if (!s || typeof s !== 'object' || !s.days || typeof s.days !== 'object') return freshState();
      if (!Array.isArray(s.fields)) s.fields = [];
      if (typeof s.onboarded !== 'boolean') s.onboarded = false;
      return s;
    } catch (e) { return freshState(); }
  }
  var state = load();
  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); }
    catch (e) { toast('Speichern fehlgeschlagen (Speicher voll?)'); }
  }

  /* ---------- Datum ---------- */
  function pad(n) { return String(n).padStart(2, '0'); }
  function dateStr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return dateStr(new Date()); }
  function shiftDay(iso, delta) {
    var d = new Date(iso + 'T12:00:00');
    d.setDate(d.getDate() + delta);
    return dateStr(d);
  }
  function dateLine(iso) {
    var d = new Date(iso + 'T12:00:00');
    return WD[d.getDay()] + ', ' + d.getDate() + '. ' + MON[d.getMonth()] + ' ' + d.getFullYear();
  }

  /* ---------- Plan-Auflösung ---------- */
  function getTutorPlan(iso) {
    try {
      var tp = window.TUTOR_PLAN && window.TUTOR_PLAN[iso];
      if (!tp || !Array.isArray(tp.tasks) || !tp.tasks.length) return null;
      var seen = {};
      var tasks = [];
      tp.tasks.forEach(function (t, i) {
        if (!t || typeof t.title !== 'string' || !t.title) return;
        var id = String(t.id || ('tutor-' + i));
        while (seen[id]) id += 'x';
        seen[id] = true;
        tasks.push({
          id: id,
          principle: Number(t.principle) || 0,
          minutes: Number(t.minutes) || 5,
          title: t.title,
          desc: typeof t.desc === 'string' ? t.desc : ''
        });
      });
      if (!tasks.length) return null;
      var refl = tp.reflection;
      var reflection = typeof refl === 'string' ? refl : (refl && typeof refl.prompt === 'string' ? refl.prompt : null);
      return { source: 'tutor', greeting: typeof tp.greeting === 'string' ? tp.greeting : '', tasks: tasks, reflection: reflection };
    } catch (e) { return null; }
  }

  function enginePlan(iso, total) {
    var p = BrainmaxEngine.getDayPlan(iso, { totalDaysDone: total, fields: state.fields });
    return {
      source: 'engine',
      greeting: '',
      tasks: [p.main].concat(p.micros),
      reflection: p.reflection.prompt
    };
  }

  function planFor(iso, total) { return getTutorPlan(iso) || enginePlan(iso, total); }

  function dayRec(iso) {
    if (!state.days[iso]) {
      state.days[iso] = { plan: planFor(iso, totalDone()), checks: {}, journal: '' };
      save();
    }
    return state.days[iso];
  }

  function untouched(rec) {
    if (!rec) return true;
    if (rec.journal && rec.journal.trim()) return false;
    return Object.keys(rec.checks || {}).length === 0;
  }

  /* ---------- Auswertung ---------- */
  function isDone(rec) {
    if (!rec || !rec.plan || !Array.isArray(rec.plan.tasks)) return false;
    for (var i = 0; i < rec.plan.tasks.length; i++) {
      if (!rec.checks[rec.plan.tasks[i].id]) return false;
    }
    return !!(rec.journal && rec.journal.trim());
  }
  function totalDone() {
    var n = 0;
    Object.keys(state.days).forEach(function (k) { if (isDone(state.days[k])) n++; });
    return n;
  }
  function streak() {
    var t = today();
    var cursor = isDone(state.days[t]) ? t : shiftDay(t, -1);
    var n = 0;
    while (state.days[cursor] && isDone(state.days[cursor])) {
      n++;
      cursor = shiftDay(cursor, -1);
    }
    return n;
  }

  /* ---------- DOM & Motion ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  var toastTimer = null;
  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    Motion.transform(el, 'soft', 14, 0, function (v) { return 'translate(-50%, ' + v + 'px)'; });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
      el.style.transform = 'translate(-50%, 12px)';
    }, 2600);
  }

  /* ---------- Rendern ---------- */
  function caption(t) {
    var parts = [];
    if (t.principle && BrainmaxEngine.principles[t.principle]) {
      parts.push('P' + t.principle + ' · ' + esc(BrainmaxEngine.principles[t.principle].name));
    }
    parts.push(esc(t.minutes) + ' Min');
    var sep = '<span class="sep">/</span>';
    return '<div class="caption">' + parts.join(sep) + '</div>';
  }

  function renderBriefing(rec) {
    var tutor = rec.plan.source === 'tutor';
    var src = tutor ? '<span class="src">Vom Tutor</span>' : '<span class="src off">Standard-Plan</span>';
    var greet = rec.plan.greeting
      ? esc(rec.plan.greeting)
      : 'Kein Tutor-Briefing gefunden — der Standard-Plan für heute steht. Abhaken nicht vergessen.';
    $('briefing').innerHTML =
      '<span class="section-tag">Briefing ' + src + '</span>' +
      '<p class="brief-text">' + greet + '</p>';
  }

  function renderTasks(rec, entrance) {
    var html = '';
    rec.plan.tasks.forEach(function (t, idx) {
      var on = !!rec.checks[t.id];
      var canSwap = rec.plan.source === 'engine' && idx === 0;
      html +=
        '<div class="task' + (on ? ' done' : '') + '" data-task="' + esc(t.id) + '">' +
        '<button type="button" class="chk' + (on ? ' on' : '') + '" role="checkbox" tabindex="0"' +
        ' aria-checked="' + on + '" aria-label="' + esc(t.title) + '">' +
        '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7.5 L5.5 10.5 L11.5 3.5" pathLength="1" ' +
        'style="stroke-dashoffset:' + (on ? 0 : 1) + '"/></svg></button>' +
        '<div class="task-body">' +
        '<div class="task-top"><h3 class="task-title">' + esc(t.title) + '</h3>' +
        (canSwap ? '<button type="button" class="swap" title="Andere Variante ziehen">Tauschen</button>' : '') +
        '</div>' + caption(t) +
        '<p class="task-desc">' + esc(t.desc) + '</p>' +
        '</div></div>';
    });
    var wrap = $('tasks');
    wrap.innerHTML = html;
    wireTaskEvents(rec);
    if (entrance && !Motion.reduced()) {
      Array.prototype.forEach.call(wrap.querySelectorAll('.task'), function (row, i) {
        setTimeout(function () {
          Motion.transform(row, 'soft', 6, 0, function (v) { return 'translateY(' + v + 'px)'; });
        }, 40 + i * 45);
      });
    }
  }

  function renderReflection(rec) {
    var refl = rec.plan.reflection || 'Was hast du heute gelernt — und wo warst du auf Autopilot?';
    $('reflection').innerHTML =
      '<span class="section-tag">Abendreflexion <span class="src off">2 Min</span></span>' +
      '<p class="refl-prompt">' + esc(refl) + '</p>' +
      '<textarea id="journal" placeholder="Zwei Minuten, ehrlich, für dich…">' + esc(rec.journal || '') + '</textarea>' +
      '<div class="journal-saved" id="journalSaved"></div>';
    wireJournal(rec);
  }

  var lastPct = 0;
  var lastStreakShown = null;
  function updateStats(animate) {
    var iso = today();
    var rec = dayRec(iso);
    var lvl = BrainmaxEngine.levelFor(totalDone());

    $('dateline').textContent = dateLine(iso);
    var s = streak();
    var streakEl = $('streakNum');
    if (streakEl.textContent !== String(s)) {
      streakEl.textContent = s;
      if (animate && lastStreakShown !== null && s !== lastStreakShown) {
        Motion.transform(streakEl, 'pop', 1.22, 1, function (v) { return 'scale(' + v + ')'; });
      }
    }
    lastStreakShown = s;
    $('levelName').textContent = lvl.name;
    $('levelLbl').textContent = 'Level ' + lvl.level;

    var req = rec.plan.tasks.length + 1; /* + Reflexion */
    var done = rec.plan.tasks.filter(function (t) { return !!rec.checks[t.id]; }).length +
      (rec.journal && rec.journal.trim() ? 1 : 0);
    var pct = Math.round(done / req * 100);
    $('progressText').textContent = done + '/' + req + ' erledigt';
    $('progressPct').textContent = pct + '%';
    var from = animate ? lastPct : pct;
    lastPct = pct;
    Motion.spring('settle', from, pct, function (v) {
      $('progressBar').style.width = v + '%';
    });

    var cel = $('celebrate');
    if (isDone(rec)) {
      var sub = s >= 2
        ? 'Streak ' + s + ' · Der Streak lebt. Morgen um 07:00 wartet das nächste Briefing.'
        : 'Tag 1 von vielen. Morgen um 07:00 kommt das nächste Briefing.';
      var already = !cel.classList.contains('hidden');
      cel.innerHTML = '<h2>Tag gesichert.</h2><p>' + esc(sub) + '</p>';
      cel.classList.remove('hidden');
      if (animate && !already && !Motion.reduced()) {
        Motion.transform(cel, 'soft', 0, 1, function (v) {
          return 'translateY(' + (8 * (1 - v)) + 'px) scale(' + (0.97 + 0.03 * v) + ')';
        });
      }
    } else {
      cel.classList.add('hidden');
    }

    var total = totalDone();
    var levels = BrainmaxEngine.levelList();
    var next = null;
    for (var i = 0; i < levels.length; i++) {
      if (levels[i].from > total) { next = levels[i]; break; }
    }
    $('nextLevel').textContent = next
      ? 'Nächste Stufe: ' + next.name + ' ab Tag ' + next.from + ' — noch ' + (next.from - total) + ' Tage'
      : 'Höchste Stufe erreicht. Negative Reps, jeden Tag.';
  }

  function render() {
    var iso = today();
    var rec = dayRec(iso);

    var tp = getTutorPlan(iso);
    if (tp && rec.plan.source === 'engine' && untouched(rec)) {
      rec.plan = tp;
      save();
    }

    renderBriefing(rec);
    renderTasks(rec, true);
    renderReflection(rec);
    updateStats(false);
  }

  /* ---------- Aufgaben-Interaktion (in place, mit Spring-Physics) ---------- */
  function setTaskState(rec, row, on) {
    var chk = row.querySelector('.chk');
    var path = row.querySelector('.chk path');
    row.classList.toggle('done', on);
    chk.classList.toggle('on', on);
    chk.setAttribute('aria-checked', String(on));
    Motion.spring('settle', on ? 1 : 0, on ? 0 : 1, function (v) {
      if (path) path.style.strokeDashoffset = String(v);
    });
    if (on) {
      Motion.transform(chk, 'pop', 0.8, 1, function (v) { return 'scale(' + v + ')'; });
    }
  }

  function wireTaskEvents(rec) {
    Array.prototype.forEach.call(document.querySelectorAll('.task'), function (row) {
      var id = row.getAttribute('data-task');
      function toggle() {
        var on = !rec.checks[id];
        if (on) rec.checks[id] = true;
        else delete rec.checks[id];
        save();
        setTaskState(rec, row, on);
        updateStats(true);
      }
      var chk = row.querySelector('.chk');
      chk.addEventListener('click', toggle);
      chk.addEventListener('keydown', function (e) {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); }
      });
      var swapBtn = row.querySelector('.swap');
      if (swapBtn) swapBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var iso = today();
        var cur = rec.plan.tasks[0];
        var nu = BrainmaxEngine.swapMain(iso, {
          totalDaysDone: totalDone(), fields: state.fields
        }, typeof cur.variant === 'number' ? cur.variant : 0);
        if (rec.checks[cur.id]) delete rec.checks[cur.id];
        rec.plan.tasks[0] = nu;
        save();
        renderTasks(rec, false);
        updateStats(false);
        toast('Haupt-Aufgabe getauscht: ' + nu.title);
      });
    });
  }

  /* Journal: speichert ohne Neu-Rendern (Fokus bleibt im Textfeld) */
  var journalTimer = null;
  function wireJournal(rec) {
    var ta = $('journal');
    ta.addEventListener('input', function () {
      rec.journal = ta.value;
      clearTimeout(journalTimer);
      journalTimer = setTimeout(function () {
        save();
        var d = new Date();
        $('journalSaved').textContent = 'Gesichert ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
        updateStats(true);
      }, 350);
    });
  }

  /* ---------- Status / Backup ---------- */
  function statusText() {
    var iso = today();
    var rec = dayRec(iso);
    var lvl = BrainmaxEngine.levelFor(totalDone());
    var lines = [];
    lines.push('BRAINMAX STATUS — ' + iso);
    lines.push('Streak: ' + streak() + ' · Level ' + lvl.level + ' (' + lvl.name + ') · Erledigt gesamt: ' + totalDone() + ' Tage');
    var open = rec.plan.tasks.filter(function (t) { return !rec.checks[t.id]; }).map(function (t) { return t.title; });
    var doneCount = rec.plan.tasks.length - open.length;
    lines.push('Heute: ' + doneCount + '/' + rec.plan.tasks.length + ' Aufgaben' +
      ((rec.journal && rec.journal.trim()) ? ', Reflexion erledigt' : ', Reflexion offen'));
    if (open.length) lines.push('Offen: ' + open.join(' · '));
    if (rec.journal && rec.journal.trim()) {
      var j = rec.journal.trim();
      if (j.length > 400) j = j.slice(0, 400) + '…';
      lines.push('Journal: "' + j + '"');
    }
    lines.push('Plan heute: ' + (rec.plan.source === 'tutor' ? 'Tutor-Briefing' : 'Standard-Plan'));
    return lines.join('\n');
  }

  var copyTimer = null;
  function flashCopied() {
    var b = $('btnStatus');
    b.classList.add('is-copied');
    clearTimeout(copyTimer);
    copyTimer = setTimeout(function () { b.classList.remove('is-copied'); }, 1600);
    toast('Status kopiert — im Vibe-Chat einfügen');
  }

  function copyText(text) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      if (ok) flashCopied();
      else toast('Kopieren fehlgeschlagen — Text manuell markieren');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(flashCopied, fallback);
    } else fallback();
  }

  function backup() {
    var payload = JSON.stringify({ app: 'brainmaxxing', v: 1, exported: new Date().toISOString(), state: state }, null, 2);
    var blob = new Blob([payload], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'brainmax-backup-' + today() + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('Backup gestartet — Datei sicher aufbewahren');
  }

  function importBackup(file) {
    var r = new FileReader();
    r.onload = function () {
      try {
        var data = JSON.parse(String(r.result));
        var st = data && data.state ? data.state : data;
        if (!st || typeof st !== 'object' || !st.days || typeof st.days !== 'object') throw new Error('invalid');
        state = st;
        if (!Array.isArray(state.fields)) state.fields = [];
        save();
        toast('Backup geladen — willkommen zurück');
        setTimeout(function () { location.reload(); }, 600);
      } catch (e) {
        toast('Diese Datei ist kein gültiges Brainmax-Backup');
      }
    };
    r.readAsText(file);
  }

  /* ---------- Modals ---------- */
  function openModal(title, sub, bodyHtml, actions) {
    $('modalTitle').textContent = title;
    $('modalSub').textContent = sub || '';
    $('modalBody').innerHTML = bodyHtml;
    var act = $('modalActions');
    act.innerHTML = '';
    actions.forEach(function (a) {
      var b = document.createElement('button');
      b.textContent = a.label;
      b.type = 'button';
      if (a.primary) b.className = 'primary';
      b.addEventListener('click', a.onClick);
      act.appendChild(b);
    });
    var modal = $('modal');
    modal.classList.remove('hidden');
    var box = modal.querySelector('.box');
    Motion.spring('soft', 0, 1, function (v) {
      box.style.transform = 'translateY(' + (8 * (1 - v)) + 'px) scale(' + (0.96 + 0.04 * v) + ')';
    });
  }
  function closeModal() { $('modal').classList.add('hidden'); }

  function onboardModal() {
    openModal('Willkommen bei Brainmaxxing', 'Dein täglicher Gehirn-Trainer — 3 Aufgaben, 1 Reflexion, 30–45 Minuten.', (
      '<ul>' +
      '<li><b>Jeden Tag:</b> eine Haupt-Challenge, zwei Mikro-Aufgaben, abends 2 Minuten Reflexion.</li>' +
      '<li><b>Streak &amp; Journal:</b> Erst alles abgehakt plus Reflexion geschrieben zählt der Tag.</li>' +
      '<li><b>Um 07:00</b> liefert dein Tutor das persönliche Briefing — die App funktioniert auch ohne.</li>' +
      '</ul>' +
      '<label for="fob">Deine Lernfelder (bis zu 3, mit Komma trennen)</label>' +
      '<input type="text" id="fob" placeholder="z.B. Spanisch, Gitarre, Statistik" autocomplete="off">'
    ), [
      {
        label: 'Los geht\u2019s', primary: true, onClick: function () {
          var v = $('fob').value;
          state.fields = v.split(',').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 3);
          state.onboarded = true;
          save();
          maybeRefreshEnginePlan();
          closeModal();
          render();
          toast('Willkommen im Programm. Tag 1 startet jetzt.');
        }
      },
      {
        label: 'Später', onClick: function () {
          state.onboarded = true;
          save();
          closeModal();
          render();
        }
      }
    ]);
    setTimeout(function () { $('fob').focus(); }, 60);
  }

  function fieldsModal() {
    openModal('Lernfelder', 'Basis für Lern- und Anfänger-Aufgaben. Bis zu 3 Felder, mit Komma trennen.', (
      '<label for="fse">Lernfelder</label>' +
      '<input type="text" id="fse" value="' + esc(state.fields.join(', ')) + '" placeholder="z.B. Spanisch, Gitarre, Statistik">'
    ), [
      {
        label: 'Speichern', primary: true, onClick: function () {
          var v = $('fse').value;
          state.fields = v.split(',').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 3);
          save();
          maybeRefreshEnginePlan();
          closeModal();
          render();
          toast('Lernfelder gespeichert');
        }
      },
      { label: 'Abbrechen', onClick: closeModal }
    ]);
    setTimeout(function () { $('fse').focus(); }, 60);
  }

  /* Engine-Plan von heute frisch backen, wenn er noch unberührt ist (neue Lernfelder!) */
  function maybeRefreshEnginePlan() {
    var iso = today();
    var rec = state.days[iso];
    if (!rec || rec.plan.source !== 'engine' || !untouched(rec)) return;
    if (getTutorPlan(iso)) return;
    rec.plan = enginePlan(iso, totalDone());
    save();
  }

  /* ---------- Init ---------- */
  $('btnStatus').addEventListener('click', function () { copyText(statusText()); });
  $('btnBackup').addEventListener('click', backup);
  $('btnImport').addEventListener('click', function () { $('importFile').click(); });
  $('importFile').addEventListener('change', function (e) {
    if (e.target.files && e.target.files[0]) importBackup(e.target.files[0]);
    e.target.value = '';
  });
  $('btnFields').addEventListener('click', fieldsModal);

  render();
  if (!state.onboarded) onboardModal();
})();
