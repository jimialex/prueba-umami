# Integración de Analytics con `documente-web`

Esta guía explica cómo usar este proyecto como servidor de analytics para `../documente-web` en desarrollo y en producción.

## Qué expone este proyecto

Al levantar este stack localmente quedan disponibles:

- Frontend operativo de este repo: `http://localhost:3500`
- API de este repo: `http://localhost:8500`
- Umami: `http://localhost:3001`
- PostgreSQL expuesto al host: `localhost:5434`

Para integrar `documente-web`, lo único necesario es Umami. El frontend y la API de este repo no son obligatorios para la instrumentación.

## Desarrollo local

### 1. Levantar Umami

Desde este repositorio:

```bash
cd /home/alex/worksite/llamitai/prueba-posthog
docker compose up -d postgres umami
```

Si prefieres levantar todo el stack:

```bash
make up
```

Verifica que Umami responda:

```bash
docker compose ps
docker compose logs -f umami
```

Abre:

- `http://localhost:3001`

## 2. Crear el sitio para `documente-web`

En Umami:

1. Entra a `http://localhost:3001`
2. Inicia sesión con `admin / umami` si es una instalación nueva
3. Ve a `Settings -> Websites`
4. Crea un sitio nuevo, por ejemplo `documente-web local`
5. Configura el dominio con el host real que usa `documente-web` en local

Ejemplos válidos:

- `localhost`
- `localhost:3000`
- `localhost:3400`
- `localhost:3500`

Usa el puerto real del proyecto `documente-web`, no el de este repo.

Guarda el `Website ID`.

## 3. Configurar variables en `documente-web`

En `../documente-web/.env` o en el archivo de entorno que use ese proyecto:

```env
NEXT_PUBLIC_UMAMI_SCRIPT_URL=http://localhost:3001/script.js
NEXT_PUBLIC_UMAMI_WEBSITE_ID=REEMPLAZAR_CON_EL_WEBSITE_ID
```

Si `documente-web` usa `.env.local`, aplica el mismo contenido ahí.

## 4. Cargar el script en el layout raíz

En `../documente-web/src/app/layout.tsx` integra `next/script` y monta el script solo si ambas variables existen.

Ejemplo mínimo:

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
    <html lang="es">
      <head>
        {umamiScriptUrl && umamiWebsiteId ? (
          <Script
            defer
            src={umamiScriptUrl}
            data-website-id={umamiWebsiteId}
          />
        ) : null}
      </head>
      <body>{children}</body>
    </html>
  );
}
```

Si el layout de `documente-web` ya usa otros scripts o componentes de entorno público, solo agrega este bloque sin alterar el resto de la estructura.

## 5. Verificar que funciona

1. Levanta `documente-web`
2. Navega por varias páginas
3. Vuelve a Umami
4. Revisa el dashboard del sitio que creaste

Si no aparecen visitas:

- confirma que `http://localhost:3001/script.js` responde
- confirma que el `Website ID` es correcto
- confirma que el dominio configurado en Umami coincide con el host real de `documente-web`
- confirma que el script está presente en el HTML final

## 6. Eventos personalizados

Además del pageview automático, puedes registrar eventos desde `documente-web`:

```ts
window.umami?.track("document_uploaded");
window.umami?.track("document_processed", { pages: 5, type: "pdf" });
window.umami?.track("document_downloaded");
```

Eventos sugeridos para `documente-web`:

- `document_uploaded`
- `document_processed`
- `document_downloaded`
- `ai_extraction_completed`
- `template_selected`
- `user_login`

## Producción

En producción no conviene usar `localhost:3001`. Debes publicar Umami detrás de un dominio HTTPS.

## 1. Publicar Umami con un dominio propio

Ejemplo:

- `https://analytics.documenteai.xyz`

Ese dominio debe apuntar al servidor donde corre este servicio o a un reverse proxy que lo exponga.

## 2. Poner Umami detrás de un reverse proxy

Opciones habituales:

- Nginx
- Nginx Proxy Manager
- Traefik
- Caddy

El proxy debe reenviar al contenedor `umami` en su puerto interno `3000`.

Referencia conceptual:

- dominio público: `https://analytics.documenteai.xyz`
- destino interno: `http://umami:3000`

## 3. Crear el sitio productivo en Umami

Dentro de Umami crea otro website para producción.

Dominio recomendado:

- `documenteai.xyz`
- `www.documenteai.xyz`

Si usas varios hosts productivos, registra el host correcto según cómo sirvas `documente-web`.

Guarda el `Website ID` de producción.

## 4. Variables de entorno en `documente-web`

En producción, configura:

```env
NEXT_PUBLIC_UMAMI_SCRIPT_URL=https://analytics.documenteai.xyz/script.js
NEXT_PUBLIC_UMAMI_WEBSITE_ID=WEBSITE_ID_DE_PRODUCCION
```

No reutilices el `Website ID` local en producción. Lo correcto es separar ambos entornos.

## 5. Despliegue

Cada vez que despliegues `documente-web`, valida:

- que el script cargue con HTTP `200`
- que el dominio público de `documente-web` coincida con el configurado en Umami
- que el navegador no bloquee el script por mixed content
- que el tráfico aparezca en el website correcto dentro de Umami

## Recomendación operativa

Para desarrollo:

- usa un website de Umami exclusivo para local
- usa `http://localhost:3001/script.js`

Para producción:

- usa un website de Umami exclusivo para producción
- usa un subdominio HTTPS dedicado para analytics
- evita exponer directamente el puerto `3001` a internet sin proxy
