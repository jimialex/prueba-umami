# Manual de uso de Umami

## Objetivo

Este proyecto levanta un stack local con:

- `web`: interfaz local en `http://localhost:3500`
- `api`: backend FastAPI en `http://localhost:8500`
- `umami`: analítica self-hosted en `http://localhost:3001`
- `postgres`: base de datos compartida por FastAPI y Umami

Este documento cubre:

1. Cómo usar Umami en local dentro de este proyecto.
2. Cómo conectarlo a otro sitio web en local, específicamente `../documente-web`.
3. Qué cambiar para llevarlo a producción.

## Accesos iniciales

Con una base nueva, los accesos esperados son:

- Frontend local: `http://localhost:3500`
- API local: `http://localhost:8500`
- Swagger: `http://localhost:8500/api/docs`
- Umami local: `http://localhost:3001`
- Usuario inicial de Umami: `admin`
- Password inicial de Umami: `umami`

Si la base de Umami ya existía, la contraseña puede ser otra, porque Umami conserva credenciales en PostgreSQL.

## Uso local de este proyecto

### 1. Levantar el stack

Desde la raíz de este proyecto:

```bash
cp .env.example .env
make build
make up
```

### 2. Verificar que Umami esté activo

```bash
docker compose ps
docker compose logs -f umami
```

Debes poder abrir:

- `http://localhost:3001`

### 3. Primer ingreso a Umami

1. Entra a `http://localhost:3001`.
2. Inicia sesión con `admin / umami`.
3. Cambia la contraseña.
4. Ve a `Settings -> Websites`.
5. Crea un sitio nuevo.
6. Guarda el `Website ID`.

Ese `Website ID` es el identificador que usarás en cualquier web que quieras medir.

## Cómo usar Umami en cualquier sitio web

La integración básica consiste en insertar el script de Umami en el `<head>` del sitio:

```html
<script
  defer
  src="http://localhost:3001/script.js"
  data-website-id="TU_WEBSITE_ID"
></script>
```

Notas:

- En local, el `src` normalmente será `http://localhost:3001/script.js`.
- En producción, el `src` debe apuntar a tu dominio de analytics, por ejemplo `https://analytics.midominio.com/script.js`.
- `data-website-id` sale del sitio que creaste en Umami.

### Eventos personalizados

Si quieres registrar eventos de producto:

```html
<script>
  window.umami = window.umami || function() { (window.umami.q = window.umami.q || []).push(arguments); };
</script>
```

Luego, desde tu aplicación:

```js
window.umami?.track("document_uploaded");
window.umami?.track("document_processed", { pages: 5, type: "pdf" });
```

## Integración local con `../documente-web`

### Contexto

`documente-web` es una app Next.js separada. Su layout principal está en:

- `../documente-web/src/app/layout.tsx`

Por ahora ese repo no tiene integración de Umami, así que debes agregar el script manualmente.

### 1. Levantar ambos proyectos en local

Primero, en este repo:

```bash
cd /home/alex/worksite/llamitai/prueba-posthog
make up
```

Después, en `documente-web`:

```bash
cd /home/alex/worksite/llamitai/documente-web
cp .env.example .env
docker compose up
```

Si prefieres correr `documente-web` sin Docker y ya tienes dependencias instaladas:

```bash
cd /home/alex/worksite/llamitai/documente-web
pnpm install
pnpm dev
```

### 2. Crear el sitio de `documente-web` dentro de Umami

En `http://localhost:3001`:

1. Ve a `Settings -> Websites`.
2. Crea un sitio llamado, por ejemplo, `documente-web local`.
3. Usa como dominio uno de estos:
   - `localhost`
   - `localhost:3000`
   - `localhost:3400`

Usa el puerto real con el que estés levantando `documente-web`.

### 3. Agregar variables sugeridas a `documente-web`

En `../documente-web/.env` agrega:

```env
NEXT_PUBLIC_UMAMI_SCRIPT_URL=http://localhost:3001/script.js
NEXT_PUBLIC_UMAMI_WEBSITE_ID=REEMPLAZAR_CON_EL_WEBSITE_ID
```

### 4. Integrar el script en `documente-web`

