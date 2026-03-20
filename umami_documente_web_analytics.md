# 📊 documente-web --- Analytics Stack (Umami)

## Objetivo

Implementar un sistema de analítica **liviano y self‑hosted** para
`documente-web` usando:

-   **Umami** (analytics)
-   **PostgreSQL** (base de datos)
-   **Docker Compose**
-   **Reverse proxy (Nginx Proxy Manager o Nginx)**

------------------------------------------------------------------------

# Arquitectura

Browser → analytics.documenteai.xyz → Reverse Proxy → Docker Network →
(umami + postgres)

------------------------------------------------------------------------

# Requisitos

Servidor con:

-   Docker
-   Docker Compose plugin

Recomendado:

-   2 vCPU
-   2--4 GB RAM libres
-   20 GB disco

------------------------------------------------------------------------

# Estructura del proyecto

    analytics/
    ├── docker-compose.yml
    ├── .env
    └── README.md

------------------------------------------------------------------------

# 1️⃣ Crear red Docker compartida

Si ya tienes otros stacks (ej. Nginx Proxy Manager) crea una red común:

    docker network create shared-network

Esto permite que el proxy acceda a Umami sin exponer puertos.

------------------------------------------------------------------------

# 2️⃣ docker-compose.yml

Crear archivo:

`docker-compose.yml`

``` yaml
services:
  umami:
    image: ghcr.io/umami-software/umami:postgresql-latest
    container_name: umami
    restart: unless-stopped
    init: true
    depends_on:
      postgres:
        condition: service_healthy
    environment:
      DATABASE_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@postgres:5432/${POSTGRES_DB}
      APP_SECRET: ${APP_SECRET}
      DISABLE_TELEMETRY: "1"
      CLIENT_IP_HEADER: X-Forwarded-For
    networks:
      - shared-network

  postgres:
    image: postgres:15-alpine
    container_name: umami-postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      TZ: UTC
      PGTZ: UTC
    volumes:
      - umami_postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - shared-network

volumes:
  umami_postgres_data:

networks:
  shared-network:
    external: true
```

------------------------------------------------------------------------

# 3️⃣ Archivo .env

Crear archivo:

`.env`

    POSTGRES_DB=umami
    POSTGRES_USER=umami
    POSTGRES_PASSWORD=CHANGE_THIS_PASSWORD

    APP_SECRET=CHANGE_THIS_RANDOM_SECRET

Generar secreto:

    openssl rand -base64 32

------------------------------------------------------------------------

# 4️⃣ Levantar el stack

Desde la carpeta del proyecto:

    docker compose --env-file .env up -d

Verificar:

    docker compose ps

Ver logs:

    docker compose logs -f umami

------------------------------------------------------------------------

# 5️⃣ Configurar Reverse Proxy

Crear subdominio:

`analytics.documenteai.xyz`

Configurar:

Forward Host → umami\
Forward Port → 3000\
Scheme → http

Activar:

-   Websockets Support
-   Block Common Exploits
-   SSL (Let's Encrypt)
-   Force SSL

------------------------------------------------------------------------

# 6️⃣ Primer acceso

Abrir:

https://analytics.documenteai.xyz

Credenciales iniciales:

user: admin\
password: umami

Cambiar contraseña inmediatamente.

------------------------------------------------------------------------

# 7️⃣ Crear sitio en Umami

Settings → Websites → Add Website

Obtendrás:

`website-id`

------------------------------------------------------------------------

# 8️⃣ Integración con documente-web

Agregar al `<head>`:

``` html
<script
  async
  src="https://analytics.documenteai.xyz/script.js"
  data-website-id="TU_WEBSITE_ID"
></script>
```

------------------------------------------------------------------------

# 9️⃣ Enviar eventos personalizados

``` javascript
umami.track('document_uploaded')
```

``` javascript
umami.track('document_processed', {
  pages: 5,
  type: 'pdf'
})
```

------------------------------------------------------------------------

# 🔟 Eventos recomendados

-   document_uploaded
-   document_processed
-   document_downloaded
-   ai_extraction_completed
-   template_selected
-   user_login

------------------------------------------------------------------------

# Operación

## Actualizar

    docker compose pull
    docker compose up -d

## Backup

    docker compose exec postgres pg_dump -U umami umami > backup.sql

## Restaurar

    cat backup.sql | docker compose exec -T postgres psql -U umami umami

------------------------------------------------------------------------

# Ventajas

✔ Muy liviano\
✔ Solo 2 contenedores\
✔ Fácil de mantener\
✔ Datos en tu servidor

------------------------------------------------------------------------

# Comparación

  Plataforma   Recursos   Complejidad
  ------------ ---------- -------------
  PostHog      alta       alta
  Matomo       media      media
  Umami        baja       baja
