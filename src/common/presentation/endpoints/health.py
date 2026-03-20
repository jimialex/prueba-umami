from src.common.domain.entities.health_status import HealthStatus


async def healthcheck() -> dict[str, str]:
    health = HealthStatus(status="healthy", service="api")
    return {"status": health.status, "service": health.service}
