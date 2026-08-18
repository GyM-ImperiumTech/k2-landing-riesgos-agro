# Relevo — trabajar en este repo sin romper el reporte

Joseph está fuera. Este documento existe para que puedan avanzar sin consultarle y sin
dañar el diseño del reporte, que ya está aprobado por el cliente.

---

## 1. Qué está aprobado y cerrado

Estas tres páginas están revisadas y aprobadas en escritorio, tablet y móvil:

```
/reporte/zona/norte
/reporte/zona/centro
/reporte/zona/sur
```

**Punto de restauración:** el tag `v1.0-reporte-agosto-2026` apunta al commit exacto de ese
estado. Es inmutable: pase lo que pase, siempre se puede volver.

> **El tag es la única protección real que hay hoy.** GitHub no aplica reglas de rama
> (`rulesets`) en repositorios privados con el plan Free de la organización — lo avisa al
> intentar crearlas. Es decir: nada impide técnicamente un `force push` o borrar `main`, así que
> la disciplina es manual. Si se necesita protección real, hay que subir la organización a
> GitHub Team.

```bash
git fetch --tags

# ver qué cambió respecto al diseño aprobado
git diff v1.0-reporte-agosto-2026 -- src/

# recuperar un archivo suelto que se rompió
git checkout v1.0-reporte-agosto-2026 -- src/components/reporte/NoticiaHeroCarousel.tsx

# volver TODO el código al estado aprobado (no borra el historial)
git revert --no-commit v1.0-reporte-agosto-2026..HEAD && git commit
```

---

## 2. El riesgo real: los componentes compartidos

El reporte no es una página monolítica: se arma con componentes que **también usan las otras
rutas**. Si se editan para adaptar otra landing, el reporte se rompe en silencio — compila,
despliega y se ve mal recién en producción.

| Archivo | Lo consumen | Qué rompe si se toca |
|---|---|---|
| `components/reporte/FullBleed.tsx` | 7 archivos | La alineación de **todos** los títulos con el texto. `COLUMNA_HERO` es el eje compartido |
| `components/reporte/PublicReportShell.tsx` | 6 archivos | El armazón: portada, orden de bloques, footer |
| `lib/reportSeverity.ts` | 6 archivos | Los colores por nivel de riesgo, en mapa, titulares y píldoras a la vez |
| `components/k2/ReportHeading.tsx` | 5 archivos | El formato único de los títulos de sección |
| `components/reporte/NoticiaHeroCarousel.tsx` | 3 archivos | Los dos carruseles (regional e internacional) |

**Regla para duplicar o adaptar:** no editar estos archivos para el caso nuevo. Dos salidas
limpias:

1. **Agregar un prop con valor por defecto**, para que el reporte siga comportándose igual.
   Es lo que ya se hizo con `SomosK2Hero` (`cta`) y `NoticiaHeroCarousel` (`radar`, `zona`).
2. **Copiar el componente** con otro nombre y modificar la copia. Duplicar código es
   preferible a romper una página aprobada por el cliente.

Antes de tocar cualquier cosa del layout, leer `CLAUDE.md`. Guarda el porqué de cada decisión
visual **con la medición que la respalda**. Varias parecen arbitrarias y no lo son: revertirlas
reintroduce un defecto ya corregido. Los tres casos que más se repiten:

- **El justificado está quitado a propósito** en todos los anchos. Sin partición de palabras
  abre ríos entre palabras; el cliente lo rechazó dos veces.
- **En móvil la foto del carrusel va en una banda propia**, no detrás del texto. Superponerlas
  en 360px obliga a oscurecer tanto la imagen que no se lee ni se ve la foto.
- **El mapa reparte en 3 columnas desde `lg`, no desde `md`.** A 768px la silueta del Perú
  quedaba en 132px de ancho entre dos muros de texto.

---

## 3. Verificar antes de publicar

```bash
npx tsc --noEmit -p tsconfig.app.json
npx vitest run
```

Y en el navegador, con el reporte abierto a **375px de ancho**, comprobar en la consola que no
haya desbordes laterales:

```js
const W = document.documentElement.clientWidth;
[...document.querySelectorAll('body *')]
  .filter(el => { const r = el.getBoundingClientRect();
    return r.width && !el.closest('[class*="overflow-x-auto"]') && (r.right > W + 1.5 || r.left < -1.5); })
  .map(el => el.className);   // debe salir vacío
```

Es el defecto que más veces apareció en este proyecto: el hero está en `overflow-hidden`, así
que un desborde **no** genera scroll — recorta el contenido y no se nota hasta verlo en un
teléfono.

---

## 4. Conexiones: qué hay y qué no

| | Estado |
|---|---|
| **GA4 / GTM** | Cableado y apagado. Se activa con `VITE_GA4_ID` / `VITE_GTM_ID` en `.env.production` y recompilando. Cero código |
| **UTMs** | Funcionan tal cual. Van en el enlace del correo; `page_location` ya viaja completo |
| **Meta Pixel** | **No existe** en este proyecto |
| **LinkedIn Insight** | **No existe** |
| **Hermes** | **No conectado.** El formulario escribe directo en Supabase, no en el pipeline como las otras landings |

Los cinco eventos que ya se emiten están documentados en el `README.md`, con sus parámetros.
Todos se empujan al `dataLayer`, así que **desde GTM se puede instalar Pixel y LinkedIn y
mapear nuestros eventos sin tocar el código**. Es el camino corto.

> **Antes de conectar el Pixel, leer esto.** El dataset de Meta es compartido entre las
> landings de K2. El README de `k2-landing-observatorio` documenta la regla: un activo de
> contenidos **no debe emitir `Lead`**, porque las campañas optimizan hacia un solo evento y
> una campaña comercial terminaría persiguiendo lectores de reporte —mucho más baratos—
> degradando la calidad del lead. El reporte de riesgo es exactamente ese tipo de activo.

---

## 5. Publicar

```powershell
powershell -ExecutionPolicy Bypass -File scripts\publicar-pages.ps1
```

Desde **PowerShell, no Git Bash** (Bash convierte los valores que empiezan con `/` en rutas de
Windows y el sitio sale roto sin error visible).

El script hace `push --force` a **`GyM-ImperiumTech/k2-reportes-mineria`**, un repositorio
aparte de la misma organización que contiene solo el build. Hace falta permiso de escritura ahí;
si el push falla con 403, es eso: pedir acceso a ese repo.

---

## 6. Pendientes, en orden de importancia

1. **Revisar las políticas RLS de `subscribers` en Supabase** antes de publicar el formulario.
   La clave del bundle es la *publishable*: la protección depende enteramente de esas
   políticas. Es el único punto con implicancia de seguridad abierto.
2. **Mover el sitio al estándar del equipo** (EC2 `k2-leads-app` + vhost de nginx en un
   subdominio de `k2.com.pe`). Mientras siga en GitHub Pages hay dos repos que mantener y la
   URL lleva `github.io`.
3. **Desarrollar las piezas 2, 3 y 4** de la secuencia de correos. Hoy son rutas con un diseño
   heredado; no enviarlas por correo así.
4. **Asignar los IDs de GA4/GTM.**
