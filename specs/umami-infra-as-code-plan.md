# Plan para agregar Umami en `../infra-as-code`

## Objetivo

Agregar un stack de **Umami** en `../infra-as-code/infra_compose/portainer/stacks/` siguiendo el patrón actual de Portainer, con despliegue simple, bajo acoplamiento y reutilizando infraestructura existente de forma segura.

## Hallazgos de la implementación actual

- La ruta válida es `../infra-as-code/infra_compose/portainer/stacks/`.
- Los stacks actuales siguen dos patrones:
  - **Autocontenidos** con base local en el mismo `docker-compose.yml` (`docmost`, `temporal`).
  - **Con base externa** por variables de entorno (`metabase`, `defectdojo`, `glitchtip`, `vaultwarden` con variante `docker-compose.rds.yml`, `probo`).
- `portainer` usa una red externa (`nginx-network`) y varios stacks usan `shared-network` para integrarse con el proxy.
- `../infra-as-code` ya contempla un **RDS PostgreSQL para tools** (`TOOLS_RDS_*`), por lo que no hace falta crear otro motor para Umami.

## Decisión recomendada

Usar **Umami + PostgreSQL externo en el RDS de `llamitai-tools`**, creando:

- una **base de datos dedicada** para Umami, por ejemplo `umami`
- un **usuario dedicado** para Umami
- credenciales separadas

No recomiendo reutilizar la misma base lógica de otra herramienta. La reutilización correcta aquí es:

- **sí** reutilizar la **instancia RDS** existente
- **no** reutilizar la **misma base/schema/usuario** de otro stack

Esto mantiene aislamiento, simplifica backups, evita colisiones de migraciones y deja Umami alineado con el patrón ya usado por otros stacks conectados a RDS.

## Estructura propuesta en `infra-as-code`

Crear:

- `../infra-as-code/infra_compose/portainer/stacks/umami/docker-compose.yml`
- `../infra-as-code/infra_compose/portainer/stacks/umami/.env.example`
- `../infra-as-code/infra_compose/portainer/stacks/umami/README.md`

Actualizar:

- `../infra-as-code/infra_compose/portainer/stacks/apps.md`

## Diseño del stack

### Patrón de despliegue

Seguir el patrón de stacks Portainer con:

- un solo servicio `umami`
- `restart: unless-stopped`
- conexión a `shared-network`
- configuración 100% por variables de entorno en Portainer
- sin PostgreSQL embebido en este stack

### Variables mínimas

Definir en `.env.example`:

- `DATABASE_URL`
- `APP_SECRET`
- `UMAMI_PORT`
- `UMAMI_HOST_URL`
- `CLIENT_IP_HEADER`

Variables sugeridas:

- `DISABLE_TELEMETRY=1`
- `TZ=UTC`

### Compose propuesto

El stack debería parecerse más a `metabase` o `vaultwarden/docker-compose.rds.yml` que a `docmost`.

Lineamientos:

- imagen `ghcr.io/umami-software/umami:postgresql-latest`
- puerto host dedicado, por ejemplo `1030:3000`
- `DATABASE_URL` apuntando al RDS de tools
- `APP_SECRET` largo y aleatorio
- `CLIENT_IP_HEADER=X-Forwarded-For`
- `init: true`

Si el RDS exige SSL con CA montada, agregar una variante `docker-compose.rds.yml` o incorporar desde el inicio:

- volumen con CA, por ejemplo `/opt/certs/rds-ca.pem:/etc/ssl/certs/rds-ca.pem:ro`
- query params SSL en `DATABASE_URL`

## Plan de implementación

### Fase 1. Preparar la base de datos

1. Identificar el endpoint del RDS de `llamitai-tools`.
2. Crear base y usuario dedicados:

```sql
CREATE DATABASE umami;
CREATE USER umami WITH PASSWORD 'cambiar-por-password-seguro';
GRANT ALL PRIVILEGES ON DATABASE umami TO umami;
```

3. Validar conectividad desde el host donde corre Portainer hacia el RDS.
4. Si el RDS fuerza TLS, descargar y montar el bundle CA de AWS en el host.

### Fase 2. Crear el stack `umami`

1. Crear `stacks/umami/docker-compose.yml`.
2. Modelarlo sobre stacks con DB externa:
   - `metabase`
   - `vaultwarden/docker-compose.rds.yml`
   - `probo`
3. Exponer un puerto host no usado. Recomendación: `1030`.
4. Conectar el servicio a `shared-network`.
5. Definir todas las credenciales vía variables de entorno, sin hardcodear secretos.

