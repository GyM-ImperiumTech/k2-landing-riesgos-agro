# RUNBOOK — Despliegue de la landing de reportes de riesgos en EC2

Sirve las 3 zonas (norte / centro / sur) desde un **único build** en la EC2
`k2-leads-app` (`3.88.80.218`), detrás de 3 subdominios que ya apuntan por DNS a
esa máquina:

- `reporte-norte.k2.com.pe`
- `reporte-centro.k2.com.pe`
- `reporte-sur.k2.com.pe`

La app deriva la zona del hostname (`src/App.tsx` → `zonaDesdeHost()`), así que
el mismo `dist/` funciona para los 3. La raíz `/` de cada subdominio redirige a
`/reporte/zona/<zona>` según corresponda.

> **Convención de la máquina:** cualquier escritura sobre esta EC2 (copiar el
> build, colocar el vhost, recargar nginx, correr certbot) es **producción** y
> requiere OK de Aaron antes de ejecutarse. Los pasos marcados con
> **[PRODUCCIÓN — requiere OK de Aaron]** tocan el servidor en vivo.

## Datos de acceso

| Dato | Valor |
|------|-------|
| Host EC2 | `ubuntu@3.88.80.218` |
| Llave SSH | `CRM K2/_CREDENCIALES_BACKUP_NO_COMPARTIR/k2-leads-key 3.pem` |
| Directorio del build en la EC2 | `/var/www/reporte-riesgos` |
| Vhost | `/etc/nginx/sites-available/reporte-riesgos.conf` (enlazado en `sites-enabled/`) |

El nombre de archivo de la llave lleva un espacio (`k2-leads-key 3.pem`):
entrecomillarlo siempre.

---

## 1. Compilar el build (local — no toca producción)

Compilar con base en la raíz (`VITE_BASE="/"`), porque en subdominio propio el
sitio cuelga de `/` y no de `/<repo>/` como en GitHub Pages.

PowerShell (Windows):

```powershell
$env:VITE_BASE = "/"
npm run build
```

Bash / EC2:

```bash
VITE_BASE="/" npm run build
```

Resultado: carpeta `dist/` lista para servir.

## 2. Copiar `dist/` a la EC2  **[PRODUCCIÓN — requiere OK de Aaron]**

Desde la raíz del repo. Ajustar la ruta de la llave a donde esté montada.

```bash
KEY="CRM K2/_CREDENCIALES_BACKUP_NO_COMPARTIR/k2-leads-key 3.pem"

# Crear el directorio destino la primera vez.
ssh -i "$KEY" ubuntu@3.88.80.218 "sudo mkdir -p /var/www/reporte-riesgos && sudo chown ubuntu:ubuntu /var/www/reporte-riesgos"

# Subir el build (se sincroniza el contenido de dist/).
rsync -avz --delete -e "ssh -i \"$KEY\"" dist/ ubuntu@3.88.80.218:/var/www/reporte-riesgos/
```

Alternativa sin rsync (scp):

```bash
scp -i "$KEY" -r dist/* ubuntu@3.88.80.218:/var/www/reporte-riesgos/
```

## 3. Colocar el vhost de nginx  **[PRODUCCIÓN — requiere OK de Aaron]**

```bash
KEY="CRM K2/_CREDENCIALES_BACKUP_NO_COMPARTIR/k2-leads-key 3.pem"

# Subir el archivo de este paquete a la EC2.
scp -i "$KEY" docs/deploy-ec2/reporte-riesgos.nginx.conf ubuntu@3.88.80.218:/tmp/reporte-riesgos.conf

# Instalarlo y habilitarlo.
ssh -i "$KEY" ubuntu@3.88.80.218 '
  sudo mv /tmp/reporte-riesgos.conf /etc/nginx/sites-available/reporte-riesgos.conf
  sudo ln -sf /etc/nginx/sites-available/reporte-riesgos.conf /etc/nginx/sites-enabled/reporte-riesgos.conf
'
```

## 4. Validar y recargar nginx  **[PRODUCCIÓN — requiere OK de Aaron]**

```bash
ssh -i "$KEY" ubuntu@3.88.80.218 "sudo nginx -t && sudo systemctl reload nginx"
```

`nginx -t` debe imprimir `syntax is ok` / `test is successful` antes de
recargar. Si falla, NO recargar: corregir el vhost primero.

En este punto los 3 subdominios ya responden por HTTP (:80).

## 5. Emitir el certificado TLS (certbot)  **[PRODUCCIÓN — requiere OK de Aaron]**

Un solo certificado con los 3 subdominios como SAN. Ver `certbot.txt`.

```bash
ssh -i "$KEY" ubuntu@3.88.80.218 '
  sudo certbot --nginx \
    -d reporte-norte.k2.com.pe \
    -d reporte-centro.k2.com.pe \
    -d reporte-sur.k2.com.pe
'
```

certbot reescribe el bloque `:80` para redirigir a HTTPS y genera el bloque
`:443` con las rutas de los certificados. No hace falta editar el vhost a mano.

## 6. Verificar  **[PRODUCCIÓN — solo lectura]**

```bash
curl -I https://reporte-norte.k2.com.pe
curl -I https://reporte-centro.k2.com.pe
curl -I https://reporte-sur.k2.com.pe
```

Esperado: `HTTP/2 200` en cada uno. Además, en el navegador, cada subdominio
debe redirigir la raíz `/` a su zona:

- `reporte-norte.k2.com.pe/`  → `/reporte/zona/norte`
- `reporte-centro.k2.com.pe/` → `/reporte/zona/centro`
- `reporte-sur.k2.com.pe/`    → `/reporte/zona/sur`

Y un `curl -I http://reporte-norte.k2.com.pe` debe devolver `301` hacia HTTPS.

---

## Redespliegues posteriores (solo cambia el contenido)

Si el vhost y el certificado ya están puestos, un release nuevo es solo pasos
**1, 2 y 4** (recompilar, `rsync`, `reload nginx`). El vhost y certbot no se
vuelven a tocar.

## Rollback

`dist/` es estático; para volver a la versión anterior basta con volver a
subir el build previo a `/var/www/reporte-riesgos/`. Conviene guardar el `dist/`
anterior o recompilar desde el commit previo antes de sobrescribir.
