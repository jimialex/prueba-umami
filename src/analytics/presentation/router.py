from fastapi import APIRouter

from src.analytics.presentation.endpoints.overview import analytics_overview, list_websites

analytics_router = APIRouter(prefix="/analytics", tags=["analytics"])
analytics_router.add_api_route("", analytics_overview, methods=["GET"], summary="Analytics overview")
analytics_router.add_api_route("/websites", list_websites, methods=["GET"], summary="List websites")
