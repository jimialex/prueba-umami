from fastapi.testclient import TestClient

from config.main import app


def test_health_endpoint_returns_healthy() -> None:
    client = TestClient(app)
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {"status": "healthy", "service": "api"}
