/* Comprueba numéricamente que las respuestas cargadas sean correctas.
   Uso: node tests/verificar.js */
const M = require('../js/math.js');
const C = require('../js/content.js');
const P = require('../js/plan.js');

let total = 0;
const fails = [];
const assert = (cond, label) => { total++; if (!cond) fails.push(label); };
const near = (a, b, tol = 1e-3) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a));

function sameOn(f, g) {
  const xs = M.SAMPLES.filter(x => isFinite(f(x)) && isFinite(g(x)) && Math.abs(f(x)) < 1e5);
  return xs.length >= 3 && xs.every(x => near(f(x), g(x)));
}

/* Respuesta correcta escrita como la escribiría la alumna */
function typed(ex) {
  if (ex.type === 'choice') return String(ex.ans);
  if (ex.type === 'set') return ex.ans.length ? ex.ans.join('; ') : 'ninguno';
  if (ex.type === 'point') return ex.ans.map(p => `(${p[0]}; ${p[1]})`).join(' ');
  return ex.type === 'prim' ? ex.ans + ' + c' : ex.ans;
}

function verify(ex, label) {
  assert(M.check(ex, typed(ex)).ok, label + ': no acepta su propia respuesta');
  if (ex.type === 'choice') assert(ex.ans >= 0 && ex.ans < ex.options.length, label + ': opción inválida');
  const v = ex.v;
  if (!v) return;
  const f = v.of && M.compile(v.of);
  const ans = () => M.compile(ex.ans);
  const d1 = x => M.deriv(f, x);
  const d2 = x => (f(x + 1e-4) - 2 * f(x) + f(x - 1e-4)) / 1e-8;
  switch (v.t) {
    case 'deriv': assert(sameOn(ans(), d1), label + ': derivada'); break;
    case 'int': assert(sameOn(x => M.deriv(ans(), x), f), label + ': integral'); break;
    case 'equal': assert(sameOn(ans(), f), label + ': igualdad'); break;
    case 'inv': assert(sameOn(x => f(ans()(x)), x => x), label + ': inversa'); break;
    case 'roots': ex.ans.forEach(a => assert(Math.abs(f(M.value(a))) < 1e-6, label + ': raíz ' + a)); break;
    case 'critx': ex.ans.forEach(a => assert(Math.abs(d1(M.value(a))) < 1e-4, label + ': crítico ' + a)); break;
    case 'inflx': ex.ans.forEach(a => assert(Math.abs(d2(M.value(a))) < 1e-3, label + ': inflexión ' + a)); break;
    case 'crit':
    case 'inflex': ex.ans.forEach(([a, b]) => {
      const x = M.value(a);
      assert(near(f(x), M.value(b)), label + ': ordenada en ' + a);
      assert(Math.abs((v.t === 'crit' ? d1 : d2)(x)) < 1e-3, label + ': derivada en ' + a);
    }); break;
    case 'tangent': { const a = M.value(v.at), m = d1(a); assert(sameOn(ans(), x => m * (x - a) + f(a)), label + ': tangente'); break; }
    case 'primv': assert(sameOn(x => M.deriv(ans(), x), f) && near(ans()(M.value(v.at)), M.value(v.val)), label + ': primitiva'); break;
    case 'area': assert(near(M.integrate(M.compile(v.f), M.value(v.a), M.value(v.b)), M.value(ex.ans)), label + ': área/definida'); break;
    default: assert(false, label + ': verificación desconocida ' + v.t);
  }
}

C.LESSONS.forEach(l => {
  M.compile(l.graph);
  if (l.graph2) M.compile(l.graph2);
  l.ex.forEach((e, i) => verify(e, `${l.id} #${i + 1}`));
});
C.STUDIES.forEach(s => { M.compile(s.f); s.steps.forEach((e, i) => verify(e, `${s.id} paso ${i + 1}`)); });
C.GENERATORS.forEach((g, i) => { for (let n = 0; n < 150; n++) { const e = g.make(); verify(e, `generador ${i} (${e.q})`); } });
C.FAMILIES.forEach(f => M.compile(f.f.replace(/\b[abc]\b/g, '(2)')));

/* Lectura de respuestas */
const v = s => M.value(s);
assert(v('-3/4') === -0.75, 'fracción');
assert(v('0,5') === 0.5, 'coma decimal');
assert(v('-2^2') === -4, 'signo y potencia');
assert(M.compile('2x(x+1)')(3) === 24, 'producto implícito');
assert(M.compile('|x-2|-3')(0) === -1, 'barras de módulo');
assert(near(M.compile('xe^x')(1), Math.E), 'x e^x');
assert(!M.check({ type: 'point', ans: [['sqrt(5/6)', '19/72'], ['-sqrt(5/6)', '19/72']] }, '(0,91; 0,26)').ok, 'pide los dos puntos');
assert(M.check({ type: 'point', ans: [['sqrt(5/6)', '19/72'], ['-sqrt(5/6)', '19/72']] }, '(-0,91; 0,26) (0,91; 0,26)').ok, 'acepta dos decimales');
assert(!M.check({ type: 'expr', ans: '2x' }, '2x+1').ok, 'rechaza incorrecta');
assert(!M.check({ type: 'prim', ans: 'ln(abs(x))' }, 'ln(x)').ok, 'exige módulo en ln');
assert(!M.check({ type: 'num', ans: '5' }, '4').ok, 'rechaza número');
assert(!M.check({ type: 'set', ans: ['-1', '1'] }, '1; 1').ok, 'rechaza repetidos');
['', '2+', 'hola', '(x', 'x)'].forEach(s => { let threw = false; try { M.parse(s); } catch (e) { threw = true; } assert(threw, 'debe avisar error en "' + s + '"'); });

/* Plan */
const dates = { fun: '2026-12-11', der: '2026-12-11', int: '2026-12-18' };
const plan = P.build(C.LESSONS, dates, {}, '2026-12-04');
const planned = plan.flatMap(d => d.lessons.map(l => l.id));
assert(planned.length === C.LESSONS.length && new Set(planned).size === C.LESSONS.length, 'plan reparte todas las lecciones');
plan.forEach(d => d.lessons.forEach(l => assert(d.date < dates[l.block], 'lección antes del examen: ' + l.id)));
const late = P.build(C.LESSONS, dates, {}, '2026-12-11').find(d => d.date === '2026-12-11');
assert(late.late && late.lessons.length > 0, 'plan avisa cuando el examen es hoy');

console.log(`${total - fails.length}/${total} comprobaciones correctas`);
if (fails.length) { console.log([...new Set(fails)].slice(0, 30).join('\n')); process.exit(1); }
