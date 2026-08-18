# Entrega técnica — Reportes de riesgo minero K2

Para quien se encargue de conectar la medición (GA4 / Google Tag Manager) y de
poner el dominio propio de K2. No hace falta tocar el contenido editorial ni el
diseño para nada de esto.

---

## 1. Qué es y dónde vive

Tres landings públicas (una por zona minera) que se envían por correo a gerentes
de operaciones. No hay login, no hay backend: son páginas estáticas.

| | Repositorio | Contiene |
|---|---|---|
| Fuente | `GyM-ImperiumTech/k2-landing-riesgos` (**privado**) | Código, contenido editorial, imágenes |
| Sitio | `josehpcabanillas/k2-reportes-mineria` (**público**) | Solo la salida de `npm run build` |

GitHub Pages publica desde el repo público. El repo del sitio **se reescribe
entero en cada despliegue** (`git push --force`): no edites nada ahí a mano, se
pierde en el siguiente deploy.

URLs actuales:

- https://josehpcabanillas.github.io/k2-reportes-mineria/reporte/zona/norte
- https://josehpcabanillas.github.io/k2-reportes-mineria/reporte/zona/centro
- https://josehpcabanillas.github.io/k2-reportes-mineria/reporte/zona/sur

Otras rutas ya publicadas, pendientes de rediseño: `/reporte/noticia/:zona`,
`/reporte/casos-exito/:zona`, `/suscribirse-mineria`.

## 2. Levantarlo en local

```bash
npm install
npm run dev
```

Requiere Node 18+. Abre `http://localhost:8080/reporte/zona/norte`.

## 3. Publicar cambios

```powershell
powershell -ExecutionPolicy Bypass -File scripts\publicar-pages.ps1
```

Compila, arma la carpeta de despliegue y hace push al repo público. Tarda ~1
minuto en propagarse. **Ejecutarlo desde PowerShell, no desde Git Bash**: Bash
convierte los valores que empiezan con `/` en rutas de Windows y el sitio sale
roto (`VITE_BASE=/k2-reportes-mineria/` se transforma en
`C:/Program Files/Git/k2-reportes-mineria/`).

## 4. Conectar GA4 o Tag Manager

Ya está todo el cableado hecho en `src/lib/analytics.ts`. **No hay que escribir
código**: basta con definir las variables de entorno antes de compilar. Sin
ellas, el módulo no hace nada (ni carga scripts ni envía eventos), así que en
desarrollo no se ensucian los datos.

Crear un `.env.production` en la raíz del repo privado:

```
VITE_GA4_ID=G-XXXXXXXXXX
VITE_GTM_ID=GTM-XXXXXXX
```

Se pueden usar las dos a la vez o solo una. El módulo carga el script
correspondiente y **siempre** empuja los eventos a `window.dataLayer`, así que
desde GTM se pueden capturar como *Custom Event* sin depender de GA4.

### Eventos que ya se disparan

| Evento | Cuándo | Parámetros |
|---|---|---|
| `reporte_view` | Al abrir la landing | `zona`, `page_path` |
| `reporte_seccion_view` | Al entrar cada bloque en pantalla (una sola vez por sesión) | `seccion`, `seccion_nombre`, `seccion_numero`, `zona` |
| `reporte_noticia_slide` | Al cambiar de noticia **a propósito** (clic, flecha o deslizamiento; NO el avance automático) | `radar` (`regional`/`internacional`), `zona`, `posicion`, `total`, `titular` |
| `reporte_fuente_click` | Al abrir la fuente oficial de una noticia o del mapa | `radar`, `zona`, `titular`, `fuente`, `url` |
| `reporte_cta_k2_click` | Al pulsar "Conocer más de K2" | `zona`, `destino` |

Las secciones (`seccion`) son: `radar-regional`, `lectura-regional`,
`mapa-riesgo`, `radar-internacional`, `proyecciones`, `experiencia-k2`,
`metodologia`. Con `reporte_seccion_view` se puede medir hasta dónde llegó cada
gerente, que es el dato que interesa del envío por correo.

### UTMs para los envíos por correo

Los `utm_*` van en el enlace del correo, tal cual:

