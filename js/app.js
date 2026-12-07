/* Pantallas de la aplicación. El avance se guarda en este dispositivo (localStorage). */
(function () {
  'use strict';
  const { BLOCKS, LESSONS, STUDIES, GENERATORS, CARDS, FAMILIES } = window.C;
  const KEY = 'mate-repaso-v1';
  const DEFAULT = { name: '', dates: { fun: '2026-12-11', der: '2026-12-11', int: '2026-12-18' }, done: {}, stats: {}, errors: {}, days: {}, sims: [], studies: {} };

  let S = load();
  function load() {
    try { return Object.assign(structuredClone(DEFAULT), JSON.parse(localStorage.getItem(KEY) || '{}')); }
    catch (e) { return structuredClone(DEFAULT); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sin almacenamiento: la app sigue */ } }

  const $ = (s, el = document) => el.querySelector(s);
  const app = $('#app');
  const today = () => P.toKey(new Date());
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const block = id => BLOCKS.find(b => b.id === id);
  const lesson = id => LESSONS.find(l => l.id === id);
  const fmt = k => P.toDate(k).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const el = html => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; };
  let timer = null;

  function keyOf(ex) { return ex.q + '|' + JSON.stringify(ex.ans); }
  function record(ex, blk, ok) {
    const s = S.stats[blk] = S.stats[blk] || { ok: 0, bad: 0 };
    s[ok ? 'ok' : 'bad']++;
    S.days[today()] = (S.days[today()] || 0) + 1;
    const k = keyOf(ex);
    if (ok) delete S.errors[k]; else S.errors[k] = { ex, blk, date: today() };
    save();
  }

  const placeholder = { num: 'Número. Ej: -3/4 o 0,91', expr: 'Expresión. Ej: (x+1)/(x-2)', prim: 'Primitiva. Ej: x^3/3 + c', set: 'Valores separados con ; Ej: -2; 2', point: 'Puntos. Ej: (1; 2) (-1; 2)' };
  const KEYS = ['x', '^', '√(', '(', ')', '/', 'ln(', 'e^(', '|', ';'];

  /* Tarjeta de un ejercicio. opts: {n, exam, onResult} */
  function exercise(ex, blk, opts = {}) {
    const card = el(`<div class="card ex">
      <div class="q">${opts.n ? `<span class="n">${opts.n}</span>` : ''}<div>${ex.q}</div></div>
      <div class="input"></div>
      <div class="actions">
        ${opts.exam ? '' : '<button class="primary chk">Corregir</button>'}
        ${!opts.exam && ex.hints && ex.hints.length ? '<button class="hint">Pista</button>' : ''}
        ${opts.exam ? '' : '<button class="solb" hidden>Ver solución</button>'}
      </div>
      <div class="hints"></div><div class="fb" role="status"></div></div>`);
    const input = $('.input', card), fb = $('.fb', card);
    let selected = '';
    if (ex.type === 'choice') {
      shuffle(ex.options.map((o, i) => [o, i])).forEach(([o, i]) => {
        const b = el(`<button class="opt">${esc(o)}</button>`);
        b.onclick = () => { selected = String(i); input.querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === b)); };
        input.appendChild(b);
      });
    } else {
      input.innerHTML = `<input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${placeholder[ex.type]}">
        <div class="keys">${KEYS.map(k => `<button type="button" tabindex="-1">${k}</button>`).join('')}</div><div class="preview"></div>`;
      const inp = $('input', input), pv = $('.preview', input);
      const preview = () => {
        pv.textContent = '';
        if ((ex.type !== 'expr' && ex.type !== 'prim' && ex.type !== 'num') || !inp.value.trim()) return;
        try { pv.textContent = 'Entiendo: ' + M.show(M.parse(inp.value.replace(/^\s*[yf](\(x\))?\s*=/i, '').replace(/\+\s*c\s*$/i, ''))); }
        catch (e) { pv.textContent = '…'; }
      };
      inp.oninput = preview;
      inp.onkeydown = e => { if (e.key === 'Enter' && !opts.exam) grade(); };
      input.querySelectorAll('.keys button').forEach(b => b.onclick = () => {
        const a = inp.selectionStart, z = inp.selectionEnd;
        inp.setRangeText(b.textContent, a, z, 'end'); inp.focus(); preview();
      });
    }
    const answer = () => (ex.type === 'choice' ? selected : $('input', input).value);
    let counted = false;
    function showSol() { fb.innerHTML += `<div class="sol"><b>Solución:</b> ${ex.sol || ''}</div>`; }
    function grade() {
      fb.className = 'fb';
      let res;
      try {
        if (ex.type === 'choice' && selected === '') throw new Error('Elegí una opción');
        res = M.check(ex, answer());
      } catch (e) { fb.className = 'fb warn'; fb.textContent = e.message; return; }
      if (!counted) { record(ex, blk, res.ok); counted = true; }
      else if (res.ok) { delete S.errors[keyOf(ex)]; save(); }
      fb.className = 'fb ' + (res.ok ? 'ok' : 'bad');
      fb.innerHTML = res.ok ? '✔ ¡Correcto!' : '✘ Todavía no. ' + (res.msg || 'Revisá y probá otra vez.');
      if (res.ok) showSol();
      const sb = $('.solb', card);
      if (sb) sb.hidden = res.ok;
      if (opts.onResult) opts.onResult(res.ok);
    }
    if (!opts.exam) {
      $('.chk', card).onclick = grade;
      $('.solb', card).onclick = () => { fb.innerHTML = ''; fb.className = 'fb'; showSol(); };
      const hb = $('.hint', card);
      let h = 0;
      if (hb) hb.onclick = () => { $('.hints', card).insertAdjacentHTML('beforeend', `<p>💡 ${ex.hints[h++]}</p>`); if (h >= ex.hints.length) hb.hidden = true; };
    }
    card.finish = () => {
      let ok = false, note = '';
      try { ok = M.check(ex, answer()).ok; } catch (e) { note = ' (sin respuesta válida)'; }
      record(ex, blk, ok);
      fb.className = 'fb ' + (ok ? 'ok' : 'bad');
      fb.innerHTML = (ok ? '✔ Correcto' : '✘ Incorrecto' + note);
      showSol();
      input.querySelectorAll('input,button').forEach(x => x.disabled = true);
      return ok;
    };
    return card;
  }

  function graphBox(parent, view) {
    const box = el(`<div class="graph"><canvas></canvas><div class="gbtn"><button data-z="0.7" aria-label="Acercar">＋</button><button data-z="1.4" aria-label="Alejar">－</button><button data-z="0">Centrar</button></div></div>`);
    parent.appendChild(box);
    const g = G.create($('canvas', box), { view });
    box.querySelectorAll('[data-z]').forEach(b => b.onclick = () => (+b.dataset.z ? g.zoom(+b.dataset.z) : g.reset()));
    return g;
  }

  const progress = (a, b) => `<div class="bar"><i style="width:${b ? Math.round(a / b * 100) : 0}%"></i></div>`;
  const lessonRow = l => `<a class="row ${S.done[l.id] ? 'done' : ''}" href="#tema/${l.id}"><span class="tick">${S.done[l.id] ? '✔' : block(l.block).icon}</span><span>${l.title}<small>${block(l.block).name} · ${l.about}</small></span></a>`;

  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const searchBox = () => '<input type="search" id="q" class="search" placeholder="🔎 Buscá un tema, ej: composición" autocomplete="off"><div id="qres"></div>';
  function wireSearch() {
    const q = $('#q'), r = $('#qres');
    q.oninput = () => {
      const words = norm(q.value).split(/\s+/).filter(Boolean);
      if (!words.length) { r.innerHTML = ''; return; }
      const hits = LESSONS.filter(l => { const hay = norm(l.title + ' ' + l.kw + ' ' + l.about); return words.every(w => hay.includes(w)); });
      r.innerHTML = hits.length ? hits.map(lessonRow).join('') : '<p class="muted">No encontré ese tema. Probá con otra palabra o mirá la lista de abajo.</p>';
    };
  }
  function blockCard(b) {
    const ls = LESSONS.filter(l => l.block === b.id), n = ls.filter(l => S.done[l.id]).length, nxt = ls.find(l => !S.done[l.id]);
    return `<a class="bcard" href="#temas/${b.id}"><span class="bic">${b.icon}</span><span class="bt"><b>${b.name}</b><small>${n} de ${ls.length} lecciones · ${nxt ? 'sigue: ' + nxt.title : '¡completo! 🎉'}</small>${progress(n, ls.length)}</span><span class="go">›</span></a>`;
  }

  const views = {
    inicio() {
      const t = today(), days = P.build(LESSONS, S.dates, S.done, t), now = days.find(d => d.date === t);
      const nDone = LESSONS.filter(l => S.done[l.id]).length;
      const exams = BLOCKS.map(b => {
        const n = P.diffDays(t, S.dates[b.id]);
        return `<div class="stat"><b>${n < 0 ? '—' : n}</b><span>${n === 0 ? '¡hoy!' : n < 0 ? 'ya pasó' : 'días'} · ${b.name}</span></div>`;
      }).join('');
      app.innerHTML = `<h1>¡Hola${S.name ? ', ' + esc(S.name) : ''}! 👋</h1><p class="muted">${fmt(t)}</p>
        <div class="stats">${exams}</div>
        <h2>¿Qué querés estudiar?</h2>
        ${searchBox()}
        ${BLOCKS.map(blockCard).join('')}
        <div class="card"><b>Avance total: ${nDone} de ${LESSONS.length} lecciones</b>${progress(nDone, LESSONS.length)}</div>
        <h2>Plan sugerido para hoy</h2>
        <p class="muted">Es una guía: podés estudiar cualquier otro tema desde arriba cuando quieras.</p>
        ${now.late ? '<p class="fb warn">Hay un examen muy cerca: priorizá los ejercicios resueltos y los de tu evaluación.</p>' : ''}
        ${now.exams.length ? `<p class="fb warn">📝 Hoy rendís ${now.exams.map(b => block(b).name).join(' y ')}. Repasá las tarjetas y confiá en lo practicado.</p>` : ''}
        ${now.review.map(b => `<a class="row" href="#simulacro/${b}"><span class="tick">⏱</span><span>Simulacro de ${block(b).name}<small>y repaso de tus errores</small></span></a>`).join('')}
        ${now.lessons.map(lessonRow).join('') || (now.review.length || now.exams.length ? '' : '<p>No quedan lecciones para hoy. Podés practicar o repasar errores.</p>')}
        <h2>Atajos</h2>
        <div class="grid">
          <a class="tile" href="#estudio"><b>🔍 Estudio guiado</b><span>Incluye tu evaluación</span></a>
          <a class="tile" href="#tarjetas"><b>🃏 Tarjetas</b><span>Fórmulas de memoria</span></a>
          <a class="tile" href="#errores"><b>📕 Mis errores</b><span>${Object.keys(S.errors).length} para repasar</span></a>
          <a class="tile" href="#panel"><b>👪 Resumen y ajustes</b><span>Fechas y avance</span></a>
        </div>`;
      wireSearch();
    },

    plan() {
      const t = today(), days = P.build(LESSONS, S.dates, S.done, t);
      app.innerHTML = `<h1>Plan de estudio</h1><p class="muted">Se reacomoda solo según lo que completes y las <a href="#panel">fechas de examen</a>.</p>` +
        days.map(d => `<section class="day ${d.date === t ? 'today' : ''}"><h2>${d.date === t ? 'Hoy · ' : ''}${fmt(d.date)}</h2>
          ${d.exams.length ? `<p class="exam">📝 Examen: ${d.exams.map(b => block(b).name).join(' y ')}</p>` : ''}
          ${d.review.map(b => `<a class="row" href="#simulacro/${b}"><span class="tick">⏱</span><span>Simulacro y errores<small>${block(b).name}</small></span></a>`).join('')}
          ${d.lessons.map(lessonRow).join('')}
          ${!d.exams.length && !d.review.length && !d.lessons.length ? '<p class="muted">Repaso libre: tarjetas y errores.</p>' : ''}</section>`).join('');
    },

    temas(blk) {
      if (blk && !block(blk)) blk = '';
      app.innerHTML = `<h1>Elegí un tema para estudiar</h1>
        <div class="chips"><a href="#temas" class="${blk ? '' : 'sel'}">Todos</a>${BLOCKS.map(b => `<a href="#temas/${b.id}" class="${blk === b.id ? 'sel' : ''}">${b.icon} ${b.name}</a>`).join('')}</div>
        ${searchBox()}` + BLOCKS.filter(b => !blk || b.id === blk).map(b => {
        const ls = LESSONS.filter(l => l.block === b.id), n = ls.filter(l => S.done[l.id]).length;
        return `<h2>${b.name} <small class="muted">${n}/${ls.length}</small></h2>${progress(n, ls.length)}${ls.map(lessonRow).join('')}`;
      }).join('');
      wireSearch();
    },

    tema(id) {
      const l = lesson(id);
      if (!l) return views.temas();
      const mates = LESSONS.filter(x => x.block === l.block), pos = mates.indexOf(l) + 1;
      const idx = LESSONS.indexOf(l), prev = LESSONS[idx - 1], next = LESSONS[idx + 1];
      const lbl = x => (x.block !== l.block ? block(x.block).name + ': ' : '') + x.title;
      app.innerHTML = `<p><a href="#temas/${l.block}">← Todas las lecciones de ${block(l.block).name}</a></p>
        <p class="muted">${block(l.block).name} · lección ${pos} de ${mates.length}</p>
        <div class="chips strip" aria-label="Lecciones de ${block(l.block).name}">${mates.map((x, i) => `<a href="#tema/${x.id}" title="${esc(x.title)}" class="${x.id === id ? 'sel' : ''} ${S.done[x.id] ? 'dn' : ''}">${S.done[x.id] ? '✔' : i + 1}</a>`).join('')}</div>
        <h1>${l.title}</h1>
        <div class="card"><h3>La idea</h3>${l.idea}</div>
        <div class="card example"><h3>Ejemplo resuelto</h3>${l.example}</div>
        <div class="card warnbox"><h3>Errores típicos</h3><ul>${l.errors.map(e => `<li>${e}</li>`).join('')}</ul></div>
        <h2>Gráfico</h2><div id="g"></div><h2>Practicá</h2><div id="exs"></div><div id="more"></div>
        <button class="primary wide" id="done"></button><div id="after"></div>
        ${l.rel.length ? `<h2>🔗 Te puede servir</h2>${l.rel.map(([rid, txt]) => `<a class="row" href="#tema/${rid}"><span class="tick">${block(lesson(rid).block).icon}</span><span>${lesson(rid).title}<small>${txt}</small></span></a>`).join('')}` : ''}
        <div class="pn">${prev ? `<a class="btn ghost" href="#tema/${prev.id}">← ${lbl(prev)}</a>` : ''}${next ? `<a class="btn" href="#tema/${next.id}">${lbl(next)} →</a>` : ''}</div>
        <p class="center"><a href="#temas">Ver todos los temas</a></p>`;
      const g = graphBox($('#g'));
      const curves = [{ f: M.compile(l.graph) }];
      if (l.graph2) curves.push({ f: M.compile(l.graph2), color: '--accent2' });
      g.set(curves);
      l.ex.forEach((ex, i) => $('#exs').appendChild(exercise(ex, l.block, { n: i + 1 })));
      const gens = GENERATORS.filter(x => x.lesson === id);
      if (gens.length) {
        const b = el('<button class="wide">🎲 Otro ejercicio parecido</button>');
        b.onclick = () => $('#exs').appendChild(exercise(gens[Math.floor(Math.random() * gens.length)].make(), l.block));
        $('#more').appendChild(b);
      }
      const d = $('#done');
      const paint = () => { d.textContent = S.done[id] ? '✔ Lección completada (tocar para desmarcar)' : 'Marcar lección como completada'; };
      d.onclick = () => {
        if (S.done[id]) delete S.done[id]; else S.done[id] = today();
        save(); paint();
        $('#after').innerHTML = S.done[id] && next ? `<div class="fb ok">🎉 ¡Muy bien! Lección completada.<br><a class="btn wide" href="#tema/${next.id}">Seguir con: ${esc(lbl(next))} →</a></div>` : '';
      };
      paint();
    },

    estudio(id) {
      const s = STUDIES.find(x => x.id === id);
      if (!s) {
        app.innerHTML = '<h1>Estudio guiado de funciones</h1><p>Resolvé en papel y cargá cada paso. El gráfico aparece al final.</p>' +
          STUDIES.map(x => `<a class="row" href="#estudio/${x.id}"><span class="tick">${S.studies[x.id] ? '✔' : '🔍'}</span><span>${x.title}<small>${x.html}</small></span></a>`).join('');
        return;
      }
      app.innerHTML = `<p><a href="#estudio">← Estudios</a></p><h1>${s.title}</h1><p class="big">${s.html}</p><div id="steps"></div><div id="end"></div>`;
      let i = 0;
      const next = () => {
        if (i >= s.steps.length) {
          S.studies[s.id] = today(); save();
          $('#end').innerHTML = '<h2>🎉 ¡Estudio completo! Compará con tu gráfico</h2>';
          graphBox($('#end'), s.view).set([{ f: M.compile(s.f) }]);
          return;
        }
        let advanced = false;
        const go = () => { if (advanced) return; advanced = true; skip.hidden = true; i++; next(); };
        const card = exercise(s.steps[i], 'der', { n: i + 1, onResult: ok => { if (ok) go(); } });
        const skip = el('<button>Ver solución y seguir</button>');
        skip.onclick = () => { $('.fb', card).innerHTML = `<div class="sol"><b>Solución:</b> ${s.steps[+card.dataset.i].sol}</div>`; go(); };
        card.dataset.i = i;
        $('.actions', card).appendChild(skip);
        $('#steps').appendChild(card);
      };
      next();
    },

    grafico() {
      app.innerHTML = `<h1>Graficador</h1>
        <label>Familia <select id="fam">${FAMILIES.map((f, i) => `<option value="${i}">${f.name}</option>`).join('')}<option value="free">Escribir mi función</option></select></label>
        <p id="formula" class="big"></p><div id="sl"></div>
        <label id="freeL" hidden>f(x) = <input id="free" type="text" value="(x^2-9)/(x+4)" autocapitalize="off" spellcheck="false"></label>
        <label class="chkl"><input type="checkbox" id="dv"> Mostrar la derivada (línea punteada)</label>
        <div id="g"></div><p class="muted">Arrastrá el gráfico para moverlo.</p>`;
      const g = graphBox($('#g'));
      let p = [];
      function draw() {
        const v = $('#fam').value;
        const src = v === 'free' ? $('#free').value : FAMILIES[v].f.replace(/\b([abc])\b/g, (m, k) => '(' + p['abc'.indexOf(k)] + ')');
        try {
          const f = M.compile(src);
          $('#formula').textContent = 'y = ' + M.show(M.parse(src));
          const c = [{ f }];
          if ($('#dv').checked) c.push({ f: x => M.deriv(f, x), color: '--accent2', dash: true });
          g.set(c);
        } catch (e) { $('#formula').textContent = e.message; }
      }
      function sliders() {
        const v = $('#fam').value;
        $('#freeL').hidden = v !== 'free';
        $('#sl').innerHTML = '';
        if (v !== 'free') {
          const fam = FAMILIES[v];
          p = fam.def.slice();
          'abc'.split('').forEach((k, i) => {
            if (!new RegExp('\\b' + k + '\\b').test(fam.f)) return;
            const row = el(`<label class="slider"><span>${k} = <b>${p[i]}</b></span><input type="range" min="-6" max="6" step="0.5" value="${p[i]}"></label>`);
            $('input', row).oninput = e => { p[i] = +e.target.value; $('b', row).textContent = p[i]; draw(); };
            $('#sl').appendChild(row);
          });
          $('#sl').insertAdjacentHTML('afterbegin', `<p class="muted">Modelo: ${fam.f.replace(/\*/g, '·')}</p>`);
        }
        draw();
      }
      $('#fam').onchange = sliders; $('#free').oninput = draw; $('#dv').onchange = draw;
      sliders();
    },

    tarjetas(blk) {
      const deck = shuffle(CARDS.filter(c => !blk || c[0] === blk));
      let i = 0, flipped = false;
      app.innerHTML = `<h1>Tarjetas</h1><div class="chips"><a href="#tarjetas" class="${blk ? '' : 'sel'}">Todas</a>${BLOCKS.map(b => `<a href="#tarjetas/${b.id}" class="${blk === b.id ? 'sel' : ''}">${b.name}</a>`).join('')}</div>
        <button class="flash" id="fc"></button><p class="muted" id="cnt"></p>
        <div class="actions"><button id="again">La repaso de nuevo</button><button class="primary" id="know">La sé ✔</button></div>`;
      const paint = () => {
        const fc = $('#fc');
        if (i >= deck.length) { fc.textContent = '🎉 ¡Terminaste el mazo!'; $('#cnt').textContent = ''; return; }
        fc.textContent = deck[i][flipped ? 2 : 1]; fc.classList.toggle('back', flipped);
        $('#cnt').textContent = `Quedan ${deck.length - i}. Pensá la respuesta y tocá la tarjeta.`;
      };
      $('#fc').onclick = () => { flipped = !flipped; paint(); };
      $('#know').onclick = () => { if (i < deck.length) { i++; flipped = false; paint(); } };
      $('#again').onclick = () => { if (i < deck.length) { deck.push(deck[i]); i++; flipped = false; paint(); } };
      paint();
    },

    simulacro(pre) {
      app.innerHTML = `<h1>Simulacro</h1><p>8 ejercicios, 60 minutos, sin pistas. Tené papel y lápiz.</p>
        <div class="card">${BLOCKS.map(b => `<label class="chkl"><input type="checkbox" value="${b.id}" ${!pre || pre === b.id ? 'checked' : ''}> ${b.name}</label>`).join('')}
        <button class="primary wide" id="go">Empezar</button></div><div id="sim"></div>`;
      $('#go').onclick = () => {
        const sel = [...app.querySelectorAll('input[type=checkbox]:checked')].map(x => x.value);
        if (!sel.length) return;
        const fixed = shuffle(LESSONS.filter(l => sel.includes(l.block)).flatMap(l => l.ex.map(ex => ({ ex, blk: l.block })))).slice(0, 6);
        const gens = shuffle(GENERATORS.filter(g => sel.includes(g.block))).slice(0, 2).map(g => ({ ex: g.make(), blk: g.block }));
        const items = shuffle(fixed.concat(gens));
        $('.card', app).remove();
        const sim = $('#sim');
        sim.innerHTML = '<div class="clock" id="clk"></div><div id="list"></div><button class="primary wide" id="end">Entregar</button>';
        const cards = items.map((it, i) => { const c = exercise(it.ex, it.blk, { n: i + 1, exam: true }); $('#list').appendChild(c); return c; });
        const limit = Date.now() + 60 * 60000;
        const finish = () => {
          clearInterval(timer);
          const ok = cards.filter(c => c.finish()).length;
          const nota = Math.round(ok / cards.length * 100) / 10;
          S.sims.push({ date: today(), blocks: sel, ok, total: cards.length }); save();
          $('#clk').innerHTML = `Resultado: ${ok}/${cards.length} · nota orientativa ${String(nota).replace('.', ',')}`;
          $('#end').remove(); window.scrollTo(0, 0);
        };
        const tick = () => {
          const s = Math.max(0, Math.round((limit - Date.now()) / 1000));
          $('#clk').textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
          if (!s) finish();
        };
        $('#end').onclick = finish;
        tick(); timer = setInterval(tick, 1000);
      };
    },

    errores() {
      const list = Object.values(S.errors);
      app.innerHTML = `<h1>Mis errores</h1><p>${list.length ? 'Resolvelos bien y desaparecen de la lista.' : '¡No hay errores pendientes! 🎉'}</p><div id="exs"></div>`;
      list.forEach(e => $('#exs').appendChild(exercise(e.ex, e.blk)));
    },

    panel() {
      const nDone = LESSONS.filter(l => S.done[l.id]).length;
      const rows = BLOCKS.map(b => {
        const s = S.stats[b.id] || { ok: 0, bad: 0 }, n = s.ok + s.bad;
        const ls = LESSONS.filter(l => l.block === b.id);
        return { name: b.name, done: ls.filter(l => S.done[l.id]).length, total: ls.length, n, pct: n ? Math.round(s.ok / n * 100) : null };
      });
      const summary = [`Resumen de estudio (${fmt(today())})`, `Lecciones: ${nDone}/${LESSONS.length}`]
        .concat(rows.map(r => `${r.name}: ${r.done}/${r.total} lecciones, ${r.n} ejercicios${r.pct === null ? '' : ', ' + r.pct + '% de aciertos'}`),
          [`Errores pendientes: ${Object.keys(S.errors).length}`, `Hoy resolvió: ${S.days[today()] || 0} ejercicios`],
          S.sims.slice(-3).map(s => `Simulacro ${s.date}: ${s.ok}/${s.total}`)).join('\n');
      app.innerHTML = `<h1>Resumen y ajustes</h1>
        <div class="card"><table class="tbl"><tr><th>Tema</th><th>Lecciones</th><th>Ejercicios</th><th>Aciertos</th></tr>
          ${rows.map(r => `<tr><td>${r.name}</td><td>${r.done}/${r.total}</td><td>${r.n}</td><td>${r.pct === null ? '—' : r.pct + '%'}</td></tr>`).join('')}</table>
          <textarea readonly rows="9">${esc(summary)}</textarea><button class="primary wide" id="copy">Copiar resumen para enviar</button></div>
        <div class="card"><h3>Nombre</h3><input type="text" id="name" value="${esc(S.name)}" placeholder="¿Cómo te llamás?">
          <h3>Fechas de examen</h3>${BLOCKS.map(b => `<label class="date">${b.name}<input type="date" data-b="${b.id}" value="${S.dates[b.id]}"></label>`).join('')}</div>
        <button class="wide" id="reset">Borrar todo mi avance</button>`;
      $('#copy').onclick = e => {
        const done = () => { e.target.textContent = '✔ Copiado'; };
        if (navigator.clipboard) navigator.clipboard.writeText(summary).then(done, () => $('textarea').select()); else $('textarea').select();
      };
      $('#name').onchange = e => { S.name = e.target.value.trim(); save(); };
      app.querySelectorAll('[data-b]').forEach(i => i.onchange = () => { if (i.value) { S.dates[i.dataset.b] = i.value; save(); } });
      $('#reset').onclick = () => { if (confirm('¿Borrar todo el avance de este dispositivo?')) { S = structuredClone(DEFAULT); save(); views.panel(); } };
    }
  };

  function route() {
    clearInterval(timer);
    const [name, arg] = location.hash.slice(1).split('/');
    const v = Object.prototype.hasOwnProperty.call(views, name) ? name : 'inicio';
    views[v](arg);
    const tab = { tema: 'temas', estudio: 'temas', tarjetas: 'inicio', errores: 'inicio', panel: 'inicio' }[v] || v;
    document.querySelectorAll('nav a').forEach(a => a.classList.toggle('sel', a.getAttribute('href') === '#' + tab));
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
})();
