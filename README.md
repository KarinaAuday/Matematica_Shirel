# Mate Repaso

Aplicación web para preparar exámenes de Matemática de secundaria: **Funciones, Derivadas e Integrales**.

## Qué incluye

- Plan diario que se reparte solo entre hoy y la fecha de cada examen
- 20 lecciones con idea, ejemplo, errores típicos, gráfico y ejercicios corregidos
- Ejercicios con números al azar para practicar sin límite
- Estudio de funciones guiado paso a paso
- Graficador con parámetros y derivada
- Tarjetas de fórmulas, simulacro con reloj y cuaderno de errores
- Resumen de avance para copiar y enviar

## Usarla en la computadora

Abrir `index.html` con doble clic. No necesita instalar nada.

El avance se guarda en el navegador de cada dispositivo; no se sincroniza entre celular y computadora.

## Publicar en GitHub Pages

1. Crear en GitHub un repositorio vacío llamado `mate-repaso`.
2. Subir el código (reemplazar `USUARIO`):

   ```
   git remote add origin https://github.com/USUARIO/mate-repaso.git
   git push -u origin main
   ```

3. En el repositorio: **Settings → Pages → Deploy from a branch → main / (root) → Save**.
4. En un par de minutos queda en `https://USUARIO.github.io/mate-repaso/`.

Cada `git push` posterior actualiza el sitio.

## Modificar contenidos

Todo está en `js/content.js`. Después de editar, comprobar las respuestas con:

```
node tests/verificar.js
```

## Estructura

| Archivo | Función |
|---|---|
| `js/content.js` | Lecciones, ejercicios, estudios y tarjetas |
| `js/math.js` | Lectura y corrección de respuestas |
| `js/plan.js` | Reparto del plan según fechas |
| `js/graph.js` | Graficador |
| `js/app.js` | Pantallas |
| `tests/verificar.js` | Comprobación numérica de las respuestas |
