
# 🛠 Spec de Inicialización: Proyecto documente-agent

**Versión:** 1.2  
**Arquitectura:** Domain-Driven Design (DDD) + Django  
**Stack Principal:** Python (Django), PostgreSQL (Audit Logs), SQLite (Local Config), Umami (Analytics).

---

## 1. Estructura de Capas (DDD)
La IA debe organizar el código en `src/` siguiendo este patrón:
- **Domain:** Entidades puras, excepciones de dominio y `DomainEvents`.
- **Application:** Servicios de aplicación y Handlers de eventos.
- **Infrastructure:** Implementación de Repositorios, Modelos de Django (ORM), Adaptadores de SQLite y Drivers de encriptación.
- **Interfaces:** Controladores API (Django Ninja o REST Framework) y DTOs.

---

## 2. Requerimientos Técnicos Obligatorios

### A. Persistencia Dual
1.  **PostgreSQL (Producción/Cloud):** Base de datos principal. Debe incluir una tabla `audit_logs` con columnas `JSONB` (`old_state`, `new_state`) para trazabilidad total.
2.  **SQLite (Local):** Tabla `agent_settings` para credenciales locales. Los campos `pass` deben estar cifrados con **AES-256-GCM**.

### B. Seguridad (Encryption Utility)
- Implementar un módulo de criptografía usando la librería `cryptography`.
- La llave debe leerse de la variable de entorno `AGENT_ENCRYPTION_KEY`.
- Formato de guardado: `iv:auth_tag:ciphertext`.

### C. Analítica Ligeras (Umami)
- Incluir un archivo `docker-compose.yml` que levante:
    - Un contenedor para la app Django.
    - Un contenedor para Postgres.
    - Un contenedor para **Umami Analytics** vinculado a su propia instancia ligera de Postgres.

---

## 3. Instrucción de Ejecución (Prompt para la IA)

> "Actúa como un Arquitecto de Software Senior. Lee este archivo de especificaciones e inicializa el andamiaje (scaffolding) del proyecto 'documente-agent'. 
> 
> Genera:
> 1. El archivo `pyproject.toml` usando `uv` como gestor.
> 2. La estructura de directorios DDD en `src/`.
> 3. El `LocalConfigService` con la lógica de encriptación AES.
> 4. El `docker-compose.yml` con el stack de Django + Postgres + Umami configurado.
> 5. Un README.md breve con instrucciones de 'First Run'."

---

## 4. Variables de Entorno Iniciales
```env
DEBUG=True
DATABASE_URL=postgres://user:pass@localhost:5432/db
AGENT_ENCRYPTION_KEY=$(openssl rand -base64 32)
UMAMI_APP_SECRET=$(openssl rand -base64 32)