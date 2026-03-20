from fastapi import APIRouter

from src.analytics.presentation.router import analytics_router
from src.common.presentation.router import common_router

api_router = APIRouter()
api_router.include_router(common_router)
api_router.include_router(analytics_router)
