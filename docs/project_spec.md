# Project Specification

## Overview

`prueba-posthog` is bootstrapped as a split-stack application:

- `api`: FastAPI backend with DDD architecture rooted in `src/`
- `web`: Next.js frontend rooted in `frontend/src/`
- `umami`: self-hosted analytics service for product instrumentation

This specification consolidates the content from:

- `intrucciones.md`
- `umami_documente_web_analytics.md`

## Backend Architecture

The backend must live in `src/` and follow the bounded-context layout used by sibling backend projects:

- `domain`
- `application`
- `infrastructure`
- `presentation`

Initial contexts:

- `common`
- `analytics`

Routing style:

- each context exposes a `presentation/router.py`
- endpoints live in `presentation/endpoints/`
- `config/router.py` composes all routers

## Frontend Architecture

The frontend follows the structure observed in sibling Next.js projects:

- `frontend/src/app`
- `frontend/src/application`
- `frontend/src/domain`
- `frontend/src/infrastructure`
- `frontend/src/presentation`

## Runtime Stack

- FastAPI for the backend API
- Next.js for the frontend application
- PostgreSQL for app persistence
- Umami sharing the same PostgreSQL service used by the API
- Docker Compose for local orchestration
- `make` as the uniform developer entrypoint

## Operational Goals

- fast local startup
- explicit separation between API and web
- consistent commands across projects
- room to evolve each bounded context independently