### Fase 3. Documentar el stack

1. Crear `stacks/umami/.env.example` con placeholders reales.
2. Crear `stacks/umami/README.md` con:
   - prerequisitos
   - creación de base y usuario
   - ejemplo de variables en Portainer
   - despliegue
   - acceso inicial a Umami
   - configuración del proxy
3. Registrar el puerto en `stacks/apps.md`.

### Fase 4. Integración con proxy y dominio

1. Publicar Umami detrás del reverse proxy ya existente.
2. Usar un dominio explícito, por ejemplo:
   - `analytics.documenteai.com`
   - o `analytics.<dominio-que-definan>`
3. Configurar el proxy hacia:
   - host del stack
   - puerto `1030`
   - upstream `http`
4. Habilitar:
   - SSL
   - Force SSL
   - Websockets si el proxy lo requiere
   - headers `X-Forwarded-*`

### Fase 5. Bootstrap funcional de Umami

1. Desplegar el stack en Portainer.
2. Confirmar que Umami arranca y ejecuta migraciones.
3. Ingresar con las credenciales iniciales.
4. Cambiar password de `admin`.
5. Crear el website correspondiente a `documente-web`.

### Fase 6. Integración con aplicaciones

1. En `documente-web`, exponer por variables:
   - URL del script de Umami
   - `website-id`
2. Inyectar el script solo cuando ambas variables existan.
3. Agregar eventos personalizados solo para eventos de producto relevantes.

Eventos iniciales recomendados:

- `document_uploaded`
- `document_processed`
- `document_downloaded`
- `template_selected`
- `user_login`

### Fase 7. Validación operativa

1. Verificar que `script.js` responde desde el dominio público.
2. Navegar la aplicación y confirmar pageviews.
3. Validar que los eventos personalizados aparecen en Umami.
4. Confirmar persistencia tras reinicio del contenedor.
5. Confirmar acceso sostenido al RDS y latencia aceptable.

## Optimización de integración y despliegue

### Recomendación principal

La opción más limpia es **reutilizar el RDS de tools con una base dedicada para Umami**.

Ventajas:

- evita correr otro PostgreSQL dentro de Portainer
- simplifica backups y observabilidad
- se alinea con stacks existentes que ya usan RDS
- reduce consumo de disco y memoria en la EC2 de tools

### Lo que no conviene hacer

- No mezclar Umami dentro de la misma base de datos lógica de `metabase`, `defectdojo`, `probo` u otra app.
- No dejar secretos hardcodeados dentro del compose.
- No publicar Umami directamente a internet sin proxy/SSL.
- No depender de SQLite para producción si ya existe PostgreSQL administrado.

### Ajustes operativos sugeridos

- fijar un puerto estable y documentado en `apps.md`
- usar `APP_SECRET` generado con `openssl rand -base64 32`
- usar `DATABASE_URL` con SSL si el RDS lo requiere
- respaldar la base `umami` dentro del flujo de backup del RDS de tools
- documentar explícitamente el proceso de rotación de credenciales

## Entregables esperados dentro de `infra-as-code`

1. `stacks/umami/docker-compose.yml`
2. `stacks/umami/.env.example`
3. `stacks/umami/README.md`
4. entrada nueva en `stacks/apps.md`
5. variables cargadas en Portainer para el stack
6. base `umami` creada en el RDS de tools
7. proxy apuntando al stack

## Criterios de aceptación

- Existe un stack `umami` bajo `infra_compose/portainer/stacks/`.
- El stack se despliega desde Portainer sin editar el compose manualmente.
- Umami persiste datos en el RDS de tools con base y usuario propios.
- El dominio público sirve `script.js` correctamente.
- `documente-web` puede integrarse por variables sin hardcodear IDs ni URLs.
- El puerto queda documentado en `apps.md`.

## Orden sugerido de ejecución

1. Crear base y usuario dedicados en el RDS de tools.
2. Crear carpeta `stacks/umami/` con compose, env example y README.
3. Registrar el puerto en `apps.md`.
4. Cargar variables y desplegar en Portainer.
5. Publicar el dominio en el proxy.
6. Crear website en Umami.
7. Integrar `documente-web` con script + `website-id`.

## Nota final

Si más adelante quieren máxima portabilidad o aislamiento por herramienta, se puede agregar una variante secundaria con PostgreSQL local. Pero para el estado actual de `infra-as-code`, la mejor relación entre simplicidad, costo operativo y consistencia es **Umami sobre el RDS existente de tools, con aislamiento lógico propio**.
