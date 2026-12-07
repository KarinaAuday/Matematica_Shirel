/* Contenidos: lecciones, ejercicios, estudios guiados y tarjetas.
   Cada ejercicio con "v" se comprueba automáticamente en tests/verificar.js. */
(function (root) {
  'use strict';

  const F = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const R = a => `√<span class="rad">${a}</span>`;
  const num = (q, ans, hints, sol, v) => ({ type: 'num', q, ans, hints, sol, v });
  const expr = (q, ans, hints, sol, v) => ({ type: 'expr', q, ans, hints, sol, v });
  const prim = (q, ans, hints, sol, v) => ({ type: 'prim', q, ans, hints, sol, v });
  const set = (q, ans, hints, sol, v) => ({ type: 'set', q, ans, hints, sol, v });
  const point = (q, ans, hints, sol, v) => ({ type: 'point', q, ans, hints, sol, v });
  const choice = (q, options, ans, sol) => ({ type: 'choice', q, options, ans, hints: [], sol });

  const BLOCKS = [
    { id: 'fun', name: 'Funciones', icon: 'ƒ' },
    { id: 'der', name: 'Derivadas', icon: '∂' },
    { id: 'int', name: 'Integrales', icon: '∫' }
  ];

  const LESSONS = [
    /* ───────────── FUNCIONES ───────────── */
    {
      id: 'fun-clasif', block: 'fun', title: 'Inyectiva, sobreyectiva y biyectiva',
      idea: `<p>Una función asigna a cada x del <b>dominio</b> un único valor y. El <b>codominio</b> es el conjunto de llegada; la <b>imagen</b> son los valores que realmente se alcanzan.</p>
        <ul><li><b>Inyectiva:</b> x distintas dan y distintas. Una recta horizontal corta el gráfico como mucho una vez.</li>
        <li><b>Sobreyectiva:</b> imagen = codominio. Se alcanzan todos los valores de llegada.</li>
        <li><b>Biyectiva:</b> inyectiva y sobreyectiva a la vez. Solo así tiene inversa.</li></ul>`,
      example: `<p>f: ℝ → ℝ, f(x) = x². No es inyectiva porque f(2) = f(−2) = 4. No es sobreyectiva porque nunca da negativos.</p>
        <p>Restringida a f: [0; +∞) → [0; +∞) sí es <b>biyectiva</b>.</p>`,
      errors: ['Olvidar mirar el dominio y el codominio: la misma fórmula puede cambiar de clasificación.', 'Confundir imagen con codominio.'],
      graph: 'x^2',
      ex: [
        choice('f: ℝ → ℝ, f(x) = 3x − 1 es…', ['Solo inyectiva', 'Solo sobreyectiva', 'Biyectiva', 'Ninguna'], 2, 'Una recta no horizontal pasa una sola vez por cada altura y alcanza todos los reales.'),
        choice('f: ℝ → ℝ, f(x) = x² − 4 es…', ['Inyectiva', 'Sobreyectiva', 'Biyectiva', 'Ni inyectiva ni sobreyectiva'], 3, 'Es una parábola: repite alturas y su imagen es [−4; +∞).'),
        choice('f: ℝ → (0; +∞), f(x) = eˣ es…', ['Solo inyectiva', 'Solo sobreyectiva', 'Biyectiva', 'Ninguna'], 2, 'Es siempre creciente y su imagen coincide con el codominio (0; +∞).'),
        choice('f: ℝ → ℝ, f(x) = x³ − 4x es…', ['Solo inyectiva', 'Solo sobreyectiva', 'Biyectiva', 'Ninguna'], 1, 'Corta al eje x tres veces (no es inyectiva), pero va de −∞ a +∞ (sobreyectiva).')
      ]
    },
    {
      id: 'fun-inversa', block: 'fun', title: 'Función inversa',
      idea: `<p>La inversa f⁻¹ “deshace” lo que hace f. Para hallarla:</p>
        <ol><li>Escribí y = f(x).</li><li>Despejá x.</li><li>Intercambiá x por y.</li></ol>
        <p>El dominio de f⁻¹ es la imagen de f. Los gráficos son simétricos respecto de y = x.</p>`,
      example: `<p>f(x) = 2x + 6 → y = 2x + 6 → x = ${F('y − 6', 2)} → <b>f⁻¹(x) = ${F('x − 6', 2)}</b></p>`,
      errors: ['Escribir f⁻¹(x) como 1/f(x): no es lo mismo.', 'No restringir el dominio cuando la función no es inyectiva.'],
      graph: '2x+6',
      ex: [
        expr('Hallá la inversa de f(x) = 4x − 8.', 'x/4+2', ['Despejá x en y = 4x − 8.'], 'x = (y + 8)/4, entonces f⁻¹(x) = x/4 + 2.', { t: 'inv', of: '4x-8' }),
        expr(`Hallá la inversa de f(x) = ${F('x + 1', 'x − 2')}.`, '(2x+1)/(x-1)', ['Pasá multiplicando: y(x − 2) = x + 1.', 'Juntá los términos con x y sacá factor común.'], 'yx − x = 2y + 1 → x = (2y + 1)/(y − 1).', { t: 'inv', of: '(x+1)/(x-2)' }),
        expr('Hallá la inversa de f(x) = eˣ + 3.', 'ln(x-3)', ['Primero restá 3 y después aplicá ln.'], 'y − 3 = eˣ → x = ln(y − 3).', { t: 'inv', of: 'e^x+3' })
      ]
    },
    {
      id: 'fun-lincuad', block: 'fun', title: 'Función lineal y cuadrática',
      idea: `<p><b>Lineal:</b> y = mx + b. m es la pendiente, b la ordenada al origen. Raíz: x = −b/m.</p>
        <p><b>Cuadrática</b>, tres formas:</p>
        <ul><li>Polinómica: y = ax² + bx + c</li><li>Canónica: y = a(x − h)² + k, vértice (h; k)</li><li>Factorizada: y = a(x − x₁)(x − x₂)</li></ul>
        <p>Vértice: x<sub>v</sub> = ${F('−b', '2a')}. Raíces: x = ${F('−b ± ' + R('b² − 4ac'), '2a')}. Dominio: ℝ.</p>
        <p>Para graficar: raíces, ordenada al origen, vértice, eje de simetría y signo de a.</p>`,
      example: `<p>y = x² − 6x + 5. Vértice: x = 3, y = −4. Raíces: 1 y 5.<br>Canónica: <b>(x − 3)² − 4</b>. Factorizada: <b>(x − 1)(x − 5)</b>.</p>`,
      errors: ['Cambiar mal el signo de h: (x + 2)² tiene h = −2.', 'Olvidar el coeficiente a en la forma factorizada.'],
      graph: 'x^2-6x+5',
      ex: [
        set('Raíces de y = 2x² − 4x − 6. (separalas con ;)', ['-1', '3'], ['Usá la fórmula resolvente con a = 2, b = −4, c = −6.'], 'x = (4 ± 8)/4 → −1 y 3.', { t: 'roots', of: '2x^2-4x-6' }),
        point('Vértice de y = x² + 4x + 1. Escribilo como (x; y).', [['-2', '-3']], ['x<sub>v</sub> = −b/(2a). Después reemplazá.'], 'x = −2; y = 4 − 8 + 1 = −3.', { t: 'crit', of: 'x^2+4x+1' }),
        expr('Pasá a forma canónica: y = x² − 8x + 10', '(x-4)^2-6', ['Calculá el vértice.'], 'Vértice (4; −6) → (x − 4)² − 6.', { t: 'equal', of: 'x^2-8x+10' }),
        num('Pendiente de la recta que pasa por (1; 2) y (4; 11).', '3', ['m = (y₂ − y₁)/(x₂ − x₁)'], 'm = 9/3 = 3.')
      ]
    },
    {
      id: 'fun-poli', block: 'fun', title: 'Función polinómica y factorizada',
      idea: `<p>f(x) = aₙxⁿ + … + a₁x + a₀. Dominio: ℝ.</p>
        <p><b>Factorizada:</b> f(x) = a(x − x₁)(x − x₂)… muestra las raíces. Multiplicidad <b>impar</b>: cruza el eje; <b>par</b>: lo toca y rebota.</p>
        <p>Para factorizar: factor común, diferencia de cuadrados, trinomio cuadrado perfecto, Gauss y Ruffini.</p>
        <p>Para graficar: raíces, ordenada al origen f(0), signo de a (comportamiento en los extremos) y conjuntos de positividad y negatividad.</p>`,
      example: `<p>x³ − x² − 6x = x(x² − x − 6) = <b>x(x − 3)(x + 2)</b>. Raíces: −2, 0 y 3.</p>`,
      errors: ['Dividir por x y perder la raíz x = 0.', 'Olvidar que una raíz doble no cambia el signo.'],
      graph: 'x^3-x^2-6x',
      ex: [
        set('Raíces de f(x) = x³ − 9x.', ['-3', '0', '3'], ['Sacá factor común x.'], 'x(x − 3)(x + 3).', { t: 'roots', of: 'x^3-9x' }),
        expr('Factorizá: x² − x − 12', '(x-4)(x+3)', ['Buscá las dos raíces.'], 'Raíces 4 y −3.', { t: 'equal', of: 'x^2-x-12' }),
        set('Raíces de f(x) = x³ − 2x² − x + 2.', ['-1', '1', '2'], ['Agrupá de a dos términos.'], 'x²(x − 2) − (x − 2) = (x − 2)(x² − 1).', { t: 'roots', of: 'x^3-2x^2-x+2' }),
        num('Ordenada al origen de f(x) = 2(x − 1)(x + 3)².', '-18', ['Calculá f(0).'], '2·(−1)·9 = −18.')
      ]
    },
    {
      id: 'fun-radmod', block: 'fun', title: 'Función radical y módulo',
      idea: `<p><b>Radical:</b> y = a·${R('x − h')} + k. Dominio: lo de adentro ≥ 0. Arranca en (h; k).</p>
        <p><b>Módulo:</b> y = a·|x − h| + k. Dominio ℝ, vértice (h; k), forma de V.</p>
        <p>|x − h| = x − h si x ≥ h, y −(x − h) si x &lt; h.</p>
        <p>Para graficar: dominio, punto de arranque o vértice, raíces, ordenada al origen y signo de a.</p>`,
      example: `<p>y = |x − 2| − 3. Vértice (2; −3). Raíces: |x − 2| = 3 → <b>x = 5 y x = −1</b>.</p>`,
      errors: ['En módulo, olvidar la solución negativa.', 'En radical, no verificar la solución después de elevar al cuadrado.'],
      graph: 'abs(x-2)-3',
      ex: [
        num(`El dominio de f(x) = ${R('2x − 10')} es [a; +∞). ¿Cuánto vale a?`, '5', ['2x − 10 ≥ 0'], 'x ≥ 5.'),
        set('Raíces de f(x) = 2|x + 1| − 6.', ['-4', '2'], ['Despejá primero el módulo.'], '|x + 1| = 3 → x = 2 o x = −4.', { t: 'roots', of: '2abs(x+1)-6' }),
        set(`Raíces de f(x) = ${R('x + 7')} − 3.`, ['2'], ['Aislá la raíz y elevá al cuadrado.'], 'x + 7 = 9 → x = 2.', { t: 'roots', of: 'sqrt(x+7)-3' }),
        point('Vértice de y = −|x + 4| + 5.', [['-4', '5']], ['Compará con a|x − h| + k.'], 'h = −4, k = 5.')
      ]
    },
    {
      id: 'fun-homrac', block: 'fun', title: 'Función homográfica y racional',
      idea: `<p><b>Homográfica:</b> y = ${F('ax + b', 'cx + d')}. Dominio: x ≠ −d/c. Asíntota vertical x = −d/c y horizontal y = a/c.</p>
        <p><b>Racional:</b> y = ${F('P(x)', 'Q(x)')}. Dominio: Q(x) ≠ 0.</p>
        <ul><li>Grado P &lt; grado Q: asíntota horizontal y = 0.</li><li>Igual grado: y = cociente de coeficientes principales.</li><li>Grado P = grado Q + 1: asíntota oblicua (dividí los polinomios).</li></ul>
        <p>Si un factor se simplifica, hay un <b>agujero</b> en vez de asíntota.</p>`,
      example: `<p>y = ${F('2x − 4', 'x + 1')}: dominio x ≠ −1, AV x = −1, AH y = 2, raíz x = 2, ordenada −4.</p>`,
      errors: ['Buscar raíces igualando el denominador a cero: las raíces salen del numerador.', 'Olvidar excluir los valores del dominio.'],
      graph: '(2x-4)/(x+1)',
      ex: [
        set(`Valores excluidos del dominio de f(x) = ${F('x', 'x² − 25')}.`, ['-5', '5'], ['Denominador = 0.'], 'x² = 25 → ±5.'),
        num(`Asíntota horizontal de f(x) = ${F('6x + 1', '2x − 5')}: y = ?`, '3', ['Mismo grado: dividí los coeficientes principales.'], '6/2 = 3.'),
        expr(`Asíntota oblicua de f(x) = ${F('x² − 9', 'x + 4')}. (escribí la expresión en x)`, 'x-4', ['Dividí x² − 9 por x + 4.'], 'x² − 9 = (x + 4)(x − 4) + 7 → y = x − 4.'),
        num(`Ordenada al origen de f(x) = ${F('x² − 9', 'x + 4')}.`, '-9/4', ['f(0)'], '−9/4.')
      ]
    },
    {
      id: 'fun-explog', block: 'fun', title: 'Función exponencial y logarítmica',
      idea: `<p><b>Exponencial:</b> y = k·aˣ⁻ʰ + b. Dominio ℝ, asíntota horizontal y = b.</p>
        <p><b>Logarítmica:</b> y = k·ln(x − h) + b. Dominio: argumento &gt; 0, asíntota vertical x = h.</p>
        <p>Son inversas: ln(eˣ) = x. Propiedades: ln(ab) = ln a + ln b; ln(a/b) = ln a − ln b; ln(aⁿ) = n·ln a; ln 1 = 0; ln e = 1.</p>`,
      example: `<p>y = ln(x − 2). Dominio (2; +∞), AV x = 2, raíz: x − 2 = 1 → <b>x = 3</b>.</p>`,
      errors: ['Escribir ln(a + b) = ln a + ln b (es falso).', 'Poner ≥ en el dominio del logaritmo: es estrictamente mayor.'],
      graph: 'ln(x-2)',
      ex: [
        num('Resolvé: 2^(x+1) = 32', '4', ['32 = 2⁵'], 'x + 1 = 5.'),
        set('Raíz de f(x) = eˣ − 5. (exacta o con 2 decimales)', ['ln(5)'], ['Aplicá ln.'], 'x = ln 5 ≈ 1,61.', { t: 'roots', of: 'e^x-5' }),
        num('El dominio de f(x) = ln(3x + 12) es (a; +∞). ¿a?', '-4', ['3x + 12 > 0'], 'x > −4.'),
        set('Raíz de f(x) = ln(x + 4) − 1.', ['e-4'], ['ln(x + 4) = 1 significa x + 4 = e.'], 'x = e − 4 ≈ −1,28.', { t: 'roots', of: 'ln(x+4)-1' })
      ]
    },
    {
      id: 'fun-comp', block: 'fun', title: 'Dominios y composición de funciones',
      idea: `<p><b>(f ∘ g)(x) = f(g(x))</b>: primero actúa g y el resultado entra en f.</p>
        <p>Repaso de dominios:</p><ul><li>Polinómica, exponencial, módulo: ℝ</li><li>Fracción: denominador ≠ 0</li><li>Raíz par: adentro ≥ 0</li><li>Logaritmo: adentro &gt; 0</li><li>Raíz en el denominador: adentro &gt; 0</li></ul>`,
      example: `<p>f(x) = x², g(x) = x + 3.<br>f(g(x)) = <b>(x + 3)²</b>; g(f(x)) = <b>x² + 3</b>. No son iguales.</p>`,
      errors: ['Invertir el orden de composición.', 'No considerar el dominio de la función de adentro.'],
      graph: '(x+3)^2',
      ex: [
        expr('f(x) = 2x + 1, g(x) = x². Calculá f(g(x)).', '2x^2+1', ['Reemplazá la x de f por g(x).'], '2x² + 1.'),
        expr('f(x) = 2x + 1, g(x) = x². Calculá g(f(x)).', '(2x+1)^2', ['Reemplazá la x de g por f(x).'], '(2x + 1)².'),
        num(`f(x) = ${R('x')}, g(x) = 3x − 2. Calculá f(g(6)).`, '4', ['Primero g(6).'], 'g(6) = 16; √16 = 4.'),
        num(`El dominio de f(x) = ${F('1', R('x − 7'))} es (a; +∞). ¿a?`, '7', ['La raíz está en el denominador.'], 'x − 7 > 0.')
      ]
    },

    /* ───────────── DERIVADAS ───────────── */
    {
      id: 'der-tabla', block: 'der', title: 'Derivadas por tabla',
      idea: `<table class="tbl"><tr><th>f(x)</th><th>f′(x)</th></tr>
        <tr><td>k</td><td>0</td></tr><tr><td>x</td><td>1</td></tr><tr><td>xⁿ</td><td>n·xⁿ⁻¹</td></tr>
        <tr><td>${R('x')}</td><td>${F('1', '2' + R('x'))}</td></tr><tr><td>eˣ</td><td>eˣ</td></tr>
        <tr><td>aˣ</td><td>aˣ·ln a</td></tr><tr><td>ln x</td><td>${F('1', 'x')}</td></tr></table>
        <p>(k·f)′ = k·f′ y (f ± g)′ = f′ ± g′</p>`,
      example: `<p>f(x) = 3x⁴ − 5x + 7 → <b>f′(x) = 12x³ − 5</b></p>`,
      errors: ['Dejar la constante sumando: la derivada de 7 es 0.', 'Olvidar reescribir 1/x² como x⁻² antes de derivar.'],
      graph: '3x^4-5x+7',
      ex: [
        expr('Derivá: f(x) = 4x³ − 2x² + 9x − 1', '12x^2-4x+9', ['Derivá término a término.'], '12x² − 4x + 9.', { t: 'deriv', of: '4x^3-2x^2+9x-1' }),
        expr(`Derivá: f(x) = ${F('3', 'x²')}`, '-6/x^3', ['Reescribí como 3x⁻².'], '−6x⁻³.', { t: 'deriv', of: '3/x^2' }),
        expr(`Derivá: f(x) = 6${R('x')} + ln x`, '3/sqrt(x)+1/x', ['Derivada de √x: 1/(2√x).'], '3/√x + 1/x.', { t: 'deriv', of: '6sqrt(x)+ln(x)' }),
        expr('Derivá: f(x) = 5eˣ − x⁵', '5e^x-5x^4', ['eˣ se deriva igual.'], '5eˣ − 5x⁴.', { t: 'deriv', of: '5e^x-x^5' })
      ]
    },
    {
      id: 'der-reglas', block: 'der', title: 'Producto, cociente y regla de la cadena',
      idea: `<p><b>Producto:</b> (f·g)′ = f′g + fg′</p>
        <p><b>Cociente:</b> (${F('f', 'g')})′ = ${F('f′g − fg′', 'g²')}</p>
        <p><b>Cadena:</b> (f(g(x)))′ = f′(g(x))·g′(x). Derivá “la de afuera” y multiplicá por la derivada de “la de adentro”.</p>`,
      example: `<p>(x·e^{2x})′ = 1·e^{2x} + x·e^{2x}·2 = <b>e^{2x}(1 + 2x)</b></p>`,
      errors: ['Derivar un producto como f′·g′.', 'En el cociente, invertir el orden de la resta.', 'Olvidar multiplicar por la derivada de adentro.'],
      graph: 'x*e^x',
      ex: [
        expr('Derivá: f(x) = x²·ln x', '2x*ln(x)+x', ['Regla del producto.'], '2x·ln x + x²·(1/x).', { t: 'deriv', of: 'x^2*ln(x)' }),
        expr(`Derivá: f(x) = ${F('x² − 9', 'x + 4')}`, '(x^2+8x+9)/(x+4)^2', ['Cociente: (f′g − fg′)/g².'], '[2x(x+4) − (x²−9)]/(x+4)² = (x² + 8x + 9)/(x+4)².', { t: 'deriv', of: '(x^2-9)/(x+4)' }),
        expr(`Derivá: f(x) = 3 − ${R('9x − 18')}`, '-9/(2sqrt(9x-18))', ['Cadena: derivada de √u es u′/(2√u).'], '−9/(2√(9x−18)).', { t: 'deriv', of: '3-sqrt(9x-18)' }),
        expr('Derivá: f(x) = x·e^(x² + 7x + 10)', 'e^(x^2+7x+10)*(2x^2+7x+1)', ['Producto y, dentro, cadena.'], 'eᵘ + x·eᵘ(2x+7) = eᵘ(2x² + 7x + 1).', { t: 'deriv', of: 'x*e^(x^2+7x+10)' }),
        expr('Derivá: f(x) = ln(x² + 1)', '2x/(x^2+1)', ['(ln u)′ = u′/u'], '2x/(x² + 1).', { t: 'deriv', of: 'ln(x^2+1)' })
      ]
    },
    {
      id: 'der-tangente', block: 'der', title: 'Recta tangente',
      idea: `<p>La recta tangente en x = a es:</p><p class="big">y = f′(a)·(x − a) + f(a)</p>
        <p>Pasos: 1) f(a). 2) f′(x). 3) f′(a). 4) Armar la recta.</p>
        <p><b>Al revés:</b> si te dan la recta y = mx + b y piden el punto, resolvé f′(x) = m y comprobá que f(x) = mx + b.</p>`,
      example: `<p>f(x) = x², a = 3: f(3) = 9, f′(3) = 6 → <b>y = 6x − 9</b></p>`,
      errors: ['Usar f′(x) en la recta en vez de f′(a).', 'En el problema inverso, no comprobar que el punto esté en la recta.'],
      graph: '3-sqrt(9x-18)',
      ex: [
        expr(`(De tu evaluación) Recta tangente a h(x) = 3 − ${R('9x − 18')} en x = 6.`, '-3x/4+3/2', ['h(6) = −3.', 'h′(6) = −9/(2·6) = −3/4.'], 'y = −¾(x − 6) − 3 = −¾x + 3/2.', { t: 'tangent', of: '3-sqrt(9x-18)', at: '6' }),
        expr('Recta tangente a f(x) = ln x en x = 1.', 'x-1', ['f(1) = 0 y f′(1) = 1.'], 'y = x − 1.', { t: 'tangent', of: 'ln(x)', at: '1' }),
        set('¿En qué x la tangente a f(x) = x³ − 3x tiene pendiente 9?', ['-2', '2'], ['Resolvé f′(x) = 9.'], '3x² − 3 = 9 → x = ±2.'),
        num(`¿En qué x la recta y = ⅜x − ½ es tangente a h(x) = ${F('x − 2', R('x'))}?`, '4', ['h′(x) = (x + 2)/(2x√x). Igualá a ⅜.', 'Probá con un cuadrado perfecto y comprobá h(x) en la recta.'], 'h′(4) = 6/16 = ⅜ y h(4) = 1 = ⅜·4 − ½. <br><small>En la foto de tu evaluación parece decir x + 2; con ese signo no hay solución. Revisalo en el original.</small>')
      ]
    },
    {
      id: 'der-extremos', block: 'der', title: 'Crecimiento y extremos',
      idea: `<ol><li>Dominio.</li><li>f′(x) = 0 (o donde no existe) → <b>puntos críticos</b>.</li><li>Tabla de signos de f′ en cada intervalo (separando también en los huecos del dominio).</li>
        <li>f′ &gt; 0 crece; f′ &lt; 0 decrece.</li><li>De + a − hay <b>máximo</b>; de − a + hay <b>mínimo</b>. Calculá la y con f(x).</li></ol>`,
      example: `<p>f(x) = x³ − 3x: f′ = 3x² − 3 = 0 → x = ±1.<br>Máximo (−1; 2), mínimo (1; −2).</p>`,
      errors: ['Calcular la y reemplazando en f′ en vez de f.', 'No incluir las asíntotas verticales en la tabla de signos.'],
      graph: 'x^3-3x',
      ex: [
        set('Puntos críticos (valores de x) de f(x) = x³ − 12x.', ['-2', '2'], ['f′(x) = 0'], '3x² = 12.', { t: 'critx', of: 'x^3-12x' }),
        point('Mínimo de f(x) = x² − 6x + 2, como (x; y).', [['3', '-7']], ['f′(x) = 2x − 6'], 'x = 3, f(3) = −7.', { t: 'crit', of: 'x^2-6x+2' }),
        set('(De tu evaluación) Puntos críticos (x) de j(x) = x·e^(x² + 7x + 10). Usá 2 decimales.', ['(-7+sqrt(41))/4', '(-7-sqrt(41))/4'], ['j′ = eᵘ(2x² + 7x + 1).', 'eᵘ nunca es 0: resolvé 2x² + 7x + 1 = 0.'], 'x ≈ −0,15 y x ≈ −3,35.', { t: 'critx', of: 'x*e^(x^2+7x+10)' }),
        point('Máximo de f(x) = ln x − x, como (x; y).', [['1', '-1']], ['f′ = 1/x − 1'], 'x = 1, f(1) = −1.', { t: 'crit', of: 'ln(x)-x' })
      ]
    },
    {
      id: 'der-concav', block: 'der', title: 'Concavidad y puntos de inflexión',
      idea: `<ul><li>f″ &gt; 0: cóncava hacia arriba (∪).</li><li>f″ &lt; 0: cóncava hacia abajo (∩).</li></ul>
        <p><b>Punto de inflexión:</b> donde cambia la concavidad (f″ = 0 y cambia de signo, dentro del dominio). Calculá la y con f.</p>`,
      example: `<p>f(x) = x³ → f″ = 6x. Inflexión en (0; 0).</p>`,
      errors: ['Dar un solo punto cuando la ecuación tiene dos soluciones (±).', 'Redondear antes de tiempo.', 'Creer que f″ = 0 siempre es inflexión.'],
      graph: 'x^4/2-5x^2/2+2',
      ex: [
        point('(De tu evaluación) Puntos de inflexión de g(x) = ½x⁴ − (5/2)x² + 2. Escribí TODOS, con 2 decimales.', [['sqrt(5/6)', '19/72'], ['-sqrt(5/6)', '19/72']], ['g″ = 6x² − 5.', 'x² = 5/6 tiene dos soluciones.'], '(0,91; 0,26) y (−0,91; 0,26).', { t: 'inflex', of: 'x^4/2-5x^2/2+2' }),
        point('Punto de inflexión de f(x) = x³ − 6x² + 4.', [['2', '-12']], ['f″ = 6x − 12'], 'x = 2, f(2) = −12.', { t: 'inflex', of: 'x^3-6x^2+4' }),
        set('Abscisas de los puntos de inflexión de f(x) = ln(x² + 1).', ['-1', '1'], ['f″ = (2 − 2x²)/(x² + 1)²'], 'x = ±1.', { t: 'inflx', of: 'ln(x^2+1)' }),
        set('Abscisas de inflexión de f(x) = (x² − 9)/(x + 4). Si no tiene, escribí “ninguno”.', [], ['f″ = 14/(x + 4)³'], 'f″ nunca vale 0.')
      ]
    },
    {
      id: 'der-estudio', block: 'der', title: 'Estudio completo de una función',
      idea: `<p>Orden recomendado:</p><ol><li>Dominio</li><li>Raíces y ordenada al origen</li><li>Asíntotas (vertical, horizontal u oblicua)</li><li>f′: extremos, crecimiento y decrecimiento</li><li>f″: concavidad e inflexión</li><li>Conjuntos de positividad y negatividad</li><li>Gráfico</li></ol>
        <p><a class="btn" href="#estudio">Practicar paso a paso →</a></p>`,
      example: `<p>En “Estudio guiado” está el ejercicio 1 de tu evaluación, corregido paso a paso.</p>`,
      errors: ['Dejar el ejercicio en blanco: dominio, raíces y ordenada ya suman puntos.'],
      graph: '(x^2-9)/(x+4)',
      ex: [
        set(`Raíces de f(x) = ${F('x² − 4', 'x − 1')}.`, ['-2', '2'], ['Numerador = 0.'], '±2.', { t: 'roots', of: '(x^2-4)/(x-1)' }),
        expr(`Asíntota oblicua de f(x) = ${F('x² − 4', 'x − 1')}.`, 'x+1', ['Dividí los polinomios.'], 'x² − 4 = (x − 1)(x + 1) − 3.')
      ]
    },
    {
      id: 'der-param', block: 'der', title: 'Hallar una letra (mínimo, concavidad)',
      idea: `<p><b>“Hallar k para que f tenga un mínimo en x = a”:</b> planteá f′(a) = 0, despejá k y comprobá f″(a) &gt; 0.</p>
        <p><b>“Siempre cóncava hacia arriba”:</b> f″(x) &gt; 0 para todo x del dominio. Hacia abajo: f″(x) &lt; 0.</p>`,
      example: `<p>f(x) = x² + kx tiene mínimo en x = 2: f′(2) = 4 + k = 0 → <b>k = −4</b>; f″ = 2 &gt; 0 ✔.</p>`,
      errors: ['No verificar con f″ que sea mínimo y no máximo.'],
      graph: 'x^2-4x',
      ex: [
        num('Hallá k para que f(x) = x³ + kx + 1 tenga un mínimo en x = 2.', '-12', ['f′(2) = 0'], '12 + k = 0.'),
        num(`Hallá k para que f(x) = x + ${F('k', 'x')} tenga un mínimo en x = 3.`, '9', ['f′ = 1 − k/x²'], 'k = 9.'),
        num('Hallá k para que f(x) = eˣ − kx tenga un mínimo en x = 0.', '1', ['f′(0) = 1 − k'], 'k = 1.'),
        choice('f(x) = a·x² + 3x + 1 es siempre cóncava hacia abajo si…', ['a > 0', 'a < 0', 'a = 0', 'a > 3'], 1, 'f″ = 2a < 0.'),
        choice('f(x) = k·ln x (x > 0) es siempre cóncava hacia arriba si…', ['k > 0', 'k < 0', 'k = 1', 'Nunca'], 1, 'f″ = −k/x² > 0 solo si k < 0.')
      ]
    },

    /* ───────────── INTEGRALES ───────────── */
    {
      id: 'int-tabla', block: 'int', title: 'Integrales indefinidas por tabla',
      idea: `<table class="tbl"><tr><th>f(x)</th><th>∫f(x)dx</th></tr>
        <tr><td>k</td><td>kx + C</td></tr><tr><td>xⁿ (n ≠ −1)</td><td>${F('xⁿ⁺¹', 'n+1')} + C</td></tr>
        <tr><td>${F('1', 'x')}</td><td>ln|x| + C</td></tr><tr><td>eˣ</td><td>eˣ + C</td></tr>
        <tr><td>aˣ</td><td>${F('aˣ', 'ln a')} + C</td></tr></table>
        <p>Integrar es lo contrario de derivar: comprobá derivando el resultado.</p>`,
      example: `<p>∫(6x² − 4x + 3)dx = <b>2x³ − 2x² + 3x + C</b></p>`,
      errors: ['Olvidar la constante C.', 'Usar la regla de la potencia con 1/x.'],
      graph: '6x^2-4x+3',
      ex: [
        prim('∫(8x³ + 2x − 5) dx', '2x^4+x^2-5x', ['Sumá 1 al exponente y dividí.'], '2x⁴ + x² − 5x + C.', { t: 'int', of: '8x^3+2x-5' }),
        prim(`∫ ${R('x')} dx`, '2x^(3/2)/3', ['√x = x^(1/2)'], '(2/3)x^(3/2) + C.', { t: 'int', of: 'sqrt(x)' }),
        prim(`∫ (${F('4', 'x')} + eˣ) dx — usá abs(x) o |x|`, '4ln(abs(x))+e^x', ['∫1/x = ln|x|'], '4 ln|x| + eˣ + C.', { t: 'int', of: '4/x+e^x' }),
        prim(`∫ ${F('1', 'x³')} dx`, '-1/(2x^2)', ['x⁻³'], '−1/(2x²) + C.', { t: 'int', of: '1/x^3' })
      ]
    },
    {
      id: 'int-primitiva', block: 'int', title: 'Hallar la primitiva con F(a) = b',
      idea: `<ol><li>Integrá (con + C).</li><li>Reemplazá x = a e igualá a b.</li><li>Despejá C y escribí F(x) completa.</li></ol>`,
      example: `<p>f(x) = 2x, F(1) = 5: F = x² + C → 1 + C = 5 → <b>F(x) = x² + 4</b></p>`,
      errors: ['Dejar la respuesta con “+ C” sin calcularla.'],
      graph: 'x^2+4',
      ex: [
        expr('f(x) = 3x² − 4x, con F(2) = 7. Hallá F(x).', 'x^3-2x^2+7', ['F = x³ − 2x² + C'], 'F(2) = 0 + C = 7.', { t: 'primv', of: '3x^2-4x', at: '2', val: '7' }),
        expr('f(x) = eˣ + 2, con F(0) = 4. Hallá F(x).', 'e^x+2x+3', ['e⁰ = 1'], '1 + C = 4.', { t: 'primv', of: 'e^x+2', at: '0', val: '4' }),
        expr(`f(x) = ${F('1', 'x')}, con F(1) = 2 (x > 0). Hallá F(x).`, 'ln(x)+2', ['ln 1 = 0'], 'F = ln x + 2.', { t: 'primv', of: '1/x', at: '1', val: '2' })
      ]
    },
    {
      id: 'int-sust', block: 'int', title: 'Método de sustitución',
      idea: `<ol><li>Elegí u (lo “de adentro”).</li><li>Calculá du = u′ dx.</li><li>Reescribí todo en u (ajustando constantes).</li><li>Integrá y volvé a x.</li></ol>`,
      example: `<p>∫2x(x² + 1)³dx: u = x² + 1, du = 2x dx → ∫u³du = <b>${F('(x² + 1)⁴', 4)} + C</b></p>`,
      errors: ['Dejar x y u mezcladas.', 'Olvidar compensar la constante.'],
      graph: '2x*(x^2+1)^3',
      ex: [
        prim('∫ (3x + 1)⁴ dx', '(3x+1)^5/15', ['u = 3x + 1, du = 3dx'], '(3x+1)⁵/15 + C.', { t: 'int', of: '(3x+1)^4' }),
        prim('∫ x·e^(x²) dx', 'e^(x^2)/2', ['u = x²'], 'e^(x²)/2 + C.', { t: 'int', of: 'x*e^(x^2)' }),
        prim(`∫ ${F('2x', 'x² + 5')} dx`, 'ln(x^2+5)', ['u = x² + 5'], 'ln(x² + 5) + C.', { t: 'int', of: '2x/(x^2+5)' }),
        prim(`∫ ${R('2x + 3')} dx`, '(2x+3)^(3/2)/3', ['u = 2x + 3'], '(2x+3)^(3/2)/3 + C.', { t: 'int', of: 'sqrt(2x+3)' })
      ]
    },
    {
      id: 'int-barrow', block: 'int', title: 'Integral definida y regla de Barrow',
      idea: `<p class="big">∫ₐᵇ f(x)dx = F(b) − F(a)</p><p>F es una primitiva de f; no hace falta la C.</p>
        <p>Si usás sustitución, cambiá los límites o volvé a x antes de reemplazar.</p>`,
      example: `<p>∫₁³ 2x dx = x² |₁³ = 9 − 1 = <b>8</b></p>`,
      errors: ['Hacer F(a) − F(b).', 'No poner paréntesis al restar F(a).'],
      graph: '2x',
      ex: [
        num('∫ de 0 a 2 de (3x² + 1) dx', '10', ['F = x³ + x'], '10 − 0.', { t: 'area', f: '3x^2+1', a: '0', b: '2' }),
        num('∫ de 1 a e de (1/x) dx', '1', ['F = ln x'], 'ln e − ln 1.', { t: 'area', f: '1/x', a: '1', b: 'e' }),
        num('∫ de −1 a 2 de (x² − 2x) dx', '0', ['F = x³/3 − x²'], '(8/3 − 4) − (−1/3 − 1) = 0.', { t: 'area', f: 'x^2-2x', a: '-1', b: '2' }),
        num('∫ de 0 a 4 de √x dx', '16/3', ['F = (2/3)x^(3/2)'], '16/3.', { t: 'area', f: 'sqrt(x)', a: '0', b: '4' })
      ]
    },
    {
      id: 'int-areas', block: 'int', title: 'Área entre curvas (incluye módulo y radical)',
      idea: `<ol><li>Igualá f(x) = g(x) para hallar los cruces (límites).</li><li>Mirá cuál queda arriba en cada tramo (probá un punto).</li><li>Área = ∫(arriba − abajo)dx.</li><li>Con <b>módulo</b>, partí la integral en el vértice.</li><li>Si las curvas se cruzan, sumá cada tramo en positivo.</li></ol>`,
      example: `<p>Entre y = x y y = x²: cruces 0 y 1. A = ∫₀¹(x − x²)dx = <b>${F(1, 6)}</b></p>`,
      errors: ['Obtener área negativa por restar al revés.', 'No partir la integral cuando cambia la función de arriba.', 'No verificar los cruces al elevar al cuadrado.'],
      graph: 'sqrt(x)', graph2: 'abs(x-2)',
      ex: [
        num('Área entre y = x² y y = 2x.', '4/3', ['Cruces: 0 y 2.'], '∫₀²(2x − x²) = 4/3.', { t: 'area', f: '2x-x^2', a: '0', b: '2' }),
        set('¿En qué x se cortan y = √x y y = |x − 2|?', ['1', '4'], ['√x = |x − 2| → x = (x − 2)²'], 'x² − 5x + 4 = 0.', { t: 'roots', of: 'sqrt(x)-abs(x-2)' }),
        num('Área encerrada entre y = √x y y = |x − 2|.', '13/6', ['Límites 1 y 4.', 'Partí en x = 2: de 1 a 2 restás (2 − x); de 2 a 4 restás (x − 2).'], 'A = ∫₁⁴√x dx − (0,5 + 2) = 14/3 − 5/2 = 13/6.', { t: 'area', f: 'sqrt(x)-abs(x-2)', a: '1', b: '4' }),
        num('Área entre y = 4 − x² y el eje x.', '32/3', ['Raíces ±2.'], '32/3.', { t: 'area', f: '4-x^2', a: '-2', b: '2' })
      ]
    }
  ];

  const STUDIES = [
    {
      id: 'eval', title: 'Tu evaluación: ejercicio 1', f: '(x^2-9)/(x+4)', html: `f(x) = ${F('x² − 9', 'x + 4')}`,
      view: [-16, 10, -24, 14],
      steps: [
        set('<b>Dominio:</b> ¿qué valor de x queda excluido?', ['-4'], ['Denominador = 0'], 'D = ℝ − {−4}.'),
        set('<b>Raíces</b> (separalas con ;)', ['-3', '3'], ['Numerador = 0'], 'x = ±3.', { t: 'roots', of: '(x^2-9)/(x+4)' }),
        num('<b>Ordenada al origen</b>', '-9/4', ['f(0)'], '(0; −9/4).'),
        set('<b>Asíntota vertical:</b> x = ?', ['-4'], [], 'x = −4.'),
        expr('<b>Asíntota oblicua:</b> y = ?', 'x-4', ['Dividí x² − 9 por x + 4.'], 'y = x − 4.'),
        expr('<b>Derivada</b> f′(x)', '(x^2+8x+9)/(x+4)^2', ['Regla del cociente.'], '(x² + 8x + 9)/(x + 4)².', { t: 'deriv', of: '(x^2-9)/(x+4)' }),
        set('<b>Puntos críticos</b> (x, con 2 decimales)', ['-4+sqrt(7)', '-4-sqrt(7)'], ['x² + 8x + 9 = 0'], 'x ≈ −1,35 y x ≈ −6,65.', { t: 'critx', of: '(x^2-9)/(x+4)' }),
        point('<b>Máximo relativo</b> (x; y), con 2 decimales', [['-4-sqrt(7)', '-8-2sqrt(7)']], ['f′ pasa de + a − en x ≈ −6,65.'], '(−6,65; −13,29).', { t: 'crit', of: '(x^2-9)/(x+4)' }),
        point('<b>Mínimo relativo</b> (x; y), con 2 decimales', [['-4+sqrt(7)', '-8+2sqrt(7)']], ['f′ pasa de − a + en x ≈ −1,35.'], '(−1,35; −2,71).', { t: 'crit', of: '(x^2-9)/(x+4)' }),
        expr('<b>Derivada segunda</b> f″(x)', '14/(x+4)^3', ['Derivá f′ con la regla del cociente.'], '14/(x + 4)³.', { t: 'deriv', of: '(x^2+8x+9)/(x+4)^2' }),
        choice('<b>Concavidad</b>', ['∪ si x > −4 y ∩ si x < −4', '∩ si x > −4 y ∪ si x < −4', 'Siempre ∪'], 0, 'El signo de f″ es el de (x + 4)³. No hay inflexión porque −4 no está en el dominio.'),
        choice('<b>Positividad</b> C⁺', ['(−4; −3) ∪ (3; +∞)', '(−∞; −4) ∪ (−3; 3)', '(−3; 3)'], 0, 'C⁺ = (−4; −3) ∪ (3; +∞); C⁻ = (−∞; −4) ∪ (−3; 3).'),
        choice('<b>Crecimiento</b> (con a ≈ −6,65 y b ≈ −1,35)', ['Crece en (−∞; a) ∪ (b; +∞)', 'Crece en (a; b)', 'Crece siempre'], 0, 'Decrece en (a; −4) ∪ (−4; b).')
      ]
    },
    {
      id: 'ln', title: 'Con logaritmo natural', f: 'ln(x^2+1)', html: 'f(x) = ln(x² + 1)', view: [-6, 6, -2, 5],
      steps: [
        choice('<b>Dominio</b>', ['ℝ', 'x > 0', 'x ≠ ±1'], 0, 'x² + 1 siempre es positivo.'),
        set('<b>Raíces</b>', ['0'], ['x² + 1 = 1'], 'x = 0.', { t: 'roots', of: 'ln(x^2+1)' }),
        expr('<b>f′(x)</b>', '2x/(x^2+1)', ['u′/u'], '2x/(x² + 1).', { t: 'deriv', of: 'ln(x^2+1)' }),
        point('<b>Mínimo</b> (x; y)', [['0', '0']], [], '(0; 0).', { t: 'crit', of: 'ln(x^2+1)' }),
        expr('<b>f″(x)</b>', '(2-2x^2)/(x^2+1)^2', ['Cociente.'], '(2 − 2x²)/(x² + 1)².', { t: 'deriv', of: '2x/(x^2+1)' }),
        point('<b>Puntos de inflexión</b> (los dos)', [['1', 'ln(2)'], ['-1', 'ln(2)']], ['f″ = 0'], '(±1; ln 2 ≈ 0,69).', { t: 'inflex', of: 'ln(x^2+1)' })
      ]
    },
    {
      id: 'poli', title: 'Polinómica', f: 'x^3-3x^2', html: 'f(x) = x³ − 3x²', view: [-3, 5, -6, 5],
      steps: [
        set('<b>Raíces</b>', ['0', '3'], ['Factor común x².'], 'x²(x − 3).', { t: 'roots', of: 'x^3-3x^2' }),
        expr('<b>f′(x)</b>', '3x^2-6x', [], '3x² − 6x.', { t: 'deriv', of: 'x^3-3x^2' }),
        point('<b>Máximo</b> (x; y)', [['0', '0']], [], '(0; 0).', { t: 'crit', of: 'x^3-3x^2' }),
        point('<b>Mínimo</b> (x; y)', [['2', '-4']], [], '(2; −4).', { t: 'crit', of: 'x^3-3x^2' }),
        point('<b>Punto de inflexión</b>', [['1', '-2']], ['f″ = 6x − 6'], '(1; −2).', { t: 'inflex', of: 'x^3-3x^2' })
      ]
    }
  ];

  /* Ejercicios con números al azar: práctica sin límite. */
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const nz = (a, b) => { let v = 0; while (!v) v = ri(a, b); return v; };
  const sg = n => (n < 0 ? ' − ' + -n : ' + ' + n);
  const sx = n => (n < 0 ? '-' + -n : '+' + n);

  const GENERATORS = [
    { block: 'fun', lesson: 'fun-lincuad', make() {
      const p = ri(-6, 6), r = p + ri(1, 7), b = -(p + r), c = p * r;
      return set(`Raíces de y = x²${sg(b)}x${sg(c)}`, [String(p), String(r)], ['Fórmula resolvente.'], `x = ${p} y x = ${r}.`, { t: 'roots', of: `x^2${sx(b)}x${sx(c)}` });
    } },
    { block: 'fun', lesson: 'fun-inversa', make() {
      const a = ri(2, 7), b = nz(-9, 9);
      return expr(`Hallá la inversa de f(x) = ${a}x${sg(b)}`, `(x${sx(-b)})/${a}`, ['Despejá x.'], `f⁻¹(x) = (x${sg(-b)})/${a}.`, { t: 'inv', of: `${a}x${sx(b)}` });
    } },
    { block: 'fun', lesson: 'fun-comp', make() {
      const a = ri(2, 5), b = nz(-6, 6), n = ri(-4, 4), r = (a * n + b) ** 2;
      return num(`f(x) = x², g(x) = ${a}x${sg(b)}. Calculá f(g(${n})).`, String(r), ['Primero g.'], `g(${n}) = ${a * n + b}; al cuadrado ${r}.`);
    } },
    { block: 'der', lesson: 'der-tabla', make() {
      const a = nz(-6, 6), n = ri(3, 6), b = nz(-9, 9);
      return expr(`Derivá: f(x) = ${a}x^${n}${sg(b)}x`, `${a * n}x^${n - 1}${sx(b)}`, ['n·xⁿ⁻¹'], `${a * n}x^${n - 1}${sg(b)}.`, { t: 'deriv', of: `${a}x^${n}${sx(b)}x` });
    } },
    { block: 'der', lesson: 'der-reglas', make() {
      const a = ri(2, 5), b = nz(-6, 6), n = ri(2, 5);
      return expr(`Derivá: f(x) = (${a}x${sg(b)})^${n}`, `${n * a}(${a}x${sx(b)})^${n - 1}`, ['Regla de la cadena.'], `${n * a}(${a}x${sg(b)})^${n - 1}.`, { t: 'deriv', of: `(${a}x${sx(b)})^${n}` });
    } },
    { block: 'der', lesson: 'der-tangente', make() {
      const b = nz(-6, 6), a = nz(-4, 4), m = 2 * a + b, q = -a * a;
      return expr(`Recta tangente a f(x) = x²${sg(b)}x en x = ${a}.`, `${m}x${sx(q)}`, ['y = f′(a)(x − a) + f(a)'], `y = ${m}x${sg(q)}.`, { t: 'tangent', of: `x^2${sx(b)}x`, at: String(a) });
    } },
    { block: 'der', lesson: 'der-param', make() {
      const a = nz(-6, 6), k = -2 * a;
      return num(`Hallá k para que f(x) = x² + kx tenga un mínimo en x = ${a}.`, String(k), ['f′(a) = 0'], `2·(${a}) + k = 0.`);
    } },
    { block: 'int', lesson: 'int-tabla', make() {
      const n = ri(2, 5), c = nz(-6, 6), a = nz(-4, 4) * (n + 1);
      return prim(`∫ (${a}x^${n}${sg(c)}) dx`, `${a / (n + 1)}x^${n + 1}${sx(c)}x`, ['Sumá 1 al exponente y dividí.'], `${a / (n + 1)}x^${n + 1}${sg(c)}x + C.`, { t: 'int', of: `${a}x^${n}${sx(c)}` });
    } },
    { block: 'int', lesson: 'int-barrow', make() {
      const a = ri(1, 5), c = ri(1, 8), t = ri(1, 4), r = a * t * t + c * t;
      return num(`∫ de 0 a ${t} de (${2 * a}x + ${c}) dx`, String(r), ['Barrow: F(b) − F(a).'], `F = ${a}x² + ${c}x → ${r}.`, { t: 'area', f: `${2 * a}x+${c}`, a: '0', b: String(t) });
    } },
    { block: 'int', lesson: 'int-areas', make() {
      const k = ri(1, 6);
      return num(`Área encerrada entre y = x² y y = ${k}x.`, `${k ** 3}/6`, [`Cruces: 0 y ${k}.`], `∫(${k}x − x²) = ${k ** 3}/6.`, { t: 'area', f: `${k}x-x^2`, a: '0', b: String(k) });
    } }
  ];

  const CARDS = [
    ['der', '(xⁿ)′', 'n·xⁿ⁻¹'], ['der', '(√x)′', '1 / (2√x)'], ['der', '(eˣ)′', 'eˣ'], ['der', '(aˣ)′', 'aˣ·ln a'], ['der', '(ln x)′', '1/x'],
    ['der', '(f·g)′', 'f′g + fg′'], ['der', '(f/g)′', '(f′g − fg′) / g²'], ['der', '(f(g(x)))′', 'f′(g(x))·g′(x)'], ['der', 'Recta tangente en x = a', 'y = f′(a)(x − a) + f(a)'],
    ['der', '¿Cuándo hay un mínimo?', 'f′ = 0 y pasa de − a + (o f″ > 0)'], ['der', 'Punto de inflexión', 'Cambia la concavidad (signo de f″)'],
    ['int', '∫ xⁿ dx', 'xⁿ⁺¹/(n+1) + C'], ['int', '∫ 1/x dx', 'ln|x| + C'], ['int', '∫ eˣ dx', 'eˣ + C'], ['int', '∫ aˣ dx', 'aˣ/ln a + C'], ['int', 'Regla de Barrow', 'F(b) − F(a)'], ['int', 'Área entre curvas', '∫ (arriba − abajo) dx'],
    ['fun', 'Inyectiva', 'x distintas dan y distintas'], ['fun', 'Sobreyectiva', 'Imagen = codominio'], ['fun', 'Biyectiva', 'Inyectiva y sobreyectiva; tiene inversa'],
    ['fun', 'Vértice de la parábola', 'xᵥ = −b/(2a)'], ['fun', 'Forma canónica', 'a(x − h)² + k'], ['fun', 'Forma factorizada', 'a(x − x₁)(x − x₂)'],
    ['fun', 'Dominio del logaritmo', 'Argumento > 0'], ['fun', 'Dominio de √', 'Radicando ≥ 0'], ['fun', 'Asíntotas de (ax+b)/(cx+d)', 'x = −d/c ; y = a/c'], ['fun', '(f ∘ g)(x)', 'f(g(x)): primero g']
  ];

  const FAMILIES = [
    { name: 'Lineal', f: 'a*x+b', def: [1, 1, 0] }, { name: 'Cuadrática (canónica)', f: 'a*(x-b)^2+c', def: [1, 1, -2] },
    { name: 'Cúbica factorizada', f: 'a*(x-b)*(x-c)*x', def: [0.5, 2, -2] }, { name: 'Radical', f: 'a*sqrt(x-b)+c', def: [2, -1, 0] },
    { name: 'Módulo', f: 'a*abs(x-b)+c', def: [1, 2, -3] }, { name: 'Homográfica', f: 'a/(x-b)+c', def: [3, 1, 2] },
    { name: 'Exponencial', f: 'a*e^(x-b)+c', def: [1, 0, -2] }, { name: 'Logarítmica', f: 'a*ln(x-b)+c', def: [2, -1, 0] },
    { name: 'Racional', f: '(a*x^2+b)/(x-c)', def: [1, -4, 1] }
  ];

  /* Para el buscador, el resumen de cada lección y los enlaces entre temas */
  const META = {
    'fun-clasif': { about: 'Cuándo una función es inyectiva, sobreyectiva o biyectiva', kw: 'inyectiva sobreyectiva biyectiva codominio imagen' },
    'fun-inversa': { about: 'Cómo hallar la función inversa', kw: 'inversa despejar', rel: [['fun-clasif', 'Para tener inversa, la función tiene que ser biyectiva']] },
    'fun-lincuad': { about: 'Rectas y parábolas: vértice, raíces y formas', kw: 'lineal cuadratica parabola vertice recta pendiente raices canonica' },
    'fun-poli': { about: 'Factorizar y hallar raíces de polinomios', kw: 'polinomio polinomica factorizar factorizada ruffini raices' },
    'fun-radmod': { about: 'Funciones con raíz y con módulo', kw: 'raiz radical modulo valor absoluto' },
    'fun-homrac': { about: 'Fracciones con x: dominio y asíntotas', kw: 'homografica racional asintota hiperbola' },
    'fun-explog': { about: 'Exponenciales y logaritmos', kw: 'exponencial logaritmo logaritmica ln' },
    'fun-comp': { about: 'Componer funciones f(g(x)) y repasar dominios', kw: 'composicion compuesta composicion de funciones fog gof dominio dominios', rel: [['der-reglas', 'Después: la regla de la cadena para derivar funciones compuestas']] },
    'der-tabla': { about: 'Derivar con la tabla y las propiedades básicas', kw: 'derivada derivar tabla suma resta' },
    'der-reglas': { about: 'Derivar productos, cocientes y funciones compuestas', kw: 'producto cociente cadena regla derivada compuesta', rel: [['fun-comp', 'Repasá primero la composición de funciones (la cadena la usa)'], ['der-tabla', 'Repasá la tabla de derivadas']] },
    'der-tangente': { about: 'Ecuación de la recta tangente', kw: 'recta tangente pendiente', rel: [['der-reglas', 'Necesitás saber derivar productos, cocientes y cadena']] },
    'der-extremos': { about: 'Dónde crece, decrece y tiene máximos o mínimos', kw: 'maximo minimo crecimiento decrecimiento puntos criticos extremos', rel: [['der-tabla', 'Repasá derivadas']] },
    'der-concav': { about: 'Concavidad y puntos de inflexión', kw: 'concavidad inflexion segunda derivada' },
    'der-estudio': { about: 'El estudio completo de una función, paso a paso', kw: 'estudio completo funcion asintotas grafico dominio raices', rel: [['fun-homrac', 'Repasá dominio y asíntotas de funciones racionales'], ['der-extremos', 'Extremos'], ['der-concav', 'Concavidad']] },
    'der-param': { about: 'Hallar el valor de una letra (mínimo, concavidad)', kw: 'parametro hallar k letra minimo concava' },
    'int-tabla': { about: 'Integrales por tabla (primitivas)', kw: 'integral indefinida tabla primitiva', rel: [['der-tabla', 'Integrar es lo contrario de derivar']] },
    'int-primitiva': { about: 'Hallar la primitiva que cumple F(a) = b', kw: 'primitiva condicion constante' },
    'int-sust': { about: 'Integrar por sustitución', kw: 'sustitucion cambio de variable', rel: [['der-reglas', 'Es la regla de la cadena al revés']] },
    'int-barrow': { about: 'Integral definida con la regla de Barrow', kw: 'definida barrow' },
    'int-areas': { about: 'Área entre dos curvas, incluso módulo y radical', kw: 'area entre curvas modulo radical', rel: [['int-barrow', 'Usa la regla de Barrow']] }
  };
  LESSONS.forEach(l => Object.assign(l, { about: '', kw: '', rel: [] }, META[l.id]));

  const api = { BLOCKS, LESSONS, STUDIES, GENERATORS, CARDS, FAMILIES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.C = api;
})(typeof window !== 'undefined' ? window : globalThis);
