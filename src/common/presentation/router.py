from fastapi import APIRouter

from src.common.presentation.endpoints.health import healthcheck

common_router = APIRouter(tags=["common"])
common_router.add_api_route("/", healthcheck, methods=["GET"], summary="API health")