En `../documente-web/src/app/layout.tsx`, agrega `next/script` y monta el script solo si ambas variables existen.

Ejemplo:

```tsx
import Script from "next/script";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const umamiScriptUrl = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL;
  const umamiWebsiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

  return (
    <html lang="es" className="h-full bg-white">
      <head>
        <PublicEnvScript />
        {umamiScriptUrl && umamiWebsiteId ? (
          <Script
            defer
            src={umamiScriptUrl}
            data-website-id={umamiWebsiteId}
          />
        ) : null}
      </head>
      <body
        suppressHydrationWarning={true}
        className={`h-full overflow-auto ${poppins.variable} ${firaCode.variable} ${inter.variable} ${workSans.variable}`}>
        <div className="dark:bg-boxdark-2 dark:text-bodydark h-screen">
          {children}
          <Toaster />
        </div>
      </body>
    </html>
  );
}
```

### 5. Verificar que los eventos entren

1. Abre `documente-web`.
2. Navega por varias pantallas.
3. Vuelve a Umami.
4. Revisa el dashboard del sitio creado.

Si no aparecen visitas:

- confirma que `script.js` responde en `http://localhost:3001/script.js`
- confirma que el `Website ID` es correcto
- confirma que el dominio configurado en Umami coincide con `localhost`, `localhost:3000` o `localhost:3400`

## Recomendación para pruebas locales

Si quieres usar este repo solo como servidor de analítica local para otros proyectos:

```bash
cd /home/alex/worksite/llamitai/prueba-posthog
docker compose up -d postgres umami
```

Con eso basta para servir Umami en `3001`.

## Reinicio limpio de la base local

Si quieres resetear todo y volver a credenciales iniciales:

```bash
docker compose down --remove-orphans
docker volume rm prueba-posthog_postgres_data
docker compose up -d --build
```

Después vuelve a entrar a Umami con:

- usuario: `admin`
- password: `umami`

## Pasos para producción

## 1. Publicar Umami con un dominio propio

Necesitas un dominio o subdominio, por ejemplo:

- `analytics.midominio.com`

Ese dominio debe apuntar al servidor donde corre Umami.

## 2. Poner Umami detrás de un reverse proxy

Opciones típicas:

- Nginx
- Nginx Proxy Manager
- Traefik
- Caddy

La idea es exponer públicamente el proxy y dejar Umami escuchando internamente en `3000`.

Ejemplo conceptual:

- dominio público: `https://analytics.midominio.com`
- destino interno: `http://umami:3000`

## 3. Usar variables seguras

En producción cambia al menos:

- `UMAMI_APP_SECRET`
- `POSTGRES_PASSWORD`

No uses `change-me` ni contraseñas de desarrollo.

## 4. Configurar el sitio en Umami con el dominio real

Dentro de Umami crea el website con el dominio final, por ejemplo:

- `documente.midominio.com`

## 5. Integrar el script con URL de producción

En la web que quieras medir:

```html
<script
  defer
  src="https://analytics.midominio.com/script.js"
  data-website-id="TU_WEBSITE_ID"
></script>
```

## 6. Recomendación para `documente-web` en producción

Para `documente-web`, las variables deberían quedar así:

```env
NEXT_PUBLIC_UMAMI_SCRIPT_URL=https://analytics.midominio.com/script.js
NEXT_PUBLIC_UMAMI_WEBSITE_ID=TU_WEBSITE_ID
```

Y la integración en `src/app/layout.tsx` puede ser exactamente la misma que en local.

## 7. Checklist mínimo de producción

- dominio de analytics operativo
- HTTPS activo
- `APP_SECRET` fuerte
- contraseña de PostgreSQL fuerte
- backup de la base
- acceso `admin` con contraseña cambiada
- website configurado con el dominio correcto
- script cargando desde el dominio final

## Resumen operativo

- Este proyecto ya puede servir Umami localmente en `http://localhost:3001`.
- `documente-web` puede consumirlo agregando el script en `src/app/layout.tsx`.
- Para producción, debes mover la URL del script a un dominio real con HTTPS y crear el website en Umami con el dominio definitivo.