```
https://reportes.k2.com.pe/reporte/zona/norte?utm_source=correo&utm_medium=email&utm_campaign=reporte-agosto-2026&utm_content=norte
```

Dos cosas que conviene saber de esta landing en concreto:

- Es una SPA y la vista de página se envía **a mano** (`send_page_view: false`).
  El evento `page_view` incluye `page_location` con la URL completa, que es de
  donde GA4 lee los `utm_*`; y `page_path` sin la query, que es lo que conviene
  agrupar en los informes por zona. No hace falta configurar nada extra.
- La ruta ya identifica la zona, así que `utm_content` por zona es redundante
  salvo que se quiera comparar campañas entre sí. Para distinguir destinatarios
  concretos, lo más limpio es `utm_term` o un parámetro propio; evitar meter
  datos personales en la URL.

## 5. Poner el dominio de K2

Objetivo: que la URL sea de K2 y no diga `github.io`. Por ejemplo
`https://reportes.k2.com.pe/reporte/zona/norte`.

1. **DNS**: crear un registro `CNAME` para `reportes` (o el subdominio que se
   elija) apuntando a `josehpcabanillas.github.io`.
2. **Repo público**: en `Settings → Pages → Custom domain`, escribir
   `reportes.k2.com.pe` y guardar. Marcar **Enforce HTTPS** cuando GitHub
   termine de emitir el certificado (tarda unos minutos).
3. **Ruta base**: con dominio propio el sitio cuelga de la raíz, no de
   `/k2-reportes-mineria/`. Hay que cambiar dos valores en
   `scripts\publicar-pages.ps1`:

   ```powershell
   $BASE = "/"
   ```

   y añadir el archivo `CNAME` a la carpeta de despliegue (si no, GitHub lo
   borra en cada push forzado):

   ```powershell
   Set-Content -Path "$trabajo\CNAME" -Value "reportes.k2.com.pe" -Encoding ascii
   ```

   Volver a ejecutar el script. Sin el paso 3 los assets y las rutas apuntarían
   a `/k2-reportes-mineria/...` sobre el dominio nuevo y la página saldría en
   blanco.

**Alternativa recomendada a medio plazo**: mover ambos repos a una organización
de GitHub de K2, o desplegar en Cloudflare Pages / Netlify conectados al repo
privado. Eso permite tener el sitio público sin que el código quede en un repo
público, y desliga el proyecto de una cuenta personal.

## 6. Privacidad e indexación

Las páginas llevan `<meta name="robots" content="noindex, nofollow">` y el
`public/robots.txt` bloquea todo. **El enlace sigue siendo abierto**: cualquiera
que lo tenga puede verlo, que es justo lo que hace falta para mandarlo por
correo. Si se necesita acceso restringido de verdad, hay que pasar a un hosting
con autenticación — GitHub Pages no lo permite.

## 7. Pendientes conocidos

- **Supabase / RLS**: la landing `/suscribirse-mineria` escribe en la tabla
  `subscribers`. La clave que viaja en el bundle es la *publishable* (anon),
  diseñada para ir en el cliente, así que la protección depende enteramente de
  las políticas RLS de esa tabla. **Revisarlas antes de publicar el formulario**.
- **`.env` está commiteado** en el repo privado y no figura en `.gitignore`.
  Solo tiene esa clave publishable, pero conviene ordenarlo.
- Las landings 2, 3 y 4 de la secuencia de correos siguen con el diseño anterior:
  no tienen el trabajo de portada, tipografía ni responsive del reporte.

## 8. Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Contenido editorial (noticias, lecturas K2, proyecciones, fuentes) | `src/data/reporteRiesgoMineria.ts` |
| Medición | `src/lib/analytics.ts` |
| Rutas | `src/App.tsx` |
| Secciones del reporte | `src/components/reporte/` |
| Imágenes oficiales del mes | `src/assets/noticias/oficiales/` (originales en `src/assets/Collages_Radar_Mineria_Agosto_2026/`) |
| Decisiones de diseño y su porqué | `CLAUDE.md` |

`CLAUDE.md` tiene el registro de por qué cada pieza está como está. Antes de
cambiar algo del layout conviene leerlo: varias decisiones que parecen
arbitrarias resuelven un defecto concreto ya medido.
