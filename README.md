# prueba-posthog

Aplicación base con backend `FastAPI`, frontend `Next.js` y analítica self-hosted con `Umami`.

## Stack

- API: FastAPI `0.128.0`
- ASGI server: Uvicorn `0.38.0`
- Frontend: Next.js `16.1.1`
- React: `19.2.3`
- PostgreSQL: `17-alpine`
- Umami: `postgresql-latest`

## Estructura

```text
config/                 # bootstrap FastAPI
docker/                 # Dockerfiles por servicio
docs/                   # especificación consolidada
frontend/               # aplicación Next.js
src/                    # backend DDD
tests/                  # pruebas backend
Dockerfile              # imagen base del backend API
```

### Backend

```text
src/
  common/
  analytics/
```

### Frontend

```text
frontend/src/
  app/
  application/
  domain/
  infrastructure/
  presentation/
```

## Instalación

```bash
cp .env.example .env
make build
make up
```

Servicios:

- Web: `http://localhost:3500`
- API: `http://localhost:8500`
- API docs: `http://localhost:8500/api/docs`
- Umami: `http://localhost:3001` con `make up`

## Dockerfiles

- [Dockerfile](/home/alex/worksite/llamitai/prueba-posthog/Dockerfile): imagen raíz del backend `api`
- [docker/web.Dockerfile](/home/alex/worksite/llamitai/prueba-posthog/docker/web.Dockerfile): imagen del frontend `web`
- [docs/manual_uso_umami.md](/home/alex/worksite/llamitai/prueba-posthog/docs/manual_uso_umami.md): manual local, integración con otros sitios y pasos de producción

## Comandos de desarrollo

```bash
make up
make down
make api_bash
make web_bash
make test
make lint
make format
make api_logs
make web_logs
```
