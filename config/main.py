from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config.router import api_router
from src.common.infrastructure.responses.api_json import ApiJSONResponse
from src.common.settings import settings

app = FastAPI(
    title=settings.project_name,
    description=settings.description,
    version=settings.version,
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
    default_response_class=ApiJSONResponse,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(api_router)
