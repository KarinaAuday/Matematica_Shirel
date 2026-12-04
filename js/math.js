/* Motor matemático: interpreta expresiones escritas por la alumna y corrige respuestas.
   No usa eval: tiene su propio analizador. Funciona en el navegador y en Node. */
(function (root) {
  'use strict';

  const FUNCS = {
    sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp,
    sin: Math.sin, cos: Math.cos, tan: Math.tan
  };
  const ALIAS = { raiz: 'sqrt', sen: 'sin' };
  const CONSTS = { e: Math.E, pi: Math.PI };
  const NAMES = Object.keys(FUNCS).concat(Object.keys(ALIAS), Object.keys(CONSTS), ['x'])
    .sort((a, b) => b.length - a.length);

  function normalize(s) {
    return String(s).toLowerCase()
      .replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/÷/g, '/')
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4')
      .replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/raíz/g, 'raiz')
      .replace(/,/g, '.');
  }

  function tokenize(src) {
    const s = normalize(src);
    const out = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.]/.test(c)) {
        const m = /^(\d+(\.\d*)?|\.\d+)/.exec(s.slice(i));
        if (!m) throw new Error('Hay un número mal escrito');
        out.push({ t: 'num', v: parseFloat(m[0]) }); i += m[0].length; continue;
      }
      if ('+-*/^()|'.includes(c)) { out.push({ t: c }); i++; continue; }
      const name = NAMES.find(n => s.startsWith(n, i));
      if (!name) throw new Error('No reconozco "' + c + '"');
      const real = ALIAS[name] || name;
      if (FUNCS[real]) out.push({ t: 'fn', v: real });
      else if (real === 'x') out.push({ t: 'x' });
      else out.push({ t: 'const', v: real });
      i += name.length;
    }
    return out;
  }

  function parse(src) {
    const tk = tokenize(src);
    if (!tk.length) throw new Error('Escribí una respuesta');
    let p = 0, bars = 0;
    const peek = () => tk[p] && tk[p].t;
    const expect = t => {
      if (peek() !== t) throw new Error(t === ')' ? 'Falta cerrar un paréntesis' : 'Falta cerrar el módulo |');
      p++;
    };
    const startsFactor = () => {
      const t = peek();
      return t === 'num' || t === 'x' || t === 'const' || t === 'fn' || t === '(' || (t === '|' && bars === 0);
    };
    function expr() {
      let n = term();
      while (peek() === '+' || peek() === '-') { const op = tk[p++].t; n = { op, a: n, b: term() }; }
      return n;
    }
    function term() {
      let n = unary();
      for (;;) {
        if (peek() === '*' || peek() === '/') { const op = tk[p++].t; n = { op, a: n, b: unary() }; }
        else if (startsFactor()) n = { op: '*', a: n, b: power() };
        else return n;
      }
    }
    function unary() {
      if (peek() === '-') { p++; return { op: 'neg', a: unary() }; }
      if (peek() === '+') { p++; return unary(); }
      return power();
    }
    function power() {
      const base = primary();
      if (peek() === '^') { p++; return { op: '^', a: base, b: unary() }; }
      return base;
    }
    function primary() {
      const t = tk[p++];
      if (!t) throw new Error('La expresión está incompleta');
      if (t.t === 'num') return { op: 'num', v: t.v };
      if (t.t === 'x') return { op: 'x' };
      if (t.t === 'const') return { op: 'const', v: t.v };
      if (t.t === '(') { const n = expr(); expect(')'); return n; }
      if (t.t === '|') { bars++; const n = expr(); expect('|'); bars--; return { op: 'fn', v: 'abs', a: n }; }
      if (t.t === 'fn') {
        if (peek() === '(') { p++; const n = expr(); expect(')'); return { op: 'fn', v: t.v, a: n }; }
        return { op: 'fn', v: t.v, a: power() };
      }
      throw new Error('Revisá el signo "' + t.t + '"');
    }
    const tree = expr();
    if (p < tk.length) throw new Error('Sobra algo al final (¿un paréntesis de más?)');
    return tree;
  }

  function evalTree(n, x) {
    switch (n.op) {
      case 'num': return n.v;
      case 'x': return x;
      case 'const': return CONSTS[n.v];
      case 'neg': return -evalTree(n.a, x);
      case '+': return evalTree(n.a, x) + evalTree(n.b, x);
      case '-': return evalTree(n.a, x) - evalTree(n.b, x);
      case '*': return evalTree(n.a, x) * evalTree(n.b, x);
      case '/': { const d = evalTree(n.b, x); return d === 0 ? NaN : evalTree(n.a, x) / d; }
      case '^': return Math.pow(evalTree(n.a, x), evalTree(n.b, x));
      case 'fn': return FUNCS[n.v](evalTree(n.a, x));
    }
    return NaN;
  }

  function show(n) {
    const wrap = m => (['+', '-', '*', '/', 'neg'].includes(m.op) ? '(' + show(m) + ')' : show(m));
    switch (n.op) {
      case 'num': return String(n.v).replace('.', ',');
      case 'x': return 'x';
      case 'const': return n.v === 'pi' ? 'π' : n.v;
      case 'neg': return '−' + wrap(n.a);
      case '+': return show(n.a) + ' + ' + show(n.b);
      case '-': return show(n.a) + ' − ' + (['+', '-'].includes(n.b.op) ? '(' + show(n.b) + ')' : show(n.b));
      case '*': return wrap(n.a) + '·' + wrap(n.b);
      case '/': return wrap(n.a) + ' / ' + wrap(n.b);
      case '^': return wrap(n.a) + '^' + wrap(n.b);
      case 'fn': return (n.v === 'sqrt' ? '√' : n.v) + '(' + show(n.a) + ')';
    }
    return '?';
  }

  function compile(src) { const t = parse(src); return x => evalTree(t, x); }
  function value(src) {
    const v = compile(src)(NaN);
    if (!isFinite(v)) throw new Error('Escribí un número (sin x)');
    return v;
  }

  const SAMPLES = [-12.7, -7.3, -4.7, -2.9, -1.7, -0.6, -0.27, 0.35, 0.8, 1.3, 2.2, 2.7, 3.6, 5.1, 7.4, 9.9, 12.5, 20.3];
  const close = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
  const nearNum = (u, a) => Math.abs(u - a) <= Math.max(0.006, 0.0005 * Math.abs(a));

  function sameFunction(user, target, upToConstant) {
    const u = compile(user), t = compile(target);
    let used = 0, k = null;
    for (const x of SAMPLES) {
      const tv = t(x);
      if (!isFinite(tv) || Math.abs(tv) > 1e9) continue;
      const uv = u(x);
      if (!isFinite(uv)) return false;
      if (upToConstant) {
        if (k === null) k = uv - tv;
        if (!close(uv - tv, k) && Math.abs(uv - tv - k) > 1e-6) return false;
      } else if (!close(uv, tv)) return false;
      used++;
    }
    return used >= 4;
  }

  function splitList(s) { return String(s).split(';').map(v => v.trim()).filter(Boolean); }

  function matchAll(user, target, same) {
    if (user.length !== target.length) return false;
    const left = target.slice();
    return user.every(u => {
      const i = left.findIndex(t => same(u, t));
      if (i < 0) return false;
      left.splice(i, 1);
      return true;
    });
  }

  /* Contenido de cada paréntesis exterior: "(1; 2) (3; ln(2))" → ["1; 2", "3; ln(2)"] */
  function groups(s) {
    const out = [];
    let depth = 0, start = 0;
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '(') { if (!depth++) start = i + 1; }
      else if (s[i] === ')' && depth && !--depth) out.push(s.slice(start, i));
    }
    return out;
  }

  /* Devuelve {ok, msg}. Lanza Error si la respuesta no se puede interpretar. */
  function check(ex, answer) {
    const raw = String(answer).trim();
    if (ex.type === 'choice') return { ok: Number(raw) === ex.ans };
    if (!raw) throw new Error('Escribí una respuesta');
    const none = /^(no|ninguno|ninguna|no tiene|vac[ií]o)$/i.test(raw);
    if (ex.type === 'num') return { ok: nearNum(value(raw), value(ex.ans)) };
    if (ex.type === 'expr') return { ok: sameFunction(raw.replace(/^\s*[yf](\(x\))?\s*=/i, ''), ex.ans, false) };
    if (ex.type === 'prim') {
      const body = raw.replace(/^\s*[yf](\(x\))?\s*=/i, '').replace(/\+\s*c\s*$/i, '');
      return { ok: sameFunction(body, ex.ans, true) };
    }
    if (ex.type === 'set') {
      if (none) return { ok: ex.ans.length === 0 };
      const u = splitList(raw).map(value), t = ex.ans.map(value);
      const ok = matchAll(u, t, nearNum);
      const msg = !ok && u.length < t.length && u.every(v => t.some(w => nearNum(v, w))) ? 'Vas bien, pero faltan valores.' : '';
      return { ok, msg };
    }
    if (ex.type === 'point') {
      if (none) return { ok: ex.ans.length === 0 };
      const found = groups(raw);
      if (!found.length) throw new Error('Escribí cada punto así: (x; y)');
      const u = found.map(f => {
        const parts = f.split(';');
        if (parts.length !== 2) throw new Error('Escribí cada punto así: (x; y)');
        return parts.map(value);
      });
      const t = ex.ans.map(pt => pt.map(value));
      const same = (a, b) => nearNum(a[0], b[0]) && nearNum(a[1], b[1]);
      const ok = matchAll(u, t, same);
      const msg = !ok && u.length < t.length && u.every(v => t.some(w => same(v, w))) ? 'Ese punto está bien, pero falta al menos otro.' : '';
      return { ok, msg };
    }
    throw new Error('Tipo de ejercicio desconocido');
  }

  const deriv = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
  function integrate(f, a, b, n = 20000) {
    const h = (b - a) / n;
    let s = 0;
    for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h);
    return s * h;
  }

  const api = { parse, compile, value, show, check, sameFunction, deriv, integrate, SAMPLES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.M = api;
})(typeof window !== 'undefined' ? window : globalThis);
