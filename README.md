# K2 · Reportes de riesgo minero

Landing del **reporte de riesgo sectorial**, en tres variantes de zona minera (norte, centro y sur),
que se envía por correo personalizado a gerentes de operaciones. No es un portal de navegación
libre: se llega por el enlace del correo, y su función es generar valor y posicionar la marca antes
de cualquier conversación comercial.

Es la **primera pieza** de una secuencia de cuatro correos que está planificada. Las otras tres
—noticia de refuerzo, casos de éxito y suscripción al boletín— todavía no están desarrolladas: en el
repositorio existen sus rutas y una versión heredada de un diseño anterior, nada más.

| | |
|---|---|
| **Empresa** | K2 Seguridad y Resguardo |
| **Producto** | Landing del reporte de riesgo (3 variantes de zona) |
| **Rubro** | Minería (riesgos) |
| **En vivo** | https://josehpcabanillas.github.io/k2-reportes-mineria/ — **provisional, ver abajo** |
| **Servidor** | ninguno propio todavía; destino previsto: EC2 `k2-leads-app` (3.88.80.218), como las otras landings de K2 |
| **Backend** | ninguno para los reportes. Solo la landing del formulario usa Supabase |
| **Origen del código** | Proyecto de **Lovable** |

> **El despliegue actual NO sigue el estándar del equipo.** Las otras cuatro landings de K2 corren
> en la EC2 `k2-leads-app` con un vhost de nginx por subdominio. Estos reportes están en GitHub
> Pages, servidos desde un repositorio público aparte
> ([`josehpcabanillas/k2-reportes-mineria`](https://github.com/josehpcabanillas/k2-reportes-mineria))
> que contiene **solo el build**. Se hizo así para poder compartir un enlace abierto antes de tener
> subdominio. Migrarlo a `k2.com.pe` es el primer pendiente de la lista.

---

## Qué está hecho y qué no

**Lo que está terminado son tres páginas**, una por zona, del mismo reporte:

| Ruta | Estado |
|---|---|
| `/reporte/zona/norte` | **Terminada.** 7 bloques, revisada en escritorio, tablet y móvil |
| `/reporte/zona/centro` | **Terminada** |
| `/reporte/zona/sur` | **Terminada** |

La raíz redirige a `/reporte/zona/norte`.

**Sin desarrollar.** Estas tres rutas existen en `App.tsx` y renderizan una versión heredada de un
diseño anterior. No tienen el trabajo de portada, tipografía, contraste ni adaptación a móvil del
reporte, y su contenido no está revisado. Se conservan porque son las piezas 2, 3 y 4 de la
secuencia de correos planificada:

| Ruta | Pieza prevista |
|---|---|
| `/reporte/noticia/:zona` | Noticia de refuerzo, ~1 semana después |
| `/reporte/casos-exito/:zona` | Casos de éxito de K2 |
| `/suscribirse-mineria` | Suscripción al boletín. Es la única que escribe en Supabase |

No enviarlas por correo hasta rehacerlas.

### Los 7 bloques del reporte

| # | Bloque | Varía por zona |
|---|---|---|
| — | Portada | sí (ámbito) |
| 01 | Radar Regional (4 noticias, carrusel) | sí |
| 02 | Lectura Regional K2 | sí |
| 03 | Mapa de Riesgo Minero Perú | no |
| 04 | Radar Internacional (3 noticias) | no |
| 05 | Proyecciones y Recomendaciones | sí |
| 06 | Experiencia K2 | no |
| 07 | Metodología y Fuentes | no |

---

## Contenido editorial: no se reescribe

Todo el texto —titulares, fechas, cifras, fuentes, niveles de riesgo, Lecturas K2 y
recomendaciones— está **transcrito literal** de los tres documentos Word que entrega el analista, y
vive en un solo archivo: `src/data/reporteRiesgoMineria.ts`.

Regla del cliente, explícita: no corregir editorialmente, no resumir, no ampliar, no cambiar
palabras, no buscar noticias más nuevas, no reemplazar fuentes ni acortar URLs. Los enlaces "Ver
fuente oficial" usan exactamente la URL del documento.

La única excepción acordada son las explicaciones de la Lectura Regional, que se condensaron a
pedido del cliente; el texto literal se conserva en el campo `explicacionOriginal` de cada patrón.

### Imágenes

Los collages oficiales del mes están en `src/assets/Collages_Radar_Mineria_Agosto_2026/`
(1920×1080, 14.5 MB) y las versiones que usa el sitio en `src/assets/noticias/oficiales/`
(1600×900, calidad 82, 3.9 MB). No se recortó ni reencuadró ninguna: solo se recomprimieron, porque
14.5 MB es inviable en móvil. La correspondencia noticia↔archivo está anotada en los imports de
`reporteRiesgoMineria.ts`.

Para el mes siguiente: reemplazar los collages, volver a correr la recompresión y verificar que cada
noticia quede con la suya.

---

## Medición

Todo pasa por `src/lib/analytics.ts`. Cada evento se empuja **siempre al `dataLayer`** y, si hay
GA4, además por `gtag`. Así se puede capturar desde GTM aunque no se use GA4.

**No hay IDs asignados todavía.** Sin `VITE_GA4_ID` ni `VITE_GTM_ID` el módulo queda en no-op: no
carga scripts ni envía nada. Se activa definiendo las variables en `.env.production` y recompilando
— no hay que tocar componentes.

| Evento | Cuándo | Parámetros propios |
|---|---|---|
| `reporte_view` | al abrir la landing | `zona`, `page_path`, `page_location`, `page_title` |
| `reporte_seccion_view` | al entrar cada bloque en pantalla, **una sola vez** | `seccion`, `seccion_nombre`, `seccion_numero`, `zona` |
| `reporte_noticia_slide` | cambio de noticia **deliberado** (clic, flecha o deslizamiento) | `radar`, `zona`, `posicion`, `total`, `titular` |
| `reporte_fuente_click` | clic en "Ver fuente oficial" (noticia o mapa) | `radar`, `zona`, `titular`, `fuente`, `url` |
| `reporte_cta_k2_click` | clic en "Conocer más de K2" | `zona`, `destino` |

Notas de implementación que no son obvias:

- **`reporte_seccion_view` es la métrica del activo**: mide hasta qué bloque llegó cada gerente, que
  es el dato que interesa de un envío por correo. Usa `IntersectionObserver`, no eventos de scroll,
  y se protege con un `useRef` además de `disconnect()` — sin ese ref, un re-render del efecto
  duplicaba el conteo. Hay test: `SeccionReporte.test.tsx`.
- **El avance automático del carrusel NO emite evento.** Solo el cambio manual, distinguido por el
  parámetro `origen`. De lo contrario el embudo se llenaría de interacciones que nadie hizo.
- **`page_location` va con la URL completa a propósito**: de ahí lee GA4 los `utm_*` de las
  campañas de correo. `page_path` va sin la query, que es lo que conviene agrupar por zona.
  La landing es un SPA y la vista de página se envía a mano (`send_page_view: false`).
- **Las UTMs van en el enlace del correo, sin configuración extra.** La ruta ya identifica la zona,
  así que `utm_content` por zona es redundante. Para distinguir destinatarios, `utm_term` o un
  parámetro propio — **nunca datos personales en la URL**.

---

## Desarrollo

```bash
npm ci
npm run dev
```

Abre `http://localhost:8080/reporte/zona/norte`.

```bash
npx tsc --noEmit -p tsconfig.app.json   # tipos
npx vitest run                          # tests
```

## Desplegar

Hoy publica en GitHub Pages, en un solo comando:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\publicar-pages.ps1
```

Compila, arma la carpeta de despliegue y hace `push --force` al repositorio público del sitio.
Tarda alrededor de un minuto en propagarse.

**Ejecutarlo desde PowerShell, no desde Git Bash.** Bash convierte los valores que empiezan con `/`
en rutas de Windows (`VITE_BASE=/k2-reportes-mineria/` se transforma en
`C:/Program Files/Git/k2-reportes-mineria/`) y el sitio sale roto sin ningún error visible.

Tres detalles del despliegue que no son opcionales:

- **`base` sale de `VITE_BASE`**, porque en Pages el sitio cuelga de `/<repo>/` y no de la raíz.
- **`BrowserRouter` lleva `basename={import.meta.env.BASE_URL}`** o ninguna ruta hace match.
- **Cada ruta se publica como carpeta con su propio `index.html`.** Pages no reescribe rutas: sin
  eso, `/reporte/zona/norte` devuelve HTTP 404 aunque el `404.html` renderice la página igual.

### Cuando se migre a un subdominio de k2.com.pe

El build ya está parametrizado: `VITE_BASE="/"` y desaparecen tanto el `404.html` como las carpetas
por ruta (nginx resuelve el SPA con `try_files $uri $uri/ /index.html`, igual que el vhost del
observatorio). El resto del código no cambia.

---

## Pendientes conocidos

- **Migrar de GitHub Pages al estándar del equipo** (EC2 `k2-leads-app` + vhost de nginx en un
  subdominio de `k2.com.pe`). Mientras siga en Pages hay dos repositorios que mantener y el enlace
  lleva `github.io`.
- **Revisar las políticas RLS de la tabla `subscribers` en Supabase** antes de enviar el cuarto
  correo. La clave que viaja en el bundle es la *publishable*, diseñada para ir en el cliente, así
  que la protección depende enteramente de esas políticas. Es el único punto con implicancia de
  seguridad abierto.
- **Desarrollar las piezas 2, 3 y 4 de la secuencia.** Hoy solo son rutas con un diseño heredado.
- **Asignar IDs de GA4 y/o GTM.** Hoy la medición está cableada pero apagada.
- **Los bloques a sangre completa usan `100vw`**, que incluye la barra de scroll clásica: en
  escritorio quedan 15px más anchos que el área visible y ~7.5px descentrados. El
  `overflow-x-hidden` lo recorta, así que no hay scroll horizontal, y en móviles reales no ocurre
  porque la barra es superpuesta. Corregirlo implica tocar `FullBleed`, que afecta al diseño de
  escritorio ya aprobado.
- **La ingesta de noticias sigue siendo manual.** El analista transcribe los tres Word a mano. La
  automatización tiene su propio repositorio reservado: `k2-automatizacion-riesgos`.

---

## Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Contenido editorial | `src/data/reporteRiesgoMineria.ts` |
| Medición | `src/lib/analytics.ts` |
| Rutas | `src/App.tsx` |
| Bloques del reporte | `src/components/reporte/` |
| Publicación | `scripts/publicar-pages.ps1` |
| Guía de traspaso (GA4, dominio, UTMs) | `docs/ENTREGA-TECNICA.md` |
| Registro de decisiones de diseño | `CLAUDE.md` |

`CLAUDE.md` guarda el porqué de cada decisión visual, con las mediciones que la respaldan. Varias
que parecen arbitrarias resuelven un defecto concreto: revertirlas lo reintroduce.
